import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminHeader } from "@/components/admin/AdminHeader";
import type { AdminShipmentDTO } from "@/components/admin/types";
import { prisma } from "@/lib/prisma";
import { requireStaffSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Operations Dashboard | Mehwar Al-Imdad",
  description: "Staff operations dashboard for managing shipments and customs milestones.",
};

export default async function AdminDashboardPage() {
  const session = await requireStaffSession();

  const shipments = await prisma.shipment.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      events: {
        orderBy: { timestamp: "desc" },
      },
    },
  });

  const serializedShipments: AdminShipmentDTO[] = shipments.map((shipment) => ({
    id: shipment.id,
    trackingCode: shipment.trackingCode,
    customerName: shipment.customerName,
    customerPhone: shipment.customerPhone,
    origin: shipment.origin,
    destination: shipment.destination,
    cargoSummary: shipment.cargoSummary,
    currentStage: shipment.currentStage,
    estimatedDate: shipment.estimatedDate
      ? shipment.estimatedDate.toISOString()
      : null,
    internalNotes: shipment.internalNotes,
    createdAt: shipment.createdAt.toISOString(),
    updatedAt: shipment.updatedAt.toISOString(),
    events: shipment.events.map((event) => ({
      id: event.id,
      stage: event.stage,
      publicNote: event.publicNote,
      updatedBy: event.updatedBy,
      timestamp: event.timestamp.toISOString(),
    })),
  }));

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminHeader staffName={session.name} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <AdminDashboardClient shipments={serializedShipments} />
      </main>
    </div>
  );
}
