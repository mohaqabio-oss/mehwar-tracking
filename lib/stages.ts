import type { ShipmentStage } from "@prisma/client";

export interface StageDefinition {
  key: ShipmentStage;
  stepNumber: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  defaultSubtitle: string;
}

export const SHIPMENT_STAGES: readonly StageDefinition[] = [
  {
    key: "COLLECTION_FROM_SUPPLIER",
    stepNumber: 1,
    label: "Collection from Supplier",
    defaultSubtitle: "Cargo picked up from supplier facility.",
  },
  {
    key: "AT_WAREHOUSE_POL",
    stepNumber: 2,
    label: "At Our Warehouse (POL)",
    defaultSubtitle: "Received, inspected, and packed at origin warehouse.",
  },
  {
    key: "IN_AIR_FREIGHT",
    stepNumber: 3,
    label: "In Air Freight",
    defaultSubtitle: "Shipment departed and currently in air transit.",
  },
  {
    key: "ARRIVED_BGW_AIRPORT",
    stepNumber: 4,
    label: "Arrived at Baghdad Airport (BGW)",
    defaultSubtitle: "Cargo landed at Baghdad International Airport.",
  },
  {
    key: "CUSTOMS_CLEARANCE",
    stepNumber: 5,
    label: "Customs Clearance & Release",
    defaultSubtitle: "Undergoing customs inspection and clearance procedures.",
  },
  {
    key: "DELIVERED_TO_CUSTOMER",
    stepNumber: 6,
    label: "Delivered to Customer",
    defaultSubtitle: "Shipment released and handed over to the consignee.",
  },
] as const;

export const STAGE_MAP: Record<ShipmentStage, StageDefinition> = {
  COLLECTION_FROM_SUPPLIER: SHIPMENT_STAGES[0],
  AT_WAREHOUSE_POL: SHIPMENT_STAGES[1],
  IN_AIR_FREIGHT: SHIPMENT_STAGES[2],
  ARRIVED_BGW_AIRPORT: SHIPMENT_STAGES[3],
  CUSTOMS_CLEARANCE: SHIPMENT_STAGES[4],
  DELIVERED_TO_CUSTOMER: SHIPMENT_STAGES[5],
};

export function getStageDefinition(stage: ShipmentStage): StageDefinition {
  return STAGE_MAP[stage];
}

export function getStageIndex(stage: ShipmentStage): number {
  return STAGE_MAP[stage].stepNumber - 1;
}

export function isValidShipmentStage(value: string): value is ShipmentStage {
  return Object.prototype.hasOwnProperty.call(STAGE_MAP, value);
}
