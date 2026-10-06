"use client";

import { ReactNode, useEffect, useRef } from "react";

type TimeOfDay = "dawn" | "day" | "dusk" | "night";

interface GroveCanvasProps {
  children: ReactNode;
  timeOfDay: TimeOfDay;
}

/* ─── deterministic "random" so canvas looks same on resize ─── */
function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export default function GroveCanvas({ children, timeOfDay }: GroveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    /* ── resize ── */
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    /* ── per-frame draw ── */
    const draw = (ts: number) => {
      const t = ts * 0.001; // seconds
      timeRef.current = t;
      const W = canvas.width;
      const H = canvas.height;
      const rng = seededRng(42); // stable seed → same layout every frame

      ctx.clearRect(0, 0, W, H);

      /* ── SKY ── */
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.75);
      if (timeOfDay === "night") {
        sky.addColorStop(0, "#020617");
        sky.addColorStop(0.5, "#0d0b2a");
        sky.addColorStop(1, "#1a1040");
      } else if (timeOfDay === "dusk") {
        sky.addColorStop(0, "#1a0a2e");
        sky.addColorStop(0.3, "#4a1555");
        sky.addColorStop(0.6, "#8b2060");
        sky.addColorStop(1, "#c05040");
      } else if (timeOfDay === "dawn") {
        sky.addColorStop(0, "#2d1b4e");
        sky.addColorStop(0.4, "#7a3060");
        sky.addColorStop(0.7, "#d06040");
        sky.addColorStop(1, "#f0a060");
      } else {
        sky.addColorStop(0, "#1a0a3e");
        sky.addColorStop(0.4, "#3a1a6e");
        sky.addColorStop(0.7, "#5a2a8e");
        sky.addColorStop(1, "#7a4aae");
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      /* ── STARS (twinkle) ── */
      if (timeOfDay === "night" || timeOfDay === "dusk") {
        const count = timeOfDay === "night" ? 180 : 80;
        for (let i = 0; i < count; i++) {
          const sx = rng() * W;
          const sy = rng() * H * 0.55;
          const radius = rng() * 1.5 + 0.3;
          const twink = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
          ctx.fillStyle = `rgba(220, 210, 255, ${twink * (timeOfDay === "night" ? 0.9 : 0.4)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      /* ── MOON ── */
      if (timeOfDay === "night") {
        const mx = W * 0.82,
          my = H * 0.13;
        const pulse = 1 + 0.03 * Math.sin(t * 0.5);
        // outer atmospheric glow
        const mg = ctx.createRadialGradient(mx, my, 30, mx, my, 100);
        mg.addColorStop(0, `rgba(196,181,253,${0.35 * pulse})`);
        mg.addColorStop(0.5, `rgba(108,158,255,${0.1 * pulse})`);
        mg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 100, 0, Math.PI * 2);
        ctx.fill();
        // moon face
        ctx.fillStyle = "#e8d8f8";
        ctx.beginPath();
        ctx.arc(mx, my, 36, 0, Math.PI * 2);
        ctx.fill();
        // crater shadows
        ctx.fillStyle = "rgba(120,90,180,0.2)";
        ctx.beginPath();
        ctx.arc(mx + 10, my - 8, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mx - 9, my + 11, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ── SUN ── */
      if (timeOfDay === "day" || timeOfDay === "dawn") {
        const sx = timeOfDay === "day" ? W * 0.15 : W * 0.28;
        const sy = timeOfDay === "day" ? H * 0.12 : H * 0.2;
        const pulse = 1 + 0.04 * Math.sin(t * 0.4);
        const sg = ctx.createRadialGradient(sx, sy, 20, sx, sy, 100);
        sg.addColorStop(0, `rgba(255,230,80,${0.55 * pulse})`);
        sg.addColorStop(0.5, "rgba(255,160,40,0.15)");
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 100, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe060";
        ctx.beginPath();
        ctx.arc(sx, sy, 36, 0, Math.PI * 2);
        ctx.fill();
        // rays
        for (let r = 0; r < 12; r++) {
          const angle = (r / 12) * Math.PI * 2 + t * 0.08;
          ctx.save();
          ctx.strokeStyle = `rgba(255,220,80,${0.25 + 0.1 * Math.sin(t + r)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(angle) * 44, sy + Math.sin(angle) * 44);
          ctx.lineTo(sx + Math.cos(angle) * 72, sy + Math.sin(angle) * 72);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* ── CLOUDS (slow drift) ── */
      const cloudColors: Record<TimeOfDay, string> = {
        night: "rgba(20,10,50,0.6)",
        dusk: "rgba(80,30,60,0.45)",
        dawn: "rgba(200,120,80,0.25)",
        day: "rgba(120,90,180,0.18)",
      };
      ctx.fillStyle = cloudColors[timeOfDay];
      for (let c = 0; c < 5; c++) {
        const cx = ((rng() * W * 1.4 + t * (12 + c * 4)) % (W * 1.4)) - W * 0.2;
        const cy = H * (0.08 + rng() * 0.18);
        const cw = 100 + rng() * 140;
        const ch = 28 + rng() * 24;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(
          cx - cw * 0.35,
          cy + 4,
          cw * 0.55,
          ch * 0.7,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(
          cx + cw * 0.3,
          cy + 6,
          cw * 0.45,
          ch * 0.65,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }

      /* ── DISTANT MOUNTAINS (3 layers parallax) ── */
      const mtnLayers = [
        {
          frac: 0.48,
          color:
            timeOfDay === "night"
              ? "#100828"
              : timeOfDay === "dusk"
                ? "#2a0d28"
                : "#2a1050",
          peaks: 4,
          px: 0.0,
        },
        {
          frac: 0.54,
          color:
            timeOfDay === "night"
              ? "#180d38"
              : timeOfDay === "dusk"
                ? "#3a1540"
                : "#3a1868",
          peaks: 5,
          px: 0.3,
        },
        {
          frac: 0.6,
          color:
            timeOfDay === "night"
              ? "#220f48"
              : timeOfDay === "dusk"
                ? "#4a1d52"
                : "#4a2080",
          peaks: 6,
          px: 0.6,
        },
      ];
      mtnLayers.forEach(({ frac, color, peaks, px }) => {
        const scrollX = t * px;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let p = 0; p <= peaks * 4; p++) {
          const x = (p / (peaks * 4)) * W;
          const ph =
            Math.sin((p / (peaks * 4)) * Math.PI * peaks + scrollX) * H * 0.07;
          ctx.lineTo(x, H * frac - ph);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      });

      /* ── FOG BAND ── */
      const fogGrad = ctx.createLinearGradient(0, H * 0.58, 0, H * 0.72);
      const fogAlpha = timeOfDay === "night" ? 0.3 : 0.15;
      fogGrad.addColorStop(0, `rgba(30,15,60,0)`);
      fogGrad.addColorStop(0.5, `rgba(30,15,60,${fogAlpha})`);
      fogGrad.addColorStop(1, `rgba(30,15,60,0)`);
      ctx.fillStyle = fogGrad;
      ctx.fillRect(0, H * 0.58, W, H * 0.14);

      /* ── GROUND ── */
      const groundY = H * 0.68;
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, H);
      if (timeOfDay === "night") {
        groundGrad.addColorStop(0, "#0f0828");
        groundGrad.addColorStop(1, "#06041a");
      } else if (timeOfDay === "dusk") {
        groundGrad.addColorStop(0, "#1a0820");
        groundGrad.addColorStop(1, "#0a0412");
      } else {
        groundGrad.addColorStop(0, "#1a0840");
        groundGrad.addColorStop(1, "#0e0630");
      }
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, groundY, W, H - groundY);

      /* ── COBBLESTONE PATH ── */
      const pathW0 = W * 0.18,
        pathW1 = W * 0.08;
      const pathGrad = ctx.createLinearGradient(0, H, 0, groundY);
      pathGrad.addColorStop(0, "rgba(80,60,120,0.55)");
      pathGrad.addColorStop(1, "rgba(80,60,120,0.08)");
      ctx.fillStyle = pathGrad;
      ctx.beginPath();
      ctx.moveTo(W / 2 - pathW0 / 2, H);
      ctx.quadraticCurveTo(W / 2, H * 0.85, W / 2 - pathW1 / 2, groundY);
      ctx.lineTo(W / 2 + pathW1 / 2, groundY);
      ctx.quadraticCurveTo(W / 2, H * 0.85, W / 2 + pathW0 / 2, H);
      ctx.closePath();
      ctx.fill();
      // stones
      for (let s = 0; s < 7; s++) {
        const progress = s / 6;
        const sy2 = H - progress * (H - groundY) * 0.9;
        const sw = pathW0 * (1 - progress * 0.6) * 0.4;
        const sr = 4 + (1 - progress) * 4;
        ctx.fillStyle = `rgba(100,80,160,${0.3 + progress * 0.2})`;
        ctx.strokeStyle = `rgba(60,40,110,0.4)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(W / 2, sy2, sw, sr, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      /* ── BACKGROUND TREES (3 depth layers) ── */
      const drawTree = (tx: number, ty: number, sc: number, layer: number) => {
        const trunkH = 55 * sc,
          trunkW = 9 * sc,
          leafR = 36 * sc;
        const sway = Math.sin(t * 0.6 + tx * 0.01) * 3 * sc;
        const colors = [
          ["#0a0520", "#0d0730", "#10092a"],
          ["#12083a", "#160a48", "#1a0d55"],
          ["#1c0e50", "#231260", "#2a1470"],
        ];
        const [trunk, leaf1, leaf2] = colors[layer];
        // trunk
        ctx.fillStyle = trunk;
        ctx.fillRect(tx - trunkW / 2, ty - trunkH, trunkW, trunkH);
        // canopy
        ctx.fillStyle = leaf2;
        ctx.beginPath();
        ctx.arc(
          tx + sway,
          ty - trunkH - leafR * 0.65,
          leafR * 0.85,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.fillStyle = leaf1;
        ctx.beginPath();
        ctx.arc(
          tx + sway * 0.5 - leafR * 0.5,
          ty - trunkH - leafR * 0.35,
          leafR * 0.65,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          tx + sway * 0.5 + leafR * 0.5,
          ty - trunkH - leafR * 0.35,
          leafR * 0.65,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        // magic glow at night
        if (timeOfDay === "night") {
          const g = ctx.createRadialGradient(
            tx,
            ty - trunkH - leafR * 0.5,
            0,
            tx,
            ty - trunkH - leafR * 0.5,
            leafR * 1.4,
          );
          g.addColorStop(0, "rgba(108,80,255,0.08)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(tx, ty - trunkH - leafR * 0.5, leafR * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      // far
      const farY = H * 0.7;
      [0.03, 0.1, 0.18, 0.28, 0.4, 0.55, 0.67, 0.78, 0.87, 0.95].forEach(
        (xf, i) =>
          drawTree(W * xf, farY + (i % 3) * 8, 0.55 + (i % 4) * 0.06, 0),
      );
      // mid
      const midY = H * 0.77;
      [0.0, 0.12, 0.24, 0.38, 0.52, 0.66, 0.8, 0.93].forEach((xf, i) =>
        drawTree(W * xf, midY + (i % 3) * 12, 0.82 + (i % 3) * 0.1, 1),
      );
      // near
      const nearY = H * 0.86;
      [0.0, 0.15, 0.35, 0.6, 0.82, 1.0].forEach((xf, i) =>
        drawTree(W * xf, nearY + (i % 2) * 8, 1.1 + (i % 2) * 0.15, 2),
      );

      /* ── GLOWING MUSHROOMS ── */
      if (timeOfDay === "night" || timeOfDay === "dusk") {
        const mPos = [0.2, 0.35, 0.62, 0.76];
        mPos.forEach((xf, mi) => {
          const mx = W * xf,
            my2 = H * 0.83 + (mi % 2) * 14;
          const mAlpha = 0.6 + 0.4 * Math.sin(t * 1.5 + mi * 1.2);
          const mColors = [
            "rgba(108,80,255,",
            "rgba(196,120,255,",
            "rgba(80,180,255,",
            "rgba(255,120,200,",
          ];
          const mc = mColors[mi % 4];
          ctx.fillStyle = "rgba(180,160,220,0.55)";
          ctx.fillRect(mx - 3, my2 - 14, 6, 14);
          ctx.fillStyle = mc + mAlpha + ")";
          ctx.beginPath();
          ctx.ellipse(mx, my2 - 14, 13, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          const mg2 = ctx.createRadialGradient(
            mx,
            my2 - 12,
            0,
            mx,
            my2 - 12,
            30,
          );
          mg2.addColorStop(0, mc + mAlpha * 0.35 + ")");
          mg2.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = mg2;
          ctx.beginPath();
          ctx.arc(mx, my2 - 12, 30, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      /* ── FOREGROUND GRASS STRIP ── */
      const fgY = H * 0.9;
      const fgGrad = ctx.createLinearGradient(0, fgY, 0, H);
      fgGrad.addColorStop(0, timeOfDay === "night" ? "#0a0520" : "#120840");
      fgGrad.addColorStop(1, "#040210");
      ctx.fillStyle = fgGrad;
      ctx.fillRect(0, fgY, W, H - fgY);
      // animated grass blades
      for (let b = 0; b < Math.floor(W / 4); b++) {
        const bx = b * 4 + (b % 3);
        const bh = 12 + (b % 7) * 4;
        const sway = Math.sin(t * 1.2 + bx * 0.02) * 4;
        ctx.strokeStyle =
          b % 4 === 0
            ? `rgba(160,100,255,0.5)`
            : b % 4 === 1
              ? `rgba(120,80,200,0.4)`
              : b % 4 === 2
                ? `rgba(80,60,160,0.45)`
                : `rgba(100,70,180,0.35)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, H);
        ctx.quadraticCurveTo(bx + sway, H - bh / 2, bx + sway * 1.5, H - bh);
        ctx.stroke();
      }

      /* ── FIREFLIES / ORBS (night) ── */
      if (timeOfDay === "night") {
        for (let f = 0; f < 22; f++) {
          const fx = W * (0.05 + ((f * 0.043) % 0.9));
          const fy = H * (0.45 + ((f * 0.031) % 0.42));
          const ox = Math.sin(t * 0.7 + f * 2.1) * 18;
          const oy = Math.cos(t * 0.5 + f * 1.7) * 14;
          const alpha = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.3 + f * 1.3));
          let fcolor;
          if (f % 3 === 0) {
            fcolor = "rgba(196,160,255,";
          } else if (f % 3 === 1) {
            fcolor = "rgba(108,158,255,";
          } else {
            fcolor = "rgba(255,200,120,";
          }
          const fg2 = ctx.createRadialGradient(
            fx + ox,
            fy + oy,
            0,
            fx + ox,
            fy + oy,
            10,
          );
          fg2.addColorStop(0, fcolor + "0.9)");
          fg2.addColorStop(1, fcolor + "0)");
          ctx.fillStyle = fg2;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(fx + ox, fy + oy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [timeOfDay]);

  return (
    <div className="sg-game-scene relative overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      {/* Full-bleed layer so spirit spots can use % coordinates on any screen */}
      <div className="absolute inset-0 z-10 pointer-events-none">
        <div className="relative h-full w-full pointer-events-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
