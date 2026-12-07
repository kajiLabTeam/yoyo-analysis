import { Chart } from '#/components/ui/Chart';
import { ResultSection } from '#/components/ui/ResultSection';

import { createRadarOption } from '../chartOptions';
import type { AnalysisCharts } from '../chartsSchema';

interface RadarChartSectionProps {
  charts: AnalysisCharts;
}

export function RadarChartSection({ charts }: RadarChartSectionProps) {
  return (
    <ResultSection title='総合評価（レーダーチャート）'>
      <Chart option={createRadarOption(charts.radar)} height={420} />
    </ResultSection>
  );
}
