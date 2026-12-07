import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { TopicId } from '../types/quiz';
import {
  MathLabZoneId,
  SimulationAccessMode,
  SimulationHintStep,
  SimulationPublicationStatus,
  SimulationRecord,
  SimulationReviewStatus,
  SimulationTemplateId,
  SubjectId,
} from './types';

const LOCAL_SIMS_KEY = 'violympic4_custom_simulations_v2';

interface FirestoreSimulationDoc {
  simulationId: string;
  templateId: SimulationTemplateId;
  templateVersion: string;
  subjectId: SubjectId;
  zoneId: MathLabZoneId;
  lessonIds: string[];
  topicIds: TopicId[];
  questionIds: string[];
  questionVersionId: string;
  title: string;
  description: string;
  parametersJson: string;
  unknowns: string[];
  accessMode: SimulationAccessMode;
  allowTypeABeforeAnswer: boolean;
  allowInExamMode: boolean;
  requireSequentialSteps: boolean;
  hiddenKeysInVisualize: string[];
  hintStepsJson: string;
  sourceReference: string;
  reviewStatus: SimulationReviewStatus;
  publicationStatus: SimulationPublicationStatus;
  createdAt: string;
  updatedBy: string;
  updatedAt: ReturnType<typeof serverTimestamp> | Timestamp;
}

function toFirestoreDoc(record: SimulationRecord, uid: string): FirestoreSimulationDoc {
  return {
    simulationId: record.simulationId,
    templateId: record.templateId,
    templateVersion: record.templateVersion || '2.0',
    subjectId: record.subjectId || 'math',
    zoneId: record.zoneId,
    lessonIds: (record.lessonIds || []).slice(0, 20),
    topicIds: (record.topicIds || []).slice(0, 8),
    questionIds: (record.questionIds || []).slice(0, 30),
    questionVersionId: (record.questionVersionId || 'v1').slice(0, 64),
    title: record.title.slice(0, 200),
    description: (record.description || '').slice(0, 600),
    parametersJson: JSON.stringify(record.parameters ?? {}).slice(0, 4000),
    unknowns: (record.unknowns || []).slice(0, 10),
    accessMode: record.accessMode || 'visualize_only',
    allowTypeABeforeAnswer: Boolean(record.revealRules?.allowTypeABeforeAnswer ?? true),
    allowInExamMode: false, // Hard-enforced learning protection
    requireSequentialSteps: Boolean(record.revealRules?.requireSequentialSteps ?? true),
    hiddenKeysInVisualize: (record.revealRules?.hiddenKeysInVisualize || []).slice(0, 10),
    hintStepsJson: JSON.stringify(record.hintSteps || []).slice(0, 4000),
    sourceReference: (record.sourceReference || '').slice(0, 200),
    reviewStatus: record.reviewStatus || 'APPROVED',
    publicationStatus: record.publicationStatus || 'published',
    createdAt: record.createdAt || new Date().toISOString(),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };
}

