"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

type Turn = 0 | 90 | 180 | 270;

type Cell = {
  id: number;
  turn: Turn;
};

type DragSource = { kind: "grid"; index: number } | { kind: "palette"; id: number };

type DragState = {
  pointerId: number;
  source: DragSource;
  id: number;
  turn: Turn;
  x: number;
  y: number;
  moved: boolean;
};

type TileSize = 5 | 10;

type Step = {
  cells: Cell[];
  cols: number;
  rows: number;
  tileSize: TileSize;
  glazeId: number;
  lightGlazeId: number;
};

type TileCreatorProps = {
  sizeLabel: string;
  sizeSmall: string;
  sizeLarge: string;
  gridSize: string;
  across: string;
  down: string;
  color: string;
  colorBase: string;
  colorComplement: string;
  design: string;
  hint: string;
  yours: string;
  shuffle: string;
  undo: string;
  save: string;
  home: string;
  clear: string;
  pdfSize: string;
  pdfGlaze: string;
  pdfDown: string;
  pdfAcross: string;
  imageAlt: string;
};

const TILES = [1, 2, 3, 4, 5, 6, 7, 8];
const PALETTE = [...TILES, 9, 10];
const PALETTE_ORDER = [...TILES, 10, 9];
const BLANK_TILE = 8;
const GLAZES = ["/kreator/szkliwo-1.jpg", "/kreator/szkliwo-2.jpg", "/kreator/szkliwo-3.jpg", "/kreator/szkliwo-4.jpg", "/kreator/szkliwo-5.jpg", "/kreator/szkliwo-6.jpg"];
const PLAIN_GLAZE = GLAZES.length + 1;
const MIN_COUNT = 1;
const MAX_COUNT = 16;
const CREAM = [240, 238, 226] as const;
const BLACK = [30, 30, 30] as const;
const AXIS = {
  x: BLACK[0] - CREAM[0],
  y: BLACK[1] - CREAM[1],
  z: BLACK[2] - CREAM[2],
};
const AXIS_LEN2 = AXIS.x * AXIS.x + AXIS.y * AXIS.y + AXIS.z * AXIS.z;

function fill(cols: number, rows: number): Cell[] {
  return Array.from({ length: cols * rows }, (_, index) => ({
    id: (index % TILES.length) + 1,
    turn: 0 as Turn,
  }));
}

function sameCells(a: Cell[], b: Cell[]) {
  if (a.length !== b.length) return false;
  return a.every((cell, index) => cell.id === b[index].id && cell.turn === b[index].turn);
}

function shuffled(cells: Cell[]) {
  const next = cells.map((cell) => ({ ...cell }));
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const held = next[index];
    next[index] = next[swap];
    next[swap] = held;
  }
  return next;
}

function resize(prev: Cell[], prevCols: number, cols: number, rows: number): Cell[] {
  const prevRows = prevCols > 0 ? Math.ceil(prev.length / prevCols) : 0;
  const next: Cell[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const kept = row < prevRows && col < prevCols ? prev[row * prevCols + col] : undefined;
      next.push(kept ?? { id: ((row * cols + col) % TILES.length) + 1, turn: 0 });
    }
  }

  return next;
}

function parseCount(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const count = Number(value);
  if (count < MIN_COUNT || count > MAX_COUNT) return null;
  return count;
}

const PROJECT_KEY = "ceramess-projekt";

function isTurn(value: unknown): value is Turn {
  return value === 0 || value === 90 || value === 180 || value === 270;
}

