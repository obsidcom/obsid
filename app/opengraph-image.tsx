import { ImageResponse } from "next/og";

export const alt = "OBSID — Intelligence Without Boundaries.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "radial-gradient(circle at 75% 30%, #0f3324 0%, #0f1211 55%)", color: "#eef1ec", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 30, letterSpacing: 10, color: "#34e3a4" }}>OBSID</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 28, lineHeight: 1.05 }}>Intelligence Without Boundaries.</div>
        <div style={{ fontSize: 32, marginTop: 28, color: "#9aa39e" }}>One Network. Infinite Intelligence.</div>
      </div>
    ),
    size,
  );
}
