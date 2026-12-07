import { LineChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TitleComponent } from 'echarts/components';
import * as echarts from 'echarts/core';
import type { EChartsCoreOption } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import ReactEChartsCore from 'echarts-for-react/lib/core';

// バンドルを小さくするため，使うグラフと部品だけを登録する．種類を増やすときはここに追加する
echarts.use([LineChart, GridComponent, LegendComponent, TitleComponent, CanvasRenderer]);

interface ChartProps {
  option: EChartsCoreOption;
  height: number;
}

export function Chart({ option, height }: ChartProps) {
  return <ReactEChartsCore echarts={echarts} option={option} style={{ height }} />;
}
