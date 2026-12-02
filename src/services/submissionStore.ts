import { WORKSHEET_INFO } from '../data/worksheet01Data';
import type {
  StudentAggregate,
  SubmissionRecord,
  WorksheetAnswers,
  WorksheetGradeResult,
} from '../types/worksheet';
import { gradeWorksheet } from '../utils/grading';

/**
 * Kho lưu trữ trong phiên hiện tại (Chế độ Demo).
 * KHÔNG dùng localStorage làm nguồn lưu kết quả chính thức theo yêu cầu bảo mật.
 * Cấu trúc dữ liệu được chuẩn hoá sẵn để kết nối Firebase Firestore ở bước tiếp theo.
 */
export const DATABASE_STATUS = {
  isFirestoreConnected: false,
  modeLabel: 'Chế độ Demo (chưa kết nối Firebase Firestore)',
} as const;

export function normalizeStudentKey(name: string, className: string): string {
  const cleanName = name.trim().replace(/\s+/g, ' ').toLowerCase();
  const cleanClass = className.trim().replace(/\s+/g, ' ').toUpperCase();
  return `${cleanClass}::${cleanName}`;
}

export function createSubmissionRecord(
  existingSubmissions: SubmissionRecord[],
  studentName: string,
  studentClass: string,
  answers: WorksheetAnswers,
  grade: WorksheetGradeResult
): SubmissionRecord {
  const cleanName = studentName.trim().replace(/\s+/g, ' ');
  const cleanClass = studentClass.trim().replace(/\s+/g, ' ').toUpperCase();
  const key = normalizeStudentKey(cleanName, cleanClass);

  const priorAttempts = existingSubmissions.filter(
    (item) => normalizeStudentKey(item.studentName, item.studentClass) === key
  ).length;

  const uniqueSuffix = Math.random().toString(36).slice(2, 7);

  return {
    id: `sub_${Date.now()}_${uniqueSuffix}`,
    worksheetCode: WORKSHEET_INFO.worksheetCode,
    worksheetTitle: WORKSHEET_INFO.worksheetName,
    studentName: cleanName,
    studentClass: cleanClass,
    submittedAt: new Date().toISOString(),
    attemptNumber: priorAttempts + 1,
    questionScores: {
      q1: grade.q1.rawScore,
      q2: grade.q2.rawScore,
      q3: grade.q3.rawScore,
      q4: grade.q4.rawScore,
      q5: grade.q5.rawScore,
      q6: grade.q6.rawScore,
    },
    rawTotal: grade.rawTotal,
    totalScore: grade.finalScore,
    correctItems: grade.correctItems,
    incorrectItems: grade.incorrectItems,
    totalItems: grade.totalItems,
    answers: structuredClone(answers),
  };
}

export function aggregateByStudent(
  submissions: SubmissionRecord[]
): StudentAggregate[] {
  const map = new Map<string, StudentAggregate>();

  const sortedAsc = [...submissions].sort(
    (a, b) =>
      new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()
  );

  for (const sub of sortedAsc) {
    const key = normalizeStudentKey(sub.studentName, sub.studentClass);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        studentKey: key,
        studentName: sub.studentName,
        studentClass: sub.studentClass,
        attemptCount: 1,
        highestScore: sub.totalScore,
        latestScore: sub.totalScore,
        latestSubmittedAt: sub.submittedAt,
        attempts: [sub],
      });
    } else {
      existing.attemptCount += 1;
      existing.highestScore = Math.max(existing.highestScore, sub.totalScore);
      existing.latestScore = sub.totalScore;
      existing.latestSubmittedAt = sub.submittedAt;
      existing.attempts.push(sub);
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const clsCmp = a.studentClass.localeCompare(b.studentClass, 'vi');
    if (clsCmp !== 0) return clsCmp;
    return a.studentName.localeCompare(b.studentName, 'vi');
  });
}

/**
 * Dữ liệu minh hoạ tuỳ chọn trong Chế độ Demo để giáo viên thử tính năng lọc lớp,
 * xem thống kê nhiều lượt và xuất CSV/Excel ngay lập tức.
 */
