import type {
  AestheticId,
  AestheticPreset,
  BackdropPattern,
  BackgroundEffectType,
  FontPairing,
  GradientConfig,
  GradientType,
  MotionPreset,
  RadiusScale,
  SpacingDensity,
} from '../types/builder.ts';

export const FONT_PAIRINGS: Record<string, FontPairing> = {
  'editorial-serif': {
    id: 'editorial-serif',
    label: 'Playfair Display + DM Sans',
    displayFont: '"Playfair Display", Georgia, serif',
    bodyFont: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500',
  },
  'swiss-grotesque': {
    id: 'swiss-grotesque',
    label: 'Bricolage Grotesque + Public Sans',
    displayFont: '"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFont: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Bricolage+Grotesque:wght@500;600;700;800&family=Public+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500',
  },
  'atelier-fraunces': {
    id: 'atelier-fraunces',
    label: 'Fraunces + Plus Jakarta Sans',
    displayFont: '"Fraunces", Georgia, serif',
    bodyFont: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"IBM Plex Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500',
  },
  'tech-outfit': {
    id: 'tech-outfit',
    label: 'Outfit + DM Sans',
    displayFont: '"Outfit", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFont: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Outfit:wght@500;600;700&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500',
  },
  'gallery-cormorant': {
    id: 'gallery-cormorant',
    label: 'Cormorant Garamond + Manrope',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"IBM Plex Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500',
  },
  'kinetic-oswald': {
    id: 'kinetic-oswald',
    label: 'Oswald + Plus Jakarta Sans',
    displayFont: '"Oswald", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFont: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Oswald:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500',
  },
  'nordic-manrope': {
    id: 'nordic-manrope',
    label: 'Manrope + DM Sans',
    displayFont: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
    bodyFont: '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"JetBrains Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Manrope:wght@500;600;700;800&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500',
  },
  'monograph-bodoni': {
    id: 'monograph-bodoni',
    label: 'Bodoni Moda + Plus Jakarta Sans',
    displayFont: '"Bodoni Moda", Georgia, serif',
    bodyFont: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    monoFont: '"IBM Plex Mono", ui-monospace, monospace',
    googleFontsQuery:
      'Bodoni+Moda:opsz,wght@6..96,500;6..96,600;6..96,700&family=Plus+Jakarta+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500',
  },
};

