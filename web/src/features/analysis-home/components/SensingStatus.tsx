import { css } from '#/styled-system/css';

interface SensingStatusProps {
  isSensing: boolean;
  sampleCount: number;
}

export function SensingStatus({ isSensing, sampleCount }: SensingStatusProps) {
  return (
    <section className={css({ margin: '0 auto 16px' })}>
      <h2 className={css({ fontSize: '20px', fontWeight: '700' })}>
        {isSensing ? 'センシング中' : 'センシングを終了しました'}
      </h2>
      <p className={css({ fontSize: '14px', color: '#6b7280' })}>受信サンプル数: {sampleCount}</p>
    </section>
  );
}
