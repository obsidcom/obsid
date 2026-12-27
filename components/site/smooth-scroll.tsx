"use client";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Inertial smooth scrolling for the public site (wheel and trackpad; touch keeps native
 * scrolling). Disabled for prefers-reduced-motion and the in-app reduced motion setting.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (document.documentElement.dataset.motion === "reduced") return;
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      anchors: true, // honours the scroll-padding-top set in globals.css
      autoRaf: true,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
      // let inner scroll areas (menus, dialogs) scroll on their own
      prevent: (node) => node.closest?.("[data-lenis-prevent],[role=dialog]") != null,
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
