import type { ReactNode } from 'react';

import { css } from '#/styled-system/css';

interface ResultSectionProps {
  title: string;
  children: ReactNode;
}

export function ResultSection({ title, children }: ResultSectionProps) {
  return (
    <section className={css({ maxWidth: '800px', margin: '0 auto 40px' })}>
      <h3 className={css({ fontSize: '20px', fontWeight: '700', marginBottom: '12px' })}>
        {title}
      </h3>
      {children}
    </section>
  );
}
