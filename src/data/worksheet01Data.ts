import type {
  Q1GroupId,
  Q2LeftId,
  Q2RightId,
  Q3GroupId,
  Q4OptionKey,
  Q5StatementId,
  Q6BlankId,
  WorksheetAnswers,
} from '../types/worksheet';

export const WORKSHEET_INFO = {
  appTitle: 'PHIẾU HỌC TẬP TƯƠNG TÁC – ĐỊA LÍ 9',
  subject: 'Địa lí 9 – Kết nối tri thức với cuộc sống',
  lessonTitle: 'Bài 6: LÂM NGHIỆP VÀ THUỶ SẢN',
  worksheetName:
    'PHIẾU HỌC TẬP SỐ 01 – KHÁM PHÁ LÂM NGHIỆP VÀ THUỶ SẢN VIỆT NAM',
  worksheetCode: 'PHT-ĐL9-B06-01',
  totalQuestions: 6,
  maxTotalScore: 10,
  heroImagePath: '/src/assets/images/hero_vietnam_forest_1796200723991.jpg',
  heroImageAlt:
    'Minh hoạ tài nguyên rừng và cảnh quan thiên nhiên xanh tươi Việt Nam',
} as const;

/* -------------------- CÂU 1: KÉO THẢ (1,5 điểm) -------------------- */

export interface Q1Card {
  id: string;
  text: string;
  correctGroup: Q1GroupId;
}

export const Q1_GROUPS: { id: Q1GroupId; label: string; subtitle: string }[] = [
  {
    id: 'natural',
    label: 'Nhóm 1: Nhân tố tự nhiên',
    subtitle: 'Điều kiện từ tự nhiên tác động tới phát triển lâm nghiệp',
  },
  {
    id: 'socioeconomic',
    label: 'Nhóm 2: Nhân tố kinh tế – xã hội',
    subtitle: 'Chính sách, khoa học – công nghệ và thị trường tiêu thụ',
  },
];

export const Q1_CARDS: Q1Card[] = [
  {
    id: 'q1-c1',
    text: 'Tài nguyên rừng phong phú.',
    correctGroup: 'natural',
  },
  {
    id: 'q1-c2',
    text: 'Địa hình, đất và khí hậu.',
    correctGroup: 'natural',
  },
  {
    id: 'q1-c3',
    text: 'Đa dạng sinh học.',
    correctGroup: 'natural',
  },
  {
    id: 'q1-c4',
    text: 'Chính sách giao đất, giao rừng.',
    correctGroup: 'socioeconomic',
  },
  {
    id: 'q1-c5',
    text: 'Khoa học – công nghệ.',
    correctGroup: 'socioeconomic',
  },
  {
    id: 'q1-c6',
    text: 'Thị trường tiêu thụ gỗ.',
    correctGroup: 'socioeconomic',
  },
];

export const Q1_META = {
  number: 1 as const,
  title: 'Kéo thả – Các nhân tố ảnh hưởng đến lâm nghiệp',
  typeLabel: 'Kéo thả phân nhóm',
  instruction: 'Kéo các thẻ thông tin vào hai nhóm phù hợp.',
  maxScore: 1.5,
  pointsPerItem: 0.25,
  explanation:
    'Nhóm nhân tố tự nhiên gồm tài nguyên rừng phong phú, địa hình – đất – khí hậu và đa dạng sinh học. Nhóm nhân tố kinh tế – xã hội gồm chính sách giao đất, giao rừng, khoa học – công nghệ và thị trường tiêu thụ gỗ.',
};

/* -------------------- CÂU 2: NỐI (1,5 điểm) -------------------- */

export interface Q2LeftItem {
  id: Q2LeftId;
  text: string;
  correctRightId: Q2RightId;
  color: string;
  bgTint: string;
  borderTint: string;
}

export interface Q2RightItem {
  id: Q2RightId;
  text: string;
}

export const Q2_LEFT_ITEMS: Q2LeftItem[] = [
  {
    id: '1',
    text: 'Khai thác lâm sản.',
    correctRightId: 'B',
    color: '#15803D',
    bgTint: '#ECFDF3',
    borderTint: '#86EFAC',
  },
  {
    id: '2',
    text: 'Trồng và bảo vệ rừng.',
    correctRightId: 'D',
    color: '#0369A1',
    bgTint: '#F0F9FF',
    borderTint: '#7DD3FC',
  },
  {
    id: '3',
    text: 'Khai thác thuỷ sản.',
    correctRightId: 'C',
    color: '#B45309',
    bgTint: '#FFFBEB',
    borderTint: '#FCD34D',
  },
  {
    id: '4',
    text: 'Nuôi trồng thuỷ sản.',
    correctRightId: 'A',
    color: '#7E22CE',
    bgTint: '#FAF5FF',
    borderTint: '#D8B4FE',
  },
];

