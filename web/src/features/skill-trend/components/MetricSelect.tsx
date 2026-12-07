import { css } from '#/styled-system/css';

import { METRIC_OPTIONS } from '../metrics';

export function MetricSelect() {
  return (
    <select
      aria-label='表示する指標'
      className={css({
        margin: '4px',
        padding: '10px 12px',
        fontSize: '15px',
        border: '1px solid #d1d5db',
        borderRadius: '10px',
        backgroundColor: '#fff',
      })}
    >
      {METRIC_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
