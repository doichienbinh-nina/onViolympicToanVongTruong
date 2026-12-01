import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DiagramConfig,
  ExamSet,
  Question,
  QuestionType,
  TableDiagramData,
  TopicId,
} from '../types/quiz';
import { StoredBank } from '../data/defaultBank';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_TYPES: QuestionType[] = ['mcq', 'fill', 'dual-fill'];
const VALID_TOPICS: TopicId[] = [
  'numbers',
  'operations',
  'fractions',
  'average',
  'measurement',
  'geometry',
  'word-problems',
  'logic-time',
];

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  if (cleaned.length >= 1 && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`.slice(0, 64);
}

function clampString(val: string | undefined, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

interface FirestoreTableRow {
  cells: Array<{ text: string; highlight?: 'yellow' | 'blue' }>;
}

interface FirestoreDiagram extends Omit<DiagramConfig, 'tableData'> {
  tableData?: {
    headers: string[];
    rows: FirestoreTableRow[];
    layout?: 'horizontal' | 'vertical';
  };
}

function serializeDiagram(diagram: DiagramConfig): FirestoreDiagram {
  const out: FirestoreDiagram = {
    kind: clampString(diagram.kind, 64) as DiagramConfig['kind'],
  };
  if (diagram.caption !== undefined && diagram.caption.trim()) {
    out.caption = clampString(diagram.caption, 300);
  }
  if (diagram.variant !== undefined && diagram.variant.trim()) {
    out.variant = clampString(diagram.variant, 64);
  }
  if (typeof diagram.showSolutionOverlay === 'boolean') {
    out.showSolutionOverlay = diagram.showSolutionOverlay;
  }
  if (diagram.customSvg !== undefined && diagram.customSvg.trim()) {
    out.customSvg = diagram.customSvg.slice(0, 16000);
  }
  if (diagram.clockData) {
    out.clockData = {
      hours: Number(diagram.clockData.hours) || 0,
      minutes: Number(diagram.clockData.minutes) || 0,
    };
  }
  if (diagram.tableData) {
    const td: NonNullable<FirestoreDiagram['tableData']> = {
      headers: diagram.tableData.headers.slice(0, 12).map((h) => clampString(h, 120)),
      rows: diagram.tableData.rows.slice(0, 20).map((row) => ({
        cells: row.slice(0, 12).map((cell) => {
          const cleanCell: { text: string; highlight?: 'yellow' | 'blue' } = {
            text: clampString(cell.text, 120),
          };
          if (cell.highlight === 'yellow' || cell.highlight === 'blue') {
            cleanCell.highlight = cell.highlight;
          }
          return cleanCell;
        }),
      })),
    };
    if (diagram.tableData.layout === 'horizontal' || diagram.tableData.layout === 'vertical') {
      td.layout = diagram.tableData.layout;
    }
    out.tableData = td;
  }
  return out;
}

function deserializeDiagram(raw: unknown): DiagramConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const d = raw as Record<string, unknown>;
  const out: DiagramConfig = {
    kind: String(d.kind ?? 'custom-svg') as DiagramConfig['kind'],
  };
  if (typeof d.caption === 'string') out.caption = d.caption;
  if (typeof d.variant === 'string') out.variant = d.variant;
  if (typeof d.showSolutionOverlay === 'boolean') out.showSolutionOverlay = d.showSolutionOverlay;
  if (typeof d.customSvg === 'string') out.customSvg = d.customSvg;
  if (d.clockData && typeof d.clockData === 'object') {
    const c = d.clockData as Record<string, unknown>;
    out.clockData = {
      hours: Number(c.hours) || 0,
      minutes: Number(c.minutes) || 0,
    };
  }
  if (d.tableData && typeof d.tableData === 'object') {
    const td = d.tableData as Record<string, unknown>;
    const headers = Array.isArray(td.headers) ? td.headers.map(String) : [];
    const rawRows = Array.isArray(td.rows) ? td.rows : [];
    const rows: TableDiagramData['rows'] = rawRows.map((r) => {
      if (Array.isArray(r)) {
        return r as Array<{ text: string; highlight?: 'yellow' | 'blue' }>;
      }
      if (r && typeof r === 'object' && Array.isArray((r as FirestoreTableRow).cells)) {
        return (r as FirestoreTableRow).cells;
      }
      return [];
    });
    out.tableData = {
      headers,
      rows,
      ...(td.layout === 'horizontal' || td.layout === 'vertical' ? { layout: td.layout } : {}),
    };
  }
  return out;
}

function toFirestoreExamSet(exam: ExamSet, uid: string) {
  const id = sanitizeId(exam.id, 'de');
  const duration = Math.min(180, Math.max(5, Math.round(Number(exam.durationMinutes) || 30)));
  return {
    id,
    code: clampString(exam.code, 60) || id,
    title: clampString(exam.title, 200) || id,
    round: clampString(exam.round, 100) || 'Vòng 7 — Cấp Trường',
    grade: clampString(exam.grade, 40) || 'Lớp 4',
    year: clampString(exam.year, 40) || '2026 – 2027',
    durationMinutes: duration,
    description: clampString(exam.description, 500),
    visibility: 'public' as const,
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

function toFirestoreQuestion(q: Question, uid: string) {
  const id = sanitizeId(q.id, 'q');
  const examId = sanitizeId(q.examId, 'de');
  const order = Math.min(500, Math.max(1, Math.round(Number(q.order) || 1)));
  const type: QuestionType = VALID_TYPES.includes(q.type) ? q.type : 'fill';
  const topic: TopicId = VALID_TOPICS.includes(q.topic) ? q.topic : 'numbers';

  const payload: Record<string, unknown> = {
    id,
    examId,
    order,
    type,
    topic,
    prompt: clampString(q.prompt, 2000) || 'Câu hỏi',
    correctAnswer: clampString(q.correctAnswer, 200),
    explanation: clampString(q.explanation, 2000),
    visibility: 'public',
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  if (type === 'mcq' && Array.isArray(q.options) && q.options.length >= 2) {
    payload.options = q.options.slice(0, 4).map((o) => clampString(o, 500));
  }
  if (typeof q.optionsInDiagram === 'boolean') {
    payload.optionsInDiagram = q.optionsInDiagram;
  }
  if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0) {
    payload.acceptedAnswers = q.acceptedAnswers
      .slice(0, 10)
      .map((a) => clampString(a, 200))
      .filter(Boolean);
  }
  if (type === 'dual-fill' && Array.isArray(q.dualLabels) && q.dualLabels.length === 2) {
    payload.dualLabels = [
      clampString(q.dualLabels[0], 100),
      clampString(q.dualLabels[1], 100),
    ];
  }
  if (type === 'dual-fill' && Array.isArray(q.dualAnswers) && q.dualAnswers.length === 2) {
    payload.dualAnswers = [
      clampString(q.dualAnswers[0], 100),
      clampString(q.dualAnswers[1], 100),
    ];
  }
  if (q.inputPrefix !== undefined && q.inputPrefix.trim()) {
    payload.inputPrefix = clampString(q.inputPrefix, 60);
  }
  if (q.inputSuffix !== undefined && q.inputSuffix.trim()) {
    payload.inputSuffix = clampString(q.inputSuffix, 60);
  }
  if (q.diagram) {
    payload.diagram = serializeDiagram(q.diagram);
  }

  return payload;
}

function fromFirestoreExamSet(data: Record<string, unknown>): ExamSet {
  return {
    id: String(data.id ?? ''),
    code: String(data.code ?? ''),
    title: String(data.title ?? ''),
    round: String(data.round ?? ''),
    grade: String(data.grade ?? ''),
    year: String(data.year ?? ''),
    durationMinutes: Number(data.durationMinutes) || 30,
    description: String(data.description ?? ''),
  };
}

function fromFirestoreQuestion(data: Record<string, unknown>): Question {
  const q: Question = {
    id: String(data.id ?? ''),
    examId: String(data.examId ?? ''),
    order: Number(data.order) || 1,
    type: (data.type as QuestionType) || 'fill',
    topic: (data.topic as TopicId) || 'numbers',
    prompt: String(data.prompt ?? ''),
    correctAnswer: String(data.correctAnswer ?? ''),
    explanation: String(data.explanation ?? ''),
  };
  if (Array.isArray(data.options)) {
    q.options = data.options.map(String);
  }
  if (typeof data.optionsInDiagram === 'boolean') {
    q.optionsInDiagram = data.optionsInDiagram;
  }
  if (Array.isArray(data.acceptedAnswers)) {
    q.acceptedAnswers = data.acceptedAnswers.map(String);
  }
  if (Array.isArray(data.dualLabels) && data.dualLabels.length === 2) {
    q.dualLabels = [String(data.dualLabels[0]), String(data.dualLabels[1])];
  }
  if (Array.isArray(data.dualAnswers) && data.dualAnswers.length === 2) {
    q.dualAnswers = [String(data.dualAnswers[0]), String(data.dualAnswers[1])];
  }
  if (typeof data.inputPrefix === 'string') {
    q.inputPrefix = data.inputPrefix;
  }
  if (typeof data.inputSuffix === 'string') {
    q.inputSuffix = data.inputSuffix;
  }
  if (data.diagram) {
    q.diagram = deserializeDiagram(data.diagram);
  }
  return q;
}

export async function loadCloudQuestionBank(): Promise<StoredBank | null> {
  const metaPath = 'bankMeta/current';
  let metaSnap;
  try {
    metaSnap = await getDoc(doc(db, 'bankMeta', 'current'));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, metaPath);
  }

  if (!metaSnap.exists() || !metaSnap.data()?.isInitialized) {
    return null;
  }

  let examSnap;
  try {
    examSnap = await getDocs(
      query(collection(db, 'examSets'), where('visibility', '==', 'public'))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'examSets');
  }

  let qSnap;
  try {
    qSnap = await getDocs(
      query(collection(db, 'questions'), where('visibility', '==', 'public'))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'questions');
  }

  const examSets = examSnap.docs
    .map((d) => fromFirestoreExamSet(d.data()))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));

  const questions = qSnap.docs
    .map((d) => fromFirestoreQuestion(d.data()))
    .sort((a, b) => {
      if (a.examId !== b.examId) {
        return a.examId.localeCompare(b.examId, undefined, { numeric: true });
      }
      return a.order - b.order;
    });

  if (examSets.length === 0) {
    return null;
  }

  return { examSets, questions };
}

async function commitMetaBump(uid: string): Promise<void> {
  const metaRef = doc(db, 'bankMeta', 'current');
  let nextVersion = 1;
  try {
    const snap = await getDoc(metaRef);
    if (snap.exists()) {
      nextVersion = (Number(snap.data()?.version) || 0) + 1;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'bankMeta/current');
  }

  try {
    await setDoc(metaRef, {
      isInitialized: true,
      version: nextVersion,
      visibility: 'public',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'bankMeta/current');
  }
}

async function ensureCloudInitialized(uid: string, bank: StoredBank): Promise<boolean> {
  const metaRef = doc(db, 'bankMeta', 'current');
  let snap;
  try {
    snap = await getDoc(metaRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'bankMeta/current');
  }

  if (snap.exists() && snap.data()?.isInitialized) {
    return false;
  }

  // First-time seed: write examSets first so existsAfter() parent checks succeed
  const CHUNK_SIZE = 380;
  for (let i = 0; i < bank.examSets.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    bank.examSets.slice(i, i + CHUNK_SIZE).forEach((exam) => {
      const payload = toFirestoreExamSet(exam, uid);
      batch.set(doc(db, 'examSets', payload.id), payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'examSets');
    }
  }

  for (let i = 0; i < bank.questions.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    bank.questions.slice(i, i + CHUNK_SIZE).forEach((q) => {
      const payload = toFirestoreQuestion(q, uid);
      batch.set(doc(db, 'questions', String(payload.id)), payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'questions');
    }
  }

  await commitMetaBump(uid);
  return true;
}

export async function saveCloudQuestion(
  uid: string,
  question: Question,
  nextBank: StoredBank
): Promise<void> {
  const seededJustNow = await ensureCloudInitialized(uid, nextBank);
  if (seededJustNow) return;

  const payload = toFirestoreQuestion(question, uid);
  const path = `questions/${payload.id}`;
  try {
    await setDoc(doc(db, 'questions', String(payload.id)), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await commitMetaBump(uid);
}

export async function deleteCloudQuestion(
  uid: string,
  questionId: string,
  nextBank: StoredBank
): Promise<void> {
  const seededJustNow = await ensureCloudInitialized(uid, nextBank);
  if (seededJustNow) return;

  const safeId = sanitizeId(questionId, 'q');
  const path = `questions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'questions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
  await commitMetaBump(uid);
}

