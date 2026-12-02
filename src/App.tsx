/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useMemo, useRef, useState } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import { ResultSummaryPanel } from './components/ResultSummaryPanel';
import { StudentInfoBar } from './components/StudentInfoBar';
import { SubmitConfirmModal } from './components/SubmitConfirmModal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { WorksheetHeader } from './components/WorksheetHeader';
import { WorksheetProgressBar } from './components/WorksheetProgressBar';
import { Question1DragDrop } from './components/questions/Question1DragDrop';
import { Question2Matching } from './components/questions/Question2Matching';
import { Question3Classify } from './components/questions/Question3Classify';
import { Question4MultipleChoice } from './components/questions/Question4MultipleChoice';
import { Question5TrueFalse } from './components/questions/Question5TrueFalse';
import { Question6FillBlanks } from './components/questions/Question6FillBlanks';
import {
  Q1_CARDS,
  Q3_CARDS,
  WORKSHEET_INFO,
  createEmptyAnswers,
  shuffleItems,
} from './data/worksheet01Data';
import {
  DATABASE_STATUS,
  buildOptionalDemoSeedRecords,
  createSubmissionRecord,
} from './services/submissionStore';
import type {
  Q1GroupId,
  Q2LeftId,
  Q2RightId,
  Q3GroupId,
  Q4OptionKey,
  Q5StatementId,
  Q6BlankId,
  SubmissionRecord,
  WorksheetAnswers,
  WorksheetGradeResult,
} from './types/worksheet';
import {
  getIncompleteQuestions,
  getQuestionCompletionMap,
  gradeWorksheet,
} from './utils/grading';

