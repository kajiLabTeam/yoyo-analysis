import type { ReactNode } from 'react';

import { createButtonStyle } from './createButtonStyle';
import type { ButtonVariant } from './createButtonStyle';

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  /** アイコンだけのボタンなど，表示した文字だけでは内容が伝わらないときの読み上げ名 */
  ariaLabel?: string;
  onClick?: () => void;
}

export function Button({
  children,
  variant = 'default',
  disabled = false,
  ariaLabel,
  onClick,
}: ButtonProps) {
  return (
    <button
      type='button'
      className={createButtonStyle(variant)}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
