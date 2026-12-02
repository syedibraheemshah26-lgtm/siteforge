import { Moon, Palette, Sparkles, Sun, Zap } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  AESTHETIC_LIST,
  AESTHETIC_PRESETS,
  BACKDROP_OPTIONS,
  BACKGROUND_EFFECT_OPTIONS,
  CUSTOM_FX_SNIPPETS,
  DEFAULT_GRADIENT,
  FONT_PAIRINGS,
  GRADIENT_PRESETS,
  MOTION_PRESET_OPTIONS,
} from '../data/aesthetics.ts';
import type {
  AestheticId,
  BackdropPattern,
  BackgroundEffectType,
  ColorMode,
  DesignTokens,
  GradientConfig,
  GradientType,
  MotionPreset,
  RadiusScale,
  SpacingDensity,
  SurfaceStyle,
} from '../types/builder.ts';

interface ThemesAndDesignPanelProps {
  tokens: DesignTokens;
  onUpdateTokens: (next: Partial<DesignTokens>) => void;
  onApplyAesthetic: (aestheticId: AestheticId) => void;
}

function buildGradientPreviewCss(g: GradientConfig): string {
  const stops = g.stops.length >= 2 ? g.stops : ['#2563EB', '#06B6D4'];
  if (g.type === 'radial') return `radial-gradient(circle at 30% 30%, ${stops.join(', ')})`;
  if (g.type === 'conic') return `conic-gradient(from ${g.angle}deg at 50% 50%, ${stops.join(', ')}, ${stops[0]})`;
  return `linear-gradient(${g.angle}deg, ${stops.join(', ')})`;
}

