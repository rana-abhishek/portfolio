"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

/** External link that opens safely and reports a click (no personal data). */
export function TrackedExternalLink({
  href,
  event,
  slug,
  className,
  children,
}: {
  href: string;
  event: string;
  slug: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent(event, { slug })}
      className={className}
    >
      {children}
    </a>
  );
}
