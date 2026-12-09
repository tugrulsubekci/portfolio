import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import NextLink from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Button } from './button';

const meta = {
  title: 'UI/Button',
  component: Button,
  args: { children: 'View project' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Outline: Story = { args: { variant: 'outline' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Ghost: Story = { args: { variant: 'ghost' } };
export const Link: Story = { args: { variant: 'link', children: 'Read more' } };
export const WithIcon: Story = {
  args: {
    asChild: true,
    children: (
      <a href="https://rapidrender.app" target="_blank" rel="noopener noreferrer">
        rapidrender.app <ArrowUpRight data-icon="inline-end" />
      </a>
    ),
  },
};

// Site variants: the portfolio's own text/icon controls (no box, no padding).
export const Quiet: Story = {
  args: {
    variant: 'quiet',
    'aria-label': 'Toggle theme',
    children: (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21.64 13a1 1 0 0 0-1.05-.14 8 8 0 0 1-3.37.73A8.15 8.15 0 0 1 9.08 5.49a8.6 8.6 0 0 1 .25-2A1 1 0 0 0 8 2.36 10.14 10.14 0 1 0 22 14.05a1 1 0 0 0-.36-1.05Z" />
      </svg>
    ),
  },
};
export const BrandLink: Story = {
  args: { variant: 'brand-link', asChild: true, children: <NextLink href="/">← Back to home</NextLink> },
};
export const Nav: Story = {
  args: { variant: 'nav', asChild: true, children: <NextLink href="/#about">About</NextLink> },
};
export const NavActive: Story = {
  args: { variant: 'nav', asChild: true, 'data-active': true, children: <NextLink href="/archive">Archive</NextLink> } as Story['args'],
};
export const HeadingLink: Story = {
  args: { variant: 'heading-link', asChild: true, children: <NextLink href="/archive">View full project archive →</NextLink> },
};
export const FooterLink: Story = {
  args: { variant: 'footer-link', asChild: true, children: <NextLink href="/privacy">Privacy</NextLink> },
};
export const FooterIndex: Story = {
  args: { variant: 'footer-index', asChild: true, children: <NextLink href="/stats">Stats</NextLink> },
};
export const Chip: Story = {
  args: { variant: 'chip', asChild: true, children: <NextLink href="/blog/topic/design">design <span className="opacity-70">2</span></NextLink> },
};
export const ChipActive: Story = {
  args: { variant: 'chip', 'data-active': true, asChild: true, children: <NextLink href="/blog">All <span className="opacity-70">4</span></NextLink> },
} as Story;
export const Page: Story = { args: { variant: 'page', asChild: true, children: <NextLink href="/blog/page/2">2</NextLink> } };
export const PageActive: Story = {
  args: { variant: 'page', 'data-active': true, asChild: true, children: <NextLink href="/blog">1</NextLink> },
} as Story;
export const Choice: Story ={ args: { variant: 'choice', children: 'Accept all' } };
export const Row: Story = {
  args: { variant: 'row', children: <span className="text-sm text-heading group-hover:text-brand">Online Booking System</span> },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
};
export const Disclosure: Story = { args: { variant: 'disclosure', children: 'Show all 6 projects' } };
export const SignIn: Story = {
  args: { variant: 'sign-in', children: 'Continue with a passkey' },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
};
export const SignInOutline: Story = {
  args: { variant: 'sign-in-outline', children: 'Continue with GitHub' },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
};

export const Rail: Story = {
  args: { variant: 'rail', children: 'Overview', 'data-active': true } as Story['args'],
  decorators: [(Story) => <div className="flex max-w-60 flex-col">{Story()}</div>],
};
