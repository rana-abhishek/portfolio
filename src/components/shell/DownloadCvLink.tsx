"use client";

import { trackEvent } from "@/lib/analytics";

export function DownloadCvLink({ className }: { className?: string }) {
  return (
    <a
      href="/resume.pdf"
      download="Abhishek-Rana-Resume.pdf"
      onClick={() => trackEvent("resume_downloaded", { source: "hero" })}
      className={className}
    >
      Download CV
    </a>
  );
}
