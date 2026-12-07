import { css } from '#/styled-system/css';

export function AnalysisProgress() {
  return (
    <p
      role='status'
      className={css({ margin: '32px 0', fontSize: '20px', fontWeight: '600', color: '#2563eb' })}
    >
      解析中…
    </p>
  );
}
