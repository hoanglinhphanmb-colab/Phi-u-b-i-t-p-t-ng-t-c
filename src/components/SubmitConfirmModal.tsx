import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { IncompleteQuestionInfo } from '../types/worksheet';

interface SubmitConfirmModalProps {
  isOpen: boolean;
  studentName: string;
  studentClass: string;
  incompleteList: IncompleteQuestionInfo[];
  onClose: () => void;
  onJumpToQuestion: (questionNumber: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onConfirmSubmit: () => void;
}

export function SubmitConfirmModal({
  isOpen,
  studentName,
  studentClass,
  incompleteList,
  onClose,
  onJumpToQuestion,
  onConfirmSubmit,
}: SubmitConfirmModalProps) {
  if (!isOpen) return null;

  const hasIncomplete = incompleteList.length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2418]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#CFE0D5] bg-white shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E4EFE8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {hasIncomplete ? (
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
            )}
            <h3
              id="submit-modal-title"
              className="font-serif text-lg font-bold text-[#0F2A1D]"
            >
              {hasIncomplete
                ? 'Kiểm tra lại trước khi nộp bài'
                : 'Xác nhận nộp phiếu học tập'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#547060] hover:bg-[#EDF5F0] hover:text-[#14452F] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-sm leading-relaxed text-[#2C4739]">
          <div className="rounded-xl border border-[#DCE8E0] bg-[#F5FAF6] px-4 py-3 text-[13px]">
            <span className="text-[#506E5E]">Học sinh: </span>
            <strong className="text-[#14452F]">{studentName.trim()}</strong>
            <span aria-hidden="true" className="mx-2 text-[#9AB5A6]">
              ·
            </span>
            <span className="text-[#506E5E]">Lớp: </span>
            <strong className="text-[#14452F]">
              {studentClass.trim().toUpperCase()}
            </strong>
          </div>

          {hasIncomplete ? (
            <>
              <p>
                Em vẫn còn{' '}
                <strong className="text-[#B45309]">
                  {incompleteList.length} câu chưa hoàn thành đầy đủ
                </strong>
                . Em nên quay lại hoàn thiện trước khi nộp bài:
              </p>

              <ul className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {incompleteList.map((item) => (
                  <li
                    key={item.questionNumber}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#F3DFA8] bg-[#FFFBEB] px-3.5 py-2.5 text-xs sm:text-[13px]"
                  >
                    <div>
                      <span className="font-bold text-[#92400E]">
                        Câu {item.questionNumber}:
                      </span>{' '}
                      <span className="text-[#78350F]">
                        {item.missingSummary}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToQuestion(item.questionNumber);
                      }}
                      className="font-semibold text-[#14452F] underline underline-offset-2 hover:text-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Làm ngay
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              Em đã hoàn thành đầy đủ cả <strong>6/6 câu hỏi</strong>. Sau khi
              xác nhận nộp bài, hệ thống sẽ tự động chấm điểm trên thang 10 và
              hiển thị đáp án chi tiết. Bài đã nộp sẽ không thể chỉnh sửa.
            </p>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 border-t border-[#E4EFE8] bg-[#FAFDFB] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="interactive-transition inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#C6DACD] bg-white px-4 py-2 text-sm font-semibold text-[#18442F] hover:bg-[#F0F7F2] cursor-pointer whitespace-nowrap shrink-0"
          >
            {hasIncomplete ? 'Quay lại làm tiếp' : 'Kiểm tra lại'}
          </button>

          <button
            type="button"
            onClick={onConfirmSubmit}
            className="interactive-transition inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#14452F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0"
          >
            {hasIncomplete ? 'Vẫn nộp bài' : 'Xác nhận nộp bài'}
          </button>
        </div>
      </div>
    </div>
  );
}
