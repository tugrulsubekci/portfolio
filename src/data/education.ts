import type { ProjectRef } from './projects';

export interface Education {
  period: string;
  degree: string;
  school: string;
  url?: string;
  location: string;
  grade: string;
  summary: string;
  /** Projects done during the degree. */
  projects: ProjectRef[];
}

export const education: Education[] = [
  {
    period: 'SEP 2024 — SEP 2025',
    degree: 'MSc Computer Science',
    school: 'University of Greenwich',
    url: 'https://www.gre.ac.uk/postgraduate-courses/engsci/computer-science-msc',
    location: 'London',
    grade: 'Distinction',
    summary:
      "A one-year master's in parallel programming, cloud technologies, databases and web services, with machine learning, data science, network architectures and penetration testing alongside. For my dissertation I built a machine learning system that finds faces and licence plates in images and blurs them, served by a full-stack app in the cloud.",
    projects: [
      { title: 'Image Anonymization - ML', shortTitle: 'Image anonymization' },
      { title: 'Predicting Lifespan - ML' },
      { title: 'Data Analysis - Fraud and Computer Misuse Offences', shortTitle: 'Fraud analysis' },
      { title: 'Istanbul Metro Network Visualization', shortTitle: 'Istanbul Metro Network' },
      { title: 'Online Booking System' },
      { title: 'Banking System Web Application', shortTitle: 'Banking System' },
    ],
  },
  {
    period: 'SEP 2015 — JAN 2021',
    degree: 'BSc Chemical Engineering',
    school: 'Ankara University',
    url: 'https://www.ankara.edu.tr/en/index',
    location: 'Ankara',
    grade: 'GPA 3.2 / 4.0',
    summary:
      'Chemical engineering gave me an analytical way of working: reading data carefully and breaking complex problems down. It is also where I started programming, with MATLAB in my department, and that background still shapes how I approach software.',
    projects: [],
  },
];
