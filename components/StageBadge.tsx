import type { ShipmentStage } from "@prisma/client";
import {
  FileCheck2,
  PackageCheck,
  Plane,
  PlaneLanding,
  Truck,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { getStageDefinition } from "@/lib/stages";

export const STAGE_ICONS: Record<ShipmentStage, LucideIcon> = {
  COLLECTION_FROM_SUPPLIER: Truck,
  AT_WAREHOUSE_POL: Warehouse,
  IN_AIR_FREIGHT: Plane,
  ARRIVED_BGW_AIRPORT: PlaneLanding,
  CUSTOMS_CLEARANCE: FileCheck2,
  DELIVERED_TO_CUSTOMER: PackageCheck,
};

const STAGE_BADGE_STYLES: Record<ShipmentStage, string> = {
  COLLECTION_FROM_SUPPLIER:
    "border-slate-200 bg-slate-100 text-slate-800",
  AT_WAREHOUSE_POL:
    "border-sky-200 bg-sky-50 text-sky-800",
  IN_AIR_FREIGHT:
    "border-blue-200 bg-blue-50 text-blue-800",
  ARRIVED_BGW_AIRPORT:
    "border-indigo-200 bg-indigo-50 text-indigo-800",
  CUSTOMS_CLEARANCE:
    "border-amber-200 bg-amber-50 text-amber-800",
  DELIVERED_TO_CUSTOMER:
    "border-emerald-200 bg-emerald-50 text-emerald-800",
};

interface StageBadgeProps {
  stage: ShipmentStage;
}

export function StageBadge({ stage }: StageBadgeProps) {
  const definition = getStageDefinition(stage);
  const Icon = STAGE_ICONS[stage];
  const styleClass = STAGE_BADGE_STYLES[stage];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${styleClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{definition.label}</span>
    </span>
  );
}
