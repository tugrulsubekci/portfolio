export interface NavItem {
  label: string;
  href: string;
  /** On the home page, the id of the <section> this item scrolls to (tracked by scroll-spy). */
  sectionId?: string;
}

/** Site-wide header navigation. New pages are added here. `Blog` shows once a post is published (SiteShell). */
export const navItems: NavItem[] = [
  { label: 'About', href: '/#about', sectionId: 'about' },
  { label: 'Experience', href: '/#experience', sectionId: 'experience' },
  { label: 'Projects', href: '/#projects', sectionId: 'projects' },
  { label: 'Archive', href: '/archive' },
  { label: 'Blog', href: '/blog' },
];
