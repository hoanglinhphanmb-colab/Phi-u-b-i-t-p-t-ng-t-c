import type { ReactNode } from 'react';
import { CheckCircle2, CircleDashed, Info, XCircle } from 'lucide-react';
import type { QuestionScoreDetail } from '../../types/worksheet';
import { formatComponentScore } from '../../utils/grading';

interface QuestionCardShellProps {
  id: string;
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  typeLabel: string;
  instruction: string;
  maxScore: number;
  icon: ReactNode;
  isComplete: boolean;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  explanation: string;
  children: ReactNode;
}

export function QuestionCardShell({
  id,
  questionNumber,
  title,
  typeLabel,
  instruction,
  maxScore,
  icon,
  isComplete,
  isSubmitted,
  scoreDetail,
  explanation,
  children,
}: QuestionCardShellProps) {
  const isFullScore =
    isSubmitted &&
    scoreDetail !== undefined &&
    scoreDetail.correctItems === scoreDetail.totalItems;
  const isZeroScore =
    isSubmitted && scoreDetail !== undefined && scoreDetail.correctItems === 0;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-20 border-b border-[#DCE8E0] last:border-b-0 px-5 py-6 sm:px-8 sm:py-7 lg:px-10"
    >
      {/* Question Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CFE3D6] bg-[#EDF7F1] text-[#14452F]"
            aria-hidden="true"
          >
            {icon}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] text-[#496656]">
              <span className="font-mono font-semibold tabular-nums text-[#14452F]">
                Câu {questionNumber}
              </span>
              <span aria-hidden="true" className="text-[#9BB5A6]">
                ·
              </span>
              <span>{typeLabel}</span>
              <span aria-hidden="true" className="text-[#9BB5A6]">
                ·
              </span>
              <span className="font-mono font-medium tabular-nums text-[#1B5A3D]">
                {formatComponentScore(maxScore)} điểm
              </span>
            </div>

            <h2
              id={`${id}-heading`}
              className="mt-0.5 text-base sm:text-lg font-bold leading-snug text-[#0F2A1D]"
            >
              {title}
            </h2>
          </div>
        </div>

        {/* Status text (unboxed, clean, dual-coded) */}
        <div className="shrink-0 text-xs sm:text-[13px] font-semibold">
          {isSubmitted && scoreDetail ? (
            <span
              className={`inline-flex items-center gap-1.5 font-mono tabular-nums ${
                isFullScore
                  ? 'text-[#15803D]'
                  : isZeroScore
                    ? 'text-[#B91C1C]'
                    : 'text-[#B45309]'
              }`}
            >
              {isFullScore ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : isZeroScore ? (
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {formatComponentScore(scoreDetail.rawScore)} /{' '}
                {formatComponentScore(scoreDetail.maxScore)} điểm (
                {scoreDetail.correctItems}/{scoreDetail.totalItems} ý đúng)
              </span>
            </span>
          ) : isComplete ? (
            <span className="inline-flex items-center gap-1.5 text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Đã hoàn thành</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[#5D7869]">
              <CircleDashed className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Chưa hoàn thành</span>
            </span>
          )}
        </div>
      </div>

      {/* Instruction */}
      <p className="mt-3 text-[15px] leading-relaxed text-[#2F4B3D]">
        {instruction}
      </p>

      {/* Interactive body */}
      <div className="mt-4">{children}</div>

      {/* Post-submission explanation (ONLY shown after submit!) */}
      {isSubmitted && scoreDetail && (
        <div
          role="status"
          className={`mt-5 rounded-xl border p-4 text-sm leading-relaxed ${
            isFullScore
              ? 'border-[#A7DFBA] bg-[#F0FBF4] text-[#113D23]'
              : 'border-[#DCE8E0] bg-[#F6FAF7] text-[#1D3C2C]'
          }`}
        >
          <p className="font-semibold text-[#14452F] mb-1">
            Đáp án &amp; Giải thích ngắn gọn:
          </p>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );
}
