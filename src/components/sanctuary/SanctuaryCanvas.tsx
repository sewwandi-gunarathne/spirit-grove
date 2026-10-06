"use client";

import { ReactNode, useEffect, useRef } from "react";

interface SanctuaryCanvasProps {
  children: ReactNode;
  level: number;
}

function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

export default function SanctuaryCanvas({
  children,
  level,
}: SanctuaryCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (ts: number) => {
      const t = ts * 0.001;
      const W = canvas.width;
      const H = canvas.height;
      const rng = seededRng(99);

      ctx.clearRect(0, 0, W, H);

      /* ── SKY ── */
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.6);
      sky.addColorStop(0, "#05020f");
      sky.addColorStop(0.4, "#120840");
      sky.addColorStop(0.7, "#2a1060");
      sky.addColorStop(1, "#3a1870");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      /* ── STARS (twinkle) ── */
      for (let i = 0; i < 120; i++) {
        const sx = rng() * W;
        const sy = rng() * H * 0.5;
        const sr = rng() * 1.4 + 0.3;
        const tw = 0.2 + 0.8 * (0.5 + 0.5 * Math.sin(t * 1.8 + i * 1.9));
        ctx.fillStyle = `rgba(210,195,255,${tw * 0.7})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      /* ── MOON ── */
      const mx = W * 0.84,
        my = H * 0.1;
      const mp = 1 + 0.03 * Math.sin(t * 0.5);
      const mg = ctx.createRadialGradient(mx, my, 22, mx, my, 90);
      mg.addColorStop(0, `rgba(196,181,253,${0.4 * mp})`);
      mg.addColorStop(0.5, `rgba(108,158,255,${0.12 * mp})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8d8f8";
      ctx.beginPath();
      ctx.arc(mx, my, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(110,80,190,0.2)";
      ctx.beginPath();
      ctx.arc(mx + 9, my - 7, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx - 8, my + 10, 5, 0, Math.PI * 2);
      ctx.fill();

      /* ── ROLLING HILLS (3 layers) ── */
      [
        { yf: 0.5, c: "#0c0628" },
        { yf: 0.55, c: "#120830" },
        { yf: 0.6, c: "#180a3a" },
      ].forEach(({ yf, c }, li) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let p = 0; p <= 20; p++) {
          const px = (p / 20) * W;
          const py =
            H * yf - Math.sin((p / 20) * Math.PI * 3.5 + li * 1.1) * H * 0.045;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
      });

      /* ── GROUND ── */
      const groundY = H * 0.64;
      const gg = ctx.createLinearGradient(0, groundY, 0, H);
      gg.addColorStop(0, "#0e0630");
      gg.addColorStop(0.5, "#080420");
      gg.addColorStop(1, "#030212");
      ctx.fillStyle = gg;
      ctx.fillRect(0, groundY, W, H - groundY);

      /* ── STONE PATH ── */
      const pGrad = ctx.createLinearGradient(0, H, 0, groundY);
      pGrad.addColorStop(0, "rgba(80,55,140,0.5)");
      pGrad.addColorStop(1, "rgba(80,55,140,0.06)");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 80, H);
      ctx.bezierCurveTo(
        W / 2 - 40,
        H * 0.85,
        W / 2 - 10,
        H * 0.75,
        W / 2 - 8,
        groundY,
      );
      ctx.lineTo(W / 2 + 8, groundY);
      ctx.bezierCurveTo(
        W / 2 + 10,
        H * 0.75,
        W / 2 + 40,
        H * 0.85,
        W / 2 + 80,
        H,
      );
      ctx.closePath();
      ctx.fill();
      // stone slabs
      for (let s = 0; s < 8; s++) {
        const progress = s / 7;
        const sy2 = H - progress * (H - groundY) * 0.88;
        const sw = (1 - progress) * 34 + 10;
        ctx.fillStyle = `rgba(100,75,170,${0.3 + progress * 0.18})`;
        ctx.strokeStyle = `rgba(60,40,120,0.35)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(W / 2, sy2, sw, 5 + (1 - progress) * 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      /* ── BACKGROUND TREES ── */
      const drawTree = (
        tx: number,
        ty: number,
        sc: number,
        swayOffset: number,
      ) => {
        const sway = Math.sin(t * 0.55 + swayOffset) * 4 * sc;
        const trunkH = 55 * sc,
          trunkW = 9 * sc,
          leafR = 38 * sc;
        ctx.fillStyle = "rgba(8,4,20,0.85)";
        ctx.fillRect(tx - trunkW / 2, ty - trunkH, trunkW, trunkH);
        ["#140840", "#1c0a52", "#160938"].forEach((c, li) => {
          ctx.fillStyle = c;
          const offsets = [
            [0, -0.65, 0.9],
            [-0.5, -0.35, 0.7],
            [0.5, -0.35, 0.7],
          ];
          const [ox, oy, r] = offsets[li];
          ctx.beginPath();
          ctx.arc(
            tx + sway + (ox as number) * leafR,
            ty - trunkH + (oy as number) * leafR,
            (r as number) * leafR,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        });
        // soft glow
        const tg = ctx.createRadialGradient(
          tx,
          ty - trunkH - leafR * 0.55,
          0,
          tx,
          ty - trunkH - leafR * 0.55,
          leafR * 1.5,
        );
        tg.addColorStop(0, "rgba(100,70,220,0.07)");
        tg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty - trunkH - leafR * 0.55, leafR * 1.5, 0, Math.PI * 2);
        ctx.fill();
      };

      // far row
      [0.02, 0.1, 0.19, 0.3, 0.44, 0.58, 0.7, 0.8, 0.89, 0.97].forEach(
        (xf, i) =>
          drawTree(
            W * xf,
            H * 0.69 + (i % 3) * 10,
            0.58 + (i % 4) * 0.06,
            i * 0.9,
          ),
      );
      // mid row
      [0.0, 0.13, 0.26, 0.4, 0.54, 0.68, 0.82, 0.95].forEach((xf, i) =>
        drawTree(
          W * xf,
          H * 0.77 + (i % 3) * 12,
          0.84 + (i % 3) * 0.1,
          i * 1.3,
        ),
      );

      /* ── LEVEL-BASED STRUCTURES ── */
      const baseY = groundY;

      // Level 1: flower border
      const flowerColors = [
        "#A78BFA",
        "#C4B5FD",
        "#8B6BB0",
        "#6C9EFF",
        "#F472B6",
      ];
      for (let f = 0; f < 22; f++) {
        const fx = W * 0.07 + f * ((W * 0.86) / 21);
        const fy = baseY + 26 + (f % 3) * 10;
        const fc = flowerColors[f % flowerColors.length];
        const bob = Math.sin(t * 1.2 + f * 0.55) * 2;
        // stem
        ctx.strokeStyle = "rgba(80,50,130,0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(fx, fy + 5);
        ctx.lineTo(fx, fy + 18);
        ctx.stroke();
        // petals
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * Math.PI * 2 + t * 0.3;
          ctx.fillStyle = fc + "bb";
          ctx.beginPath();
          ctx.ellipse(
            fx + Math.cos(pa) * 6,
            fy + bob + Math.sin(pa) * 6,
            4,
            2.5,
            pa,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        // centre
        ctx.fillStyle = "#FDE68A";
        ctx.beginPath();
        ctx.arc(fx, fy + bob, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // glow
        const fg2 = ctx.createRadialGradient(fx, fy + bob, 0, fx, fy + bob, 18);
        fg2.addColorStop(0, fc + "25");
        fg2.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = fg2;
        ctx.beginPath();
        ctx.arc(fx, fy + bob, 18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Level 2: pond
      if (level >= 2) {
        const px = W * 0.78,
          py = baseY + 58,
          pr = 56;
        const pg = ctx.createRadialGradient(px, py, 5, px, py, pr);
        pg.addColorStop(0, `rgba(80,140,255,${0.5 + 0.1 * Math.sin(t * 0.7)})`);
        pg.addColorStop(0.6, "rgba(60,80,180,0.4)");
        pg.addColorStop(1, "rgba(40,30,120,0.25)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(px, py, pr, pr * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        // shimmer
        ctx.strokeStyle = `rgba(150,200,255,${0.25 + 0.15 * Math.sin(t * 1.5)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(px - 8, py - 5, pr * 0.35, pr * 0.18, -0.2, 0, Math.PI);
        ctx.stroke();
        // lily pads
        [
          "rgba(80,50,140,0.7)",
          "rgba(60,35,120,0.65)",
          "rgba(100,65,160,0.7)",
        ].forEach((c, li) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.ellipse(
            px - 14 + li * 16,
            py + (li % 2) * 5 - 2,
            11,
            7,
            li * 0.5,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.strokeStyle = `rgba(120,90,200,0.4)`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - 14 + li * 16, py + (li % 2) * 5 - 2);
          ctx.lineTo(px - 14 + li * 16 + 11, py + (li % 2) * 5 - 2);
          ctx.stroke();
        });
      }

      // Level 3: pavilion
      if (level >= 3) {
        const pvx = W * 0.17,
          pvy = baseY;
        ctx.fillStyle = "rgba(60,35,100,0.75)";
        ctx.fillRect(pvx - 40, pvy - 58, 80, 58);
        for (let pi = 0; pi < 3; pi++) {
          ctx.fillStyle = "rgba(100,70,160,0.7)";
          ctx.fillRect(pvx - 30 + pi * 30, pvy - 58, 9, 58);
        }
        ctx.fillStyle = `rgba(96,130,255,${0.55 + 0.08 * Math.sin(t * 0.8)})`;
        ctx.beginPath();
        ctx.moveTo(pvx - 48, pvy - 58);
        ctx.lineTo(pvx + 48, pvy - 58);
        ctx.lineTo(pvx, pvy - 98);
        ctx.closePath();
        ctx.fill();
        // lanterns
        const lg = ctx.createRadialGradient(
          pvx,
          pvy - 68,
          2,
          pvx,
          pvy - 68,
          22,
        );
        lg.addColorStop(
          0,
          `rgba(253,230,138,${0.35 + 0.15 * Math.sin(t * 2.5)})`,
        );
        lg.addColorStop(1, "rgba(253,230,138,0)");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(pvx, pvy - 68, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FDE68A";
        ctx.beginPath();
        ctx.arc(pvx, pvy - 68, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Level 4: spirit statues
      if (level >= 4) {
        [W * 0.36, W * 0.5, W * 0.64].forEach((sx, si) => {
          const sy2 = baseY + 16;
          const sc2 = [
            SPIRIT_COLORS_CONST[0],
            SPIRIT_COLORS_CONST[1],
            SPIRIT_COLORS_CONST[2],
          ][si];
          ctx.fillStyle = "rgba(70,45,120,0.85)";
          ctx.fillRect(sx - 8, sy2 - 44, 16, 44);
          ctx.fillStyle = "rgba(110,75,170,0.9)";
          ctx.beginPath();
          ctx.arc(sx, sy2 - 52, 16, 0, Math.PI * 2);
          ctx.fill();
          const sg2 = ctx.createRadialGradient(
            sx,
            sy2 - 44,
            0,
            sx,
            sy2 - 44,
            35,
          );
          sg2.addColorStop(0, sc2 + "30");
          sg2.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sg2;
          ctx.beginPath();
          ctx.arc(sx, sy2 - 44, 35, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Level 5: spirit portal
      if (level >= 5) {
        const portX = W / 2,
          portY = baseY - 12;
        const portPulse = 1 + 0.08 * Math.sin(t * 1.2);
        const portG = ctx.createRadialGradient(
          portX,
          portY,
          8,
          portX,
          portY,
          65 * portPulse,
        );
        portG.addColorStop(0, "rgba(108,158,255,0.6)");
        portG.addColorStop(0.5, "rgba(139,107,176,0.25)");
        portG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = portG;
        ctx.beginPath();
        ctx.ellipse(
          portX,
          portY,
          65 * portPulse,
          88 * portPulse,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.strokeStyle = `rgba(108,158,255,${0.7 + 0.3 * Math.sin(t * 1.8)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(portX, portY, 45, 65, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* ── FOREGROUND GRASS ── */
      const fgY = H * 0.9;
      const fgGrad = ctx.createLinearGradient(0, fgY, 0, H);
      fgGrad.addColorStop(0, "#08031e");
      fgGrad.addColorStop(1, "#02010a");
      ctx.fillStyle = fgGrad;
      ctx.fillRect(0, fgY, W, H - fgY);
      for (let b = 0; b < Math.floor(W / 4); b++) {
        const bx = b * 4 + (b % 3);
        const bh = 10 + (b % 7) * 4;
        const sway = Math.sin(t * 1.1 + bx * 0.02) * 4;
        ctx.strokeStyle =
          b % 3 === 0
            ? "rgba(140,90,240,0.45)"
            : b % 3 === 1
              ? "rgba(110,70,200,0.4)"
              : "rgba(80,50,170,0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, H);
        ctx.quadraticCurveTo(bx + sway, H - bh / 2, bx + sway * 1.5, H - bh);
        ctx.stroke();
      }

      /* ── FLOATING SPIRIT ORBS ── */
      for (let o = 0; o < 6; o++) {
        const ox2 = W * (0.1 + o * 0.16);
        const oy2 = H * (0.72 + 0.04 * Math.sin(t * 0.8 + o * 1.1));
        const oa = 0.15 + 0.12 * Math.sin(t * 1.3 + o * 0.9);
        const oc =
          o % 3 === 0
            ? "rgba(108,158,255,"
            : o % 3 === 1
              ? "rgba(196,181,253,"
              : "rgba(167,139,250,";
        const og2 = ctx.createRadialGradient(ox2, oy2, 0, ox2, oy2, 22);
        og2.addColorStop(0, oc + "0.5)");
        og2.addColorStop(1, oc + "0)");
        ctx.globalAlpha = oa;
        ctx.fillStyle = og2;
        ctx.beginPath();
        ctx.arc(ox2, oy2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [level]);

  return (
    <div className="sg-game-scene relative overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const SPIRIT_COLORS_CONST = [
  "rgba(56,189,248,",
  "rgba(74,222,128,",
  "rgba(251,191,36,",
];
