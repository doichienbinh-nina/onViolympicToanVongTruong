export type TopicId =
  | 'numbers'
  | 'operations'
  | 'fractions'
  | 'average'
  | 'measurement'
  | 'geometry'
  | 'word-problems'
  | 'logic-time';

export type QuestionType = 'mcq' | 'fill' | 'dual-fill';

export type DiagramKind =
  | 'l-notched-square'
  | 'grid-2xn'
  | 'inverted-t-blocks'
  | 'u-notched-rect'
  | 'l-perimeter'
  | 'rect-peak-angles'
  | 'parallelogram-diag'
  | 'rhombus-diags-obtuse'
  | 'pentagon-right-angles'
  | 'blue-balls-box'
  | 'data-table'
  | 'clock-face'
  | 'water-jugs'
  | 'number-bricks'
  | 'mosaic-addition'
  | 'isometric-cubes'
  | 'rounding-green-box'
  | 'rounding-flowchart'
  | 'star-square-pattern'
  | 'triangle-tessellation'
  | 'count-triangles-12'
  | 'four-rects-grid'
  | 'three-green-bricks'
  | 'shop-items-travel'
  | 'arrow-subtract'
  | 'heart-rounding'
  | 'parrot-equation'
  | 'puzzle-nine-digits'
  | 'star-equation'
  | 'balance-scale'
  | 'bakery-items'
  | 'trapezoid-perp'
  | 'trapezoid-parallel'
  | 'three-line-pairs'
  | 'cut-corners-square'
  | 'toy-food-shop'
  | 'rice-divide-9'
  | 'green-square-frame'
  | 'rhombus-perp-diags'
  | 'sacks-total-kg'
  | 'rect-parallelogram-mbnd'
  | 'rect-obtuse-geif'
  | 'paper-144-64'
  | 'bee-even-paths'
  | 'cubes-right-view-7'
  | 'squares-lan-van-8'
  | 'square-diamond-eq'
  | 'mango-basket'
  | 'toy-ball-car-price'
  | 'four-clocks-straight-angle'
  | 'fourteen-cups-row'
  | 'cubes-left-view-6'
  | 'pencil-cup-3-colors'
  | 'rect-abnm-mncd'
  | 'squares-hai-ha-12'
  | 'rabbit-even-paths'
  | 'paper-60-25'
  | 'custom-svg';

export interface TableDiagramData {
  headers: string[];
  rows: Array<Array<{ text: string; highlight?: 'yellow' | 'blue' }>>;
  layout?: 'horizontal' | 'vertical';
}

export interface ClockDiagramData {
  hours: number;
  minutes: number;
}

export interface DiagramConfig {
  kind: DiagramKind;
  caption?: string;
  tableData?: TableDiagramData;
  clockData?: ClockDiagramData;
  showSolutionOverlay?: boolean;
  customSvg?: string;
  variant?: string;
}

export interface Question {
  id: string;
  examId: string;
  order: number;
  type: QuestionType;
  topic: TopicId;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  /** For dual-fill questions, e.g. ["2", "30"] */
  dualAnswers?: [string, string];
  /** Labels displayed beside fill-in inputs, e.g. ["phút", "giây"] */
  dualLabels?: [string, string];
  /** Optional text displayed before/after a single fill-in input */
  inputPrefix?: string;
  inputSuffix?: string;
  /** Acceptable alternative answers (optional) */
  acceptedAnswers?: string[];
  explanation: string;
  diagram?: DiagramConfig;
  /** If true, question has visual A/B/C options rendered inside the diagram */
  optionsInDiagram?: boolean;
}

export interface ExamSet {
  id: string;
  code: string;
  title: string;
  round: string;
  grade: string;
  year: string;
  durationMinutes: number;
  description: string;
}

export type GameMode = 'practice' | 'exam' | 'climb';

export interface ExamAttemptRecord {
  examId: string;
  mode: GameMode;
  correctCount: number;
  totalCount: number;
  score: number;
  stars: number;
  elapsedSeconds: number;
  completedAt: string;
}

export interface WrongQuestionEntry {
  questionId: string;
  wrongCount: number;
  lastWrongAt: string;
  lastUserAnswer?: string;
}

export interface AnswerState {
  value: string;
  dualValue?: [string, string];
  checked: boolean;
  isCorrect: boolean;
}

export interface SavedSessionState {
  sessionKey: string;
  attemptId?: string;
  examId: string;
  title: string;
  subtitle: string;
  mode: GameMode;
  durationMinutes: number;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, AnswerState>;
  flagged: Record<string, boolean>;
  streak: number;
  bestStreakRun: number;
  hearts: number;
  elapsedSeconds: number;
  remainingSeconds: number;
  updatedAt: string;
}

export interface StudentProgress {
  totalStars: number;
  totalCorrect: number;
  totalAttempted: number;
  bestStreak: number;
  bestByExam: Record<
    string,
    {
      bestScore: number;
      bestCorrect: number;
      totalCount: number;
      stars: number;
      attempts: number;
    }
  >;
  recentHistory: ExamAttemptRecord[];
  /** Personal bank of questions answered incorrectly, cleared once conquered */
  wrongQuestionBank?: Record<string, WrongQuestionEntry>;
}

export interface TopicMeta {
  id: TopicId;
  name: string;
  shortName: string;
  description: string;
  accentClass: string;
}
