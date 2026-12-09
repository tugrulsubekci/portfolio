import type { ReactNode } from 'react';
import { ExternalLink } from './ExternalLink';

interface InlineLinkProps {
  href: string;
  external?: boolean;
  children: ReactNode;
}

const className =
  'font-medium text-strong underline decoration-brand decoration-1 underline-offset-4 transition-colors hover:text-brand hover:decoration-2';

/** Emphasised link used inside body copy. */
export const InlineLink = ({ href, external = false, children }: InlineLinkProps) =>
  external ? (
    <ExternalLink href={href} className={className}>
      {children}
    </ExternalLink>
  ) : (
    <a href={href} className={className}>
      {children}
    </a>
  );
