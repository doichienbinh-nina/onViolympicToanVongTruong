import { ExamSet, Question } from '../types/quiz';
import { SIMULATION_TEMPLATES } from './SimulationRegistry';
import { validateSimulationParameters } from './SimulationParameterValidator';
import {
  SimulationHintStep,
  SimulationRecord,
  SimulationTemplateId,
} from './types';

function cleanMathText(raw: string): string {
  return raw
    .replace(/^\[[^\]]+\]\s*/g, '')
    .replace(/\\[,;\s]/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\times/g, ' × ')
    .replace(/\\div/g, ' : ')
    .replace(/\\cdot/g, ' × ')
    .replace(/\\circ/g, '°')
    .replace(/\^\\circ/g, '°')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\square|\\Box/g, '□')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Extracts grouped Vietnamese integers like "7 054 836" or "18 000" or "194" */
function extractNumbers(text: string): number[] {
  const cleaned = cleanMathText(text);
  const matches = cleaned.match(/\d{1,3}(?:[ .]\d{3})+|\d+/g) ?? [];
  return matches
    .map((m) => Number(m.replace(/[ .]/g, '')))
    .filter((n) => Number.isFinite(n));
}

function parseRomanCentury(text: string): number | null {
  const m = text.match(/thế\s*k[ỉỷ]\s*(?:thứ\s*)?([IVX]+|\d+)/i);
  if (!m) return null;
  const tok = m[1].toUpperCase();
  if (/^\d+$/.test(tok)) return Math.max(1, Math.min(25, Number(tok)));
  const vals: Record<string, number> = { I: 1, V: 5, X: 10 };
  let total = 0;
  for (let i = 0; i < tok.length; i++) {
    const cur = vals[tok[i]] || 0;
    const nxt = vals[tok[i + 1]] || 0;
    total += cur < nxt ? -cur : cur;
  }
  return total >= 1 && total <= 25 ? total : null;
}

