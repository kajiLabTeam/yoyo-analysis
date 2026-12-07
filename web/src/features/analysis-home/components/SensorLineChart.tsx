import { Chart } from '#/components/ui/Chart';

import { createSensorChartOption } from '../sensorChartOption';
import type { SensorChartSeries, SensorValueRange } from '../sensorChartOption';
import type { SensorSample } from '../types';

interface SensorLineChartProps {
  title: string;
  samples: readonly SensorSample[];
  series: readonly SensorChartSeries[];
  initialRange: SensorValueRange;
}

export function SensorLineChart({ title, samples, series, initialRange }: SensorLineChartProps) {
  return (
    <Chart
      option={createSensorChartOption({ title, samples, series, initialRange })}
      height={220}
    />
  );
}
