const BLUE = "#476095";
const INK = "#1e1e1e";

type Kind = "peak" | "half" | "slope" | "plain";

function TileFace({ kind, invert }: { kind: Kind; invert: boolean }) {
  const top = invert ? "#ffffff" : BLUE;
  const bottom = invert ? BLUE : "#ffffff";
  const plain = invert ? BLUE : "#ffffff";

  return (
    <svg
      viewBox="0 0 100 100"
      className="h-auto w-full"
      aria-hidden
    >
      {kind === "plain" ? <rect width="100" height="100" fill={plain} /> : null}
      {kind === "half" ? (
        <>
          <rect width="100" height="100" fill={bottom} />
          <rect width="100" height="50" fill={top} />
          <line x1="0" y1="50" x2="100" y2="50" stroke={INK} strokeWidth="1.25" />
        </>
      ) : null}
      {kind === "peak" ? (
        <>
          <polygon points="0,50 50,28 100,50 100,100 0,100" fill={bottom} />
          <polygon points="0,0 100,0 100,50 50,28 0,50" fill={top} />
          <polyline
            points="0,50 50,28 100,50"
            fill="none"
            stroke={INK}
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
        </>
      ) : null}
      {kind === "slope" ? (
        <>
          <polygon points="0,28 100,50 100,100 0,100" fill={bottom} />
          <polygon points="0,0 100,0 100,50 0,28" fill={top} />
          <line x1="0" y1="28" x2="100" y2="50" stroke={INK} strokeWidth="1.25" />
        </>
      ) : null}
      <rect
        x="0.625"
        y="0.625"
        width="98.75"
        height="98.75"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
    </svg>
  );
}

const KINDS: Kind[] = ["peak", "half", "slope", "plain"];

const tileGridClass =
  "grid min-w-0 flex-1 grid-cols-4 gap-2 sm:gap-4 md:gap-5 lg:w-[calc((100%-7.5rem-1rem)/3)] lg:flex-none lg:gap-[calc(1.25rem/3)]";

function ArcTile({
  blue,
  arc,
  invert = false,
}: {
  blue: string;
  arc: string;
  invert?: boolean;
}) {
  return (
    <svg viewBox="0 0 100 100" className="h-auto w-full" aria-hidden>
      <rect width="100" height="100" fill={invert ? BLUE : "#ffffff"} />
      <path d={blue} fill={invert ? "#ffffff" : BLUE} />
      <path d={arc} fill="none" stroke={INK} strokeWidth="1.25" />
      <rect
        x="0.625"
        y="0.625"
        width="98.75"
        height="98.75"
        fill="none"
        stroke={INK}
        strokeWidth="1.25"
      />
    </svg>
  );
}

export function OfferFormTiles({
  variant = "base",
}: {
  variant?: "base" | "inverse" | "complement";
}) {
  if (variant === "complement") {
    return (
      <div className={tileGridClass}>
        <ArcTile
          invert
          blue="M 0 100 A 50 50 0 0 1 100 100 Z"
          arc="M 0 100 A 50 50 0 0 1 100 100"
        />
        <ArcTile
          blue="M 0 100 A 50 50 0 0 1 100 100 Z"
          arc="M 0 100 A 50 50 0 0 1 100 100"
        />
      </div>
    );
  }

  const invert = variant === "inverse";

  return (
    <div className={tileGridClass}>
      {KINDS.map((kind) => (
        <TileFace key={kind} kind={kind} invert={invert} />
      ))}
    </div>
  );
}

type Rotate = 0 | 90 | 180 | 270;

type MosaicTile =
  | { shape: Kind; invert: boolean; rotate: Rotate }
  | { shape: "bowl"; invert?: boolean; rotate: Rotate };

const MOSAIC: MosaicTile[] = [
  { shape: "peak", invert: false, rotate: 0 },
  { shape: "bowl", rotate: 0 },
  { shape: "half", invert: true, rotate: 90 },
  { shape: "slope", invert: false, rotate: 90 },
  { shape: "plain", invert: true, rotate: 0 },
  { shape: "bowl", invert: true, rotate: 270 },
  { shape: "peak", invert: true, rotate: 180 },
  { shape: "slope", invert: true, rotate: 270 },
  { shape: "half", invert: false, rotate: 0 },
  { shape: "bowl", invert: true, rotate: 90 },
  { shape: "slope", invert: false, rotate: 0 },
  { shape: "plain", invert: false, rotate: 0 },
  { shape: "peak", invert: false, rotate: 90 },
  { shape: "half", invert: false, rotate: 180 },
  { shape: "bowl", rotate: 270 },
  { shape: "slope", invert: true, rotate: 180 },
  { shape: "plain", invert: true, rotate: 0 },
  { shape: "peak", invert: true, rotate: 270 },
  { shape: "half", invert: false, rotate: 90 },
  { shape: "peak", invert: false, rotate: 180 },
  { shape: "bowl", rotate: 180 },
  { shape: "slope", invert: false, rotate: 270 },
  { shape: "bowl", invert: true, rotate: 0 },
  { shape: "plain", invert: false, rotate: 0 },
  { shape: "peak", invert: true, rotate: 90 },
  { shape: "half", invert: true, rotate: 0 },
  { shape: "bowl", invert: true, rotate: 180 },
  { shape: "slope", invert: true, rotate: 0 },
  { shape: "plain", invert: true, rotate: 0 },
  { shape: "half", invert: true, rotate: 180 },
  { shape: "bowl", invert: true, rotate: 90 },
  { shape: "peak", invert: false, rotate: 0 },
  { shape: "slope", invert: false, rotate: 180 },
  { shape: "bowl", rotate: 0 },
  { shape: "peak", invert: true, rotate: 0 },
  { shape: "plain", invert: false, rotate: 0 },
];

function MosaicCell({ tile }: { tile: MosaicTile }) {
  const turn =
    tile.rotate === 90
      ? "rotate-90"
      : tile.rotate === 180
        ? "rotate-180"
        : tile.rotate === 270
          ? "-rotate-90"
          : "";

  return (
    <div className={turn}>
      {tile.shape === "bowl" ? (
        <ArcTile
          invert={tile.invert}
          blue="M 0 100 A 50 50 0 0 1 100 100 Z"
          arc="M 0 100 A 50 50 0 0 1 100 100"
        />
      ) : (
        <TileFace kind={tile.shape} invert={tile.invert} />
      )}
    </div>
  );
}

export function OfferTileComposition() {
  return (
    <div
      className="mt-12 grid w-full grid-cols-9 gap-0.5"
      role="img"
      aria-label="Kompozycja kafli z bazy, inwersji i dopełnienia"
    >
      {MOSAIC.map((tile, index) => (
        <MosaicCell key={index} tile={tile} />
      ))}
    </div>
  );
}
