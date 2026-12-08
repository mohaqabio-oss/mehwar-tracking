import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Package,
  SearchX,
} from "lucide-react";
import { ActivityTimeline } from "@/components/ActivityTimeline";
import { CopyCodeButton } from "@/components/CopyCodeButton";
import { MilestoneStepper } from "@/components/MilestoneStepper";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicHeader } from "@/components/PublicHeader";
import { StageBadge } from "@/components/StageBadge";
import { TrackingSearchForm } from "@/components/TrackingSearchForm";
import { formatDate, formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getStageDefinition } from "@/lib/stages";
import { normalizeTrackingCode } from "@/lib/tracking";

export const dynamic = "force-dynamic";

interface TrackPageProps {
  params: Promise<{ code: string }>;
}

function decodeTrackingParam(rawCode: string): string {
  try {
    return normalizeTrackingCode(decodeURIComponent(rawCode));
  } catch {
    return normalizeTrackingCode(rawCode);
  }
}

export async function generateMetadata({
  params,
}: TrackPageProps): Promise<Metadata> {
  const { code } = await params;
  const trackingCode = decodeTrackingParam(code);

  return {
    title: `Track ${trackingCode} | Mehwar Al-Imdad`,
    description: `Live shipment status, milestones, and customs clearance updates for ${trackingCode}.`,
  };
}

export default async function TrackShipmentPage({ params }: TrackPageProps) {
  const { code } = await params;
  const trackingCode = decodeTrackingParam(code);

  // Strict privacy projection: never query or expose internalNotes, customerPhone, or updatedBy
  const shipment = await prisma.shipment.findUnique({
    where: { trackingCode },
    select: {
      id: true,
      trackingCode: true,
      origin: true,
      destination: true,
      cargoSummary: true,
      currentStage: true,
      estimatedDate: true,
      updatedAt: true,
      events: {
        orderBy: { timestamp: "desc" },
        select: {
          id: true,
          stage: true,
          publicNote: true,
          timestamp: true,
        },
      },
    },
  });

  if (!shipment) {
    return (
      <div className="flex min-h-screen flex-col">
        <PublicHeader showCompactSearch />

        <main className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </div>

            <h1 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">
              Shipment Not Found
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              We could not locate a shipment matching tracking code{" "}
              <span className="inline-block rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                {trackingCode}
              </span>
              . Please verify the code and try again.
            </p>

            <div className="mt-6">
              <TrackingSearchForm
                variant="inline"
                initialValue={trackingCode}
                placeholder="Re-enter tracking code (e.g. SHP-A7K4M9)"
              />
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </main>

        <PublicFooter />
      </div>
    );
  }

  const currentStageInfo = getStageDefinition(shipment.currentStage);
  const lastUpdatedAt = shipment.events[0]?.timestamp ?? shipment.updatedAt;

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader
        showCompactSearch
        currentCode={shipment.trackingCode}
      />

      <main className="flex-1">
        <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
          {/* Shipment Summary Card */}
          <section
            aria-label="Shipment summary"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Tracking Number
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {shipment.trackingCode}
                  </h1>
                  <CopyCodeButton code={shipment.trackingCode} />
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Current Status
                </span>
                <div className="mt-1.5">
                  <StageBadge stage={shipment.currentStage} />
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Route</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                  <span>{shipment.origin}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{shipment.destination}</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Estimated Delivery</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {shipment.estimatedDate
                    ? formatDate(shipment.estimatedDate)
                    : "To be confirmed"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Last Updated</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {formatDateTime(lastUpdatedAt)}
                </p>
              </div>
            </div>

            {shipment.cargoSummary && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <Package
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Cargo Summary
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-slate-800">
                    {shipment.cargoSummary}
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* 6-Step Milestone Progress Stepper */}
          <section
            aria-label="Milestone progress"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Shipment Milestones
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {currentStageInfo.defaultSubtitle}
                </p>
              </div>
              <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                Step {currentStageInfo.stepNumber} of 6
              </span>
            </div>

            <MilestoneStepper
              currentStage={shipment.currentStage}
              events={shipment.events}
            />
          </section>

          {/* Chronological Activity Timeline */}
          <section
            aria-label="Activity timeline"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Activity Timeline
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Chronological log of shipment and customs milestones
                </p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {shipment.events.length}{" "}
                {shipment.events.length === 1 ? "update" : "updates"}
              </span>
            </div>

            <ActivityTimeline events={shipment.events} />
          </section>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
