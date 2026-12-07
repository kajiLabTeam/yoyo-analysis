import type { ReactNode } from 'react';

import { InfoTooltip } from '#/components/ui/InfoTooltip';
import { css } from '#/styled-system/css';

interface ResultSectionProps {
  title: string;
  /** 見出しの横に，ツールチップで表示する説明．改行を含められる */
  description?: string;
  children: ReactNode;
}

export function ResultSection({ title, description, children }: ResultSectionProps) {
  return (
    <section
      className={css({
        maxWidth: '720px',
        margin: '0 auto 24px',
        padding: '24px',
        backgroundColor: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        boxShadow: '0 1px 3px rgba(17, 24, 39, 0.06)',
      })}
    >
      <h3
        className={css({
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '20px',
          fontWeight: '700',
          marginBottom: '12px',
        })}
      >
        {title}
        {description && <InfoTooltip label={title} description={description} />}
      </h3>
      {children}
    </section>
  );
}
