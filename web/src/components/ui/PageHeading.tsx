import type { ReactNode } from 'react';

import { css } from '#/styled-system/css';

interface PageHeadingProps {
  children: ReactNode;
}

export function PageHeading({ children }: PageHeadingProps) {
  return (
    <h1
      className={css({
        fontSize: '30px',
        fontWeight: '700',
        letterSpacing: '-0.01em',
        margin: '0 0 16px',
      })}
    >
      {children}
    </h1>
  );
}
