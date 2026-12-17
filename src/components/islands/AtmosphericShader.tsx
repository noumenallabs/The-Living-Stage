"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/styles/motion";

declare global {
  interface Window {
    __seekMoment?: (id: string, fraction: number) => void;
  }
}

const TRADITION_MOODS: Record<string, [number, number, number]> = {
  kuchipudi: [196, 155, 99],
  bharatanatyam: [198, 96, 68],
  kathak: [188, 148, 108],
  odissi: [182, 128, 86],
  kathakali: [84, 158, 108],
  mohiniyattam: [228, 208, 168],
  manipuri: [116, 152, 188],
  sattriya: [210, 156, 86],
};

type ConstrainedNavigator = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
  deviceMemory?: number;
};

/**
 * Spec v11 10.3: the ember canvas stays off (renders nothing) on Save-Data, slow networks,
 * low-memory or low-core devices, and under reduced motion. Only the canvas is gated; the
 * reveal, hero scroll and tradition hover still run.
 */
export function canvasAllowed(): boolean {
  if (typeof navigator === "undefined" || prefersReducedMotion()) return false;
  const nav = navigator as ConstrainedNavigator;
  const conn = nav.connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g" || conn?.effectiveType === "3g") return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return false;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) return false;
  return true;
}

const subscribeNever = () => () => undefined;
const serverCanvasOff = () => false;

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  a: number;
}

type HeroRunwayState = { el: HTMLElement | null; maxScroll: number; lastP: string | null };

function measureHero(state: HeroRunwayState) {
  const el = document.querySelector<HTMLElement>("[data-hero-runway]");
  state.el = el;
  state.maxScroll = el ? Math.max(1, el.offsetHeight - window.innerHeight) : 1;
  state.lastP = null;
}

function observeOnce(selector: string, dataKey: "revealed" | "wiped", threshold: number): (() => void) | undefined {
  const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
  if (els.length === 0) return undefined;
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    els.forEach((el) => {
      el.dataset[dataKey] = "true";
    });
    return undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).dataset[dataKey] = "true";
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold, rootMargin: "0px 0px -24px 0px" },
  );
  els.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

