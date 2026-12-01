import { Question } from '../types/quiz';

/**
 * Normalizes student input for primary-school math fill-in-the-blank answers:
 * - Trims whitespace
 * - Removes thousand separators (spaces, dots, commas) when the value is purely numeric
 * - Normalizes comparison operators (<, >, =)
 */
export function normalizeSingleValue(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed === '<' || trimmed === '>' || trimmed === '=') {
    return trimmed;
  }
  // Support fractions like "1499/2" or "1 499 / 2"
  const compactFraction = trimmed.replace(/\s+/g, '');
  if (/^-?\d+\/\d+$/.test(compactFraction)) {
    return compactFraction;
  }
  // Support decimal numbers with 1 or 2 fractional digits (e.g. "749,5" or "749.5")
  const compactDecimal = trimmed.replace(/\s+/g, '');
  if (/^-?\d+[.,]\d{1,2}$/.test(compactDecimal)) {
    const normalizedDec = compactDecimal.replace(',', '.');
    return String(Number(normalizedDec));
  }
  const strippedNumeric = trimmed.replace(/[\s.,]/g, '');
  if (/^-?\d+$/.test(strippedNumeric)) {
    // Strip leading zeros unless value is "0"
    return String(Number(strippedNumeric));
  }
  return trimmed.replace(/\s+/g, ' ');
}

export function checkQuestionAnswer(
  question: Question,
  userAnswer: string,
  dualUserAnswer?: [string, string]
): boolean {
  if (question.type === 'mcq') {
    return userAnswer.trim().toUpperCase() === question.correctAnswer.trim().toUpperCase();
  }

  if (question.type === 'dual-fill' && question.dualAnswers) {
    if (!dualUserAnswer) return false;
    const [a1, a2] = question.dualAnswers;
    const [u1, u2] = dualUserAnswer;
    return (
      normalizeSingleValue(u1) === normalizeSingleValue(a1) &&
      normalizeSingleValue(u2) === normalizeSingleValue(a2)
    );
  }

  const normalizedUser = normalizeSingleValue(userAnswer);
  if (!normalizedUser) return false;

  const validList = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  return validList.some((ans) => normalizeSingleValue(ans) === normalizedUser);
}

export function formatCorrectAnswerDisplay(question: Question): string {
  if (question.type === 'mcq' && question.options) {
    const idx = ['A', 'B', 'C', 'D'].indexOf(question.correctAnswer.toUpperCase());
    if (idx >= 0 && question.options[idx]) {
      return `${question.correctAnswer.toUpperCase()}. ${question.options[idx]}`;
    }
    return question.correctAnswer;
  }
  if (question.type === 'dual-fill' && question.dualAnswers) {
    const [l1, l2] = question.dualLabels ?? ['', ''];
    return `${question.dualAnswers[0]} ${l1} ${question.dualAnswers[1]} ${l2}`.trim();
  }
  return question.inputSuffix
    ? `${question.correctAnswer} ${question.inputSuffix}`
    : question.correctAnswer;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function hasSameOrder(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Shuffles multiple-choice options for every MCQ question and remaps `correctAnswer`
 * accordingly. Preserves questions whose option letters are fixed inside an SVG diagram
 * (`optionsInDiagram === true`). When `previousQuestions` is provided (or compared to
 * the original options), retries Fisher-Yates so the order visibly changes.
 */
export function shuffleQuestionsOptions(
  questions: Question[],
  previousQuestions?: Question[]
): Question[] {
  const prevById = new Map<string, Question>();
  if (previousQuestions) {
    previousQuestions.forEach((q) => prevById.set(q.id, q));
  }

  return questions.map((question) => {
    if (
      question.type !== 'mcq' ||
      !question.options ||
      question.options.length < 2 ||
      question.optionsInDiagram
    ) {
      return { ...question };
    }

    const correctIdx = OPTION_LETTERS.indexOf(
      question.correctAnswer.trim().toUpperCase() as (typeof OPTION_LETTERS)[number]
    );
    if (correctIdx < 0 || correctIdx >= question.options.length) {
      return { ...question };
    }

    const referenceOptions = prevById.get(question.id)?.options ?? question.options;
    const hasDistinctOptions = new Set(question.options).size > 1;

    let shuffled = question.options.map((text, idx) => ({
      text,
      isCorrect: idx === correctIdx,
    }));

    const maxAttempts = hasDistinctOptions ? 8 : 1;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const candidate = shuffled.map((item) => ({ ...item }));
      for (let i = candidate.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidate[i], candidate[j]] = [candidate[j], candidate[i]];
      }
      shuffled = candidate;
      if (
        !hasDistinctOptions ||
        !hasSameOrder(
          shuffled.map((item) => item.text),
          referenceOptions
        )
      ) {
        break;
      }
    }

    const newCorrectIdx = shuffled.findIndex((item) => item.isCorrect);
    return {
      ...question,
      options: shuffled.map((item) => item.text),
      correctAnswer: OPTION_LETTERS[newCorrectIdx] ?? question.correctAnswer,
    };
  });
}