export const Q2_RIGHT_ITEMS: Q2RightItem[] = [
  {
    id: 'A',
    text: 'Phát triển nuôi cá, tôm theo hướng công nghệ cao.',
  },
  {
    id: 'B',
    text: 'Khai thác gỗ và các sản phẩm từ rừng.',
  },
  {
    id: 'C',
    text: 'Đẩy mạnh đánh bắt xa bờ.',
  },
  {
    id: 'D',
    text: 'Khoanh nuôi, tái sinh và bảo vệ rừng.',
  },
];

export const Q2_META = {
  number: 2 as const,
  title: 'Nối – Hoạt động lâm nghiệp và thuỷ sản',
  typeLabel: 'Nối cặp tương ứng',
  instruction: 'Nối nội dung cột A với nội dung phù hợp ở cột B.',
  maxScore: 1.5,
  pointsPerItem: 0.375,
  explanation:
    'Đáp án đúng: 1 – B (Khai thác lâm sản gắn với khai thác gỗ và các sản phẩm từ rừng); 2 – D (Trồng và bảo vệ rừng gắn với khoanh nuôi, tái sinh và bảo vệ rừng); 3 – C (Khai thác thuỷ sản đẩy mạnh đánh bắt xa bờ); 4 – A (Nuôi trồng thuỷ sản phát triển nuôi cá, tôm theo hướng công nghệ cao).',
};

/* -------------------- CÂU 3: XẾP LOẠI (2 điểm) -------------------- */

export interface Q3Card {
  id: string;
  text: string;
  correctGroup: Q3GroupId;
}

export const Q3_GROUPS: { id: Q3GroupId; label: string; subtitle: string }[] = [
  {
    id: 'forestry',
    label: 'Nhóm Lâm nghiệp',
    subtitle: 'Các vùng có hoạt động lâm nghiệp nổi bật',
  },
  {
    id: 'fisheries',
    label: 'Nhóm Thuỷ sản',
    subtitle: 'Các vùng có hoạt động thuỷ sản nổi bật',
  },
];

export const Q3_CARDS: Q3Card[] = [
  {
    id: 'q3-r1',
    text: 'Trung du và miền núi Bắc Bộ.',
    correctGroup: 'forestry',
  },
  {
    id: 'q3-r2',
    text: 'Tây Nguyên.',
    correctGroup: 'forestry',
  },
  {
    id: 'q3-r3',
    text: 'Đồng bằng sông Cửu Long.',
    correctGroup: 'fisheries',
  },
  {
    id: 'q3-r4',
    text: 'Duyên hải Nam Trung Bộ.',
    correctGroup: 'fisheries',
  },
];

export const Q3_META = {
  number: 3 as const,
  title: 'Xếp loại – Phân bố lâm nghiệp và thuỷ sản',
  typeLabel: 'Xếp loại vùng phân bố',
  instruction:
    'Xếp các vùng vào nhóm ngành có hoạt động nổi bật theo nội dung bài học.',
  note: 'Lưu ý: Đây là phân loại theo hoạt động nổi bật trong bài học, không có nghĩa mỗi vùng chỉ phát triển một ngành.',
  maxScore: 2,
  pointsPerItem: 0.5,
  explanation:
    'Nhóm Lâm nghiệp nổi bật ở Trung du và miền núi Bắc Bộ, Tây Nguyên. Nhóm Thuỷ sản nổi bật ở Đồng bằng sông Cửu Long và Duyên hải Nam Trung Bộ.',
};

/* -------------------- CÂU 4: TRẮC NGHIỆM ABCD (1,5 điểm) -------------------- */

export const Q4_OPTIONS: { key: Q4OptionKey; text: string }[] = [
  { key: 'A', text: '24 nghìn ha.' },
  { key: 'B', text: '53 nghìn ha.' },
  { key: 'C', text: '240 nghìn ha.' },
  { key: 'D', text: '304 nghìn ha.' },
];

export const Q4_META = {
  number: 4 as const,
  title: 'Trắc nghiệm ABCD – Lâm nghiệp năm 2024',
  typeLabel: 'Trắc nghiệm một lựa chọn',
  prompt:
    'Theo infographic bài học, diện tích rừng trồng mới của nước ta năm 2024 đạt khoảng bao nhiêu?',
  correctOption: 'D' as Q4OptionKey,
  maxScore: 1.5,
  explanation:
    'Đáp án đúng là D (304 nghìn ha.) theo số liệu trên infographic bài học về diện tích rừng trồng mới của nước ta năm 2024.',
};