type ActiveView = 'worksheet' | 'teacher';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('worksheet');

  // Student info (mandatory before interacting / submitting)
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [showInfoValidation, setShowInfoValidation] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const classInputRef = useRef<HTMLInputElement | null>(null);

  // Shuffled card orders for Question 1 and Question 3
  const [q1OrderedCards, setQ1OrderedCards] = useState(() =>
    shuffleItems(Q1_CARDS)
  );
  const [q3OrderedCards, setQ3OrderedCards] = useState(() =>
    shuffleItems(Q3_CARDS)
  );

  // Active worksheet attempt state
  const [answers, setAnswers] = useState<WorksheetAnswers>(() =>
    createEmptyAnswers()
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [gradeResult, setGradeResult] = useState<WorksheetGradeResult | null>(
    null
  );
  const [activeSubmission, setActiveSubmission] =
    useState<SubmissionRecord | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // In-memory session submissions store (NO localStorage as official DB)
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [isTeacherDemoUnlocked, setIsTeacherDemoUnlocked] = useState(false);

  const hasValidStudentInfo =
    studentName.trim().length > 0 && studentClass.trim().length > 0;

  const completionMap = useMemo(
    () => getQuestionCompletionMap(answers),
    [answers]
  );

  const incompleteList = useMemo(
    () => getIncompleteQuestions(answers),
    [answers]
  );

  const completedCount = useMemo(
    () => Object.values(completionMap).filter(Boolean).length,
    [completionMap]
  );

  const handleRequireStudentInfo = useCallback(() => {
    setShowInfoValidation(true);
    const infoEl = document.getElementById('thong-tin-hoc-sinh');
    infoEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });

    window.setTimeout(() => {
      if (studentName.trim().length === 0) {
        nameInputRef.current?.focus();
      } else if (studentClass.trim().length === 0) {
        classInputRef.current?.focus();
      }
    }, 220);
  }, [studentName, studentClass]);

  const handleJumpToQuestion = useCallback(
    (questionNumber: 1 | 2 | 3 | 4 | 5 | 6) => {
      const target = document.getElementById(`cau-${questionNumber}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    []
  );

  /* -------------------- Question Handlers -------------------- */

  const handleQ1Assign = useCallback(
    (cardId: string, groupId: Q1GroupId | null) => {
      setAnswers((prev) => {
        const nextQ1 = { ...prev.q1 };
        if (groupId === null) {
          delete nextQ1[cardId];
        } else {
          nextQ1[cardId] = groupId;
        }
        return { ...prev, q1: nextQ1 };
      });
    },
    []
  );

  const handleQ1Clear = useCallback(() => {
    setAnswers((prev) => ({ ...prev, q1: {} }));
  }, []);

  const handleQ2Connect = useCallback(
    (leftId: Q2LeftId, rightId: Q2RightId) => {
      setAnswers((prev) => {
        const nextQ2 = { ...prev.q2 };
        // Enforce 1-to-1 matching: clear any other left item previously linked to rightId
        (Object.keys(nextQ2) as Q2LeftId[]).forEach((k) => {
          if (nextQ2[k] === rightId) {
            delete nextQ2[k];
          }
        });
        nextQ2[leftId] = rightId;
        return { ...prev, q2: nextQ2 };
      });
    },
    []
  );

  const handleQ2Disconnect = useCallback((leftId: Q2LeftId) => {
    setAnswers((prev) => {
      const nextQ2 = { ...prev.q2 };
      delete nextQ2[leftId];
      return { ...prev, q2: nextQ2 };
    });
  }, []);

  const handleQ2Clear = useCallback(() => {
    setAnswers((prev) => ({ ...prev, q2: {} }));
  }, []);

  const handleQ3Assign = useCallback(
    (cardId: string, groupId: Q3GroupId | null) => {
      setAnswers((prev) => {
        const nextQ3 = { ...prev.q3 };
        if (groupId === null) {
          delete nextQ3[cardId];
        } else {
          nextQ3[cardId] = groupId;
        }
        return { ...prev, q3: nextQ3 };
      });
    },
    []
  );

  const handleQ3Clear = useCallback(() => {
    setAnswers((prev) => ({ ...prev, q3: {} }));
  }, []);

  const handleQ4Select = useCallback((option: Q4OptionKey) => {
    setAnswers((prev) => ({ ...prev, q4: option }));
  }, []);

  const handleQ5Select = useCallback(
    (statementId: Q5StatementId, value: boolean) => {
      setAnswers((prev) => ({
        ...prev,
        q5: { ...prev.q5, [statementId]: value },
      }));
    },
    []
  );

  const handleQ6SetBlank = useCallback(
    (blankId: Q6BlankId, tokenId: string | null) => {
      setAnswers((prev) => {
        const nextQ6 = { ...prev.q6 };
        if (tokenId === null) {
          delete nextQ6[blankId];
        } else {
          nextQ6[blankId] = tokenId;
        }
        return { ...prev, q6: nextQ6 };
      });
    },
    []
  );

  const handleQ6Clear = useCallback(() => {
    setAnswers((prev) => ({ ...prev, q6: {} }));
  }, []);

  /* -------------------- Submit & Reset Handlers -------------------- */

  const handleRequestSubmit = () => {
    if (isSubmitted) return;
    if (!hasValidStudentInfo) {
      handleRequireStudentInfo();
      return;
    }
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSubmit = () => {
    if (isSubmitted) return;
    const computedGrade = gradeWorksheet(answers);
    const record = createSubmissionRecord(
      submissions,
      studentName,
      studentClass,
      answers,
      computedGrade
    );

    setSubmissions((prev) => [...prev, record]);
    setGradeResult(computedGrade);
    setActiveSubmission(record);
    setIsSubmitted(true);
    setIsConfirmModalOpen(false);

    window.setTimeout(() => {
      const resultEl = document.getElementById('ket-qua-nop-bai');
      resultEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleStartNewAttempt = () => {
    setAnswers(createEmptyAnswers());
    setQ1OrderedCards(shuffleItems(Q1_CARDS));
    setQ3OrderedCards(shuffleItems(Q3_CARDS));
    setIsSubmitted(false);
    setGradeResult(null);
    setActiveSubmission(null);
    setIsConfirmModalOpen(false);
    setShowInfoValidation(false);

    const topEl = document.getElementById('thong-tin-hoc-sinh');
    topEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* -------------------- Teacher Demo Seed Handlers -------------------- */

  const handleLoadDemoSeed = () => {
    setSubmissions((prev) => {
      if (prev.some((s) => s.isDemoSeed)) return prev;
      return [...buildOptionalDemoSeedRecords(), ...prev];
    });
  };

  const handleClearDemoSeed = () => {
    setSubmissions((prev) => prev.filter((s) => !s.isDemoSeed));
  };

  return (
    <div className="min-h-screen bg-[#F3F7F4] text-[#11221A] flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#D8E6DD] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1060px] items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 h-14">
          <a
            href="#de-bai"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('worksheet');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-serif text-base sm:text-lg font-bold tracking-tight text-[#14452F] whitespace-nowrap shrink-0"
          >
            Phiếu học tập Địa lí 9
          </a>

          <nav
            aria-label="Điều hướng ứng dụng"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#456152]"
          >
            <button
              type="button"
              onClick={() => {
                setActiveView('worksheet');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#14452F] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'worksheet'
                  ? 'font-semibold text-[#14452F] underline'
                  : ''
              }`}
            >
              Phiếu học tập
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('worksheet');
                window.setTimeout(() => handleJumpToQuestion(1), 60);
              }}
              className="hover:text-[#14452F] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              6 câu tương tác
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveView('teacher');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#14452F] underline-offset-4 hover:underline transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeView === 'teacher'
                  ? 'font-semibold text-[#14452F] underline'
                  : ''
              }`}
            >
              Quản lí giáo viên
            </button>
          </nav>

          <div className="shrink-0">
            {activeView === 'worksheet' ? (
              <button
                type="button"
                onClick={() => {
                  setActiveView('teacher');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="interactive-transition inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#14452F] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F]"
              >
                Quản lí giáo viên
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveView('worksheet');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="interactive-transition inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#14452F] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F]"
              >
                Về phiếu học tập
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content container */}
      <main className="mx-auto w-full max-w-[1060px] flex-1 px-3 py-5 sm:px-6 sm:py-7 lg:py-9">
        {activeView === 'worksheet' ? (
          <article className="worksheet-paper overflow-hidden rounded-2xl border border-[#D4E3D9]">
            <WorksheetHeader />

            <StudentInfoBar
              studentName={studentName}
              studentClass={studentClass}
              onNameChange={(val) => {
                setStudentName(val);
                if (showInfoValidation && val.trim() && studentClass.trim()) {
                  setShowInfoValidation(false);
                }
              }}
              onClassChange={(val) => {
                setStudentClass(val);
                if (showInfoValidation && studentName.trim() && val.trim()) {
                  setShowInfoValidation(false);
                }
              }}
              isSubmitted={isSubmitted}
              showValidationError={showInfoValidation}
              currentAttemptNumber={activeSubmission?.attemptNumber ?? 1}
              nameInputRef={nameInputRef}
              classInputRef={classInputRef}
            />

            <WorksheetProgressBar
              completionMap={completionMap}
              isSubmitted={isSubmitted}
              gradeResult={gradeResult}
              onJumpToQuestion={handleJumpToQuestion}
            />

            {/* All 6 scrollable interactive question blocks */}
            <div>
              <Question1DragDrop
                orderedCards={q1OrderedCards}
                assignments={answers.q1}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q1}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onAssignCard={handleQ1Assign}
                onClearAll={handleQ1Clear}
              />

              <Question2Matching
                matches={answers.q2}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q2}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onConnect={handleQ2Connect}
                onDisconnect={handleQ2Disconnect}
                onClearAll={handleQ2Clear}
              />

              <Question3Classify
                orderedCards={q3OrderedCards}
                assignments={answers.q3}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q3}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onAssignCard={handleQ3Assign}
                onClearAll={handleQ3Clear}
              />

              <Question4MultipleChoice
                selectedOption={answers.q4}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q4}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onSelectOption={handleQ4Select}
              />

              <Question5TrueFalse
                answers={answers.q5}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q5}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onSelectAnswer={handleQ5Select}
              />

              <Question6FillBlanks
                blanks={answers.q6}
                isSubmitted={isSubmitted}
                scoreDetail={gradeResult?.q6}
                canInteract={hasValidStudentInfo}
                onRequireStudentInfo={handleRequireStudentInfo}
                onSetBlank={handleQ6SetBlank}
                onClearAll={handleQ6Clear}
              />
            </div>

            {/* Worksheet Submit / Reset Action Bar */}
            {!isSubmitted && (
              <section
                aria-label="Nộp bài hoặc làm lại"
                className="no-print border-t border-[#D4E3D9] bg-[#F5FAF6] px-5 py-6 sm:px-8 lg:px-10"
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div className="text-sm text-[#355344]">
                    <p className="font-semibold text-[#14452F] tabular-nums">
                      Đã hoàn thành {completedCount} / 6 câu hỏi
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#526F60] mt-0.5">
                      {completedCount === 6
                        ? 'Em đã điền đủ cả 6 câu. Hãy kiểm tra lại một lượt rồi nhấn Nộp bài.'
                        : 'Em có thể hoàn thiện nốt các câu còn thiếu rồi nhấn Nộp bài để chấm điểm.'}
                    </p>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={handleStartNewAttempt}
                      className="interactive-transition inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#C2D8CA] bg-white px-4 py-2.5 text-sm font-semibold text-[#18442F] hover:bg-[#EAF4ED] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F]"
                    >
                      <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Làm lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleRequestSubmit}
                      className="interactive-transition inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#14452F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1B5A3D] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14452F]"
                    >
                      <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Nộp bài</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Post-Submission Result Summary */}
            {isSubmitted && gradeResult && activeSubmission && (
              <ResultSummaryPanel
                gradeResult={gradeResult}
                submission={activeSubmission}
                isFirestoreConnected={DATABASE_STATUS.isFirestoreConnected}
                onStartNewAttempt={handleStartNewAttempt}
              />
            )}
          </article>
        ) : (
          <TeacherDashboard
            submissions={submissions}
            isAuthorizedInDemo={isTeacherDemoUnlocked}
            onUnlockDemoTeacherView={() => setIsTeacherDemoUnlocked(true)}
            onLockDemoTeacherView={() => setIsTeacherDemoUnlocked(false)}
            onLoadDemoSeed={handleLoadDemoSeed}
            onClearDemoSeed={handleClearDemoSeed}
            onBackToWorksheet={() => {
              setActiveView('worksheet');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Quiet footer */}
      <footer className="no-print mx-auto w-full max-w-[1060px] px-4 pb-8 pt-2 text-center text-xs sm:text-[13px] text-[#557162]">
        <span>{WORKSHEET_INFO.appTitle}</span>
        <span aria-hidden="true" className="mx-2 text-[#9AB5A6]">
          ·
        </span>
        <span>{WORKSHEET_INFO.lessonTitle}</span>
        <span aria-hidden="true" className="mx-2 text-[#9AB5A6]">
          ·
        </span>
        <span>{WORKSHEET_INFO.subject}</span>
      </footer>

      {/* Confirmation modal before submitting */}
      <SubmitConfirmModal
        isOpen={isConfirmModalOpen}
        studentName={studentName}
        studentClass={studentClass}
        incompleteList={incompleteList}
        onClose={() => setIsConfirmModalOpen(false)}
        onJumpToQuestion={handleJumpToQuestion}
        onConfirmSubmit={handleConfirmSubmit}
      />
    </div>
  );
}
