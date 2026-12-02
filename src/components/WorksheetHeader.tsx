import { useState } from 'react';
import { Trees } from 'lucide-react';
import { WORKSHEET_INFO } from '../data/worksheet01Data';

export function WorksheetHeader() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="de-bai"
      className="relative overflow-hidden border-b border-[#D8E6DD]"
    >
      {/* Top printed masthead band */}
      <div className="h-1.5 w-full bg-[#14452F]" aria-hidden="true" />

      <div className="px-5 py-6 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        {/* Clean unboxed institutional metadata line */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] text-[#456152] pb-3.5 border-b border-[#E5EFE8]">
          <span className="font-semibold text-[#14452F]">
            Môn: {WORKSHEET_INFO.subject}
          </span>
          <span aria-hidden="true" className="text-[#9AB5A6]">
            ·
          </span>
          <span>
            Mã phiếu:{' '}
            <span className="font-mono font-medium tabular-nums text-[#14452F]">
              {WORKSHEET_INFO.worksheetCode}
            </span>
          </span>
          <span aria-hidden="true" className="text-[#9AB5A6]">
            ·
          </span>
          <span className="tabular-nums">
            {WORKSHEET_INFO.totalQuestions} câu tương tác · Thang điểm{' '}
            {WORKSHEET_INFO.maxTotalScore}
          </span>
        </div>

        {/* Balanced 2-column masthead with forest illustration */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            <div className="space-y-2">
              <p className="text-sm font-bold tracking-tight text-[#1B5A3D]">
                {WORKSHEET_INFO.lessonTitle}
              </p>

              <h1 className="font-serif text-xl sm:text-2xl lg:text-[28px] font-bold leading-[1.28] tracking-tight text-[#0D2B1D]">
                {WORKSHEET_INFO.worksheetName}
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#3D5749] max-w-2xl">
                Hoàn thành 6 nhiệm vụ tương tác bên dưới (kéo thả, nối cặp, xếp
                loại, trắc nghiệm, đúng/sai và điền khuyết), sau đó nhấn{' '}
                <strong className="font-semibold text-[#14452F]">
                  Nộp bài
                </strong>{' '}
                để hệ thống chấm điểm tự động và hiển thị đáp án chi tiết.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-[13px] text-[#486556] pt-1">
              <span>Câu 1: 1,5đ</span>
              <span aria-hidden="true" className="text-[#A8C0B2]">
                ·
              </span>
              <span>Câu 2: 1,5đ</span>
              <span aria-hidden="true" className="text-[#A8C0B2]">
                ·
              </span>
              <span>Câu 3: 2đ</span>
              <span aria-hidden="true" className="text-[#A8C0B2]">
                ·
              </span>
              <span>Câu 4: 1,5đ</span>
              <span aria-hidden="true" className="text-[#A8C0B2]">
                ·
              </span>
              <span>Câu 5: 2đ</span>
              <span aria-hidden="true" className="text-[#A8C0B2]">
                ·
              </span>
              <span>Câu 6: 1,5đ</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="relative h-48 sm:h-56 lg:h-full w-full overflow-hidden rounded-xl border border-[#D4E3D9] bg-[#EAF4ED]">
              {!imgError ? (
                <img
                  src={WORKSHEET_INFO.heroImagePath}
                  alt={WORKSHEET_INFO.heroImageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E4F2E8] via-[#F2F8F4] to-[#D6EAD9] p-6 text-center text-[#1B5A3D]">
                  <Trees className="h-10 w-10 stroke-[1.6]" aria-hidden="true" />
                  <p className="text-sm font-medium text-[#14452F]">
                    Minh hoạ tài nguyên rừng Việt Nam
                  </p>
                </div>
              )}
              <figcaption className="sr-only">
                {WORKSHEET_INFO.heroImageAlt}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
