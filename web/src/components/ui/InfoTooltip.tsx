import { Info } from 'lucide-react';
import { useId } from 'react';

import { css } from '#/styled-system/css';

interface InfoTooltipProps {
  label: string;
  description: string;
}

export function InfoTooltip({ label, description }: InfoTooltipProps) {
  const tooltipId = useId();

  return (
    <span
      className={css({
        position: 'relative',
        display: 'inline-flex',
        '&:hover [role="tooltip"], &:focus-within [role="tooltip"]': { opacity: 1 },
      })}
    >
      <button
        type='button'
        aria-label={`${label}の説明`}
        aria-describedby={tooltipId}
        className={css({
          display: 'inline-flex',
          padding: '2px',
          color: '#9ca3af',
          borderRadius: '999px',
          cursor: 'help',
          '&:hover, &:focus-visible': { color: '#2563eb' },
        })}
      >
        <Info size={16} aria-hidden />
      </button>
      <span
        id={tooltipId}
        role='tooltip'
        className={css({
          position: 'absolute',
          bottom: 'calc(100% + 8px)',
          left: '-8px',
          zIndex: 10,
          width: '280px',
          padding: '10px 12px',
          fontSize: '13px',
          lineHeight: '1.6',
          color: '#fff',
          backgroundColor: '#1f2937',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(17, 24, 39, 0.2)',
          opacity: 0,
          pointerEvents: 'none',
          transition: 'opacity 0.15s',
          textAlign: 'left',
          whiteSpace: 'pre-line',
        })}
      >
        {description}
      </span>
    </span>
  );
}
