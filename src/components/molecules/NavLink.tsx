import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface NavLinkProps {
  label: string;
  href: string;
  /** The current page or, on the home page, the section in view. */
  active?: boolean;
}

/** Site header nav item: mono caps label with an ink underline when active. */
export const NavLink = ({ label, href, active = false }: NavLinkProps) => (
  <Button variant="nav" asChild data-active={active}>
    <Link href={href} aria-current={active ? 'page' : undefined}>
      {label}
    </Link>
  </Button>
);