export function AtmosphericShader() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroRef = useRef<HeroRunwayState>({ el: null, maxScroll: 1, lastP: null });
  const pathname = usePathname();
  // Read after hydration; the server renders no canvas, so there is nothing to mismatch.
  const canvasOn = useSyncExternalStore(subscribeNever, canvasAllowed, serverCanvasOff);

  // Re-observe [data-reveal], [data-act-wipe], Act I-V chapter rhythm links, and refresh hero runway on route transitions.
  useEffect(() => {
    const hero = heroRef.current;
    measureHero(hero);
    if (hero.el && !prefersReducedMotion()) {
      const formatted = Math.max(0, Math.min(1, -hero.el.getBoundingClientRect().top / hero.maxScroll)).toFixed(4);
      hero.lastP = formatted;
      hero.el.style.setProperty("--hero-p", formatted);
    }
    const cleanups: (() => void)[] = [];
    for (const stop of [observeOnce("[data-reveal]", "revealed", 0.08), observeOnce("[data-act-wipe]", "wiped", 0)]) {
      if (stop) cleanups.push(stop);
    }

    const actLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-act-link]"));
    if (actLinks.length > 0 && typeof IntersectionObserver !== "undefined") {
      const actSections = actLinks
        .map((link) => document.getElementById(link.dataset.actLink ?? ""))
        .filter((el): el is HTMLElement => Boolean(el));
      if (actSections.length > 0) {
        const io = new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((e) => e.isIntersecting)
              .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (!visible?.target.id) return;
            for (const link of actLinks) {
              const active = link.dataset.actLink === visible.target.id;
              link.dataset.active = active ? "true" : "false";
              if (active) link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            }
          },
          { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5] },
        );
        actSections.forEach((sec) => io.observe(sec));
        cleanups.push(() => io.disconnect());
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasOn ? canvasRef.current : null;
    const ctx = canvas?.getContext("2d") ?? null;

    const currentRgb: [number, number, number] = [196, 155, 99];
    let targetRgb: [number, number, number] = [196, 155, 99];
    let pointerX = 0.62;
    let pointerY = 0.22;
    let beatEnergy = 0;
    let phase = 0;
    let frameNo = 0;
    let rafId = 0;
    let scrollRafId = 0;
    let activeTraditionId = "bharatanatyam";

    const embers: Ember[] = Array.from({ length: 40 }, (_, i) => ({
      x: ((i * 137) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 1.1 + (i % 3) * 0.85,
      vy: 0.00045 + (i % 5) * 0.00018,
      vx: ((i % 7) - 3) * 0.00012,
      a: 0.22 + (i % 4) * 0.12,
    }));

    const applyMotionFlag = () => {
      const reduced = prefersReducedMotion();
      const nextFrozen = reduced ? "true" : "false";
      const nextReady = reduced ? "false" : "true";
      const ds = document.documentElement.dataset;
      if (ds.motionFrozen !== nextFrozen) ds.motionFrozen = nextFrozen;
      if (ds.motionReady !== nextReady) ds.motionReady = nextReady;
      return reduced;
    };

    const resize = () => {
      measureHero(heroRef.current);
      if (!canvas) return;
      // Backing store at most half a CSS pixel per side: the glow is soft and the embers are small, and every extra
      // pixel is copied to the compositor each frame. This keeps the glow inside the 4x frame budget (spec v11 9.4).
      const dpr = Math.min(window.devicePixelRatio || 1, 0.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };

    const drawFrame = (t: number) => {
      if (!canvas || !ctx) return;
      const { width: w, height: h } = canvas;
      ctx.clearRect(0, 0, w, h);

      // Smoothly interpolate mood RGB
      for (let i = 0; i < 3; i++) {
        currentRgb[i] = currentRgb[i]! + (targetRgb[i]! - currentRgb[i]!) * 0.06;
      }

      const cx = w * (pointerX * 0.35 + 0.4 + Math.sin(t * 0.4) * 0.05);
      const cy = h * (pointerY * 0.25 + 0.12);
      const radius = Math.max(w, h) * (0.55 + beatEnergy * 0.16);
      const [r, g, b] = [Math.round(currentRgb[0]!), Math.round(currentRgb[1]!), Math.round(currentRgb[2]!)];

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.02, cx, cy, radius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.42 + beatEnergy * 0.22})`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.14)`);
      grad.addColorStop(1, "rgba(13, 12, 10, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const e of embers) {
        const shimmer = 0.7 + Math.sin(t * 2 + e.x * 12) * 0.3;
        ctx.beginPath();
        ctx.arc(e.x * w, e.y * h, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${e.a * shimmer})`;
        ctx.fill();
      }
    };

    // Passive scroll-linked Act I hero zoom & split-title choreography (coalesced in rAF)
    let frozen = false;
    const updateHeroScroll = () => {
      scrollRafId = 0;
      const hero = heroRef.current;
      if (frozen || !hero.el) return;
      const rect = hero.el.getBoundingClientRect();
      const formatted = Math.max(0, Math.min(1, -rect.top / hero.maxScroll)).toFixed(4);
      if (formatted !== hero.lastP) {
        hero.lastP = formatted;
        hero.el.style.setProperty("--hero-p", formatted);
      }
    };

    const onScroll = () => {
      if (frozen || !heroRef.current.el || scrollRafId !== 0) return;
      scrollRafId = window.requestAnimationFrame(updateHeroScroll);
    };

    const onResize = () => {
      resize();
      updateHeroScroll();
    };

    // Delegated Act II Eight Worlds bidirectional shutter-wipe + map pin sync
    const setActiveTradition = (tradId: string) => {
      const root = document.getElementById("act-2");
      if (!root || tradId === activeTraditionId) return;
      const prevId = activeTraditionId;
      activeTraditionId = tradId;

      root.querySelectorAll<HTMLElement>("[data-tradition]").forEach((el) => {
        el.dataset.active = el.dataset.tradition === tradId ? "true" : "false";
      });
      root.querySelectorAll<HTMLElement>("[data-stage-plate]").forEach((el) => {
        const id = el.dataset.stagePlate;
        el.dataset.under = id === prevId ? "true" : "false";
        el.dataset.active = id === tradId ? "true" : "false";
      });
      root.querySelectorAll<SVGElement>("[data-map-pin]").forEach((el) => {
        const active = el.dataset.mapPin === tradId;
        el.setAttribute("class", active ? "pin-active" : "pin-idle");
        el.setAttribute("r", active ? "7" : "4.5");
      });
      const rgb = TRADITION_MOODS[tradId];
      if (rgb) targetRgb = rgb;
      document.documentElement.dataset.momentDone = "shutter-wipe";
    };

    const onPointerOver = (ev: Event) => {
      const target = (ev.target as HTMLElement | null)?.closest<HTMLElement>("[data-tradition]");
      if (target?.dataset.tradition) {
        const list = target.closest<HTMLElement>(".ew-list");
        if (list) list.dataset.hasHover = "true";
        setActiveTradition(target.dataset.tradition);
      }
    };

    const onPointerOut = (ev: Event) => {
      const list = (ev.target as HTMLElement | null)?.closest<HTMLElement>(".ew-list");
      const related = (ev as MouseEvent).relatedTarget as HTMLElement | null;
      if (list && (!related || !list.contains(related))) list.dataset.hasHover = "false";
    };

    const onPointerMove = (ev: PointerEvent) => {
      pointerX = ev.clientX / Math.max(1, window.innerWidth);
      pointerY = ev.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    frozen = applyMotionFlag();
    updateHeroScroll();
    drawFrame(0);

    if (ctx) {
      window.__seekMoment = (_id: string, fraction: number) => {
        const clamped = Math.max(0, Math.min(1, fraction));
        beatEnergy = Math.sin(clamped * Math.PI) * 0.5;
        drawFrame(clamped * Math.PI * 2);
      };
    }

    const onMood = (ev: Event) => {
      const detail = (ev as CustomEvent<[number, number, number]>).detail;
      if (Array.isArray(detail) && detail.length === 3) targetRgb = detail;
    };

    const onBeat = (ev: Event) => {
      const intensity = (ev as CustomEvent<number>).detail;
      beatEnergy = Math.min(1, Math.max(0.25, Number(intensity) || 0.6));
    };

    // The loop runs only while the tab is visible and the canvas is on screen (spec 10.4).
    let onScreen = true;
    const tick = () => {
      if (!ctx || document.hidden || !onScreen || frozen) {
        rafId = 0;
        return;
      }
      phase += 0.015;
      beatEnergy *= 0.91;
      for (const e of embers) {
        e.y -= e.vy;
        e.x += e.vx;
        if (e.y < 0) e.y = 1;
        if (e.x < 0) e.x = 1;
        if (e.x > 1) e.x = 0;
      }
      // The glow drifts slowly, so it is painted on every other frame. The paint is most of this loop's cost;
      // halving it keeps the entrance inside the 4x frame budget (spec v11 9.4) without changing the drift.
      frameNo += 1;
      if (frameNo % 2 === 0) drawFrame(phase);
      rafId = window.requestAnimationFrame(tick);
    };

    const resumeLoop = () => {
      if (ctx && rafId === 0 && onScreen && !document.hidden && !frozen) rafId = window.requestAnimationFrame(tick);
    };

    const observer =
      canvas && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            onScreen = entries.some((entry) => entry.isIntersecting);
            if (onScreen) resumeLoop();
          })
        : null;
    if (canvas) observer?.observe(canvas);

    const cancelFrames = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      rafId = 0;
      scrollRafId = 0;
    };

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      frozen = applyMotionFlag();
      if (frozen) {
        document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          el.dataset.revealed = "true";
        });
        cancelFrames();
      } else {
        updateHeroScroll();
        resumeLoop();
      }
    };

    if (ctx && !frozen) rafId = window.requestAnimationFrame(tick);

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("ls:mood", onMood);
    window.addEventListener("ls:beat", onBeat);
    window.addEventListener("ls:motion-change", onMotionChange);
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("focusin", onPointerOver);
    document.addEventListener("visibilitychange", resumeLoop);
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      cancelFrames();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("ls:mood", onMood);
      window.removeEventListener("ls:beat", onBeat);
      window.removeEventListener("ls:motion-change", onMotionChange);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("focusin", onPointerOver);
      document.removeEventListener("visibilitychange", resumeLoop);
      mediaQuery.removeEventListener("change", onMotionChange);
    };
  }, [canvasOn]);

  if (!canvasOn) return null;
  return <canvas ref={canvasRef} className="shader-backdrop" aria-hidden="true" />;
}
