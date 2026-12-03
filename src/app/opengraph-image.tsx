import { ImageResponse } from "next/og";

export const alt = "Abhishek Rana — Senior AI Frontend Engineer (SDE III)";
export const size = {
  width: 1200,
  height: 630,
};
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
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              background: "#244ac0",
            }}
          />
          <span style={{ fontSize: "24px", color: "#536176", letterSpacing: "0.06em" }}>
            SDE III @ TATA 1MG • EX-NAYAN AI • 7+ YEARS EXPERIENCE
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "74px", fontWeight: 700, lineHeight: 1.05 }}>
            Abhishek Rana
          </div>
          <div style={{ fontSize: "34px", color: "#334155", maxWidth: "980px", lineHeight: 1.35 }}>
            Senior AI Frontend Engineer shipping React, real-time SSE + Redis
            systems, AI dashboards, and high-SEO web products.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          {["React & Next.js", "SSE + Redis", "AI Dashboards", "Technical SEO", "AWS / GCP CI/CD"].map(
            (badge) => (
              <div
                key={badge}
                style={{
                  padding: "10px 20px",
                  borderRadius: "9999px",
                  border: "1px solid rgba(36, 74, 192, 0.35)",
                  background: "rgba(36, 74, 192, 0.08)",
                  color: "#244ac0",
                  fontSize: "22px",
                }}
              >
                {badge}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
