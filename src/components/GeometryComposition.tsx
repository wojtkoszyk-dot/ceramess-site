import Image from "next/image";

type Turn = 0 | 90 | 180 | 270;

type Cell = {
  id: number;
  turn: Turn;
};

/** 4×6 abstract field. Quarter-turns never touch, so the mix stays irregular. */
const CELLS: Cell[] = [
  { id: 3, turn: 90 },
  { id: 1, turn: 180 },
  { id: 6, turn: 0 },
  { id: 7, turn: 270 },
  { id: 8, turn: 0 },
  { id: 2, turn: 180 },
  { id: 5, turn: 0 },
  { id: 4, turn: 180 },
  { id: 2, turn: 0 },
  { id: 1, turn: 180 },
  { id: 6, turn: 0 },
  { id: 3, turn: 90 },
  { id: 1, turn: 180 },
  { id: 7, turn: 0 },
  { id: 8, turn: 270 },
  { id: 5, turn: 180 },
  { id: 4, turn: 0 },
  { id: 6, turn: 180 },
  { id: 2, turn: 90 },
  { id: 3, turn: 0 },
  { id: 1, turn: 180 },
  { id: 7, turn: 0 },
  { id: 5, turn: 270 },
  { id: 4, turn: 180 },
];

type GeometryCompositionProps = {
  imageAlt: string;
};

export function GeometryComposition({ imageAlt }: GeometryCompositionProps) {
  return (
    <div
      className="grid grid-cols-6 gap-px"
      aria-label={imageAlt}
    >
      {CELLS.map((cell, index) => (
        <div key={index} className="relative aspect-square overflow-hidden">
          <Image
            src={`/offer-geometry/tile-${cell.id}.png`}
            alt=""
            fill
            sizes="(max-width: 768px) 16vw, 8vw"
            className="object-cover"
            style={{ transform: cell.turn ? `rotate(${cell.turn}deg)` : undefined }}
          />
        </div>
      ))}
    </div>
  );
}
