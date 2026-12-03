import type { ReactNode } from 'react';
import { ProfileIntro, SocialLinks } from '@/components/molecules';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { profile as profileData } from '@/data/profile';
import type { SocialLink } from '@/data/social';
import { SiteShell } from './SiteShell';

interface HomeTemplateProps {
  profile: typeof profileData;
  socialLinks: SocialLink[];
  /** The numbered content sections. */
  children: ReactNode;
}

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

/** Home page: masthead (portrait, name, title, intro) above the numbered sections. */
export const HomeTemplate = ({ profile, socialLinks, children }: HomeTemplateProps) => (
  <SiteShell>
    <div className="py-16 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:py-24">
      {/* Above the name on small screens; in the section-label column from lg. */}
      <div className="mb-8 lg:col-span-3 lg:mb-0">
        <Avatar size="portrait">
          <AvatarImage src={profile.portrait} alt={`Portrait of ${profile.name}`} />
          <AvatarFallback className="font-serif text-2xl">{initials(profile.name)}</AvatarFallback>
        </Avatar>
      </div>
      <div className="lg:col-span-9">
        <ProfileIntro {...profile} />
        {/* The header shows socials from md up. */}
        <SocialLinks links={socialLinks} className="mt-6 -ml-3 md:hidden" />
      </div>
    </div>
    {children}
  </SiteShell>
);
