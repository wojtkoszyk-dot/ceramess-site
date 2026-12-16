"use client";

import { useRef, useState, type PointerEvent } from "react";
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

export function ProcessSteps({ steps }: ProcessStepsProps) {
  const [index, setIndex] = useState(0);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);

  const goTo = (next: number) => {
    setIndex(Math.max(0, Math.min(steps.length - 1, next)));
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

    const atEdge = (index === 0 && dx > 0) || (index === steps.length - 1 && dx < 0);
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
        className="touch-pan-y cursor-grab overflow-hidden select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <ol
          className={`flex ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            dragging ? "transition-none" : "transition-transform duration-700"
          }`}
          style={{ transform: `translateX(calc(-${index * 100}% + ${offset}px))` }}
        >
          {steps.map((step, stepIndex) => (
            <li
              key={step.num}
              aria-hidden={stepIndex !== index}
              className="relative w-full shrink-0 px-4 text-center"
            >
              {step.num === "01" ? (
                <svg
                  aria-hidden
                  viewBox="0 0 72 72"
                  className="pointer-events-none absolute left-1/2 top-0 w-[4.025rem] -translate-x-[calc(100%+3.4rem)] -translate-y-1.5 -rotate-[18deg] md:w-[5.075rem]"
                >
                  <g stroke="#e4c9da" strokeWidth="2.6" strokeLinecap="round">
                    {[
                      "M6 34h7",
                      "M14.5 14.5l5 5",
                      "M36 4v7",
                      "M57.5 14.5l-5 5",
                      "M59 34h7",
                      "M56 52.5l-4.2-4.6",
                      "M16 52.5l4.2-4.6",
                    ].map((d) => (
                      <path
                        key={d}
                        d={d}
                        className="bulb-ray"
                      />
                    ))}
                  </g>
                  <path
                    fill="#e4c9da"
                    d="M36 15.5c-7.4 0-13.4 5.8-13.4 13.1 0 4.6 2.4 8 4.8 10.2 1.5 1.4 2.4 2.8 2.4 4.5V45h12.4v-1.7c0-1.7.9-3.1 2.4-4.5 2.4-2.2 4.8-5.6 4.8-10.2 0-7.3-6-13.1-13.4-13.1Z"
                  />
                  <path
                    fill="none"
                    stroke="#fff"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M30.6 35.4c0-5.2 2.4-5.2 2.4 0s2.4 5.2 2.4 0 2.4-5.2 2.4 0 2.4 5.2 2.4 0M36 35.4V41.4"
                  />
                  <path
                    fill="#e4c9da"
                    d="M29.4 46.2h13.2v2.3c0 .7-.5 1.2-1.1 1.2H30.5c-.6 0-1.1-.5-1.1-1.2v-2.3Zm1.3 5h10.6v2.2c0 .6-.4 1-.9 1h-8.8c-.5 0-.9-.4-.9-1V51.2Zm1.3 4.5h8v1.9c0 .9-.8 1.7-2.1 1.7h-3.8c-1.3 0-2.1-.8-2.1-1.7v-1.9Z"
                  />
                </svg>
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
        {steps.map((step, stepIndex) => {
          const active = stepIndex === index;
          return (
            <button
              key={step.num}
              type="button"
              aria-current={active ? "true" : undefined}
              aria-label={`${step.num} ${step.keyword}`}
              onClick={() => goTo(stepIndex)}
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
