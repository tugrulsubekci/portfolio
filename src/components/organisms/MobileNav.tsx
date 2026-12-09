'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type MouseEvent, useRef, useState } from 'react';
import { MenuIcon, XIcon } from 'lucide-react';
import { SocialLinks } from '@/components/molecules';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { NavItem } from '@/data/navigation';
import type { SocialLink } from '@/data/social';
import { useNavActive } from '@/hooks/useNavActive';

interface MobileNavProps {
  items: NavItem[];
  socialLinks: SocialLink[];
  /** Start open (Storybook). */
  defaultOpen?: boolean;
  className?: string;
}

/** The drawer's links. Mounted only while the drawer is open, so its scroll-spy runs only then. */
const DrawerLinks = ({ items, onLinkClick }: { items: NavItem[]; onLinkClick: (event: MouseEvent<HTMLAnchorElement>) => void }) => {
  const isActive = useNavActive(items);
  return (
    <ul className="border-t border-line">
      {items.map((item) => {
        const active = isActive(item);
        return (
          <li key={item.href}>
            <SheetClose asChild>
              <Button variant="drawer-nav" asChild data-active={active}>
                <Link href={item.href} aria-current={active ? 'page' : undefined} onClick={onLinkClick}>
                  {item.label}
                </Link>
              </Button>
            </SheetClose>
          </li>
        );
      })}
    </ul>
  );
};

/** Primary navigation below `md`: a menu button that opens a drawer with the nav and the social links. */
export const MobileNav = ({ items, socialLinks, defaultOpen = false, className = '' }: MobileNavProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const router = useRouter();
  // A link to a section of the current page waits until the drawer has closed: while it is open its
  // scroll lock would swallow the jump to the section.
  const pendingHash = useRef<string | null>(null);

  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const url = new URL(event.currentTarget.href);
    if (url.pathname !== window.location.pathname || !url.hash) return;
    event.preventDefault();
    pendingHash.current = url.pathname + url.hash;
    setOpen(false);
  };

  const onCloseAutoFocus = () => {
    const href = pendingHash.current;
    pendingHash.current = null;
    if (href) requestAnimationFrame(() => router.push(href));
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="quiet" type="button" aria-label="Open menu" className={className}>
          <MenuIcon className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        variant="site"
        showCloseButton={false}
        onCloseAutoFocus={onCloseAutoFocus}
        className="w-[min(85vw,22rem)]"
      >
        <div className="flex h-14 items-center justify-between border-b border-line pr-3 pl-6">
          <SheetTitle className="font-mono text-xs tracking-[0.1em] text-faint uppercase">Menu</SheetTitle>
          <SheetClose asChild>
            <Button variant="quiet" type="button" aria-label="Close menu">
              <XIcon className="size-5" aria-hidden="true" />
            </Button>
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">Site navigation and social links</SheetDescription>

        <nav aria-label="Primary" className="px-6 pt-8">
          <DrawerLinks items={items} onLinkClick={onLinkClick} />
        </nav>

        <div className="mt-auto border-t border-line px-3 py-4">
          <SocialLinks links={socialLinks} />
        </div>
      </SheetContent>
    </Sheet>
  );
};
