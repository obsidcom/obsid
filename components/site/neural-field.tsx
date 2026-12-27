"use client";
import { useEffect, useRef } from "react";

interface Node { x: number; y: number; z: number; vx: number; vy: number; r: number; hub: boolean; phase: number }
interface Pulse { a: number; b: number; t: number; speed: number }
interface Dust { x: number; y: number; r: number; v: number; a: number }

/**
 * Layered neural network: nodes sit at different depths (size, brightness, drift and
 * parallax scale with depth), links form only within nearby depth layers, small signal
 * pulses travel along links, and faint dust drifts through the scene.
 * Pauses off-screen / in hidden tabs; draws one still frame for reduced motion.
 */
export function NeuralField({ className, density = 1, pulses: withPulses = true }: { className?: string; density?: number; pulses?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.motion === "reduced";
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let w = 0, h = 0;
    let nodes: Node[] = [];
    let dust: Dust[] = [];
    let pulses: Pulse[] = [];
    let links: [number, number, number][] = [];
    let raf = 0, visible = true, lastPulse = 0, frame = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const seed = () => {
      const small = w < 640;
      const base = Math.min(110, Math.max(26, (w * h) / (small ? 16000 : 12500)));
      const count = Math.round(base * density);
      nodes = Array.from({ length: count }, (_, i) => {
        const z = 0.25 + Math.random() * 0.75;
        const hub = i % 11 === 0;
        return {
          x: Math.random() * w, y: Math.random() * h, z,
          vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
          r: (hub ? 2.4 : 0.9 + Math.random() * 0.9) * (0.55 + z * 0.6),
          hub, phase: Math.random() * Math.PI * 2,
        };
      });
      dust = Array.from({ length: Math.round((small ? 24 : 55) * density) }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: Math.random() * 0.9 + 0.2, v: 0.05 + Math.random() * 0.15, a: 0.08 + Math.random() * 0.22,
      }));
      pulses = [];
      // links hold node indices; rebuild them so none point past the new node list
      computeLinks();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduced) draw(0);
    };

    const px = (n: Node) => n.x + pointer.x * 22 * n.z;
    const py = (n: Node) => n.y + pointer.y * 16 * n.z;

    const computeLinks = () => {
      const max = Math.min(160, Math.max(100, w / 10));
      links = [];
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          if (Math.abs(a.z - b.z) > 0.32) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < max) links.push([i, j, 1 - d / max]);
        }
      }
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      for (const d of dust) {
        ctx.fillStyle = `rgba(255,255,255,${d.a})`;
        ctx.fillRect(d.x, d.y, d.r, d.r);
      }

      ctx.lineCap = "round";
      for (const [i, j, k] of links) {
        const a = nodes[i], b = nodes[j];
        if (!a || !b) continue;
        const z = (a.z + b.z) / 2;
        const hub = a.hub || b.hub;
        ctx.strokeStyle = `rgba(245,245,245,${k * z * (hub ? 0.34 : 0.17)})`;
        ctx.lineWidth = (hub ? 0.9 : 0.55) * (0.6 + z * 0.5);
        ctx.beginPath();
        ctx.moveTo(px(a), py(a));
        ctx.lineTo(px(b), py(b));
        ctx.stroke();
      }

      for (const p of pulses) {
        const a = nodes[p.a], b = nodes[p.b];
        const x = px(a) + (px(b) - px(a)) * p.t;
        const y = py(a) + (py(b) - py(a)) * p.t;
        const fade = Math.sin(Math.PI * p.t);
        const g = ctx.createRadialGradient(x, y, 0, x, y, 7);
        g.addColorStop(0, `rgba(255,255,255,${0.85 * fade})`);
        g.addColorStop(1, "rgba(245,245,245,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const n of nodes) {
        const x = px(n), y = py(n);
        const pulse = n.hub ? 0.65 + 0.35 * Math.sin(t / 1100 + n.phase) : 1;
        if (n.hub) {
          const R = 16 + n.z * 10;
          const g = ctx.createRadialGradient(x, y, 0, x, y, R);
          g.addColorStop(0, `rgba(245,245,245,${0.26 * pulse * n.z})`);
          g.addColorStop(1, "rgba(245,245,245,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, R, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${(0.55 + 0.4 * n.z) * pulse})`;
        } else {
          ctx.fillStyle = `rgba(240,240,240,${0.18 + n.z * 0.42})`;
        }
        ctx.beginPath();
        ctx.arc(x, y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (t: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;
      for (const n of nodes) {
        n.vx += Math.sin(t / 5200 + n.phase) * 0.0018;
        n.vy += Math.cos(t / 6100 + n.phase) * 0.0018;
        n.vx *= 0.988; n.vy *= 0.988;
        n.x += n.vx * n.z; n.y += n.vy * n.z;
        if (n.x < -30) n.x = w + 30; else if (n.x > w + 30) n.x = -30;
        if (n.y < -30) n.y = h + 30; else if (n.y > h + 30) n.y = -30;
      }
      for (const d of dust) { d.y -= d.v; if (d.y < -2) { d.y = h + 2; d.x = Math.random() * w; } }
      // links change slowly — recompute every few frames
      if (frame++ % 3 === 0) computeLinks();

      if (withPulses && t - lastPulse > 520 && links.length) {
        lastPulse = t;
        const hubLinks = links.filter(([i, j]) => nodes[i].hub || nodes[j].hub);
        const pick = (hubLinks.length ? hubLinks : links)[Math.floor(Math.random() * (hubLinks.length || links.length))];
        const forward = nodes[pick[0]].hub;
        pulses.push({ a: forward ? pick[0] : pick[1], b: forward ? pick[1] : pick[0], t: 0, speed: 0.008 + Math.random() * 0.008 });
        if (pulses.length > 14) pulses.shift();
      }
      pulses = pulses.filter((p) => (p.t += p.speed) < 1);
      draw(t);
    };

    const loop = (t: number) => {
      if (visible && !document.hidden) step(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(canvas);

    if (!reduced) {
      raf = requestAnimationFrame(loop);
      if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [density, withPulses]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
