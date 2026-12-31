"use client";
/**
 * Smooths streamed text on screen. Models often send text in large bursts; the typewriter
 * reveals what has already arrived at a steady pace that speeds up when it falls behind,
 * so replies read as if they are being written. It never shows text that hasn't arrived.
 */
export function createTypewriter(onFrame: (text: string) => void) {
  let target = "", shown = 0, raf = 0;
  const frame = (cb: () => void) => (typeof requestAnimationFrame === "function" ? requestAnimationFrame(cb) : (setTimeout(cb, 16) as unknown as number));
  const tick = () => {
    raf = 0;
    if (shown < target.length) {
      // ~12 characters per frame (about 700 per second), faster only when far behind
      const backlog = target.length - shown;
      shown = Math.min(target.length, shown + (backlog > 2400 ? Math.ceil(backlog / 40) : Math.min(12, Math.max(2, Math.ceil(backlog / 7)))));
      onFrame(target.slice(0, shown));
    }
    if (shown < target.length) raf = frame(tick);
  };
  return {
    /** latest full text received so far */
    push(text: string) { target = text; if (!raf) raf = frame(tick); },
    /** wait (up to maxMs) for the reveal to catch up with everything received */
    async finish(maxMs = 6000) {
      const t0 = Date.now();
      while (shown < target.length && Date.now() - t0 < maxMs) await new Promise((r) => setTimeout(r, 16));
    },
    stop() { if (raf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(raf); raf = 0; },
    get text() { return target; },
  };
}
