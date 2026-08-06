"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type TransitionEvent } from "react";

type OfferTileGridProps = {
  imageAlt: string;
  rows?: number;
  cols?: number;
  /** How many columns are visible; if less than cols, enables carousel. */
  visibleCols?: number;
  prevLabel?: string;
  nextLabel?: string;
};

const CREAM = "/offer-collage-v3.png";
<<<<<<< HEAD
=======
const COLS = 6;
const ROWS = 4;
const TOTAL = COLS * ROWS;
>>>>>>> ce847cb7fa4ca5c599c59048419e72c82bbf5cbc

/** Special tiles: collapsed + expanded pair (logical indices in one copy). */
const SPECIAL: Record<
  number,
  { collapsed: string; expanded: string; alt: string }
> = {
  9: {
    collapsed: "/offer-tile-clay.png",
    expanded: "/offer-tile-clay-expanded.png",
    alt: "Minimalizm, geometria, prostota",
  },
  8: {
    collapsed: "/offer-tile-osb.png",
    expanded: "/offer-tile-osb-expanded.png",
    alt: "Wyjątkowe, niepowtarzalne",
  },
  4: {
    collapsed: "/offer-tile-checker.png",
    expanded: "/offer-tile-checker-expanded.png",
    alt: "Wszystko ręcznie",
  },
  7: {
    collapsed: "/offer-tile-stack.png",
    expanded: "/offer-tile-stack-expanded.png",
    alt: "Zero masówki",
  },
};

function cellPos(i: number, cols: number) {
  return { col: i % cols, row: Math.floor(i / cols) };
}

function expandBlock(i: number, trackCols: number) {
  const { col, row } = cellPos(i, trackCols);
  const startCol = col === trackCols - 1 ? col - 1 : col;
  const covered = [row * trackCols + startCol, row * trackCols + startCol + 1];
  const originX = col === startCol ? "left" : "right";
  return { covered, originX };
}

function trackIndex(copy: number, i: number, cols: number, trackCols: number) {
  const { col, row } = cellPos(i, cols);
  return row * trackCols + copy * cols + col;
}

