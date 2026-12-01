import { ExamSet, Question, StudentProgress, TopicMeta } from '../types/quiz';
import { EXAMS_PART_1 } from './examsPart1';
import { EXAMS_PART_2 } from './examsPart2';
import { EXAMS_TAP1_QUESTIONS, TAP1_EXAM_SETS } from './examsTap1';
import { EXAMS_HAY_PART1, HAY_EXAM_SETS_PART1 } from './examsHayPart1';
import { EXAMS_HAY_PART2, HAY_EXAM_SETS_PART2 } from './examsHayPart2';

export const TOPICS: TopicMeta[] = [
  {
    id: 'numbers',
    name: 'Số tự nhiên & Cấu tạo số',
    shortName: 'Số tự nhiên',
    description: 'Hàng và lớp, làm tròn số, so sánh, đếm số lập từ chữ số và chữ số trang sách.',
    accentClass: 'text-blue-700',
  },
  {
    id: 'operations',
    name: 'Phép tính & Biểu thức',
    shortName: 'Phép tính',
    description: 'Tính giá trị biểu thức chứa chữ, tính nhanh, tìm thành phần chưa biết và bất đẳng thức.',
    accentClass: 'text-indigo-700',
  },
  {
    id: 'fractions',
    name: 'Phân số & Phép tính phân số',
    shortName: 'Phân số',
    description: 'Rút gọn, so sánh phân số, cộng trừ nhân chia phân số, tìm phân số của một số và biến đổi tử mẫu.',
    accentClass: 'text-fuchsia-700',
  },
  {
    id: 'average',
    name: 'Trung bình cộng',
    shortName: 'Trung bình cộng',
    description: 'Tính trung bình cộng dãy cách đều, trung bình có trọng số, bài toán nhiều hơn hoặc ít hơn mức trung bình.',
    accentClass: 'text-violet-700',
  },
  {
    id: 'measurement',
    name: 'Đại lượng & Đo lường',
    shortName: 'Đo lường',
    description: 'Đổi đơn vị khối lượng (tấn, tạ, yến, kg), diện tích (m², dm², cm²) và thời gian.',
    accentClass: 'text-emerald-700',
  },
  {
    id: 'geometry',
    name: 'Hình học & Quy luật hình',
    shortName: 'Hình học',
    description: 'Góc nhọn, góc vuông, góc tù, cạnh song song, chu vi, diện tích và đếm hình quy luật.',
    accentClass: 'text-amber-700',
  },
  {
    id: 'word-problems',
    name: 'Toán lời văn & Tổng – Hiệu',
    shortName: 'Toán lời văn',
    description: 'Tìm hai số khi biết tổng và hiệu, bài toán tuổi, rút về đơn vị và mua bán thực tế.',
    accentClass: 'text-rose-700',
  },
  {
    id: 'logic-time',
    name: 'Tư duy Logic & Thời gian',
    shortName: 'Logic & Thời gian',
    description: 'Thế kỉ, lịch tháng, đồng hồ, dãy số quy luật, xác suất và bài toán suy luận.',
    accentClass: 'text-cyan-700',
  },
];

