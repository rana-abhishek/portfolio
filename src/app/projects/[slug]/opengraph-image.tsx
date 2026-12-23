import { ImageResponse } from "next/og";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export const alt = "Abhishek Rana — project case study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return PORTFOLIO_DATA.projects.map((p) => ({ slug: p.id }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PORTFOLIO_DATA.projects.find((p) => p.id === slug);
  const title = project?.title ?? "Case Study";
  const tagline = project?.tagline ?? "";
  const category = project?.category ?? "Case Study";
  const stack = project?.stack.slice(0, 5) ?? [];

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
            style={{ width: "14px", height: "14px", borderRadius: "9999px", background: "#244ac0" }}
          />
          <span style={{ fontSize: "24px", color: "#536176", letterSpacing: "0.06em" }}>
            {`CASE STUDY • ${category.toUpperCase()}`}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: "28px", color: "#334155", lineHeight: 1.35, maxWidth: "1020px" }}>
            {tagline}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "12px" }}>
            {stack.map((s) => (
              <div
                key={s}
                style={{
                  padding: "8px 18px",
                  borderRadius: "9999px",
                  border: "1px solid rgba(36, 74, 192, 0.35)",
                  background: "rgba(36, 74, 192, 0.08)",
                  color: "#244ac0",
                  fontSize: "20px",
                }}
              >
                {s}
              </div>
            ))}
          </div>
          <span style={{ fontSize: "24px", color: "#536176" }}>Abhishek Rana</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
