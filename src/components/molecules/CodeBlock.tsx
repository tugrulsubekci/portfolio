import { isValidElement, type ComponentProps, type ReactNode } from 'react';
import { CopyButton } from '@/components/atoms';
import { cn } from '@/lib/utils';

type CodeBlockProps = ComponentProps<'pre'> & {
  /** File name shown above the code (```ts title="…"). */
  'data-title'?: string;
  'data-language'?: string;
};

/** The plain text of Shiki's rendered spans, for the copy button. */
const textOf = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
};

/**
 * A highlighted code block from a post: optional file name, a copy button, and code that scrolls
 * sideways instead of overflowing. Shiki's colours stay on the tokens; the surface is the site's.
 */
export const CodeBlock = ({
  'data-title': title,
  'data-language': language,
  className,
  children,
  ...rest
}: CodeBlockProps) => {
  // Shiki's inline background and text colour give way to the site's surface; token colours stay.
  const { style: _shikiColours, ...props } = rest;
  void _shikiColours;
  const code = textOf(children);

  return (
    <figure className="my-8 overflow-hidden rounded-sm border border-line bg-card">
      <figcaption className="flex min-h-11 items-center justify-between gap-4 border-b border-line pr-1 pl-4">
        <span className="truncate font-mono text-xs text-faint">{title ?? language ?? 'code'}</span>
        <CopyButton value={code} label={title ? `Copy ${title}` : 'Copy code'} />
      </figcaption>
      <pre
        {...props}
        className={cn('overflow-x-auto p-4 font-mono text-[13.5px] leading-[1.65]', className)}
      >
        {children}
      </pre>
    </figure>
  );
};
