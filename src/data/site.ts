import type { Material } from './materials';

// Zentrale Seitendaten. Texte der Seiten stehen direkt in src/pages/ und src/components/.

/** Rolle unter dem Namen: Seitentitel, Kopf, Fuß, JSON-LD */
export const ROLE = 'Entwickler, Architekt, Speaker und Berater';
/** Arbeitgeber und Vertragspartner für Workshops und Beratung */
export const NEUSTA_URL = 'https://www.team-neusta.de/de';
/** Hinweiszeile im Kopf jeder Seite: wessen Seite das ist und warum es trotzdem Workshops gibt */
export const PRIVATE_NOTE = { lead: 'Meine private Homepage', more: 'Workshops biete ich als neusta-Mitarbeiter an' };

export const SITE = {
  title: 'larmic.de',
  description: `Lars Michaelis – ${ROLE}. Workshops zu Domain-Driven Design, Event Storming und Microservices, KI mit Leitplanken.`,
  url: 'https://larmic.de',
  mail: 'mail@larmic.de', // privat, nur per JavaScript als Link (MailLink.astro)
  workshopMail: 'l.michaelis@neusta.de', // Workshops und Beratung laufen über team neusta; wie `mail` nur per MailLink
};

// Das Kinderspiel hat eigene Seiten (Organisation mitwachsen-spiele); die Pilz-Tür in Kopf und Fuß führt zur Homepage dort
export const MITWACHSEN = {
  home: 'https://www.mitwachsen-spiele.de/',
  domain: 'mitwachsen-spiele.de', // als sr-only-Text an der Pilz-Tür
  privacy: 'https://www.mitwachsen-spiele.de/datenschutz/',
};

export const SOCIALS = [
  { name: 'GitHub', href: 'https://github.com/larmic' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/lars-michaelis-6778761b3/' },
  { name: 'YouTube', href: 'https://www.youtube.com/channel/UCuJB-Eqjil4ZTGCK2UeDl9g' },
  { name: 'Xing', href: 'https://www.xing.com/profile/Lars_Michaelis2/cv' },
];

// Sprechblasen neben Lars' Foto je Bereich
export const BUBBLES = {
  about: 'Das bin ich. Entwicklung, Architektur und KI mit Leitplanken.',
  workshops: 'Lass uns gemeinsam modellieren!',
  videos: 'Popcorn bereit? Hier sind einige meiner Talks.',
  blog: 'Früher bin ich hier runtergefallen.',
};

export const FOCUS = [
  'Domain-Driven Design',
  'Hexagonale Architektur',
  'Event Storming',
  'Microservices',
  'DevSecOps',
] as const;

/** Farbe jedes Schwerpunkts (Materialfarben stehen für Themen); ein neuer Schwerpunkt ohne Eintrag bricht den Typcheck */
export const FOCUS_MATERIAL: Record<(typeof FOCUS)[number], Material> = {
  'Domain-Driven Design': 'hw',
  'Hexagonale Architektur': 'hw',
  'Event Storming': 'ki',
  Microservices: 'ops',
  DevSecOps: 'ops',
};

type Kit = {
  id: Exclude<Material, 'gr'>; // Material der Kiste: gibt ihr die Farbe des Themas
  title: string;
  sub: string;
  items: { label: string; color: string }[];
};

// Drei Werkzeugkisten der Startseite. `color` ist die Farbe des Werkzeugs an der Wand.
export const KITS: Kit[] = [
  {
    id: 'hw',
    title: 'Werkzeugkiste',
    sub: 'Das Handwerk: solide Software bauen.',
    items: [
      { label: 'Kotlin', color: '#7f52ff' },
      { label: 'Spring Boot', color: '#6db33f' },
      { label: 'Go', color: '#00add8' },
      { label: 'React', color: '#61dafb' },
      { label: 'Web Components', color: '#f0a531' },
      { label: 'Testcontainers', color: '#3fa7a0' },
    ],
  },
  {
    id: 'ops',
    title: 'DevOps-Kiste',
    sub: 'Vom Commit bis in Produktion.',
    items: [
      { label: 'Kubernetes', color: '#326ce5' },
      { label: 'K9s', color: '#8fb8de' },
      { label: 'ArgoCD', color: '#e8774e' },
      { label: 'GitLab CI', color: '#fca326' },
      { label: 'GitHub Actions', color: '#6e7781' },
      { label: 'Continuous Delivery', color: '#4caf74' },
    ],
  },
  {
    id: 'ki',
    title: 'KI-Werkzeugkiste',
    sub: 'Damit die KI nicht nur schnell, sondern auch richtig baut.',
    items: [
      { label: 'Prompting', color: '#b48cf0' },
      { label: 'Claude Code', color: '#e0855f' },
      { label: 'Spec-Driven', color: '#4fd1d9' },
      { label: 'Guard-Gates', color: '#ff6b5e' },
      { label: 'ArchUnit', color: '#f2c14e' },
      { label: 'BDD', color: '#f08cc0' },
    ],
  },
];

// Kommentare über giscus (GitHub Discussions). Werte von https://giscus.app eintragen,
// dann erscheinen Kommentare unter jeder Videoseite. Leer = keine Kommentare.
export const GISCUS = {
  repo: '', // z. B. 'larmic/larmic.github.io'
  repoId: '',
  category: '', // z. B. 'Kommentare'
  categoryId: '',
};
