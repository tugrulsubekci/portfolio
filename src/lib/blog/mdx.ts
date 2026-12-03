import { evaluate } from '@mdx-js/mdx';
import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import type { MDXComponents } from 'mdx/types';
import { cache } from 'react';
import * as runtime from 'react/jsx-runtime';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { createHighlighterCore, type ShikiTransformer } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

/**
 * Light and dark code themes. The high-contrast variants keep every token at 4.5:1 or more on the
 * site's code surface (Lighthouse checks code too). Dark colours apply under `data-theme="dark"`
 * (globals.css).
 */
export const CODE_THEMES = { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' } as const;

/** One highlighter for the whole build, created on first use. */
let highlighterPromise: ReturnType<typeof createHighlighterCore> | undefined;
const highlighter = () =>
  (highlighterPromise ??= createHighlighterCore({
    themes: [import('shiki/themes/github-light-high-contrast.mjs'), import('shiki/themes/github-dark-high-contrast.mjs')],
    langs: [
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/javascript.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/bash.mjs'),
      import('shiki/langs/html.mjs'),
    ],
    engine: createJavaScriptRegexEngine(),
  }));

/** ```ts title="src/x.ts" → `data-title` and `data-language` on the `<pre>`, read by CodeBlock. */
const codeMeta: ShikiTransformer = {
  name: 'code-meta',
  pre(node) {
    const raw = (this.options.meta as { __raw?: string } | undefined)?.__raw ?? '';
    const title = /title="([^"]+)"/.exec(raw)?.[1];
    if (title) node.properties['data-title'] = title;
    node.properties['data-language'] = this.options.lang;
  },
};

/** Compiles a post's MDX body (at build time: every post page is static) into a component. */
export const compilePost = cache(async (body: string) => {
  const { default: Content } = await evaluate(body, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypeShikiFromHighlighter, await highlighter(), { themes: CODE_THEMES, defaultColor: 'light', transformers: [codeMeta] }],
    ],
  });
  return Content as (props: { components?: MDXComponents }) => React.JSX.Element;
});
