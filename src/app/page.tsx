import Image from "next/image";
import Link from "next/link";
import { QuietWindow } from "@/components/home/quiet-window";
import { Rituals } from "@/components/home/rituals";
import { SubscribeForm } from "@/components/home/subscribe-form";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Zavři záložky, otevři knížku",
  description:
    "Místo pro lidi, kteří si ještě umí sednout v tichu. Jednou za měsíc papírová pozvánka na tichý večer bez telefonu.",
});

const container = "mx-auto w-full max-w-[1240px] px-8";

export default function HomePage() {
  return (
    <div className="overflow-x-clip bg-[#f7f8f4] text-[17px] leading-relaxed text-[#2b332a]">
      <section className="bg-[#202b25] text-white">
        <div className={`${container} grid gap-12 pb-[88px] pt-6 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
          <div className="flex min-w-0 flex-col items-start gap-6 pt-6">
            <h1 className="text-balance font-serif text-[clamp(44px,5.6vw,72px)] font-medium leading-[1.02] tracking-[-0.01em]">
              Máš v&nbsp;hlavě milion otevřených záložek?
            </h1>
            <p className="text-balance font-serif text-[32px] leading-tight">
              Zavři je. Jednu si nech v&nbsp;knížce.
            </p>
            <p className="max-w-[400px] text-lg">
              Jednou za měsíc ti pošleme pozvánku na tichý večer. Papírovou.
            </p>
            <a
              href="#posta"
              className="inline-flex min-h-[54px] items-center rounded-full bg-[#f0c46b] px-[30px] font-semibold text-[#202b25] transition-colors hover:bg-[#f4d08a]"
            >
              Chci Tichou poštu
            </a>
          </div>
          <QuietWindow />
        </div>
      </section>

      <section className={`${container} py-24 lg:pb-[104px] lg:pt-[120px]`}>
        <h2 className="max-w-[940px] text-balance font-serif text-[clamp(34px,4.4vw,56px)] leading-[1.14] text-sage-900">
          Možná nejsme divní. Možná jsme jen unavení z&nbsp;toho, jak hlasitý se stal svět.
        </h2>
        <p className="mt-8 max-w-[560px] text-[19px]">
          Tichý kout je místo pro lidi, kteří si ještě umí sednout v&nbsp;tichu. A&nbsp;pro ty,
          kteří by to rádi zase uměli.
        </p>
      </section>

      <section id="pohled" className="scroll-mt-4 bg-[#f3e6cb]">
        <div className={`${container} grid items-center gap-16 py-[104px] lg:grid-cols-[2fr_3fr]`}>
          <div className="flex min-w-0 flex-col gap-5">
            <h2 className="font-serif text-5xl font-medium leading-[1.08]">
              Mezi účty a letáky najdeš něco pro sebe
            </h2>
            <p className="max-w-[440px]">
              Každý měsíc přijde jeden pohled. Klidný obrázek, pár vět a malá výzva na večer bez
              telefonu.
            </p>
            <p className="max-w-[440px]">Až ho dočteš, založ si s&nbsp;ním knížku.</p>
          </div>
          <div className="flex min-w-0 flex-col">
            <Image
              src="/home/lampicka.jpg"
              alt="Líc pohledu: stoh starých knih, hrnek a rozsvícená lampa"
              width={1200}
              height={800}
              sizes="(min-width: 1024px) 540px, 78vw"
              className="aspect-[148/105] w-[78%] object-cover shadow-md"
            />
            <div className="relative -mt-[72px] flex w-[86%] flex-wrap gap-6 self-end bg-white p-7 shadow-lg">
              <p className="min-w-0 flex-[1.7_1_224px] font-handwriting text-[25px] leading-[1.22] text-[#2b5fad]">
                Každý máme jednu knihu, kterou jsme odložili uprostřed věty. Najdi ji. Nemusíš ji
                dočíst, jen se podívej, kde jsi tenkrát byla. Možná tam na tebe čeká kousek tebe.
                Tenhle pohled si v&nbsp;ní nech jako záložku.
              </p>
              <div
                aria-hidden
                className="flex min-h-[148px] min-w-0 flex-[1_1_120px] flex-col gap-5 border-l border-sage-300 pl-6"
              >
                <div className="h-[68px] w-14 self-end border border-dashed border-sage-500" />
                <div className="mt-auto h-px bg-sage-300" />
                <div className="h-px bg-sage-300" />
                <div className="h-px bg-sage-300" />
                <div className="h-px bg-sage-300" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="vecer"
        className={`${container} grid scroll-mt-4 items-start gap-16 py-28 lg:grid-cols-[2fr_3fr]`}
      >
        <div className="flex min-w-0 flex-col gap-5">
          <h2 className="font-serif text-5xl font-medium leading-[1.08]">
            Nemusíš čekat na pošťáka
          </h2>
          <p className="max-w-[420px]">
            Deset minut bez telefonu zvládneš i dnes. Vyber si, co ti teď udělá nejlíp.
          </p>
        </div>
        <Rituals />
      </section>

      <section id="posta" className="scroll-mt-4 bg-[#202b25] text-white">
        <div className={`${container} grid items-center gap-16 py-28 lg:grid-cols-2`}>
          <div className="flex min-w-0 flex-col gap-6">
            <h2 className="font-serif text-[clamp(46px,5vw,64px)] font-medium leading-[1.04]">
              Tichá pošta
            </h2>
            <p className="max-w-[440px] text-lg">
              Jeden pohled měsíčně rovnou do schránky. Pro tebe, nebo pro někoho, kdo má všechno už
              přečtené.
            </p>
            <Image
              src="/home/kniha.jpg"
              alt="Zavřená kniha na lněné látce"
              width={1200}
              height={800}
              sizes="(min-width: 1024px) 480px, 100vw"
              className="aspect-[3/2] w-full max-w-[480px] rounded-3xl object-cover"
            />
          </div>
          <div className="min-w-0 rounded-3xl bg-[#f7f8f4] p-7 text-[#2b332a] sm:p-10">
            <SubscribeForm />
          </div>
        </div>
      </section>

      <section className={`${container} pt-[72px]`}>
        <p className="font-serif text-3xl leading-snug">
          Myslíš na někoho? Někdy stačí pár vět.{" "}
          <Link
            href="/pohledy"
            className="text-sage-700 underline underline-offset-[5px] hover:text-sage-600"
          >
            Napsat mu vlastní pohled
          </Link>
        </p>
      </section>
    </div>
  );
}
