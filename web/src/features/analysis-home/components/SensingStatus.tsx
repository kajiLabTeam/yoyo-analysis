import { css } from '#/styled-system/css';

import type { SensorSample } from '../types';

interface SensingStatusProps {
  isSensing: boolean;
  sampleCount: number;
  latestSample: SensorSample | null;
}

const VALUE_KEYS = ['ax', 'ay', 'az', 'gx', 'gy', 'gz'] as const;

export function SensingStatus({ isSensing, sampleCount, latestSample }: SensingStatusProps) {
  return (
    <section
      className={css({
        maxWidth: '480px',
        margin: '0 auto 24px',
        padding: '24px',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        boxShadow: '0 1px 3px rgba(17, 24, 39, 0.06)',
      })}
    >
      <h2 className={css({ fontSize: '20px', fontWeight: '700' })}>
        {isSensing ? 'センシング中' : 'センシングを終了しました'}
      </h2>
      <p className={css({ fontSize: '14px', color: '#6b7280', marginBottom: '16px' })}>
        受信サンプル数: {sampleCount}
      </p>
      <dl
        className={css({
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '10px',
          fontVariantNumeric: 'tabular-nums',
        })}
      >
        {VALUE_KEYS.map((key) => (
          <div
            key={key}
            className={css({ padding: '10px', backgroundColor: '#f9fafb', borderRadius: '10px' })}
          >
            <dt className={css({ fontSize: '12px', color: '#6b7280' })}>{key}</dt>
            <dd className={css({ fontSize: '16px', fontWeight: '600' })}>
              {latestSample ? latestSample[key].toFixed(2) : '-'}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
