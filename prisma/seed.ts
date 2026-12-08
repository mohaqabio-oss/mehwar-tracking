import { PrismaClient, ShipmentStage } from "@prisma/client";

const prisma = new PrismaClient();

interface SeedEventInput {
  stage: ShipmentStage;
  publicNote: string;
  updatedBy: string;
  timestamp: Date;
}

interface SeedShipmentInput {
  trackingCode: string;
  customerName: string;
  customerPhone: string | null;
  origin: string;
  destination: string;
  cargoSummary: string;
  currentStage: ShipmentStage;
  estimatedDate: Date | null;
  internalNotes: string | null;
  events: SeedEventInput[];
}

const SEED_SHIPMENTS: SeedShipmentInput[] = [
  {
    trackingCode: "SHP-A7K4M9",
    customerName: "Al-Rafidain Medical Supplies Co.",
    customerPhone: "+964 770 123 4567",
    origin: "Guangzhou, China (CAN)",
    destination: "Baghdad, Iraq",
    cargoSummary: "Diagnostic laboratory equipment - 4 cartons, 185 kg",
    currentStage: ShipmentStage.IN_AIR_FREIGHT,
    estimatedDate: new Date("2026-12-12T14:00:00.000Z"),
    internalNotes:
      "AWB #176-48291044. Temperature-sensitive sensors included; prioritize customs pre-alert upon arrival at BGW.",
    events: [
      {
        stage: ShipmentStage.COLLECTION_FROM_SUPPLIER,
        publicNote:
          "Cargo collected from supplier warehouse in Guangzhou with sealed packing list verified.",
        updatedBy: "Origin Operations",
        timestamp: new Date("2026-12-04T08:30:00.000Z"),
      },
      {
        stage: ShipmentStage.AT_WAREHOUSE_POL,
        publicNote:
          "Checked, weighed (185 kg), labeled, and consolidated for air freight export at POL warehouse.",
        updatedBy: "Warehouse POL Team",
        timestamp: new Date("2026-12-05T13:15:00.000Z"),
      },
      {
        stage: ShipmentStage.IN_AIR_FREIGHT,
        publicNote:
          "Departed origin airport on scheduled cargo flight en route to Baghdad International Airport (BGW).",
        updatedBy: "Air Freight Desk",
        timestamp: new Date("2026-12-07T22:45:00.000Z"),
      },
    ],
  },
  {
    trackingCode: "SHP-C3R8V2",
    customerName: "Dijlah Industrial Trading LLC",
    customerPhone: "+964 780 987 6543",
    origin: "Istanbul, Turkey (IST)",
    destination: "Baghdad, Iraq",
    cargoSummary: "CNC replacement spindles and electrical control modules - 2 pallets, 420 kg",
    currentStage: ShipmentStage.CUSTOMS_CLEARANCE,
    estimatedDate: new Date("2026-12-09T16:00:00.000Z"),
    internalNotes:
      "Commercial invoice and Certificate of Origin submitted to Baghdad Airport Customs. Duty assessment invoice awaiting final cashier stamp.",
    events: [
      {
        stage: ShipmentStage.COLLECTION_FROM_SUPPLIER,
        publicNote:
          "Picked up 2 palletized crates from industrial supplier in Istanbul.",
        updatedBy: "Origin Operations",
        timestamp: new Date("2026-12-01T09:00:00.000Z"),
      },
      {
        stage: ShipmentStage.AT_WAREHOUSE_POL,
        publicNote:
          "Pallets shrink-wrapped, customs export docs verified, and staged for uplift at POL hub.",
        updatedBy: "Warehouse POL Team",
        timestamp: new Date("2026-12-02T15:20:00.000Z"),
      },
      {
        stage: ShipmentStage.IN_AIR_FREIGHT,
        publicNote:
          "Uplifted on direct air cargo service from IST to BGW.",
        updatedBy: "Air Freight Desk",
        timestamp: new Date("2026-12-04T04:10:00.000Z"),
      },
      {
        stage: ShipmentStage.ARRIVED_BGW_AIRPORT,
        publicNote:
          "Cargo arrived at Baghdad International Airport (BGW) and transferred to bonded air cargo terminal.",
        updatedBy: "BGW Station Coordinator",
        timestamp: new Date("2026-12-04T09:40:00.000Z"),
      },
      {
        stage: ShipmentStage.CUSTOMS_CLEARANCE,
        publicNote:
          "Customs declaration filed; physical inspection completed and awaiting final release authorization.",
        updatedBy: "Customs Clearance Officer",
        timestamp: new Date("2026-12-06T11:05:00.000Z"),
      },
    ],
  },
  {
    trackingCode: "SHP-D9W5X6",
    customerName: "Baghdad Solar Energy Systems",
    customerPhone: "+964 771 555 0198",
    origin: "Dubai, UAE (DXB)",
    destination: "Baghdad, Iraq",
    cargoSummary: "Hybrid solar inverter units and mounting accessories - 6 boxes, 310 kg",
    currentStage: ShipmentStage.DELIVERED_TO_CUSTOMER,
    estimatedDate: new Date("2026-12-03T12:00:00.000Z"),
    internalNotes:
      "POD signed by Eng. Tariq Mansour at Karrada warehouse. All customs duties settled under receipt #BGW-88421.",
    events: [
      {
        stage: ShipmentStage.COLLECTION_FROM_SUPPLIER,
        publicNote:
          "Collected 6 boxed inverter units from supplier depot in Jebel Ali.",
        updatedBy: "Origin Operations",
        timestamp: new Date("2026-11-26T07:45:00.000Z"),
      },
      {
        stage: ShipmentStage.AT_WAREHOUSE_POL,
        publicNote:
          "Received at POL facility, security screened, and prepared with air waybill documentation.",
        updatedBy: "Warehouse POL Team",
        timestamp: new Date("2026-11-27T14:00:00.000Z"),
      },
      {
        stage: ShipmentStage.IN_AIR_FREIGHT,
        publicNote:
          "Departed Dubai (DXB) on scheduled freighter bound for Baghdad.",
        updatedBy: "Air Freight Desk",
        timestamp: new Date("2026-11-29T02:30:00.000Z"),
      },
      {
        stage: ShipmentStage.ARRIVED_BGW_AIRPORT,
        publicNote:
          "Landed at Baghdad International Airport (BGW) and checked into import cargo warehouse.",
        updatedBy: "BGW Station Coordinator",
        timestamp: new Date("2026-11-29T06:50:00.000Z"),
      },
      {
        stage: ShipmentStage.CUSTOMS_CLEARANCE,
        publicNote:
          "Cleared all customs inspection checks and released for local dispatch.",
        updatedBy: "Customs Clearance Officer",
        timestamp: new Date("2026-12-01T12:30:00.000Z"),
      },
      {
        stage: ShipmentStage.DELIVERED_TO_CUSTOMER,
        publicNote:
          "Delivered to consignee facility in Baghdad and signed off in full condition.",
        updatedBy: "Local Dispatch Team",
        timestamp: new Date("2026-12-02T10:15:00.000Z"),
      },
    ],
  },
];

async function main() {
  const seededCodes = SEED_SHIPMENTS.map((shipment) => shipment.trackingCode);

  await prisma.$transaction(async (tx) => {
    await tx.shipment.deleteMany({
      where: {
        trackingCode: {
          in: seededCodes,
        },
      },
    });

    for (const shipment of SEED_SHIPMENTS) {
      await tx.shipment.create({
        data: {
          trackingCode: shipment.trackingCode,
          customerName: shipment.customerName,
          customerPhone: shipment.customerPhone,
          origin: shipment.origin,
          destination: shipment.destination,
          cargoSummary: shipment.cargoSummary,
          currentStage: shipment.currentStage,
          estimatedDate: shipment.estimatedDate,
          internalNotes: shipment.internalNotes,
          events: {
            create: shipment.events.map((event) => ({
              stage: event.stage,
              publicNote: event.publicNote,
              updatedBy: event.updatedBy,
              timestamp: event.timestamp,
            })),
          },
        },
      });
    }
  });

  console.log(`Seeded ${SEED_SHIPMENTS.length} sample shipments successfully.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
