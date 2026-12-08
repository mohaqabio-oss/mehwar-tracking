import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
          <span className="font-semibold text-slate-800">Mehwar Al-Imdad</span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            |
          </span>
          <span>Air Freight &amp; Baghdad Airport Customs Clearance</span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="transition-colors hover:text-slate-900"
          >
            Track Shipment
          </Link>
          <Link
            href="/admin"
            className="transition-colors hover:text-slate-900"
          >
            Staff Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
