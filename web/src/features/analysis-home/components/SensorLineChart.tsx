import { Chart } from '#/components/ui/Chart';

import { createSensorChartOption } from '../sensorChartOption';
import type { SensorChartSeries } from '../sensorChartOption';
import type { SensorSample } from '../types';

interface SensorLineChartProps {
  title: string;
  samples: readonly SensorSample[];
  series: readonly SensorChartSeries[];
}

export function SensorLineChart({ title, samples, series }: SensorLineChartProps) {
  return <Chart option={createSensorChartOption({ title, samples, series })} height={220} />;
}