function readProject(): Step | null {
  try {
    const raw = window.localStorage.getItem(PROJECT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<Step>;
    if (data.tileSize !== 5 && data.tileSize !== 10) return null;
    if (!Number.isInteger(data.cols) || data.cols! < MIN_COUNT || data.cols! > MAX_COUNT) return null;
    if (!Number.isInteger(data.rows) || data.rows! < MIN_COUNT || data.rows! > MAX_COUNT) return null;
    if (!Number.isInteger(data.glazeId) || data.glazeId! < 1 || data.glazeId! > PLAIN_GLAZE) return null;
    if (
      data.lightGlazeId != null &&
      (!Number.isInteger(data.lightGlazeId) || data.lightGlazeId < 1 || data.lightGlazeId > PLAIN_GLAZE)
    ) {
      return null;
    }
    if (!Array.isArray(data.cells) || data.cells.length !== data.cols! * data.rows!) return null;

    const cells: Cell[] = [];
    for (const cell of data.cells) {
      if (!cell || typeof cell !== "object") return null;
      const { id, turn } = cell as Cell;
      if (!Number.isInteger(id) || id < 1 || id > PALETTE.length || !isTurn(turn)) return null;
      cells.push({ id, turn });
    }

    const lightGlazeId = data.lightGlazeId ?? PLAIN_GLAZE;
    const glazeId = data.glazeId === PLAIN_GLAZE ? 1 : data.glazeId!;

    return {
      cells,
      cols: data.cols!,
      rows: data.rows!,
      tileSize: data.tileSize,
      glazeId,
      lightGlazeId,
    };
  } catch {
    return null;
  }
}

function CountField({
  label,
  value,
  current,
  onChange,
}: {
  label: string;
  value: string;
  current: number;
  onChange: (value: string) => void;
}) {
  const count = parseCount(value) ?? current;

  function step(delta: number) {
    onChange(String(Math.min(MAX_COUNT, Math.max(MIN_COUNT, count + delta))));
  }

  return (
    <label className="flex items-center gap-3">
      <span className="w-16 font-mulish text-sm font-light text-stone">{label}</span>
      <div className="flex h-9 w-28 items-center rounded-full border border-stone/25 bg-white focus-within:border-accent">
        <button
          type="button"
          aria-label={`${label} −`}
          disabled={count <= MIN_COUNT}
          onClick={() => step(-1)}
          className="h-full w-8 cursor-pointer rounded-l-full border-0 bg-transparent font-poppins text-sm font-medium tracking-normal text-dark disabled:cursor-default disabled:text-stone/30"
        >
          −
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={MIN_COUNT}
          max={MAX_COUNT}
          value={value}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            if (parseCount(value) == null) onChange(String(current));
          }}
          className="h-full w-full [appearance:textfield] border-0 bg-transparent text-center font-poppins text-sm font-medium tracking-normal text-dark outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`${label} +`}
          disabled={count >= MAX_COUNT}
          onClick={() => step(1)}
          className="h-full w-8 cursor-pointer rounded-r-full border-0 bg-transparent font-poppins text-sm font-medium tracking-normal text-dark disabled:cursor-default disabled:text-stone/30"
        >
          +
        </button>
      </div>
    </label>
  );
}

function darkness(red: number, green: number, blue: number) {
  const t =
    ((red - CREAM[0]) * AXIS.x + (green - CREAM[1]) * AXIS.y + (blue - CREAM[2]) * AXIS.z) /
    AXIS_LEN2;
  return Math.min(1, Math.max(0, t));
}

async function loadOriginals() {
  const originals: ImageData[] = [];

  for (const id of PALETTE) {
    const image = new Image();
    image.src = `/offer-geometry/tile-${id}.png`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) continue;
    context.drawImage(image, 0, 0);
    originals.push(context.getImageData(0, 0, canvas.width, canvas.height));
  }

  return originals;
}

