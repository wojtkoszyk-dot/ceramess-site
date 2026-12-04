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

function waitForPage(page: PageName) {
  return new Promise<void>((resolve) => {
    const ready = () => document.querySelector(`main[data-page="${page}"]`);

    if (ready()) {
      resolve();
      return;
    }

    const observer = new MutationObserver(() => {
      if (!ready()) return;
      observer.disconnect();
      window.clearTimeout(timer);
      resolve();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 1500);
  });
}

export function CreatorTransition() {
  const router = useRouter();

  useEffect(() => {
    lastPathname = window.location.pathname;

    const start = (
      direction: "forward" | "back",
      page: PageName,
      navigate?: () => void,
      hash?: string,
    ) => {
      if (running || prefersReducedMotion() || typeof document.startViewTransition !== "function") {
        navigate?.();
        return;
      }

      running = true;
      const html = document.documentElement;
      const previousScroll = html.style.scrollBehavior;
      html.dataset.nav = direction;
      html.style.scrollBehavior = "auto";

      const transition = document.startViewTransition(async () => {
        navigate?.();
        await waitForPage(page);
        if (navigate) {
          const target = hash ? document.getElementById(hash) : null;
          if (target) target.scrollIntoView();
          else window.scrollTo(0, 0);
        }
      });

      transition.finished.then(
        () => {
          running = false;
          delete html.dataset.nav;
          html.style.scrollBehavior = previousScroll;
        },
        () => {
          running = false;
          delete html.dataset.nav;
          html.style.scrollBehavior = previousScroll;
        },
      );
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
      start(
        to === "kreator" ? "forward" : "back",
        to,
        () => {
          router.push(destination);
        },
        url.hash.slice(1),
      );
    };

    const onPop = () => {
      const to = pageOf(window.location.pathname);
      const from = pageOf(lastPathname);
      lastPathname = window.location.pathname;
      if (!from || !to || from === to) return;
      start(to === "kreator" ? "forward" : "back", to);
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
