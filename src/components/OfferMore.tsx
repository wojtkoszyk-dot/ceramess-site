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
      <p className="section-label font-mulish !font-light">{label}</p>
      <h2 className="mt-4 font-poppins text-3xl !font-extrabold !tracking-normal text-dark/80 md:text-5xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl whitespace-pre-line font-mulish text-[16px] font-light text-stone md:max-w-[684px]">
        <OfferBody body={bodyWithoutAccent(body, bodyAccent)} mobileHidden={bodyMobileHidden} />
      </p>
      {uses && uses.length > 0 ? <OfferUseTiles uses={uses} /> : null}
      {bodyAccent ? (
        <p
          className="mt-12 max-w-2xl font-poppins text-[26px] font-black text-accent md:text-3xl lg:max-w-none lg:text-[34px]"
          style={{ lineHeight: 1.18 }}
        >
          {bodyAccent.split("\n").map((line, index) => (
            <span key={line}>
              {index > 0 ? <br className="lg:hidden" /> : null}
              {index > 0 ? <span className="hidden lg:inline"> </span> : null}
              {line}
            </span>
          ))}
        </p>
      ) : null}
      {formsNote ? (
        <p className="mt-16 max-w-2xl font-mulish text-[16px] font-light text-stone md:mt-4">{formsNote}</p>
      ) : null}
      <div className="mt-8 w-full md:w-1/3">{children}</div>
      {geometryBody ? (
        <p className="mt-6 whitespace-pre-line font-mulish text-[16px] font-light text-stone">
          {geometryBody}
        </p>
      ) : null}
      {closing ? <div className="mt-8">{closing}</div> : null}
    </div>
  );
}
