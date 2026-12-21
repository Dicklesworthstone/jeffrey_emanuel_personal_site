"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Libre_Franklin, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--font-franklin" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif", axes: ["opsz"] });

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to console (or reporting service)
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en" className={`${franklin.variable} ${sourceSerif.variable} h-full bg-slate-950 text-slate-100`}>
      <body className="flex h-full flex-col items-center justify-center font-sans antialiased">
        <div className="mx-auto w-full max-w-md px-4">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-slate-100">
            Something went wrong
          </h1>

          <p className="mt-4 text-lg text-slate-400">
            The page failed to render. Trying again usually fixes it; if it
            doesn&apos;t, the home page always works.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => reset()} className="btn-primary">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <Link href="/" className="btn-secondary">
              Back to home
            </Link>
          </div>

          {process.env.NODE_ENV === "development" && (
            <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <p className="mb-2 text-sm font-semibold text-red-400">Error details</p>
              <pre className="overflow-auto font-mono text-xs text-slate-400">
                {error.message}
                {error.digest && `\nDigest: ${error.digest}`}
              </pre>
            </div>
          )}
        </div>
      </body>
    </html>
  );
}
