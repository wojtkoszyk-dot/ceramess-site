"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Dictionary } from "@/i18n/types";

type ProcessStepsProps = {
  steps: Dictionary["process"]["steps"];
};

type Drag = {
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  axis: "x" | "y" | null;
};

const DESKTOP_QUERY = "(min-width: 1024px)";
const DESKTOP_VISIBLE = 3;

export function ProcessSteps({ steps }: ProcessStepsProps) {
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(1);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const pageCount = Math.max(1, steps.length - visible + 1);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY);
    const apply = () => setVisible(media.matches ? DESKTOP_VISIBLE : 1);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    setIndex((current) => Math.min(current, pageCount - 1));
  }, [pageCount]);

  const goTo = (next: number) => {
    setIndex(Math.max(0, Math.min(pageCount - 1, next)));
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      axis: null,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (drag.axis === null) {
      if (Math.hypot(dx, dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (drag.axis === "y") {
        dragRef.current = null;
        return;
      }
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // The pointer can end before capture, and the drag still follows the element.
      }
    }

    const atEdge = (index === 0 && dx > 0) || (index === pageCount - 1 && dx < 0);
    const limited = atEdge ? dx * 0.3 : dx;
    drag.dx = limited;
    setDragging(true);
    setOffset(limited);
  };

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;

    if (drag.axis === "x") {
      const width = viewportRef.current?.clientWidth ?? 1;
      const threshold = Math.min(64, width * 0.16);
      if (drag.dx <= -threshold) goTo(index + 1);
      else if (drag.dx >= threshold) goTo(index - 1);
    }

    setDragging(false);
    setOffset(0);
  };

  return (
    <div className="mb-[2em] mt-[calc(3.5rem+2em)] text-[1.875rem] leading-[1.08] md:text-5xl lg:mt-[calc(4rem+2em)]">
      <div
        ref={viewportRef}
        className="touch-pan-y cursor-grab select-none overflow-hidden pt-5 active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <ol
          className={`flex ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            dragging ? "transition-none" : "transition-transform duration-700"
          }`}
          style={{ transform: `translateX(calc(-${index * (100 / visible)}% + ${offset}px))` }}
        >
          {steps.map((step, stepIndex) => (
            <li
              key={step.num}
              aria-hidden={stepIndex < index || stepIndex >= index + visible}
              className="relative w-full shrink-0 px-4 text-center lg:w-1/3"
            >
              {step.num === "01" ? (
                <img
                  src="/process-idea.png?v=9"
                  alt=""
                  className="pointer-events-none absolute left-1/2 top-0 w-[2.58rem] -translate-x-[calc(100%+3.9rem)] -translate-y-1.5 md:w-[3.25rem] lg:-translate-x-[calc(100%+4.16rem)]"
                />
              ) : null}
              {step.num === "02" ? (
                <img
                  src="/process-project.png?v=8"
                  alt=""
                  className="pointer-events-none absolute left-1/2 top-0 w-[2.58rem] -translate-x-[calc(100%+4.48rem)] -translate-y-1.5 md:w-[3.25rem] lg:-translate-x-[calc(100%+4.79rem)]"
                />
              ) : null}
              {step.num === "03" ? (
                <img
                  src="/process-realize.png?v=2"
                  alt=""
                  className="pointer-events-none absolute left-1/2 top-0 w-[2.58rem] -translate-x-[calc(100%+4.6rem)] -translate-y-1.5 md:w-[3.25rem] lg:-translate-x-[calc(100%+4.92rem)]"
                />
              ) : null}
              {step.num === "04" ? (
                <img
                  src="/process-ready.png?v=7"
                  alt=""
                  className="pointer-events-none absolute left-1/2 top-0 w-[4.025rem] -translate-x-[calc(100%+4.12rem)] -translate-y-1.5 md:w-[5.075rem] md:-translate-x-[calc(100%+3.93rem)] lg:-translate-x-[calc(100%+4.27rem)]"
                />
              ) : null}
              <span className="block font-poppins text-[6rem] font-extrabold leading-none text-accent lg:text-[6.5rem]">
                {step.num}
              </span>
              <p className="mt-4 font-poppins text-[2.5rem] font-extrabold leading-none text-dark/80 lg:text-[2.7rem]">
                {step.keyword}
              </p>
              <p className="font-mulish mx-auto mt-6 min-h-[4.5rem] w-full max-w-3xl whitespace-pre-line text-[18px] font-light leading-snug text-stone">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 flex items-center justify-center gap-1">
        {Array.from({ length: pageCount }, (_, pageIndex) => {
          const active = pageIndex === index;
          const shown = steps.slice(pageIndex, pageIndex + visible);
          const label =
            shown.length === 1
              ? `${shown[0].num} ${shown[0].keyword}`
              : shown.map((step) => `${step.num} ${step.keyword}`).join(", ");
          return (
            <button
              key={pageIndex}
              type="button"
              aria-current={active ? "true" : undefined}
              aria-label={label}
              onClick={() => goTo(pageIndex)}
              className="flex size-8 items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  active ? "size-2.5 bg-accent" : "size-2 bg-stone/30"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
