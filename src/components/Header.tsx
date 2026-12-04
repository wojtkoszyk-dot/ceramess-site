"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";
import { LocaleSwitcher } from "./LocaleSwitcher";

type HeaderProps = {
  locale: Locale;
  nav: Dictionary["nav"];
};

export function Header({ locale, nav }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: "/#o-nas", label: nav.about },
    { href: "/#tworzymy", label: nav.vibe },
    { href: "/#proces", label: nav.process },
    { href: "/#galeria", label: nav.manufactory },
    { href: "/kreator", label: nav.creator },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-[#F3F1E9] text-dark transition-shadow duration-500 ease-out ${
        scrolled ? "shadow-[0_8px_32px_-12px_rgba(30,30,30,0.08)]" : ""
      }`}
    >
      <div className="relative z-20 mx-auto flex h-12 max-w-7xl items-center justify-between px-5 md:h-14 md:px-10">
        <Link href="/#hero" className="relative z-30 shrink-0 isolate">
          <Image
            src="/logo-menu.png"
            alt="Ceramess"
            width={713}
            height={72}
            priority
            className="relative z-30 h-[0.6125rem] w-auto md:h-[0.735rem]"
          />
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-xs transition-colors hover:bg-accent-soft hover:text-accent ${
                pathname === link.href ? "text-accent" : "text-stone"
              }`}
            >
              {link.label}
            </a>
          ))}
          <LocaleSwitcher locale={locale} />
          <a href="/#kontakt" className="btn-accent ml-2 !h-9 !px-4 !text-[0.6875rem]">
            {nav.contact}
          </a>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <LocaleSwitcher locale={locale} />
          <button
            type="button"
            aria-label={open ? nav.closeMenu : nav.openMenu}
            aria-expanded={open}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-stone/15 transition-colors"
            onClick={() => setOpen(!open)}
          >
            <span className="relative h-2.5 w-3.5">
              <span
                className={`absolute left-0 h-px w-full bg-dark transition-all ${open ? "top-1 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 top-1 h-px w-full bg-dark transition-all ${open ? "opacity-0" : ""}`}
              />
              <span
                className={`absolute left-0 h-px w-full bg-dark transition-all ${open ? "top-1 -rotate-45" : "top-2.5"}`}
              />
            </span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="relative z-20 px-5 py-4 md:hidden">
          <ul className="flex flex-col gap-0.5">
            {[...links, { href: "/#kontakt", label: nav.contact }].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`block rounded-xl px-3 py-2.5 transition-colors ${
                    link.href === "/#kontakt"
                      ? "font-display text-sm text-accent"
                      : pathname === link.href
                        ? "text-sm text-accent"
                        : "text-sm text-dark hover:text-accent"
                  }`}
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