export const AESTHETIC_PRESETS: Record<AestheticId, AestheticPreset> = {
  'obsidian-editorial': {
    id: 'obsidian-editorial',
    name: 'Obsidian Editorial',
    tagline: 'High-contrast luxury broadsheet with crisp architectural rules',
    category: 'Editorial & Luxury',
    defaultMode: 'dark',
    defaultFontPairingId: 'editorial-serif',
    defaultRadius: 'sharp',
    defaultSurface: 'bordered',
    defaultDensity: 'airy',
    defaultPattern: 'none',
    defaultBackgroundEffect: 'aurora-mesh',
    defaultMotionPreset: 'editorial',
    light: {
      canvas: '#FAF8F5',
      surface: '#FFFFFF',
      surfaceAlt: '#F2EFE9',
      border: '#DDD7CC',
      divider: '#E6E1D8',
      text: '#141311',
      muted: '#59544C',
      accent: '#9A6B16',
      accentHover: '#7D550E',
      accentText: '#FFFFFF',
      accentTint: '#F5EEDB',
    },
    dark: {
      canvas: '#0A0A0C',
      surface: '#121216',
      surfaceAlt: '#19191F',
      border: '#272730',
      divider: '#1F1F26',
      text: '#F6F4EF',
      muted: '#A39F96',
      accent: '#D4A853',
      accentHover: '#E4BC6F',
      accentText: '#141006',
      accentTint: '#241D10',
    },
  },
  'swiss-grid': {
    id: 'swiss-grid',
    name: 'Swiss Grid',
    tagline: 'Neo-modernist precision, sharp 0px blocks, and bold vermilion contrast',
    category: 'Modernist & Studio',
    defaultMode: 'light',
    defaultFontPairingId: 'swiss-grotesque',
    defaultRadius: 'sharp',
    defaultSurface: 'bordered',
    defaultDensity: 'standard',
    defaultPattern: 'grid',
    defaultBackgroundEffect: 'grid-spotlight',
    defaultMotionPreset: 'kinetic',
    light: {
      canvas: '#FFFFFF',
      surface: '#F7F7F8',
      surfaceAlt: '#EFEFF1',
      border: '#18181B',
      divider: '#D4D4D8',
      text: '#09090B',
      muted: '#52525B',
      accent: '#DC2626',
      accentHover: '#B91C1C',
      accentText: '#FFFFFF',
      accentTint: '#FEE2E2',
    },
    dark: {
      canvas: '#09090B',
      surface: '#111114',
      surfaceAlt: '#18181C',
      border: '#3F3F46',
      divider: '#27272A',
      text: '#FAFAFA',
      muted: '#A1A1AA',
      accent: '#F87171',
      accentHover: '#FCA5A5',
      accentText: '#1F0707',
      accentTint: '#2D1214',
    },
  },
  'atelier-soft': {
    id: 'atelier-soft',
    name: 'Atelier Soft',
    tagline: 'Warm organic hospitality with generous curves and tactile surfaces',
    category: 'Hospitality & Craft',
    defaultMode: 'light',
    defaultFontPairingId: 'atelier-fraunces',
    defaultRadius: 'soft',
    defaultSurface: 'elevated',
    defaultDensity: 'airy',
    defaultPattern: 'contours',
    defaultBackgroundEffect: 'shader-waves',
    defaultMotionPreset: 'editorial',
    light: {
      canvas: '#F6F4EE',
      surface: '#FFFFFF',
      surfaceAlt: '#ECE8DF',
      border: '#DFD9CC',
      divider: '#E6E0D5',
      text: '#1C1B17',
      muted: '#5C584E',
      accent: '#15803D',
      accentHover: '#166534',
      accentText: '#FFFFFF',
      accentTint: '#E4F3E8',
    },
    dark: {
      canvas: '#12110E',
      surface: '#1B1914',
      surfaceAlt: '#24211B',
      border: '#343027',
      divider: '#2A261E',
      text: '#F5F2EB',
      muted: '#B2ABA0',
      accent: '#4ADE80',
      accentHover: '#86EFAC',
      accentText: '#062612',
      accentTint: '#11291A',
    },
  },
  'silicon-linear': {
    id: 'silicon-linear',
    name: 'Silicon Linear',
    tagline: 'High-craft software architecture with specular slate surfaces & 3D starfield',
    category: 'SaaS & Tech',
    defaultMode: 'dark',
    defaultFontPairingId: 'tech-outfit',
    defaultRadius: 'balanced',
    defaultSurface: 'bordered',
    defaultDensity: 'standard',
    defaultPattern: 'dots',
    defaultBackgroundEffect: 'starfield-3d',
    defaultMotionPreset: 'cinematic',
    light: {
      canvas: '#F8FAFC',
      surface: '#FFFFFF',
      surfaceAlt: '#F1F5F9',
      border: '#DCE3EE',
      divider: '#E2E8F0',
      text: '#0F172A',
      muted: '#475569',
      accent: '#2563EB',
      accentHover: '#1D4ED8',
      accentText: '#FFFFFF',
      accentTint: '#EBF2FE',
    },
    dark: {
      canvas: '#070B14',
      surface: '#0E1422',
      surfaceAlt: '#151D30',
      border: '#1F2A44',
      divider: '#182136',
      text: '#F1F5F9',
      muted: '#94A3B8',
      accent: '#60A5FA',
      accentHover: '#93C5FD',
      accentText: '#061224',
      accentTint: '#13223D',
    },
  },
  'kyoto-paper': {
    id: 'kyoto-paper',
    name: 'Kyoto Paper',
    tagline: 'Serene washi minimalism, tall serif poise, and botanical stillness',
    category: 'Gallery & Wellness',
    defaultMode: 'light',
    defaultFontPairingId: 'gallery-cormorant',
    defaultRadius: 'balanced',
    defaultSurface: 'minimal',
    defaultDensity: 'airy',
    defaultPattern: 'none',
    defaultBackgroundEffect: 'orbit-rings',
    defaultMotionPreset: 'editorial',
    light: {
      canvas: '#FBF9F4',
      surface: '#F4F0E6',
      surfaceAlt: '#EAE4D6',
      border: '#DBD4C4',
      divider: '#E3DDD0',
      text: '#1E1D1A',
      muted: '#615D54',
      accent: '#3F6212',
      accentHover: '#365314',
      accentText: '#FFFFFF',
      accentTint: '#ECF3E1',
    },
    dark: {
      canvas: '#131310',
      surface: '#1B1B17',
      surfaceAlt: '#23231D',
      border: '#323229',
      divider: '#282820',
      text: '#F3F0E8',
      muted: '#ABA79B',
      accent: '#A3E635',
      accentHover: '#BEF264',
      accentText: '#141F04',
      accentTint: '#1F2B0D',
    },
  },
  'kinetic-studio': {
    id: 'kinetic-studio',
    name: 'Kinetic Studio',
    tagline: 'Condensed display impact and energetic agency contrast',
    category: 'Agency & Culture',
    defaultMode: 'dark',
    defaultFontPairingId: 'kinetic-oswald',
    defaultRadius: 'balanced',
    defaultSurface: 'bordered',
    defaultDensity: 'compact',
    defaultPattern: 'diagonal',
    defaultBackgroundEffect: 'shader-waves',
    defaultMotionPreset: 'kinetic',
    light: {
      canvas: '#F7F7F8',
      surface: '#FFFFFF',
      surfaceAlt: '#ECECEF',
      border: '#D4D4DA',
      divider: '#E2E2E8',
      text: '#111115',
      muted: '#52525E',
      accent: '#EA580C',
      accentHover: '#C2410C',
      accentText: '#FFFFFF',
      accentTint: '#FFEDD5',
    },
    dark: {
      canvas: '#0D0D10',
      surface: '#15151A',
      surfaceAlt: '#1E1E25',
      border: '#2C2C36',
      divider: '#22222A',
      text: '#F8F8FA',
      muted: '#A3A3B2',
      accent: '#FB923C',
      accentHover: '#FDBA74',
      accentText: '#230D02',
      accentTint: '#2E180B',
    },
  },
  'nordic-clean': {
    id: 'nordic-clean',
    name: 'Nordic Clean',
    tagline: 'Architectural clarity, cool mist neutrals, and fjord teal focus',
    category: 'Architecture & Medical',
    defaultMode: 'light',
    defaultFontPairingId: 'nordic-manrope',
    defaultRadius: 'soft',
    defaultSurface: 'bordered',
    defaultDensity: 'standard',
    defaultPattern: 'none',
    defaultBackgroundEffect: 'aurora-mesh',
    defaultMotionPreset: 'editorial',
    light: {
      canvas: '#F5F7F9',
      surface: '#FFFFFF',
      surfaceAlt: '#EBF0F4',
      border: '#D5DEE6',
      divider: '#E2E8EE',
      text: '#0F1C26',
      muted: '#4D606E',
      accent: '#0F766E',
      accentHover: '#115E59',
      accentText: '#FFFFFF',
      accentTint: '#E2F4F2',
    },
    dark: {
      canvas: '#0A1219',
      surface: '#101C26',
      surfaceAlt: '#162532',
      border: '#223647',
      divider: '#1B2B3A',
      text: '#EFF5F9',
      muted: '#9AB0C0',
      accent: '#2DD4BF',
      accentHover: '#5EEAD4',
      accentText: '#04221E',
      accentTint: '#0D2B29',
    },
  },
  'crimson-monograph': {
    id: 'crimson-monograph',
    name: 'Crimson Monograph',
    tagline: 'Refined cultural monograph with deep garnet and archival contrast',
    category: 'Publishing & Culinary',
    defaultMode: 'light',
    defaultFontPairingId: 'monograph-bodoni',
    defaultRadius: 'sharp',
    defaultSurface: 'bordered',
    defaultDensity: 'airy',
    defaultPattern: 'none',
    defaultBackgroundEffect: 'none',
    defaultMotionPreset: 'editorial',
    light: {
      canvas: '#FCFBF9',
      surface: '#FFFFFF',
      surfaceAlt: '#F5F1F2',
      border: '#E5DCE0',
      divider: '#EDE6E9',
      text: '#1A1115',
      muted: '#614F56',
      accent: '#9F1239',
      accentHover: '#881337',
      accentText: '#FFFFFF',
      accentTint: '#FCEBEF',
    },
    dark: {
      canvas: '#120C0F',
      surface: '#1A1116',
      surfaceAlt: '#24181F',
      border: '#38242E',
      divider: '#2B1B23',
      text: '#FAF6F7',
      muted: '#B8A6AE',
      accent: '#FB7185',
      accentHover: '#FDA4AF',
      accentText: '#2A0712',
      accentTint: '#2E131D',
    },
  },
};

