import { ImageResponse } from "next/og";

export const alt = "Abhishek Rana — Writing";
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
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ width: "14px", height: "14px", borderRadius: "9999px", background: "#244ac0" }} />
          <span style={{ fontSize: "24px", color: "#536176", letterSpacing: "0.06em" }}>
            ABHISHEK RANA
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "74px", fontWeight: 700, lineHeight: 1.05 }}>Writing</div>
          <div style={{ fontSize: "34px", color: "#334155", maxWidth: "980px", lineHeight: 1.35 }}>
            Engineering deep dives on LLM streaming in React, grounded RAG and generative UI in Next.js.
          </div>
        </div>
        <div style={{ display: "flex", fontSize: "24px", color: "#244ac0" }}>abhishekrana.dev/writing</div>
      </div>
    ),
    { ...size }
  );
}
