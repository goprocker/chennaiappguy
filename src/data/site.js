// Edit everything about you in this one file.
export const site = {
  name: 'Chennai App Guy',
  domain: 'chennaiappguy.me',
  email: 'hello@chennaiappguy.me', // TODO: your real email
  city: 'Chennai, India',
  available: true,
  socials: [
    { label: 'GitHub', href: 'https://github.com/' },       // TODO
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' }, // TODO
    { label: 'X', href: 'https://x.com/' },                  // TODO
  ],
};

export const services = [
  { n: '01', title: 'Mobile apps', body: 'iOS and Android apps built with React Native or Flutter, from first sketch to store release.' },
  { n: '02', title: 'Web apps', body: 'Fast, accessible web products and dashboards, with the backend and database behind them.' },
  { n: '03', title: 'MVPs for founders', body: 'A working first version in weeks, so you can put it in front of real users and learn.' },
  { n: '04', title: 'Design & UX', body: 'Clean interfaces and flows that make sense to the people using them.' },
];

// TODO: replace with your real projects.
export const projects = [
  { slug: 'project-one', title: '[Project One]', kind: 'Mobile app', year: '2026', blurb: '[One line about what it does and who it is for.]', hue: 38 },
  { slug: 'project-two', title: '[Project Two]', kind: 'Web app', year: '2025', blurb: '[One line about what it does and who it is for.]', hue: 200 },
  { slug: 'project-three', title: '[Project Three]', kind: 'MVP', year: '2025', blurb: '[One line about what it does and who it is for.]', hue: 150 },
  { slug: 'project-four', title: '[Project Four]', kind: 'Design', year: '2024', blurb: '[One line about what it does and who it is for.]', hue: 12 },
];

export const process = [
  { step: 'Talk', body: 'We get on a call and I learn what you want to build and why.' },
  { step: 'Plan', body: 'I send a clear scope, timeline and price. No surprises.' },
  { step: 'Build', body: 'I ship in small pieces and show you progress every week.' },
  { step: 'Launch', body: 'We release it, and I stay around to fix and improve.' },
];
