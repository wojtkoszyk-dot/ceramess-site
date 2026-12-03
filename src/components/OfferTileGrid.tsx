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
  /** Optional custom tile images (one per cell, logical order). */
  tileSources?: Array<{ src?: string; alt?: string; turn?: 0 | 90 | 180 | 270 }>;
  /** Cell shape. Portrait matches the manufactory tiles. */
  shape?: "portrait" | "square";
  /** Click-to-expand. Off for a static geometry grid. */
  expandable?: boolean;
  /** Gap classes. Defaults keep the manufactory spacing. */
  gapClassName?: string;
};

const CREAM = "/offer-collage-v3.png";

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
  tileSources,
  shape = "portrait",
  expandable = true,
  gapClassName = "gap-1.5 [--offer-gap:0.375rem] md:gap-2 md:[--offer-gap:0.5rem]",
}: OfferTileGridProps) {
  const shown = visibleCols ?? cols;
  const isCarousel = shown < cols;
  const copies = isCarousel ? 3 : 1;
  const trackCols = cols * copies;
  const total = cols * rows;
  const useCustom = Boolean(tileSources?.length);

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [offset, setOffset] = useState(isCarousel ? cols : 0);
  const [animate, setAnimate] = useState(true);
  const jumping = useRef(false);

  const active =
    expandedIndex === null ? null : expandBlock(expandedIndex, trackCols);
  const coveredSet = new Set(active?.covered ?? []);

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
      const custom = useCustom ? tileSources![i] : undefined;
      const special = useCustom ? undefined : SPECIAL[i];
      const isExpanded = expandable && expandedIndex === ti;
      const isCovered =
        expandable &&
        expandedIndex !== null &&
        coveredSet.has(ti) &&
        !isExpanded;
      const block = expandBlock(ti, trackCols);
      const label = custom?.alt ?? special?.alt;
      const image = special ? (
        <>
          <Image
            src={special.collapsed}
            alt=""
            fill
            sizes="(max-width: 768px) 33vw, 16vw"
            className={`object-cover transition-opacity duration-500 ${
              isExpanded ? "opacity-0" : "opacity-100"
            }`}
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
          src={custom?.src ?? CREAM}
          alt={custom?.alt ?? ""}
          fill
          sizes={
            shape === "square"
              ? "(max-width: 768px) 25vw, 12vw"
              : "(max-width: 768px) 33vw, 16vw"
          }
          className="object-cover"
          style={
            custom?.turn ? { transform: `rotate(${custom.turn}deg)` } : undefined
          }
        />
      );

      return (
        <div
          key={`${copy}-${i}`}
          className={`relative transition-opacity duration-500 ${
            shape === "square" ? "aspect-square" : "aspect-[1/2]"
          } ${isCovered ? "pointer-events-none opacity-0" : "opacity-100"}`}
          style={{
            gridColumn: copy * cols + (i % cols) + 1,
            gridRow: Math.floor(i / cols) + 1,
          }}
        >
          {expandable ? (
            <button
              type="button"
              onClick={() =>
                setExpandedIndex((prev) => (prev === ti ? null : ti))
              }
              aria-expanded={isExpanded}
              aria-label={label}
              className={`absolute inset-y-0 overflow-hidden border-0 bg-transparent p-0 outline-none will-change-[width] focus-visible:ring-2 focus-visible:ring-accent ${
                isExpanded ? "z-20" : "z-10 hover:brightness-[0.98]"
              }`}
              style={{
                [block.originX]: 0,
                width: isExpanded ? "calc(200% + var(--offer-gap))" : "100%",
                height: "100%",
                transition: "width 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {image}
            </button>
          ) : (
            <div className="absolute inset-0 overflow-hidden">{image}</div>
          )}
        </div>
      );
    })
  ).flat();

  const grid = (
    <div
      className={`grid self-start overflow-visible ${gapClassName} ${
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

      <div className="mt-6 flex items-center justify-center gap-8">
        <button
          type="button"
          aria-label={prevLabel}
          onClick={() => go(-1)}
          className="p-1 text-stone transition-colors hover:text-dark"
        >
          <svg
            width="16"
            height="10"
            viewBox="0 0 16 10"
            fill="none"
            aria-hidden
          >
            <path
              d="M15.5 5H0.5M0.5 5L4.5 1M0.5 5L4.5 9"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeLinecap="square"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label={nextLabel}
          onClick={() => go(1)}
          className="p-1 text-stone transition-colors hover:text-dark"
        >
          <svg
            width="16"
            height="10"
            viewBox="0 0 16 10"
            fill="none"
            aria-hidden
          >
            <path
              d="M0.5 5H15.5M15.5 5L11.5 1M15.5 5L11.5 9"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
