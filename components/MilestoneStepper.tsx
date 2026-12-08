import type { ShipmentStage } from "@prisma/client";
import { Check } from "lucide-react";
import { SHIPMENT_STAGES, getStageIndex } from "@/lib/stages";
import { formatDate } from "@/lib/format";
import { STAGE_ICONS } from "@/components/StageBadge";

interface MilestoneEventSummary {
  stage: ShipmentStage;
  timestamp: Date;
}

interface MilestoneStepperProps {
  currentStage: ShipmentStage;
  events: MilestoneEventSummary[];
}

export function MilestoneStepper({
  currentStage,
  events,
}: MilestoneStepperProps) {
  const currentIndex = getStageIndex(currentStage);

  const stageTimestampMap = new Map<ShipmentStage, Date>();
  for (const event of events) {
    if (!stageTimestampMap.has(event.stage)) {
      stageTimestampMap.set(event.stage, event.timestamp);
    }
  }

  return (
    <div>
      {/* Desktop horizontal stepper */}
      <ol
        aria-label="Shipment milestones"
        className="hidden md:grid md:grid-cols-6 md:gap-0"
      >
        {SHIPMENT_STAGES.map((stage, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isDelivered =
            isCurrent && stage.key === "DELIVERED_TO_CUSTOMER";
          const Icon = STAGE_ICONS[stage.key];
          const recordedDate = stageTimestampMap.get(stage.key);

          const leftLineActive = index <= currentIndex;
          const rightLineActive = index < currentIndex;

          return (
            <li
              key={stage.key}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center px-2 text-center"
            >
              {index > 0 && (
                <div
                  aria-hidden="true"
                  className={`absolute left-0 right-1/2 top-5 h-0.5 -translate-y-1/2 ${
                    leftLineActive ? "bg-slate-900" : "bg-slate-200"
                  }`}
                />
              )}
              {index < SHIPMENT_STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`absolute left-1/2 right-0 top-5 h-0.5 -translate-y-1/2 ${
                    rightLineActive ? "bg-slate-900" : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                  isCompleted
                    ? "border-slate-900 bg-slate-900 text-white"
                    : isDelivered
                      ? "border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-600/15"
                      : isCurrent
                        ? "border-slate-900 bg-white text-slate-900 ring-4 ring-slate-900/10"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                )}
              </div>

              <div className="mt-3 flex flex-col items-center">
                <span
                  className={`text-[11px] font-medium uppercase tracking-wider ${
                    isCurrent
                      ? isDelivered
                        ? "text-emerald-700"
                        : "text-slate-900"
                      : isCompleted
                        ? "text-slate-500"
                        : "text-slate-400"
                  }`}
                >
                  Step {stage.stepNumber}
                </span>
                <span
                  className={`mt-1 text-xs leading-snug ${
                    isCurrent
                      ? "font-semibold text-slate-900"
                      : isCompleted
                        ? "font-medium text-slate-700"
                        : "font-normal text-slate-400"
                  }`}
                >
                  {stage.label}
                </span>
                {isCurrent && (
                  <span
                    className={`mt-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      isDelivered
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {isDelivered ? "Completed" : "Current"}
                  </span>
                )}
                {recordedDate && (isCompleted || isCurrent) && (
                  <span className="mt-1 text-[11px] text-slate-400">
                    {formatDate(recordedDate)}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Mobile vertical stepper */}
      <ol
        aria-label="Shipment milestones"
        className="space-y-0 md:hidden"
      >
        {SHIPMENT_STAGES.map((stage, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isDelivered =
            isCurrent && stage.key === "DELIVERED_TO_CUSTOMER";
          const Icon = STAGE_ICONS[stage.key];
          const recordedDate = stageTimestampMap.get(stage.key);
          const isLast = index === SHIPMENT_STAGES.length - 1;

          return (
            <li
              key={stage.key}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex gap-3.5 pb-6 last:pb-0"
            >
              {!isLast && (
                <div
                  aria-hidden="true"
                  className={`absolute bottom-0 left-[17px] top-9 w-0.5 ${
                    isCompleted ? "bg-slate-900" : "bg-slate-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                  isCompleted
                    ? "border-slate-900 bg-slate-900 text-white"
                    : isDelivered
                      ? "border-emerald-600 bg-emerald-600 text-white ring-4 ring-emerald-600/15"
                      : isCurrent
                        ? "border-slate-900 bg-white text-slate-900 ring-4 ring-slate-900/10"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4" aria-hidden="true" />
                )}
              </div>

              <div className="flex-1 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-sm ${
                      isCurrent
                        ? "font-semibold text-slate-900"
                        : isCompleted
                          ? "font-medium text-slate-800"
                          : "font-normal text-slate-400"
                    }`}
                  >
                    {stage.label}
                  </span>

                  {isCurrent && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        isDelivered
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-900 text-white"
                      }`}
                    >
                      {isDelivered ? "Completed" : "Current"}
                    </span>
                  )}
                </div>

                <p
                  className={`mt-0.5 text-xs ${
                    isCompleted || isCurrent ? "text-slate-500" : "text-slate-400"
                  }`}
                >
                  {stage.defaultSubtitle}
                </p>

                {recordedDate && (isCompleted || isCurrent) && (
                  <p className="mt-1 text-[11px] font-medium text-slate-400">
                    {formatDate(recordedDate)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
