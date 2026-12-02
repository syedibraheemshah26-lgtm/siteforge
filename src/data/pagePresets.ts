import { getComponentDef } from './componentCatalog.ts';
import type { PagePresetId, SiteSection } from '../types/builder.ts';

export interface PagePresetDefinition {
  id: PagePresetId;
  name: string;
  description: string;
  defaultTitle: string;
  defaultSlug: string;
  createSections: (siteName: string, pageTitle: string) => SiteSection[];
}

export const PAGE_PRESETS: PagePresetDefinition[] = [
  {
    id: 'about',
    name: 'About & Story',
    description: 'Centered headline, narrative story prose, key milestones timeline, and CTA.',
    defaultTitle: 'About',
    defaultSlug: 'about',
    createSections: (siteName, pageTitle) => {
      const hero = getComponentDef('hero-centered').createSection();
      hero.eyebrow = pageTitle;
      hero.heading = `Built with craft and long-term conviction at ${siteName}`;
      hero.subheading =
        'Our studio combines disciplined architecture, measurable execution, and transparent client collaboration.';
      hero.primaryCtaLabel = 'Get in Touch';
      hero.primaryCtaTarget = 'contact';
      hero.secondaryCtaLabel = '';

      const prose = getComponentDef('editorial-prose').createSection();
      prose.eyebrow = 'Our Philosophy';
      prose.heading = 'Why we do the work this way';

      const timeline = getComponentDef('timeline-roadmap').createSection();
      timeline.eyebrow = 'Milestones';
      timeline.heading = 'Key chapters & evolution';

      const cta = getComponentDef('cta-banner').createSection();
      return [hero, prose, timeline, cta];
    },
  },
  {
    id: 'services',
    name: 'Services & Capabilities',
    description: 'Split hero, interactive capability tabs, numbered deliverables list, and CTA.',
    defaultTitle: 'Services',
    defaultSlug: 'services',
    createSections: (siteName, pageTitle) => {
      const hero = getComponentDef('hero-split').createSection();
      hero.eyebrow = pageTitle;
      hero.heading = `End-to-end capabilities tailored by ${siteName}`;
      hero.subheading =
        'Structured engagements with predictable timelines, senior ownership, and measurable deliverables.';

      const tabs = getComponentDef('interactive-tabs').createSection();
      const list = getComponentDef('numbered-list').createSection();
      const cta = getComponentDef('cta-banner').createSection();
      return [hero, tabs, list, cta];
    },
  },
  {
    id: 'portfolio',
    name: 'Portfolio & Case Studies',
    description: 'Bento showcase, spotlight interactive grid, gallery, and client testimonials.',
    defaultTitle: 'Work',
    defaultSlug: 'work',
    createSections: (_siteName, pageTitle) => {
      const hero = getComponentDef('hero-centered').createSection();
      hero.eyebrow = pageTitle;
      hero.heading = 'Selected case studies and production launches';
      hero.subheading =
        'Real outcomes across digital products, architectural systems, and high-craft web engineering.';
      hero.primaryCtaLabel = 'Start a Project';
      hero.primaryCtaTarget = 'contact';

      const spotlight = getComponentDef('spotlight-bento').createSection();
      const gallery = getComponentDef('showcase-gallery').createSection();
      const proof = getComponentDef('testimonials').createSection();
      return [hero, spotlight, gallery, proof];
    },
  },
  {
    id: 'showcase-3d',
    name: '3D Product Showcase',
    description: 'Interactive WebGL2 3D hero, animated stat counters, spotlight grid, and marquee.',
    defaultTitle: 'Showcase',
    defaultSlug: 'showcase',
    createSections: (siteName, pageTitle) => {
      const hero3d = getComponentDef('hero-3d-showcase').createSection();
      hero3d.eyebrow = pageTitle;
      hero3d.heading = `Experience ${siteName} in interactive spatial 3D`;

      const stats = getComponentDef('stats-counter').createSection();
      const spotlight = getComponentDef('spotlight-bento').createSection();
      const marquee = getComponentDef('marquee-ribbon').createSection();
      return [hero3d, stats, spotlight, marquee];
    },
  },
  {
    id: 'journal',
    name: 'Journal & Editorial',
    description: 'Editorial monograph layout with featured dispatches and long-form essay block.',
    defaultTitle: 'Journal',
    defaultSlug: 'journal',
    createSections: (_siteName, pageTitle) => {
      const hero = getComponentDef('hero-centered').createSection();
      hero.eyebrow = pageTitle;
      hero.heading = 'Notes, field dispatches, and architectural monographs';
      hero.subheading = 'Essays and technical briefs published by our editorial and engineering teams.';
      hero.primaryCtaLabel = '';
      hero.secondaryCtaLabel = '';
      hero.items = [];

      const gallery = getComponentDef('showcase-gallery').createSection();
      gallery.eyebrow = 'Recent Dispatches';
      gallery.heading = 'Featured essays';

      const prose = getComponentDef('editorial-prose').createSection();
      return [hero, gallery, prose];
    },
  },
  {
    id: 'pricing',
    name: 'Pricing & Plans',
    description: 'Clear 3-tier pricing matrix, FAQ accordion, and final conversion CTA.',
    defaultTitle: 'Pricing',
    defaultSlug: 'pricing',
    createSections: (_siteName, pageTitle) => {
      const tiers = getComponentDef('pricing-tiers').createSection();
      tiers.eyebrow = pageTitle;
      const faq = getComponentDef('faq-accordion').createSection();
      const cta = getComponentDef('cta-banner').createSection();
      return [tiers, faq, cta];
    },
  },
  {
    id: 'contact',
    name: 'Contact & Location',
    description: 'Direct inquiry form, phone/email details, and opening hours card.',
    defaultTitle: 'Contact',
    defaultSlug: 'contact',
    createSections: () => {
      const form = getComponentDef('contact-form').createSection();
      const hours = getComponentDef('hours-location').createSection();
      return [form, hours];
    },
  },
  {
    id: 'blank',
    name: 'Blank Custom Page',
    description: 'Clean single-heading canvas ready for custom blocks or custom HTML/CSS/JS.',
    defaultTitle: 'Custom Page',
    defaultSlug: 'custom',
    createSections: (siteName, pageTitle) => {
      const hero = getComponentDef('hero-centered').createSection();
      hero.eyebrow = siteName;
      hero.heading = pageTitle;
      hero.subheading = 'Add any UI blocks, 3D showcases, or reusable modules below.';
      hero.primaryCtaLabel = '';
      hero.secondaryCtaLabel = '';
      hero.items = [];
      return [hero];
    },
  },
];

export function getPagePreset(id: PagePresetId): PagePresetDefinition {
  return PAGE_PRESETS.find((p) => p.id === id) || PAGE_PRESETS[PAGE_PRESETS.length - 1];
}