export const AESTHETIC_LIST: AestheticPreset[] = Object.values(AESTHETIC_PRESETS);

export const ACCENT_SWATCHES: Array<{ label: string; value: string }> = [
  { label: 'Theme Default', value: '' },
  { label: 'Cobalt', value: '#2563EB' },
  { label: 'Emerald', value: '#047857' },
  { label: 'Vermilion', value: '#DC2626' },
  { label: 'Amber Gold', value: '#B45309' },
  { label: 'Garnet', value: '#9F1239' },
  { label: 'Fjord Teal', value: '#0F766E' },
  { label: 'Indigo', value: '#4338CA' },
];

export const RADIUS_VALUES: Record<RadiusScale, { card: string; button: string; pill: string }> = {
  sharp: { card: '2px', button: '2px', pill: '2px' },
  balanced: { card: '10px', button: '8px', pill: '8px' },
  soft: { card: '20px', button: '12px', pill: '14px' },
  pill: { card: '26px', button: '9999px', pill: '9999px' },
};

export const DENSITY_VALUES: Record<SpacingDensity, { sectionY: string; gap: string; pad: string }> = {
  compact: { sectionY: '48px', gap: '16px', pad: '20px' },
  standard: { sectionY: '72px', gap: '24px', pad: '28px' },
  airy: { sectionY: '96px', gap: '32px', pad: '34px' },
};

