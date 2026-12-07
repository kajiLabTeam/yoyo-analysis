import { HeatmapChart, LineChart, RadarChart, ScatterChart } from 'echarts/charts';
import {
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  RadarComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components';
import * as echarts from 'echarts/core';
import type { EChartsCoreOption } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import ReactEChartsCore from 'echarts-for-react/lib/core';

// バンドルを小さくするため，使うグラフと部品だけを登録する．種類を増やすときはここに追加する
echarts.use([
  LineChart,
  ScatterChart,
  RadarChart,
  HeatmapChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
  RadarComponent,
  VisualMapComponent,
  MarkAreaComponent,
  CanvasRenderer,
]);

interface ChartProps {
  option: EChartsCoreOption;
  height: number;
}

export function Chart({ option, height }: ChartProps) {
  return <ReactEChartsCore echarts={echarts} option={option} style={{ height }} />;
}
