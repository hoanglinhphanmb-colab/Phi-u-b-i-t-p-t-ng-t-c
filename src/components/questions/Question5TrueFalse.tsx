import { CheckCircle2, Scale, XCircle } from 'lucide-react';
import { Q5_META, Q5_STATEMENTS } from '../../data/worksheet01Data';
import type { Q5StatementId, QuestionScoreDetail } from '../../types/worksheet';
import { QuestionCardShell } from './QuestionCardShell';

interface Question5TrueFalseProps {
  answers: Partial<Record<Q5StatementId, boolean>>;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  canInteract: boolean;
  onRequireStudentInfo: () => void;
  onSelectAnswer: (statementId: Q5StatementId, value: boolean) => void;
}

export function Question5TrueFalse({
  answers,
  isSubmitted,
  scoreDetail,
  canInteract,
  onRequireStudentInfo,
  onSelectAnswer,
}: Question5TrueFalseProps) {
  const isComplete = Q5_STATEMENTS.every(
    (s) => typeof answers[s.id] === 'boolean'
  );

  const handleChoose = (statementId: Q5StatementId, value: boolean) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    onSelectAnswer(statementId, value);
  };

  return (
    <QuestionCardShell
      id="cau-5"
      questionNumber={5}
      title={Q5_META.title}
      typeLabel={Q5_META.typeLabel}
      instruction={Q5_META.instruction}
      maxScore={Q5_META.maxScore}
      icon={<Scale className="h-4.5 w-4.5" />}
      isComplete={isComplete}
      isSubmitted={isSubmitted}
      scoreDetail={scoreDetail}
      explanation={Q5_META.explanation}
    >
      <div className="space-y-3">
        {Q5_STATEMENTS.map((stmt) => {
          const selected = answers[stmt.id];
          const isAnswered = typeof selected === 'boolean';
          const isCorrect = isSubmitted && selected === stmt.correctAnswer;

          let rowBorder = 'border-[#D4E3D9] bg-white';
          if (isSubmitted) {
            rowBorder = isCorrect
              ? 'border-[#86EFAC] bg-[#F2FCF5]'
              : 'border-[#FECACA] bg-[#FEF6F6]';
          }

          return (
            <div
              key={stmt.id}
              className={`rounded-xl border p-3.5 sm:p-4 transition-colors ${rowBorder}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 font-mono text-sm font-bold text-[#14452F] shrink-0">
                    {stmt.id})
                  </span>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#12281D]">
                    {stmt.text}
                  </p>
                </div>

                {/* ĐÚNG / SAI toggle buttons */}
                <div
                  role="radiogroup"
                  aria-label={`Nhận định ${stmt.id}`}
                  className="flex items-center gap-2 shrink-0 sm:pl-2"
                >
                  {[
                    { value: true, label: 'ĐÚNG' },
                    { value: false, label: 'SAI' },
                  ].map((choice) => {
                    const isPicked = selected === choice.value;
                    const isRightButton = stmt.correctAnswer === choice.value;

                    let btnClass =
                      'border-[#C8DDD0] bg-[#F8FBF9] text-[#2B493A] hover:border-[#1B5A3D] hover:bg-[#ECF6F0]';

                    if (!isSubmitted && isPicked) {
                      btnClass =
                        'border-[#14452F] bg-[#14452F] text-white shadow-xs';
                    } else if (isSubmitted) {
                      if (isPicked && isRightButton) {
                        btnClass =
                          'border-[#15803D] bg-[#15803D] text-white';
                      } else if (isPicked && !isRightButton) {
                        btnClass =
                          'border-[#B91C1C] bg-[#B91C1C] text-white';
                      } else if (!isPicked && isRightButton) {
                        btnClass =
                          'border-[#15803D] bg-[#ECFDF3] text-[#15803D]';
                      } else {
                        btnClass =
                          'border-[#E1EAE4] bg-white text-[#7E9689]';
                      }
                    }

                    return (
                      <button
                        key={choice.label}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        disabled={isSubmitted}
                        onClick={() => handleChoose(stmt.id, choice.value)}
                        className={`interactive-transition min-h-[42px] min-w-[78px] flex-1 sm:flex-none rounded-lg border px-4 py-2 text-xs sm:text-[13px] font-bold tracking-wide whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${btnClass}`}
                      >
                        {choice.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Post-submit item feedback */}
              {isSubmitted && (
                <div className="mt-2.5 pt-2.5 border-t border-black/5 flex items-start gap-2 text-xs sm:text-[13px]">
                  {isCorrect ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={
                      isCorrect ? 'text-[#14532D]' : 'text-[#7F1D1D]'
                    }
                  >
                    {!isAnswered && 'Chưa chọn đáp án. '}
                    {stmt.shortNote}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </QuestionCardShell>
  );
}
