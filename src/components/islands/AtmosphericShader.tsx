"use client";

import { useEffect, useRef } from "react";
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

interface Ember {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  a: number;
}

export function AtmosphericShader() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pathname = usePathname();

  // Re-observe [data-reveal] on every client-side route transition so elements never stay hidden.
  useEffect(() => {
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (revealEls.length === 0) return undefined;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      revealEls.forEach((el) => {
        el.dataset.revealed = "true";
      });
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.revealed = "true";
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const currentRgb: [number, number, number] = [196, 155, 99];
    let targetRgb: [number, number, number] = [196, 155, 99];
    let pointerX = 0.62;
    let pointerY = 0.22;
    let beatEnergy = 0;
    let phase = 0;
    let rafId = 0;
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
      document.documentElement.dataset.motionFrozen = reduced ? "true" : "false";
      document.documentElement.dataset.motionReady = reduced ? "false" : "true";
      return reduced;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };

    const drawFrame = (t: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Smoothly interpolate mood RGB
      for (let i = 0; i < 3; i++) {
        currentRgb[i] = currentRgb[i]! + (targetRgb[i]! - currentRgb[i]!) * 0.06;
      }

      const cx = w * (pointerX * 0.35 + 0.4 + Math.sin(t * 0.4) * 0.05);
      const cy = h * (pointerY * 0.25 + 0.12);
      const radius = Math.max(w, h) * (0.55 + beatEnergy * 0.16);
      const r = Math.round(currentRgb[0]!);
      const g = Math.round(currentRgb[1]!);
      const b = Math.round(currentRgb[2]!);

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.02, cx, cy, radius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.42 + beatEnergy * 0.22})`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.14)`);
      grad.addColorStop(1, "rgba(13, 12, 10, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (const e of embers) {
        const px = e.x * w;
        const py = e.y * h;
        const shimmer = 0.7 + Math.sin(t * 2 + e.x * 12) * 0.3;
        ctx.beginPath();
        ctx.arc(px, py, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${e.a * shimmer})`;
        ctx.fill();
      }
    };

    // Passive scroll-linked Act I hero zoom & split-title choreography
    const updateHeroScroll = () => {
      if (prefersReducedMotion()) return;
      const runway = document.querySelector<HTMLElement>("[data-hero-runway]");
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / maxScroll));
      runway.style.setProperty("--hero-p", progress.toFixed(4));
    };

    // Scroll reveals are managed per-route by the pathname effect above.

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
      if (rgb) {
        targetRgb = rgb;
      }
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
      if (list && (!related || !list.contains(related))) {
        list.dataset.hasHover = "false";
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      pointerX = ev.clientX / Math.max(1, window.innerWidth);
      pointerY = ev.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    let frozen = applyMotionFlag();
    updateHeroScroll();
    drawFrame(0);

    window.__seekMoment = (_id: string, fraction: number) => {
      const clamped = Math.max(0, Math.min(1, fraction));
      beatEnergy = Math.sin(clamped * Math.PI) * 0.5;
      drawFrame(clamped * Math.PI * 2);
    };

    const onMood = (ev: Event) => {
      const detail = (ev as CustomEvent<[number, number, number]>).detail;
      if (Array.isArray(detail) && detail.length === 3) {
        targetRgb = detail;
      }
    };

    const onBeat = (ev: Event) => {
      const intensity = (ev as CustomEvent<number>).detail;
      beatEnergy = Math.min(1, Math.max(0.25, Number(intensity) || 0.6));
    };

    const tick = () => {
      if (document.hidden || applyMotionFlag()) {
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
      drawFrame(phase);
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && !applyMotionFlag() && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      frozen = applyMotionFlag();
      if (frozen) {
        document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          el.dataset.revealed = "true";
        });
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    if (!frozen) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", updateHeroScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("ls:mood", onMood);
    window.addEventListener("ls:beat", onBeat);
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("focusin", onPointerOver);
    document.addEventListener("visibilitychange", onVisibility);
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", updateHeroScroll);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("ls:mood", onMood);
      window.removeEventListener("ls:beat", onBeat);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("focusin", onPointerOver);
      document.removeEventListener("visibilitychange", onVisibility);
      mediaQuery.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="shader-backdrop" aria-hidden="true" />;
}
