import {
  SimulationAccessDecision,
  SimulationAccessInput,
  SimulationAccessMode,
  SimulationRecord,
} from './types';

/**
 * Learning Protection Access Controller (Sections 10, 14, 19, 25).
 * Enforces:
 * 1. Simulations are strictly locked in active Exam Mode (Thi thử).
 * 2. Before answering a question in Practice/Climb, ONLY Type A (visualize_only) is allowed — zero spoilers.
 * 3. After answering or in Post-Exam Review, Type B (guided_solution) unlocks with 3 sequential steps.
 * 4. In Math Lab Hub or Admin Preview, Type C (explore_sandbox) and Type B are open.
 */
export function evaluateSimulationAccess(
  input: SimulationAccessInput
): SimulationAccessDecision {
  const { record, context, quizMode, hasAnsweredCurrent = false, requestedMode } = input;

  if (context === 'admin') {
    return {
      allowed: true,
      effectiveMode: requestedMode ?? 'explore_sandbox',
      canSwitchToGuided: true,
      reason: 'Chế độ xem trước của giáo viên / quản trị viên.',
    };
  }

  if (record.publicationStatus === 'hidden') {
    return {
      allowed: false,
      effectiveMode: 'visualize_only',
      canSwitchToGuided: false,
      reason: 'Mô phỏng này đang được giáo viên tạm ẩn.',
    };
  }

  if (context === 'math-lab') {
    return {
      allowed: true,
      effectiveMode: requestedMode ?? 'explore_sandbox',
      canSwitchToGuided: true,
      reason: 'Phòng thí nghiệm Math Lab cho phép khám phá tự do không ảnh hưởng điểm thi.',
    };
  }

  if (context === 'review') {
    return {
      allowed: true,
      effectiveMode: requestedMode === 'visualize_only' ? 'visualize_only' : 'guided_solution',
      canSwitchToGuided: true,
      reason: 'Chế độ xem lại sau nộp bài mở khóa hướng dẫn giải 3 bước.',
    };
  }

  // Active quiz session: strictly block in Exam mode!
  if (quizMode === 'exam') {
    return {
      allowed: false,
      effectiveMode: 'visualize_only',
      canSwitchToGuided: false,
      reason: 'Chế độ Thi thử khóa toàn bộ mô phỏng để đảm bảo đánh giá công bằng.',
    };
  }

  // Practice / Climb before answering: Type A only (visualize_only)
  if (!hasAnsweredCurrent) {
    if (!record.revealRules.allowTypeABeforeAnswer) {
      return {
        allowed: false,
        effectiveMode: 'visualize_only',
        canSwitchToGuided: false,
        reason: 'Mô phỏng chỉ mở khóa sau khi học sinh trả lời câu hỏi này.',
      };
    }
    return {
      allowed: true,
      effectiveMode: 'visualize_only',
      canSwitchToGuided: false,
      reason: 'Chế độ trực quan đề bài (Loại A) — không tiết lộ đáp án trước khi trả lời.',
    };
  }

  // Practice / Climb after answering: allow switching between Type A and Type B
  const resolvedMode: SimulationAccessMode =
    requestedMode === 'visualize_only' ? 'visualize_only' : 'guided_solution';

  return {
    allowed: true,
    effectiveMode: resolvedMode,
    canSwitchToGuided: true,
    reason: 'Đã trả lời — học sinh có thể mở hướng dẫn giải 3 bước (Loại B).',
  };
}

/**
 * Strips spoiler-sensitive parameter flags when rendering in `visualize_only` (Type A).
 */
export function sanitizeParametersForMode(
  record: SimulationRecord,
  effectiveMode: SimulationAccessMode
): Record<string, unknown> {
  const safe: Record<string, unknown> = { ...record.parameters };

  if (effectiveMode === 'visualize_only') {
    safe.revealAnswer = false;
    safe.showFormula = false;
    safe.hideTargetReadout = true;
    for (const hiddenKey of record.revealRules.hiddenKeysInVisualize ?? []) {
      delete safe[hiddenKey];
    }
  } else {
    safe.revealAnswer = true;
    safe.showFormula = true;
    safe.hideTargetReadout = false;
  }

  return safe;
}
