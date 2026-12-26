"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Unexpected PixelMart route error:", error);
  }, [error]);

  const message = error instanceof Error ? error.message : null;

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="brutal-card max-w-xl p-8 text-center">
        <h1 className="text-5xl font-black">Something glitched</h1>
        <p className="mt-3">PixelMart hit an unexpected error.</p>
        {process.env.NODE_ENV === "development" && message ? (
          <pre className="mt-4 overflow-auto rounded-md bg-black/10 p-3 text-left text-xs">
            {message}
          </pre>
        ) : null}
        <button onClick={retry} className="brutal-button mt-6 px-5 py-3">
          Try again
        </button>
      </div>
    </div>
  );
}
