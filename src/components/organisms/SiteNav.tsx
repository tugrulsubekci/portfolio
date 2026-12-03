'use client';

import { NavLink } from '@/components/molecules/NavLink';
import type { NavItem } from '@/data/navigation';
import { useNavActive } from '@/hooks/useNavActive';

interface SiteNavProps {
  items: NavItem[];
  className?: string;
}

/**
 * Primary navigation (from `md` up; below that, `MobileNav`). Marks the current page; on the home
 * page it follows the section in view instead (scroll-spy).
 */
export const SiteNav = ({ items, className = '' }: SiteNavProps) => {
  const isActive = useNavActive(items);

  return (
    <nav aria-label="Primary" className={className}>
      <ul className="flex items-center gap-8">
        {items.map((item) => (
          <li key={item.href}>
            <NavLink label={item.label} href={item.href} active={isActive(item)} />
          </li>
        ))}
      </ul>
    </nav>
  );
};
