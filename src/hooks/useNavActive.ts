'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import type { NavItem } from '@/data/navigation';
import { useActiveSection } from './useActiveSection';

/**
 * Which nav item is current: on the home page, the item whose section is in view (scroll-spy);
 * elsewhere, the item whose page the path is on.
 */
export function useNavActive(items: NavItem[]): (item: NavItem) => boolean {
  const pathname = usePathname();
  const onHome = pathname === '/';
  const sectionIds = useMemo(() => items.flatMap((item) => (item.sectionId ? [item.sectionId] : [])), [items]);
  const activeSection = useActiveSection(onHome ? sectionIds : []);

  return (item) => (onHome ? item.sectionId === activeSection : !item.sectionId && pathname.startsWith(item.href));
}
