import type { ReactNode } from "react";

type OfferMoreProps = {
  label: string;
  title: string;
  body: string;
  geometryLabel: string;
  geometryBody: string;
  children: ReactNode;
  closing?: ReactNode;
};

export function OfferMore({
  label,
  title,
  body,
  geometryLabel,
  geometryBody,
  children,
  closing,
}: OfferMoreProps) {
  return (
    <div>
      <p className="section-label font-mulish !font-extralight">{label}</p>
      <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">{title}</h2>
      <p className="mt-4 max-w-2xl whitespace-pre-line text-sm text-stone">{body}</p>
      <p className="font-mulish mt-8 whitespace-pre-line text-sm font-light text-stone md:mt-10">
        {geometryLabel}
      </p>
      <div className="mx-auto mt-8 w-2/3 md:w-1/3">{children}</div>
      {geometryBody ? (
        <p className="font-mulish mt-6 whitespace-pre-line text-sm font-light text-stone">
          {geometryBody}
        </p>
      ) : null}
      {closing ? <div className="mt-8">{closing}</div> : null}
    </div>
  );
}
