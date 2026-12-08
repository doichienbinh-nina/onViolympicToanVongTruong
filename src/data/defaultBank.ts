import { ExamSet, GameMode, Question, SavedSessionState, StudentProgress, TopicMeta } from '../types/quiz';
import { EXAMS_PART_1 } from './examsPart1';
import { EXAMS_PART_2 } from './examsPart2';
import { EXAMS_TAP1_QUESTIONS, TAP1_EXAM_SETS } from './examsTap1';
import { EXAMS_HAY_PART1, HAY_EXAM_SETS_PART1 } from './examsHayPart1';
import { EXAMS_HAY_PART2, HAY_EXAM_SETS_PART2 } from './examsHayPart2';
import { EXAMS_VONG_TRUONG_2MADE, VONG_TRUONG_2MADE_SETS } from './examsVongTruong2MaDe';
import { EXAMS_VONG_TRUONG_0812, VONG_TRUONG_0812_SETS } from './examsVongTruong0812';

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
    title: 'Đề số 1',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-2',
    code: 'Đề số 2',
    title: 'Đề số 2',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-3',
    code: 'Đề số 3',
    title: 'Đề số 3',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-4',
    code: 'Đề số 4',
    title: 'Đề số 4',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-5',
    code: 'Đề số 5',
    title: 'Đề số 5',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-6',
    code: 'Đề số 6',
    title: 'Đề số 6',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-7',
    code: 'Đề số 7',
    title: 'Đề số 7',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 30,
    description: '',
  },
  {
    id: 'de-8',
    code: 'Đề số 8',
    title: 'Đề số 8',
    round: 'Vòng 7 — Cấp Trường',
    grade: 'Lớp 4',
    year: '2026 – 2027',
    durationMinutes: 40,
    description: '',
  },
  ...TAP1_EXAM_SETS,
  ...HAY_EXAM_SETS_PART1,
  ...HAY_EXAM_SETS_PART2,
  ...VONG_TRUONG_2MADE_SETS,
  ...VONG_TRUONG_0812_SETS,
];

export const DEFAULT_QUESTIONS: Question[] = [
  ...EXAMS_PART_1,
  ...EXAMS_PART_2,
  ...EXAMS_TAP1_QUESTIONS,
  ...EXAMS_HAY_PART1,
  ...EXAMS_HAY_PART2,
  ...EXAMS_VONG_TRUONG_2MADE,
  ...EXAMS_VONG_TRUONG_0812,
];

const STORAGE_BANK_KEY = 'violympic_t4_bank_v6';
const STORAGE_PROGRESS_KEY = 'violympic_t4_progress_v1';
const STORAGE_SESSIONS_KEY = 'violympic_t4_active_sessions_v1';

export interface StoredBank {
  examSets: ExamSet[];
  questions: Question[];
}

/**
 * Ensures newly bundled default exam sets (e.g. de-23..de-26) are seamlessly merged into
 * an existing cached or Firestore-loaded bank without overwriting existing sets or custom edits.
 */
export function mergeBankWithNewDefaults(bank: StoredBank): StoredBank {
  const existingExamIds = new Set(bank.examSets.map((e) => e.id));
  const missingExams = DEFAULT_EXAM_SETS.filter((e) => !existingExamIds.has(e.id));
  if (missingExams.length === 0) return bank;

  const missingExamIds = new Set(missingExams.map((e) => e.id));
  const existingQuestionIds = new Set(bank.questions.map((q) => q.id));
  const missingQuestions = DEFAULT_QUESTIONS.filter(
    (q) => missingExamIds.has(q.examId) && !existingQuestionIds.has(q.id)
  );

  return {
    examSets: [...bank.examSets, ...missingExams].sort((a, b) =>
      a.code.localeCompare(b.code, 'vi', { numeric: true })
    ),
    questions: [...bank.questions, ...missingQuestions],
  };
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
  wrongQuestionBank: {},
};

export function loadStudentProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as StudentProgress;
    if (typeof parsed.totalStars === 'number' && parsed.bestByExam) {
      return {
        ...EMPTY_PROGRESS,
        ...parsed,
        wrongQuestionBank: parsed.wrongQuestionBank ?? {},
      };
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

export function buildSessionKey(examId: string, mode: GameMode): string {
  return `${examId}::${mode}`;
}

export function loadSavedSessions(): Record<string, SavedSessionState> {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedSessionState>;
    if (!parsed || typeof parsed !== 'object') return {};
    const valid: Record<string, SavedSessionState> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v && Array.isArray(v.questions) && v.questions.length > 0 && v.examId && v.mode) {
        valid[k] = v;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

export function saveSavedSessions(sessions: Record<string, SavedSessionState>): void {
  try {
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // ignore quota error
  }
}
