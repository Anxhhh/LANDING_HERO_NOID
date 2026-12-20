import eclipseHorizonImg from '../assets/noid-eclipse-horizon.webp';

export const DEMO_PROFILE = {
  name: 'Aarav Mehta',
  initials: 'AM',
  handle: 'aarav',
  subtitle: 'CREATIVE DIRECTOR · SPATIAL SYSTEMS',
  company: 'NOID STUDIO',
  location: 'Bengaluru · In Orbit',
  bio: 'Designing high-contrast digital flagships, spatial WebGL experiences, and modular creator storefronts powered by NOID ORBIT.',
  email: 'aarav@wearenoid.com',
  phone: '+91 98200 44190',
  whatsappUrl: 'https://wa.me/919820044190',
  canonicalUrl: 'https://wearenoid.com/aarav',
  about:
    'Built on NOID ORBIT — one orbital link that unifies your identity, contact card, curated portfolio PDFs, digital storefront, and direct collaborations without friction.',
};

export const SOCIAL_LINKS = [
  {
    id: 'instagram',
    provider: 'Instagram',
    providerClass: 'instagram',
    title: 'Visual Lab & Spatial Reels',
    url: 'https://instagram.com',
    previewLabel: 'IG',
  },
  {
    id: 'youtube',
    provider: 'YouTube',
    providerClass: 'youtube',
    title: 'NOID Orbit Launch Film',
    url: 'https://youtube.com',
    previewLabel: 'YT',
  },
  {
    id: 'linkedin',
    provider: 'LinkedIn',
    providerClass: 'linkedin',
    title: 'Studio & Advisory Network',
    url: 'https://linkedin.com',
    previewLabel: 'IN',
  },
  {
    id: 'x',
    provider: 'X',
    providerClass: 'x',
    title: 'Build Logs & Orbit Notes',
    url: 'https://x.com',
    previewLabel: 'X',
  },
  {
    id: 'behance',
    provider: 'Behance',
    providerClass: 'behance',
    title: '2026 Identity Case Studies',
    url: 'https://behance.net',
    previewLabel: 'Bē',
  },
];

export const PORTFOLIO_PROJECTS = [
  {
    id: 'eclipse-flagship',
    title: 'Eclipse Horizon — Interactive Brand World',
    tag: 'WEBGL · THREE.JS',
    summary:
      'Real-time procedural eclipse planet and lunar ridge topography sculpted in GLSL with scroll-linked orbital camera rigs.',
    imageUrl: eclipseHorizonImg,
    projectUrl: 'https://anxhhh.github.io/FORM_NOID/',
    attachmentLabel: 'Launch Case',
    isPdf: false,
  },
  {
    id: 'noid-dossier-pdf',
    title: 'NOID ORBIT — 2026 Architecture & Identity Dossier',
    tag: 'EDITORIAL PDF',
    summary:
      'Full typographic system, smoked-glass component tokens, and orbital storefront specification ready for creator teams.',
    isPdf: true,
    fileName: 'noid-orbit-architecture-v8.pdf',
    attachmentLabel: 'Read PDF',
    pages: '18 PAGES · 4.2 MB',
    highlights: [
      'True smoked-glass surfaces with calibrated specular rim lines',
      'Zero-friction Save Contact (.vcf) & unified 3-way action bar',
      'Live PDF sheet previews & single-tap storefront explore cards',
    ],
  },
  {
    id: 'lunar-commerce',
    title: 'Obsidian Hardware & Drop Storefront',
    tag: 'COMMERCE',
    summary:
      'Limited-run physical + digital artifact drop engineered inside a single NOID ORBIT profile with instant enquiry routing.',
    imageUrl:
      'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=1000&q=80',
    projectUrl: 'https://anxhhh.github.io/FORM_NOID/',
    attachmentLabel: 'Explore Drop',
    isPdf: false,
  },
  {
    id: 'signal-deck-pdf',
    title: 'Creator Telemetry & Signal Kit',
    tag: 'BRAND SPEC',
    summary:
      'Press-ready brand marks, Space Grotesk + DM Mono grids, and dark-mode contrast benchmarks.',
    isPdf: true,
    fileName: 'noid-signal-kit-2026.pdf',
    attachmentLabel: 'Open Spec',
    pages: '12 PAGES · 2.8 MB',
    highlights: [
      'NOID crimson #f32330 chromatic calibration across OLED & desktop',
      'ORBIT stacked emblem + geometric N slash lockup guidelines',
      'Responsive grid tokens from 350px mobile to 4K widescreen',
    ],
  },
];

export const STOREFRONT_SERVICES = [
  {
    id: 'orbit-pro',
    name: 'NOID ORBIT Pro Identity',
    kicker: 'FLAGSHIP PLAN · $0 TO START',
    price: 'FREE / PRO',
    description:
      'Claim wearenoid.com/yourname with custom Three.js atmospheres, vCard contact saving, PDF portfolio sheets, and unlimited storefront cards.',
    imageUrl: eclipseHorizonImg,
    featured: true,
    ctaLabel: 'Claim Orbit',
    url: 'https://anxhhh.github.io/FORM_NOID/',
  },
  {
    id: 'spatial-kit',
    name: '3D Spatial Hero Setup',
    kicker: 'WEBGL MODULE',
    price: '$149',
    description: 'Custom orbital shader, horizon terrain, and scroll-linked camera rig tailored to your brand palette.',
    ctaLabel: 'Explore',
    url: 'https://anxhhh.github.io/FORM_NOID/',
  },
  {
    id: 'editorial-pdf',
    name: 'Interactive PDF Showcase',
    kicker: 'PORTFOLIO ENGINE',
    price: '$79',
    description: 'Editorial document cards with live preview sheets and instant investor or client deck downloads.',
    ctaLabel: 'Explore',
    url: 'https://anxhhh.github.io/FORM_NOID/',
  },
  {
    id: 'brand-sprint',
    name: '1:1 Identity & Storefront Sprint',
    kicker: 'STUDIO ADVISORY',
    price: '$490',
    description: 'Direct creative direction to structure your links, products, and enquiry funnel in 48 hours.',
    ctaLabel: 'Explore',
    url: 'https://anxhhh.github.io/FORM_NOID/',
  },
];

export const PLATFORM_PILLARS = [
  {
    code: '01',
    title: 'Instant Identity & vCard',
    body: 'Save Contact downloads a clean .vcf card in one tap while Email, Mobile, and WhatsApp sit in a unified segmented bar.',
  },
  {
    code: '02',
    title: 'Adaptive Signal Links',
    body: 'Switch seamlessly between full-width preview Link Cards and crisp smoked-glass Social Tiles without losing hierarchy.',
  },
  {
    code: '03',
    title: 'Editorial Portfolio & Store',
    body: 'Showcase live builds, tilted PDF document covers, and services or products with zero third-party clutter.',
  },
];
