import { SIMULATION_TEMPLATES } from './SimulationRegistry';
import {
  SimulationRecord,
  SimulationTemplateId,
  SimulationValidationResult,
} from './types';

function toNum(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function toNumList(v: unknown, fallback: number[]): number[] {
  if (Array.isArray(v)) {
    const parsed = v.map((x) => Number(x)).filter((n) => Number.isFinite(n));
    return parsed.length > 0 ? parsed : fallback;
  }
  if (typeof v === 'string') {
    const parsed = v
      .split(/[,;\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return parsed.length > 0 ? parsed : fallback;
  }
  return fallback;
}

/**
 * Deterministic mathematical & pedagogical validator (Section 25).
 * Ensures every simulation has mathematically sound Grade 4 parameters before rendering or publishing.
 */
export function validateSimulationParameters(
  templateId: SimulationTemplateId,
  rawParams: Record<string, unknown>
): SimulationValidationResult {
  const meta = SIMULATION_TEMPLATES[templateId];
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!meta) {
    return {
      valid: false,
      errors: [`Mẫu mô phỏng "${String(templateId)}" không tồn tại trong hệ thống.`],
      warnings: [],
      sanitized: {},
    };
  }

  const sanitized: Record<string, unknown> = {
    ...meta.defaultParameters,
    ...rawParams,
  };

  switch (templateId) {
    case 'SUM_DIFFERENCE_BAR_MODEL': {
      const total = toNum(sanitized.total, 120);
      const diff = toNum(sanitized.difference, 30);
      if (total <= 0) errors.push('Tổng hai số phải lớn hơn 0.');
      if (diff < 0) errors.push('Hiệu hai số không được âm.');
      if (diff >= total) errors.push('Hiệu hai số phải nhỏ hơn Tổng để Số bé là số dương.');
      if ((total + diff) % 2 !== 0) {
        errors.push('Tổng + Hiệu phải là số chẵn để hai số đều là số tự nhiên (Toán Lớp 4).');
      }
      sanitized.total = Math.max(2, Math.round(total));
      sanitized.difference = Math.max(0, Math.round(diff));
      break;
    }

    case 'PLACE_VALUE_TABLE':
    case 'ROUNDING_NUMBER': {
      const num = toNum(sanitized.number, 7054836);
      if (num < 0 || num > 999999999) {
        errors.push('Số tự nhiên phải nằm trong phạm vi từ 0 đến 999 999 999.');
      }
      sanitized.number = Math.max(0, Math.min(999999999, Math.round(num)));
      break;
    }

    case 'NUMBER_LINE': {
      const start = toNum(sanitized.start, 0);
      const step = toNum(sanitized.step, 10);
      const count = toNum(sanitized.count, 10);
      if (step <= 0) errors.push('Độ dài 1 bước nhảy trên trục số phải lớn hơn 0.');
      if (count < 2 || count > 20) errors.push('Số vạch chia trên trục số phải từ 2 đến 20.');
      sanitized.start = Math.round(start);
      sanitized.step = Math.max(1, Math.round(step));
      sanitized.count = Math.max(2, Math.min(20, Math.round(count)));
      sanitized.marker = toNum(sanitized.marker, start + step * 3);
      break;
    }

    case 'NUMBER_ORDERING': {
      const list = toNumList(sanitized.compareNumbers, [1487063, 2487603, 2847063, 2478630]);
      if (list.length < 2) errors.push('Cần ít nhất 2 số tự nhiên để so sánh và sắp xếp.');
      sanitized.compareNumbers = list.slice(0, 6).map((n) => Math.max(0, Math.round(n)));
      break;
    }

    case 'COLUMN_ADDITION': {
      const a = toNum(sanitized.operandA, 1234567);
      const b = toNum(sanitized.operandB, 720000);
      if (a < 0 || b < 0) errors.push('Các số hạng phải là số tự nhiên không âm.');
      sanitized.operandA = Math.max(0, Math.round(a));
      sanitized.operandB = Math.max(0, Math.round(b));
      break;
    }

    case 'COLUMN_SUBTRACTION': {
      const a = toNum(sanitized.operandA, 85724);
      const b = toNum(sanitized.operandB, 47561);
      if (a < 0 || b < 0) errors.push('Số bị trừ và số trừ phải không âm.');
      if (a < b) errors.push('Số bị trừ phải lớn hơn hoặc bằng Số trừ (Toán Lớp 4 chưa học số âm).');
      sanitized.operandA = Math.max(0, Math.round(a));
      sanitized.operandB = Math.max(0, Math.round(b));
      break;
    }

    case 'COLUMN_MULTIPLICATION': {
      const a = toNum(sanitized.operandA, 245);
      const b = toNum(sanitized.operandB, 36);
      if (a < 0 || b < 0) errors.push('Các thừa số phải không âm.');
      if (b > 999) warnings.push('Thừa số thứ hai lớn hơn 3 chữ số có thể làm bảng tích riêng hơi dài.');
      sanitized.operandA = Math.max(0, Math.round(a));
      sanitized.operandB = Math.max(0, Math.round(b));
      break;
    }

    case 'LONG_DIVISION': {
      const a = toNum(sanitized.operandA, 901);
      const b = toNum(sanitized.operandB, 7);
      const r = toNum(sanitized.remainder, 5);
      if (b <= 0) errors.push('Số chia / thương phải lớn hơn 0.');
      if (r < 0) errors.push('Số dư không được nhỏ hơn 0.');
      if (a < r) errors.push('Số bị chia phải lớn hơn hoặc bằng Số dư.');
      sanitized.operandA = Math.max(1, Math.round(a));
      sanitized.operandB = Math.max(1, Math.round(b));
      sanitized.remainder = Math.max(0, Math.round(r));
      break;
    }

    case 'MULTIPLICATION_ARRAY': {
      const rows = toNum(sanitized.rows, 6);
      const cols = toNum(sanitized.cols, 8);
      if (rows < 1 || rows > 12 || cols < 1 || cols > 15) {
        errors.push('Số hàng (1–12) và số cột (1–15) phải vừa khung hiển thị trực quan.');
      }
      sanitized.rows = Math.max(1, Math.min(12, Math.round(rows)));
      sanitized.cols = Math.max(1, Math.min(15, Math.round(cols)));
      sanitized.splitAt = Math.max(1, Math.min(Number(sanitized.cols) - 1, Math.round(toNum(sanitized.splitAt, 4))));
      break;
    }

    case 'ANGLE_MEASUREMENT':
    case 'ANGLE_CLASSIFICATION': {
      const deg = toNum(sanitized.targetDegrees, 85);
      if (deg < 5 || deg > 180) errors.push('Số đo góc Lớp 4 phải nằm trong khoảng 5° đến 180°.');
      sanitized.targetDegrees = Math.max(5, Math.min(180, Math.round(deg)));
      sanitized.initialRayDegrees = Math.max(5, Math.min(180, Math.round(toNum(sanitized.initialRayDegrees, 90))));
      break;
    }

    case 'PARALLEL_LINES':
    case 'PERPENDICULAR_LINES': {
      const deg = toNum(sanitized.angleDegrees, templateId === 'PARALLEL_LINES' ? 0 : 90);
      sanitized.angleDegrees = Math.max(-45, Math.min(175, Math.round(deg)));
      sanitized.gapPx = Math.max(30, Math.min(120, Math.round(toNum(sanitized.gapPx, 68))));
      break;
    }

    case 'AREA_GRID': {
      const w = toNum(sanitized.width, 8);
      const h = toNum(sanitized.height, 6);
      if (w < 1 || w > 16 || h < 1 || h > 12) {
        errors.push('Chiều dài (1–16) và chiều rộng (1–12) phải hợp lý để hiển thị lưới ô vuông.');
      }
      sanitized.width = Math.max(1, Math.min(16, Math.round(w)));
      sanitized.height = Math.max(1, Math.min(12, Math.round(h)));
      sanitized.unitSize = Math.max(1, Math.round(toNum(sanitized.unitSize, 1)));
      break;
    }

    case 'SHAPE_COMPOSITION': {
      const variant = String(sanitized.variant || 'cut-corners');
      if (variant === 'cut-corners' || variant === 'paper-split') {
        const sq = toNum(sanitized.squareArea, 64);
        const side = Math.round(Math.sqrt(sq));
        if (sq < 4 || side * side !== sq) {
          errors.push('Diện tích hình vuông phải là số chính phương (ví dụ: 16, 36, 49, 64, 81, 100...).');
        }
        sanitized.squareArea = Math.max(4, Math.round(sq));
        sanitized.rectArea = Math.max(4, Math.round(toNum(sanitized.rectArea, 144)));
      } else {
        const tiles = toNum(sanitized.tileCount, 12);
        if (tiles < 2 || tiles > 36) errors.push('Số hình vuông nhỏ phải từ 2 đến 36.');
        sanitized.tileCount = Math.max(2, Math.min(36, Math.round(tiles)));
        sanitized.unitSize = Math.max(1, Math.round(toNum(sanitized.unitSize, 2)));
      }
      break;
    }

    case 'GEOMETRIC_SOLID': {
      sanitized.viewAngle = Math.max(-60, Math.min(90, Math.round(toNum(sanitized.viewAngle, 35))));
      sanitized.height = Math.max(1, Math.min(5, Math.round(toNum(sanitized.height, 3))));
      break;
    }

    case 'BALANCE_SCALE': {
      const lv = toNum(sanitized.leftValue, 86);
      const rv = toNum(sanitized.rightValue, 100);
      if (lv < 0 || rv <= 0) errors.push('Khối lượng trên đĩa cân phải không âm và đĩa mục tiêu > 0.');
      sanitized.leftValue = Math.max(0, Math.round(lv));
      sanitized.rightValue = Math.max(1, Math.round(rv));
      break;
    }

    case 'UNIT_CONVERSION': {
      const lv = toNum(sanitized.leftValue, 37);
      if (lv <= 0) errors.push('Giá trị cần đổi đơn vị phải lớn hơn 0.');
      sanitized.leftValue = Math.max(1, Math.round(lv));
      break;
    }

    case 'INTERACTIVE_CLOCK': {
      const h = toNum(sanitized.startHours, 7);
      const m = toNum(sanitized.startMinutes, 30);
      const c = toNum(sanitized.centuryNumber, 19);
      if (h < 0 || h > 23 || m < 0 || m > 59) errors.push('Giờ (0–23) và phút (0–59) không hợp lệ.');
      if (c < 1 || c > 25) errors.push('Số thứ tự thế kỉ phải từ 1 đến 25.');
      sanitized.startHours = Math.max(0, Math.min(23, Math.round(h)));
      sanitized.startMinutes = Math.max(0, Math.min(59, Math.round(m)));
      sanitized.deltaMinutes = Math.max(0, Math.min(360, Math.round(toNum(sanitized.deltaMinutes, 45))));
      sanitized.centuryNumber = Math.max(1, Math.min(25, Math.round(c)));
      break;
    }

    case 'WORD_PROBLEM_BAR_MODEL': {
      const scene = String(sanitized.scene || 'shopping');
      if (scene === 'shopping') {
        const qA = toNum(sanitized.qtyA, 4);
        const pA = toNum(sanitized.priceA, 18000);
        const qB = toNum(sanitized.qtyB, 6);
        const pB = toNum(sanitized.priceB, 25000);
        if (qA <= 0 || qB <= 0 || pA <= 0 || pB <= 0) {
          errors.push('Số lượng và đơn giá phải lớn hơn 0.');
        }
        sanitized.qtyA = Math.max(1, Math.round(qA));
        sanitized.priceA = Math.max(1, Math.round(pA));
        sanitized.qtyB = Math.max(1, Math.round(qB));
        sanitized.priceB = Math.max(1, Math.round(pB));
      } else {
        const mult = toNum(sanitized.multiplier, 3);
        if (mult < 2) errors.push('Số lần gấp phải từ 2 trở lên.');
        sanitized.itemAValue = Math.max(1, Math.round(toNum(sanitized.itemAValue, 6180)));
        sanitized.extraDelta = Math.round(toNum(sanitized.extraDelta, 180));
        sanitized.multiplier = Math.max(2, Math.min(12, Math.round(mult)));
      }
      break;
    }

    case 'EXPRESSION_GROUPING': {
      const terms = toNumList(sanitized.terms, [25, 17, 4]);
      if (terms.length < 2) errors.push('Biểu thức cần ít nhất 2 số hạng / thừa số.');
      sanitized.terms = terms.slice(0, 6);
      break;
    }

    case 'EQUAL_GROUPS': {
      const total = toNum(sanitized.totalItems, 23);
      const groups = toNum(sanitized.groups, 4);
      if (total < 1 || total > 80) errors.push('Tổng số đồ vật phải từ 1 đến 80.');
      if (groups < 2 || groups > 10) errors.push('Số nhóm chia phải từ 2 đến 10.');
      sanitized.totalItems = Math.max(1, Math.min(80, Math.round(total)));
      sanitized.groups = Math.max(2, Math.min(10, Math.round(groups)));
      break;
    }

    case 'AVERAGE_DISTRIBUTION':
    case 'BAR_CHART': {
      const values = toNumList(sanitized.values, [27, 32, 33, 28]);
      if (values.length < 2) errors.push('Cần ít nhất 2 cột số liệu.');
      if (values.some((n) => n < 0)) errors.push('Số liệu biểu đồ / trung bình cộng không được âm.');
      sanitized.values = values.slice(0, 6).map((n) => Math.max(0, Math.round(n)));
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    sanitized,
  };
}

export function validateSimulationRecord(record: SimulationRecord): SimulationValidationResult {
  const base = validateSimulationParameters(record.templateId, record.parameters);
  const errors = [...base.errors];
  const warnings = [...base.warnings];

  if (!record.title || record.title.trim().length < 3) {
    errors.push('Tiêu đề mô phỏng phải có ít nhất 3 ký tự.');
  }
  if (!Array.isArray(record.hintSteps) || record.hintSteps.length !== 3) {
    errors.push('Mô phỏng phải có đủ 3 bước hướng dẫn giải tuần tự.');
  } else if (record.hintSteps.some((s) => !s.title.trim() || !s.content.trim())) {
    errors.push('Cả 3 bước hướng dẫn giải đều cần có tiêu đề và nội dung rõ ràng.');
  }
  if (record.revealRules?.allowInExamMode) {
    errors.push('Vi phạm quy tắc bảo vệ học tập: không được phép bật mô phỏng trong Chế độ Thi thử.');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    sanitized: base.sanitized,
  };
}
