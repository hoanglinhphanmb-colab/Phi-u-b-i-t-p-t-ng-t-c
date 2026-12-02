import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle2, Link2, RotateCcw, X, XCircle } from 'lucide-react';
import {
  Q2_LEFT_ITEMS,
  Q2_META,
  Q2_RIGHT_ITEMS,
} from '../../data/worksheet01Data';
import type {
  Q2LeftId,
  Q2RightId,
  QuestionScoreDetail,
} from '../../types/worksheet';
import { QuestionCardShell } from './QuestionCardShell';

interface Question2MatchingProps {
  matches: Partial<Record<Q2LeftId, Q2RightId>>;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  canInteract: boolean;
  onRequireStudentInfo: () => void;
  onConnect: (leftId: Q2LeftId, rightId: Q2RightId) => void;
  onDisconnect: (leftId: Q2LeftId) => void;
  onClearAll: () => void;
}

interface LineGeometry {
  leftId: Q2LeftId;
  rightId: Q2RightId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  isCorrect: boolean;
}

export function Question2Matching({
  matches,
  isSubmitted,
  scoreDetail,
  canInteract,
  onRequireStudentInfo,
  onConnect,
  onDisconnect,
  onClearAll,
}: Question2MatchingProps) {
  const [activeLeftId, setActiveLeftId] = useState<Q2LeftId | null>(null);
  const [lines, setLines] = useState<LineGeometry[]>([]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftAnchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rightAnchorRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const matchedCount = Q2_LEFT_ITEMS.filter((i) => Boolean(matches[i.id])).length;
  const isComplete = matchedCount === Q2_LEFT_ITEMS.length;

  const findLeftForRight = (rightId: Q2RightId) =>
    Q2_LEFT_ITEMS.find((item) => matches[item.id] === rightId);

  const recomputeLines = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();

    const nextLines: LineGeometry[] = [];
    for (const leftItem of Q2_LEFT_ITEMS) {
      const rightId = matches[leftItem.id];
      if (!rightId) continue;

      const leftDot = leftAnchorRefs.current[leftItem.id];
      const rightDot = rightAnchorRefs.current[rightId];
      if (!leftDot || !rightDot) continue;

      const lRect = leftDot.getBoundingClientRect();
      const rRect = rightDot.getBoundingClientRect();

      nextLines.push({
        leftId: leftItem.id,
        rightId,
        x1: lRect.left + lRect.width / 2 - containerRect.left,
        y1: lRect.top + lRect.height / 2 - containerRect.top,
        x2: rRect.left + rRect.width / 2 - containerRect.left,
        y2: rRect.top + rRect.height / 2 - containerRect.top,
        color: leftItem.color,
        isCorrect: rightId === leftItem.correctRightId,
      });
    }

    setLines(nextLines);
  }, [matches]);

  useLayoutEffect(() => {
    recomputeLines();
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      recomputeLines();
    });
    observer.observe(container);
    window.addEventListener('resize', recomputeLines);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', recomputeLines);
    };
  }, [recomputeLines, isSubmitted]);

  const handleLeftClick = (leftId: Q2LeftId) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleRightClick = (rightId: Q2RightId) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    if (activeLeftId) {
      onConnect(activeLeftId, rightId);
      setActiveLeftId(null);
      return;
    }
    // If right item is already connected and user taps it with no left selected, allow clearing or selecting its paired left
    const linkedLeft = findLeftForRight(rightId);
    if (linkedLeft) {
      setActiveLeftId(linkedLeft.id);
    }
  };

  return (
    <QuestionCardShell
      id="cau-2"
      questionNumber={2}
      title={Q2_META.title}
      typeLabel={Q2_META.typeLabel}
      instruction={Q2_META.instruction}
      maxScore={Q2_META.maxScore}
      icon={<Link2 className="h-4.5 w-4.5" />}
      isComplete={isComplete}
      isSubmitted={isSubmitted}
      scoreDetail={scoreDetail}
      explanation={Q2_META.explanation}
    >
      {/* Toolbar hint */}
      {!isSubmitted && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-[#4E6B5B]">
          <span>
            {activeLeftId ? (
              <>
                Đang chọn mục <strong className="text-[#14452F]">{activeLeftId}</strong> ở
                Cột A — nhấn một mục ở Cột B để tạo đường nối.
              </>
            ) : (
              'Nhấn chọn một mục ở Cột A, sau đó nhấn mục tương ứng ở Cột B để nối.'
            )}
          </span>

          {matchedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setActiveLeftId(null);
                onClearAll();
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1B5A3D] hover:text-[#0E3120] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xoá tất cả đường nối</span>
            </button>
          )}
        </div>
      )}

      {/* Two parallel columns with live SVG connector lines */}
      <div
        ref={containerRef}
        className="relative rounded-xl border border-[#D4E3D9] bg-[#FAFDFB] p-3 sm:p-5"
      >
        {/* Column headings */}
        <div className="grid grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_76px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)] mb-3">
          <div className="text-xs sm:text-[13px] font-bold text-[#14452F]">
            Cột A · Hoạt động
          </div>
          <div aria-hidden="true" />
          <div className="text-xs sm:text-[13px] font-bold text-[#14452F]">
            Cột B · Nội dung tương ứng
          </div>
        </div>

        {/* SVG overlay for smooth colored Bezier curves */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          {lines.map((line) => {
            const dx = Math.max(24, (line.x2 - line.x1) * 0.48);
            const pathD = `M ${line.x1} ${line.y1} C ${line.x1 + dx} ${line.y1}, ${line.x2 - dx} ${line.y2}, ${line.x2} ${line.y2}`;
            const strokeColor = isSubmitted
              ? line.isCorrect
                ? '#15803D'
                : '#DC2626'
              : line.color;

            return (
              <g key={`${line.leftId}-${line.rightId}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={5.5}
                  strokeLinecap="round"
                  opacity={0.85}
                />
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={2.75}
                  strokeLinecap="round"
                  strokeDasharray={isSubmitted && !line.isCorrect ? '6 4' : undefined}
                />
              </g>
            );
          })}
        </svg>

        {/* Parallel rows grid */}
        <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_76px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)] items-stretch">
          {/* Column A */}
          <div className="flex flex-col justify-between gap-3">
            {Q2_LEFT_ITEMS.map((item) => {
              const matchedRight = matches[item.id];
              const isSelected = activeLeftId === item.id;
              const isCorrect =
                isSubmitted && matchedRight === item.correctRightId;
              const isWrong = isSubmitted && !isCorrect;

              let borderColor = '#CFE0D5';
              let bgColor = '#FFFFFF';
              if (isSubmitted) {
                borderColor = isCorrect ? '#86EFAC' : '#FECACA';
                bgColor = isCorrect ? '#ECFDF3' : '#FEF2F2';
              } else if (isSelected) {
                borderColor = '#14452F';
                bgColor = '#E7F4EC';
              } else if (matchedRight) {
                borderColor = item.borderTint;
                bgColor = item.bgTint;
              }

              return (
                <div key={item.id} className="relative flex items-center">
                  <button
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleLeftClick(item.id)}
                    style={{
                      borderColor,
                      backgroundColor: bgColor,
                    }}
                    className={`interactive-transition w-full min-h-[60px] rounded-xl border px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                      isSubmitted ? 'cursor-default' : 'cursor-pointer'
                    } ${isSelected ? 'ring-2 ring-[#14452F]/25' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-1.5 sm:gap-2 pr-1">
                      <div className="flex items-start gap-2 min-w-0">
                        <span
                          style={{
                            backgroundColor: isSubmitted
                              ? isCorrect
                                ? '#15803D'
                                : '#B91C1C'
                              : matchedRight || isSelected
                                ? item.color
                                : '#14452F',
                          }}
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold text-white"
                        >
                          {item.id}
                        </span>
                        <span className="text-xs sm:text-sm font-medium leading-snug text-[#11261B]">
                          {item.text}
                        </span>
                      </div>

                      {!isSubmitted && matchedRight && (
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={`Xoá nối của mục ${item.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDisconnect(item.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              e.stopPropagation();
                              onDisconnect(item.id);
                            }
                          }}
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/80 text-[#4E6B5B] hover:bg-white hover:text-[#B91C1C] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    {/* Paired label or post-submit verdict */}
                    {(matchedRight || isSubmitted) && (
                      <div className="mt-1.5 pl-8 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-semibold">
                        {matchedRight && (
                          <span
                            style={{
                              color: isSubmitted
                                ? isCorrect
                                  ? '#15803D'
                                  : '#B91C1C'
                                : item.color,
                            }}
                            className="font-mono tabular-nums"
                          >
                            Nối: {item.id} – {matchedRight}
                          </span>
                        )}

                        {isSubmitted && isCorrect && (
                          <span className="inline-flex items-center gap-1 text-[#15803D]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đúng</span>
                          </span>
                        )}

                        {isSubmitted && isWrong && (
                          <span className="inline-flex items-center gap-1 text-[#B91C1C]">
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đúng: {item.id} – {item.correctRightId}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </button>

                  {/* Right anchor dot */}
                  <span
                    ref={(el) => {
                      leftAnchorRefs.current[item.id] = el;
                    }}
                    aria-hidden="true"
                    style={{
                      backgroundColor: matchedRight
                        ? isSubmitted
                          ? isCorrect
                            ? '#15803D'
                            : '#DC2626'
                          : item.color
                        : isSelected
                          ? '#14452F'
                          : '#FFFFFF',
                      borderColor: matchedRight
                        ? isSubmitted
                          ? isCorrect
                            ? '#15803D'
                            : '#DC2626'
                          : item.color
                        : '#89A896',
                    }}
                    className="absolute -right-1.5 h-3 w-3 rounded-full border-2"
                  />
                </div>
              );
            })}
          </div>

          {/* Center SVG corridor */}
          <div aria-hidden="true" />

          {/* Column B */}
          <div className="flex flex-col justify-between gap-3">
            {Q2_RIGHT_ITEMS.map((rightItem) => {
              const linkedLeft = findLeftForRight(rightItem.id);
              const isTargetHighlight = !isSubmitted && activeLeftId !== null;
              const isCorrectLink =
                isSubmitted &&
                linkedLeft !== undefined &&
                linkedLeft.correctRightId === rightItem.id;
              const isWrongLink =
                isSubmitted &&
                linkedLeft !== undefined &&
                linkedLeft.correctRightId !== rightItem.id;

              let borderColor = '#CFE0D5';
              let bgColor = '#FFFFFF';
              if (isSubmitted) {
                if (isCorrectLink) {
                  borderColor = '#86EFAC';
                  bgColor = '#ECFDF3';
                } else if (isWrongLink) {
                  borderColor = '#FECACA';
                  bgColor = '#FEF2F2';
                }
              } else if (linkedLeft) {
                borderColor = linkedLeft.borderTint;
                bgColor = linkedLeft.bgTint;
              } else if (isTargetHighlight) {
                borderColor = '#2A7A53';
                bgColor = '#F3FAF5';
              }

              return (
                <div key={rightItem.id} className="relative flex items-center">
                  {/* Left anchor dot */}
                  <span
                    ref={(el) => {
                      rightAnchorRefs.current[rightItem.id] = el;
                    }}
                    aria-hidden="true"
                    style={{
                      backgroundColor: linkedLeft
                        ? isSubmitted
                          ? isCorrectLink
                            ? '#15803D'
                            : '#DC2626'
                          : linkedLeft.color
                        : isTargetHighlight
                          ? '#1B5A3D'
                          : '#FFFFFF',
                      borderColor: linkedLeft
                        ? isSubmitted
                          ? isCorrectLink
                            ? '#15803D'
                            : '#DC2626'
                          : linkedLeft.color
                        : '#89A896',
                    }}
                    className="absolute -left-1.5 h-3 w-3 rounded-full border-2"
                  />

                  <button
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleRightClick(rightItem.id)}
                    style={{
                      borderColor,
                      backgroundColor: bgColor,
                    }}
                    className={`interactive-transition w-full min-h-[60px] rounded-xl border px-2.5 py-2.5 sm:px-3.5 sm:py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                      isSubmitted
                        ? 'cursor-default'
                        : isTargetHighlight
                          ? 'cursor-pointer hover:ring-2 hover:ring-[#1B5A3D]/25'
                          : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-2 pl-1">
                      <span
                        style={{
                          backgroundColor: linkedLeft
                            ? isSubmitted
                              ? isCorrectLink
                                ? '#15803D'
                                : '#B91C1C'
                              : linkedLeft.color
                            : '#EDF5F0',
                          color: linkedLeft ? '#FFFFFF' : '#14452F',
                        }}
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold"
                      >
                        {rightItem.id}
                      </span>
                      <span className="text-xs sm:text-sm font-medium leading-snug text-[#11261B]">
                        {rightItem.text}
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </QuestionCardShell>
  );
}
