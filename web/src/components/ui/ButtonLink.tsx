import { Link } from '@tanstack/react-router';
import type { LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { createButtonStyle } from './createButtonStyle';
import type { ButtonVariant } from './createButtonStyle';

interface ButtonLinkProps {
  children: ReactNode;
  to: LinkProps['to'];
  variant?: ButtonVariant;
}

export function ButtonLink({ children, to, variant = 'default' }: ButtonLinkProps) {
  return (
    <Link to={to} className={createButtonStyle(variant)}>
      {children}
    </Link>
  );
}
