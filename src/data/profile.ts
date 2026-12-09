/** A run of plain text, or an inline link inside a paragraph. */
export type RichTextSegment = string | { text: string; href: string; external?: boolean };
export type RichTextParagraph = RichTextSegment[];

export const profile = {
  name: 'Tugrul Subekci',
  title: 'Full-Stack Engineer',
  bio: 'Building property finance platforms in London. Computer Science MSc with distinction.',
  portrait: '/portrait.webp',
};

export const aboutParagraphs: RichTextParagraph[] = [
  [
    "I'm a full-stack engineer in London with almost four years of experience. I work at ",
    { text: 'Pauzible', href: 'https://www.pauzible.com/' },
    " on two platforms: Pauzible, which lets buy-to-let landlords release cash from their property's equity while keeping full ownership, and its sister company ",
    { text: 'Uppar', href: 'https://uppar.co.uk/' },
    ', where home buyers search for a property and compare mortgage options in one place.',
  ],
  [
    'Before that, I spent two and a half years at ',
    { text: 'Sugar Technology', href: 'https://sugartech.io/' },
    '. I joined when the company was five people and helped it grow to twenty-five. I worked on ',
    { text: 'RapidRender', href: 'https://rapidrender.app/' },
    ', a cloud-rendering platform for interior design that sold more than 2,000 licences while I was there; today it works with over 90 manufacturers and a catalogue of more than 120,000 real products. I worked on more than one hundred API endpoints and background jobs, designed large database schemas, improved asynchronous processing pipelines and automated cloud deployments.',
  ],
  [
    'I hold an MSc in Computer Science with Distinction from the ',
    {
      text: 'University of Greenwich',
      href: 'https://www.gre.ac.uk/postgraduate-courses/engsci/computer-science-msc',
      external: true,
    },
    ', where I focused on distributed systems, parallel computing, databases and cybersecurity. For my dissertation, I built a ',
    {
      text: 'machine learning–based image anonymisation system',
      href: 'https://youtu.be/RCVvqtBqA_8?si=eyY8jnFRV2xe23vF',
    },
    ' that detects and obscures faces and licence plates, from the deep learning models to a full-stack app deployed in the cloud.',
  ],
  [
    'I first taught myself to code by building and publishing mobile games, and I still build side projects: ',
    { text: 'cardgameshub.io', href: 'https://cardgameshub.io/' },
    ' is a site for free card games with real-time multiplayer. This site is one too, and ',
    { text: 'its source is public', href: 'https://github.com/tugrulsubekci/portfolio', external: true },
    ': the tests, the design system and the decisions behind it.',
  ],
  [
    "Outside work, I dance salsa, play football and read. If you'd like to talk, ",
    { text: 'connect with me on LinkedIn', href: 'https://linkedin.com/in/tugrulsubekci' },
    '.',
  ],
];