export const BACKDROP_OPTIONS: Array<{ id: BackdropPattern; label: string }> = [
  { id: 'none', label: 'Clean Canvas' },
  { id: 'grid', label: 'Architectural Grid' },
  { id: 'dots', label: 'Dot Matrix' },
  { id: 'contours', label: 'Topographic Lines' },
  { id: 'diagonal', label: 'Diagonal Weave' },
];

export const BACKGROUND_EFFECT_OPTIONS: Array<{
  id: BackgroundEffectType;
  label: string;
  description: string;
}> = [
  { id: 'none', label: 'Static Surface', description: 'Clean solid canvas with optional static pattern.' },
  { id: 'aurora-mesh', label: 'Aurora Mesh', description: 'Organic drifting multi-point radial glow fields.' },
  { id: 'starfield-3d', label: '3D Constellation Field', description: 'Interactive 3D depth particles with pointer parallax.' },
  { id: 'shader-waves', label: 'Silk Ribbon Waves', description: 'Flowing multi-harmonic procedural wave canvas.' },
  { id: 'grid-spotlight', label: 'Cursor Grid Spotlight', description: 'Architectural grid illuminated dynamically by cursor.' },
  { id: 'orbit-rings', label: 'Orbital Geometry', description: 'Slow rotating geometric depth rings and light arcs.' },
  { id: 'custom-fx', label: 'Custom Coded Effect', description: 'Write your own CSS/Canvas/JS background shader.' },
];

