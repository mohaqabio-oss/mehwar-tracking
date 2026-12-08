import type { ShipmentStage } from "@prisma/client";

export interface AdminShipmentEventDTO {
  id: string;
  stage: ShipmentStage;
  publicNote: string | null;
  updatedBy: string;
  timestamp: string;
}

export interface AdminShipmentDTO {
  id: string;
  trackingCode: string;
  customerName: string;
  customerPhone: string | null;
  origin: string;
  destination: string;
  cargoSummary: string | null;
  currentStage: ShipmentStage;
  estimatedDate: string | null;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
  events: AdminShipmentEventDTO[];
}
