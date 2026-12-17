import { classifyBeat, type TalaRuntimeSpec } from "./rhythmEngine";

export const CANVAS_SIZE = 340;
export const BASE_R = 112;

function isDarkTheme(): boolean {
  if (typeof document !== "undefined") {
    const t = document.documentElement.dataset.theme;
    if (t === "dark") return true;
    if (t === "light") return false;
  }
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Paints the tala mandala for one beat. Pure canvas drawing, shared by the tala instrument. */
export function drawTalaMandala(canvas: HTMLCanvasElement, spec: TalaRuntimeSpec, beatIdx: number, wave: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dark = isDarkTheme();
  const accentRgb = dark ? "196, 155, 99" : "161, 72, 53";
  const strongRgb = dark ? "232, 199, 148" : "135, 56, 39";
  const khaliRgb = dark ? "161, 72, 53" : "57, 67, 94";
  const khaliLabel = dark ? "rgba(224, 122, 104, 0.92)" : "rgba(57, 67, 94, 0.95)";
  const idleDot = dark ? "rgba(243, 239, 231, 0.45)" : "rgba(25, 23, 19, 0.38)";
  const idleLabel = dark ? "rgba(243, 239, 231, 0.65)" : "rgba(90, 85, 76, 0.92)";

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  if (canvas.width !== Math.round(CANVAS_SIZE * dpr)) {
    canvas.width = Math.round(CANVAS_SIZE * dpr);
    canvas.height = Math.round(CANVAS_SIZE * dpr);
  }
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  const cx = CANVAS_SIZE / 2;
  const cy = CANVAS_SIZE / 2;

  // 1. Cymatic standing-wave harmonic geometry (n-fold Chladni resonance)
  const petals = Math.max(4, Math.min(12, spec.beats));
  const amp = 4.5 + wave * 9;
  ctx.beginPath();
  for (let step = 0; step <= 180; step++) {
    const theta = (step / 180) * Math.PI * 2;
    const r = BASE_R * 0.72 + Math.cos(petals * theta) * amp;
    const x = cx + Math.cos(theta) * r;
    const y = cy + Math.sin(theta) * r;
    if (step === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = `rgba(${accentRgb}, ${0.24 + wave * 0.36})`;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // 2. Expanding cymatic shockwave rings on beat strike
  if (wave > 0.02) {
    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R + (1 - wave) * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${strongRgb}, ${wave * 0.68})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R * 0.52 + (1 - wave) * 26, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${accentRgb}, ${wave * 0.42})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // 3. Anga division arcs along the outer rim
  let acc = 0;
  const gap = 0.06;
  for (const anga of spec.angas) {
    const aStart = (acc / spec.beats) * Math.PI * 2 - Math.PI / 2 + gap;
    const aEnd = ((acc + anga) / spec.beats) * Math.PI * 2 - Math.PI / 2 - gap;
    const isKhaliAnga = spec.khaliIndices.includes(acc);
    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R + 12, aStart, Math.max(aStart, aEnd));
    ctx.strokeStyle = isKhaliAnga ? `rgba(${khaliRgb}, 0.7)` : `rgba(${accentRgb}, 0.48)`;
    ctx.lineWidth = 2;
    ctx.stroke();
    acc += anga;
  }

  // 4. Primary orbital ring
  ctx.beginPath();
  ctx.arc(cx, cy, BASE_R, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${accentRgb}, 0.42)`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 5. Beat nodes + perimeter bol labels
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const labelR = BASE_R + 30;
  ctx.font = spec.beats > 10 ? "500 9.5px ui-monospace, monospace" : "500 11px ui-monospace, monospace";

  for (let i = 0; i < spec.beats; i++) {
    const angle = (i / spec.beats) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(angle) * BASE_R;
    const y = cy + Math.sin(angle) * BASE_R;
    const lx = cx + Math.cos(angle) * labelR;
    const ly = cy + Math.sin(angle) * labelR;
    const beatRole = classifyBeat(spec, i);
    const isCurrent = i === beatIdx;

    // Subtle radial spoke for Sam/Tali/Khali
    if (beatRole !== "beat") {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * (BASE_R - 14), cy + Math.sin(angle) * (BASE_R - 14));
      ctx.lineTo(x, y);
      ctx.strokeStyle = beatRole === "khali" ? `rgba(${khaliRgb}, 0.72)` : `rgba(${strongRgb}, 0.5)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(
      x,
      y,
      isCurrent ? 8.5 : beatRole === "sam" ? 6.5 : beatRole === "tali" || beatRole === "khali" ? 5.5 : 3.8,
      0,
      Math.PI * 2,
    );
    if (isCurrent) {
      ctx.fillStyle = `rgba(${strongRgb}, 1)`;
    } else if (beatRole === "khali") {
      ctx.fillStyle = `rgba(${khaliRgb}, 0.95)`;
    } else if (beatRole === "sam" || beatRole === "tali") {
      ctx.fillStyle = `rgba(${accentRgb}, 0.92)`;
    } else {
      ctx.fillStyle = idleDot;
    }
    ctx.fill();

    // Perimeter Bol syllable
    ctx.fillStyle = isCurrent ? `rgba(${strongRgb}, 1)` : beatRole === "khali" ? khaliLabel : idleLabel;
    ctx.fillText(spec.bols[i] ?? String(i + 1), lx, ly);
  }

  ctx.restore();
}
