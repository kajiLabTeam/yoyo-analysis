import { Chart } from '#/components/ui/Chart';
import { ResultSection } from '#/components/ui/ResultSection';

import { createProHeatmapOption } from '../chartOptions';
import type { AnalysisCharts } from '../chartsSchema';

interface ProHeatmapSectionProps {
  charts: AnalysisCharts;
}

export function ProHeatmapSection({ charts }: ProHeatmapSectionProps) {
  return (
    <ResultSection
      title='プロとの距離（ループごと）'
      description={'ループ類似度（プロ比較）：\n各ループとプロの類似度。\n対角が青いほど一致'}
    >
      <Chart option={createProHeatmapOption(charts.pro_heatmap.values)} height={200} />
    </ResultSection>
  );
}
