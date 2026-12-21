"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

const OUR_TABS = [
  "Odepsat Janě",
  "37 nepřečtených",
  "Co k večeři",
  "Ještě jedno video",
  "Zubař?",
  "Sleva končí o půlnoci",
  "Počasí na víkend",
  "Vrátit balík",
  "Kdo mi to volal",
  "Zprávy",
  "Přečíst později",
  "A co jsem to vlastně chtěla",
];

const QUIET_SECONDS = 600;

const softButton =
  "min-h-[52px] rounded-full bg-[#3d5046] px-6 text-[17px] font-medium text-white transition-colors hover:bg-[#4a6155]";
const linkButton =
  "min-h-[52px] px-1 text-base font-medium text-white underline underline-offset-[5px] hover:text-white/80";

interface Tab {
  id: number;
  label: string;
}

interface WakeLockHandle {
  release: () => Promise<void>;
}

const ourTabs = (): Tab[] => OUR_TABS.map((label, id) => ({ id, label }));

/** Nahrávku nahraje do paměti a konec prolne se začátkem, aby smyčka nebyla slyšet */
async function loadRain(ctx: AudioContext): Promise<AudioBuffer> {
  const res = await fetch("/sounds/dest-na-okne.mp3");
  if (!res.ok) throw new Error("Zvuk se nepodařilo načíst");
  const raw = await ctx.decodeAudioData(await res.arrayBuffer());
  const input = raw.getChannelData(0);
  const rate = raw.sampleRate;
  const fade = rate * 2;
  const skip = Math.round(rate * 0.2);
  const length = input.length - fade - skip * 2;
  const buffer = ctx.createBuffer(1, length, rate);
  const out = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const k = i / fade;
    out[i] =
      k < 1
        ? input[skip + i] * Math.sqrt(k) + input[skip + length + i] * Math.sqrt(1 - k)
        : input[skip + i];
  }
  return buffer;
}

