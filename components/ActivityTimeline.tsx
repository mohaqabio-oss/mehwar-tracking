import type { ShipmentStage } from "@prisma/client";
import { Clock } from "lucide-react";
import { getStageDefinition } from "@/lib/stages";
import { formatDateTime } from "@/lib/format";
import { STAGE_ICONS } from "@/components/StageBadge";

export interface PublicShipmentEvent {
  id: string;
  stage: ShipmentStage;
  publicNote: string | null;
  timestamp: Date;
}

interface ActivityTimelineProps {
  events: PublicShipmentEvent[];
}

export function ActivityTimeline({ events }: ActivityTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
        <Clock className="mx-auto h-5 w-5 text-slate-400" aria-hidden="true" />
        <p className="mt-2 text-sm font-medium text-slate-700">
          No activity events recorded yet
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Milestone updates will appear here as your cargo progresses.
        </p>
      </div>
    );
  }

  return (
    <ol aria-label="Shipment activity timeline" className="space-y-0">
      {events.map((event, index) => {
        const stageInfo = getStageDefinition(event.stage);
        const Icon = STAGE_ICONS[event.stage];
        const isLatest = index === 0;
        const isLast = index === events.length - 1;
        const noteText =
          event.publicNote && event.publicNote.trim().length > 0
            ? event.publicNote.trim()
            : stageInfo.defaultSubtitle;

        return (
          <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-[17px] top-9 w-px bg-slate-200"
              />
            )}

            <div
              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                isLatest
                  ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>

            <div className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {stageInfo.label}
                  </span>
                  {isLatest && (
                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                      Latest
                    </span>
                  )}
                </div>

                <time
                  dateTime={event.timestamp.toISOString()}
                  className="text-xs font-medium text-slate-500"
                >
                  {formatDateTime(event.timestamp)}
                </time>
              </div>

              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {noteText}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
