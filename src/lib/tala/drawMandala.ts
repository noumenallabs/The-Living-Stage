import { classifyBeat, type TalaRuntimeSpec } from "./rhythmEngine";

export const CANVAS_SIZE = 340;
export const BASE_R = 112;

/** Paints the tala mandala for one beat. Pure canvas drawing, shared by the tala instrument. */
export function drawTalaMandala(canvas: HTMLCanvasElement, spec: TalaRuntimeSpec, beatIdx: number, wave: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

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
  ctx.strokeStyle = `rgba(196, 155, 99, ${0.24 + wave * 0.36})`;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // 2. Expanding golden cymatic shockwave rings on beat strike
  if (wave > 0.02) {
    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R + (1 - wave) * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(232, 199, 148, ${wave * 0.68})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R * 0.52 + (1 - wave) * 26, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(196, 155, 99, ${wave * 0.42})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // 3. Anga division arcs along the outer brass rim
  let acc = 0;
  const gap = 0.06;
  for (const anga of spec.angas) {
    const aStart = (acc / spec.beats) * Math.PI * 2 - Math.PI / 2 + gap;
    const aEnd = ((acc + anga) / spec.beats) * Math.PI * 2 - Math.PI / 2 - gap;
    const isKhaliAnga = spec.khaliIndices.includes(acc);
    ctx.beginPath();
    ctx.arc(cx, cy, BASE_R + 12, aStart, Math.max(aStart, aEnd));
    ctx.strokeStyle = isKhaliAnga ? "rgba(161, 72, 53, 0.7)" : "rgba(196, 155, 99, 0.48)";
    ctx.lineWidth = 2;
    ctx.stroke();
    acc += anga;
  }

  // 4. Primary orbital brass ring
  ctx.beginPath();
  ctx.arc(cx, cy, BASE_R, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(196, 155, 99, 0.42)";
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
      ctx.strokeStyle = beatRole === "khali" ? "rgba(161, 72, 53, 0.72)" : "rgba(232, 199, 148, 0.5)";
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
      ctx.fillStyle = "rgba(232, 199, 148, 1)";
    } else if (beatRole === "khali") {
      ctx.fillStyle = "rgba(161, 72, 53, 0.95)";
    } else if (beatRole === "sam" || beatRole === "tali") {
      ctx.fillStyle = "rgba(196, 155, 99, 0.92)";
    } else {
      ctx.fillStyle = "rgba(243, 239, 231, 0.45)";
    }
    ctx.fill();

    // Perimeter Bol syllable
    ctx.fillStyle = isCurrent
      ? "rgba(232, 199, 148, 1)"
      : beatRole === "khali"
        ? "rgba(224, 122, 104, 0.92)"
        : "rgba(243, 239, 231, 0.65)";
    ctx.fillText(spec.bols[i] ?? String(i + 1), lx, ly);
  }

  ctx.restore();
}
