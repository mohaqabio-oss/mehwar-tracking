"use server";

import { Prisma, ShipmentStage } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticateStaff,
  createSessionToken,
  isStaffAuthConfigured,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  getServerSession,
  setSessionCookie,
} from "@/lib/session";
import { isValidShipmentStage } from "@/lib/stages";
import { generateTrackingCode } from "@/lib/tracking";

export interface LoginActionState {
  error: string | null;
}

export type CreateShipmentResult =
  | {
      ok: true;
      trackingCode: string;
      customerName: string;
      customerPhone: string | null;
      stage: ShipmentStage;
      publicNote: string | null;
    }
  | { ok: false; error: string };

export type UpdateShipmentResult =
  | {
      ok: true;
      trackingCode: string;
      customerName: string;
      customerPhone: string | null;
      stage: ShipmentStage;
      publicNote: string | null;
    }
  | { ok: false; error: string };

function getOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function parseOptionalDate(
  value: FormDataEntryValue | null
): { ok: true; date: Date | null } | { ok: false; error: string } {
  const raw = getOptionalString(value);
  if (!raw) {
    return { ok: true, date: null };
  }

  const match = /^\d{4}-\d{2}-\d{2}$/.test(raw);
  if (!match) {
    return { ok: false, error: "Estimated delivery date must be a valid date." };
  }

  const parsed = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, error: "Estimated delivery date is invalid." };
  }

  return { ok: true, date: parsed };
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const email = getOptionalString(formData.get("email"));
  const passwordValue = formData.get("password");
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!email || !password) {
    return { error: "Please enter both your email address and password." };
  }

  if (!isStaffAuthConfigured()) {
    return {
      error:
        "Staff authentication is not configured. Check AUTH_SECRET and STAFF_1_* in .env.",
    };
  }

  const staff = await authenticateStaff(email, password);
  if (!staff) {
    return { error: "Invalid email or password." };
  }

  const token = await createSessionToken(staff);
  await setSessionCookie(token);

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function createShipmentAction(
  formData: FormData
): Promise<CreateShipmentResult> {
  const session = await getServerSession();
  if (!session) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const customerName = getOptionalString(formData.get("customerName"));
  if (!customerName) {
    return { ok: false, error: "Customer name is required." };
  }

  const customerPhone = getOptionalString(formData.get("customerPhone"));
  const origin = getOptionalString(formData.get("origin")) ?? "China (POL)";
  const destination =
    getOptionalString(formData.get("destination")) ?? "Baghdad, Iraq";
  const cargoSummary = getOptionalString(formData.get("cargoSummary"));
  const initialPublicNote = getOptionalString(formData.get("initialPublicNote"));
  const internalNotes = getOptionalString(formData.get("internalNotes"));

  const dateResult = parseOptionalDate(formData.get("estimatedDate"));
  if (!dateResult.ok) {
    return { ok: false, error: dateResult.error };
  }

  const maxAttempts = 10;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const trackingCode = generateTrackingCode();
    try {
      const created = await prisma.shipment.create({
        data: {
          trackingCode,
          customerName,
          customerPhone,
          origin,
          destination,
          cargoSummary,
          currentStage: ShipmentStage.COLLECTION_FROM_SUPPLIER,
          estimatedDate: dateResult.date,
          internalNotes,
          events: {
            create: {
              stage: ShipmentStage.COLLECTION_FROM_SUPPLIER,
              publicNote: initialPublicNote,
              updatedBy: session.name,
            },
          },
        },
        select: {
          trackingCode: true,
          customerName: true,
          customerPhone: true,
          currentStage: true,
        },
      });

      revalidatePath("/admin");

      return {
        ok: true,
        trackingCode: created.trackingCode,
        customerName: created.customerName,
        customerPhone: created.customerPhone,
        stage: created.currentStage,
        publicNote: initialPublicNote,
      };
    } catch (error) {
      const isUniqueCollision =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002";

      if (isUniqueCollision && attempt < maxAttempts - 1) {
        continue;
      }

      console.error("Failed to create shipment:", error);
      return {
        ok: false,
        error: "Unable to create shipment right now. Please try again.",
      };
    }
  }

  return {
    ok: false,
    error: "Unable to generate a unique tracking code. Please try again.",
  };
}

export async function updateShipmentAction(
  formData: FormData
): Promise<UpdateShipmentResult> {
  const session = await getServerSession();
  if (!session) {
    return { ok: false, error: "Your session has expired. Please sign in again." };
  }

  const shipmentId = getOptionalString(formData.get("shipmentId"));
  const stageRaw = getOptionalString(formData.get("stage"));

  if (!shipmentId) {
    return { ok: false, error: "Shipment identifier is missing." };
  }

  if (!stageRaw || !isValidShipmentStage(stageRaw)) {
    return { ok: false, error: "Please select a valid shipment stage." };
  }

  const publicNote = getOptionalString(formData.get("publicNote"));
  const internalNotes = getOptionalString(formData.get("internalNotes"));
  const dateResult = parseOptionalDate(formData.get("estimatedDate"));
  if (!dateResult.ok) {
    return { ok: false, error: dateResult.error };
  }

  try {
    const existing = await prisma.shipment.findUnique({
      where: { id: shipmentId },
      select: {
        id: true,
        trackingCode: true,
        customerName: true,
        customerPhone: true,
      },
    });

    if (!existing) {
      return { ok: false, error: "Shipment record could not be found." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.shipment.update({
        where: { id: existing.id },
        data: {
          currentStage: stageRaw,
          internalNotes,
          estimatedDate: dateResult.date,
        },
      });

      await tx.shipmentEvent.create({
        data: {
          shipmentId: existing.id,
          stage: stageRaw,
          publicNote,
          updatedBy: session.name,
        },
      });
    });

    revalidatePath("/admin");
    revalidatePath(`/track/${existing.trackingCode}`);

    return {
      ok: true,
      trackingCode: existing.trackingCode,
      customerName: existing.customerName,
      customerPhone: existing.customerPhone,
      stage: stageRaw,
      publicNote,
    };
  } catch (error) {
    console.error("Failed to update shipment:", error);
    return {
      ok: false,
      error: "Unable to update shipment right now. Please try again.",
    };
  }
}
