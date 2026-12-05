"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

type PageName = "home" | "kreator";
type Direction = "forward" | "back";

const DURATION = 620;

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

function freezeMotion(source: Element, clone: Element) {
  if (source instanceof HTMLElement && clone instanceof HTMLElement) {
    const style = getComputedStyle(source);
    if (style.animationName !== "none") {
      clone.style.animation = "none";
      clone.style.opacity = style.opacity;
      if (style.transform !== "none") clone.style.transform = style.transform;
    }
  }

  const count = Math.min(source.children.length, clone.children.length);
  for (let index = 0; index < count; index += 1) {
    freezeMotion(source.children[index], clone.children[index]);
  }
}

function takeSnapshot() {
  const overlay = document.createElement("div");
  overlay.dataset.navOverlay = "";
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:80;overflow:hidden;pointer-events:auto;background:#f3f1e9;";

  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if ("navOverlay" in child.dataset) continue;
    if (child.tagName === "SCRIPT" || child.tagName === "NEXTJS-PORTAL") continue;

    const rect = child.getBoundingClientRect();
    if (rect.width < 1 && rect.height < 1) continue;

    const clone = child.cloneNode(true) as HTMLElement;
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    freezeMotion(child, clone);
    clone.style.animation = "none";
    clone.style.position = "absolute";
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.margin = "0";
    clone.style.maxWidth = "none";
    overlay.appendChild(clone);
  }

  document.body.appendChild(overlay);
  return overlay;
}

function whenReady(page: PageName) {
  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      observer.disconnect();
      window.clearTimeout(timer);
      resolve();
    };

    const ready = () => document.querySelector(`body > main[data-page="${page}"]`);
    const observer = new MutationObserver(() => {
      if (ready()) finish();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    const timer = window.setTimeout(finish, 2500);
    if (ready()) finish();
  });
}

function scrollToTarget(hash: string) {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  const target = hash ? document.getElementById(hash) : null;
  if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
  html.style.scrollBehavior = previous;
}

function reveal(overlay: HTMLElement, direction: Direction) {
  const html = document.documentElement;
  html.dataset.nav = direction;

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    overlay.remove();
    delete html.dataset.nav;
    running = false;
  };

  const animation = overlay.animate(
    [
      { opacity: 1, transform: "translate3d(0, 0, 0)" },
      {
        opacity: 0,
        transform: direction === "forward" ? "translate3d(0, -24px, 0)" : "translate3d(0, 24px, 0)",
      },
    ],
    { duration: DURATION, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
  );
  animation.onfinish = close;
  window.setTimeout(close, DURATION + 60);
}

export function CreatorTransition() {
  const router = useRouter();

  useEffect(() => {
    lastPathname = window.location.pathname;

    const begin = (direction: Direction, page: PageName, hash: string, restoreScroll: boolean, navigate?: () => void) => {
      if (running) return;
      if (prefersReducedMotion()) {
        navigate?.();
        return;
      }

      running = true;
      const overlay = takeSnapshot();
      navigate?.();
      void whenReady(page).then(() => {
        if (restoreScroll) scrollToTarget(hash);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => reveal(overlay, direction));
        });
      });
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
      if (running) return;

      const destination = `${url.pathname}${url.search}${url.hash}`;
      lastPathname = url.pathname;
      begin(to === "kreator" ? "forward" : "back", to, url.hash.slice(1), true, () =>
        router.push(destination, { scroll: false }),
      );
    };

    const onPop = () => {
      const to = pageOf(window.location.pathname);
      const from = pageOf(lastPathname);
      lastPathname = window.location.pathname;
      if (!from || !to || from === to || running) return;
      begin(to === "kreator" ? "forward" : "back", to, "", false);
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
