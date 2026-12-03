'use client';

import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { ArrowIcon, EntryText, ProjectThumbnail } from '@/components/atoms';
import { ProjectFacts, ProjectFilter } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { Project } from '@/data/projects';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ARCHIVE_GROUPS, type ArchiveGroup, archiveFilterCss, filterByGroup } from '@/lib/projects';

const pad = (n: number) => String(n).padStart(2, '0');

const ROW = '[data-slot="archive-row"]';
const rowsIn = (root: HTMLElement | null) => [...(root?.querySelectorAll<HTMLButtonElement>(ROW) ?? [])];
const panelOf = (row: HTMLElement) => document.getElementById(row.dataset.panel ?? '');

interface ProjectsArchiveControlsProps {
  projects: Project[];
  /** Index of a project whose phone screen is open on first render (stories). */
  defaultOpen?: number;
  /** The server-rendered header and rows (`ProjectsArchive`). */
  children: ReactNode;
}

/**
 * The client side of `ProjectsArchive`: the filter chips (from `md`), the phone project screen, and the rows'
 * behaviour. The rows stay server-rendered, so this sets their ARIA and opens them through the DOM: from `md` a row
 * is a disclosure (`aria-expanded`, `aria-controls`) for its panel, below `md` it opens the screen (`aria-haspopup`).
 */
export const ProjectsArchiveControls = ({ projects, defaultOpen, children }: ProjectsArchiveControlsProps) => {
  const scope = useId();
  const root = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery('(min-width: 48rem)');
  const [group, setGroup] = useState<ArchiveGroup>();
  const [screenOpen, setScreenOpen] = useState(defaultOpen !== undefined);
  const [index, setIndex] = useState(defaultOpen ?? 0);

  const shown = filterByGroup(projects, group);
  const count = shown.length;
  const project = shown[index];
  const options = [
    { label: 'All', count: projects.length },
    ...ARCHIVE_GROUPS.map(({ id, label }) => ({ id, label, count: filterByGroup(projects, id).length })),
  ];

  // What a row says it does follows the width it works at.
  useEffect(() => {
    for (const row of rowsIn(root.current)) {
      if (wide) {
        row.removeAttribute('aria-haspopup');
        row.setAttribute('aria-controls', row.dataset.panel ?? '');
        row.setAttribute('aria-expanded', String(panelOf(row)?.hidden === false));
      } else {
        row.setAttribute('aria-haspopup', 'dialog');
        row.removeAttribute('aria-controls');
        row.removeAttribute('aria-expanded');
      }
    }
  }, [wide]);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const row = (event.target as Element).closest<HTMLButtonElement>(ROW);
    if (!row || !root.current?.contains(row)) return;
    if (wide) {
      // One open at a time.
      const opening = panelOf(row)?.hidden === true;
      for (const other of rowsIn(root.current)) {
        other.setAttribute('aria-expanded', 'false');
        const panel = panelOf(other);
        if (panel) panel.hidden = true;
      }
      if (opening) {
        row.setAttribute('aria-expanded', 'true');
        const panel = panelOf(row);
        if (panel) panel.hidden = false;
      }
    } else {
      setIndex(Math.max(0, shown.findIndex((p) => p.title === row.dataset.title)));
      setScreenOpen(true);
    }
  };

  const filter = (next?: ArchiveGroup) => {
    setGroup(next);
    setIndex(0);
  };
  const step = (by: number) => setIndex((i) => (i + by + count) % count);

  return (
    // Clicks are handled once here for every row (the rows themselves are server-rendered buttons, so keyboard
    // activation arrives as a click too).
    <div ref={root} data-archive={scope} onClick={onClick}>
      <style>{archiveFilterCss(scope, group)}</style>
      <div className="pb-7 max-md:hidden">
        <ProjectFilter options={options} active={group} onChange={filter} />
        <p aria-live="polite" className="sr-only">
          {count} projects shown
        </p>
      </div>
      {children}
      {project && (
        <Dialog open={screenOpen} onOpenChange={setScreenOpen}>
          <DialogContent
            variant="screen"
            showCloseButton={false}
            aria-describedby={undefined}
            // Return focus to the row of the project last shown, which may not be the one tapped.
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              rowsIn(root.current)
                .find((row) => row.dataset.title === project.title)
                ?.focus();
            }}
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-4 pl-1">
              <DialogClose asChild>
                <Button variant="disclosure" className="group gap-1.5 px-3">
                  <ArrowIcon direction="left" />
                  All projects
                </Button>
              </DialogClose>
              <span className="font-mono text-xs tracking-[0.1em] text-faint">
                {pad(index + 1)} / {pad(count)}
              </span>
            </div>
            {/* Keyed so a new project starts at the top. */}
            <div key={project.title} className="flex-1 overflow-y-auto px-4 pt-4 pb-8">
              <ProjectThumbnail src={project.image} alt={`Screenshot of ${project.title}`} size="detail" />
              <DialogTitle className="mt-5 font-serif text-[30px] leading-[1.15] font-normal tracking-[-0.01em] text-strong">
                {project.title}
              </DialogTitle>
              <EntryText measure="full" className="mt-3">
                {project.description}
              </EntryText>
              <ProjectFacts project={project} className="mt-6" />
            </div>
            <nav aria-label="More projects" className="grid shrink-0 grid-cols-2 border-t border-line-strong">
              <Button variant="disclosure" className="group min-h-12 justify-center gap-1.5" aria-label="Previous project" onClick={() => step(-1)}>
                <ArrowIcon direction="left" />
                Previous
              </Button>
              <Button
                variant="disclosure"
                className="group min-h-12 justify-center gap-1.5 border-l border-line"
                aria-label="Next project"
                onClick={() => step(1)}
              >
                Next
                <ArrowIcon direction="right" />
              </Button>
            </nav>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
