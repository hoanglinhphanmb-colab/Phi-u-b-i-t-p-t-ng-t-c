import {
  Q1_CARDS,
  Q1_META,
  Q2_LEFT_ITEMS,
  Q2_META,
  Q3_CARDS,
  Q3_META,
  Q4_META,
  Q5_META,
  Q5_STATEMENTS,
  Q6_META,
  Q6_SENTENCES,
  Q6_WORD_BANK,
} from '../data/worksheet01Data';
import type {
  IncompleteQuestionInfo,
  SubmissionRecord,
  WorksheetAnswers,
  WorksheetGradeResult,
} from '../types/worksheet';

const wordByTokenId = new Map(Q6_WORD_BANK.map((t) => [t.id, t.word]));

export function getWordFromTokenId(tokenId?: string): string | undefined {
  if (!tokenId) return undefined;
  return wordByTokenId.get(tokenId);
}

/**
 * Chấm điểm chính xác theo quy tắc:
 * - Chấm từng ý đúng ở các câu có nhiều ý.
 * - KHÔNG làm tròn điểm thành phần trước khi cộng.
 * - Chỉ làm tròn tổng điểm cuối cùng đến 1 chữ số thập phân.
 */
export function gradeWorksheet(answers: WorksheetAnswers): WorksheetGradeResult {
  // Câu 1: 6 thẻ * 0.25 = 1.5
  let q1Correct = 0;
  for (const card of Q1_CARDS) {
    if (answers.q1[card.id] === card.correctGroup) {
      q1Correct += 1;
    }
  }
  const q1Raw = q1Correct * Q1_META.pointsPerItem;

  // Câu 2: 4 cặp * 0.375 = 1.5
  let q2Correct = 0;
  for (const item of Q2_LEFT_ITEMS) {
    if (answers.q2[item.id] === item.correctRightId) {
      q2Correct += 1;
    }
  }
  const q2Raw = q2Correct * Q2_META.pointsPerItem;

  // Câu 3: 4 vùng * 0.5 = 2.0
  let q3Correct = 0;
  for (const card of Q3_CARDS) {
    if (answers.q3[card.id] === card.correctGroup) {
      q3Correct += 1;
    }
  }
  const q3Raw = q3Correct * Q3_META.pointsPerItem;

  // Câu 4: 1 câu * 1.5 = 1.5
  const q4Correct = answers.q4 === Q4_META.correctOption ? 1 : 0;
  const q4Raw = q4Correct === 1 ? Q4_META.maxScore : 0;

  // Câu 5: 4 nhận định * 0.5 = 2.0
  let q5Correct = 0;
  for (const stmt of Q5_STATEMENTS) {
    if (answers.q5[stmt.id] === stmt.correctAnswer) {
      q5Correct += 1;
    }
  }
  const q5Raw = q5Correct * Q5_META.pointsPerItem;

  // Câu 6: 3 chỗ trống * 0.5 = 1.5
  let q6Correct = 0;
  for (const sentence of Q6_SENTENCES) {
    const tokenId = answers.q6[sentence.id];
    const placedWord = getWordFromTokenId(tokenId);
    if (placedWord === sentence.correctWord) {
      q6Correct += 1;
    }
  }
  const q6Raw = q6Correct * Q6_META.pointsPerItem;

  // Cộng nguyên điểm thành phần (không làm tròn trung gian)
  const rawTotal = q1Raw + q2Raw + q3Raw + q4Raw + q5Raw + q6Raw;

  // Chỉ làm tròn tổng điểm cuối cùng đến 1 chữ số thập phân
  const finalScore = Math.round((rawTotal + Number.EPSILON) * 10) / 10;

  const totalItems =
    Q1_CARDS.length +
    Q2_LEFT_ITEMS.length +
    Q3_CARDS.length +
    1 +
    Q5_STATEMENTS.length +
    Q6_SENTENCES.length;

  const correctItems =
    q1Correct + q2Correct + q3Correct + q4Correct + q5Correct + q6Correct;

  return {
    q1: {
      questionNumber: 1,
      rawScore: q1Raw,
      maxScore: Q1_META.maxScore,
      correctItems: q1Correct,
      totalItems: Q1_CARDS.length,
    },
    q2: {
      questionNumber: 2,
      rawScore: q2Raw,
      maxScore: Q2_META.maxScore,
      correctItems: q2Correct,
      totalItems: Q2_LEFT_ITEMS.length,
    },
    q3: {
      questionNumber: 3,
      rawScore: q3Raw,
      maxScore: Q3_META.maxScore,
      correctItems: q3Correct,
      totalItems: Q3_CARDS.length,
    },
    q4: {
      questionNumber: 4,
      rawScore: q4Raw,
      maxScore: Q4_META.maxScore,
      correctItems: q4Correct,
      totalItems: 1,
    },
    q5: {
      questionNumber: 5,
      rawScore: q5Raw,
      maxScore: Q5_META.maxScore,
      correctItems: q5Correct,
      totalItems: Q5_STATEMENTS.length,
    },
    q6: {
      questionNumber: 6,
      rawScore: q6Raw,
      maxScore: Q6_META.maxScore,
      correctItems: q6Correct,
      totalItems: Q6_SENTENCES.length,
    },
    rawTotal,
    finalScore,
    correctItems,
    incorrectItems: totalItems - correctItems,
    totalItems,
  };
}

