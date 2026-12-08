import Link from "next/link";
import { ArrowLeft, Compass, Lock } from "lucide-react";
import { TrackingSearchForm } from "@/components/TrackingSearchForm";

interface PublicHeaderProps {
  showCompactSearch?: boolean;
  currentCode?: string;
}

export function PublicHeader({
  showCompactSearch = false,
  currentCode = "",
}: PublicHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 py-3.5 md:h-16 md:flex-row md:items-center md:justify-between md:py-0">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="group flex items-center gap-3 focus:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs transition-colors group-hover:bg-slate-800">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-semibold tracking-tight text-slate-900 sm:text-base">
                  Mehwar Al-Imdad
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Logistics &amp; Customs Clearance
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-3 md:hidden">
              {showCompactSearch && (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Home</span>
                </Link>
              )}
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Staff Portal</span>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {showCompactSearch && (
              <div className="w-full md:w-auto">
                <TrackingSearchForm
                  variant="compact"
                  initialValue={currentCode}
                  placeholder="Track another code"
                />
              </div>
            )}

            {showCompactSearch && (
              <Link
                href="/"
                className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Home</span>
              </Link>
            )}

            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
