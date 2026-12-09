import { Check, Clock } from 'lucide-react';
import { RECOVERY_STAGES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export function RecoveryTimeline({ currentStage = 1, stageDates = {} }) {
  return (
    <ol className="space-y-4">
      {RECOVERY_STAGES.map((stage, index) => {
        const stepNumber = index + 1;
        const completed = stepNumber <= currentStage;
        const isCurrent = stepNumber === currentStage;
        const timestamp = stageDates[stage.key];

        return (
          <li key={stage.key} className="relative flex items-start gap-4">
            {index < RECOVERY_STAGES.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute top-9 left-4 h-[calc(100%+0.25rem)] w-0.5 ${
                  stepNumber < currentStage ? 'bg-[#0E9F6E]' : 'bg-[#E5EAF0]'
                }`}
              />
            )}

            <div
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                completed
                  ? 'border-[#0E9F6E] bg-[#0E9F6E] text-white'
                  : 'border-[#E5EAF0] bg-white text-[#64748B]'
              }`}
            >
              {completed ? <Check className="h-4 w-4" aria-hidden="true" /> : stepNumber}
            </div>

            <div
              className={`flex-1 rounded-xl border p-3.5 ${
                isCurrent
                  ? 'border-[#0E9F6E]/40 bg-[#DDF7EC]/25'
                  : 'border-[#E5EAF0] bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#14243A]">
                  {stepNumber}. {stage.label}
                </p>
                {timestamp ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0E9F6E]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatDateTime(timestamp)}
                  </span>
                ) : (
                  <span className="text-xs text-[#64748B]">Pending</span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#64748B]">{stage.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
