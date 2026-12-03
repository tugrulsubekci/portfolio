import { Kicker } from '@/components/atoms';

interface ProfileIntroProps {
  name: string;
  title: string;
  bio: string;
}

/** Masthead: large serif name, mono job title and a serif intro line. */
export const ProfileIntro = ({ name, title, bio }: ProfileIntroProps) => (
  <div>
    <h1 className="font-serif text-[52px] leading-none font-normal tracking-[-0.035em] text-strong sm:text-7xl lg:text-[104px]">
      {name}
    </h1>
    <Kicker className="mt-3.5 lg:mt-5">{title}</Kicker>
    <p className="mt-6 max-w-[36ch] font-serif text-xl leading-[1.4] text-pretty text-subtle lg:text-2xl">
      {bio}
    </p>
  </div>
);
