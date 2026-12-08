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
  geometryLabel: string;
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
  geometryLabel,
  geometryBody,
  children,
  closing,
}: OfferMoreProps) {
  const [geometryTitle] = geometryLabel.split("\n\n");

  return (
    <div>
      <p className="section-label font-mulish !font-extralight">{label}</p>
      <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
        {title}
      </h2>
      <p className="font-mulish mt-3 max-w-2xl whitespace-pre-line text-sm font-light text-stone">
        <OfferBody body={bodyWithoutAccent(body, bodyAccent)} mobileHidden={bodyMobileHidden} />
      </p>
      {uses && uses.length > 0 ? <OfferUseTiles uses={uses} /> : null}
      {bodyAccent ? (
        <p
          className="font-display mt-12 max-w-2xl whitespace-pre-line text-xl font-medium text-accent md:text-3xl"
          style={{ lineHeight: 0.94 }}
        >
          {bodyAccent}
        </p>
      ) : null}
      {formsNote ? (
        <p className="font-mulish mt-4 max-w-2xl text-sm font-light text-stone">{formsNote}</p>
      ) : null}
      {geometryTitle ? (
        <p className="mt-8 hidden font-display whitespace-pre-line text-[1.6rem] font-bold leading-[1.08] text-dark md:mt-10 md:block md:text-[2.3rem]">
          {geometryTitle}
        </p>
      ) : null}
      <div className="mt-8 w-full md:mx-auto md:w-1/3">{children}</div>
      {geometryBody ? (
        <p className="font-mulish mt-6 whitespace-pre-line text-sm font-light text-stone">
          {geometryBody}
        </p>
      ) : null}
      {closing ? <div className="mt-8">{closing}</div> : null}
    </div>
  );
}
