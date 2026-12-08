"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ShipmentStage } from "@prisma/client";
import { AlertCircle, Loader2, Plus, X } from "lucide-react";
import { createShipmentAction } from "@/app/admin/actions";

interface NewShipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (result: {
    trackingCode: string;
    customerName: string;
    customerPhone: string | null;
    stage: ShipmentStage;
    publicNote: string | null;
  }) => void;
}

export function NewShipmentModal({
  isOpen,
  onClose,
  onSuccess,
}: NewShipmentModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await createShipmentAction(formData);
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
      aria-labelledby="new-shipment-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <div>
            <h2
              id="new-shipment-title"
              className="text-base font-semibold text-slate-900"
            >
              Create New Shipment
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Starts at Stage 1 (Collection from Supplier) with an auto-generated
              tracking code.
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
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
                htmlFor="new-customerName"
                className="block text-xs font-semibold text-slate-700"
              >
                Customer Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="new-customerName"
                name="customerName"
                type="text"
                required
                placeholder="e.g. Al-Rafidain Trading Co."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="new-customerPhone"
                className="block text-xs font-semibold text-slate-700"
              >
                Customer Phone <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="new-customerPhone"
                name="customerPhone"
                type="tel"
                placeholder="+964 770 000 0000"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-origin"
                className="block text-xs font-semibold text-slate-700"
              >
                Origin (POL)
              </label>
              <input
                id="new-origin"
                name="origin"
                type="text"
                defaultValue="China (POL)"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="new-destination"
                className="block text-xs font-semibold text-slate-700"
              >
                Destination
              </label>
              <input
                id="new-destination"
                name="destination"
                type="text"
                defaultValue="Baghdad, Iraq"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-cargoSummary"
                className="block text-xs font-semibold text-slate-700"
              >
                Cargo Summary <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="new-cargoSummary"
                name="cargoSummary"
                type="text"
                placeholder="3 Cartons - 45kg"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>

            <div>
              <label
                htmlFor="new-estimatedDate"
                className="block text-xs font-semibold text-slate-700"
              >
                Estimated Delivery <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="new-estimatedDate"
                name="estimatedDate"
                type="date"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-initialPublicNote"
              className="block text-xs font-semibold text-slate-700"
            >
              Initial Public Note{" "}
              <span className="font-normal text-slate-400">
                (Optional &mdash; visible to customer)
              </span>
            </label>
            <textarea
              id="new-initialPublicNote"
              name="initialPublicNote"
              rows={2}
              placeholder="Cargo picked up from supplier facility."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="new-internalNotes"
              className="block text-xs font-semibold text-slate-700"
            >
              Internal Staff Notes{" "}
              <span className="font-normal text-slate-400">
                (Optional &mdash; staff only, hidden from customers)
              </span>
            </label>
            <textarea
              id="new-internalNotes"
              name="internalNotes"
              rows={2}
              placeholder="AWB number, supplier contact, customs or payment remarks..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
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
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Create Shipment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
