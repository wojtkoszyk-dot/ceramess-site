"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type TransitionEvent,
} from "react";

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
  /** Click rotates a tile by 90 degrees. */
  rotatable?: boolean;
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

type QuarterTurn = 0 | 90 | 180 | 270;

type PlacedTile = {
  src: string;
  alt: string;
  turn: QuarterTurn;
};

type OfferDrag = {
  pointerId: number;
  index: number;
  src: string;
  turn: QuarterTurn;
  x: number;
  y: number;
  moved: boolean;
};

function placeTiles(
  sources: OfferTileGridProps["tileSources"]
): PlacedTile[] {
  return (sources ?? []).map((tile) => ({
    src: tile.src ?? CREAM,
    alt: tile.alt ?? "",
    turn: tile.turn ?? 0,
  }));
}

function tileAtPoint(x: number, y: number) {
  for (const element of document.elementsFromPoint(x, y)) {
    if (!(element instanceof Element)) continue;
    const cell = element.closest<HTMLElement>("[data-offer-tile]");
    if (cell?.dataset.offerTile) return Number(cell.dataset.offerTile);
  }
  return null;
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
  rotatable = false,
  gapClassName = "gap-1.5 [--offer-gap:0.375rem] md:gap-2 md:[--offer-gap:0.5rem]",
}: OfferTileGridProps) {
  const shown = visibleCols ?? cols;
  const isCarousel = shown < cols;
  const copies = isCarousel ? 3 : 1;
  const trackCols = cols * copies;
  const total = cols * rows;
  const useCustom = Boolean(tileSources?.length);

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [placed, setPlaced] = useState<PlacedTile[]>(() => placeTiles(tileSources));
  const [ghost, setGhost] = useState<{ src: string; turn: QuarterTurn; x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [offset, setOffset] = useState(isCarousel ? cols : 0);
  const [animate, setAnimate] = useState(true);
  const jumping = useRef(false);
  const dragRef = useRef<OfferDrag | null>(null);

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

  useEffect(() => {
    if (!rotatable) return;

    function finish(event: PointerEvent) {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      const index = tileAtPoint(event.clientX, event.clientY);
      const moved = drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6;

      if (moved && index != null && index !== drag.index) {
        setPlaced((current) => {
          if (index < 0 || index >= current.length) return current;
          const next = current.slice();
          const held = next[drag.index];
          next[drag.index] = next[index];
          next[index] = held;
          return next;
        });
      } else if (!moved) {
        setPlaced((current) =>
          current.map((tile, tileIndex) =>
            tileIndex === drag.index
              ? { ...tile, turn: ((tile.turn + 90) % 360) as QuarterTurn }
              : tile
          )
        );
      }

      setGhost(null);
      setOver(null);
      setDraggingIndex(null);
    }

    function move(event: PointerEvent) {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6) {
        drag.moved = true;
        setDraggingIndex(drag.index);
      }
      if (!drag.moved) return;
      setGhost({ src: drag.src, turn: drag.turn, x: event.clientX, y: event.clientY });
      setOver(tileAtPoint(event.clientX, event.clientY));
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, [rotatable]);

  function beginDrag(event: ReactPointerEvent<HTMLButtonElement>, index: number) {
    if (event.button !== 0) return;
    const tile = placed[index];
    if (!tile) return;
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      index,
      src: tile.src,
      turn: tile.turn,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  }

  const tiles = Array.from({ length: copies }, (_, copy) =>
    Array.from({ length: total }, (_, i) => {
      const ti = trackIndex(copy, i, cols, trackCols);
      const placedTile = rotatable ? placed[i] : undefined;
      const custom = placedTile ?? (useCustom ? tileSources![i] : undefined);
      const turn = placedTile?.turn ?? 0;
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
          key={rotatable ? custom?.src : undefined}
          src={custom?.src ?? CREAM}
          alt={rotatable ? "" : (custom?.alt ?? "")}
          draggable={false}
          fill
          sizes={
            shape === "square"
              ? "(max-width: 768px) 25vw, 12vw"
              : "(max-width: 768px) 33vw, 16vw"
          }
          className={`object-cover${rotatable ? " transition-transform duration-200 ease-out" : ""}`}
          style={
            rotatable
              ? { transform: `rotate(${turn}deg)` }
              : custom?.turn
                ? { transform: `rotate(${custom.turn}deg)` }
                : undefined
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
          ) : rotatable ? (
            <button
              type="button"
              data-offer-tile={i}
              onPointerDown={(event) => beginDrag(event, i)}
              aria-label={label ?? imageAlt}
              className={`absolute inset-0 cursor-grab touch-none overflow-hidden border-0 bg-[#F3F1E9] p-0 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing ${
                draggingIndex === i ? "opacity-40" : ""
              } ${over === i && draggingIndex !== i ? "ring-2 ring-accent ring-inset" : ""}`}
            >
              {image}
            </button>
          ) : (
            <div className="absolute inset-0 overflow-hidden bg-[#F3F1E9] shadow-sm">{image}</div>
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

  const lifted = ghost ? (
    <img
      src={ghost.src}
      alt=""
      draggable={false}
      className="pointer-events-none fixed z-50 aspect-square w-20 object-cover shadow-lg"
      style={{
        left: ghost.x,
        top: ghost.y,
        transform: `translate(-50%, -50%) rotate(${ghost.turn}deg)`,
      }}
    />
  ) : null;

  if (!isCarousel) {
    return (
      <>
        {grid}
        {lifted}
      </>
    );
  }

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
