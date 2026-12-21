"use client";

import Link from "next/link";
import { useState } from "react";

type Status = "idle" | "sending" | "sent";

export function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error);
      }
      setStatus("sent");
    } catch (e) {
      setStatus("idle");
      setError(
        (e instanceof Error && e.message) ||
          "E-mail se nepodařilo uložit. Zkus to prosím za chvíli znovu."
      );
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col gap-5">
        <p className="font-serif text-[38px] leading-[1.12]">Máme to. Ozveme se ti.</p>
        <p>
          Do té doby zkus jeden tichý večer nanečisto. Stačí knížka a telefon ve vedlejší
          místnosti.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <p className="font-serif text-[38px] leading-[1.12]">První pohledy právě chystáme</p>
      <p>Nech nám e-mail a my ti dáme vědět, až půjde Tichá pošta objednat.</p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-base font-medium">
          Tvůj e-mail
        </label>
        <input
          id="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "email-chyba" : undefined}
          className="min-h-[54px] w-full rounded-full border border-sage-500 bg-white px-6 text-[17px]"
        />
        {error && (
          <p id="email-chyba" role="alert" className="text-[15px] text-[#a3241b]">
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-[54px] rounded-full bg-[#f0c46b] px-6 text-[17px] font-semibold text-[#202b25] transition-colors hover:bg-[#f4d08a] disabled:opacity-60"
      >
        {status === "sending" ? "Ukládáme…" : "Dejte mi vědět"}
      </button>
      <p className="text-[15px]">
        Napíšeme jednou, až začneme. Žádný newsletter.{" "}
        <Link href="/gdpr" className="underline underline-offset-4">
          Jak s e-mailem zacházíme
        </Link>
      </p>
    </form>
  );
}
