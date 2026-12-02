import { CheckCircle2, ListChecks, XCircle } from 'lucide-react';
import { Q4_META, Q4_OPTIONS } from '../../data/worksheet01Data';
import type { Q4OptionKey, QuestionScoreDetail } from '../../types/worksheet';
import { QuestionCardShell } from './QuestionCardShell';

interface Question4MultipleChoiceProps {
  selectedOption: Q4OptionKey | null;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  canInteract: boolean;
  onRequireStudentInfo: () => void;
  onSelectOption: (option: Q4OptionKey) => void;
}

export function Question4MultipleChoice({
  selectedOption,
  isSubmitted,
  scoreDetail,
  canInteract,
  onRequireStudentInfo,
  onSelectOption,
}: Question4MultipleChoiceProps) {
  const isComplete = selectedOption !== null;

  const handleClick = (option: Q4OptionKey) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    onSelectOption(option);
  };

  return (
    <QuestionCardShell
      id="cau-4"
      questionNumber={4}
      title={Q4_META.title}
      typeLabel={Q4_META.typeLabel}
      instruction={Q4_META.prompt}
      maxScore={Q4_META.maxScore}
      icon={<ListChecks className="h-4.5 w-4.5" />}
      isComplete={isComplete}
      isSubmitted={isSubmitted}
      scoreDetail={scoreDetail}
      explanation={Q4_META.explanation}
    >
      <div
        role="radiogroup"
        aria-label={Q4_META.prompt}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {Q4_OPTIONS.map((option) => {
          const isSelected = selectedOption === option.key;
          const isCorrectOption = option.key === Q4_META.correctOption;

          let cardClasses =
            'border-[#CFE0D5] bg-white text-[#12281D] hover:border-[#1B5A3D] hover:bg-[#F6FBF8]';
          let keyClasses =
            'bg-[#EDF5F0] text-[#14452F] border border-[#CFE2D5]';
          let statusCue: { label: string; tone: 'correct' | 'incorrect' } | null =
            null;

          if (!isSubmitted && isSelected) {
            cardClasses =
              'border-[#14452F] bg-[#EBF6EF] text-[#0D2B1D] ring-1 ring-[#14452F]';
            keyClasses = 'bg-[#14452F] text-white border border-[#14452F]';
          } else if (isSubmitted) {
            if (isCorrectOption) {
              cardClasses = 'border-[#2E9B59] bg-[#ECFDF3] text-[#0E3A20]';
              keyClasses = 'bg-[#15803D] text-white border border-[#15803D]';
              statusCue = {
                label: isSelected ? 'Chính xác' : 'Đáp án đúng',
                tone: 'correct',
              };
            } else if (isSelected && !isCorrectOption) {
              cardClasses = 'border-[#DC6868] bg-[#FEF2F2] text-[#5C1414]';
              keyClasses = 'bg-[#B91C1C] text-white border border-[#B91C1C]';
              statusCue = {
                label: 'Chưa đúng',
                tone: 'incorrect',
              };
            } else {
              cardClasses = 'border-[#E3ECE6] bg-[#FAFDFB] text-[#60796C]';
              keyClasses =
                'bg-[#F1F6F3] text-[#6E8679] border border-[#DDE7E1]';
            }
          }

          return (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isSubmitted}
              onClick={() => handleClick(option.key)}
              className={`interactive-transition flex min-h-[58px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                isSubmitted
                  ? 'cursor-default'
                  : 'cursor-pointer active:scale-[0.99]'
              } ${cardClasses}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold ${keyClasses}`}
                >
                  {option.key}
                </span>
                <span className="text-[15px] sm:text-base font-medium tabular-nums">
                  {option.text}
                </span>
              </div>

              {statusCue && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    statusCue.tone === 'correct'
                      ? 'text-[#15803D]'
                      : 'text-[#B91C1C]'
                  }`}
                >
                  {statusCue.tone === 'correct' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{statusCue.label}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </QuestionCardShell>
  );
}
