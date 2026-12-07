import { ResultSection } from '#/components/ui/ResultSection';
import {
  LoopPlotSection,
  ProHeatmapSection,
  RadarChartSection,
  SelfHeatmapSection,
} from '#/features/analysis-charts';
import { css } from '#/styled-system/css';

import type { AnalysisResult } from '../analysisSchema';
import { FingerMotionView } from './FingerMotionView';
import { ResultComments } from './ResultComments';
import { ResultMetrics } from './ResultMetrics';

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export function AnalysisResultView({ result }: AnalysisResultViewProps) {
  const { charts } = result;
  return (
    <div className={css({ marginTop: '40px', paddingTop: '32px', borderTop: '1px solid #e5e7eb' })}>
      <h2 className={css({ fontSize: '28px', fontWeight: '800' })}>解析結果</h2>
      <p className={css({ fontSize: '18px', color: '#6b7280', marginBottom: '24px' })}>
        総合評価：
        <strong className={css({ fontSize: '32px', color: '#111827' })}>
          {result.total_score.toFixed(1)}
        </strong>
        点
      </p>
      <RadarChartSection charts={charts} />
      <ResultComments type={result.type} comments={result.comments} />
      <ResultSection title='指標'>
        <ResultMetrics result={result} />
      </ResultSection>
      <ResultSection title='指の動き（3D）'>
        <FingerMotionView times={charts.loop_plot.time} quaternions={result.quaternions} />
      </ResultSection>
      <LoopPlotSection charts={charts} />
      <SelfHeatmapSection charts={charts} />
      <ProHeatmapSection charts={charts} />
    </div>
  );
}