export function ThemesAndDesignPanel({
  tokens,
  onUpdateTokens,
  onApplyAesthetic,
}: ThemesAndDesignPanelProps) {
  const activePreset = AESTHETIC_PRESETS[tokens.aestheticId] || AESTHETIC_PRESETS['obsidian-editorial'];
  const rawIntensity = tokens.effectIntensity ?? 65;
  const intensityPct =
    rawIntensity > 0 && rawIntensity <= 1
      ? Math.round(rawIntensity * 100)
      : Math.round(Math.min(100, Math.max(0, rawIntensity)));
  const speedVal = Number((tokens.effectSpeed ?? 1).toFixed(2));
  const gradient: GradientConfig = {
    ...DEFAULT_GRADIENT,
    ...(tokens.gradient || {}),
  };

  function updateGradient(patch: Partial<GradientConfig>) {
    onUpdateTokens({
      gradient: {
        ...gradient,
        ...patch,
      },
    });
  }

  function updateStop(index: number, color: string) {
    const nextStops = [...gradient.stops];
    nextStops[index] = color;
    updateGradient({ stops: nextStops, enabled: true });
  }

  function toggleThirdStop() {
    if (gradient.stops.length >= 3) {
      updateGradient({ stops: gradient.stops.slice(0, 2), enabled: true });
    } else {
      updateGradient({ stops: [...gradient.stops, '#8B5CF6'], enabled: true });
    }
  }

  return (
    <div className="space-y-6">
      {/* Light / Dark Mode Switch */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Colour Mode
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Active: {activePreset.name} ({tokens.mode})
          </p>
        </div>
        <div
          role="group"
          aria-label="Colour mode"
          className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
        >
          {(['light', 'dark'] as ColorMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onUpdateTokens({ mode: m })}
              aria-pressed={tokens.mode === m}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                tokens.mode === m
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {m === 'light' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{m === 'light' ? 'Light' : 'Dark'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Gradients & Visual Colour Depth */}
      <div className="space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Gradients &amp; Colour Depth
            </h2>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={gradient.enabled}
            onClick={() => updateGradient({ enabled: !gradient.enabled })}
            className={`min-h-[30px] cursor-pointer rounded-md px-2.5 text-xs font-semibold transition-colors ${
              gradient.enabled
                ? 'bg-blue-600 text-white'
                : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {gradient.enabled ? 'Gradient On' : 'Solid Only'}
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Apply multi-stop linear, radial, or conic gradients to CTAs, display headings, hero glows, cards, and animated backdrops.
        </p>

        {/* Live Swatch Bar */}
        <div
          className="h-8 w-full rounded-lg border border-black/10 dark:border-white/15"
          style={{
            background: gradient.enabled
              ? buildGradientPreviewCss(gradient)
              : activePreset[tokens.mode].accent,
          }}
          aria-hidden="true"
        />

        {/* Curated Gradient Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          {GRADIENT_PRESETS.map((gp) => {
            const isMatch =
              gradient.enabled &&
              gradient.type === gp.type &&
              gradient.stops.join(',') === gp.stops.join(',');
            return (
              <button
                key={gp.id}
                type="button"
                onClick={() =>
                  updateGradient({
                    enabled: true,
                    type: gp.type,
                    angle: gp.angle,
                    stops: [...gp.stops],
                  })
                }
                aria-pressed={isMatch}
                className={`flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                  isMatch
                    ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-sm border border-black/15"
                  style={{
                    background:
                      gp.type === 'radial'
                        ? `radial-gradient(circle, ${gp.stops.join(', ')})`
                        : gp.type === 'conic'
                          ? `conic-gradient(${gp.stops.join(', ')})`
                          : `linear-gradient(${gp.angle}deg, ${gp.stops.join(', ')})`,
                  }}
                  aria-hidden="true"
                />
                <span className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  {gp.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Custom Gradient Controls */}
        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-slate-950">
            {(['linear', 'radial', 'conic'] as GradientType[]).map((gt) => (
              <button
                key={gt}
                type="button"
                onClick={() => updateGradient({ type: gt, enabled: true })}
                className={`min-h-[30px] cursor-pointer rounded-md text-[11px] font-semibold capitalize transition-colors ${
                  gradient.type === gt
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {gt}
              </button>
            ))}
          </div>

          {gradient.type !== 'radial' && (
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <label htmlFor="grad-angle-slider">Gradient Angle</label>
                <span className="font-mono tabular-nums">{gradient.angle}°</span>
              </div>
              <input
                id="grad-angle-slider"
                type="range"
                min={0}
                max={360}
                step={5}
                value={gradient.angle}
                onChange={(e) =>
                  updateGradient({ angle: Number(e.target.value), enabled: true })
                }
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>
          )}

          {/* Color Stop Pickers */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                Colour Stops
              </span>
              <button
                type="button"
                onClick={toggleThirdStop}
                className="cursor-pointer text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {gradient.stops.length >= 3 ? 'Remove 3rd Stop' : '+ Add 3rd Stop'}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {gradient.stops.slice(0, 3).map((stopHex, idx) => (
                <label
                  key={idx}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-mono text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <input
                    type="color"
                    aria-label={`Gradient colour stop ${idx + 1}`}
                    value={stopHex}
                    onChange={(e) => updateStop(idx, e.target.value)}
                    className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span>{stopHex}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Target Surface Checkboxes */}
          <div className="space-y-1.5 pt-1">
            <span className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              Apply Gradient To
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
              {(
                [
                  { key: 'applyToButtons', label: 'Buttons & Tabs' },
                  { key: 'applyToHeadings', label: 'Hero Headlines' },
                  { key: 'applyToHero', label: 'Hero Glow & 3D' },
                  { key: 'applyToCards', label: 'Cards & Bento' },
                  { key: 'applyToBackdrop', label: 'FX & Shaders' },
                ] as const
              ).map(({ key, label }) => (
                <label key={key} className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={gradient[key]}
                    onChange={(e) =>
                      updateGradient({ [key]: e.target.checked, enabled: true })
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Background Effects Studio */}
      <div className="space-y-3 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Live Background Effects
          </h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Choose an interactive procedural backdrop or write your own CSS &amp; Canvas JS shader.
        </p>

        <div className="grid grid-cols-1 gap-1.5">
          {BACKGROUND_EFFECT_OPTIONS.map((fx) => {
            const active = tokens.backgroundEffect === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() =>
                  onUpdateTokens({ backgroundEffect: fx.id as BackgroundEffectType })
                }
                aria-pressed={active}
                className={`flex w-full cursor-pointer flex-col rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {fx.label}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                  {fx.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* Intensity & Speed Controls */}
        {tokens.backgroundEffect !== 'none' && (
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <label htmlFor="fx-intensity-slider">Intensity</label>
                <span className="font-mono tabular-nums">{intensityPct}%</span>
              </div>
              <input
                id="fx-intensity-slider"
                type="range"
                min={10}
                max={100}
                step={5}
                value={intensityPct}
                onChange={(e) =>
                  onUpdateTokens({ effectIntensity: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <label htmlFor="fx-speed-slider">Motion Speed</label>
                <span className="font-mono tabular-nums">{speedVal}x</span>
              </div>
              <input
                id="fx-speed-slider"
                type="range"
                min={0.2}
                max={2.5}
                step={0.1}
                value={speedVal}
                onChange={(e) =>
                  onUpdateTokens({ effectSpeed: Number(e.target.value) })
                }
                className="w-full cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        )}

        {/* Custom Background Effect Code Editor */}
        {tokens.backgroundEffect === 'custom-fx' && (
          <div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50/30 p-3 dark:border-blue-900/60 dark:bg-blue-950/20">
            <div>
              <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                Starter Shaders &amp; Canvas Snippets
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CUSTOM_FX_SNIPPETS.map((snip) => (
                  <button
                    key={snip.name}
                    type="button"
                    onClick={() =>
                      onUpdateTokens({
                        customEffectCss: snip.css,
                        customEffectJs: snip.js,
                      })
                    }
                    className="min-h-[30px] cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Load {snip.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-fx-css"
                className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                Custom Effect CSS (targets <code className="font-mono">#sf-bg-fx-custom</code> or{' '}
                <code className="font-mono">#sf-bg-fx-canvas</code>)
              </label>
              <textarea
                id="custom-fx-css"
                rows={5}
                value={tokens.customEffectCss}
                onChange={(e) => onUpdateTokens({ customEffectCss: e.target.value })}
                placeholder={`#sf-bg-fx-custom {\n  background: var(--grad);\n}`}
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-[11px] text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="custom-fx-js"
                className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300"
              >
                Custom Canvas JS function <code className="font-mono">(canvas, ctx, opts)</code>
              </label>
              <textarea
                id="custom-fx-js"
                rows={6}
                value={tokens.customEffectJs}
                onChange={(e) => onUpdateTokens({ customEffectJs: e.target.value })}
                placeholder={`(function(canvas, ctx, opts) {\n  /* opts: { accent, gradStops, intensity, speed } */\n})`}
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-[11px] text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>
        )}
      </div>

      {/* Motion & Scroll Choreography */}
      <div className="space-y-2.5 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <Zap className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Motion &amp; Scroll Choreography
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {MOTION_PRESET_OPTIONS.map((mp) => {
            const active = tokens.motionPreset === mp.id;
            return (
              <button
                key={mp.id}
                type="button"
                onClick={() => onUpdateTokens({ motionPreset: mp.id as MotionPreset })}
                aria-pressed={active}
                className={`flex min-h-[56px] cursor-pointer flex-col justify-center rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {mp.label}
                </span>
                <span className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-slate-600 dark:text-slate-400">
                  {mp.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Aesthetic Design Systems */}
      <div>
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
          Aesthetic Design Systems
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Switch complete visual architecture: typography, surface geometry, spacing, and palette.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2.5">
          {AESTHETIC_LIST.map((preset) => {
            const isSelected = preset.id === tokens.aestheticId;
            const pal = preset[tokens.mode];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyAesthetic(preset.id)}
                aria-pressed={isSelected}
                className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{preset.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{preset.defaultRadius}</span>
                  </div>
                  <p className="font-display mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {preset.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {preset.tagline}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1 pt-1" aria-hidden="true">
                  <span
                    className="h-5 w-5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: pal.canvas }}
                  />
                  <span
                    className="h-5 w-5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: pal.surface }}
                  />
                  <span
                    className="h-5 w-5 rounded-xs border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: pal.accent }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Design Token Overrides */}
      <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
          Design Token Overrides
        </h2>

        {/* Solid Accent Color Picker */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="accent-color-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Solid Accent Colour
            </label>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {tokens.accentOverride || 'Default'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_SWATCHES.map((sw) => {
              const active = tokens.accentOverride === sw.value;
              return (
                <button
                  key={sw.label}
                  type="button"
                  title={sw.label}
                  aria-label={sw.label}
                  onClick={() => onUpdateTokens({ accentOverride: sw.value })}
                  className={`h-7 w-7 cursor-pointer rounded-md border transition-transform hover:scale-105 ${
                    active
                      ? 'ring-2 ring-blue-600 ring-offset-2 dark:ring-blue-400 dark:ring-offset-slate-950'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                  style={{
                    backgroundColor: sw.value || activePreset[tokens.mode].accent,
                  }}
                />
              );
            })}
            <input
              id="accent-color-input"
              type="color"
              aria-label="Custom accent hex color"
              value={tokens.accentOverride || activePreset[tokens.mode].accent}
              onChange={(e) => onUpdateTokens({ accentOverride: e.target.value })}
              className="h-7 w-9 cursor-pointer rounded-md border border-slate-300 bg-transparent p-0.5 dark:border-slate-700"
            />
          </div>
        </div>

        {/* Typography Pairing */}
        <div>
          <label
            htmlFor="font-pairing-select"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Typography Pairing
          </label>
          <select
            id="font-pairing-select"
            value={tokens.fontPairingId}
            onChange={(e) => onUpdateTokens({ fontPairingId: e.target.value })}
            className="min-h-[40px] w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {Object.values(FONT_PAIRINGS).map((fp) => (
              <option key={fp.id} value={fp.id}>
                {fp.label}
              </option>
            ))}
          </select>
        </div>

        {/* Corner Radius */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Corner Geometry
          </span>
          <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(['sharp', 'balanced', 'soft', 'pill'] as RadiusScale[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onUpdateTokens({ radiusScale: r })}
                className={`min-h-[34px] cursor-pointer rounded-md px-2 text-xs font-semibold capitalize transition-colors ${
                  tokens.radiusScale === r
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Surface Style */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Card Surface Style
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(['bordered', 'elevated', 'minimal'] as SurfaceStyle[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onUpdateTokens({ surfaceStyle: s })}
                className={`min-h-[34px] cursor-pointer rounded-md px-2 text-xs font-semibold capitalize transition-colors ${
                  tokens.surfaceStyle === s
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Spacing Density */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Section Rhythm &amp; Density
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
            {(['compact', 'standard', 'airy'] as SpacingDensity[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onUpdateTokens({ density: d })}
                className={`min-h-[34px] cursor-pointer rounded-md px-2 text-xs font-semibold capitalize transition-colors ${
                  tokens.density === d
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Backdrop Pattern */}
        <div>
          <label
            htmlFor="backdrop-pattern-select"
            className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Canvas Backdrop Texture
          </label>
          <select
            id="backdrop-pattern-select"
            value={tokens.backdropPattern}
            onChange={(e) =>
              onUpdateTokens({ backdropPattern: e.target.value as BackdropPattern })
            }
            className="min-h-[40px] w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {BACKDROP_OPTIONS.map((bp) => (
              <option key={bp.id} value={bp.id}>
                {bp.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
