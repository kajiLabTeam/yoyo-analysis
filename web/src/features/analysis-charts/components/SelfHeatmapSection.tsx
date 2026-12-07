import { Chart } from '#/components/ui/Chart';
import { ResultSection } from '#/components/ui/ResultSection';

import { createSelfHeatmapOption } from '../chartOptions';
import type { AnalysisCharts } from '../chartsSchema';

interface SelfHeatmapSectionProps {
  charts: AnalysisCharts;
}

export function SelfHeatmapSection({ charts }: SelfHeatmapSectionProps) {
  return (
    <ResultSection
      title='ループ類似度（自分 vs 自分）'
      description={'ループ類似度（自己比較）：\ni周目とj周目の類似度。\n青=高い / 赤=低い'}
    >
      <Chart option={createSelfHeatmapOption(charts.self_heatmap.matrix)} height={480} />
    </ResultSection>
  );
}
