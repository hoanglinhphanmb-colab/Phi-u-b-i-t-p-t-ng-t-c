import type { RefObject } from 'react';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';

interface StudentInfoBarProps {
  studentName: string;
  studentClass: string;
  onNameChange: (value: string) => void;
  onClassChange: (value: string) => void;
  isSubmitted: boolean;
  showValidationError: boolean;
  currentAttemptNumber: number;
  nameInputRef: RefObject<HTMLInputElement | null>;
  classInputRef: RefObject<HTMLInputElement | null>;
}

export function StudentInfoBar({
  studentName,
  studentClass,
  onNameChange,
  onClassChange,
  isSubmitted,
  showValidationError,
  currentAttemptNumber,
  nameInputRef,
  classInputRef,
}: StudentInfoBarProps) {
  const missingName = studentName.trim().length === 0;
  const missingClass = studentClass.trim().length === 0;
  const isReady = !missingName && !missingClass;

  return (
    <section
      id="thong-tin-hoc-sinh"
      aria-label="Thông tin học sinh"
      className="scroll-mt-20 border-b border-[#D8E6DD] bg-[#F5FAF6] px-5 py-5 sm:px-8 lg:px-10"
    >
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-5 items-start">
        <div className="sm:col-span-6">
          <label
            htmlFor="student-name"
            className="block text-[13px] font-semibold text-[#1A432F] mb-1.5"
          >
            Họ và tên học sinh{' '}
            <span className="text-[#B91C1C]" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={nameInputRef}
            id="student-name"
            type="text"
            value={studentName}
            disabled={isSubmitted}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Nhập họ và tên của em (bắt buộc)..."
            autoComplete="name"
            aria-invalid={showValidationError && missingName}
            className={`worksheet-input w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-[#11221A] placeholder:text-[#7D9788] focus:outline-none focus:ring-2 disabled:bg-[#EFF5F1] disabled:text-[#3A5446] ${
              showValidationError && missingName
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                : 'border-[#C5DBC9] focus:border-[#14452F] focus:ring-[#14452F]/15'
            }`}
          />
          {showValidationError && missingName && (
            <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
              Vui lòng nhập họ và tên trước khi làm bài.
            </p>
          )}
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="student-class"
            className="block text-[13px] font-semibold text-[#1A432F] mb-1.5"
          >
            Lớp{' '}
            <span className="text-[#B91C1C]" aria-hidden="true">
              *
            </span>
          </label>
          <input
            ref={classInputRef}
            id="student-class"
            type="text"
            value={studentClass}
            disabled={isSubmitted}
            onChange={(e) => onClassChange(e.target.value)}
            placeholder="Ví dụ: 9A1"
            aria-invalid={showValidationError && missingClass}
            className={`worksheet-input w-full min-h-[44px] rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-[#11221A] placeholder:text-[#7D9788] focus:outline-none focus:ring-2 disabled:bg-[#EFF5F1] disabled:text-[#3A5446] ${
              showValidationError && missingClass
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                : 'border-[#C5DBC9] focus:border-[#14452F] focus:ring-[#14452F]/15'
            }`}
          />
          {showValidationError && missingClass && (
            <p className="mt-1.5 text-xs font-medium text-[#B91C1C]">
              Vui lòng nhập lớp.
            </p>
          )}
        </div>

        <div className="sm:col-span-3 sm:pt-6 flex flex-col sm:items-end justify-center gap-1">
          {isSubmitted ? (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#14452F]">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Đã nộp bài · Lượt {currentAttemptNumber}</span>
            </span>
          ) : isReady ? (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Đã sẵn sàng làm bài</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#B45309]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Nhập họ tên và lớp trước khi làm</span>
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