async function loadImageData(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

function solidGlaze() {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return new ImageData(8, 8);
  context.fillStyle = `rgb(${CREAM[0]}, ${CREAM[1]}, ${CREAM[2]})`;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

function scaledGlaze(glaze: ImageData, size: number) {
  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = glaze.width;
  sourceCanvas.height = glaze.height;
  const sourceContext = sourceCanvas.getContext("2d");
  if (!sourceContext) return null;
  sourceContext.putImageData(glaze, 0, 0);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(sourceCanvas, 0, 0, size, size);
  return context.getImageData(0, 0, size, size).data;
}

function recolorWithGlaze(originals: ImageData[], dark: ImageData, light: ImageData) {
  const size = 640;
  const darkPixels = scaledGlaze(dark, size);
  const lightPixels = scaledGlaze(light, size);
  if (!darkPixels || !lightPixels) return originals.map(() => "");

  return originals.map((source) => {
    const sourceCanvas = document.createElement("canvas");
    sourceCanvas.width = source.width;
    sourceCanvas.height = source.height;
    const sourceContext = sourceCanvas.getContext("2d");
    if (!sourceContext) return "";
    sourceContext.putImageData(source, 0, 0);

    const maskCanvas = document.createElement("canvas");
    maskCanvas.width = size;
    maskCanvas.height = size;
    const maskContext = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!maskContext) return "";
    maskContext.imageSmoothingEnabled = true;
    maskContext.imageSmoothingQuality = "high";
    maskContext.drawImage(sourceCanvas, 0, 0, size, size);
    const mask = maskContext.getImageData(0, 0, size, size).data;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return "";
    const colored = context.createImageData(size, size);
    const pixels = colored.data;

    for (let index = 0; index < pixels.length; index += 4) {
      const mix = darkness(mask[index], mask[index + 1], mask[index + 2]);
      pixels[index] = lightPixels[index] + mix * (darkPixels[index] - lightPixels[index]);
      pixels[index + 1] = lightPixels[index + 1] + mix * (darkPixels[index + 1] - lightPixels[index + 1]);
      pixels[index + 2] = lightPixels[index + 2] + mix * (darkPixels[index + 2] - lightPixels[index + 2]);
      pixels[index + 3] = 255;
    }

    context.putImageData(colored, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.92);
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

function pdfFromJpeg(jpeg: Uint8Array, width: number, height: number) {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let length = 0;
  const offsets: number[] = [];

  function push(bytes: Uint8Array) {
    chunks.push(bytes);
    length += bytes.length;
  }

  function pushText(text: string) {
    push(encoder.encode(text));
  }

  function object(body: string) {
    offsets.push(length);
    pushText(body);
  }

  const content = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n";
  pushText("%PDF-1.4\n");
  object("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  object("2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n");
  object(
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>\nendobj\n",
  );
  object(`4 0 obj\n<< /Length ${content.length} >>\nstream\n${content}endstream\nendobj\n`);
  offsets.push(length);
  pushText(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
  );
  push(jpeg);
  pushText("\nendstream\nendobj\n");

  const xref = length;
  pushText("xref\n0 6\n0000000000 65535 f \n");
  for (const offset of offsets) pushText(`${String(offset).padStart(10, "0")} 00000 n \n`);
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

function downloadPdf(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ceramess-projekt.pdf";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function cellAtPoint(x: number, y: number) {
  for (const element of document.elementsFromPoint(x, y)) {
    if (!(element instanceof Element)) continue;
    const cell = element.closest<HTMLElement>("[data-cell]");
    if (cell?.dataset.cell) return Number(cell.dataset.cell);
  }
  return null;
}

export function TileCreator({
  sizeLabel,
  sizeSmall,
  sizeLarge,
  gridSize,
  across,
  down,
  color,
  colorBase,
  colorComplement,
  design,
  hint,
  yours,
  shuffle,
  undo: undoLabel,
  save,
  home,
  clear,
  pdfSize,
  pdfGlaze,
  pdfDown,
  pdfAcross,
  imageAlt,
}: TileCreatorProps) {
  const [ready, setReady] = useState(false);
  const [tileSize, setTileSize] = useState<TileSize>(5);
  const [colsText, setColsText] = useState("5");
  const [rowsText, setRowsText] = useState("3");
  const [cols, setCols] = useState(5);
  const [rows, setRows] = useState(3);
  const [cells, setCells] = useState<Cell[]>(() => fill(5, 3));
  const [glazeId, setGlazeId] = useState(1);
  const [lightGlazeId, setLightGlazeId] = useState(PLAIN_GLAZE);
  const [canUndo, setCanUndo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [colored, setColored] = useState<string[]>([]);
  const [ghost, setGhost] = useState<{ id: number; turn: Turn; x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const shapeRef = useRef({ cols: 5, rows: 3 });
  const cellsRef = useRef(cells);
  const tileSizeRef = useRef(tileSize);
  const glazeRef = useRef(glazeId);
  const lightGlazeRef = useRef(lightGlazeId);
  const pastRef = useRef<Step[]>([]);
  const pushPastRef = useRef<() => void>(() => {});
  const applyRef = useRef<(updater: (current: Cell[]) => Cell[]) => void>(() => {});
  const originalsRef = useRef<ImageData[] | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const jobRef = useRef(0);

  useLayoutEffect(() => {
    const saved = readProject();
    if (saved) {
      cellsRef.current = saved.cells;
      shapeRef.current = { cols: saved.cols, rows: saved.rows };
      tileSizeRef.current = saved.tileSize;
      glazeRef.current = saved.glazeId;
      lightGlazeRef.current = saved.lightGlazeId;
      setCells(saved.cells);
      setCols(saved.cols);
      setRows(saved.rows);
      setColsText(String(saved.cols));
      setRowsText(String(saved.rows));
      setTileSize(saved.tileSize);
      setGlazeId(saved.glazeId);
      setLightGlazeId(saved.lightGlazeId);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        PROJECT_KEY,
        JSON.stringify({ cells, cols, rows, tileSize, glazeId, lightGlazeId }),
      );
    } catch {
      // Storage can be unavailable in private mode.
    }
  }, [ready, cells, cols, rows, tileSize, glazeId, lightGlazeId]);

  useEffect(() => {
    if (!ready) return;
    const nextCols = parseCount(colsText);
    const nextRows = parseCount(rowsText);
    if (nextCols == null || nextRows == null) return;
    const prevCols = shapeRef.current.cols;
    const prevRows = shapeRef.current.rows;
    if (nextCols === prevCols && nextRows === prevRows) return;

    pushPastRef.current();
    shapeRef.current = { cols: nextCols, rows: nextRows };
    const next = resize(cellsRef.current, prevCols, nextCols, nextRows);
    cellsRef.current = next;
    setCols(nextCols);
    setRows(nextRows);
    setCells(next);
  }, [ready, colsText, rowsText]);

  useEffect(() => {
    const darkSrc = GLAZES[glazeId - 1];
    const lightPlain = lightGlazeId === PLAIN_GLAZE;
    const lightSrc = lightPlain ? "" : GLAZES[lightGlazeId - 1];
    if (!darkSrc || (!lightPlain && !lightSrc)) {
      setColored([]);
      return;
    }

    const job = ++jobRef.current;
    let cancel = false;

    (async () => {
      if (!originalsRef.current) originalsRef.current = await loadOriginals();
      const dark = await loadImageData(darkSrc);
      const light = lightPlain ? solidGlaze() : await loadImageData(lightSrc);
      if (cancel || job !== jobRef.current || !originalsRef.current || !dark || !light) return;
      setColored(recolorWithGlaze(originalsRef.current, dark, light));
    })();

    return () => {
      cancel = true;
    };
  }, [glazeId, lightGlazeId]);

  cellsRef.current = cells;
  tileSizeRef.current = tileSize;
  glazeRef.current = glazeId;
  lightGlazeRef.current = lightGlazeId;

  function snapshot(): Step {
    return {
      cells: cellsRef.current.map((cell) => ({ ...cell })),
      cols: shapeRef.current.cols,
      rows: shapeRef.current.rows,
      tileSize: tileSizeRef.current,
      glazeId: glazeRef.current,
      lightGlazeId: lightGlazeRef.current,
    };
  }

  function pushPast() {
    pastRef.current.push(snapshot());
    if (pastRef.current.length > 40) pastRef.current.shift();
    setCanUndo(true);
  }

  function restore(step: Step) {
    cellsRef.current = step.cells.map((cell) => ({ ...cell }));
    shapeRef.current = { cols: step.cols, rows: step.rows };
    tileSizeRef.current = step.tileSize;
    glazeRef.current = step.glazeId;
    lightGlazeRef.current = step.lightGlazeId;
    setCells(cellsRef.current);
    setCols(step.cols);
    setRows(step.rows);
    setColsText(String(step.cols));
    setRowsText(String(step.rows));
    setTileSize(step.tileSize);
    setGlazeId(step.glazeId);
    setLightGlazeId(step.lightGlazeId);
  }

  function commitCells(next: Cell[]) {
    if (sameCells(cellsRef.current, next)) return;
    pushPast();
    cellsRef.current = next;
    setCells(next);
  }

  function undo() {
    const step = pastRef.current.pop();
    setCanUndo(pastRef.current.length > 0);
    if (!step) return;
    restore(step);
  }

  function shuffleGrid() {
    commitCells(shuffled(cellsRef.current));
  }

  function chooseGlaze(id: number) {
    if (id === glazeRef.current) return;
    pushPast();
    glazeRef.current = id;
    setGlazeId(id);
  }

  function chooseLightGlaze(id: number) {
    if (id === lightGlazeRef.current) return;
    pushPast();
    lightGlazeRef.current = id;
    setLightGlazeId(id);
  }

  function chooseTileSize(value: TileSize) {
    if (value === tileSizeRef.current) return;
    pushPast();
    tileSizeRef.current = value;
    setTileSize(value);
  }

  pushPastRef.current = pushPast;
  applyRef.current = (updater) => commitCells(updater(cellsRef.current));

  function projectSrc(id: number) {
    if (colored.length < PALETTE.length) return `/offer-geometry/tile-${id}.png`;
    return colored[id - 1];
  }

  async function saveProject() {
    if (saving) return;
    setSaving(true);

    try {
      await document.fonts.ready;
      const titleFont = getComputedStyle(document.querySelector("h1") ?? document.body).fontFamily;
      const textFont = getComputedStyle(document.body).fontFamily;
      const canvas = document.createElement("canvas");
      canvas.width = 1240;
      canvas.height = 1754;
      const context = canvas.getContext("2d");
      if (!context) return;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.textBaseline = "top";

      const margin = 88;
      context.fillStyle = "#1e1e1e";
      context.font = `600 52px ${titleFont}`;
      context.fillText(yours, margin, 96);

      const facts: [string, string][] = [
        [pdfSize, tileSize === 10 ? sizeLarge : sizeSmall],
        [pdfGlaze, String(glazeId)],
        [pdfDown, String(rows)],
        [pdfAcross, String(cols)],
      ];
      context.font = `300 28px ${textFont}`;
      const labelWidth = Math.max(...facts.map(([label]) => context.measureText(label).width));
      const valueX = margin + labelWidth + 40;
      let textY = 188;

      facts.forEach(([label, value]) => {
        context.fillStyle = "#63564f";
        context.font = `300 28px ${textFont}`;
        context.fillText(label, margin, textY);
        context.fillStyle = "#1e1e1e";
        context.font = `500 28px ${textFont}`;
        context.fillText(value, valueX, textY);
        textY += 46;
      });

      const glazeSrc = glazeId === PLAIN_GLAZE ? "" : GLAZES[glazeId - 1];
      const images = new Map<number, HTMLImageElement>();
      await Promise.all(
        [...new Set(cells.map((cell) => cell.id))].map(async (id) => {
          images.set(id, await loadImage(projectSrc(id)));
        }),
      );
      const glazeImage = glazeSrc ? await loadImage(glazeSrc) : null;
      const swatch = 34;
      const numberWidth = context.measureText(String(glazeId)).width;
      const swatchX = valueX + numberWidth + 16;
      const swatchY = 188 + 46 - 2;
      if (glazeId === PLAIN_GLAZE) {
        context.fillStyle = `rgb(${CREAM[0]}, ${CREAM[1]}, ${CREAM[2]})`;
        context.fillRect(swatchX, swatchY, swatch, swatch);
      } else if (glazeImage) {
        context.drawImage(glazeImage, swatchX, swatchY, swatch, swatch);
      }

      const gap = 8;
      const top = textY + 28;
      const availableWidth = canvas.width - margin * 2;
      const availableHeight = canvas.height - top - margin;
      const cellSize = Math.floor(
        Math.min(
          (availableWidth - gap * (cols - 1)) / cols,
          (availableHeight - gap * (rows - 1)) / rows,
        ),
      );
      const gridWidth = cellSize * cols + gap * (cols - 1);
      const originX = margin + (availableWidth - gridWidth) / 2;

      cells.forEach((cell, index) => {
        const column = index % cols;
        const row = Math.floor(index / cols);
        const x = originX + column * (cellSize + gap);
        const y = top + row * (cellSize + gap);
        const image = images.get(cell.id);
        if (!image) return;
        context.save();
        context.translate(x + cellSize / 2, y + cellSize / 2);
        context.rotate((cell.turn * Math.PI) / 180);
        context.drawImage(image, -cellSize / 2, -cellSize / 2, cellSize, cellSize);
        context.restore();
      });

      const jpeg = await new Promise<Uint8Array>((resolve, reject) => {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            reject(new Error("jpeg"));
            return;
          }
          resolve(new Uint8Array(await blob.arrayBuffer()));
        }, "image/jpeg", 0.92);
      });
      const blob = pdfFromJpeg(jpeg, canvas.width, canvas.height);
      const file = new File([blob], "ceramess-projekt.pdf", { type: "application/pdf" });
      const mobile = window.matchMedia("(pointer: coarse)").matches;
      if (mobile && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
      downloadPdf(blob);
    } finally {
      setSaving(false);
    }
  }

  function resetProject() {
    const next = cellsRef.current.map(() => ({ id: BLANK_TILE, turn: 0 as Turn }));
    if (sameCells(cellsRef.current, next)) return;
    pushPast();
    cellsRef.current = next;
    setCells(next);
    setGhost(null);
    setOver(null);
    setDraggingIndex(null);
  }

  function beginDrag(event: ReactPointerEvent<HTMLElement>, source: DragSource, id: number, turn: Turn) {
    if (event.button !== 0) return;
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      source,
      id,
      turn,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  }

  useEffect(() => {
    function finish(event: PointerEvent) {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      const index = cellAtPoint(event.clientX, event.clientY);
      const moved = drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6;

      if (moved && index != null) {
        applyRef.current((current) => {
          if (index < 0 || index >= current.length) return current;
          const next = current.slice();
          if (drag.source.kind === "grid") {
            if (index === drag.source.index) return current;
            const held = next[drag.source.index];
            next[drag.source.index] = next[index];
            next[index] = held;
            return next;
          }
          next[index] = { id: drag.source.id, turn: 0 };
          return next;
        });
      } else if (!moved && drag.source.kind === "grid") {
        const sourceIndex = drag.source.index;
        applyRef.current((current) =>
          current.map((cell, cellIndex) =>
            cellIndex === sourceIndex
              ? { ...cell, turn: ((cell.turn + 90) % 360) as Turn }
              : cell,
          ),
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
        setDraggingIndex(drag.source.kind === "grid" ? drag.source.index : null);
      }
      if (!drag.moved) return;
      setGhost({ id: drag.id, turn: drag.turn, x: event.clientX, y: event.clientY });
      setOver(cellAtPoint(event.clientX, event.clientY));
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
    };
  }, []);

  if (!ready) return null;

  return (
    <div className="mt-6 select-none">
      <p className="font-mulish text-[16px] font-light text-stone">{sizeLabel}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {(
          [
            [5, sizeSmall],
            [10, sizeLarge],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={tileSize === value}
            onClick={() => chooseTileSize(value)}
            className={
              tileSize === value
                ? "btn-accent cursor-pointer border-0 !text-sm !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif]"
                : "inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-stone/35 bg-white px-6 !text-sm !font-medium !tracking-normal text-dark transition-colors ![font-family:var(--font-poppins),system-ui,sans-serif] hover:border-accent hover:text-accent"
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-14">
        <p className="font-mulish text-[16px] font-light text-stone">{gridSize}</p>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:gap-10">
          <CountField
            label={down}
            value={rowsText}
            current={rows}
            onChange={setRowsText}
          />
          <CountField
            label={across}
            value={colsText}
            current={cols}
            onChange={setColsText}
          />
        </div>
      </div>

      <div className="mt-14">
        <p className="font-mulish text-[16px] font-light text-stone">{colorBase}</p>
        <div className="mt-4 flex flex-wrap gap-1">
          {GLAZES.map((src, index) => {
            const id = index + 1;
            const selected = glazeId === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                aria-label={`${color} ${id}`}
                onClick={() => chooseGlaze(id)}
                className={`size-8 cursor-pointer overflow-hidden border-0 bg-[#F3F1E9] p-0 sm:size-9 ${
                  selected ? "ring-2 ring-accent ring-offset-2 ring-offset-white" : ""
                }`}
              >
                {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : null}
              </button>
            );
          })}
        </div>
        <p className="font-mulish mt-10 text-[16px] font-light text-stone">{colorComplement}</p>
        <div className="mt-4 flex flex-wrap gap-1">
          <button
            type="button"
            aria-pressed={lightGlazeId === PLAIN_GLAZE}
            aria-label={`${color} 2`}
            onClick={() => chooseLightGlaze(PLAIN_GLAZE)}
            className={`size-8 cursor-pointer border-0 bg-[#F0EEE2] p-0 sm:size-9 ${
              lightGlazeId === PLAIN_GLAZE ? "ring-2 ring-accent ring-offset-2 ring-offset-white" : ""
            }`}
          />
          {[3, 6].map((id) => {
            const src = GLAZES[id - 1];
            const selected = lightGlazeId === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                aria-label={`${color} 2 ${id}`}
                onClick={() => chooseLightGlaze(id)}
                className={`size-8 cursor-pointer overflow-hidden border-0 bg-[#F3F1E9] p-0 sm:size-9 ${
                  selected ? "ring-2 ring-accent ring-offset-2 ring-offset-white" : ""
                }`}
              >
                {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-14">
        <p className="font-poppins text-[18px] font-bold text-stone">{design}</p>
        <p className="font-mulish mt-4 max-w-xl text-[16px] font-light leading-relaxed text-stone">{hint}</p>
      </div>

      <div
        className="w-full lg:w-[min(100%,var(--grid-w))]"
        style={{ "--grid-w": `${cols * 9.25}rem` } as CSSProperties}
      >
        <div
          className={`mt-8 grid w-52 grid-cols-4 gap-2.5 sm:w-64 ${
            cols <= 2
              ? ""
              : "mx-auto lg:relative lg:left-1/2 lg:mx-0 lg:-translate-x-1/2"
          }`}
        >
          {PALETTE_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-label={`${imageAlt} ${id}`}
              onPointerDown={(event) => beginDrag(event, { kind: "palette", id }, id, 0)}
              className="aspect-square cursor-grab touch-none overflow-hidden border-0 bg-[#F3F1E9] p-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:cursor-grabbing active:shadow-sm"
            >
              <img src={projectSrc(id)} alt="" draggable={false} className="pointer-events-none h-full w-full object-cover" />
            </button>
          ))}
        </div>

        <p className="font-mulish mt-10 text-[16px] font-light text-stone">{yours}</p>
        <div
          className="mt-4 grid w-full gap-1"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            maxWidth: `${cols * 9.25}rem`,
          }}
        >
        {cells.map((cell, index) => (
          <button
            key={index}
            type="button"
            data-cell={index}
            aria-label={cell ? `${imageAlt} ${cell.id}` : undefined}
            onPointerDown={(event) => {
              if (!cell) return;
              beginDrag(event, { kind: "grid", index }, cell.id, cell.turn);
            }}
            className={`aspect-square cursor-grab touch-none overflow-hidden border-0 bg-[#F3F1E9] p-0 active:cursor-grabbing ${
              over === index ? "ring-2 ring-accent ring-inset" : ""
            } ${draggingIndex === index ? "opacity-40" : ""}`}
          >
            {cell ? (
              <img
                src={projectSrc(cell.id)}
                alt=""
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-200 ease-out"
                style={{ transform: `rotate(${cell.turn}deg)` }}
              />
            ) : null}
          </button>
        ))}
      </div>
      </div>

      <div
        className={`mt-4 flex items-center gap-2.5 ${cols === 1 ? "w-max" : "w-[min(100%,var(--grid-w))]"}`}
        style={{ "--grid-w": `${cols * 9.25}rem` } as CSSProperties}
      >
        <button
          type="button"
          onClick={shuffleGrid}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-stone/25 bg-transparent px-3 text-xs !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif] text-stone transition-colors hover:border-dark hover:text-dark"
        >
          {shuffle}
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="shrink-0"
          >
            <path
              d="M3.3 6.7c1.1-2.6 5.2-3.2 7.7-.9"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
            />
            <path
              d="M9.2 4.1 11.3 5.7 9.4 7.3"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path
              d="M12.7 9.3c-1.1 2.6-5.2 3.2-7.7.9"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
            />
            <path
              d="M6.8 11.9 4.7 10.3 6.6 8.7"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-sm border border-stone/25 bg-transparent px-3 text-xs !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif] text-stone transition-colors hover:border-dark hover:text-dark disabled:cursor-default disabled:border-stone/15 disabled:text-stone/35 disabled:hover:border-stone/15 disabled:hover:text-stone/35"
        >
          {undoLabel}
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="shrink-0"
          >
            <path
              d="M6.15 6.35 4.15 8.35 6.15 10.35"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path
              d="M4.45 8.35h6.05a2.7 2.7 0 1 0 0-5.4H8.1"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </button>
        <button
          type="button"
          onClick={resetProject}
          className={`${cols === 1 ? "ml-2.5" : "ml-auto"} inline-flex h-8 cursor-pointer items-center justify-center rounded-sm border border-stone/25 bg-transparent px-3 text-xs !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif] text-stone transition-colors hover:border-dark hover:text-dark`}
        >
          {clear}
        </button>
      </div>

      <div className="mt-[6.5rem] flex w-full flex-col items-stretch gap-2.5 md:grid md:w-max md:grid-cols-1">
        <button
          type="button"
          className="btn-accent w-full cursor-pointer gap-2 border-0 !text-sm !font-medium !tracking-normal shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] ![font-family:var(--font-poppins),system-ui,sans-serif] disabled:cursor-default disabled:opacity-60"
          onClick={saveProject}
          disabled={saving}
        >
          {save}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden
            className="shrink-0"
          >
            <path
              d="M2.25 1.75h7.1L12.25 4.65V12.25H2.25V1.75Z"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="miter"
            />
            <path
              d="M4.5 1.75V5.25h4.25V1.75"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="miter"
            />
            <path
              d="M4.5 12.25V8.25h5V12.25"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinejoin="miter"
            />
          </svg>
        </button>
        <Link
          href="/"
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#5171b3] bg-white px-6 !text-sm !font-medium !tracking-normal text-[#5171b3] shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] ![font-family:var(--font-poppins),system-ui,sans-serif]"
        >
          {home}
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="shrink-0"
          >
            <path
              d="M6.15 6.35 4.15 8.35 6.15 10.35"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <path
              d="M4.45 8.35h6.05a2.7 2.7 0 1 0 0-5.4H8.1"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </Link>
      </div>

      {ghost ? (
        <img
          src={projectSrc(ghost.id)}
          alt=""
          draggable={false}
          className="pointer-events-none fixed z-50 aspect-square w-24 object-cover shadow-lg"
          style={{
            left: ghost.x,
            top: ghost.y,
            transform: `translate(-50%, -50%) rotate(${ghost.turn}deg)`,
          }}
        />
      ) : null}
    </div>
  );
}
