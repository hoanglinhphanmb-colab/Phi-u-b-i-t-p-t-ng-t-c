import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Fish,
  GripVertical,
  Layers,
  RotateCcw,
  Trees,
  X,
  XCircle,
} from 'lucide-react';
import {
  Q3_CARDS,
  Q3_GROUPS,
  Q3_META,
  type Q3Card,
} from '../../data/worksheet01Data';
import type { Q3GroupId, QuestionScoreDetail } from '../../types/worksheet';
import { QuestionCardShell } from './QuestionCardShell';

interface Question3ClassifyProps {
  orderedCards: Q3Card[];
  assignments: Record<string, Q3GroupId>;
  isSubmitted: boolean;
  scoreDetail?: QuestionScoreDetail;
  canInteract: boolean;
  onRequireStudentInfo: () => void;
  onAssignCard: (cardId: string, groupId: Q3GroupId | null) => void;
  onClearAll: () => void;
}

interface ActiveDragState {
  cardId: string;
  text: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  isDragging: boolean;
}

export function Question3Classify({
  orderedCards,
  assignments,
  isSubmitted,
  scoreDetail,
  canInteract,
  onRequireStudentInfo,
  onAssignCard,
  onClearAll,
}: Question3ClassifyProps) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<ActiveDragState | null>(null);
  const [hoveredZone, setHoveredZone] = useState<Q3GroupId | 'pool' | null>(null);
  const dragStateRef = useRef<ActiveDragState | null>(null);

  const unassignedCards = orderedCards.filter((c) => !assignments[c.id]);
  const isComplete = unassignedCards.length === 0;
  const hasAnyPlaced = Object.keys(assignments).length > 0;

  useEffect(() => {
    dragStateRef.current = dragState;
  }, [dragState]);

  useEffect(() => {
    if (!dragState) return;

    const findDropZoneAtPoint = (
      clientX: number,
      clientY: number
    ): Q3GroupId | 'pool' | null => {
      const elements = document.elementsFromPoint(clientX, clientY);
      for (const el of elements) {
        const zone = (el as HTMLElement).dataset?.q3Dropzone;
        if (zone === 'forestry' || zone === 'fisheries' || zone === 'pool') {
          return zone;
        }
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragStateRef.current;
      if (!current) return;

      const dx = e.clientX - current.startX;
      const dy = e.clientY - current.startY;
      const movedEnough = current.isDragging || Math.hypot(dx, dy) > 6;

      if (movedEnough) {
        e.preventDefault();
        const zone = findDropZoneAtPoint(e.clientX, e.clientY);
        setHoveredZone(zone);
      }

      setDragState({
        ...current,
        x: e.clientX,
        y: e.clientY,
        isDragging: movedEnough,
      });
    };

    const handlePointerUp = (e: PointerEvent) => {
      const current = dragStateRef.current;
      if (!current) return;

      if (current.isDragging) {
        const zone = findDropZoneAtPoint(e.clientX, e.clientY);
        if (zone === 'forestry' || zone === 'fisheries') {
          onAssignCard(current.cardId, zone);
          setSelectedCardId(null);
        } else if (zone === 'pool') {
          onAssignCard(current.cardId, null);
          setSelectedCardId(null);
        }
      } else {
        setSelectedCardId((prev) =>
          prev === current.cardId ? null : current.cardId
        );
      }

      setDragState(null);
      setHoveredZone(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragState !== null, onAssignCard]);

  const handleCardPointerDown = (e: React.PointerEvent, card: Q3Card) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    setDragState({
      cardId: card.id,
      text: card.text,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      isDragging: false,
    });
  };

  const handleZoneTap = (zoneId: Q3GroupId) => {
    if (isSubmitted) return;
    if (!canInteract) {
      onRequireStudentInfo();
      return;
    }
    if (selectedCardId) {
      onAssignCard(selectedCardId, zoneId);
      setSelectedCardId(null);
    }
  };

  const getGroupCards = (groupId: Q3GroupId) =>
    orderedCards.filter((c) => assignments[c.id] === groupId);

  const selectedCardObj = Q3_CARDS.find((c) => c.id === selectedCardId);

  return (
    <QuestionCardShell
      id="cau-3"
      questionNumber={3}
      title={Q3_META.title}
      typeLabel={Q3_META.typeLabel}
      instruction={Q3_META.instruction}
      maxScore={Q3_META.maxScore}
      icon={<Layers className="h-4.5 w-4.5" />}
      isComplete={isComplete}
      isSubmitted={isSubmitted}
      scoreDetail={scoreDetail}
      explanation={Q3_META.explanation}
    >
      {/* Teacher's pedagogical note */}
      <p className="mb-3.5 rounded-lg border border-[#DAE7DF] bg-[#F5FAF6] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#385746]">
        {Q3_META.note}
      </p>

      {/* Helper row */}
      {!isSubmitted && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-[#4E6B5B]">
          <span>
            {selectedCardObj ? (
              <>
                Đang chọn vùng{' '}
                <strong className="text-[#14452F]">“{selectedCardObj.text}”</strong>{' '}
                — chạm vào nhóm Lâm nghiệp hoặc Thuỷ sản bên dưới.
              </>
            ) : (
              'Kéo từng thẻ địa danh vào nhóm phù hợp (có thể chuyển thẻ giữa hai nhóm).'
            )}
          </span>

          {hasAnyPlaced && (
            <button
              type="button"
              onClick={() => {
                setSelectedCardId(null);
                onClearAll();
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1B5A3D] hover:text-[#0E3120] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Xếp lại Câu 3</span>
            </button>
          )}
        </div>
      )}

      {/* Region cards pool */}
      <div
        data-q3-dropzone="pool"
        className={`rounded-xl border border-dashed p-3.5 sm:p-4 transition-colors ${
          hoveredZone === 'pool'
            ? 'border-[#14452F] bg-[#E8F5EC]'
            : 'border-[#C4DACB] bg-[#F7FBF8]'
        }`}
      >
        <p className="text-xs font-semibold text-[#476455] mb-2.5">
          Thẻ địa danh chưa xếp loại ({unassignedCards.length}/{Q3_CARDS.length})
        </p>

        {unassignedCards.length === 0 ? (
          <p className="py-1.5 text-sm text-[#4F6D5D]">
            Cả 4 vùng đã được xếp vào nhóm. Em vẫn có thể kéo chuyển vùng sang nhóm khác trước khi nộp bài.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {unassignedCards.map((card) => {
              const isSelected = selectedCardId === card.id;
              const isBeingDragged =
                dragState?.isDragging && dragState.cardId === card.id;

              return (
                <div
                  key={card.id}
                  role="button"
                  tabIndex={isSubmitted ? -1 : 0}
                  onPointerDown={(e) => handleCardPointerDown(e, card)}
                  onKeyDown={(e) => {
                    if (isSubmitted) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!canInteract) {
                        onRequireStudentInfo();
                        return;
                      }
                      setSelectedCardId((prev) =>
                        prev === card.id ? null : card.id
                      );
                    }
                  }}
                  className={`interactive-transition touch-none select-none inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F] ${
                    isSubmitted
                      ? 'border-[#E0EAE3] bg-white text-[#6D8578] cursor-default'
                      : isSelected
                        ? 'border-[#14452F] bg-[#14452F] text-white shadow-sm cursor-grab'
                        : 'border-[#C6DBCE] bg-white text-[#12281D] hover:border-[#1B5A3D] hover:bg-[#F0F8F3] cursor-grab active:cursor-grabbing'
                  } ${isBeingDragged ? 'opacity-40 scale-[0.97]' : ''}`}
                >
                  <GripVertical
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? 'text-[#BFE3CC]' : 'text-[#7F9E8D]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{card.text}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Two sector classification zones */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {Q3_GROUPS.map((group) => {
          const cardsInGroup = getGroupCards(group.id);
          const isOver = hoveredZone === group.id;
          const isTapTarget = !isSubmitted && selectedCardId !== null;
          const isForestry = group.id === 'forestry';

          return (
            <div
              key={group.id}
              data-q3-dropzone={group.id}
              onClick={() => handleZoneTap(group.id)}
              className={`interactive-transition rounded-xl border p-4 min-h-[156px] flex flex-col ${
                isOver
                  ? 'border-[#14452F] bg-[#E6F4EB] ring-2 ring-[#14452F]/20'
                  : isTapTarget
                    ? 'border-[#25734E] bg-[#F3FAF5] cursor-pointer hover:bg-[#EAF6EE]'
                    : 'border-[#CFE0D5] bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E6F0EA]">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isForestry
                        ? 'bg-[#E5F4EA] text-[#14452F]'
                        : 'bg-[#E6F3FA] text-[#0C5A7E]'
                    }`}
                    aria-hidden="true"
                  >
                    {isForestry ? (
                      <Trees className="h-4 w-4" />
                    ) : (
                      <Fish className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-[15px] font-bold text-[#14452F]">
                      {group.label}
                    </h3>
                    <p className="text-xs text-[#547060] mt-0.5">
                      {group.subtitle}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#355A46] shrink-0">
                  {cardsInGroup.length} vùng
                </span>
              </div>

              <div className="mt-3 flex-1 space-y-2">
                {cardsInGroup.length === 0 ? (
                  <div className="flex h-full min-h-[70px] items-center justify-center rounded-lg border border-dashed border-[#D3E3D9] bg-[#FAFDFB] px-3 text-center text-xs sm:text-[13px] text-[#6B8677]">
                    {isTapTarget
                      ? 'Chạm vào đây để xếp vùng đang chọn'
                      : 'Thả các vùng phù hợp vào đây'}
                  </div>
                ) : (
                  cardsInGroup.map((card) => {
                    const isSelected = selectedCardId === card.id;
                    const isBeingDragged =
                      dragState?.isDragging && dragState.cardId === card.id;
                    const isCorrect = card.correctGroup === group.id;

                    let cardStyle =
                      'border-[#C8DFD0] bg-[#F4FAF6] text-[#112A1D] hover:border-[#1B5A3D]';
                    if (isSubmitted) {
                      cardStyle = isCorrect
                        ? 'border-[#86EFAC] bg-[#ECFDF3] text-[#114224]'
                        : 'border-[#FECACA] bg-[#FEF2F2] text-[#6A1616]';
                    } else if (isSelected) {
                      cardStyle = 'border-[#14452F] bg-[#14452F] text-white';
                    }

                    return (
                      <div
                        key={card.id}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => handleCardPointerDown(e, card)}
                        className={`interactive-transition touch-none select-none flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${
                          isSubmitted
                            ? 'cursor-default'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${cardStyle} ${isBeingDragged ? 'opacity-35' : ''}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {!isSubmitted && (
                            <GripVertical
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? 'text-[#BFE3CC]' : 'text-[#749583]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <span className="leading-snug">{card.text}</span>
                        </div>

                        {isSubmitted ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 whitespace-nowrap">
                            {isCorrect ? (
                              <>
                                <CheckCircle2
                                  className="h-4 w-4 text-[#15803D]"
                                  aria-hidden="true"
                                />
                                <span className="text-[#15803D]">Đúng</span>
                              </>
                            ) : (
                              <>
                                <XCircle
                                  className="h-4 w-4 text-[#B91C1C]"
                                  aria-hidden="true"
                                />
                                <span className="text-[#B91C1C]">Sai nhóm</span>
                              </>
                            )}
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Bỏ vùng "${card.text}" ra khỏi nhóm`}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onAssignCard(card.id, null);
                              if (selectedCardId === card.id) {
                                setSelectedCardId(null);
                              }
                            }}
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer ${
                              isSelected
                                ? 'text-white/85 hover:bg-white/15'
                                : 'text-[#5C7A6A] hover:bg-[#DCECE2] hover:text-[#14452F]'
                            }`}
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating drag preview */}
      {dragState?.isDragging && (
        <div
          style={{
            transform: `translate3d(${dragState.x - 90}px, ${dragState.y - 24}px, 0)`,
          }}
          className="pointer-events-none fixed left-0 top-0 z-50 inline-flex items-center gap-2 rounded-lg border border-[#14452F] bg-[#14452F] px-3.5 py-2.5 text-sm font-semibold text-white shadow-lg"
        >
          <GripVertical className="h-4 w-4 text-[#BFE3CC]" aria-hidden="true" />
          <span>{dragState.text}</span>
        </div>
      )}
    </QuestionCardShell>
  );
}