function fromFirestoreDoc(raw: Record<string, unknown>): SimulationRecord | null {
  try {
    const parameters = JSON.parse(String(raw.parametersJson || '{}')) as Record<string, unknown>;
    const parsedHints = JSON.parse(String(raw.hintStepsJson || '[]')) as SimulationHintStep[];
    const hintSteps: [SimulationHintStep, SimulationHintStep, SimulationHintStep] =
      parsedHints.length === 3
        ? [parsedHints[0], parsedHints[1], parsedHints[2]]
        : [
            { stepNumber: 1, title: 'Bước 1: Phân tích đề bài', content: 'Đọc kỹ dữ kiện trên mô hình.' },
            { stepNumber: 2, title: 'Bước 2: Khám phá phương pháp giải', content: 'Quan sát biến đổi để tìm quy luật.' },
            { stepNumber: 3, title: 'Bước 3: Lời giải và kết quả', content: 'Tính kết quả và kiểm tra lại đơn vị.' },
          ];
    const updatedAtIso =
      raw.updatedAt && typeof (raw.updatedAt as Timestamp).toDate === 'function'
        ? (raw.updatedAt as Timestamp).toDate().toISOString()
        : String(raw.updatedAt || new Date().toISOString());

    return {
      simulationId: String(raw.simulationId),
      templateId: raw.templateId as SimulationTemplateId,
      templateVersion: String(raw.templateVersion || '2.0'),
      subjectId: (raw.subjectId as SubjectId) || 'math',
      zoneId: raw.zoneId as MathLabZoneId,
      lessonIds: Array.isArray(raw.lessonIds) ? raw.lessonIds.map(String) : [],
      topicIds: Array.isArray(raw.topicIds) ? (raw.topicIds as TopicId[]) : [],
      questionIds: Array.isArray(raw.questionIds) ? raw.questionIds.map(String) : [],
      questionVersionId: String(raw.questionVersionId || 'v1'),
      title: String(raw.title || ''),
      description: String(raw.description || ''),
      parameters,
      unknowns: Array.isArray(raw.unknowns) ? raw.unknowns.map(String) : [],
      interactionConfig: {
        allowDrag: true,
        allowSliders: true,
        allowStepPlayback: true,
        allowTools: true,
        lockGivensInQuiz: true,
        showMeasureReadoutInVisualize: false,
      },
      accessMode: (raw.accessMode as SimulationAccessMode) || 'visualize_only',
      revealRules: {
        allowTypeABeforeAnswer: Boolean(raw.allowTypeABeforeAnswer ?? true),
        allowInExamMode: Boolean(raw.allowInExamMode ?? false),
        requireSequentialSteps: Boolean(raw.requireSequentialSteps ?? true),
        hiddenKeysInVisualize: Array.isArray(raw.hiddenKeysInVisualize)
          ? raw.hiddenKeysInVisualize.map(String)
          : [],
      },
      hintSteps,
      sourceReference: String(raw.sourceReference || ''),
      reviewStatus: (raw.reviewStatus as SimulationReviewStatus) || 'APPROVED',
      publicationStatus: (raw.publicationStatus as SimulationPublicationStatus) || 'published',
      createdAt: String(raw.createdAt || updatedAtIso),
      updatedAt: updatedAtIso,
      isAutoSuggested: false,
    };
  } catch {
    return null;
  }
}

export function loadLocalSimulations(): SimulationRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SIMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalSimulations(records: SimulationRecord[]): void {
  try {
    window.localStorage.setItem(LOCAL_SIMS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

/** Student read: only published simulations (matches firestore.rules list constraint) */
export async function loadPublishedCloudSimulations(): Promise<SimulationRecord[]> {
  try {
    const q = query(
      collection(db, 'simulations'),
      where('publicationStatus', '==', 'published')
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => fromFirestoreDoc(d.data()))
      .filter((r): r is SimulationRecord => r !== null);
  } catch {
    return loadLocalSimulations().filter((s) => s.publicationStatus === 'published');
  }
}

/** Owner read: all simulations including unpublished/hidden */
export async function loadAllAdminCloudSimulations(): Promise<SimulationRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'simulations'));
    return snap.docs
      .map((d) => fromFirestoreDoc(d.data()))
      .filter((r): r is SimulationRecord => r !== null);
  } catch {
    return loadLocalSimulations();
  }
}

export async function saveCloudSimulation(record: SimulationRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Cần đăng nhập tài khoản quản trị viên (chủ ứng dụng) để lưu mô phỏng lên đám mây.');
  }
  const path = `simulations/${record.simulationId}`;
  try {
    const payload = toFirestoreDoc({ ...record, isAutoSuggested: false }, uid);
    await setDoc(doc(db, 'simulations', record.simulationId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function batchSaveCloudSimulations(records: SimulationRecord[]): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Cần đăng nhập tài khoản quản trị viên để đồng bộ hàng loạt lên đám mây.');
  }
  try {
    const chunkSize = 200;
    for (let i = 0; i < records.length; i += chunkSize) {
      const batch = writeBatch(db);
      for (const rec of records.slice(i, i + chunkSize)) {
        const payload = toFirestoreDoc({ ...rec, isAutoSuggested: false }, uid);
        batch.set(doc(db, 'simulations', rec.simulationId), payload);
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'simulations');
  }
}

export async function deleteCloudSimulation(simulationId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Cần đăng nhập tài khoản quản trị viên để xóa mô phỏng.');
  }
  const path = `simulations/${simulationId}`;
  try {
    await deleteDoc(doc(db, 'simulations', simulationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
