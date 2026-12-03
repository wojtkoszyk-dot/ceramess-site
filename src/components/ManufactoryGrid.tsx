"use client";

import Image from "next/image";
import { useState } from "react";

type ManufactoryTile = {
  src: string;
  alt: string;
};

type ManufactoryGridProps = {
  label: string;
  tiles?: Array<ManufactoryTile | null>;
};

const COLS = 4;
const ROWS = 3;
const COUNT = COLS * ROWS;

function growthOrigin(index: number) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);

  return {
    x: col === COLS - 1 ? "right" : "left",
    y: row === ROWS - 1 ? "bottom" : "top",
  } as const;
}

export function ManufactoryGrid({ label, tiles }: ManufactoryGridProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="mt-10 grid grid-cols-4 gap-1" aria-label={label}>
      {Array.from({ length: COUNT }, (_, index) => {
        const open = expanded === index;
        const origin = growthOrigin(index);
        const tile = tiles?.[index];

        return (
          <div
            key={index}
            className={`relative aspect-square ${open ? "z-20" : "z-0"}`}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-label={tile?.alt ?? `${label} ${index + 1}`}
              onClick={() =>
                setExpanded((current) => (current === index ? null : index))
              }
              className="absolute cursor-pointer overflow-hidden border-0 bg-[#F3F1E9] p-0 hover:brightness-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none motion-reduce:!transition-none"
              style={{
                [origin.x]: 0,
                [origin.y]: 0,
                width: open ? "calc(200% + 0.25rem)" : "100%",
                height: open ? "calc(200% + 0.25rem)" : "100%",
                transition:
                  "width 550ms cubic-bezier(0.22, 1, 0.36, 1), height 550ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {tile ? (
                <>
                  <Image
                    src={tile.src}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, 40vw"
                    className="object-cover"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/10 to-transparent"
                  />
                </>
              ) : null}
            </button>
          </div>
        );
      })}
    </div>
  );
}
