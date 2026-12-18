"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/i18n/config";

type LocaleSwitcherProps = {
  locale: Locale;
  size?: "compact" | "desktop";
};

function setLocaleCookie(locale: Locale) {
  document.cookie = `locale=${locale};path=/;max-age=31536000;sameSite=lax`;
}

export function LocaleSwitcher({ locale, size = "compact" }: LocaleSwitcherProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function switchLocale(next: Locale) {
    if (next === locale || pending) return;

    setLocaleCookie(next);
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className="flex origin-center items-center gap-1.5 rounded-full border border-white/30 px-2 py-1"
      style={{ transform: size === "desktop" ? "scale(0.85)" : "scale(1.02)" }}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchLocale("pl")}
        className={`px-1.5 transition-colors ${
          size === "desktop" ? "text-xs" : "text-[0.6875rem]"
        } ${locale === "pl" ? "font-bold text-white" : "font-medium text-[#e4c9da] hover:text-white"}`}
        aria-pressed={locale === "pl"}
      >
        PL
      </button>
      <span className="text-white/40" aria-hidden>
        |
      </span>
      <button
        type="button"
        onClick={() => switchLocale("en")}
        className={`px-1.5 transition-colors ${
          size === "desktop" ? "text-xs" : "text-[0.6875rem]"
        } ${locale === "en" ? "font-bold text-white" : "font-medium text-[#e4c9da] hover:text-white"}`}
        aria-pressed={locale === "en"}
        disabled={pending}
      >
        EN
      </button>
    </div>
  );
}