export function QuietWindow() {
  const [tabs, setTabs] = useState<Tab[]>(ourTabs);
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState("");
  const [raining, setRaining] = useState(false);
  const [quiet, setQuiet] = useState<"off" | "on" | "done">("off");

  const nextId = useRef(1000);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const rainRef = useRef<{ src: AudioBufferSourceNode; gain: GainNode } | null>(null);
  const wantsRain = useRef(false);
  const chimeRef = useRef<OscillatorNode[]>([]);
  const wakeRef = useRef<WakeLockHandle | null>(null);

  const allClosed = tabs.length === 0 && !writing;

  const closeTab = (id: number) => {
    const rest = tabs.filter((tab) => tab.id !== id);
    setTabs(rest);
    if (rest.length === 0) setWriting(false);
  };

  const closeAll = () => {
    setTabs([]);
    setWriting(false);
  };

  const writeOwn = () => {
    setTabs([]);
    setDraft("");
    setWriting(true);
  };

  const addTab = (event: React.FormEvent) => {
    event.preventDefault();
    const label = draft.trim();
    if (!label) return;
    setTabs((prev) => [...prev, { id: nextId.current++, label }]);
    setDraft("");
  };

  const getAudio = useCallback((): AudioContext | null => {
    if (typeof AudioContext === "undefined") return null;
    if (!audioRef.current) audioRef.current = new AudioContext();
    if (audioRef.current.state === "suspended") void audioRef.current.resume();
    return audioRef.current;
  }, []);

  const stopRain = useCallback(() => {
    wantsRain.current = false;
    setRaining(false);
    const ctx = audioRef.current;
    if (rainRef.current && ctx) {
      const { src, gain } = rainRef.current;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 1.2);
      src.stop(now + 1.3);
      rainRef.current = null;
    }
  }, []);

  const startRain = async () => {
    wantsRain.current = true;
    setRaining(true);
    const ctx = getAudio();
    if (!ctx) return;
    try {
      bufferRef.current ??= await loadRain(ctx);
      if (!wantsRain.current || rainRef.current) return;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = bufferRef.current;
      src.loop = true;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 4);
      src.connect(gain).connect(ctx.destination);
      src.start();
      rainRef.current = { src, gain };
    } catch {
      stopRain();
    }
  };

  const startQuiet = () => {
    const ctx = getAudio();
    chimeRef.current = [];
    if (ctx) {
      const at = ctx.currentTime + QUIET_SECONDS;
      const notes: [number, number, number][] = [
        [392, 0, 0.1],
        [784, 0, 0.02],
        [523.25, 1.1, 0.08],
        [1046.5, 1.1, 0.015],
      ];
      for (const [frequency, delay, volume] of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = at + delay;
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 4);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 4.1);
        chimeRef.current.push(osc);
      }
    }
    setQuiet("on");
  };

  const endQuiet = () => {
    if (quiet === "on") {
      for (const osc of chimeRef.current) {
        try {
          osc.stop();
        } catch {
          // už skončil
        }
      }
    }
    chimeRef.current = [];
    setQuiet("off");
  };

  // Odpočet ticha; displej necháme rozsvícený, aby cinknutí zaznělo i na mobilu
  useEffect(() => {
    if (quiet !== "on") return;
    const end = Date.now() + QUIET_SECONDS * 1000;
    const timer = setInterval(() => {
      if (Date.now() >= end) setQuiet("done");
    }, 500);
    let cancelled = false;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockHandle> };
    };
    nav.wakeLock
      ?.request("screen")
      .then((lock) => {
        if (cancelled) void lock.release();
        else wakeRef.current = lock;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      clearInterval(timer);
      void wakeRef.current?.release().catch(() => undefined);
      wakeRef.current = null;
    };
  }, [quiet]);

  // Pod tichou obrazovkou se stránka neposouvá
  useEffect(() => {
    if (quiet === "off") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [quiet]);

  // Kapky za oknem
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!raining || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const drops = Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random(),
      length: 14 + Math.random() * 26,
      speed: 0.56 + Math.random() * 0.64,
      opacity: 0.08 + Math.random() * 0.2,
    }));
    let last = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const visible = Math.min(1, w / (h * 1.5));
      const left = Math.max(0, (0.24 - 0.7 * (1 - visible)) / visible) * w;
      const sill = h * 0.7;
      g.clearRect(0, 0, w, h);
      g.lineWidth = 1.2;
      for (const drop of drops) {
        drop.y += drop.speed * dt;
        if (drop.y > 1) {
          drop.y = -0.05;
          drop.x = Math.random();
        }
        const x = left + drop.x * (w - left);
        const y = drop.y * sill;
        g.strokeStyle = `rgba(226,236,232,${drop.opacity * Math.min(1, (1 - drop.y) * 5)})`;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - drop.length * 0.1, y + drop.length);
        g.stroke();
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      g.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [raining]);

  useEffect(
    () => () => {
      wantsRain.current = false;
      rainRef.current = null;
      void audioRef.current?.close();
      audioRef.current = null;
    },
    []
  );

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="relative min-h-[480px] overflow-hidden rounded-3xl bg-[#2f3d35] p-3.5 sm:p-7">
        <Image
          src="/home/okno.jpg"
          alt="Okno s výhledem na jezero v dešti, na parapetu hoří svíčka"
          fill
          priority
          sizes="(min-width: 1024px) 640px, 100vw"
          className="object-cover object-[70%_50%]"
        />
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {tabs.length > 0 && (
          <ul className="relative flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <li key={tab.id} className="max-w-full">
                <button
                  type="button"
                  onClick={() => closeTab(tab.id)}
                  aria-label={`Zavřít záložku: ${tab.label}`}
                  className="flex min-h-[46px] max-w-full items-center gap-2.5 rounded-full bg-[#f7f8f4] pl-[17px] pr-3.5 text-[15px] text-[#2b332a] shadow-md transition-colors hover:bg-white"
                >
                  <span className="truncate">{tab.label}</span>
                  <X className="h-4 w-4 shrink-0 text-sage-600" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        {allClosed && (
          <div
            role="status"
            className="absolute right-5 top-0 flex w-[164px] flex-col gap-3.5 bg-[#f0c46b] px-[22px] pb-[76px] pt-9 text-[#202b25] sm:right-9"
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 86%, 0 100%)" }}
          >
            <p className="font-serif text-3xl font-semibold leading-[1.1]">Tahle stačí.</p>
            <p className="text-base leading-snug">Venku prší a nic po tobě nechce.</p>
          </div>
        )}
      </div>

      {writing && (
        <form onSubmit={addTab} className="flex flex-col gap-2.5">
          <label htmlFor="moje-zalozka" className="font-serif text-[32px] leading-tight">
            Co ti teď běží hlavou?
          </label>
          <div className="flex flex-wrap gap-2.5">
            <input
              id="moje-zalozka"
              type="text"
              maxLength={40}
              autoComplete="off"
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Zavolat mámě"
              className="min-h-[52px] min-w-0 flex-[1_1_220px] rounded-full bg-white px-6 text-[17px] text-[#2b332a] placeholder:text-[#6b7568]"
            />
            <button
              type="submit"
              className="min-h-[52px] rounded-full bg-[#f0c46b] px-[26px] text-[17px] font-semibold text-[#202b25] transition-colors hover:bg-[#f4d08a]"
            >
              Přidat záložku
            </button>
          </div>
          <p className="text-[15px]">Nikam se to neukládá. Vidíš to jen ty.</p>
        </form>
      )}

      {tabs.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <button type="button" onClick={closeAll} className={softButton}>
            Zavřít všechny
          </button>
          {!writing && (
            <button type="button" onClick={writeOwn} className={linkButton}>
              Napsat si vlastní záložky
            </button>
          )}
        </div>
      )}

      {allClosed && (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
          <button type="button" onClick={startQuiet} className={softButton}>
            Deset minut ticha
          </button>
          <button
            type="button"
            onClick={() => (raining ? stopRain() : void startRain())}
            className={softButton}
          >
            {raining ? "Ztišit déšť" : "Pustit déšť"}
          </button>
          <button type="button" onClick={writeOwn} className={linkButton}>
            Napsat si vlastní záložky
          </button>
        </div>
      )}

      {quiet !== "off" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Deset minut ticha"
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#2b1e14] text-white"
        >
          <div className="mx-auto grid min-h-full max-w-[1240px] content-center items-center gap-10 px-8 py-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
            <div className="flex flex-col items-start gap-4">
              <div aria-live="polite" className="flex max-w-[520px] flex-col gap-4">
                <p className="text-balance font-serif text-[clamp(42px,5.4vw,68px)] leading-[1.04]">
                  {quiet === "on" ? "Teď je čas na knížku" : "Vítej zpátky"}
                </p>
                <p className="max-w-[420px] text-balance text-lg">
                  {quiet === "on"
                    ? "Odlož telefon displejem dolů a otevři ji tam, kde jsi skončila. Za deset minut tiše cinkneme."
                    : "A jestli jsi zrovna uprostřed kapitoly, klidně čti dál. Nic ti tu neuteče."}
                </p>
              </div>
              <button
                type="button"
                autoFocus
                onClick={endQuiet}
                className="mt-4 min-h-[52px] rounded-full bg-[#5a4230] px-[26px] text-[17px] font-medium transition-colors hover:bg-[#6d523d]"
              >
                {quiet === "on" ? "Skončit dřív" : "Zpátky na stránku"}
              </button>
            </div>
            <div className="relative h-[clamp(240px,42vw,520px)] overflow-hidden rounded-3xl">
              <Image
                src="/home/lampicka.jpg"
                alt="Rozsvícená lampička, stoh knih a hrnek"
                fill
                sizes="(min-width: 1024px) 700px, 100vw"
                className="object-cover object-[60%_50%]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
