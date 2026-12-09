import { describe, expect, it } from 'vitest';
import { education } from '@/data/education';
import { experiences } from '@/data/experience';
import { projects } from '@/data/projects';
import { readAllPosts } from '@/lib/blog/posts';
import { buildLlmsFullTxt } from '@/lib/llms';
import { docText, postSections, siteDocs } from './docs';

const posts = readAllPosts().filter((p) => !p.draft);
const docs = siteDocs(posts);

describe('siteDocs', () => {
  it('has one document per post, project, job and degree, plus the About text', () => {
    const ids = docs.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('about');
    for (const post of posts) expect(ids).toContain(`post:${post.slug}`);
    for (const project of projects) expect(ids).toContain(`project:${project.title}`);
    expect(docs.filter((d) => d.kind === 'job')).toHaveLength(experiences.length);
    expect(docs.filter((d) => d.kind === 'degree')).toHaveLength(education.length);
  });

  it('gives every document a site URL and some text', () => {
    for (const doc of docs) {
      expect(doc.url, doc.id).toMatch(/^https:\/\/tugrulsubekci\.com\//);
      expect(docText(doc).length, doc.id).toBeGreaterThan(20);
    }
  });
});

describe('postSections', () => {
  it('splits at ## headings, ignoring ones inside code fences', () => {
    expect(postSections('Intro text.\n\n## First\n\nOne.\n\n```md\n## not a heading\n```\n\n## Second\n\nTwo.')).toEqual([
      { text: 'Intro text.' },
      { heading: 'First', text: 'One.' },
      { heading: 'Second', text: 'Two.' },
    ]);
  });

  it('splits posts with CRLF line endings too', () => {
    expect(postSections('Intro.\r\n\r\n## First\r\n\r\nOne.')).toEqual([{ text: 'Intro.' }, { heading: 'First', text: 'One.' }]);
  });

  it('finds the sections of every post on disk', () => {
    for (const post of posts) expect(postSections(post.body).length, post.slug).toBeGreaterThan(2);
  });
});

describe('llms-full.txt', () => {
  it('holds every document with its source URL', () => {
    const txt = buildLlmsFullTxt(docs);
    for (const doc of docs) expect(txt).toContain(`## ${doc.title}\n\nSource: ${doc.url}`);
  });
});
