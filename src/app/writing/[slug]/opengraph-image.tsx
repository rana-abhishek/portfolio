import { ImageResponse } from "next/og";
import { ARTICLES, getArticle } from "@/data/writing";

export const alt = "Abhishek Rana — Writing";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  const title = article?.title ?? "Writing";
  const tags = article?.tags ?? [];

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
            WRITING • ABHISHEK RANA
          </span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 80 ? "52px" : "62px",
            fontWeight: 700,
            lineHeight: 1.1,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", gap: "16px" }}>
          {tags.map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "9999px",
                border: "1px solid rgba(36, 74, 192, 0.35)",
                background: "rgba(36, 74, 192, 0.08)",
                color: "#244ac0",
                fontSize: "22px",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
