"use client";

import { useEffect } from "react";

export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in private modes; the UI keeps working in memory.
  }
}

/**
 * Remembers the reading position for a page. The key is the page pathname, so
 * every term has its own position. Re-enable after async preferences restore.
 */
export function useScrollMemory(key: string, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const storageKey = `lexipair-scroll:${key}`;
    let saved = 0;
    try {
      saved = Number(window.localStorage.getItem(storageKey) || "0");
    } catch {
      saved = 0;
    }
    const validSaved = Number.isFinite(saved) && saved > 0 ? saved : 0;
    let restored = false;
    let suppressSaveUntil = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (validSaved) window.scrollTo(0, validSaved);
        restored = true;
      });
    });
    const writeScroll = () => {
      try {
        window.localStorage.setItem(storageKey, String(Math.round(window.scrollY)));
      } catch {
        // Ignore storage errors; scroll memory is a convenience.
      }
    };
    const saveNow = () => {
      if (!restored || Date.now() < suppressSaveUntil) return;
      writeScroll();
    };
    const onScroll = () => {
      if (Date.now() < suppressSaveUntil) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(saveNow, 100);
    };
    // Capture the position before Next.js scrolls a new route to the top.
    const onClickCapture = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a") : null;
      if (!target) return;
      const href = target.getAttribute("href") || "";
      if (href.startsWith("#")) return;
      saveNow();
      suppressSaveUntil = Date.now() + 1200;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    window.addEventListener("pagehide", writeScroll);
    return () => {
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("pagehide", writeScroll);
    };
  }, [key, enabled]);
}
