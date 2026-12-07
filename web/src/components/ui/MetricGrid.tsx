import { css } from '#/styled-system/css';

interface MetricGridItem {
  label: string;
  value: string;
}

interface MetricGridProps {
  items: readonly MetricGridItem[];
}

export function MetricGrid({ items }: MetricGridProps) {
  return (
    <dl
      className={css({
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '10px',
        textAlign: 'left',
      })}
    >
      {items.map(({ label, value }) => (
        <div
          key={label}
          className={css({
            padding: '12px 14px',
            backgroundColor: '#f9fafb',
            borderRadius: '10px',
          })}
        >
          <dt className={css({ fontSize: '12px', color: '#6b7280' })}>{label}</dt>
          <dd className={css({ fontSize: '18px', fontWeight: '600' })}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
