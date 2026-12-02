export type Q1GroupId = 'natural' | 'socioeconomic';
export type Q2LeftId = '1' | '2' | '3' | '4';
export type Q2RightId = 'A' | 'B' | 'C' | 'D';
export type Q3GroupId = 'forestry' | 'fisheries';
export type Q4OptionKey = 'A' | 'B' | 'C' | 'D';
export type Q5StatementId = 'a' | 'b' | 'c' | 'd';
export type Q6BlankId = 'a' | 'b' | 'c';

export interface WorksheetAnswers {
  /** Maps Q1 card ID -> assigned group ID */
  q1: Record<string, Q1GroupId>;
  /** Maps Q2 Column A item ID ('1'..'4') -> Column B item ID ('A'..'D') */
  q2: Partial<Record<Q2LeftId, Q2RightId>>;
  /** Maps Q3 region card ID -> assigned group ID */
  q3: Record<string, Q3GroupId>;
  /** Selected option for Q4 */
  q4: Q4OptionKey | null;
  /** Maps Q5 statement ID ('a'..'d') -> true (Đúng) / false (Sai) */
  q5: Partial<Record<Q5StatementId, boolean>>;
  /** Maps Q6 blank ID ('a'..'c') -> placed word-bank token ID */
  q6: Partial<Record<Q6BlankId, string>>;
}

export interface QuestionScoreDetail {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6;
  rawScore: number;
  maxScore: number;
  correctItems: number;
  totalItems: number;
}

export interface WorksheetGradeResult {
  q1: QuestionScoreDetail;
  q2: QuestionScoreDetail;
  q3: QuestionScoreDetail;
  q4: QuestionScoreDetail;
  q5: QuestionScoreDetail;
  q6: QuestionScoreDetail;
  rawTotal: number;
  /** Rounded to 1 decimal place ONLY at the final total step */
  finalScore: number;
  correctItems: number;
  incorrectItems: number;
  totalItems: number;
}

export interface IncompleteQuestionInfo {
  questionNumber: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  missingSummary: string;
}

export interface SubmissionRecord {
  id: string;
  worksheetCode: string;
  worksheetTitle: string;
  studentName: string;
  studentClass: string;
  submittedAt: string;
  attemptNumber: number;
  questionScores: {
    q1: number;
    q2: number;
    q3: number;
    q4: number;
    q5: number;
    q6: number;
  };
  rawTotal: number;
  totalScore: number;
  correctItems: number;
  incorrectItems: number;
  totalItems: number;
  answers: WorksheetAnswers;
  isDemoSeed?: boolean;
}

export interface StudentAggregate {
  studentKey: string;
  studentName: string;
  studentClass: string;
  attemptCount: number;
  highestScore: number;
  latestScore: number;
  latestSubmittedAt: string;
  attempts: SubmissionRecord[];
}