export function getQuestionCompletionMap(
  answers: WorksheetAnswers
): Record<1 | 2 | 3 | 4 | 5 | 6, boolean> {
  return {
    1: Q1_CARDS.every((c) => Boolean(answers.q1[c.id])),
    2: Q2_LEFT_ITEMS.every((i) => Boolean(answers.q2[i.id])),
    3: Q3_CARDS.every((c) => Boolean(answers.q3[c.id])),
    4: answers.q4 !== null,
    5: Q5_STATEMENTS.every((s) => typeof answers.q5[s.id] === 'boolean'),
    6: Q6_SENTENCES.every((s) => Boolean(answers.q6[s.id])),
  };
}

export function getIncompleteQuestions(
  answers: WorksheetAnswers
): IncompleteQuestionInfo[] {
  const list: IncompleteQuestionInfo[] = [];

  const q1Done = Q1_CARDS.filter((c) => Boolean(answers.q1[c.id])).length;
  if (q1Done < Q1_CARDS.length) {
    list.push({
      questionNumber: 1,
      title: Q1_META.title,
      missingSummary: `Còn ${Q1_CARDS.length - q1Done}/${Q1_CARDS.length} thẻ chưa xếp nhóm`,
    });
  }

  const q2Done = Q2_LEFT_ITEMS.filter((i) => Boolean(answers.q2[i.id])).length;
  if (q2Done < Q2_LEFT_ITEMS.length) {
    list.push({
      questionNumber: 2,
      title: Q2_META.title,
      missingSummary: `Còn ${Q2_LEFT_ITEMS.length - q2Done}/${Q2_LEFT_ITEMS.length} mục cột A chưa nối`,
    });
  }

  const q3Done = Q3_CARDS.filter((c) => Boolean(answers.q3[c.id])).length;
  if (q3Done < Q3_CARDS.length) {
    list.push({
      questionNumber: 3,
      title: Q3_META.title,
      missingSummary: `Còn ${Q3_CARDS.length - q3Done}/${Q3_CARDS.length} vùng chưa xếp loại`,
    });
  }

  if (answers.q4 === null) {
    list.push({
      questionNumber: 4,
      title: Q4_META.title,
      missingSummary: 'Chưa chọn phương án A, B, C hoặc D',
    });
  }

  const q5Done = Q5_STATEMENTS.filter(
    (s) => typeof answers.q5[s.id] === 'boolean'
  ).length;
  if (q5Done < Q5_STATEMENTS.length) {
    list.push({
      questionNumber: 5,
      title: Q5_META.title,
      missingSummary: `Còn ${Q5_STATEMENTS.length - q5Done}/${Q5_STATEMENTS.length} nhận định chưa chọn Đúng/Sai`,
    });
  }

  const q6Done = Q6_SENTENCES.filter((s) => Boolean(answers.q6[s.id])).length;
  if (q6Done < Q6_SENTENCES.length) {
    list.push({
      questionNumber: 6,
      title: Q6_META.title,
      missingSummary: `Còn ${Q6_SENTENCES.length - q6Done}/${Q6_SENTENCES.length} ô trống chưa điền từ`,
    });
  }

  return list;
}

/** Format component score cleanly with Vietnamese decimal comma without rounding away .375/.25 */
export function formatComponentScore(value: number): string {
  const fixed = Number(value.toFixed(3));
  return fixed.toString().replace('.', ',');
}

/** Format final 10-point total to 1 decimal place with Vietnamese comma */
export function formatTotalScore(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

export function formatDateTimeVi(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return isoString;
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Export UTF-8 with BOM CSV file so Excel opens Vietnamese diacritics cleanly */
export function exportSubmissionsToCsv(
  submissions: SubmissionRecord[],
  filename = 'ket-qua-phieu-hoc-tap-01-dia-li-9.csv'
): void {
  const headers = [
    'STT',
    'Mã phiếu',
    'Họ và tên',
    'Lớp',
    'Lượt làm',
    'Thời gian nộp',
    'Câu 1 (1.5đ)',
    'Câu 2 (1.5đ)',
    'Câu 3 (2đ)',
    'Câu 4 (1.5đ)',
    'Câu 5 (2đ)',
    'Câu 6 (1.5đ)',
    'Tổng điểm (thang 10)',
    'Số ý đúng',
    'Số ý sai',
  ];

  const rows = submissions.map((s, idx) => [
    idx + 1,
    s.worksheetCode,
    s.studentName,
    s.studentClass,
    s.attemptNumber,
    formatDateTimeVi(s.submittedAt),
    s.questionScores.q1,
    s.questionScores.q2,
    s.questionScores.q3,
    s.questionScores.q4,
    s.questionScores.q5,
    s.questionScores.q6,
    s.totalScore.toFixed(1),
    s.correctItems,
    s.incorrectItems,
  ]);

  const csvBody = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  const blob = new Blob(['\uFEFF' + csvBody], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
