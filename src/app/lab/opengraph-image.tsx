import { ImageResponse } from "next/og";

export const alt = "AI Frontend UX Lab — Abhishek Rana";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #f5f2ed 0%, #e9edf6 100%)",
          color: "#1d293b",
          fontFamily: "sans-serif",
        }}
      >
        <span style={{ fontSize: "24px", color: "#536176", letterSpacing: "0.06em" }}>
          INTERACTIVE ENGINEERING BENCHMARK
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "74px", fontWeight: 700, lineHeight: 1.05 }}>
            AI Frontend UX Lab
          </div>
          <div style={{ fontSize: "34px", color: "#334155", maxWidth: "980px", lineHeight: 1.35 }}>
            Naive vs. RAF-batched streaming, Zod-validated generative UI, and RAG
            citation tracing.
          </div>
        </div>
        <span style={{ fontSize: "28px", color: "#244ac0" }}>Abhishek Rana</span>
      </div>
    ),
    { ...size }
  );
}
