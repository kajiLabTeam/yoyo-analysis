import {
  LoopPlotSection,
  ProHeatmapSection,
  RadarChartSection,
  SelfHeatmapSection,
} from '#/features/analysis-charts';
import { css } from '#/styled-system/css';

import type { HistoryChartsState } from '../hooks/useHistoryCharts';
import { HistoryErrorMessage } from './HistoryErrorMessage';

interface HistoryChartsPanelProps {
  state: HistoryChartsState;
}

export function HistoryChartsPanel({ state }: HistoryChartsPanelProps) {
  switch (state.status) {
    case 'idle':
      return null;
    case 'loading':
      return <p className={css({ marginTop: '20px', color: '#6b7280' })}>チャートを読み込み中…</p>;
    case 'failed':
      return <HistoryErrorMessage message={state.message} />;
    case 'loaded':
      return (
        <div className={css({ marginTop: '24px' })}>
          <RadarChartSection charts={state.charts} />
          <LoopPlotSection charts={state.charts} />
          <SelfHeatmapSection charts={state.charts} />
          <ProHeatmapSection charts={state.charts} />
        </div>
      );
  }
}
