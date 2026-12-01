import type { ReactNode } from 'react';

import { Link } from 'react-router';

import {
    buttonBase,
    type ButtonVariant,
    buttonVariants,
} from './buttonStyles';

/** A link that looks like a button, for navigation such as "New request". */
export function ButtonLink({ to, variant = 'primary', children }: { to: string; variant?: ButtonVariant; children: ReactNode }) {
  return (
    <Link to={to} className={`${buttonBase} ${buttonVariants[variant]}`}>
      {children}
    </Link>
  )
}