"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/utils";

export function Footer() {
  const pathname = usePathname();
  const year = new Date().getFullYear();

  if (pathname === "/") {
    return (
      <footer className="bg-[#f7f8f4] text-[#2b332a]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-x-16 gap-y-6 px-8 pb-16 pt-14">
          <div>
            <p className="font-serif text-3xl">{APP_NAME}</p>
            <p className="mt-2">Teď už klidně zavři i tuhle stránku.</p>
          </div>
          <ul className="flex flex-wrap gap-x-7 underline underline-offset-4">
            <li><Link href="/kontakt" className="leading-[44px]">Kontakt</Link></li>
            <li><a href="https://www.instagram.com/tichy_kout/" className="leading-[44px]">Instagram</a></li>
            <li><Link href="/ucet" className="leading-[44px]">Můj účet</Link></li>
            <li><Link href="/obchodni-podminky" className="leading-[44px]">Obchodní podmínky</Link></li>
            <li><Link href="/gdpr" className="leading-[44px]">Ochrana osobních údajů</Link></li>
          </ul>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-border/60 bg-warm-50/50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-serif text-lg">{APP_NAME}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Místo, kam přijdete na chvíli zpomalit.
            </p>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Navigace</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/pohledy" className="hover:text-foreground">Vyber pohled</Link></li>
              <li><Link href="/jak-to-funguje" className="hover:text-foreground">Jak to funguje</Link></li>
              <li><Link href="/kontakt" className="hover:text-foreground">Kontakt</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Účet</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/ucet" className="hover:text-foreground">Můj účet</Link></li>
              <li><Link href="/objednavky" className="hover:text-foreground">Moje objednávky</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Právní</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/obchodni-podminky" className="hover:text-foreground">Obchodní podmínky</Link></li>
              <li><Link href="/gdpr" className="hover:text-foreground">GDPR</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-border/60 pt-6 text-center text-xs text-muted-foreground">
          © {year} {APP_NAME}. Všechna práva vyhrazena.
        </div>
      </div>
    </footer>
  );
}
