import { Chart } from '#/components/ui/Chart';
import { ResultSection } from '#/components/ui/ResultSection';

import { createLoopPlotOption } from '../chartOptions';
import type { AnalysisCharts } from '../chartsSchema';

interface LoopPlotSectionProps {
  charts: AnalysisCharts;
}

export function LoopPlotSection({ charts }: LoopPlotSectionProps) {
  return (
    <ResultSection title='ループ検出'>
      <Chart option={createLoopPlotOption(charts.loop_plot)} height={320} />
    </ResultSection>
  );
}
