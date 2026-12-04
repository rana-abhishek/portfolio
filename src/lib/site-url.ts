/**
 * Resolves the canonical public site URL across local dev, Vercel preview/branch
 * deployments, production deployments, and custom domains.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) {
    const withProtocol = /^https?:\/\//i.test(explicit) ? explicit : `https://${explicit}`;
    return withProtocol.replace(/\/+$/, "");
  }

  const vercelEnv = process.env.VERCEL_ENV?.trim();
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelEnv === "production" && vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }

  const vercelBranch = process.env.VERCEL_BRANCH_URL?.trim();
  if (vercelBranch) {
    return `https://${vercelBranch.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }

  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }

  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`;
  }

  return "https://abhishekrana.dev";
}
