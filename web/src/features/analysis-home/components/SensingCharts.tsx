import { css } from '#/styled-system/css';

import {
  ACCELERATION_RANGE,
  ACCELERATION_SERIES,
  ANGULAR_VELOCITY_RANGE,
  ANGULAR_VELOCITY_SERIES,
} from '../sensorChartOption';
import type { SensorSample } from '../types';
import { SensorLineChart } from './SensorLineChart';

interface SensingChartsProps {
  samples: readonly SensorSample[];
}

export function SensingCharts({ samples }: SensingChartsProps) {
  return (
    <div className={css({ maxWidth: '800px', margin: '0 auto 24px' })}>
      <SensorLineChart
        title='加速度'
        samples={samples}
        series={ACCELERATION_SERIES}
        initialRange={ACCELERATION_RANGE}
      />
      <SensorLineChart
        title='角速度'
        samples={samples}
        series={ANGULAR_VELOCITY_SERIES}
        initialRange={ANGULAR_VELOCITY_RANGE}
      />
    </div>
  );
}
