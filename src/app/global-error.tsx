"use client";

import NextError from "next/error";
import { useEffect } from "react";
import { captureException, initPostHog } from "@/lib/analytics";

export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    void initPostHog()
      .then(() => {
        captureException(error);
      })
      .catch(() => {});
  }, [error]);

  return (
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
