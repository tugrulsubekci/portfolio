import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Badge } from './badge';
import { Button } from './button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';

const meta = {
  title: 'UI/Card',
  component: Card,
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>RapidRender</CardTitle>
        <CardDescription>Cross-platform 3D interior design app</CardDescription>
        <CardAction>
          <Badge variant="outline">2024</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-body leading-relaxed">
          Cloud-based rendering delivers high-quality visualizations within seconds. Used by leading furniture companies
          in Turkey.
        </p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">View project</Button>
        <Button size="sm" variant="ghost">
          Source
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const Simple: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Open to new roles</CardTitle>
        <CardDescription>Backend, full-stack and ML-adjacent positions in London.</CardDescription>
      </CardHeader>
    </Card>
  ),
};

// Site variants
export const Interactive: Story = {
  render: () => (
    <Card variant="interactive" asChild>
      <a href="https://rapidrender.app">
        <h3 className="font-serif text-2xl text-heading transition-colors duration-200 group-hover:text-brand">
          RapidRender
        </h3>
        <p className="mt-2 text-[15px] text-body">Hover me: the title turns ink.</p>
      </a>
    </Card>
  ),
};

export const Ruled: Story = {
  render: () => (
    <Card variant="ruled" asChild>
      <article>
        <h2 className="font-serif text-xl text-heading">Connect Them All</h2>
        <p className="mt-1 font-mono text-xs text-faint">2023 · Independent</p>
      </article>
    </Card>
  ),
};

export const Stat: Story = {
  render: () => (
    <Card variant="stat" asChild className="max-w-xs">
      <article>
        <h3 className="font-mono text-sm text-strong">LCP</h3>
        <p className="font-serif text-[44px] leading-none text-heading">1.4 s</p>
      </article>
    </Card>
  ),
};