export const DEFAULT_EXAM_SETS: ExamSet[] = [
  {
    id: 'de-1',
    code: 'Đề số 1',
    title: 'Đề luyện thi số 1 — Nền tảng Tổng – Hiệu & Hình học',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Tổng ôn biểu thức chứa chữ, đổi đơn vị đo khối lượng – diện tích, hình vuông khuyết góc và bài toán tuổi.',
  },
  {
    id: 'de-2',
    code: 'Đề số 2',
    title: 'Đề luyện thi số 2 — Dãy hình quy luật & Số trang',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Chinh phục bài toán đánh số trang, chữ số 0, dãy khối hình chữ T ngược và chu vi – diện tích hình khuyết.',
  },
  {
    id: 'de-3',
    code: 'Đề số 3',
    title: 'Đề luyện thi số 3 — Đếm góc, Thế kỉ & Xác suất',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Luyện kỹ năng nhận diện góc nhọn – góc tù, tính thế kỉ, chu vi hình chữ L và bài toán tổng – hiệu nâng cao.',
  },
  {
    id: 'de-4',
    code: 'Đề số 4',
    title: 'Đề luyện thi số 4 — Trực quan, Đồng hồ & Khối 3D',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Kết hợp bài toán đọc đồng hồ, bảng số liệu, ghép hình màu 3×3 và đếm khối lập phương xếp tầng.',
  },
  {
    id: 'de-5',
    code: 'Đề số 5',
    title: 'Đề luyện thi số 5 — Làm tròn số & Đếm tam giác',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Sơ đồ làm tròn hàng triệu – chục triệu, cấu tạo số, đếm 12 tam giác và dãy hình sao – tam giác đều.',
  },
  {
    id: 'de-6',
    code: 'Đề số 6',
    title: 'Đề luyện thi số 6 — Dãy số cách đều & Biểu thức',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Tăng tốc tính giá trị biểu thức, tìm số hạng thứ n của dãy cách đều và ghép hình chữ nhật – viên gạch.',
  },
  {
    id: 'de-7',
    code: 'Đề số 7',
    title: 'Đề luyện thi số 7 — Thực tế, Cân thăng bằng & Mảnh ghép',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: 'Giải toán cân thăng bằng, mua sắm siêu thị, mảnh ghép 9 chữ số, phân số cơ bản và điền 2 ô trống.',
  },
  {
    id: 'de-8',
    code: 'Đề số 8',
    title: 'Đề luyện thi số 8 — Tổng hợp toàn diện (40 câu)',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 40,
    description: 'Bộ đề mở rộng đầy đủ 40 câu theo tài liệu gốc: đường thẳng vuông góc – song song, sơ đồ Ven, dãy Fibonacci.',
  },
  ...TAP1_EXAM_SETS,
  ...HAY_EXAM_SETS_PART1,
  ...HAY_EXAM_SETS_PART2,
];

export const DEFAULT_QUESTIONS: Question[] = [
  ...EXAMS_PART_1,
  ...EXAMS_PART_2,
  ...EXAMS_TAP1_QUESTIONS,
  ...EXAMS_HAY_PART1,
  ...EXAMS_HAY_PART2,
];

const STORAGE_BANK_KEY = 'violympic_t4_bank_v4';
const STORAGE_PROGRESS_KEY = 'violympic_t4_progress_v1';

export interface StoredBank {
  examSets: ExamSet[];
  questions: Question[];
}

export function loadQuestionBank(): StoredBank {
  try {
    const raw = localStorage.getItem(STORAGE_BANK_KEY);
    if (!raw) {
      return { examSets: DEFAULT_EXAM_SETS, questions: DEFAULT_QUESTIONS };
    }
    const parsed = JSON.parse(raw) as StoredBank;
    if (Array.isArray(parsed.examSets) && Array.isArray(parsed.questions) && parsed.examSets.length > 0) {
      return parsed;
    }
  } catch {
    // fall back to default bank
  }
  return { examSets: DEFAULT_EXAM_SETS, questions: DEFAULT_QUESTIONS };
}

export function saveQuestionBank(bank: StoredBank): void {
  try {
    localStorage.setItem(STORAGE_BANK_KEY, JSON.stringify(bank));
  } catch {
    // ignore quota error
  }
}

export function resetQuestionBankToDefault(): StoredBank {
  const bank = { examSets: DEFAULT_EXAM_SETS, questions: DEFAULT_QUESTIONS };
  saveQuestionBank(bank);
  return bank;
}

export const EMPTY_PROGRESS: StudentProgress = {
  totalStars: 0,
  totalCorrect: 0,
  totalAttempted: 0,
  bestStreak: 0,
  bestByExam: {},
  recentHistory: [],
};

export function loadStudentProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as StudentProgress;
    if (typeof parsed.totalStars === 'number' && parsed.bestByExam) {
      return parsed;
    }
  } catch {
    // ignore
  }
  return EMPTY_PROGRESS;
}

export function saveStudentProgress(progress: StudentProgress): void {
  try {
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}
