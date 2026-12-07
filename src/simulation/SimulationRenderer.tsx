import React, { Suspense, lazy, useMemo } from 'react';
import { sanitizeParametersForMode } from './SimulationAccessController';
import { SimulationAccessMode, SimulationRecord, SimulationTemplateId } from './types';

const WordProblemTemplateBundle = lazy(() => import('./templates/WordProblemTemplates'));
const GeometryToolsBundle = lazy(() => import('./templates/GeometryTools'));
const MathManipulativesBundle = lazy(() => import('./templates/MathManipulatives'));

const WORD_PROBLEM_IDS = new Set<SimulationTemplateId>([
  'SUM_DIFFERENCE_BAR_MODEL',
  'WORD_PROBLEM_BAR_MODEL',
  'AVERAGE_DISTRIBUTION',
]);

const GEOMETRY_IDS = new Set<SimulationTemplateId>([
  'ANGLE_MEASUREMENT',
  'ANGLE_CLASSIFICATION',
  'PARALLEL_LINES',
  'PERPENDICULAR_LINES',
  'AREA_GRID',
  'SHAPE_COMPOSITION',
  'GEOMETRIC_SOLID',
]);

export interface SimulationRendererProps {
  record: SimulationRecord;
  effectiveMode: SimulationAccessMode;
  guidedStep: 1 | 2 | 3;
  playbackStep: number;
  speed: number;
  reducedMotion: boolean;
  onMilestone?: () => void;
}

export const SimulationRenderer: React.FC<SimulationRendererProps> = ({
  record,
  effectiveMode,
  guidedStep,
  playbackStep,
  speed,
  reducedMotion,
  onMilestone,
}) => {
  const safeParams = useMemo(
    () => sanitizeParametersForMode(record, effectiveMode),
    [record, effectiveMode]
  );

  const bundleProps = {
    record,
    params: safeParams,
    effectiveMode,
    guidedStep,
    playbackStep,
    speed,
    reducedMotion,
    onMilestone,
  };

  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-bold text-slate-500">
          Đang tải mô phỏng tương tác...
        </div>
      }
    >
      {WORD_PROBLEM_IDS.has(record.templateId) ? (
        <WordProblemTemplateBundle {...bundleProps} />
      ) : GEOMETRY_IDS.has(record.templateId) ? (
        <GeometryToolsBundle {...bundleProps} />
      ) : (
        <MathManipulativesBundle {...bundleProps} />
      )}
    </Suspense>
  );
};
