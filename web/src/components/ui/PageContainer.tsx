import type { ReactNode } from 'react';

import { css } from '#/styled-system/css';

interface PageContainerProps {
  children: ReactNode;
}

export function PageContainer({ children }: PageContainerProps) {
  return (
    <main
      className={css({
        maxWidth: '960px',
        margin: '0 auto',
        padding: '40px 20px 80px',
        textAlign: 'center',
      })}
    >
      {children}
    </main>
  );
}
