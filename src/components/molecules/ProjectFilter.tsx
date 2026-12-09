import { Button } from '@/components/ui/button';
import type { ArchiveGroup } from '@/lib/projects';

export interface ProjectFilterOption {
  /** The group to show; none for "All". */
  id?: ArchiveGroup;
  label: string;
  count: number;
}

interface ProjectFilterProps {
  options: ProjectFilterOption[];
  /** The group being shown; none for "All". */
  active?: ArchiveGroup;
  onChange: (group?: ArchiveGroup) => void;
}

/** Chips that filter the project archive in place. The current one is filled and pressed. */
export const ProjectFilter = ({ options, active, onChange }: ProjectFilterProps) => (
  <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
    {options.map(({ id, label, count }) => {
      const on = id === active;
      return (
        <Button key={label} variant="chip" data-active={on} aria-pressed={on} onClick={() => onChange(id)}>
          {label} {count}
        </Button>
      );
    })}
  </div>
);