function buildHintStepsFromQuestion(
  templateId: SimulationTemplateId,
  q: Question
): [SimulationHintStep, SimulationHintStep, SimulationHintStep] {
  const defaults = SIMULATION_TEMPLATES[templateId].defaultHintSteps;
  const cleanExp = cleanMathText(q.explanation || '');
  const sentences = cleanExp
    .split(/(?<=[.!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  if (sentences.length >= 2) {
    return [
      {
        stepNumber: 1,
        title: defaults[0].title,
        content: defaults[0].content,
      },
      {
        stepNumber: 2,
        title: defaults[1].title,
        content: sentences.slice(0, Math.max(1, sentences.length - 1)).join(' '),
        formula: defaults[1].formula,
      },
      {
        stepNumber: 3,
        title: defaults[2].title,
        content: sentences[sentences.length - 1] || defaults[2].content,
      },
    ];
  }

  return [
    defaults[0],
    defaults[1],
    {
      stepNumber: 3,
      title: defaults[2].title,
      content: cleanExp || defaults[2].content,
    },
  ];
}

function makeRecord(
  q: Question,
  templateId: SimulationTemplateId,
  rawParams: Record<string, unknown>,
  title: string,
  examMap?: Map<string, ExamSet>,
  extraHiddenKeys: string[] = []
): SimulationRecord {
  const meta = SIMULATION_TEMPLATES[templateId];
  const validated = validateSimulationParameters(templateId, rawParams);
  const examCode = examMap?.get(q.examId)?.code ?? q.examId;
  const now = '2026-01-01T00:00:00.000Z';

  return {
    simulationId: `auto-${q.id}`,
    templateId,
    templateVersion: meta.templateVersion,
    subjectId: 'math',
    zoneId: meta.zoneId,
    lessonIds: [q.examId],
    topicIds: [q.topic],
    questionIds: [q.id],
    questionVersionId: `${q.id}-v1`,
    title,
    description: meta.description,
    parameters: validated.sanitized,
    unknowns: [...meta.defaultUnknowns],
    interactionConfig: {
      allowDrag: true,
      allowSliders: true,
      allowStepPlayback: meta.supportsPlayback,
      allowTools: true,
      lockGivensInQuiz: true,
      showMeasureReadoutInVisualize: false,
    },
    accessMode: 'visualize_only',
    revealRules: {
      allowTypeABeforeAnswer: true,
      allowInExamMode: false,
      requireSequentialSteps: true,
      hiddenKeysInVisualize: extraHiddenKeys,
    },
    hintSteps: buildHintStepsFromQuestion(templateId, q),
    sourceReference: `${examCode} · Câu ${q.order}`,
    reviewStatus: 'APPROVED',
    publicationStatus: 'published',
    createdAt: now,
    updatedAt: now,
    isAutoSuggested: true,
  };
}

/**
 * Deterministic Grade 4 Question -> SimulationRecord classifier (Section 21 & Section 24).
 * Zero runtime AI calls when students open simulations.
 */
export function classifyQuestionToSimulation(
  q: Question,
  examMap?: Map<string, ExamSet>
): SimulationRecord | null {
  const raw = cleanMathText(q.prompt);
  const lower = raw.toLowerCase();
  const nums = extractNumbers(raw);

  // 1. 3D Cube Stack / Geometric Solid (e.g., d21-25)
  if (
    lower.includes('khối lập phương') ||
    lower.includes('hình hộp chữ nhật') ||
    (lower.includes('chồng lên nhau') && !lower.includes('không chồng lên nhau'))
  ) {
    return makeRecord(
      q,
      'GEOMETRIC_SOLID',
      { shape: 'cube-stack', length: 3, width: 3, height: 3, viewAngle: 35 },
      'Mô hình 3D chồng khối lập phương (xoay & nhìn từ các phía)',
      examMap
    );
  }

  // 2. Cut Corners Perimeter Invariance (e.g., d22-13)
  if (lower.includes('cắt đi') && lower.includes('góc') && lower.includes('chu vi')) {
    const area = nums.find((n) => n >= 16 && n <= 400 && Math.round(Math.sqrt(n)) ** 2 === n) ?? 64;
    return makeRecord(
      q,
      'SHAPE_COMPOSITION',
      { variant: 'cut-corners', squareArea: area, unitLabel: lower.includes('dm') ? 'dm' : 'cm' },
      'Thí nghiệm đẩy cạnh hình vuông cắt 4 góc',
      examMap
    );
  }

  // 3. Paper split into square + rectangle (e.g., d21-16, d22-22)
  if (
    (lower.includes('tờ giấy') && lower.includes('hình vuông') && lower.includes('hình chữ nhật')) ||
    (q.diagram?.kind === 'paper-144-64')
  ) {
    return makeRecord(
      q,
      'SHAPE_COMPOSITION',
      { variant: 'paper-split', rectArea: 144, squareArea: 64, unitLabel: 'cm' },
      'Mô hình ghép mảnh chữ nhật 144 cm² & hình vuông 64 cm²',
      examMap
    );
  }

  // 4. Arrange N unit squares into rectangle (e.g., d21-21, d21-26, d22-23, d22-26)
  if (
    (lower.includes('hình vuông') && (lower.includes('ghép thành') || lower.includes('xếp theo'))) ||
    (lower.includes('lát sân') && lower.includes('viên gạch'))
  ) {
    const tileCount = nums.find((n) => n >= 4 && n <= 36) ?? 12;
    const unitSize = nums.find((n) => n >= 1 && n <= 10 && n !== tileCount) ?? 2;
    return makeRecord(
      q,
      'SHAPE_COMPOSITION',
      {
        variant: 'tile-arrange',
        tileCount,
        unitSize,
        unitLabel: lower.includes('dm') ? 'dm' : 'cm',
      },
      `Thử nghiệm ghép ${tileCount} ô vuông thành hình chữ nhật`,
      examMap
    );
  }

  // 5. Angles: Measurement & Classification (e.g., d21-01, d21-05, d22-11)
  if (
    lower.includes('góc tù') ||
    lower.includes('góc nhọn') ||
    lower.includes('góc vuông') ||
    lower.includes('góc bẹt') ||
    lower.includes('thước đo góc') ||
    lower.includes('số đo') && lower.includes('góc')
  ) {
    const degMatch = raw.match(/(\d{1,3})\s*°/);
    const deg = degMatch ? Math.max(10, Math.min(180, Number(degMatch[1]))) : 85;
    const isClassify = Boolean(degMatch) || lower.includes('góc gì') || lower.includes('góc tù');
    return makeRecord(
      q,
      isClassify ? 'ANGLE_CLASSIFICATION' : 'ANGLE_MEASUREMENT',
      { targetDegrees: deg, initialRayDegrees: 90, hideTargetReadout: true },
      degMatch
        ? `Thước đo góc & Ê ke kiểm tra góc ${deg}°`
        : 'Phòng thí nghiệm đo góc 180° & Ê ke 90°',
      examMap
    );
  }

  // 6. Parallel & Perpendicular Lines
  if (lower.includes('song song')) {
    return makeRecord(
      q,
      'PARALLEL_LINES',
      { angleDegrees: 0, gapPx: 70 },
      'Khám phá cặp cạnh / đường thẳng song song',
      examMap
    );
  }
  if (lower.includes('vuông góc')) {
    return makeRecord(
      q,
      'PERPENDICULAR_LINES',
      { angleDegrees: 90, gapPx: 68 },
      'Kiểm tra hai đường thẳng vuông góc bằng Ê ke',
      examMap
    );
  }

  // 7. Area & Perimeter Rectangle/Square Grid (e.g., d21-13)
  if (
    (lower.includes('diện tích') || lower.includes('chu vi')) &&
    (lower.includes('hình chữ nhật') || lower.includes('hình vuông') || lower.includes('khu vườn') || lower.includes('mảnh đất'))
  ) {
    const w = nums.find((n) => n >= 2 && n <= 16) ?? 8;
    const h = nums.find((n) => n >= 2 && n <= 12 && n !== w) ?? 6;
    return makeRecord(
      q,
      'AREA_GRID',
      {
        variant: 'unit-grid',
        width: Math.min(12, Math.max(3, w)),
        height: Math.min(8, Math.max(2, h)),
        unitSize: 1,
        unitLabel: lower.includes(' m') || lower.includes('m²') ? 'm' : lower.includes('dm') ? 'dm' : 'cm',
      },
      'Lưới ô vuông trực quan Diện tích & Chu vi',
      examMap
    );
  }

  // 8. Sum–Difference Bar Model (including consecutive even/odd numbers with given sum! e.g., d21-27, d22-30)
  if (
    (lower.includes('tổng') && lower.includes('hiệu')) ||
    (lower.includes('hai số chẵn liên tiếp') && lower.includes('tổng')) ||
    (lower.includes('hai số lẻ liên tiếp') && lower.includes('tổng')) ||
    (lower.includes('hai số tự nhiên liên tiếp') && lower.includes('tổng')) ||
    (lower.includes('tổng của hai số') && (lower.includes('hơn') || lower.includes('kém')))
  ) {
    let total = nums[0] ?? 120;
    let diff = nums[1] ?? 30;
    if (lower.includes('hai số chẵn liên tiếp') || lower.includes('hai số lẻ liên tiếp')) {
      total = nums.find((n) => n >= 6) ?? 194;
      diff = 2;
    } else if (lower.includes('hai số tự nhiên liên tiếp')) {
      total = nums.find((n) => n >= 5) ?? 99;
      diff = 1;
    } else if (nums.length >= 2) {
      const sorted = [...nums].filter((n) => n > 0).sort((a, b) => b - a);
      total = sorted[0] ?? 120;
      diff = sorted[1] ?? 20;
    }
    if ((total + diff) % 2 !== 0) diff = Math.max(1, diff - 1);
    if (diff >= total) {
      total = 120;
      diff = 30;
    }
    const askWhich = lower.includes('số lớn') || lower.includes('lớn hơn')
      ? 'large'
      : lower.includes('số bé') || lower.includes('bé hơn')
        ? 'small'
        : 'both';
    return makeRecord(
      q,
      'SUM_DIFFERENCE_BAR_MODEL',
      { total, difference: diff, labelLarge: 'Số lớn', labelSmall: 'Số bé', unit: '', askWhich },
      `Sơ đồ đoạn thẳng Tổng (${total}) – Hiệu (${diff})`,
      examMap
    );
  }

  // 9. Contextual Word Problems: Shopping (d22-21) & Multi-step Library/Ratio (d21-18)
  if (lower.includes('mua') && lower.includes('đồng') && nums.length >= 4) {
    const qtyA = nums[0] <= 20 ? nums[0] : 4;
    const priceA = nums.find((n) => n >= 1000) ?? 18000;
    const rest = nums.filter((n) => n !== qtyA && n !== priceA);
    const qtyB = rest.find((n) => n >= 1 && n <= 20) ?? 6;
    const priceB = rest.find((n) => n >= 1000) ?? 25000;
    return makeRecord(
      q,
      'WORD_PROBLEM_BAR_MODEL',
      {
        scene: 'shopping',
        itemALabel: 'Món hàng 1',
        itemBLabel: 'Món hàng 2',
        qtyA,
        priceA,
        qtyB,
        priceB,
        unit: 'đồng',
      },
      'Mô hình gian hàng mua bán & tính tổng tiền',
      examMap
    );
  }

  if (
    (lower.includes('gấp') && lower.includes('lần') && (lower.includes('quyển') || lower.includes('buổi sáng') || lower.includes('thư viện') || lower.includes('bao'))) ||
    (lower.includes('thêm') && lower.includes('gấp'))
  ) {
    const itemA = nums.find((n) => n >= 20) ?? 6180;
    const extra = nums.find((n) => n !== itemA && n >= 10 && n < itemA) ?? 180;
    const mult = nums.find((n) => n >= 2 && n <= 10 && n !== itemA && n !== extra) ?? 3;
    return makeRecord(
      q,
      'WORD_PROBLEM_BAR_MODEL',
      {
        scene: 'library',
        itemALabel: lower.includes('buổi sáng') ? 'Buổi sáng' : 'Nhóm thứ nhất',
        itemBLabel: lower.includes('buổi chiều') ? 'Buổi chiều' : 'Nhóm thứ hai',
        itemAValue: itemA,
        extraDelta: lower.includes('bớt') ? -extra : extra,
        multiplier: mult,
        unit: lower.includes('quyển') ? 'quyển vở' : lower.includes('kg') ? 'kg' : 'phần',
      },
      'Sơ đồ bài toán nhiều bước theo bối cảnh',
      examMap
    );
  }

  // 10. Average & Bar Chart (t1-58, t1-59, etc.)
  if (lower.includes('biểu đồ')) {
    const chartVals = nums.filter((n) => n >= 1 && n <= 500).slice(0, 5);
    return makeRecord(
      q,
      'BAR_CHART',
      {
        values: chartVals.length >= 2 ? chartVals : [27, 32, 33, 28],
        labels: (chartVals.length >= 2 ? chartVals : [27, 32, 33, 28]).map((_, i) => `Mục ${i + 1}`),
        unit: lower.includes('học sinh') ? 'học sinh' : 'đơn vị',
        chartStyle: 'bar',
      },
      'Biểu đồ cột & Biểu đồ tranh tương tác',
      examMap
    );
  }

  if (lower.includes('trung bình cộng') || lower.includes('trung bình mỗi')) {
    const avgVals = nums.filter((n) => n >= 2 && n <= 500).slice(0, 5);
    if (avgVals.length >= 2) {
      return makeRecord(
        q,
        'AVERAGE_DISTRIBUTION',
        {
          values: avgVals,
          labels: avgVals.map((_, i) => `Nhóm ${i + 1}`),
          objectType: 'cubes',
          unit: '',
        },
        'San đều đồ vật khám phá Số trung bình cộng',
        examMap
      );
    }
  }

  // 11. Clock & Century (e.g., d21-10, d21-28, d22-10)
  if (lower.includes('thế kỉ') || lower.includes('thế kỷ')) {
    const century = parseRomanCentury(raw) ?? 19;
    return makeRecord(
      q,
      'INTERACTIVE_CLOCK',
      { modeKind: 'century', centuryNumber: century },
      `Dòng thời gian Thế kỉ thứ ${century}`,
      examMap
    );
  }

  if (raw.match(/\d{1,2}\s*:\s*\d{2}/) || (lower.includes('giờ') && lower.includes('phút'))) {
    const tm = raw.match(/(\d{1,2})\s*:\s*(\d{2})/);
    const startHours = tm ? Number(tm[1]) : 7;
    const startMinutes = tm ? Number(tm[2]) : 30;
    const mins = nums.filter((n) => n >= 5 && n <= 120 && n !== startHours && n !== startMinutes);
    const delta = mins.reduce((a, b) => a + b, 0) || 45;
    return makeRecord(
      q,
      'INTERACTIVE_CLOCK',
      {
        modeKind: 'clock',
        startHours,
        startMinutes,
        deltaMinutes: Math.min(240, delta),
        direction: lower.includes('thức dậy') || lower.includes('trước') ? 'backward' : 'forward',
      },
      'Đồng hồ tương tác tính giờ và phút',
      examMap
    );
  }

  // 12. Mass Balance & Unit Conversion (e.g., d21-07, d21-12, d22-07)
  if (lower.includes('tấn') || lower.includes('tạ') || lower.includes('yến')) {
    if (lower.includes('cần chở thêm') || lower.includes('tổng khối lượng')) {
      return makeRecord(
        q,
        'BALANCE_SCALE',
        {
          category: 'mass',
          leftValue: 86,
          rightValue: 100,
          unit: 'yến',
          leftLabel: '8 tạ 6 yến',
          rightLabel: '1 tấn',
        },
        'Cân thăng bằng đổi khối lượng tấn – tạ – yến',
        examMap
      );
    }
    return makeRecord(
      q,
      'UNIT_CONVERSION',
      { category: 'mass', leftValue: nums[0] ?? 37, rightValue: nums[0] ?? 37, unit: 'kg' },
      'Bậc thang đổi đơn vị khối lượng (tấn – tạ – yến – kg)',
      examMap
    );
  }

  if (lower.includes('cm²') || lower.includes('dm²') || lower.includes('m²') || lower.includes('cm^2') || lower.includes('dm^2')) {
    return makeRecord(
      q,
      'UNIT_CONVERSION',
      { category: 'area', leftValue: nums[0] ?? 5, rightValue: nums[0] ?? 5, unit: 'dm²' },
      'Bậc thang đổi đơn vị diện tích (m² – dm² – cm²)',
      examMap
    );
  }

  // 13. Expression Grouping (Convenient calculation)
  if (lower.includes('thuận tiện') || lower.includes('nhẩm') || (raw.includes('×') && nums.length >= 3 && nums.some((n) => [25, 125, 4, 8, 2, 5, 50].includes(n)))) {
    const terms = nums.slice(0, 4);
    if (terms.length >= 3) {
      const op = raw.includes('×') ? '×' : raw.includes('+') ? '+' : '-';
      return makeRecord(
        q,
        'EXPRESSION_GROUPING',
        { terms, operator: op },
        'Phòng biến đổi biểu thức (Đổi chỗ & Gom ngoặc)',
        examMap
      );
    }
  }

  // 14. Long Division with Remainder (e.g., d21-09, d22-01: 901 : □ = 7 (dư 5))
  const hasRemainderWord = /(?:^|[\s(])(?:số\s+)?dư(?=$|[\s.,):;])/.test(lower);
  if (hasRemainderWord && (raw.includes(':') || lower.includes('chia'))) {
    let a = nums[0] ?? 901;
    let b = Math.max(1, nums[1] ?? 7);
    let r = nums[2] ?? 5;
    if (lower.includes('tìm số bị chia') || (lower.includes('tìm một số') && lower.includes('chia cho'))) {
      // Dividend unknown: construct a valid representative dividend for visualization
      const divisor = Math.max(2, nums[0] ?? 24);
      const quotient = Math.max(1, nums[1] ?? 16);
      const rem = nums[2] !== undefined ? Math.min(divisor - 1, nums[2]) : divisor - 1;
      a = divisor * quotient + rem;
      b = divisor;
      r = rem;
    } else if (a <= r) {
      const sortedDesc = [...nums].sort((x, y) => y - x);
      a = Math.max(sortedDesc[0] ?? 901, 10);
      b = Math.max(1, sortedDesc[1] ?? 7);
      r = Math.min(sortedDesc[2] ?? 0, Math.max(0, a - 1));
    }
    return makeRecord(
      q,
      'LONG_DIVISION',
      {
        operandA: a,
        operandB: b,
        remainder: Math.max(0, Math.min(r, a - 1)),
        unknownField: raw.includes('□') || lower.includes('ô trống') ? 'divisor' : 'result',
      },
      'Đặt tính phép chia có dư trên giấy ô ly',
      examMap
    );
  }

  // 15. Rounding Number (e.g., d21-19)
  if (lower.includes('làm tròn')) {
    const big = nums.find((n) => n >= 1000) ?? 18705681;
    const target = lower.includes('hàng triệu')
      ? 'million'
      : lower.includes('chục nghìn')
        ? 'ten-thousand'
        : 'hundred-thousand';
    return makeRecord(
      q,
      'ROUNDING_NUMBER',
      { number: big, roundTarget: target },
      'Trục số phóng đại Làm tròn số',
      examMap
    );
  }

  // 16. Place Value Table (e.g., d21-02, d22-12, d22-19, d22-27)
  if (
    lower.includes('đọc số') ||
    lower.includes('giá trị của chữ số') ||
    lower.includes('hàng chục nghìn') ||
    lower.includes('hàng trăm nghìn') ||
    lower.includes('lớp triệu') ||
    lower.includes('lớp nghìn') ||
    lower.includes('số tròn triệu')
  ) {
    const big = nums.find((n) => n >= 1000) ?? 7054836;
    const digit = nums.find((n) => n >= 0 && n <= 9 && n !== big);
    return makeRecord(
      q,
      'PLACE_VALUE_TABLE',
      { number: big, highlightDigit: digit },
      'Bảng Hàng và Lớp · Cấu tạo số tự nhiên',
      examMap
    );
  }

  // 17. Ordering / Comparing Large Numbers (e.g., d21-08, d22-09)
  if (lower.includes('số lớn nhất') || lower.includes('số bé nhất') || lower.includes('thứ tự từ')) {
    const optionNums = (q.options ?? [])
      .map((opt) => extractNumbers(opt)[0])
      .filter((n): n is number => Number.isFinite(n) && n > 10);
    if (optionNums.length >= 2) {
      return makeRecord(
        q,
        'NUMBER_ORDERING',
        { number: optionNums[0], compareNumbers: optionNums.slice(0, 4) },
        'So sánh & sắp xếp thẻ số tự nhiên',
        examMap
      );
    }
  }

  // 18. Column Addition / Subtraction / Multiplication (e.g., d21-06, d21-15, d22-06, d22-15)
  if (
    (lower.includes('tổng của') || raw.includes('+')) &&
    nums.length >= 2 &&
    nums[0] >= 100 &&
    nums[1] >= 100
  ) {
    return makeRecord(
      q,
      'COLUMN_ADDITION',
      { operandA: nums[0], operandB: nums[1] },
      'Đặt tính Phép cộng thẳng cột trên giấy ô ly',
      examMap
    );
  }

  if (
    (raw.includes('−') || raw.includes(' - ') || lower.includes('hiệu của') || lower.includes('phép trừ')) &&
    nums.length >= 2 &&
    nums[0] >= nums[1] &&
    nums[0] >= 100
  ) {
    return makeRecord(
      q,
      'COLUMN_SUBTRACTION',
      { operandA: nums[0], operandB: nums[1] },
      'Đặt tính Phép trừ có nhớ trên giấy ô ly',
      examMap
    );
  }

  if ((raw.includes('×') || lower.includes('tích của')) && nums.length >= 2 && nums[0] >= 10 && nums[1] >= 2 && nums[1] <= 999) {
    return makeRecord(
      q,
      'COLUMN_MULTIPLICATION',
      { operandA: nums[0], operandB: nums[1] },
      'Đặt tính Phép nhân & Tích riêng trên giấy ô ly',
      examMap
    );
  }

  return null;
}

/**
 * Generates deterministic auto-matched simulations for the entire question bank,
 * then merges owner-customized/cloud simulations on top (cloud/custom always takes priority).
 */
export function buildMergedSimulationCatalog(
  questions: Question[],
  exams: ExamSet[],
  customSimulations: SimulationRecord[]
): SimulationRecord[] {
  const examMap = new Map<string, ExamSet>();
  exams.forEach((e) => examMap.set(e.id, e));

  const customByQuestionId = new Map<string, SimulationRecord>();
  const customById = new Map<string, SimulationRecord>();
  customSimulations.forEach((sim) => {
    customById.set(sim.simulationId, sim);
    sim.questionIds.forEach((qid) => customByQuestionId.set(qid, sim));
  });

  const merged: SimulationRecord[] = [...customSimulations];

  for (const q of questions) {
    if (customByQuestionId.has(q.id)) continue;
    const autoSim = classifyQuestionToSimulation(q, examMap);
    if (autoSim && !customById.has(autoSim.simulationId)) {
      merged.push(autoSim);
    }
  }

  return merged;
}

/**
 * Resolves the highest-priority active simulation for a given quiz question:
 * 1. Owner-saved / Cloud published SimulationRecord targeting question.id
 * 2. Deterministic auto-matched SimulationRecord for question
 */
export function resolveSimulationForQuestion(
  question: Question,
  simulations: SimulationRecord[],
  examMap?: Map<string, ExamSet>
): SimulationRecord | null {
  const custom = simulations.find(
    (s) => !s.isAutoSuggested && s.questionIds.includes(question.id)
  );
  if (custom) {
    return custom.publicationStatus === 'hidden' ? null : custom;
  }

  const prebuilt = simulations.find(
    (s) => s.questionIds.includes(question.id) && s.publicationStatus === 'published'
  );
  if (prebuilt) return prebuilt;

  return classifyQuestionToSimulation(question, examMap);
}
