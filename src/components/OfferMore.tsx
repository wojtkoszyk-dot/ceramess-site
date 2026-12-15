import type { ReactNode } from "react";
import type { OfferUse } from "@/i18n/types";
import { OfferUseTiles } from "@/components/OfferUseTiles";

function bodyWithoutAccent(body: string, accent?: string) {
  if (!accent) return body;
  const index = body.indexOf(accent);
  if (index === -1) return body;
  return body.slice(0, index).replace(/\s+$/, "");
}

function OfferBody({ body, mobileHidden }: { body: string; mobileHidden?: string }) {
  if (!mobileHidden) return body;

  const index = body.indexOf(mobileHidden);
  if (index === -1) return body;

  return (
    <>
      {body.slice(0, index)}
      <span className="hidden md:inline">{mobileHidden}</span>
      {body.slice(index + mobileHidden.length)}
    </>
  );
}

type OfferMoreProps = {
  label: string;
  title: string;
  body: string;
  bodyMobileHidden?: string;
  bodyAccent?: string;
  formsNote?: string;
  uses?: OfferUse[];
  geometryBody: string;
  children: ReactNode;
  closing?: ReactNode;
};

export function OfferMore({
  label,
  title,
  body,
  bodyMobileHidden,
  bodyAccent,
  formsNote,
  uses,
  geometryBody,
  children,
  closing,
}: OfferMoreProps) {
  return (
    <div>
      <p className="section-label font-mulish !font-extralight">{label}</p>
      <h2 className="font-display mt-4 text-3xl font-bold !tracking-[0.025em] text-dark md:text-5xl">
        {title}
      </h2>
      <p className="font-mulish mt-3 max-w-2xl whitespace-pre-line text-sm font-light text-stone">
        <OfferBody body={bodyWithoutAccent(body, bodyAccent)} mobileHidden={bodyMobileHidden} />
      </p>
      {uses && uses.length > 0 ? <OfferUseTiles uses={uses} /> : null}
      {bodyAccent ? (
        <p
          className="font-display mt-12 max-w-2xl whitespace-pre-line text-2xl font-medium text-accent md:text-3xl"
          style={{ lineHeight: 1.02 }}
        >
          {bodyAccent}
        </p>
      ) : null}
      {formsNote ? (
        <p className="font-mulish mt-16 max-w-2xl text-sm font-light text-stone md:mt-4">{formsNote}</p>
      ) : null}
      <div className="mt-8 w-full md:w-1/3">{children}</div>
      {geometryBody ? (
        <p className="mt-6 whitespace-pre-line font-sans text-sm font-light text-stone md:font-[family-name:var(--font-righteous)] md:text-2xl md:font-medium md:leading-[1.08] md:tracking-[-0.03em]">
          {geometryBody}
        </p>
      ) : null}
      {closing ? <div className="mt-8">{closing}</div> : null}
    </div>
  );
}
