import { Chart } from '#/components/ui/Chart';
import { css } from '#/styled-system/css';

import {
  createLoopPlotOption,
  createProHeatmapOption,
  createRadarOption,
  createSelfHeatmapOption,
} from '../analysisChartOptions';
import type { AnalysisResult } from '../analysisSchema';
import { FingerMotionView } from './FingerMotionView';
import { ResultComments } from './ResultComments';
import { ResultMetrics } from './ResultMetrics';
import { ResultSection } from './ResultSection';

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
      <ResultSection title='総合評価（レーダーチャート）'>
        <Chart option={createRadarOption(charts.radar)} height={420} />
      </ResultSection>
      <ResultComments type={result.type} comments={result.comments} />
      <ResultSection title='指標'>
        <ResultMetrics result={result} />
      </ResultSection>
      <ResultSection title='指の動き（3D）'>
        <FingerMotionView times={charts.loop_plot.time} quaternions={result.quaternions} />
      </ResultSection>
      <ResultSection title='ループ検出'>
        <Chart option={createLoopPlotOption(charts.loop_plot)} height={320} />
      </ResultSection>
      <ResultSection
        title='ループ類似度（自分 vs 自分）'
        description={'ループ類似度（自己比較）：\ni周目とj周目の類似度。\n青=高い / 赤=低い'}
      >
        <Chart option={createSelfHeatmapOption(charts.self_heatmap.matrix)} height={480} />
      </ResultSection>
      <ResultSection
        title='プロとの距離（ループごと）'
        description={'ループ類似度（プロ比較）：\n各ループとプロの類似度。\n対角が青いほど一致'}
      >
        <Chart option={createProHeatmapOption(charts.pro_heatmap.values)} height={200} />
      </ResultSection>
    </div>
  );
}
