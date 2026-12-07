import type { ReactNode } from 'react';

import { css } from '#/styled-system/css';

interface CardProps {
  children: ReactNode;
}

export function Card({ children }: CardProps) {
  return (
    <div
      className={css({
        maxWidth: '720px',
        margin: '16px auto',
        padding: '24px',
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        boxShadow: '0 1px 3px rgba(17, 24, 39, 0.06)',
        textAlign: 'center',
      })}
    >
      {children}
    </div>
  );
}
