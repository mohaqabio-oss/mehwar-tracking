"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { ShipmentStage } from "@prisma/client";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FileText,
  Phone,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { StageBadge } from "@/components/StageBadge";
import { KpiCards } from "@/components/admin/KpiCards";
import { NewShipmentModal } from "@/components/admin/NewShipmentModal";
import { UpdateShipmentModal } from "@/components/admin/UpdateShipmentModal";
import type { AdminShipmentDTO } from "@/components/admin/types";
import { formatDate, formatDateTime } from "@/lib/format";
import { SHIPMENT_STAGES, getStageDefinition } from "@/lib/stages";

interface AdminDashboardClientProps {
  shipments: AdminShipmentDTO[];
}

type StageFilter = "ALL" | ShipmentStage;

type BannerState =
  | { type: "created"; trackingCode: string; customerName: string }
  | { type: "updated"; trackingCode: string; stage: ShipmentStage }
  | null;

export function AdminDashboardClient({ shipments }: AdminDashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState<StageFilter>("ALL");
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [editingShipmentId, setEditingShipmentId] = useState<string | null>(
    null
  );
  const [banner, setBanner] = useState<BannerState>(null);

  const stageCounts = useMemo(() => {
    const counts: Record<ShipmentStage, number> = {
      COLLECTION_FROM_SUPPLIER: 0,
      AT_WAREHOUSE_POL: 0,
      IN_AIR_FREIGHT: 0,
      ARRIVED_BGW_AIRPORT: 0,
      CUSTOMS_CLEARANCE: 0,
      DELIVERED_TO_CUSTOMER: 0,
    };

    for (const shipment of shipments) {
      counts[shipment.currentStage] += 1;
    }
    return counts;
  }, [shipments]);

  const filteredShipments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return shipments.filter((shipment) => {
      if (stageFilter !== "ALL" && shipment.currentStage !== stageFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      return (
        shipment.trackingCode.toLowerCase().includes(query) ||
        shipment.customerName.toLowerCase().includes(query)
      );
    });
  }, [shipments, searchQuery, stageFilter]);

  const editingShipment = useMemo(
    () => shipments.find((s) => s.id === editingShipmentId) ?? null,
    [shipments, editingShipmentId]
  );

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Shipment Operations
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Create shipments, advance customs milestones, and manage internal
            notes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Shipment</span>
        </button>
      </div>

      {/* Confirmation Banner */}
      {banner && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              {banner.type === "created" ? (
                <>
                  <p className="font-semibold">
                    Shipment created for {banner.customerName}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    Assigned tracking code:{" "}
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono font-bold text-emerald-950 ring-1 ring-emerald-200">
                      {banner.trackingCode}
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold">
                    Shipment{" "}
                    <span className="font-mono">{banner.trackingCode}</span>{" "}
                    updated
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    Current stage set to{" "}
                    <span className="font-semibold">
                      {getStageDefinition(banner.stage).label}
                    </span>
                    .
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <KpiCards shipments={shipments} />

      {/* Search & Stage Filters */}
      <section
        aria-label="Filter shipments"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by tracking code or customer name..."
                aria-label="Search shipments by tracking code or customer name"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Showing{" "}
                <strong className="font-semibold text-slate-900">
                  {filteredShipments.length}
                </strong>{" "}
                of {shipments.length}{" "}
                {shipments.length === 1 ? "shipment" : "shipments"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStageFilter("ALL")}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                stageFilter === "ALL"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              All ({shipments.length})
            </button>

            {SHIPMENT_STAGES.map((stage) => {
              const isSelected = stageFilter === stage.key;
              return (
                <button
                  key={stage.key}
                  type="button"
                  onClick={() => setStageFilter(stage.key)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  {stage.label} ({stageCounts[stage.key]})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shipment List */}
      {filteredShipments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-900">
            No shipments match your filters
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search query or switching the stage filter.
          </p>
          {(searchQuery || stageFilter !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStageFilter("ALL");
              }}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Tracking</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Route &amp; Cargo</th>
                    <th className="px-5 py-3.5">Stage</th>
                    <th className="px-5 py-3.5">Internal Notes</th>
                    <th className="px-5 py-3.5">Updated</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredShipments.map((shipment) => (
                    <tr
                      key={shipment.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 align-top">
                        <Link
                          href={`/track/${encodeURIComponent(shipment.trackingCode)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900 hover:text-blue-700"
                        >
                          <span>{shipment.trackingCode}</span>
                          <ExternalLink
                            className="h-3 w-3 text-slate-400"
                            aria-hidden="true"
                          />
                        </Link>
                        {shipment.estimatedDate && (
                          <p className="mt-1 text-[11px] text-slate-400">
                            ETA: {formatDate(shipment.estimatedDate)}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <p className="font-medium text-slate-900">
                          {shipment.customerName}
                        </p>
                        {shipment.customerPhone && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                            <Phone className="h-3 w-3" aria-hidden="true" />
                            <span>{shipment.customerPhone}</span>
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
                          <span>{shipment.origin}</span>
                          <ArrowRight
                            className="h-3 w-3 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{shipment.destination}</span>
                        </div>
                        {shipment.cargoSummary && (
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                            {shipment.cargoSummary}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top">
                        <StageBadge stage={shipment.currentStage} />
                      </td>

                      <td className="px-5 py-4 align-top">
                        {shipment.internalNotes ? (
                          <div className="flex max-w-xs items-start gap-1.5 text-xs text-slate-600">
                            <FileText
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                              aria-hidden="true"
                            />
                            <span className="line-clamp-2">
                              {shipment.internalNotes}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">None</span>
                        )}
                      </td>

                      <td className="px-5 py-4 align-top text-xs text-slate-500">
                        {formatDateTime(shipment.updatedAt)}
                      </td>

                      <td className="px-5 py-4 align-top text-right">
                        <button
                          type="button"
                          onClick={() => setEditingShipmentId(shipment.id)}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100"
                        >
                          Update Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="space-y-4 lg:hidden">
            {filteredShipments.map((shipment) => (
              <article
                key={shipment.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/track/${encodeURIComponent(shipment.trackingCode)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-slate-900 hover:text-blue-700"
                    >
                      <span>{shipment.trackingCode}</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                      />
                    </Link>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900">
                      {shipment.customerName}
                    </h3>
                    {shipment.customerPhone && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{shipment.customerPhone}</span>
                      </p>
                    )}
                  </div>

                  <StageBadge stage={shipment.currentStage} />
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <span>{shipment.origin}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>{shipment.destination}</span>
                  </div>

                  {shipment.cargoSummary && (
                    <p className="text-slate-600">{shipment.cargoSummary}</p>
                  )}

                  {shipment.internalNotes && (
                    <div className="flex items-start gap-1.5 rounded-lg border border-amber-100 bg-amber-50/70 px-2.5 py-2 text-slate-700">
                      <FileText
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <span>{shipment.internalNotes}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-400">
                    Updated {formatDateTime(shipment.updatedAt)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setEditingShipmentId(shipment.id)}
                    className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    Update Status
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Modals */}
      <NewShipmentModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSuccess={(result) =>
          setBanner({
            type: "created",
            trackingCode: result.trackingCode,
            customerName: result.customerName,
          })
        }
      />

      <UpdateShipmentModal
        shipment={editingShipment}
        onClose={() => setEditingShipmentId(null)}
        onSuccess={(result) =>
          setBanner({
            type: "updated",
            trackingCode: result.trackingCode,
            stage: result.stage,
          })
        }
      />
    </div>
  );
}
