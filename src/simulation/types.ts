import { GameMode, TopicId } from '../types/quiz';

export type SubjectId = 'math' | 'science' | 'history-geo' | 'technology' | 'vietnamese';

export type MathLabZoneId =
  | 'arithmetic'
  | 'operations'
  | 'geometry'
  | 'measurement'
  | 'word-problems'
  | 'expressions'
  | 'logic'
  | 'data';

export type SimulationTemplateId =
  // Arithmetic (4)
  | 'PLACE_VALUE_TABLE'
  | 'NUMBER_LINE'
  | 'NUMBER_ORDERING'
  | 'ROUNDING_NUMBER'
  // Operations (5)
  | 'COLUMN_ADDITION'
  | 'COLUMN_SUBTRACTION'
  | 'COLUMN_MULTIPLICATION'
  | 'LONG_DIVISION'
  | 'MULTIPLICATION_ARRAY'
  // Geometry (7)
  | 'ANGLE_MEASUREMENT'
  | 'ANGLE_CLASSIFICATION'
  | 'PARALLEL_LINES'
  | 'PERPENDICULAR_LINES'
  | 'AREA_GRID'
  | 'SHAPE_COMPOSITION'
  | 'GEOMETRIC_SOLID'
  // Measurement (3)
  | 'BALANCE_SCALE'
  | 'UNIT_CONVERSION'
  | 'INTERACTIVE_CLOCK'
  // Word Problems (2)
  | 'SUM_DIFFERENCE_BAR_MODEL'
  | 'WORD_PROBLEM_BAR_MODEL'
  // Expressions (1)
  | 'EXPRESSION_GROUPING'
  // Logic (1)
  | 'EQUAL_GROUPS'
  // Data & Average (2)
  | 'AVERAGE_DISTRIBUTION'
  | 'BAR_CHART';

export type SimulationAccessMode = 'visualize_only' | 'guided_solution' | 'explore_sandbox';

export type SimulationReviewStatus = 'DRAFT' | 'NEED_REVIEW' | 'APPROVED' | 'REJECTED';

export type SimulationPublicationStatus = 'unpublished' | 'published' | 'hidden';

export interface SimulationHintStep {
  stepNumber: 1 | 2 | 3;
  title: string;
  content: string;
  formula?: string;
}

export interface SimulationInteractionConfig {
  allowDrag: boolean;
  allowSliders: boolean;
  allowStepPlayback: boolean;
  allowTools: boolean;
  lockGivensInQuiz: boolean;
  showMeasureReadoutInVisualize: boolean;
}

export interface SimulationRevealRules {
  allowTypeABeforeAnswer: boolean;
  allowInExamMode: boolean;
  requireSequentialSteps: boolean;
  hiddenKeysInVisualize: string[];
}

export interface SimulationRecord {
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
  parameters: Record<string, unknown>;
  unknowns: string[];
  interactionConfig: SimulationInteractionConfig;
  accessMode: SimulationAccessMode;
  revealRules: SimulationRevealRules;
  hintSteps: [SimulationHintStep, SimulationHintStep, SimulationHintStep];
  sourceReference: string;
  reviewStatus: SimulationReviewStatus;
  publicationStatus: SimulationPublicationStatus;
  createdAt: string;
  updatedAt: string;
  isAutoSuggested?: boolean;
}

export interface FieldSpec {
  key: string;
  label: string;
  kind: 'number' | 'text' | 'select' | 'boolean' | 'number-list';
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
}

export interface SimulationTemplateMeta {
  templateId: SimulationTemplateId;
  templateVersion: string;
  subjectId: SubjectId;
  zoneId: MathLabZoneId;
  topicIds: TopicId[];
  title: string;
  shortTitle: string;
  description: string;
  robotTip: string;
  supportsPlayback: boolean;
  defaultParameters: Record<string, unknown>;
  defaultUnknowns: string[];
  defaultHintSteps: [SimulationHintStep, SimulationHintStep, SimulationHintStep];
  fieldSpecs: FieldSpec[];
}

export interface MathLabZoneMeta {
  id: MathLabZoneId;
  name: string;
  shortName: string;
  description: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export interface SimulationAccessInput {
  record: SimulationRecord;
  context: 'quiz' | 'review' | 'math-lab' | 'admin';
  quizMode?: GameMode;
  hasAnsweredCurrent?: boolean;
  requestedMode?: SimulationAccessMode;
}

export interface SimulationAccessDecision {
  allowed: boolean;
  effectiveMode: SimulationAccessMode;
  canSwitchToGuided: boolean;
  reason: string;
}

export interface SimulationValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  sanitized: Record<string, unknown>;
}

export interface TemplateComponentProps {
  record: SimulationRecord;
  params: Record<string, unknown>;
  effectiveMode: SimulationAccessMode;
  guidedStep: 1 | 2 | 3;
  playbackStep: number;
  speed: number;
  reducedMotion: boolean;
  onMilestone?: () => void;
}
