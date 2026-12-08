import { FileCheck2, Package, PackageCheck, Plane } from "lucide-react";
import type { AdminShipmentDTO } from "@/components/admin/types";

interface KpiCardsProps {
  shipments: AdminShipmentDTO[];
}

export function KpiCards({ shipments }: KpiCardsProps) {
  const totalActive = shipments.filter(
    (s) => s.currentStage !== "DELIVERED_TO_CUSTOMER"
  ).length;
  const inAirFreight = shipments.filter(
    (s) => s.currentStage === "IN_AIR_FREIGHT"
  ).length;
  const inCustoms = shipments.filter(
    (s) => s.currentStage === "CUSTOMS_CLEARANCE"
  ).length;
  const delivered = shipments.filter(
    (s) => s.currentStage === "DELIVERED_TO_CUSTOMER"
  ).length;

  const cards = [
    {
      label: "Total Active",
      value: totalActive,
      subtitle: "Shipments in progress",
      icon: Package,
      accent: "text-slate-900 bg-slate-100 border-slate-200",
    },
    {
      label: "In Air Freight",
      value: inAirFreight,
      subtitle: "Currently in air transit",
      icon: Plane,
      accent: "text-blue-700 bg-blue-50 border-blue-200",
    },
    {
      label: "In Customs Clearance",
      value: inCustoms,
      subtitle: "At Baghdad Airport (BGW)",
      icon: FileCheck2,
      accent: "text-amber-700 bg-amber-50 border-amber-200",
    },
    {
      label: "Delivered",
      value: delivered,
      subtitle: "Completed handovers",
      icon: PackageCheck,
      accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
    },
  ];

  return (
    <section aria-label="Operations summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{card.subtitle}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}
