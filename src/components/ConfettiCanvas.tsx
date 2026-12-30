"use client";

import { useEffect, useRef } from "react";

interface ConfettiCanvasProps {
  burstKey: number;
  intensity?: "subtle" | "medium" | "epic";
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: "raute" | "circle" | "petal";
  alpha: number;
  decay: number;
}

const COLORS_EPIC = ["#008CD2", "#004B87", "#FFD65A", "#FFFFFF", "#2E8B57", "#D94B5A"];
const COLORS_MED = ["#008CD2", "#004B87", "#FFD65A", "#FFFFFF", "#2E8B57"];

export default function ConfettiCanvas({
  burstKey,
  intensity = "medium",
}: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey <= 0) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const count = intensity === "epic" ? 88 : intensity === "medium" ? 44 : 20;
    const palette = intensity === "epic" ? COLORS_EPIC : COLORS_MED;
    const originX = width * 0.5;
    const originY = height * 0.34;

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const angle =
        -Math.PI / 2 + (Math.random() - 0.5) * (intensity === "epic" ? 2.5 : 1.9);
      const speed =
        (intensity === "epic" ? 6.5 : 4.5) + Math.random() * (intensity === "epic" ? 9 : 6);
      const shapes: Particle["shape"][] = ["raute", "circle", "petal"];
      return {
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        size: 5 + Math.random() * 6,
        color: palette[i % palette.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        shape: shapes[i % shapes.length],
        alpha: 1,
        decay: 0.011 + Math.random() * 0.009,
      };
    });

    let rafId = 0;

    const frame = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        if (p.alpha <= 0.02) continue;
        alive++;
        // Realistic air drag + gravity + gentle flutter
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.26;
        p.x += p.vx + Math.sin(p.rotation * 2) * 0.35;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "raute") {
          // Bavarian diamond lozenge!
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.72, 0);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === "petal") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive > 0) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [burstKey, intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1500] w-full h-full"
      aria-hidden="true"
    />
  );
}
