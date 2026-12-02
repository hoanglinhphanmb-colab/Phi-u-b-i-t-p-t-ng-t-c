import { useState } from 'react';
import {
  CheckCircle2,
  PenLine,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  Q6_META,
  Q6_SENTENCES,
  Q6_WORD_BANK,
} from '../../data/worksheet01Data';
import type { Q6BlankId, QuestionScoreDetail } from '../../types/worksheet';
import { getWordFromTokenId } from '../../utils/grading';
import { QuestionCardShell } from './QuestionCardShell';

interface Question6FillBlanksProps {
  blanks: Partial<Record<Q6BlankId, string>>;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  canInteract: boolean;
  onRequireStudentInfo: () => void;
  onSetBlank: (blankId: Q6BlankId, tokenId: string | null) => void;
  onClearAll: () => void;
}

export function Question6FillBlanks({
  blanks,
  isSubmitted,
  scoreDetail,
  canInteract,
  onRequireStudentInfo,
  onSetBlank,
  onClearAll,
}: Question6FillBlanksProps) {
  const [selectedBlankId, setSelectedBlankId] = useState<Q6BlankId | null>(null);

  const usedTokenIds = new Set(
    Object.values(blanks).filter((id): id is string => Boolean(id))
  );

  const filledCount = Q6_SENTENCES.filter((s) => Boolean(blanks[s.id])).length;
  const isComplete = filledCount === Q6_SENTENCES.length;

  const firstEmptyBlank =
    Q6_SENTENCES.find((s) => !blanks[s.id])?.id ?? null;
  const activeTargetBlank = selectedBlankId ?? firstEmptyBlank;

  const handleWordClick = (tokenId: string) => {
    if (isSubmitted || usedTokenIds.has(tokenId)) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }

    const target = activeTargetBlank;
    if (!target) return;

    onSetBlank(target, tokenId);

    // Move focus to the next remaining empty blank automatically
    const nextEmpty = Q6_SENTENCES.find(
      (s) => s.id !== target && !blanks[s.id]
    );
    setSelectedBlankId(nextEmpty ? nextEmpty.id : null);
  };

  const handleBlankClick = (blankId: Q6BlankId) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }

    if (blanks[blankId]) {
      // Remove current word so student can pick another
      onSetBlank(blankId, null);
      setSelectedBlankId(blankId);
    } else {
      setSelectedBlankId(blankId);
    }
  };

  return (
    <QuestionCardShell
      id="cau-6"
      questionNumber={6}
      title={Q6_META.title}
      typeLabel={Q6_META.typeLabel}
      instruction={Q6_META.instruction}
      maxScore={Q6_META.maxScore}
      icon={<PenLine className="h-4.5 w-4.5" />}
      isComplete={isComplete}
      isSubmitted={isSubmitted}
      scoreDetail={scoreDetail}
      explanation={Q6_META.explanation}
    >
      {/* Word Bank */}
      <div className="rounded-xl border border-[#CEE1D5] bg-[#F5FAF6] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <p className="text-xs sm:text-[13px] font-semibold text-[#14452F]">
            Ngân hàng từ (nhấn vào từ để điền vào ô trống đang chọn)
          </p>

          {!isSubmitted && filledCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedBlankId('a');
                onClearAll();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5A3D] hover:text-[#0E3120] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Làm lại Câu 6</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2.5">
          {Q6_WORD_BANK.map((token, idx) => {
            const isUsed = usedTokenIds.has(token.id);
            return (
              <button
                key={token.id}
                type="button"
                disabled={isSubmitted || isUsed}
                onClick={() => handleWordClick(token.id)}
                aria-label={`Từ "${token.word}" (thẻ số ${idx + 1})${isUsed ? ' — đã sử dụng' : ''}`}
                className={`interactive-transition inline-flex min-h-[42px] items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                  isUsed
                    ? 'border-dashed border-[#CBDCD1] bg-[#EDF3EF] text-[#8DA497] line-through cursor-not-allowed'
                    : isSubmitted
                      ? 'border-[#DCE7E0] bg-white text-[#6C8477] cursor-default'
                      : 'border-[#1B5A3D] bg-white text-[#14452F] hover:bg-[#14452F] hover:text-white cursor-pointer active:scale-[0.98]'
                }`}
              >
                {token.word}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentences with interactive blanks */}
      <div className="mt-4 space-y-3">
        {Q6_SENTENCES.map((sentence) => {
          const tokenId = blanks[sentence.id];
          const placedWord = getWordFromTokenId(tokenId);
          const isTarget = !isSubmitted && activeTargetBlank === sentence.id;
          const isCorrect =
            isSubmitted && placedWord === sentence.correctWord;

          let blankClass =
            'border-dashed border-[#8DB59D] bg-[#F7FBF8] text-[#668474] hover:border-[#14452F]';

          if (!isSubmitted) {
            if (placedWord) {
              blankClass =
                'border-solid border-[#14452F] bg-[#E8F5EC] text-[#0E3320] hover:bg-[#DCEEE2]';
            } else if (isTarget) {
              blankClass =
                'border-solid border-[#14452F] bg-[#EDF7F1] text-[#14452F] ring-2 ring-[#14452F]/20';
            }
          } else {
            blankClass = isCorrect
              ? 'border-solid border-[#15803D] bg-[#ECFDF3] text-[#14532D]'
              : 'border-solid border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]';
          }

          return (
            <div
              key={sentence.id}
              className={`rounded-xl border px-4 py-3.5 transition-colors ${
                isSubmitted
                  ? isCorrect
                    ? 'border-[#86EFAC] bg-[#F4FDF7]'
                    : 'border-[#FECACA] bg-[#FEF7F7]'
                  : isTarget
                    ? 'border-[#1B5A3D] bg-white'
                    : 'border-[#D5E3DA] bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[15px] sm:text-base leading-relaxed text-[#12281D]">
                <span className="font-semibold text-[#14452F] mr-1">
                  {sentence.label}:
                </span>
                <span>{sentence.beforeBlank}</span>

                <button
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleBlankClick(sentence.id)}
                  aria-label={`${sentence.label}, ô trống${placedWord ? ` đang điền "${placedWord}" — nhấn để bỏ từ` : ' — nhấn để chọn vị trí điền'}`}
                  className={`interactive-transition inline-flex min-h-[38px] min-w-[126px] items-center justify-center gap-1.5 rounded-lg border-2 px-3 py-1 text-sm sm:text-[15px] font-bold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                    isSubmitted ? 'cursor-default' : 'cursor-pointer'
                  } ${blankClass}`}
                >
                  <span>{placedWord ?? 'Chọn từ...'}</span>
                  {!isSubmitted && placedWord && (
                    <X
                      className="h-3.5 w-3.5 shrink-0 opacity-75"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <span>{sentence.afterBlank}</span>
              </div>

              {isSubmitted && (
                <div className="mt-2 flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2
                        className="h-4 w-4 text-[#15803D] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[#15803D]">
                        Chính xác (+0,5 điểm)
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle
                        className="h-4 w-4 text-[#B91C1C] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-[#B91C1C]">
                        Chưa chính xác · Đáp án đúng:{' '}
                        <strong className="underline underline-offset-2">
                          {sentence.correctWord}
                        </strong>
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </QuestionCardShell>
  );
}