export const MOTION_PRESET_OPTIONS: Array<{
  id: MotionPreset;
  label: string;
  description: string;
}> = [
  { id: 'none', label: 'Static (0ms)', description: 'Zero scroll animations for instant flat rendering.' },
  { id: 'editorial', label: 'Crisp Editorial', description: 'Gentle 14px rise & opacity settle on scroll.' },
  { id: 'kinetic', label: 'Kinetic Spring', description: 'Snappy spring curves and interactive hover lift.' },
  { id: 'cinematic', label: 'Cinematic Reveal', description: 'Staggered section choreography with depth scale.' },
];

export const CUSTOM_FX_SNIPPETS: Array<{ name: string; css: string; js: string }> = [
  {
    name: 'Conic Pulse Halo',
    css: `#sf-bg-fx-custom {
  background: conic-gradient(from 0deg at 50% 30%, transparent 0deg, var(--accent-tint) 110deg, transparent 220deg);
  opacity: calc(var(--fx-intensity) * 0.9);
  animation: sfSpinHalo calc(22s / var(--fx-speed)) linear infinite;
}
@keyframes sfSpinHalo {
  to { transform: rotate(360deg) scale(1.2); }
}`,
    js: '',
  },
  {
    name: 'Interactive Particle Drift',
    css: `#sf-bg-fx-canvas { opacity: var(--fx-intensity); }`,
    js: `(function(canvas, ctx, opts) {
  var pts = Array.from({length: 42}, function() {
    return { x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.6, r: 1 + Math.random() * 2.5 };
  });
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = opts.accent;
    pts.forEach(function(p) {
      p.x += p.vx * opts.speed;
      p.y += p.vy * opts.speed;
      if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
})`,
  },
  {
    name: 'Scanline Horizon Glow',
    css: `#sf-bg-fx-custom {
  background-image:
    radial-gradient(ellipse 80% 50% at 50% 0%, var(--accent-tint), transparent 70%),
    repeating-linear-gradient(to bottom, transparent, transparent 3px, rgba(128,128,128,0.04) 3px, rgba(128,128,128,0.04) 4px);
  opacity: var(--fx-intensity);
}`,
    js: '',
  },
];

export const DEFAULT_GRADIENT: GradientConfig = {
  enabled: false,
  type: 'linear',
  angle: 135,
  stops: ['#2563EB', '#06B6D4'],
  applyToButtons: true,
  applyToHeadings: false,
  applyToHero: true,
  applyToCards: false,
  applyToBackdrop: true,
};

export interface GradientPreset {
  id: string;
  name: string;
  type: GradientType;
  angle: number;
  stops: string[];
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  { id: 'oceanic-cobalt', name: 'Oceanic Cobalt', type: 'linear', angle: 135, stops: ['#2563EB', '#06B6D4'] },
  { id: 'solar-amber', name: 'Solar Amber', type: 'linear', angle: 135, stops: ['#D97706', '#E11D48'] },
  { id: 'emerald-fjord', name: 'Emerald Fjord', type: 'linear', angle: 120, stops: ['#059669', '#0D9488', '#2563EB'] },
  { id: 'obsidian-gold', name: 'Obsidian Gold', type: 'linear', angle: 135, stops: ['#D4A853', '#F59E0B', '#9A6B16'] },
  { id: 'vermilion-flare', name: 'Vermilion Flare', type: 'linear', angle: 135, stops: ['#DC2626', '#EA580C'] },
  { id: 'ultraviolet-dusk', name: 'Ultraviolet Dusk', type: 'linear', angle: 135, stops: ['#6366F1', '#EC4899'] },
  { id: 'nordic-aurora', name: 'Nordic Aurora', type: 'linear', angle: 125, stops: ['#14B8A6', '#38BDF8', '#818CF8'] },
  { id: 'garnet-velvet', name: 'Garnet Velvet', type: 'linear', angle: 140, stops: ['#9F1239', '#BE185D', '#F43F5E'] },
  { id: 'radial-prism', name: 'Radial Prism', type: 'radial', angle: 135, stops: ['#2563EB', '#0EA5E9', '#10B981'] },
  { id: 'conic-spectrum', name: 'Conic Horizon', type: 'conic', angle: 45, stops: ['#F59E0B', '#EF4444', '#6366F1'] },
];