/* -------------------- CÂU 5: ĐÚNG / SAI (2 điểm) -------------------- */

export interface Q5Statement {
  id: Q5StatementId;
  text: string;
  correctAnswer: boolean;
  shortNote: string;
}

export const Q5_STATEMENTS: Q5Statement[] = [
  {
    id: 'a',
    text: 'Nước ta có nguồn lợi thuỷ sản phong phú với nhiều loài cá, tôm có giá trị kinh tế.',
    correctAnswer: true,
    shortNote: 'Đúng — nước ta có vùng biển rộng và mạng lưới sông ngòi, hồ đầm phong phú.',
  },
  {
    id: 'b',
    text: 'Nuôi trồng thuỷ sản chỉ phát triển ở các vùng ven biển.',
    correctAnswer: false,
    shortNote: 'Sai — nuôi trồng thuỷ sản còn phát triển ở vùng nước ngọt nội địa (sông, hồ, ao, ruộng trũng).',
  },
  {
    id: 'c',
    text: 'Đồng bằng sông Cửu Long là vùng nuôi trồng thuỷ sản lớn nhất nước ta.',
    correctAnswer: true,
    shortNote: 'Đúng — Đồng bằng sông Cửu Long đứng đầu cả nước về sản lượng nuôi trồng thuỷ sản.',
  },
  {
    id: 'd',
    text: 'Khai thác thuỷ sản quá mức không ảnh hưởng đến nguồn lợi thuỷ sản.',
    correctAnswer: false,
    shortNote: 'Sai — khai thác quá mức làm suy giảm nghiêm trọng nguồn lợi thuỷ sản và hệ sinh thái.',
  },
];

export const Q5_META = {
  number: 5 as const,
  title: 'Đúng/Sai – Ngành thuỷ sản Việt Nam',
  typeLabel: 'Xác định Đúng / Sai',
  instruction: 'Xác định mỗi nhận định sau là Đúng hay Sai.',
  maxScore: 2,
  pointsPerItem: 0.5,
  explanation:
    'Đáp án đúng: a) Đúng; b) Sai (nuôi trồng thuỷ sản phát triển cả ở vùng nước ngọt nội địa, không chỉ ven biển); c) Đúng; d) Sai (khai thác quá mức làm suy giảm nguồn lợi thuỷ sản).',
};

/* -------------------- CÂU 6: ĐIỀN KHUYẾT (1,5 điểm) -------------------- */

export interface Q6WordToken {
  id: string;
  word: string;
}

export interface Q6Sentence {
  id: Q6BlankId;
  label: string;
  beforeBlank: string;
  afterBlank: string;
  correctWord: string;
}

/**
 * Ngân hàng từ gồm 4 thẻ riêng biệt, trong đó có 2 thẻ "nuôi trồng" độc lập.
 */
export const Q6_WORD_BANK: Q6WordToken[] = [
  { id: 'w-baove', word: 'bảo vệ' },
  { id: 'w-nuoitrong-1', word: 'nuôi trồng' },
  { id: 'w-nuoitrong-2', word: 'nuôi trồng' },
  { id: 'w-khaithac', word: 'khai thác' },
];

export const Q6_SENTENCES: Q6Sentence[] = [
  {
    id: 'a',
    label: 'Câu a',
    beforeBlank: 'Ngành lâm nghiệp nước ta chú trọng trồng rừng, khoanh nuôi và',
    afterBlank: 'rừng.',
    correctWord: 'bảo vệ',
  },
  {
    id: 'b',
    label: 'Câu b',
    beforeBlank: 'Ngành thuỷ sản gồm hai hoạt động chính là khai thác và',
    afterBlank: 'thuỷ sản.',
    correctWord: 'nuôi trồng',
  },
  {
    id: 'c',
    label: 'Câu c',
    beforeBlank: 'Đồng bằng sông Cửu Long là vùng',
    afterBlank: 'thuỷ sản lớn nhất nước ta.',
    correctWord: 'nuôi trồng',
  },
];

export const Q6_META = {
  number: 6 as const,
  title: 'Điền khuyết – Xu hướng phát triển',
  typeLabel: 'Điền từ từ ngân hàng từ',
  instruction: 'Hoàn thành các câu bằng cách chọn từ thích hợp.',
  maxScore: 1.5,
  pointsPerItem: 0.5,
  explanation:
    'Đáp án đúng: Câu a: bảo vệ; Câu b: nuôi trồng; Câu c: nuôi trồng.',
};

export function createEmptyAnswers(): WorksheetAnswers {
  return {
    q1: {},
    q2: {},
    q3: {},
    q4: null,
    q5: {},
    q6: {},
  };
}

/** Fisher-Yates shuffle returning a new array */
export function shuffleItems<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