export function buildOptionalDemoSeedRecords(): SubmissionRecord[] {
  const now = Date.now();

  const perfectAnswers: WorksheetAnswers = {
    q1: {
      'q1-c1': 'natural',
      'q1-c2': 'natural',
      'q1-c3': 'natural',
      'q1-c4': 'socioeconomic',
      'q1-c5': 'socioeconomic',
      'q1-c6': 'socioeconomic',
    },
    q2: { '1': 'B', '2': 'D', '3': 'C', '4': 'A' },
    q3: {
      'q3-r1': 'forestry',
      'q3-r2': 'forestry',
      'q3-r3': 'fisheries',
      'q3-r4': 'fisheries',
    },
    q4: 'D',
    q5: { a: true, b: false, c: true, d: false },
    q6: { a: 'w-baove', b: 'w-nuoitrong-1', c: 'w-nuoitrong-2' },
  };

  const partialAnswers1: WorksheetAnswers = {
    q1: {
      'q1-c1': 'natural',
      'q1-c2': 'natural',
      'q1-c3': 'socioeconomic',
      'q1-c4': 'socioeconomic',
      'q1-c5': 'socioeconomic',
      'q1-c6': 'natural',
    },
    q2: { '1': 'B', '2': 'D', '3': 'A', '4': 'C' },
    q3: {
      'q3-r1': 'forestry',
      'q3-r2': 'forestry',
      'q3-r3': 'fisheries',
      'q3-r4': 'fisheries',
    },
    q4: 'D',
    q5: { a: true, b: false, c: true, d: true },
    q6: { a: 'w-baove', b: 'w-nuoitrong-1', c: 'w-khaithac' },
  };

  const partialAnswers2: WorksheetAnswers = {
    q1: {
      'q1-c1': 'natural',
      'q1-c2': 'natural',
      'q1-c3': 'natural',
      'q1-c4': 'socioeconomic',
      'q1-c5': 'socioeconomic',
      'q1-c6': 'socioeconomic',
    },
    q2: { '1': 'B', '2': 'D', '3': 'C', '4': 'A' },
    q3: {
      'q3-r1': 'forestry',
      'q3-r2': 'fisheries',
      'q3-r3': 'fisheries',
      'q3-r4': 'forestry',
    },
    q4: 'C',
    q5: { a: true, b: false, c: true, d: false },
    q6: { a: 'w-baove', b: 'w-nuoitrong-1', c: 'w-nuoitrong-2' },
  };

  const g1 = gradeWorksheet(partialAnswers1);
  const g2 = gradeWorksheet(perfectAnswers);
  const g3 = gradeWorksheet(partialAnswers2);

  return [
    {
      id: 'demo_seed_1',
      worksheetCode: WORKSHEET_INFO.worksheetCode,
      worksheetTitle: WORKSHEET_INFO.worksheetName,
      studentName: 'Nguyễn Minh Anh (Mẫu)',
      studentClass: '9A1',
      submittedAt: new Date(now - 25 * 60 * 1000).toISOString(),
      attemptNumber: 1,
      questionScores: {
        q1: g1.q1.rawScore,
        q2: g1.q2.rawScore,
        q3: g1.q3.rawScore,
        q4: g1.q4.rawScore,
        q5: g1.q5.rawScore,
        q6: g1.q6.rawScore,
      },
      rawTotal: g1.rawTotal,
      totalScore: g1.finalScore,
      correctItems: g1.correctItems,
      incorrectItems: g1.incorrectItems,
      totalItems: g1.totalItems,
      answers: partialAnswers1,
      isDemoSeed: true,
    },
    {
      id: 'demo_seed_2',
      worksheetCode: WORKSHEET_INFO.worksheetCode,
      worksheetTitle: WORKSHEET_INFO.worksheetName,
      studentName: 'Nguyễn Minh Anh (Mẫu)',
      studentClass: '9A1',
      submittedAt: new Date(now - 12 * 60 * 1000).toISOString(),
      attemptNumber: 2,
      questionScores: {
        q1: g2.q1.rawScore,
        q2: g2.q2.rawScore,
        q3: g2.q3.rawScore,
        q4: g2.q4.rawScore,
        q5: g2.q5.rawScore,
        q6: g2.q6.rawScore,
      },
      rawTotal: g2.rawTotal,
      totalScore: g2.finalScore,
      correctItems: g2.correctItems,
      incorrectItems: g2.incorrectItems,
      totalItems: g2.totalItems,
      answers: perfectAnswers,
      isDemoSeed: true,
    },
    {
      id: 'demo_seed_3',
      worksheetCode: WORKSHEET_INFO.worksheetCode,
      worksheetTitle: WORKSHEET_INFO.worksheetName,
      studentName: 'Trần Gia Bảo (Mẫu)',
      studentClass: '9A2',
      submittedAt: new Date(now - 6 * 60 * 1000).toISOString(),
      attemptNumber: 1,
      questionScores: {
        q1: g3.q1.rawScore,
        q2: g3.q2.rawScore,
        q3: g3.q3.rawScore,
        q4: g3.q4.rawScore,
        q5: g3.q5.rawScore,
        q6: g3.q6.rawScore,
      },
      rawTotal: g3.rawTotal,
      totalScore: g3.finalScore,
      correctItems: g3.correctItems,
      incorrectItems: g3.incorrectItems,
      totalItems: g3.totalItems,
      answers: partialAnswers2,
      isDemoSeed: true,
    },
  ];
}
