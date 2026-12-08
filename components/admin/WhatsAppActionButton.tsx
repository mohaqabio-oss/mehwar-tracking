"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppShareUrl } from "@/lib/share";

interface WhatsAppActionButtonProps {
  trackingCode: string;
  customerName: string;
  customerPhone: string | null;
  stageLabel: string;
  publicNote?: string | null;
  trackingUrl: string;
  label?: string;
  className?: string;
}

export function WhatsAppActionButton({
  trackingCode,
  customerName,
  customerPhone,
  stageLabel,
  publicNote,
  trackingUrl,
  label = "WhatsApp",
  className = "",
}: WhatsAppActionButtonProps) {
  const shareUrl = buildWhatsAppShareUrl({
    trackingCode,
    customerName,
    customerPhone,
    stageLabel,
    publicNote,
    trackingUrl,
  });

  if (!shareUrl) {
    return (
      <button
        type="button"
        disabled
        title="Add customer phone to send WhatsApp update"
        aria-label="Add customer phone to send WhatsApp update"
        className={`inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-400 ${className}`}
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <a
      href={shareUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Send WhatsApp update to ${customerName} for ${trackingCode}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/80 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-300 hover:bg-emerald-100/80 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:ring-offset-1 ${className}`}
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
