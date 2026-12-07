import { SelectField } from '#/components/ui/SelectField';
import { css } from '#/styled-system/css';

import { METRIC_OPTIONS, isMetricKey } from '../metrics';
import type { MetricKey } from '../metrics';

interface TrendFiltersProps {
  metric: MetricKey;
  userNames: readonly string[];
  /** 空文字は絞り込まない（すべてのユーザ） */
  userName: string;
  onMetricChanged: (metric: MetricKey) => void;
  onUserNameChanged: (userName: string) => void;
}

const ALL_USERS_OPTION = { value: '', label: 'すべて' };

export function TrendFilters({
  metric,
  userNames,
  userName,
  onMetricChanged,
  onUserNameChanged,
}: TrendFiltersProps) {
  function handleMetricChange(next: string) {
    if (isMetricKey(next)) onMetricChanged(next);
  }

  const userNameOptions = [
    ALL_USERS_OPTION,
    ...userNames.map((name) => ({ value: name, label: name })),
  ];

  return (
    <div
      className={css({
        display: 'flex',
        flexWrap: 'wrap',
        gap: '16px',
        margin: '16px 0',
      })}
    >
      <div className={css({ width: '260px', maxWidth: '100%' })}>
        <SelectField
          id='metricSelect'
          label='表示する指標'
          options={METRIC_OPTIONS}
          value={metric}
          onValueChanged={handleMetricChange}
        />
      </div>
      <div className={css({ width: '200px', maxWidth: '100%' })}>
        <SelectField
          id='userNameSelect'
          label='ユーザ名'
          options={userNameOptions}
          value={userName}
          onValueChanged={onUserNameChanged}
        />
      </div>
    </div>
  );
}
