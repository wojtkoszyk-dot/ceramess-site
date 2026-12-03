"use client";

import { useState, type ReactNode } from "react";

type OfferMoreProps = {
  label: string;
  title: string;
  body: string;
  moreLabel: string;
  lessLabel: string;
  geometryLabel: string;
  geometryBody: string;
  children: ReactNode;
  closing?: ReactNode;
};

export function OfferMore({
  label,
  title,
  body,
  moreLabel,
  lessLabel,
  geometryLabel,
  geometryBody,
  children,
  closing,
}: OfferMoreProps) {
  const [open, setOpen] = useState(false);
  const panel =
    "grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:!grid-rows-[1fr]";

  return (
    <div className="grid md:grid-cols-2 md:items-start md:gap-x-12 lg:gap-x-16">
      <div>
        <p className="section-label font-mulish !font-extralight">{label}</p>
        <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-2xl whitespace-pre-line text-sm text-stone">{body}</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          className={`font-display mt-6 ml-auto items-center gap-1.5 text-xs text-accent transition-colors hover:text-[#3f5f9e] md:!hidden ${
            open ? "hidden" : "flex"
          }`}
        >
          {moreLabel}
          <span className="inline-block" aria-hidden>
            →
          </span>
        </button>
      </div>

      <div
        className={`${panel} md:col-start-1 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden md:overflow-visible">
          <p className="font-mulish mt-8 whitespace-pre-line text-sm font-light text-stone md:mt-10">
            {geometryLabel}
          </p>
        </div>
      </div>

      <div
        className={`${panel} md:col-start-2 md:row-span-2 md:row-start-1 ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden md:overflow-visible">
          <div className="mx-auto mt-8 w-2/3 md:mt-0">{children}</div>
          {geometryBody ? (
            <p className="font-mulish mt-6 whitespace-pre-line text-sm font-light text-stone">
              {geometryBody}
            </p>
          ) : null}
          {closing ? <div className="mt-8">{closing}</div> : null}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-expanded={true}
        className={`font-display ml-auto mt-8 items-center gap-1.5 text-xs text-accent transition-colors hover:text-[#3f5f9e] md:!hidden ${
          open ? "flex" : "hidden"
        }`}
      >
        {lessLabel}
        <span className="inline-block -rotate-90" aria-hidden>
          →
        </span>
      </button>
    </div>
  );
}