export function OfferTileGrid({
  imageAlt,
  rows = 4,
  cols = 6,
  visibleCols,
  prevLabel = "Poprzednie",
  nextLabel = "Następne",
}: OfferTileGridProps) {
  const shown = visibleCols ?? cols;
  const isCarousel = shown < cols;
  const copies = isCarousel ? 3 : 1;
  const trackCols = cols * copies;
  const total = cols * rows;

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [offset, setOffset] = useState(isCarousel ? cols : 0);
  const [animate, setAnimate] = useState(true);
  const jumping = useRef(false);

  const active =
    expandedIndex === null ? null : expandBlock(expandedIndex, trackCols);
  const coveredSet = new Set(active?.covered ?? []);

<<<<<<< HEAD
  const normalize = useCallback(
    (o: number) => {
      if (o < cols) return o + cols;
      if (o >= cols * 2) return o - cols;
      return o;
    },
    [cols]
  );

  const go = (dir: -1 | 1) => {
    if (!isCarousel || jumping.current) return;
    setExpandedIndex(null);
    setAnimate(true);
    setOffset((o) => o + dir);
  };

  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (!isCarousel) return;
    if (e.target !== e.currentTarget) return;
    if (e.propertyName !== "transform") return;
    if (offset >= cols && offset < cols * 2) return;

    jumping.current = true;
    setAnimate(false);
    setOffset(normalize(offset));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        jumping.current = false;
        setAnimate(true);
      });
    });
  };

  const tiles = Array.from({ length: copies }, (_, copy) =>
    Array.from({ length: total }, (_, i) => {
      const ti = trackIndex(copy, i, cols, trackCols);
      const special = SPECIAL[i];
      const isExpanded = expandedIndex === ti;
      const isCovered =
        expandedIndex !== null && coveredSet.has(ti) && !isExpanded;
      const block = expandBlock(ti, trackCols);

      return (
        <div
          key={`${copy}-${i}`}
          className={`relative aspect-[1/2] transition-opacity duration-500 ${
            isCovered ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          style={{
            gridColumn: copy * cols + (i % cols) + 1,
            gridRow: Math.floor(i / cols) + 1,
          }}
        >
          <button
            type="button"
            onClick={() =>
              setExpandedIndex((prev) => (prev === ti ? null : ti))
            }
            aria-expanded={isExpanded}
            aria-label={special?.alt}
            className={`absolute inset-y-0 overflow-hidden border-0 bg-transparent p-0 outline-none will-change-[width] focus-visible:ring-2 focus-visible:ring-accent ${
              isExpanded ? "z-20" : "z-10 hover:brightness-[0.98]"
=======
  return (
    <div
      className="grid w-full grid-cols-6 gap-1.5 self-start overflow-visible [--offer-gap:0.375rem] md:gap-2 md:[--offer-gap:0.5rem]"
      aria-label={imageAlt}
    >
      {Array.from({ length: TOTAL }, (_, i) => {
        const special = SPECIAL[i];
        const isExpanded = expandedIndex === i;
        const isCovered =
          expandedIndex !== null && coveredSet.has(i) && !isExpanded;
        const block = expandBlock(i);

        return (
          <div
            key={i}
            className={`relative aspect-[100/50] transition-opacity duration-500 ${
              isCovered ? "pointer-events-none opacity-0" : "opacity-100"
>>>>>>> ce847cb7fa4ca5c599c59048419e72c82bbf5cbc
            }`}
            style={{
              [block.originX]: 0,
              width: isExpanded ? "calc(200% + var(--offer-gap))" : "100%",
              height: "100%",
              transition: "width 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
<<<<<<< HEAD
            {special ? (
              <>
=======
            <button
              type="button"
              onClick={() =>
                setExpandedIndex((prev) => (prev === i ? null : i))
              }
              aria-expanded={isExpanded}
              aria-label={special?.alt}
              className={`absolute overflow-hidden rounded-[6px] border-0 bg-transparent p-0 outline-none will-change-[width,height] focus-visible:ring-2 focus-visible:ring-accent ${
                isExpanded ? "z-20" : "z-10 hover:brightness-[0.98]"
              }`}
              style={{
                [block.originX]: 0,
                [block.originY]: 0,
                width: isExpanded ? "calc(200% + var(--offer-gap))" : "100%",
                height: isExpanded ? "calc(200% + var(--offer-gap))" : "100%",
                transition:
                  "width 0.55s cubic-bezier(0.22, 1, 0.36, 1), height 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {special ? (
                <>
                  <Image
                    src={special.collapsed}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 33vw, 16vw"
                    className={`object-contain transition-opacity duration-500 ${
                      isExpanded ? "opacity-0" : "opacity-100"
                    }`}
                    aria-hidden
                  />
                  <Image
                    src={special.expanded}
                    alt={special.alt}
                    fill
                    sizes="(max-width: 768px) 33vw, 16vw"
                    className={`object-contain transition-opacity duration-500 ${
                      isExpanded ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </>
              ) : (
>>>>>>> ce847cb7fa4ca5c599c59048419e72c82bbf5cbc
                <Image
                  src={special.collapsed}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 33vw, 16vw"
<<<<<<< HEAD
<<<<<<< HEAD
                  className={`object-cover transition-opacity duration-500 ${
                    isExpanded ? "opacity-0" : "opacity-100"
                  }`}
=======
                  className="object-cover"
>>>>>>> ce847cb7fa4ca5c599c59048419e72c82bbf5cbc
=======
                  className="object-contain"
>>>>>>> parent of ce847cb (update)
                  aria-hidden
                />
                <Image
                  src={special.expanded}
                  alt={special.alt}
                  fill
                  sizes="(max-width: 768px) 33vw, 16vw"
                  className={`object-cover transition-opacity duration-500 ${
                    isExpanded ? "opacity-100" : "opacity-0"
                  }`}
                />
              </>
            ) : (
              <Image
                src={CREAM}
                alt=""
                fill
                sizes="(max-width: 768px) 33vw, 16vw"
                className="object-cover"
                aria-hidden
              />
            )}
          </button>
        </div>
      );
    })
  ).flat();

  const grid = (
    <div
      className={`grid gap-1.5 self-start overflow-visible [--offer-gap:0.375rem] md:gap-2 md:[--offer-gap:0.5rem] ${
        isCarousel && animate
          ? "transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          : ""
      }`}
      style={{
        gridTemplateColumns: `repeat(${trackCols}, 1fr)`,
        ...(isCarousel
          ? {
              width: `${(trackCols / shown) * 100}%`,
              transform: `translateX(-${(offset / trackCols) * 100}%)`,
            }
          : { width: "100%" }),
      }}
      aria-label={imageAlt}
      onTransitionEnd={handleTransitionEnd}
    >
      {tiles}
    </div>
  );

  if (!isCarousel) return grid;

  return (
    <div className="relative">
      <div className="overflow-hidden">{grid}</div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label={prevLabel}
          onClick={() => go(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-dark shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          ←
        </button>
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => go(1)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-dark shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
        >
          →
        </button>
      </div>
    </div>
  );
}
