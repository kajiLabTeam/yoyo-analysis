import type { ReactNode } from 'react';

import { createButtonStyle } from './createButtonStyle';
import type { ButtonVariant } from './createButtonStyle';

interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: () => void;
}

export function Button({ children, variant = 'default', disabled = false, onClick }: ButtonProps) {
  return (
    <button
      type='button'
      className={createButtonStyle(variant)}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
