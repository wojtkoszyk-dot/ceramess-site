"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

type PageName = "home" | "kreator";

let lastPathname = "/";
let running = false;

function pageOf(pathname: string): PageName | null {
  if (pathname === "/kreator") return "kreator";
  if (pathname === "/") return "home";
  return null;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function reveal(direction: "forward" | "back") {
  const html = document.documentElement;
  const previousScroll = html.style.scrollBehavior;
  html.dataset.nav = direction;
  html.style.scrollBehavior = "auto";

  window.setTimeout(() => {
    running = false;
    delete html.dataset.nav;
    html.style.scrollBehavior = previousScroll;
  }, 540);
}

export function CreatorTransition() {
  const router = useRouter();

  useEffect(() => {
    lastPathname = window.location.pathname;

    const start = (direction: "forward" | "back", navigate: () => void, hash: string) => {
      if (running) return;
      if (prefersReducedMotion()) {
        navigate();
        return;
      }

      running = true;
      const main = document.querySelector("main");
      const leave = direction === "forward" ? "creator-leave-forward" : "creator-leave-back";
      if (main) {
        main.style.animation = `${leave} 240ms cubic-bezier(0.4, 0, 1, 1) forwards`;
      }

      window.setTimeout(() => {
        navigate();
        reveal(direction);
        window.setTimeout(() => {
          const target = hash ? document.getElementById(hash) : null;
          if (target) target.scrollIntoView();
          else window.scrollTo(0, 0);
        }, 0);
      }, main ? 220 : 0);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const raw = anchor.getAttribute("href");
      if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;

      let url: URL;
      try {
        url = new URL(raw, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const from = pageOf(window.location.pathname);
      const to = pageOf(url.pathname);
      if (!from || !to || from === to) return;

      event.preventDefault();
      event.stopPropagation();

      const destination = `${url.pathname}${url.search}${url.hash}`;
      lastPathname = url.pathname;
      start(to === "kreator" ? "forward" : "back", () => router.push(destination), url.hash.slice(1));
    };

    const onPop = () => {
      const to = pageOf(window.location.pathname);
      const from = pageOf(lastPathname);
      lastPathname = window.location.pathname;
      if (!from || !to || from === to || prefersReducedMotion()) return;
      reveal(to === "kreator" ? "forward" : "back");
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, [router]);

  return null;
}
