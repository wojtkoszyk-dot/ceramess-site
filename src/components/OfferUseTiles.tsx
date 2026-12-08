"use client";

import { useState } from "react";
import type { OfferUse } from "@/i18n/types";

const face =
  "absolute inset-0 overflow-hidden rounded-sm [backface-visibility:hidden]";
const tileShadow = "shadow-[0_8px_20px_-8px_rgba(30,30,30,0.35)]";

export function OfferUseTiles({ uses }: { uses: OfferUse[] }) {
  const [open, setOpen] = useState<string[]>([]);

  return (
    <ul className="mt-12 grid w-full max-w-2xl grid-cols-3 gap-2.5">
      {uses.map((use) => {
        const flipped = open.includes(use.label);

        return (
          <li key={use.label} className="relative aspect-square [perspective:800px]">
            <button
              type="button"
              aria-pressed={flipped}
              onClick={() =>
                setOpen((current) =>
                  current.includes(use.label)
                    ? current.filter((label) => label !== use.label)
                    : [...current, use.label],
                )
              }
              className={`absolute inset-0 cursor-pointer border-0 bg-transparent p-0 [transform-style:preserve-3d] transition-transform duration-700 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                flipped ? "[transform:rotateY(180deg)]" : ""
              }`}
            >
              <span
                className={`${face} flex items-center justify-center bg-[#F3F1E9] px-1.5 text-center font-display text-[0.7rem] font-extralight leading-tight text-dark sm:text-sm ${tileShadow}`}
              >
                {use.label}
              </span>
              <span
                className={`${face} bg-[#F3F1E9] [transform:rotateY(180deg)] ${tileShadow}`}
              >
                {use.image ? (
                  <img
                    src={use.image}
                    alt={use.imageAlt ?? ""}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
