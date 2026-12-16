import type { OfferUse } from "@/i18n/types";

export function OfferUseTiles({ uses }: { uses: OfferUse[] }) {
  return (
    <ul className="mt-[4.5rem] grid w-full max-w-2xl grid-cols-3 gap-4 pb-6 lg:mt-[6rem] lg:max-w-none lg:pb-12">
      {uses.map((use) => (
        <li key={use.label} className="flex flex-col items-center gap-3 text-center">
          <img src={use.icon} alt="" className="h-auto w-[55%] lg:w-[38.5%]" />
          <p className="font-mulish text-[16px] font-light text-stone">{use.label}</p>
        </li>
      ))}
    </ul>
  );
}
