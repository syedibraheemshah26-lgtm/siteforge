export type AestheticId =
  | 'obsidian-editorial'
  | 'swiss-grid'
  | 'atelier-soft'
  | 'silicon-linear'
  | 'kyoto-paper'
  | 'kinetic-studio'
  | 'nordic-clean'
  | 'crimson-monograph';

export type ColorMode = 'light' | 'dark';

export type RadiusScale = 'sharp' | 'balanced' | 'soft' | 'pill';

export type SpacingDensity = 'compact' | 'standard' | 'airy';

export type SurfaceStyle = 'bordered' | 'elevated' | 'minimal';

export type BackdropPattern = 'none' | 'grid' | 'dots' | 'contours' | 'diagonal';

export type BackgroundEffectType =
  | 'none'
  | 'aurora-mesh'
  | 'starfield-3d'
  | 'shader-waves'
  | 'grid-spotlight'
  | 'orbit-rings'
  | 'custom-fx';

export type MotionPreset = 'none' | 'editorial' | 'kinetic' | 'cinematic';

export type GradientType = 'linear' | 'radial' | 'conic';

export interface GradientConfig {
  enabled: boolean;
  type: GradientType;
  angle: number;
  stops: string[];
  applyToButtons: boolean;
  applyToHeadings: boolean;
  applyToHero: boolean;
  applyToCards: boolean;
  applyToBackdrop: boolean;
}

export type PagePresetId =
  | 'blank'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'journal'
  | 'pricing'
  | 'contact'
  | 'showcase-3d';

export type ComponentKit = 'hero' | 'layout' | 'dynamic' | 'proof' | 'conversion' | 'editorial';

export type SectionType =
  | 'hero-split'
  | 'hero-centered'
  | 'hero-bento'
  | 'hero-3d-showcase'
  | 'bento-grid'
  | 'spotlight-bento'
  | 'feature-cards'
  | 'numbered-list'
  | 'showcase-gallery'
  | 'interactive-tabs'
  | 'marquee-ribbon'
  | 'stats-counter'
  | 'timeline-roadmap'
  | 'metrics-strip'
  | 'testimonials'
  | 'logo-strip'
  | 'pricing-tiers'
  | 'faq-accordion'
  | 'cta-banner'
  | 'contact-form'
  | 'hours-location'
  | 'editorial-prose'
  | 'custom-code'
  | 'custom-component-ref';

export interface FontPairing {
  id: string;
  label: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  googleFontsQuery: string;
}

export interface AestheticPalette {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  divider: string;
  text: string;
  muted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  accentTint: string;
}

export interface AestheticPreset {
  id: AestheticId;
  name: string;
  tagline: string;
  category: string;
  defaultMode: ColorMode;
  defaultFontPairingId: string;
  defaultRadius: RadiusScale;
  defaultSurface: SurfaceStyle;
  defaultDensity: SpacingDensity;
  defaultPattern: BackdropPattern;
  defaultBackgroundEffect: BackgroundEffectType;
  defaultMotionPreset: MotionPreset;
  light: AestheticPalette;
  dark: AestheticPalette;
}

export interface DesignTokens {
  aestheticId: AestheticId;
  mode: ColorMode;
  accentOverride: string;
  fontPairingId: string;
  radiusScale: RadiusScale;
  density: SpacingDensity;
  surfaceStyle: SurfaceStyle;
  backdropPattern: BackdropPattern;
  backgroundEffect: BackgroundEffectType;
  effectIntensity: number;
  effectSpeed: number;
  customEffectCss: string;
  customEffectJs: string;
  motionPreset: MotionPreset;
  gradient: GradientConfig;
}

export interface CustomComponent {
  id: string;
  name: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export interface SectionItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  meta?: string;
  badge?: string;
  span?: 'normal' | 'wide';
  linkLabel?: string;
  linkTarget?: string;
  features?: string[];
  highlighted?: boolean;
}

export interface SiteSection {
  id: string;
  type: SectionType;
  visible: boolean;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  primaryCtaLabel?: string;
  primaryCtaTarget?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTarget?: string;
  body?: string;
  customHtml?: string;
  customCss?: string;
  componentId?: string;
  items: SectionItem[];
}

export interface SitePage {
  id: string;
  title: string;
  slug: string;
  showInNav: boolean;
  description: string;
  sections: SiteSection[];
}

export interface SiteProject {
  id: string;
  siteName: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  city: string;
  primaryCtaLabel: string;
  primaryCtaTarget: string;
  tokens: DesignTokens;
  customComponents: CustomComponent[];
  pages: SitePage[];
  customCss: string;
  customJs: string;
  updatedAt: string;
}

export interface TemplateBlueprint {
  id: string;
  name: string;
  domain: string;
  description: string;
  createProject: () => SiteProject;
}
