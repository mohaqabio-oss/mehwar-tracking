import { Clock, Plane, ShieldCheck, Warehouse } from "lucide-react";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { TrackingSearchForm } from "@/components/TrackingSearchForm";

const SERVICE_HIGHLIGHTS = [
  {
    title: "Origin Warehouse & Air Freight",
    description:
      "Verified supplier collection, export consolidation at origin hubs, and scheduled air cargo uplift to Baghdad.",
    icon: Warehouse,
  },
  {
    title: "Baghdad Airport Customs Clearance",
    description:
      "Dedicated customs brokerage, declaration filing, and regulatory release at Baghdad International Airport (BGW).",
    icon: ShieldCheck,
  },
  {
    title: "Real-Time Milestone Updates",
    description:
      "Direct visibility across all six transit stages from supplier pickup through final consignee handover.",
    icon: Clock,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* Hero & Search Section */}
        <section className="relative border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/80 to-slate-50">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-2xs">
                <Plane className="h-3.5 w-3.5 text-slate-800" aria-hidden="true" />
                <span>Air Freight &amp; Customs Clearance</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Track Your Shipment
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Monitor your air freight cargo from supplier collection through
                Baghdad International Airport (BGW) customs clearance and final
                delivery.
              </p>
            </div>

            <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900">
                  Enter Shipment Tracking Code
                </h2>
                <span className="text-xs font-medium text-slate-400">
                  Live Status
                </span>
              </div>

              <TrackingSearchForm variant="hero" />
            </div>
          </div>
        </section>

        {/* Service Highlights */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SERVICE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-colors hover:border-slate-300"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-900">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
