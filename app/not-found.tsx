import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
            <FileQuestion className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Error 404
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Page Not Found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            The page you requested could not be found. Return to the tracking
            portal to look up a shipment by its tracking code.
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Tracking Home</span>
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
