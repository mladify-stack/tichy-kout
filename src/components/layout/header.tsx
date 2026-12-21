"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/utils";
import { HeaderNav } from "./header-nav";

const homeLinks = [
  { href: "#pohled", label: "Co přijde poštou" },
  { href: "#vecer", label: "Tichý večer" },
  { href: "#posta", label: "Tichá pošta" },
];

export function Header() {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <header className="bg-[#202b25] text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-8 py-6">
          <Link href="/" className="font-serif text-3xl leading-[44px]" aria-label={`${APP_NAME} — domů`}>
            {APP_NAME}
          </Link>
          <nav aria-label="Hlavní navigace" className="flex flex-wrap gap-x-7">
            {homeLinks.map((link) => (
              <a key={link.href} href={link.href} className="leading-[44px] hover:underline hover:underline-offset-4">
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-serif text-xl tracking-wide text-foreground transition-opacity hover:opacity-70"
          aria-label={`${APP_NAME} — domů`}
        >
          {APP_NAME}
        </Link>
        <HeaderNav />
      </div>
    </header>
  );
}
