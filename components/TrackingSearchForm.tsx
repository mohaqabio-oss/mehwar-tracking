"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Search } from "lucide-react";
import { normalizeTrackingCode } from "@/lib/tracking";

interface TrackingSearchFormProps {
  variant?: "hero" | "compact" | "inline";
  initialValue?: string;
  placeholder?: string;
}

export function TrackingSearchForm({
  variant = "hero",
  initialValue = "",
  placeholder = "Enter tracking code (e.g. SHP-A7K4M9)",
}: TrackingSearchFormProps) {
  const router = useRouter();
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTrackingCode(value);

    if (!normalized) {
      setError("Please enter a tracking code.");
      return;
    }

    setError(null);
    router.push(`/track/${encodeURIComponent(normalized)}`);
  }

  function handleChange(nextValue: string) {
    setValue(nextValue);
    if (error) {
      setError(null);
    }
  }

  if (variant === "compact") {
    return (
      <form onSubmit={handleSubmit} noValidate className="w-full sm:w-auto">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              name="trackingCode"
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={placeholder}
              aria-label="Track another shipment"
              aria-invalid={error ? "true" : "false"}
              className={`w-full rounded-lg border bg-slate-50 py-2 pl-9 pr-3 font-mono text-xs uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
                error
                  ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-slate-900 focus:ring-slate-900/10"
              }`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            Track
          </button>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </form>
    );
  }

  if (variant === "inline") {
    return (
      <form onSubmit={handleSubmit} noValidate className="w-full">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              name="trackingCode"
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={placeholder}
              aria-label="Tracking code"
              aria-invalid={error ? "true" : "false"}
              className={`w-full rounded-xl border bg-white py-2.5 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                error
                  ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                  : "border-slate-200 focus:border-slate-900 focus:ring-slate-900/10"
              }`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            <span>Search Shipment</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {error && (
          <p
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            name="trackingCode"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Shipment tracking code"
            aria-invalid={error ? "true" : "false"}
            className={`w-full rounded-xl border bg-slate-50/70 py-3.5 pl-11 pr-4 font-mono text-sm sm:text-base uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
              error
                ? "border-rose-300 focus:border-rose-500 focus:ring-rose-500/20"
                : "border-slate-200 focus:border-slate-900 focus:ring-slate-900/10"
            }`}
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          <span>Track Shipment</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        {error ? (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : (
          <p className="text-xs text-slate-500">
            Example: <span className="font-mono font-medium text-slate-700">SHP-A7K4M9</span>
          </p>
        )}
        <p className="text-xs text-slate-400">
          Case-insensitive &middot; Format SHP-XXXXXX
        </p>
      </div>
    </form>
  );
}
