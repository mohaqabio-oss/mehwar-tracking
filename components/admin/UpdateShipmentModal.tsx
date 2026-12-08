"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ShipmentStage } from "@prisma/client";
import { AlertCircle, Check, History, Loader2, X } from "lucide-react";
import { updateShipmentAction } from "@/app/admin/actions";
import { StageBadge } from "@/components/StageBadge";
import type { AdminShipmentDTO } from "@/components/admin/types";
import { formatDateTime } from "@/lib/format";
import {
  SHIPMENT_STAGES,
  getStageDefinition,
  getStageIndex,
} from "@/lib/stages";

interface UpdateShipmentModalProps {
  shipment: AdminShipmentDTO | null;
  onClose: () => void;
  onSuccess: (result: {
    trackingCode: string;
    customerName: string;
    customerPhone: string | null;
    stage: ShipmentStage;
    publicNote: string | null;
  }) => void;
}

function getDefaultNextStage(currentStage: ShipmentStage): ShipmentStage {
  const index = getStageIndex(currentStage);
  if (index < SHIPMENT_STAGES.length - 1) {
    return SHIPMENT_STAGES[index + 1].key;
  }
  return currentStage;
}

function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) {
    return "";
  }
  return isoDate.slice(0, 10);
}

export function UpdateShipmentModal({
  shipment,
  onClose,
  onSuccess,
}: UpdateShipmentModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [selectedStage, setSelectedStage] = useState<ShipmentStage>(
    "COLLECTION_FROM_SUPPLIER"
  );

  useEffect(() => {
    if (shipment) {
      setSelectedStage(getDefaultNextStage(shipment.currentStage));
      setError(null);
    }
  }, [shipment]);

  if (!shipment) {
    return null;
  }

  const selectedStageDef = getStageDefinition(selectedStage);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await updateShipmentAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }

      onSuccess({
        trackingCode: result.trackingCode,
        customerName: result.customerName,
        customerPhone: result.customerPhone,
        stage: result.stage,
        publicNote: result.publicNote,
      });
      router.refresh();
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-shipment-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="update-shipment-title"
                className="font-mono text-base font-bold text-slate-900"
              >
                {shipment.trackingCode}
              </h2>
              <StageBadge stage={shipment.currentStage} />
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {shipment.customerName} &middot; {shipment.origin} &rarr;{" "}
              {shipment.destination}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form
          key={shipment.id}
          onSubmit={handleSubmit}
          className="space-y-5 p-6"
        >
          <input type="hidden" name="shipmentId" value={shipment.id} />

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="update-stage"
                className="block text-xs font-semibold text-slate-700"
              >
                New Shipment Stage
              </label>
              <select
                id="update-stage"
                name="stage"
                value={selectedStage}
                onChange={(e) =>
                  setSelectedStage(e.target.value as ShipmentStage)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              >
                {SHIPMENT_STAGES.map((stage) => (
                  <option key={stage.key} value={stage.key}>
                    {stage.stepNumber}. {stage.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="update-estimatedDate"
                className="block text-xs font-semibold text-slate-700"
              >
                Estimated Delivery Date
              </label>
              <input
                id="update-estimatedDate"
                name="estimatedDate"
                type="date"
                defaultValue={toDateInputValue(shipment.estimatedDate)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="update-publicNote"
              className="block text-xs font-semibold text-slate-700"
            >
              Public Timeline Note{" "}
              <span className="font-normal text-slate-400">
                (Optional &mdash; visible to customer)
              </span>
            </label>
            <textarea
              id="update-publicNote"
              name="publicNote"
              rows={2}
              placeholder={selectedStageDef.defaultSubtitle}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Leave blank to use default stage message: &ldquo;
              {selectedStageDef.defaultSubtitle}&rdquo;
            </p>
          </div>

          <div>
            <label
              htmlFor="update-internalNotes"
              className="block text-xs font-semibold text-slate-700"
            >
              Internal Staff Notes{" "}
              <span className="font-normal text-slate-400">
                (Staff only &mdash; AWB, customs remarks, payment status)
              </span>
            </label>
            <textarea
              id="update-internalNotes"
              name="internalNotes"
              rows={3}
              defaultValue={shipment.internalNotes ?? ""}
              placeholder="Internal notes for operations team..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {/* Recent Event History with Staff Attribution */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <History className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Recent Event History</span>
              </div>
              <span className="text-[11px] text-slate-500">
                {shipment.events.length}{" "}
                {shipment.events.length === 1 ? "event" : "events"}
              </span>
            </div>

            {shipment.events.length === 0 ? (
              <p className="text-xs text-slate-500">No events recorded yet.</p>
            ) : (
              <ul className="max-h-44 space-y-2.5 overflow-y-auto pr-1">
                {shipment.events.map((evt) => {
                  const stageInfo = getStageDefinition(evt.stage);
                  const note =
                    evt.publicNote && evt.publicNote.trim().length > 0
                      ? evt.publicNote.trim()
                      : stageInfo.defaultSubtitle;

                  return (
                    <li
                      key={evt.id}
                      className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-semibold text-slate-900">
                          {stageInfo.label}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTime(evt.timestamp)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{note}</p>
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        Updated by: {evt.updatedBy}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving Update...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Save Update</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
