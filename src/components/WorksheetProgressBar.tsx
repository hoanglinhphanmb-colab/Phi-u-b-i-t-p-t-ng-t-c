import { Check } from 'lucide-react';
import type { WorksheetGradeResult } from '../types/worksheet';
import { formatComponentScore } from '../utils/grading';

interface WorksheetProgressBarProps {
  completionMap: Record<1 | 2 | 3 | 4 | 5 | 6, boolean>;
  isSubmitted: boolean;
  gradeResult: WorksheetGradeResult | null;
  onJumpToQuestion: (questionNumber: 1 | 2 | 3 | 4 | 5 | 6) => void;
}

const QUESTION_NUMBERS: (1 | 2 | 3 | 4 | 5 | 6)[] = [1, 2, 3, 4, 5, 6];

export function WorksheetProgressBar({
  completionMap,
  isSubmitted,
  gradeResult,
  onJumpToQuestion,
}: WorksheetProgressBarProps) {
  const completedCount = QUESTION_NUMBERS.filter((n) => completionMap[n]).length;
  const ratio = completedCount / QUESTION_NUMBERS.length;
  const percent = Math.round(ratio * 100);

  return (
    <section
      aria-label="Thanh tiến độ làm bài"
      className="no-print border-b border-[#DCE8E0] bg-white px-5 py-4 sm:px-8 lg:px-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-[#14452F]">
            Tiến độ hoàn thành
          </span>
          <span aria-hidden="true" className="text-[#9AB5A6]">
            ·
          </span>
          <span className="font-mono text-xs sm:text-[13px] tabular-nums text-[#456152]">
            {completedCount}/6 câu đã làm đủ ý
          </span>
        </div>

        <span className="font-mono text-xs sm:text-[13px] font-semibold tabular-nums text-[#1B5A3D]">
          {percent}%
        </span>
      </div>

      {/* Smooth scaleX progress bar */}
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Tiến độ hoàn thành 6 câu hỏi"
        className="h-2 w-full overflow-hidden rounded-full bg-[#E5F0E9]"
      >
        <div
          className="h-full w-full origin-left rounded-full bg-[#1B5A3D] transition-transform duration-200 ease-out"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>

      {/* Quick jump navigation buttons for all 6 questions */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {QUESTION_NUMBERS.map((num) => {
          const isDone = completionMap[num];
          const detail = gradeResult
            ? gradeResult[`q${num}` as keyof WorksheetGradeResult]
            : null;
          const scoreObj =
            detail && typeof detail === 'object' && 'rawScore' in detail
              ? detail
              : null;

          let btnClass =
            'border-[#D0E0D6] bg-white text-[#415E4F] hover:border-[#1B5A3D] hover:text-[#14452F]';

          if (isSubmitted && scoreObj) {
            if (scoreObj.correctItems === scoreObj.totalItems) {
              btnClass =
                'border-[#86EFAC] bg-[#ECFDF3] text-[#15803D] hover:bg-[#DCFCE7]';
            } else if (scoreObj.correctItems === 0) {
              btnClass =
                'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]';
            } else {
              btnClass =
                'border-[#FCD34D] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]';
            }
          } else if (isDone) {
            btnClass =
              'border-[#9CC8AD] bg-[#E8F5EC] text-[#14452F] hover:border-[#14452F]';
          }

          return (
            <button
              key={num}
              type="button"
              onClick={() => onJumpToQuestion(num)}
              className={`interactive-transition inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${btnClass}`}
            >
              <span className="tabular-nums">Câu {num}</span>
              {!isSubmitted && isDone && (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              {isSubmitted && scoreObj && (
                <span className="font-mono text-[11px] tabular-nums opacity-90">
                  ({formatComponentScore(scoreObj.rawScore)}đ)
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
