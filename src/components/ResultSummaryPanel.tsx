import {
  CheckCircle2,
  Database,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { SubmissionRecord, WorksheetGradeResult } from '../types/worksheet';
import {
  formatComponentScore,
  formatDateTimeVi,
  formatTotalScore,
} from '../utils/grading';

interface ResultSummaryPanelProps {
  gradeResult: WorksheetGradeResult;
  submission: SubmissionRecord;
  isFirestoreConnected: boolean;
  onStartNewAttempt: () => void;
}

export function ResultSummaryPanel({
  gradeResult,
  submission,
  isFirestoreConnected,
  onStartNewAttempt,
}: ResultSummaryPanelProps) {
  const details = [
    { label: 'Câu 1 · Kéo thả nhân tố', detail: gradeResult.q1 },
    { label: 'Câu 2 · Nối hoạt động', detail: gradeResult.q2 },
    { label: 'Câu 3 · Xếp loại vùng', detail: gradeResult.q3 },
    { label: 'Câu 4 · Trắc nghiệm 2024', detail: gradeResult.q4 },
    { label: 'Câu 5 · Đúng/Sai thuỷ sản', detail: gradeResult.q5 },
    { label: 'Câu 6 · Điền khuyết', detail: gradeResult.q6 },
  ];

  return (
    <section
      id="ket-qua-nop-bai"
      aria-labelledby="result-summary-title"
      className="scroll-mt-20 border-t border-[#CBE0D3] bg-[#F3FAF5] px-5 py-7 sm:px-8 sm:py-8 lg:px-10"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs sm:text-[13px] font-semibold text-[#1B5A3D]">
            Kết quả chấm điểm tự động · Lượt làm số {submission.attemptNumber}
          </p>
          <h2
            id="result-summary-title"
            className="mt-1 font-serif text-xl sm:text-2xl font-bold text-[#0E2C1D]"
          >
            {submission.studentName} · Lớp {submission.studentClass}
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] text-[#4C6959] tabular-nums">
            Thời gian nộp: {formatDateTimeVi(submission.submittedAt)} · Mã phiếu:{' '}
            <span className="font-mono">{submission.worksheetCode}</span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="interactive-transition inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#C2D8CA] bg-white px-4 py-2 text-sm font-semibold text-[#18442F] hover:bg-[#EAF4ED] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>In phiếu kết quả</span>
          </button>

          <button
            type="button"
            onClick={onStartNewAttempt}
            className="interactive-transition inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Làm lại (Lượt mới)</span>
          </button>
        </div>
      </div>

      {/* Main Scoreboard */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#1B5A3D] bg-[#14452F] px-5 py-4 text-white">
          <p className="text-xs font-medium text-[#C8E6D3]">
            Tổng điểm (thang 10)
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold tabular-nums tracking-tight text-white">
            {formatTotalScore(gradeResult.finalScore)}
            <span className="text-base font-normal text-[#B5DCC3]">
              {' '}
              / 10 điểm
            </span>
          </p>
          <p className="mt-1 text-xs text-[#C8E6D3] tabular-nums">
            Tổng điểm thành phần: {formatComponentScore(gradeResult.rawTotal)}đ
          </p>
        </div>

        <div className="rounded-xl border border-[#C6E5D0] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#4D6A5B]">Số ý đúng</p>
          <p className="mt-1.5 flex items-baseline gap-2 font-mono text-2xl sm:text-[28px] font-bold tabular-nums text-[#15803D]">
            <CheckCircle2 className="h-5 w-5 self-center shrink-0" aria-hidden="true" />
            <span>
              {gradeResult.correctItems}
              <span className="text-base font-normal text-[#688475]">
                {' '}
                / {gradeResult.totalItems} ý
              </span>
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-[#E5CACA] bg-white px-5 py-4">
          <p className="text-xs font-medium text-[#4D6A5B]">Số ý sai</p>
          <p className="mt-1.5 flex items-baseline gap-2 font-mono text-2xl sm:text-[28px] font-bold tabular-nums text-[#B91C1C]">
            <XCircle className="h-5 w-5 self-center shrink-0" aria-hidden="true" />
            <span>
              {gradeResult.incorrectItems}
              <span className="text-base font-normal text-[#688475]">
                {' '}
                / {gradeResult.totalItems} ý
              </span>
            </span>
          </p>
        </div>
      </div>

      {/* Per-question score breakdown */}
      <div className="mt-5 overflow-x-auto rounded-xl border border-[#D4E4D9] bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E3EFE7] bg-[#F4FAF6] text-xs font-semibold text-[#335342]">
              <th className="py-2.5 px-4">Câu hỏi</th>
              <th className="py-2.5 px-4">Số ý đúng</th>
              <th className="py-2.5 px-4 text-right">Điểm đạt được</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAF2EC] text-sm">
            {details.map(({ label, detail }) => (
              <tr key={detail.questionNumber}>
                <td className="py-2.5 px-4 font-medium text-[#12281D]">
                  {label}
                </td>
                <td className="py-2.5 px-4 font-mono tabular-nums text-[#3E5C4C]">
                  {detail.correctItems} / {detail.totalItems} ý
                </td>
                <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums text-[#14452F]">
                  {formatComponentScore(detail.rawScore)} /{' '}
                  {formatComponentScore(detail.maxScore)}đ
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Honest storage note */}
      <p className="mt-4 flex items-start gap-2 text-xs sm:text-[13px] text-[#476455]">
        <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5A3D]" aria-hidden="true" />
        <span>
          {isFirestoreConnected
            ? 'Kết quả bài làm đã được lưu trực tuyến vào Firebase Firestore.'
            : 'Chế độ Demo: Kết quả lượt nộp này đã được ghi nhận trong bộ nhớ phiên hiện tại để xem ở trang Quản lí giáo viên (không lưu vào localStorage). Để lưu trực tuyến lâu dài giữa các máy, giáo viên kết nối Firebase Firestore ở bước tiếp theo.'}
        </span>
      </p>
    </section>
  );
}
