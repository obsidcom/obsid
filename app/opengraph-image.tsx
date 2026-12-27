import { ImageResponse } from "next/og";

export const alt = "OBSID — Intelligence Without Boundaries.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "radial-gradient(circle at 75% 30%, #1a1a1a 0%, #0e0e0e 55%)", color: "#f2f2f2", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 30, letterSpacing: 10, color: "#f5f5f5" }}>OBSID</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 28, lineHeight: 1.05 }}>Intelligence Without Boundaries.</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#a3a3a3" }}>One Network. Infinite Intelligence.</div>
      </div>
    ),
    size,
  );
}