export async function saveCloudExamSet(
  uid: string,
  examSet: ExamSet,
  nextBank: StoredBank
): Promise<void> {
  const seededJustNow = await ensureCloudInitialized(uid, nextBank);
  if (seededJustNow) return;

  const payload = toFirestoreExamSet(examSet, uid);
  const path = `examSets/${payload.id}`;
  try {
    await setDoc(doc(db, 'examSets', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  await commitMetaBump(uid);
}

export async function deleteCloudExamSet(
  uid: string,
  examId: string,
  removedQuestionIds: string[],
  nextBank: StoredBank
): Promise<void> {
  const seededJustNow = await ensureCloudInitialized(uid, nextBank);
  if (seededJustNow) return;

  const CHUNK_SIZE = 380;
  for (let i = 0; i < removedQuestionIds.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    removedQuestionIds.slice(i, i + CHUNK_SIZE).forEach((qId) => {
      batch.delete(doc(db, 'questions', sanitizeId(qId, 'q')));
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'questions');
    }
  }

  const safeExamId = sanitizeId(examId, 'de');
  try {
    await deleteDoc(doc(db, 'examSets', safeExamId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `examSets/${safeExamId}`);
  }
  await commitMetaBump(uid);
}

export async function replaceCloudBank(
  uid: string,
  nextBank: StoredBank,
  previousBank: StoredBank
): Promise<void> {
  const CHUNK_SIZE = 380;

  // 1. Write all next examSets first so parent checks succeed
  for (let i = 0; i < nextBank.examSets.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    nextBank.examSets.slice(i, i + CHUNK_SIZE).forEach((exam) => {
      const payload = toFirestoreExamSet(exam, uid);
      batch.set(doc(db, 'examSets', payload.id), payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'examSets');
    }
  }

  // 2. Write all next questions
  for (let i = 0; i < nextBank.questions.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    nextBank.questions.slice(i, i + CHUNK_SIZE).forEach((q) => {
      const payload = toFirestoreQuestion(q, uid);
      batch.set(doc(db, 'questions', String(payload.id)), payload);
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'questions');
    }
  }

  // 3. Delete stale questions not in nextBank
  const nextQuestionIds = new Set(nextBank.questions.map((q) => sanitizeId(q.id, 'q')));
  const staleQuestions = previousBank.questions
    .map((q) => sanitizeId(q.id, 'q'))
    .filter((id) => !nextQuestionIds.has(id));

  for (let i = 0; i < staleQuestions.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    staleQuestions.slice(i, i + CHUNK_SIZE).forEach((id) => {
      batch.delete(doc(db, 'questions', id));
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'questions');
    }
  }

  // 4. Delete stale examSets not in nextBank
  const nextExamIds = new Set(nextBank.examSets.map((e) => sanitizeId(e.id, 'de')));
  const staleExams = previousBank.examSets
    .map((e) => sanitizeId(e.id, 'de'))
    .filter((id) => !nextExamIds.has(id));

  for (let i = 0; i < staleExams.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    staleExams.slice(i, i + CHUNK_SIZE).forEach((id) => {
      batch.delete(doc(db, 'examSets', id));
    });
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'examSets');
    }
  }

  await commitMetaBump(uid);
}
