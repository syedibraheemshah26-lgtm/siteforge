import type { ComponentKit, SectionType, SiteSection } from '../types/builder.ts';

export interface ComponentDefinition {
  type: SectionType;
  kit: ComponentKit;
  name: string;
  description: string;
  createSection: (idSuffix?: string) => SiteSection;
}

function uid(prefix: string, suffix?: string): string {
  const rand = suffix || Math.random().toString(36).slice(2, 8);
  return `${prefix}-${rand}`;
}

export const KIT_LABELS: Record<ComponentKit, string> = {
  hero: 'Hero & 3D Scenes',
  layout: 'Grids & Showcases',
  dynamic: 'Animated & Interactive',
  proof: 'Proof & Metrics',
  conversion: 'Pricing, FAQ & Contact',
  editorial: 'Editorial & Code',
};

export const COMPONENT_CATALOG: ComponentDefinition[] = [
  {
    type: 'hero-3d-showcase',
    kit: 'hero',
    name: 'Interactive 3D Spatial Hero',
    description: 'Real-time WebGL2 3D orbital sculpture with pointer-drag orbit, metallic Fresnel lighting, and hero copy.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'hero-3d-showcase',
      visible: true,
      eyebrow: 'Spatial WebGL2 Engine',
      heading: 'Build dynamic websites with interactive 3D depth',
      subheading:
        'Drag to orbit the multi-ring geometric core. Lighting, specular highlights, and particles automatically adapt to your active theme.',
      primaryCtaLabel: 'Explore Platform',
      primaryCtaTarget: 'features',
      secondaryCtaLabel: 'View Pricing',
      secondaryCtaTarget: 'pricing',
      items: [
        { id: uid('item'), title: '60 FPS WebGL2', description: 'Adaptive pixel ratio & software-GL guard' },
        { id: uid('item'), title: 'Drag & Parallax', description: 'Exponential damping physics on pointer' },
      ],
    }),
  },
  {
    type: 'hero-split',
    kit: 'hero',
    name: 'Split Architectural Hero',
    description: 'Two-column hero with display headline, action pair, and structured highlight panel.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'hero-split',
      visible: true,
      eyebrow: 'Studio Edition',
      heading: 'Precision spaces designed for enduring daily use',
      subheading:
        'We combine architectural restraint with durable local craft to deliver residential and commercial work on schedule.',
      primaryCtaLabel: 'Start a Project',
      primaryCtaTarget: 'contact',
      secondaryCtaLabel: 'View Selected Work',
      secondaryCtaTarget: 'work',
      items: [
        {
          id: uid('item'),
          title: '14-Day Discovery Sprint',
          subtitle: 'Scope & Feasibility',
          description: 'Complete site survey, material palette, and costed build schedule.',
          meta: 'Phase 01',
        },
        {
          id: uid('item'),
          title: 'Full Build Supervision',
          subtitle: 'Execution',
          description: 'Weekly site inspections, structural sign-offs, and vendor coordination.',
          meta: 'Phase 02',
        },
      ],
    }),
  },
  {
    type: 'hero-centered',
    kit: 'hero',
    name: 'Centered Statement Hero',
    description: 'High-impact centered typographic hero with focused primary CTA and quiet proof line.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'hero-centered',
      visible: true,
      eyebrow: 'Release 4.2',
      heading: 'Ship reliable infrastructure without operational drag',
      subheading:
        'Automated deployments, instant rollbacks, and predictable latency across 24 edge regions.',
      primaryCtaLabel: 'Explore Platform',
      primaryCtaTarget: 'features',
      secondaryCtaLabel: 'View Pricing',
      secondaryCtaTarget: 'pricing',
      items: [
        { id: uid('item'), title: '99.99% Uptime SLA', description: 'Verified across 12 months' },
        { id: uid('item'), title: '< 28ms Median Edge', description: 'Global anycast routing' },
        { id: uid('item'), title: 'SOC 2 Type II', description: 'Audited quarterly' },
      ],
    }),
  },
  {
    type: 'hero-bento',
    kit: 'hero',
    name: 'Bento Spotlight Hero',
    description: 'Headline lead paired with asymmetric bento highlight tiles above the fold.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'hero-bento',
      visible: true,
      eyebrow: 'Autumn Collection',
      heading: 'Tailored garments cut from breathable natural fibres',
      subheading:
        'Small-batch cotton, linen, and hand-loomed wool crafted for longevity rather than seasonal turnover.',
      primaryCtaLabel: 'Browse Collection',
      primaryCtaTarget: 'collection',
      secondaryCtaLabel: 'Our Craft',
      secondaryCtaTarget: 'about',
      items: [
        {
          id: uid('item'),
          title: 'Hand-Loomed Khaddar',
          subtitle: 'Winter Weight',
          description: 'Milled in Kamalia with natural plant dyes and reinforced French seams.',
          meta: 'PKR 12,500',
        },
        {
          id: uid('item'),
          title: 'Atelier Alterations',
          subtitle: '48-Hour Turnaround',
          description: 'Complimentary sleeve, hem, and waist tailoring on every jacket.',
          meta: 'Included',
        },
      ],
    }),
  },
  {
    type: 'spotlight-bento',
    kit: 'dynamic',
    name: 'Cursor-Spotlight 3D Tilt Bento',
    description: 'Interactive Bento grid with radial cursor-following glow and subtle 3D perspective tilt on hover.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'spotlight-bento',
      visible: true,
      eyebrow: 'Interactive Surface Kit',
      heading: 'Responsive hardware-accelerated UI cards',
      subheading: 'Move your cursor across any tile to illuminate its surface gradient and tilt depth.',
      items: [
        {
          id: uid('item'),
          title: 'Radial Pointer Spotlight',
          description: 'CSS custom properties track local cursor coordinates smoothly at 60Hz.',
          meta: 'Dynamic FX',
          span: 'wide',
        },
        {
          id: uid('item'),
          title: '3D Perspective Tilt',
          description: 'Subtle GPU-composited rotateX/rotateY depth response.',
          meta: 'Spatial',
          span: 'normal',
        },
        {
          id: uid('item'),
          title: 'React & Next.js Export',
          description: 'Exports cleanly as typed TSX components and modular tokens.',
          meta: 'DX Ready',
          span: 'normal',
        },
        {
          id: uid('item'),
          title: 'Zero External Runtime Bloat',
          description: 'Pure standards-compliant CSS and vanilla JS inside exported bundles.',
          meta: '0 KB Lock-In',
          span: 'wide',
        },
      ],
    }),
  },
  {
    type: 'interactive-tabs',
    kit: 'dynamic',
    name: 'Dynamic Switcher Tabs',
    description: 'Animated tabbed showcase allowing visitors to switch between workflows, specs, or menus.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'interactive-tabs',
      visible: true,
      eyebrow: 'Workflow Explorer',
      heading: 'Inspect every stage of the system',
      subheading: 'Switch tabs to examine architecture, deployment, and live telemetry.',
      items: [
        {
          id: uid('item'),
          title: '01 · Design Tokens',
          subtitle: 'Theme Engine',
          description:
            'Every surface, border, typography pairing, and animated shader compiles from a unified CSS variable contract that updates instantaneously across all pages.',
          meta: 'Live Preview + Export',
          features: ['8 Curated Aesthetics', 'Custom Hex Accent Contrast', 'Dynamic Background Shaders'],
        },
        {
          id: uid('item'),
          title: '02 · Modular Components',
          subtitle: 'Component Studio',
          description:
            'Author separate reusable HTML/CSS/JS components once and drop them onto any page. Export cleanly to standalone HTML or React/Next.js TSX.',
          meta: '24+ Component Blocks',
          features: ['3D WebGL Scenes', 'Cursor Spotlight Bento', 'Custom Coded Components'],
        },
        {
          id: uid('item'),
          title: '03 · Headless Automation',
          subtitle: 'Agent REST API',
          description:
            'Agents inspect tool schemas, spin up sites from templates, patch design tokens, add sections, and render live HTTP previews programmatically.',
          meta: '20+ REST Endpoints',
          features: ['JSON Schema Validation', 'Next.js TSX Exporter', 'Live Preview Hosting'],
        },
      ],
    }),
  },
  {
    type: 'marquee-ribbon',
    kit: 'dynamic',
    name: 'Infinite Velocity Marquee',
    description: 'Smooth infinite scrolling ticker showcasing partners, stack badges, or highlights.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'marquee-ribbon',
      visible: true,
      eyebrow: 'Ecosystem & Stack',
      items: [
        { id: uid('item'), title: 'Next.js 15 App Router', description: 'TypeScript TSX' },
        { id: uid('item'), title: 'React 19 Server Ready', description: 'Modular UI' },
        { id: uid('item'), title: 'WebGL2 3D Canvas', description: '60 FPS Shaders' },
        { id: uid('item'), title: 'Tailwind Design Tokens', description: 'Zero Lock-In' },
        { id: uid('item'), title: 'Headless Agent API', description: 'JSON + HTML' },
        { id: uid('item'), title: 'WCAG AA Contrast', description: 'Accessible' },
      ],
    }),
  },
  {
    type: 'stats-counter',
    kit: 'dynamic',
    name: 'Animated Count-Up Metrics',
    description: 'Scroll-triggered animated numeric counters with tabular alignment and units.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'stats-counter',
      visible: true,
      eyebrow: 'Live Benchmarks',
      heading: 'Numbers that scale with your product',
      items: [
        { id: uid('item'), title: '240+', subtitle: 'Production Launches', description: 'Multi-page sites shipped' },
        { id: uid('item'), title: '99.98%', subtitle: 'Measured Uptime', description: 'Across global edge PoPs' },
        { id: uid('item'), title: '18ms', subtitle: 'Median TTFB', description: 'Static & edge-cached HTML' },
        { id: uid('item'), title: '100', subtitle: 'Lighthouse Score', description: 'Performance & Accessibility' },
      ],
    }),
  },
  {
    type: 'timeline-roadmap',
    kit: 'dynamic',
    name: 'Staggered Milestone Timeline',
    description: 'Vertical editorial timeline for roadmaps, process phases, or company history.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'timeline-roadmap',
      visible: true,
      eyebrow: 'Delivery Cadence',
      heading: 'Four weeks from architecture to launch',
      items: [
        { id: uid('item'), title: 'Week 01 · Blueprint & Tokens', meta: 'Phase 1', description: 'Define sitemap, aesthetic system, and interactive component architecture.' },
        { id: uid('item'), title: 'Week 02 · Interactive Modules', meta: 'Phase 2', description: 'Build custom WebGL hero scenes, pricing matrices, and animated transitions.' },
        { id: uid('item'), title: 'Week 03 · Content & Headless Sync', meta: 'Phase 3', description: 'Connect programmatic API routes, validate forms, and optimize mobile breakpoints.' },
        { id: uid('item'), title: 'Week 04 · Production Ship', meta: 'Phase 4', description: 'Export to Next.js or edge HTML with full accessibility and contrast verification.' },
      ],
    }),
  },
  {
    type: 'bento-grid',
    kit: 'layout',
    name: 'Asymmetric Bento Grid',
    description: 'Dynamic multi-span bento cards mixing wide marquee tiles with compact highlights.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'bento-grid',
      visible: true,
      eyebrow: 'Capabilities',
      heading: 'Built as a cohesive system from first sketch to launch',
      subheading: 'Every module shares one typographic scale, spacing rhythm, and state contract.',
      items: [
        {
          id: uid('item'),
          title: 'Real-Time Collaborative Canvas',
          description:
            'Inspect typography, spacing tokens, and breakpoint geometry side by side with zero build step.',
          meta: 'Core Engine',
          span: 'wide',
        },
        {
          id: uid('item'),
          title: 'Multi-Page Routing',
          description: 'Link pages cleanly across navigation bars, CTAs, and footer indexes.',
          meta: 'Architecture',
          span: 'normal',
        },
        {
          id: uid('item'),
          title: 'Headless Agent API',
          description: 'Programmatic JSON schema and instant HTML rendering for automated pipelines.',
          meta: 'Automation',
          span: 'normal',
        },
        {
          id: uid('item'),
          title: 'Clean Semantic Export',
          description:
            'Self-contained HTML5 and CSS custom properties with zero external runtime lock-in.',
          meta: 'Portability',
          span: 'wide',
        },
      ],
    }),
  },
  {
    type: 'feature-cards',
    kit: 'layout',
    name: 'Structured Feature Cards',
    description: 'Clean 3-column grid of service or capability cards with clear hierarchy.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'feature-cards',
      visible: true,
      eyebrow: 'Services',
      heading: 'Focused disciplines under one roof',
      subheading: 'Clear deliverables, direct senior communication, and measurable outcomes.',
      items: [
        {
          id: uid('item'),
          title: 'Brand Identity Systems',
          description: 'Wordmarks, typographic scales, and practical guidelines built for real surfaces.',
          meta: '01 · Identity',
        },
        {
          id: uid('item'),
          title: 'Web Engineering',
          description: 'Accessible, fast-loading websites engineered for clarity on 360px phones to 4K displays.',
          meta: '02 · Engineering',
        },
        {
          id: uid('item'),
          title: 'Editorial Direction',
          description: 'Structured copywriting and information architecture that respects the reader.',
          meta: '03 · Content',
        },
      ],
    }),
  },
  {
    type: 'numbered-list',
    kit: 'layout',
    name: 'Editorial Numbered List',
    description: 'Hairline-divided numbered capabilities or process steps with crisp alignment.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'numbered-list',
      visible: true,
      eyebrow: 'Methodology',
      heading: 'How every engagement moves from brief to handoff',
      items: [
        {
          id: uid('item'),
          title: '01. Audit & Positioning',
          description:
            'We interview key stakeholders, map customer objections, and define a single clear value proposition.',
          meta: 'Week 1',
        },
        {
          id: uid('item'),
          title: '02. System Architecture',
          description:
            'Information architecture, multi-page navigation, and reusable component tokens tailored to your sector.',
          meta: 'Week 2',
        },
        {
          id: uid('item'),
          title: '03. Production Build & QA',
          description:
            'Responsive implementation tested across mobile viewports, keyboard navigation, and contrast ratios.',
          meta: 'Week 3–4',
        },
      ],
    }),
  },
  {
    type: 'showcase-gallery',
    kit: 'layout',
    name: 'Showcase / Catalog Grid',
    description: 'Curated cards for projects, products, menu items, or case studies with pricing or outcomes.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'showcase-gallery',
      visible: true,
      eyebrow: 'Selected Index',
      heading: 'Recent releases & featured work',
      items: [
        {
          id: uid('item'),
          title: 'Margalla Timber Residence',
          subtitle: 'Architecture · Islamabad',
          description: '4,200 sq ft passive-cooled courtyard home using local stone and cedar louvers.',
          meta: 'Completed 2026',
          linkLabel: 'View Details',
          linkTarget: 'contact',
        },
        {
          id: uid('item'),
          title: 'Zaytoon Roastery Flagship',
          subtitle: 'Hospitality · Lahore',
          description: 'Acoustic timber ceiling and open brass espresso bar seating 48 guests.',
          meta: 'Completed 2026',
          linkLabel: 'View Details',
          linkTarget: 'contact',
        },
        {
          id: uid('item'),
          title: 'Khyber Logistics Hub',
          subtitle: 'Industrial · Rawalpindi',
          description: 'Daylit cold-chain dispatch bay reducing midday cooling demand by 34%.',
          meta: 'Completed 2025',
          linkLabel: 'View Details',
          linkTarget: 'contact',
        },
      ],
    }),
  },
  {
    type: 'metrics-strip',
    kit: 'proof',
    name: 'Quantified Metrics Strip',
    description: 'Four-column tabular KPI row pairing concrete numbers with explicit units and context.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'metrics-strip',
      visible: true,
      eyebrow: 'Measured Impact',
      heading: 'Verified performance across active deployments',
      items: [
        { id: uid('item'), title: '+142%', subtitle: 'Qualified Inbound Leads', description: 'Measured over 6 months post-launch' },
        { id: uid('item'), title: '0.4s', subtitle: 'First Contentful Paint', description: 'Median on 4G mobile connections' },
        { id: uid('item'), title: '100 / 100', subtitle: 'Accessibility Score', description: 'WCAG AA contrast & keyboard nav' },
        { id: uid('item'), title: '38', subtitle: 'Shipped Client Sites', description: 'Across retail, SaaS, and hospitality' },
      ],
    }),
  },
  {
    type: 'testimonials',
    kit: 'proof',
    name: 'Client Testimonials',
    description: 'Attributable quotes with full name, role, organization, and concrete outcome.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'testimonials',
      visible: true,
      eyebrow: 'Client Notes',
      heading: 'What operators say after shipping',
      items: [
        {
          id: uid('item'),
          title: 'Tariq Mahmood',
          subtitle: 'Managing Partner, Indus Precision Parts',
          description:
            'Rebuilding our technical catalog cut quote turnaround from three days to four hours and doubled distributor inquiries in Q1.',
        },
        {
          id: uid('item'),
          title: 'Sana Farooq',
          subtitle: 'Founder, Olive & Grain Kitchen',
          description:
            'Guests now check our seasonal menu and book family tables directly from mobile without calling for directions.',
        },
      ],
    }),
  },
  {
    type: 'logo-strip',
    kit: 'proof',
    name: 'Partner & Client Strip',
    description: 'Minimalist typographic wordmark strip for partners, publications, or certifications.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'logo-strip',
      visible: true,
      eyebrow: 'Trusted By Teams At',
      items: [
        { id: uid('item'), title: 'Khyber Freight', description: 'Logistics' },
        { id: uid('item'), title: 'Margalla Labs', description: 'Diagnostics' },
        { id: uid('item'), title: 'Bolan Textiles', description: 'Manufacturing' },
        { id: uid('item'), title: 'Indus Grid', description: 'Energy' },
        { id: uid('item'), title: 'Sadaqah Pay', description: 'Fintech' },
      ],
    }),
  },
  {
    type: 'pricing-tiers',
    kit: 'conversion',
    name: 'Tiered Pricing Matrix',
    description: 'Three transparent pricing tiers named by target audience with concrete deliverables.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'pricing-tiers',
      visible: true,
      eyebrow: 'Transparent Plans',
      heading: 'Straightforward pricing with zero hidden fees',
      subheading: 'Switch plans or cancel anytime. All tiers include SSL and responsive hosting.',
      items: [
        {
          id: uid('item'),
          title: 'Starter',
          subtitle: 'For solo studios & local shops',
          meta: '$29 / mo',
          description: 'Everything needed for a crisp multi-page web presence.',
          features: ['Up to 5 pages', 'Custom domain & SSL', 'Contact form & phone links'],
          linkLabel: 'Choose Starter',
          linkTarget: 'contact',
        },
        {
          id: uid('item'),
          title: 'Growth',
          subtitle: 'For scaling teams & agencies',
          meta: '$79 / mo',
          description: 'Full design system control, analytics, and priority support.',
          features: ['Unlimited pages', 'Custom CSS & JS injection', 'Headless API publishing'],
          highlighted: true,
          linkLabel: 'Choose Growth',
          linkTarget: 'contact',
        },
        {
          id: uid('item'),
          title: 'Enterprise',
          subtitle: 'For multi-brand organizations',
          meta: 'Custom',
          description: 'Dedicated infrastructure, SLA guarantees, and team governance.',
          features: ['Multi-workspace RBAC', 'Dedicated edge cluster', '24/7 engineering escalation'],
          linkLabel: 'Contact Sales',
          linkTarget: 'contact',
        },
      ],
    }),
  },
  {
    type: 'faq-accordion',
    kit: 'conversion',
    name: 'Interactive FAQ Accordion',
    description: 'Native accessible <details> disclosures answering common buyer questions.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'faq-accordion',
      visible: true,
      eyebrow: 'Questions',
      heading: 'Frequently asked questions',
      items: [
        {
          id: uid('item'),
          title: 'How long does a complete multi-page launch take?',
          description:
            'Most standard 4–6 page sites move from kickoff to live production within 10 business days, including content review and mobile testing.',
        },
        {
          id: uid('item'),
          title: 'Do we own the exported HTML, CSS, and React code?',
          description:
            'Yes. Every site exports to clean HTML5/CSS or Next.js App Router TSX with zero proprietary runtime lock-in.',
        },
        {
          id: uid('item'),
          title: 'Can our engineering team update content programmatically?',
          description:
            'Yes. Use the built-in Headless API endpoints to read, update, and render multi-page projects from any script or agent.',
        },
      ],
    }),
  },
  {
    type: 'cta-banner',
    kit: 'conversion',
    name: 'Call-to-Action Band',
    description: 'Focused closing conversion section with clear value headline and primary action.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'cta-banner',
      visible: true,
      eyebrow: 'Ready to Begin',
      heading: 'Schedule a 20-minute scope review this week',
      subheading: 'Share your goals and receive a concrete sitemap, timeline, and fixed estimate.',
      primaryCtaLabel: 'Book Consultation',
      primaryCtaTarget: 'contact',
      secondaryCtaLabel: 'Call Directly',
      secondaryCtaTarget: 'tel:+923005184920',
      items: [],
    }),
  },
  {
    type: 'contact-form',
    kit: 'conversion',
    name: 'Contact & Inquiry Form',
    description: 'Validated lead capture form alongside direct email, phone, and street address.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'contact-form',
      visible: true,
      eyebrow: 'Get in Touch',
      heading: 'Send a direct inquiry',
      subheading: 'We respond to every project inquiry within one business day.',
      primaryCtaLabel: 'Send Inquiry',
      items: [
        { id: uid('item'), title: 'Direct Phone', description: 'Available Mon–Sat, 9 AM – 7 PM' },
        { id: uid('item'), title: 'Office Visits', description: 'By appointment or walk-in' },
      ],
    }),
  },
  {
    type: 'hours-location',
    kit: 'conversion',
    name: 'Opening Hours & Location',
    description: 'Structured operating schedule with tabular hours and street address.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'hours-location',
      visible: true,
      eyebrow: 'Visit Us',
      heading: 'Opening Hours & Address',
      subheading: 'Walk-ins welcome during operating hours.',
      items: [
        { id: uid('item'), title: 'Mon – Thu', description: '9:00 AM – 9:00 PM' },
        { id: uid('item'), title: 'Friday', description: '9:00 AM – 1:00 PM, 2:30 PM – 9:30 PM' },
        { id: uid('item'), title: 'Sat – Sun', description: '10:00 AM – 10:00 PM' },
      ],
    }),
  },
  {
    type: 'editorial-prose',
    kit: 'editorial',
    name: 'Longform Editorial Story',
    description: 'Multi-paragraph narrative block ideal for About pages, manifestos, or changelogs.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'editorial-prose',
      visible: true,
      eyebrow: 'Our Story',
      heading: 'Built on patient craft rather than shortcuts',
      body: 'Founded with a simple conviction: local businesses and independent teams deserve the same architectural clarity on the web as flagship global brands.\n\nInstead of burying visitors under popups and bloated scripts, we structure every page around clear answers — what you offer, why it is trustworthy, when you are open, and how to reach a real person immediately.',
      items: [],
    }),
  },
  {
    type: 'custom-code',
    kit: 'editorial',
    name: 'Inline Custom HTML & CSS Block',
    description: 'Write raw HTML and scoped CSS directly inside a single section slot.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'custom-code',
      visible: true,
      eyebrow: 'Custom Code',
      heading: 'Custom Component Slot',
      customHtml: `<div class="custom-promo-box">
  <div>
    <p class="custom-promo-kicker">Interactive Custom HTML Block</p>
    <h3 class="custom-promo-title">Write any HTML, SVG, or CSS grid directly here</h3>
    <p class="custom-promo-copy">Inherits your active theme variables (--bg, --surface, --text, --accent, --radius-card) automatically.</p>
  </div>
  <a href="#top" class="custom-promo-btn">Back to Top</a>
</div>`,
      customCss: `.custom-promo-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 28px;
  border-radius: var(--radius-card);
  border: 1px dashed var(--accent);
  background: var(--accent-tint);
}
.custom-promo-kicker { margin: 0 0 6px; font-size: 0.75rem; font-weight: 700; color: var(--accent); }
.custom-promo-title { margin: 0 0 6px; font-family: var(--font-display); font-size: 1.25rem; }
.custom-promo-copy { margin: 0; color: var(--muted); max-width: 56ch; }
.custom-promo-btn {
  display: inline-flex; align-items: center; padding: 10px 18px;
  border-radius: var(--radius-btn); background: var(--accent); color: var(--accent-text);
  font-weight: 600; text-decoration: none;
}`,
      items: [],
    }),
  },
  {
    type: 'custom-component-ref',
    kit: 'editorial',
    name: 'Reusable Custom Component',
    description: 'Insert a separate component you coded in Component Studio so updates sync across pages.',
    createSection: (s) => ({
      id: uid('sec', s),
      type: 'custom-component-ref',
      visible: true,
      heading: 'Reusable Custom Component',
      componentId: 'comp-roi-calc',
      items: [],
    }),
  },
];

export function getComponentDef(type: SectionType): ComponentDefinition {
  const found = COMPONENT_CATALOG.find((c) => c.type === type);
  return found || COMPONENT_CATALOG[0];
}
