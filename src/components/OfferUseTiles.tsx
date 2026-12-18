"use client";

import { useState } from "react";
import type { OfferUse } from "@/i18n/types";

const FLIP_GRAPHICS: Record<string, string> = {
  sciana: "/offer-uses/sciana-foto.jpg",
  obraz: "/offer-uses/obraz-foto.jpg",
  sztuka: "/offer-uses/sztuka-foto.jpg",
};

function flipKeyFor(icon: string) {
  if (icon.includes("sciana")) return "sciana";
  if (icon.includes("obraz")) return "obraz";
  if (icon.includes("sztuka")) return "sztuka";
  return null;
}

export function OfferUseTiles({ uses }: { uses: OfferUse[] }) {
  const [open, setOpen] = useState<Record<string, boolean>>({});

  return (
    <ul className="mt-[6rem] grid w-full max-w-2xl grid-cols-3 gap-4 pb-[3rem] lg:mt-[9rem] lg:max-w-none lg:pb-[6rem]">
      {uses.map((use) => {
        const key = flipKeyFor(use.icon);
        const shown = key ? open[key] === true : false;
        const graphic = key ? FLIP_GRAPHICS[key] : null;

        return (
          <li key={use.label} className="flex flex-col items-center gap-12 text-center">
            {graphic ? (
              <div className="grid w-full place-items-center [perspective:800px]">
                <div
                  className={`relative w-[55%] transition-transform duration-700 ease-in-out [transform-style:preserve-3d] motion-reduce:transition-none lg:w-[38.5%] ${shown ? "max-lg:[transform:rotateY(180deg)_scale(1.7)] lg:[transform:rotateY(180deg)_scale(1.35)]" : ""}`}
                >
                  <img
                    src={use.icon}
                    alt=""
                    aria-hidden={shown ? true : undefined}
                    className="h-auto w-full [backface-visibility:hidden]"
                  />
                  <img
                    src={graphic}
                    alt={shown ? (use.imageAlt ?? "") : ""}
                    aria-hidden={shown ? undefined : true}
                    className="absolute inset-0 h-full w-full object-contain [backface-visibility:hidden] [transform:rotateY(180deg)]"
                  />
                </div>
              </div>
            ) : (
              <img src={use.icon} alt="" className="h-auto w-[55%] lg:w-[38.5%]" />
            )}
            <button
              type="button"
              aria-pressed={key ? shown : undefined}
              onClick={() => {
                if (!key) return;
                setOpen((current) => ({ ...current, [key]: !current[key] }));
              }}
              className="btn-accent cursor-pointer !h-10 !px-4 !text-sm !font-light !tracking-normal shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] ![font-family:var(--font-poppins),system-ui,sans-serif] sm:!px-5"
            >
              {use.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
