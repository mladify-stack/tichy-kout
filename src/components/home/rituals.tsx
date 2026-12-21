"use client";

import { useState } from "react";

const RITUALS = [
  {
    name: "Jen si sednout",
    text: "Najdi klidné místo a nic nedělej. Myšlenky přijdou a zase odejdou. Ty se jen vracej k dechu.",
  },
  {
    name: "Projít se bez sluchátek",
    text: "Stačí kolem domu. Poslouchej kroky, vítr a město někde v dálce.",
  },
  {
    name: "Přečíst jednu stránku",
    text: "Pomalu a jen jednu. Ne pro výkon, ale pro ten pocit být na chvíli v jiném světě.",
  },
  {
    name: "Uvařit si čaj",
    text: "A pak ho opravdu vypít. Teplo v rukách, chuť a chvíle, kdy nikam nemusíš.",
  },
];

export function Rituals() {
  const [open, setOpen] = useState<number | null>(2);

  return (
    <div className="min-w-0">
      {RITUALS.map((ritual, i) => (
        <div key={ritual.name} className="border-t border-sage-300">
          <h3>
            <button
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              aria-controls={`ritual-${i}`}
              className="min-h-[72px] w-full py-3 text-left font-serif text-3xl leading-tight transition-colors hover:text-sage-600"
            >
              {ritual.name}
            </button>
          </h3>
          <p id={`ritual-${i}`} hidden={open !== i} className="max-w-[520px] pb-7">
            {ritual.text}
          </p>
        </div>
      ))}
    </div>
  );
}
