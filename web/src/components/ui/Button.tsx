import { useId } from 'react';
import type { ReactNode } from 'react';

import { css } from '#/styled-system/css';

import { createButtonStyle } from './createButtonStyle';
import type { ButtonVariant } from './createButtonStyle';

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** 押せない見た目にするが，クリックは受け付ける（押したときに理由を示したいとき） */
  isInactive?: boolean;
  /** ホバー・フォーカス時にボタンの上へ表示する補足 */
  tooltip?: string;
  /** アイコンだけのボタンなど，表示した文字だけでは内容が伝わらないときの読み上げ名 */
  ariaLabel?: string;
  onClick?: () => void;
}

export function Button({
  children,
  variant = 'default',
  disabled = false,
  isInactive = false,
  tooltip,
  ariaLabel,
  onClick,
}: ButtonProps) {
  const tooltipId = useId();
  const button = (
    <button
      type='button'
      className={createButtonStyle(variant)}
      disabled={disabled}
      aria-disabled={isInactive || undefined}
      aria-describedby={tooltip === undefined ? undefined : tooltipId}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {children}
    </button>
  );
  if (tooltip === undefined) return button;

  return (
    <span
      className={css({
        position: 'relative',
        display: 'inline-flex',
        '&:hover > [role=tooltip], &:focus-within > [role=tooltip]': { opacity: 1 },
      })}
    >
      {button}
      <span
        id={tooltipId}
        role='tooltip'
        className={css({
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          marginBottom: '4px',
          padding: '6px 10px',
          fontSize: '13px',
          whiteSpace: 'nowrap',
          color: '#fff',
          backgroundColor: '#111827',
          borderRadius: '8px',
          opacity: 0,
          pointerEvents: 'none',
          transition: 'opacity 0.15s',
        })}
      >
        {tooltip}
      </span>
    </span>
  );
}
