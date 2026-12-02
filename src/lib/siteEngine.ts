import {
  AESTHETIC_PRESETS,
  DENSITY_VALUES,
  FONT_PAIRINGS,
  RADIUS_VALUES,
} from '../data/aesthetics.ts';
import type {
  AestheticPalette,
  BackdropPattern,
  SitePage,
  SiteProject,
  SiteSection,
} from '../types/builder.ts';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'page';
}

export function slugifyName(raw: string): string {
  return sanitizeSlug(raw);
}

export function toTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.2;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(37, 99, 235, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolvePalette(project: SiteProject): AestheticPalette {
  const preset =
    AESTHETIC_PRESETS[project.tokens.aestheticId] || AESTHETIC_PRESETS['obsidian-editorial'];
  const base = preset[project.tokens.mode] || preset.light;
  const override = project.tokens.accentOverride?.trim();
  if (!override || !/^#[0-9a-fA-F]{6}$/.test(override)) {
    return base;
  }
  const lum = getRelativeLuminance(override);
  return {
    ...base,
    accent: override,
    accentHover: override,
    accentText: lum > 0.38 ? '#09090B' : '#FFFFFF',
    accentTint: hexToRgba(override, project.tokens.mode === 'dark' ? 0.18 : 0.11),
  };
}

function resolveHref(
  target: string | undefined,
  pages: SitePage[],
  fallbackTel: string
): { href: string; pageSlug?: string; external?: boolean } {
  const val = (target || '').trim();
  if (!val) return { href: '#top' };
  const lower = val.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return { href: '#top' };
  }
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return { href: val, external: true };
  }
  if (lower.startsWith('tel:')) {
    return { href: toTelHref(val.slice(4) || fallbackTel) };
  }
  if (lower.startsWith('mailto:')) return { href: val };
  if (lower.startsWith('#')) return { href: val };
  const normalized = sanitizeSlug(val.replace(/^\//, '').replace(/\.html$/, ''));
  const matched = pages.find((p) => sanitizeSlug(p.slug) === normalized);
  if (matched) return { href: `#page-${matched.slug}`, pageSlug: matched.slug };
  return { href: `#${normalized}` };
}

function renderLinkAttr(
  target: string | undefined,
  pages: SitePage[],
  fallbackTel: string
): string {
  const res = resolveHref(target, pages, fallbackTel);
  const attrs = [`href="${escapeHtml(res.href)}"`];
  if (res.pageSlug) attrs.push(`data-page-link="${escapeHtml(res.pageSlug)}"`);
  if (res.external) attrs.push('target="_blank" rel="noopener noreferrer"');
  return attrs.join(' ');
}

function getBackdropCss(pattern: BackdropPattern, borderColor: string, accentColor: string): string {
  const stroke = hexToRgba(borderColor.startsWith('#') ? borderColor : '#888888', 0.32);
  const accentStroke = hexToRgba(accentColor.startsWith('#') ? accentColor : '#888888', 0.16);
  switch (pattern) {
    case 'grid':
      return `background-image: linear-gradient(to right, ${stroke} 1px, transparent 1px), linear-gradient(to bottom, ${stroke} 1px, transparent 1px); background-size: 48px 48px;`;
    case 'dots':
      return `background-image: radial-gradient(${stroke} 1.25px, transparent 1.25px); background-size: 24px 24px;`;
    case 'diagonal':
      return `background-image: repeating-linear-gradient(-45deg, transparent, transparent 18px, ${accentStroke} 18px, ${accentStroke} 19px);`;
    case 'contours':
      return `background-image: radial-gradient(circle at 85% 15%, ${accentStroke} 0%, transparent 45%), radial-gradient(circle at 15% 85%, ${accentStroke} 0%, transparent 40%);`;
    default:
      return '';
  }
}

function renderSection(section: SiteSection, project: SiteProject): string {
  if (!section.visible) return '';

  const eyebrow = section.eyebrow
    ? `<p class="sf-eyebrow">${escapeHtml(section.eyebrow)}</p>`
    : '';
  const heading = section.heading
    ? `<h2 class="sf-h2">${escapeHtml(section.heading)}</h2>`
    : '';
  const subheading = section.subheading
    ? `<p class="sf-lead">${escapeHtml(section.subheading)}</p>`
    : '';

  const primaryBtn = section.primaryCtaLabel
    ? `<a class="sf-btn sf-btn-primary" ${renderLinkAttr(section.primaryCtaTarget, project.pages, project.contactPhone)}>${escapeHtml(section.primaryCtaLabel)}</a>`
    : '';
  const secondaryBtn = section.secondaryCtaLabel
    ? `<a class="sf-btn sf-btn-secondary" ${renderLinkAttr(section.secondaryCtaTarget, project.pages, project.contactPhone)}>${escapeHtml(section.secondaryCtaLabel)}</a>`
    : '';

  const revealAttr =
    project.tokens.motionPreset && project.tokens.motionPreset !== 'none'
      ? ' data-sf-reveal'
      : '';

  switch (section.type) {
    case 'hero-3d-showcase': {
      const specs = section.items
        .map(
          (item) => `
          <div class="sf-3d-spec">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.description)}</span>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section sf-hero"${revealAttr}>
        <div class="sf-container sf-hero-split-grid">
          <div class="sf-hero-copy">
            ${eyebrow}
            <h1 class="sf-h1">${escapeHtml(section.heading || project.siteName)}</h1>
            ${subheading}
            <div class="sf-actions">
              ${primaryBtn}
              ${secondaryBtn}
            </div>
            ${specs ? `<div class="sf-3d-specs">${specs}</div>` : ''}
          </div>
          <div class="sf-3d-stage" data-sf-3d-stage>
            <canvas class="sf-3d-canvas" data-sf-3d-canvas aria-label="Interactive 3D spatial sculpture"></canvas>
            <div class="sf-3d-hud">
              <span>Drag to orbit 3D core</span>
              <button type="button" class="sf-3d-reset" data-sf-3d-reset>Reset View</button>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'hero-split': {
      const cards = section.items
        .map(
          (item, i) => `
          <div class="sf-hero-panel-item">
            <div class="sf-hero-panel-top">
              <span class="sf-mono-tag">0${i + 1}${item.meta ? ` · ${escapeHtml(item.meta)}` : ''}</span>
              ${item.subtitle ? `<span class="sf-muted-small">${escapeHtml(item.subtitle)}</span>` : ''}
            </div>
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section sf-hero"${revealAttr}>
        <div class="sf-container sf-hero-split-grid">
          <div class="sf-hero-copy">
            ${eyebrow}
            <h1 class="sf-h1">${escapeHtml(section.heading || project.siteName)}</h1>
            ${subheading}
            <div class="sf-actions">
              ${primaryBtn}
              ${secondaryBtn}
            </div>
          </div>
          ${
            section.items.length > 0
              ? `<div class="sf-hero-panel">${cards}</div>`
              : `<div class="sf-hero-panel sf-hero-panel-empty">
                  <p class="sf-mono-tag">${escapeHtml(project.city || 'Studio')}</p>
                  <p class="sf-card-title">${escapeHtml(project.siteName)}</p>
                  <p class="sf-card-desc">${escapeHtml(project.tagline)}</p>
                </div>`
          }
        </div>
      </section>`;
    }

    case 'hero-centered': {
      const proof = section.items.length
        ? `<div class="sf-hero-proof">${section.items
            .map(
              (item) => `
            <div class="sf-hero-proof-item">
              <strong class="sf-tabular">${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.description)}</span>
            </div>`
            )
            .join('')}</div>`
        : '';

      return `
      <section class="sf-section sf-hero sf-hero-centered"${revealAttr}>
        <div class="sf-container sf-centered-wrap">
          ${eyebrow}
          <h1 class="sf-h1 sf-h1-centered">${escapeHtml(section.heading || project.siteName)}</h1>
          ${subheading}
          <div class="sf-actions sf-actions-centered">
            ${primaryBtn}
            ${secondaryBtn}
          </div>
          ${proof}
        </div>
      </section>`;
    }

    case 'hero-bento': {
      const tiles = section.items
        .map(
          (item) => `
          <div class="sf-card">
            <div class="sf-card-head-row">
              ${item.subtitle ? `<span class="sf-mono-tag">${escapeHtml(item.subtitle)}</span>` : '<span></span>'}
              ${item.meta ? `<span class="sf-price-tag sf-tabular">${escapeHtml(item.meta)}</span>` : ''}
            </div>
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section sf-hero"${revealAttr}>
        <div class="sf-container">
          <div class="sf-hero-bento-top">
            <div>
              ${eyebrow}
              <h1 class="sf-h1">${escapeHtml(section.heading || project.siteName)}</h1>
            </div>
            <div class="sf-hero-bento-side">
              ${subheading}
              <div class="sf-actions">
                ${primaryBtn}
                ${secondaryBtn}
              </div>
            </div>
          </div>
          ${section.items.length ? `<div class="sf-grid-2 sf-mt-lg">${tiles}</div>` : ''}
        </div>
      </section>`;
    }

    case 'spotlight-bento': {
      const tiles = section.items
        .map(
          (item) => `
          <article class="sf-card sf-spotlight-card ${item.span === 'wide' ? 'sf-bento-wide' : ''}" data-sf-spotlight>
            ${item.meta ? `<p class="sf-mono-tag">${escapeHtml(item.meta)}</p>` : ''}
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
          </article>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-bento-grid">${tiles}</div>
        </div>
      </section>`;
    }

    case 'interactive-tabs': {
      const tabs = section.items
        .map(
          (item, idx) => `
          <button type="button" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" class="sf-tab-btn ${idx === 0 ? 'is-active' : ''}" data-sf-tab="${escapeHtml(section.id)}:${idx}">
            ${escapeHtml(item.title)}
          </button>`
        )
        .join('');

      const panels = section.items
        .map(
          (item, idx) => `
          <div role="tabpanel" class="sf-card sf-tab-panel ${idx === 0 ? 'is-active' : ''}" data-sf-panel="${escapeHtml(section.id)}:${idx}">
            <div class="sf-card-head-row">
              ${item.subtitle ? `<span class="sf-mono-tag">${escapeHtml(item.subtitle)}</span>` : '<span></span>'}
              ${item.meta ? `<span class="sf-muted-small sf-tabular">${escapeHtml(item.meta)}</span>` : ''}
            </div>
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
            ${
              item.features && item.features.length
                ? `<ul class="sf-tier-list">${item.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>`
                : ''
            }
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-tabs-wrap" data-sf-tabs-root="${escapeHtml(section.id)}">
            <div role="tablist" class="sf-tablist">${tabs}</div>
            <div class="sf-tabpanels">${panels}</div>
          </div>
        </div>
      </section>`;
    }

    case 'marquee-ribbon': {
      const trackItems = section.items
        .map(
          (item) => `
          <div class="sf-marquee-item">
            <strong class="sf-marquee-title">${escapeHtml(item.title)}</strong>
            ${item.description ? `<span class="sf-marquee-sub">${escapeHtml(item.description)}</span>` : ''}
          </div>`
        )
        .join('');

      return `
      <section class="sf-section sf-section-compact"${revealAttr}>
        <div class="sf-container">
          ${eyebrow}
          <div class="sf-marquee-viewport">
            <div class="sf-marquee-track">
              ${trackItems}
              ${trackItems}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'stats-counter': {
      const cols = section.items
        .map(
          (item) => `
          <div class="sf-metric-cell">
            <p class="sf-metric-val sf-tabular" data-sf-counter="${escapeHtml(item.title)}">${escapeHtml(item.title)}</p>
            ${item.subtitle ? `<p class="sf-metric-label">${escapeHtml(item.subtitle)}</p>` : ''}
            <p class="sf-metric-sub">${escapeHtml(item.description)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-metrics-grid">${cols}</div>
        </div>
      </section>`;
    }

    case 'timeline-roadmap': {
      const nodes = section.items
        .map(
          (item) => `
          <div class="sf-timeline-item">
            <div class="sf-timeline-dot" aria-hidden="true"></div>
            <div class="sf-card">
              ${item.meta ? `<p class="sf-mono-tag">${escapeHtml(item.meta)}</p>` : ''}
              <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
              <p class="sf-card-desc">${escapeHtml(item.description)}</p>
            </div>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-timeline">${nodes}</div>
        </div>
      </section>`;
    }

    case 'bento-grid': {
      const tiles = section.items
        .map(
          (item) => `
          <article class="sf-card ${item.span === 'wide' ? 'sf-bento-wide' : ''}">
            ${item.meta ? `<p class="sf-mono-tag">${escapeHtml(item.meta)}</p>` : ''}
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
          </article>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-bento-grid">${tiles}</div>
        </div>
      </section>`;
    }

    case 'feature-cards': {
      const cards = section.items
        .map(
          (item, idx) => `
          <article class="sf-card">
            <p class="sf-mono-tag">${escapeHtml(item.meta || `0${idx + 1}`)}</p>
            <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
            <p class="sf-card-desc">${escapeHtml(item.description)}</p>
          </article>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-grid-3">${cards}</div>
        </div>
      </section>`;
    }

    case 'numbered-list': {
      const rows = section.items
        .map(
          (item) => `
          <div class="sf-list-row">
            <div class="sf-list-title-col">
              ${item.meta ? `<span class="sf-mono-tag">${escapeHtml(item.meta)}</span>` : ''}
              <h3 class="sf-list-title">${escapeHtml(item.title)}</h3>
            </div>
            <p class="sf-list-desc">${escapeHtml(item.description)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-list-stack">${rows}</div>
        </div>
      </section>`;
    }

    case 'showcase-gallery': {
      const cards = section.items
        .map(
          (item) => `
          <article class="sf-card sf-showcase-card">
            <div>
              <div class="sf-card-head-row">
                ${item.subtitle ? `<span class="sf-muted-small">${escapeHtml(item.subtitle)}</span>` : '<span></span>'}
                ${item.meta ? `<span class="sf-mono-tag sf-tabular">${escapeHtml(item.meta)}</span>` : ''}
              </div>
              <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
              <p class="sf-card-desc">${escapeHtml(item.description)}</p>
            </div>
            ${
              item.linkLabel
                ? `<div class="sf-card-footer">
                    <a class="sf-text-link" ${renderLinkAttr(item.linkTarget, project.pages, project.contactPhone)}>${escapeHtml(item.linkLabel)} →</a>
                  </div>`
                : ''
            }
          </article>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-grid-3">${cards}</div>
        </div>
      </section>`;
    }

    case 'metrics-strip': {
      const cols = section.items
        .map(
          (item) => `
          <div class="sf-metric-cell">
            <p class="sf-metric-val sf-tabular">${escapeHtml(item.title)}</p>
            ${item.subtitle ? `<p class="sf-metric-label">${escapeHtml(item.subtitle)}</p>` : ''}
            <p class="sf-metric-sub">${escapeHtml(item.description)}</p>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-metrics-grid">${cols}</div>
        </div>
      </section>`;
    }

    case 'testimonials': {
      const quotes = section.items
        .map(
          (item) => `
          <blockquote class="sf-card sf-quote-card">
            <p class="sf-quote-text">“${escapeHtml(item.description)}”</p>
            <footer class="sf-quote-meta">
              <strong>${escapeHtml(item.title)}</strong>
              ${item.subtitle ? `<span>${escapeHtml(item.subtitle)}</span>` : ''}
            </footer>
          </blockquote>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-grid-2">${quotes}</div>
        </div>
      </section>`;
    }

    case 'logo-strip': {
      const items = section.items
        .map(
          (item) => `
          <div class="sf-logo-item">
            <span class="sf-logo-name">${escapeHtml(item.title)}</span>
            ${item.description ? `<span class="sf-logo-sector">${escapeHtml(item.description)}</span>` : ''}
          </div>`
        )
        .join('');

      return `
      <section class="sf-section sf-section-compact"${revealAttr}>
        <div class="sf-container">
          ${eyebrow}
          <div class="sf-logo-row">${items}</div>
        </div>
      </section>`;
    }

    case 'pricing-tiers': {
      const tiers = section.items
        .map((item) => {
          const feats = (item.features || [])
            .map((f) => `<li>${escapeHtml(f)}</li>`)
            .join('');
          return `
          <article class="sf-card sf-tier-card ${item.highlighted ? 'sf-tier-featured' : ''}">
            <div>
              <div class="sf-card-head-row">
                <h3 class="sf-card-title">${escapeHtml(item.title)}</h3>
                ${item.highlighted ? '<span class="sf-mono-tag">Recommended</span>' : ''}
              </div>
              ${item.subtitle ? `<p class="sf-muted-small">${escapeHtml(item.subtitle)}</p>` : ''}
              ${item.meta ? `<p class="sf-tier-price sf-tabular">${escapeHtml(item.meta)}</p>` : ''}
              <p class="sf-card-desc">${escapeHtml(item.description)}</p>
              ${feats ? `<ul class="sf-tier-list">${feats}</ul>` : ''}
            </div>
            <div class="sf-card-footer">
              <a class="sf-btn ${item.highlighted ? 'sf-btn-primary' : 'sf-btn-secondary'} sf-btn-full" ${renderLinkAttr(item.linkTarget, project.pages, project.contactPhone)}>${escapeHtml(item.linkLabel || 'Get Started')}</a>
            </div>
          </article>`;
        })
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-grid-3">${tiers}</div>
        </div>
      </section>`;
    }

    case 'faq-accordion': {
      const items = section.items
        .map(
          (item) => `
          <details class="sf-faq-item">
            <summary class="sf-faq-q">${escapeHtml(item.title)}</summary>
            <p class="sf-faq-a">${escapeHtml(item.description)}</p>
          </details>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
          <div class="sf-faq-stack">${items}</div>
        </div>
      </section>`;
    }

    case 'cta-banner': {
      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-cta-box">
            <div>
              ${eyebrow}
              <h2 class="sf-h2">${escapeHtml(section.heading || 'Ready to move forward?')}</h2>
              ${subheading}
            </div>
            <div class="sf-actions">
              ${primaryBtn}
              ${secondaryBtn}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'contact-form': {
      const notes = section.items
        .map(
          (item) => `
          <div class="sf-contact-note">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${escapeHtml(item.description)}</span>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container sf-contact-grid">
          <div>
            <div class="sf-section-header">${eyebrow}${heading}${subheading}</div>
            <div class="sf-contact-details">
              ${
                project.contactPhone
                  ? `<p><strong>Phone:</strong> <a class="sf-text-link sf-tabular" href="${escapeHtml(toTelHref(project.contactPhone))}">${escapeHtml(project.contactPhone)}</a></p>`
                  : ''
              }
              ${
                project.contactEmail
                  ? `<p><strong>Email:</strong> <a class="sf-text-link" href="mailto:${escapeHtml(project.contactEmail)}">${escapeHtml(project.contactEmail)}</a></p>`
                  : ''
              }
              ${
                project.address || project.city
                  ? `<p><strong>Address:</strong> ${escapeHtml([project.address, project.city].filter(Boolean).join(', '))}</p>`
                  : ''
              }
            </div>
            ${notes ? `<div class="sf-contact-notes">${notes}</div>` : ''}
          </div>
          <form class="sf-card sf-form" data-sf-contact-form>
            <div class="sf-field">
              <label for="sf-name-${escapeHtml(section.id)}">Full Name</label>
              <input id="sf-name-${escapeHtml(section.id)}" name="name" type="text" required placeholder="Your name" />
            </div>
            <div class="sf-field">
              <label for="sf-email-${escapeHtml(section.id)}">Email or Phone</label>
              <input id="sf-email-${escapeHtml(section.id)}" name="contact" type="text" required placeholder="name@company.com or +92..." />
            </div>
            <div class="sf-field">
              <label for="sf-msg-${escapeHtml(section.id)}">Project or Inquiry Details</label>
              <textarea id="sf-msg-${escapeHtml(section.id)}" name="message" rows="4" required placeholder="Share your timeline, goals, or question..."></textarea>
            </div>
            <button type="submit" class="sf-btn sf-btn-primary">${escapeHtml(section.primaryCtaLabel || 'Send Inquiry')}</button>
            <p class="sf-form-status" role="status" aria-live="polite"></p>
          </form>
        </div>
      </section>`;
    }

    case 'hours-location': {
      const rows = section.items
        .map(
          (item) => `
          <div class="sf-hours-row">
            <dt>${escapeHtml(item.title)}</dt>
            <dd class="sf-tabular">${escapeHtml(item.description)}</dd>
          </div>`
        )
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container sf-grid-2">
          <div class="sf-card">
            ${eyebrow}
            <h2 class="sf-h2">${escapeHtml(section.heading || 'Opening Hours')}</h2>
            ${subheading}
            <dl class="sf-hours-list">${rows}</dl>
          </div>
          <div class="sf-card sf-location-card">
            <p class="sf-mono-tag">Location &amp; Direct Line</p>
            <h3 class="sf-card-title">${escapeHtml(project.siteName)}</h3>
            <address class="sf-address">${escapeHtml([project.address, project.city].filter(Boolean).join(', '))}</address>
            ${
              project.contactPhone
                ? `<div class="sf-card-footer">
                    <a class="sf-btn sf-btn-primary" href="${escapeHtml(toTelHref(project.contactPhone))}">Call ${escapeHtml(project.contactPhone)}</a>
                  </div>`
                : ''
            }
          </div>
        </div>
      </section>`;
    }

    case 'editorial-prose': {
      const paragraphs = (section.body || '')
        .split(/\n\n+/)
        .filter((p) => p.trim().length > 0)
        .map((p) => `<p class="sf-prose-p">${escapeHtml(p.trim())}</p>`)
        .join('');

      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          <div class="sf-prose-wrap">
            ${eyebrow}
            ${heading}
            ${paragraphs}
          </div>
        </div>
      </section>`;
    }

    case 'custom-code': {
      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          ${section.customCss ? `<style>${section.customCss}</style>` : ''}
          ${section.customHtml || ''}
        </div>
      </section>`;
    }

    case 'custom-component-ref': {
      const comp = (project.customComponents || []).find((c) => c.id === section.componentId);
      if (!comp) {
        return `
        <section class="sf-section">
          <div class="sf-container">
            <div class="sf-card">
              <p class="sf-mono-tag">Missing Component Reference</p>
              <p class="sf-card-desc">Component ID "${escapeHtml(section.componentId || '')}" was not found in Component Studio.</p>
            </div>
          </div>
        </section>`;
      }
      return `
      <section class="sf-section"${revealAttr}>
        <div class="sf-container">
          ${comp.css ? `<style>${comp.css}</style>` : ''}
          ${comp.html}
          ${comp.js ? `<script>(function(){${comp.js}})();</script>` : ''}
        </div>
      </section>`;
    }
  }
}

function renderBackgroundLayer(project: SiteProject): string {
  const fx = project.tokens.backgroundEffect || 'none';
  if (fx === 'none') return '';
  if (fx === 'aurora-mesh') {
    return `<div id="sf-bg-fx" class="sf-bg-fx sf-fx-aurora" aria-hidden="true">
      <span class="sf-aurora-blob sf-blob-1"></span>
      <span class="sf-aurora-blob sf-blob-2"></span>
      <span class="sf-aurora-blob sf-blob-3"></span>
    </div>`;
  }
  if (fx === 'grid-spotlight') {
    return `<div id="sf-bg-fx" class="sf-bg-fx sf-fx-grid-spot" aria-hidden="true"></div>`;
  }
  if (fx === 'orbit-rings') {
    return `<div id="sf-bg-fx" class="sf-bg-fx sf-fx-orbits" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" fill="none" class="sf-orbit-svg">
        <circle cx="500" cy="420" r="240" stroke="currentColor" stroke-width="1" stroke-dasharray="6 10" />
        <circle cx="500" cy="420" r="380" stroke="currentColor" stroke-width="1" opacity="0.55" />
        <circle cx="500" cy="420" r="520" stroke="currentColor" stroke-width="1" stroke-dasharray="2 14" opacity="0.4" />
      </svg>
    </div>`;
  }
  if (fx === 'starfield-3d' || fx === 'shader-waves' || fx === 'custom-fx') {
    return `<div id="sf-bg-fx-custom" class="sf-bg-fx" aria-hidden="true"><canvas id="sf-bg-fx-canvas"></canvas></div>`;
  }
  return '';
}

function normalizeFxIntensity(val: number | undefined): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0.65;
  if (val > 0 && val <= 1) return val;
  return Math.min(100, Math.max(0, val)) / 100;
}

function resolveGradient(project: SiteProject, palette: AestheticPalette) {
  const g = project.tokens.gradient;
  const fallbackStops = [palette.accent, palette.accentHover];
  if (!g || !g.enabled) {
    return {
      enabled: false,
      expr: `linear-gradient(135deg, ${palette.accent}, ${palette.accentHover})`,
      stops: fallbackStops,
      gradText: palette.accentText,
      css: '',
    };
  }
  const cleanStops = (Array.isArray(g.stops) ? g.stops : [])
    .filter((s) => typeof s === 'string' && /^#[0-9a-fA-F]{6}$/.test(s.trim()))
    .slice(0, 3);
  const stops = cleanStops.length >= 2 ? cleanStops : fallbackStops;
  const angle = typeof g.angle === 'number' ? Math.max(0, Math.min(360, g.angle)) : 135;
  const expr =
    g.type === 'radial'
      ? `radial-gradient(circle at 25% 25%, ${stops.join(', ')})`
      : g.type === 'conic'
        ? `conic-gradient(from ${angle}deg at 50% 50%, ${stops.join(', ')}, ${stops[0]})`
        : `linear-gradient(${angle}deg, ${stops.join(', ')})`;
  const avgLum =
    stops.reduce((sum, hex) => sum + getRelativeLuminance(hex), 0) / stops.length;
  const gradText = avgLum > 0.42 ? '#09090B' : '#FFFFFF';
  const alphaBoost = project.tokens.mode === 'dark' ? 0.2 : 0.13;

  const rules: string[] = [];
  if (g.applyToButtons) {
    rules.push(`
      .sf-btn-primary {
        background-image: var(--grad);
        background-color: var(--grad-1);
        color: var(--grad-text);
        border-color: transparent;
      }
      .sf-btn-primary:hover { filter: brightness(1.06); }
      .sf-tab-btn.is-active {
        background-image: var(--grad);
        background-color: var(--grad-1);
        color: var(--grad-text);
        border-color: transparent;
      }
    `);
  }
  if (g.applyToHeadings) {
    rules.push(`
      .sf-h1, .sf-eyebrow, .sf-metric-val {
        background-image: var(--grad);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    `);
  }
  if (g.applyToHero) {
    rules.push(`
      .sf-hero {
        background-image: radial-gradient(ellipse 85% 65% at 50% 0%, ${hexToRgba(stops[0], alphaBoost)}, ${hexToRgba(stops[1], alphaBoost * 0.6)} 52%, transparent 80%);
      }
      .sf-3d-stage {
        background: radial-gradient(circle at 50% 45%, ${hexToRgba(stops[0], alphaBoost * 1.25)}, ${hexToRgba(stops[1], alphaBoost * 0.7)} 48%, var(--surface) 78%);
      }
    `);
  }
  if (g.applyToCards) {
    rules.push(`
      .sf-card, .sf-hero-panel, .sf-cta-box, .sf-metrics-grid {
        background-image: linear-gradient(${angle}deg, ${hexToRgba(stops[0], alphaBoost * 0.55)}, transparent 58%, ${hexToRgba(stops[stops.length - 1], alphaBoost * 0.45)});
      }
      .sf-tier-featured {
        border-color: var(--grad-1);
        box-shadow: 0 0 0 1px ${hexToRgba(stops[0], 0.25)};
      }
    `);
  }
  if (g.applyToBackdrop) {
    rules.push(`
      .sf-blob-1 { background: radial-gradient(circle, var(--grad-1), transparent 68%); }
      .sf-blob-2 { background: radial-gradient(circle, var(--grad-2), transparent 68%); }
      .sf-blob-3 { background: radial-gradient(circle, var(--grad-3), transparent 68%); }
    `);
  }

  return {
    enabled: true,
    expr,
    stops,
    gradText,
    css: rules.join('\n'),
  };
}

export function buildStylesheet(project: SiteProject): string {
  const palette = resolvePalette(project);
  const grad = resolveGradient(project, palette);
  const fonts = FONT_PAIRINGS[project.tokens.fontPairingId] || FONT_PAIRINGS['editorial-serif'];
  const radii = RADIUS_VALUES[project.tokens.radiusScale] || RADIUS_VALUES.balanced;
  const density = DENSITY_VALUES[project.tokens.density] || DENSITY_VALUES.standard;
  const backdropCss = getBackdropCss(project.tokens.backdropPattern, palette.border, palette.accent);
  const shadowCss =
    project.tokens.surfaceStyle === 'elevated'
      ? project.tokens.mode === 'dark'
        ? '0 10px 30px -12px rgba(0,0,0,0.55)'
        : '0 10px 28px -12px rgba(15,23,42,0.09)'
      : 'none';
  const cardBorderCss =
    project.tokens.surfaceStyle === 'minimal' ? 'transparent' : palette.border;
  const fxIntensity = normalizeFxIntensity(project.tokens.effectIntensity);
  const fxSpeed = Math.min(3, Math.max(0.2, project.tokens.effectSpeed ?? 1));
  const motion = project.tokens.motionPreset || 'editorial';

  const motionCss =
    motion === 'none'
      ? ''
      : `
      [data-sf-reveal] {
        opacity: 0;
        transform: ${
          motion === 'cinematic'
            ? 'translateY(26px) scale(0.985)'
            : motion === 'kinetic'
              ? 'translateY(18px)'
              : 'translateY(14px)'
        };
        transition: opacity ${motion === 'kinetic' ? '420ms' : '620ms'} cubic-bezier(0.16, 1, 0.3, 1),
          transform ${motion === 'kinetic' ? '420ms' : '620ms'} cubic-bezier(0.16, 1, 0.3, 1);
      }
      [data-sf-reveal].is-revealed {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      ${
        motion === 'kinetic' || motion === 'cinematic'
          ? `.sf-card { transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 220ms ease; }
             .sf-card:hover { transform: translateY(-2px); }`
          : ''
      }
      @media (prefers-reduced-motion: reduce) {
        [data-sf-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; }
        .sf-marquee-track { animation: none !important; }
      }
    `;

  return `
      :root {
        --bg: ${palette.canvas};
        --surface: ${palette.surface};
        --surface-alt: ${palette.surfaceAlt};
        --border: ${cardBorderCss};
        --divider: ${palette.divider};
        --text: ${palette.text};
        --muted: ${palette.muted};
        --accent: ${palette.accent};
        --accent-hover: ${palette.accentHover};
        --accent-text: ${palette.accentText};
        --accent-tint: ${palette.accentTint};
        --grad: ${grad.expr};
        --grad-1: ${grad.stops[0]};
        --grad-2: ${grad.stops[1] || grad.stops[0]};
        --grad-3: ${grad.stops[2] || grad.stops[1] || grad.stops[0]};
        --grad-text: ${grad.gradText};
        --font-display: ${fonts.displayFont};
        --font-body: ${fonts.bodyFont};
        --font-mono: ${fonts.monoFont};
        --radius-card: ${radii.card};
        --radius-btn: ${radii.button};
        --radius-pill: ${radii.pill};
        --section-y: ${density.sectionY};
        --grid-gap: ${density.gap};
        --card-pad: ${density.pad};
        --card-shadow: ${shadowCss};
        --fx-intensity: ${fxIntensity};
        --fx-speed: ${fxSpeed};
      }

      *, *::before, *::after { box-sizing: border-box; }
      html { scroll-behavior: smooth; }
      body {
        margin: 0;
        position: relative;
        overflow-x: hidden;
        background-color: var(--bg);
        color: var(--text);
        font-family: var(--font-body);
        line-height: 1.6;
        -webkit-font-smoothing: antialiased;
        ${backdropCss}
      }

      /* Live Background Effects Layer */
      .sf-bg-fx {
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
      }
      #sf-bg-fx-canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
      .sf-fx-aurora .sf-aurora-blob {
        position: absolute;
        border-radius: 9999px;
        filter: blur(88px);
        opacity: calc(var(--fx-intensity) * 0.45);
        background: radial-gradient(circle, var(--accent), transparent 68%);
        animation: sfAuroraFloat calc(18s / var(--fx-speed)) ease-in-out infinite alternate;
      }
      .sf-blob-1 { width: 520px; height: 520px; top: -140px; left: -120px; }
      .sf-blob-2 { width: 460px; height: 460px; top: 30%; right: -120px; animation-delay: -6s; }
      .sf-blob-3 { width: 420px; height: 420px; bottom: -140px; left: 28%; animation-delay: -11s; }
      @keyframes sfAuroraFloat {
        0% { transform: translate3d(0, 0, 0) scale(1); }
        100% { transform: translate3d(48px, 36px, 0) scale(1.16); }
      }
      .sf-fx-grid-spot {
        --mx: 50vw;
        --my: 30vh;
        opacity: calc(var(--fx-intensity) * 0.75);
        background-image:
          radial-gradient(380px circle at var(--mx) var(--my), var(--accent-tint), transparent 72%),
          linear-gradient(to right, ${hexToRgba(palette.border, 0.38)} 1px, transparent 1px),
          linear-gradient(to bottom, ${hexToRgba(palette.border, 0.38)} 1px, transparent 1px);
        background-size: 100% 100%, 44px 44px, 44px 44px;
      }
      .sf-fx-orbits {
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent);
        opacity: calc(var(--fx-intensity) * 0.25);
      }
      .sf-orbit-svg {
        width: min(1100px, 120vw);
        height: min(1100px, 120vw);
        animation: sfSpinOrbit calc(48s / var(--fx-speed)) linear infinite;
      }
      @keyframes sfSpinOrbit { to { transform: rotate(360deg); } }

      .sf-header, main, .sf-footer { position: relative; z-index: 1; }

      .sf-container {
        width: 100%;
        max-width: 1140px;
        margin: 0 auto;
        padding: 0 24px;
      }

      /* 3-Zone Top Bar */
      .sf-header {
        position: sticky;
        top: 0;
        z-index: 40;
        background-color: ${hexToRgba(palette.canvas, 0.88)};
        backdrop-filter: blur(10px);
        border-bottom: 1px solid var(--divider);
      }
      .sf-header-inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 32px;
        min-height: 68px;
      }
      .sf-brand {
        font-family: var(--font-display);
        font-size: 1.1875rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: var(--text);
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .sf-nav { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 18px 22px; }
      .sf-nav a {
        color: var(--muted);
        text-decoration: none;
        font-size: 0.9375rem;
        font-weight: 500;
        white-space: nowrap;
        flex-shrink: 0;
        transition: color 160ms ease;
      }
      .sf-nav a:hover, .sf-nav a[aria-current="page"] {
        color: var(--text);
        text-decoration: underline;
        text-underline-offset: 6px;
      }
      .sf-header-cta { flex-shrink: 0; }
      .sf-mobile-toggle {
        display: none;
        background: transparent;
        border: 1px solid var(--divider);
        border-radius: var(--radius-btn);
        color: var(--text);
        padding: 8px 12px;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
      }
      .sf-mobile-drawer {
        display: none;
        flex-direction: column;
        gap: 10px;
        padding: 14px 24px 20px;
        border-top: 1px solid var(--divider);
        background: var(--bg);
      }
      .sf-mobile-drawer.is-open { display: flex; }
      .sf-mobile-drawer a { color: var(--text); text-decoration: none; font-weight: 500; padding: 6px 0; }

      /* Typography & Sections */
      .sf-section { padding: var(--section-y) 0; border-bottom: 1px solid var(--divider); }
      .sf-section-compact { padding: calc(var(--section-y) * 0.55) 0; }
      .sf-eyebrow { margin: 0 0 10px; font-size: 0.8125rem; font-weight: 600; color: var(--accent); letter-spacing: 0.01em; }
      .sf-h1 {
        margin: 0 0 18px;
        font-family: var(--font-display);
        font-size: clamp(2.25rem, 4.4vw, 3.65rem);
        font-weight: 700;
        line-height: 1.08;
        letter-spacing: -0.025em;
        max-width: 17ch;
        text-wrap: balance;
      }
      .sf-h1-centered { margin-left: auto; margin-right: auto; max-width: 19ch; }
      .sf-h2 {
        margin: 0 0 12px;
        font-family: var(--font-display);
        font-size: clamp(1.5rem, 2.8vw, 2.25rem);
        font-weight: 700;
        line-height: 1.18;
        letter-spacing: -0.02em;
        text-wrap: balance;
      }
      .sf-lead { margin: 0; font-size: 1.0625rem; color: var(--muted); max-width: 58ch; }
      .sf-section-header { margin-bottom: calc(var(--grid-gap) * 1.25); }

      /* Buttons */
      .sf-actions { margin-top: 28px; display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
      .sf-actions-centered { justify-content: center; }
      .sf-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        padding: 10px 22px;
        border-radius: var(--radius-btn);
        font-size: 0.9375rem;
        font-weight: 600;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        border: 1px solid transparent;
        transition: background-color 160ms ease, color 160ms ease, transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .sf-btn:active { transform: scale(0.98); }
      .sf-btn-primary { background-color: var(--accent); color: var(--accent-text); }
      .sf-btn-primary:hover { background-color: var(--accent-hover); }
      .sf-btn-secondary { background-color: var(--surface); color: var(--text); border-color: var(--divider); }
      .sf-btn-secondary:hover { background-color: var(--surface-alt); }
      .sf-btn-full { width: 100%; }

      /* 3D Spatial Hero Stage */
      .sf-3d-stage {
        position: relative;
        min-height: 360px;
        border-radius: var(--radius-card);
        border: 1px solid var(--border);
        background: radial-gradient(circle at 50% 45%, var(--accent-tint), var(--surface) 74%);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sf-3d-canvas {
        width: 100%;
        height: 100%;
        min-height: 360px;
        display: block;
        cursor: grab;
        touch-action: none;
      }
      .sf-3d-canvas:active { cursor: grabbing; }
      .sf-3d-hud {
        position: absolute;
        bottom: 12px;
        left: 12px;
        right: 12px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        border-radius: var(--radius-btn);
        background: ${hexToRgba(palette.surface, 0.88)};
        border: 1px solid var(--divider);
        font-size: 0.75rem;
        color: var(--muted);
      }
      .sf-3d-reset {
        background: transparent;
        border: 1px solid var(--divider);
        border-radius: var(--radius-btn);
        color: var(--text);
        font-size: 0.75rem;
        font-weight: 600;
        padding: 4px 10px;
        cursor: pointer;
      }
      .sf-3d-specs {
        margin-top: 28px;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        padding-top: 20px;
        border-top: 1px solid var(--divider);
      }
      .sf-3d-spec strong { display: block; font-size: 0.9375rem; }
      .sf-3d-spec span { font-size: 0.8125rem; color: var(--muted); }

      /* Hero Variants */
      .sf-hero-split-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
        gap: calc(var(--grid-gap) * 1.4);
        align-items: stretch;
      }
      .sf-hero-panel {
        background-color: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: var(--card-pad);
        box-shadow: var(--card-shadow);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 20px;
      }
      .sf-hero-panel-item + .sf-hero-panel-item { padding-top: 20px; border-top: 1px solid var(--divider); }
      .sf-hero-panel-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 6px; }
      .sf-centered-wrap { text-align: center; }
      .sf-centered-wrap .sf-lead { margin-left: auto; margin-right: auto; }
      .sf-hero-proof {
        margin-top: 40px;
        padding-top: 28px;
        border-top: 1px solid var(--divider);
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 20px;
        text-align: left;
      }
      .sf-hero-proof-item strong { display: block; font-family: var(--font-display); font-size: 1.125rem; }
      .sf-hero-proof-item span { font-size: 0.875rem; color: var(--muted); }
      .sf-hero-bento-top {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
        gap: var(--grid-gap);
        align-items: end;
      }
      .sf-mt-lg { margin-top: 36px; }

      /* Grids, Spotlight Bento, & Cards */
      .sf-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--grid-gap); }
      .sf-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--grid-gap); }
      .sf-bento-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--grid-gap); }
      .sf-bento-wide { grid-column: span 2; }
      .sf-card {
        background-color: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        padding: var(--card-pad);
        box-shadow: var(--card-shadow);
      }
      .sf-spotlight-card {
        position: relative;
        overflow: hidden;
        transform-style: preserve-3d;
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease;
      }
      .sf-spotlight-card::before {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        opacity: 0;
        background: radial-gradient(320px circle at var(--sx, 50%) var(--sy, 50%), var(--accent-tint), transparent 68%);
        transition: opacity 220ms ease;
      }
      .sf-spotlight-card:hover::before { opacity: 1; }
      .sf-spotlight-card:hover { border-color: var(--accent); }

      /* Interactive Tabs */
      .sf-tablist {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 18px;
      }
      .sf-tab-btn {
        min-height: 40px;
        padding: 8px 18px;
        border-radius: var(--radius-btn);
        border: 1px solid var(--divider);
        background: var(--surface);
        color: var(--muted);
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
      }
      .sf-tab-btn.is-active {
        background: var(--accent);
        color: var(--accent-text);
        border-color: var(--accent);
      }
      .sf-tab-panel { display: none; }
      .sf-tab-panel.is-active { display: block; animation: sfFadeUp 220ms cubic-bezier(0.16, 1, 0.3, 1); }
      @keyframes sfFadeUp {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }

      /* Marquee */
      .sf-marquee-viewport {
        overflow: hidden;
        mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
        -webkit-mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
      }
      .sf-marquee-track {
        display: flex;
        gap: 28px;
        width: max-content;
        animation: sfMarqueeScroll 28s linear infinite;
      }
      .sf-marquee-viewport:hover .sf-marquee-track { animation-play-state: paused; }
      @keyframes sfMarqueeScroll {
        0% { transform: translateX(0); }
        100% { transform: translateX(-50%); }
      }
      .sf-marquee-item {
        display: flex;
        align-items: baseline;
        gap: 10px;
        padding: 10px 18px;
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        background: var(--surface);
        white-space: nowrap;
      }
      .sf-marquee-title { font-family: var(--font-display); font-size: 0.9375rem; }
      .sf-marquee-sub { font-size: 0.75rem; color: var(--muted); }

      /* Timeline */
      .sf-timeline {
        position: relative;
        padding-left: 28px;
        display: grid;
        gap: 20px;
        max-width: 780px;
      }
      .sf-timeline::before {
        content: "";
        position: absolute;
        top: 8px;
        bottom: 8px;
        left: 7px;
        width: 1px;
        background: var(--divider);
      }
      .sf-timeline-item { position: relative; }
      .sf-timeline-dot {
        position: absolute;
        left: -28px;
        top: 22px;
        width: 15px;
        height: 15px;
        border-radius: 9999px;
        border: 2px solid var(--accent);
        background: var(--bg);
      }

      .sf-showcase-card, .sf-tier-card { display: flex; flex-direction: column; justify-content: space-between; gap: 20px; }
      .sf-tier-featured { border-color: var(--accent); background-color: var(--surface-alt); }
      .sf-card-head-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 10px; }
      .sf-mono-tag { margin: 0 0 8px; font-family: var(--font-mono); font-size: 0.75rem; font-weight: 500; color: var(--accent); }
      .sf-card-head-row .sf-mono-tag { margin: 0; }
      .sf-muted-small { font-size: 0.8125rem; color: var(--muted); }
      .sf-price-tag { font-family: var(--font-mono); font-size: 0.875rem; font-weight: 600; color: var(--text); }
      .sf-card-title { margin: 0 0 8px; font-family: var(--font-display); font-size: 1.1875rem; font-weight: 700; line-height: 1.25; }
      .sf-card-desc { margin: 0; font-size: 0.9375rem; color: var(--muted); }
      .sf-card-footer { padding-top: 12px; }
      .sf-text-link { color: var(--accent); font-weight: 600; font-size: 0.9375rem; text-decoration: none; }
      .sf-text-link:hover { text-decoration: underline; }
      .sf-tabular { font-variant-numeric: tabular-nums; }

      .sf-list-stack { border-top: 1px solid var(--divider); }
      .sf-list-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 20px; padding: 24px 0; border-bottom: 1px solid var(--divider); align-items: baseline; }
      .sf-list-title { margin: 4px 0 0; font-family: var(--font-display); font-size: 1.1875rem; font-weight: 700; }
      .sf-list-desc { margin: 0; color: var(--muted); }

      .sf-metrics-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--grid-gap); padding: var(--card-pad); background-color: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card); }
      .sf-metric-val { margin: 0 0 6px; font-family: var(--font-display); font-size: clamp(1.75rem, 3vw, 2.35rem); font-weight: 700; color: var(--accent); }
      .sf-metric-label { margin: 0 0 4px; font-weight: 600; font-size: 0.9375rem; }
      .sf-metric-sub { margin: 0; font-size: 0.8125rem; color: var(--muted); }
      .sf-logo-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; align-items: center; }
      .sf-logo-item { display: flex; flex-direction: column; gap: 2px; }
      .sf-logo-name { font-family: var(--font-display); font-weight: 700; font-size: 1.0625rem; }
      .sf-logo-sector { font-size: 0.75rem; color: var(--muted); }

      .sf-quote-card { margin: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 20px; }
      .sf-quote-text { margin: 0; font-size: 1.0625rem; line-height: 1.65; }
      .sf-quote-meta strong { display: block; font-size: 0.9375rem; }
      .sf-quote-meta span { font-size: 0.8125rem; color: var(--muted); }
      .sf-tier-price { margin: 14px 0 10px; font-family: var(--font-display); font-size: 2rem; font-weight: 700; }
      .sf-tier-list { margin: 18px 0 0; padding-left: 18px; color: var(--muted); font-size: 0.9375rem; }
      .sf-tier-list li + li { margin-top: 8px; }

      .sf-faq-stack { max-width: 780px; border-top: 1px solid var(--divider); }
      .sf-faq-item { border-bottom: 1px solid var(--divider); padding: 18px 0; }
      .sf-faq-q { cursor: pointer; font-family: var(--font-display); font-weight: 600; font-size: 1.0625rem; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
      .sf-faq-q::after { content: "+"; font-family: var(--font-mono); color: var(--accent); }
      .sf-faq-item[open] .sf-faq-q::after { content: "−"; }
      .sf-faq-a { margin: 12px 0 0; color: var(--muted); max-width: 65ch; }

      .sf-cta-box { background-color: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card); padding: calc(var(--card-pad) * 1.25); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px; }
      .sf-cta-box .sf-actions { margin-top: 0; }
      .sf-contact-grid { display: grid; grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr); gap: calc(var(--grid-gap) * 1.3); align-items: start; }
      .sf-contact-details p { margin: 0 0 10px; font-size: 0.9375rem; }
      .sf-contact-notes { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--divider); display: grid; gap: 12px; }
      .sf-contact-note strong { display: block; font-size: 0.875rem; }
      .sf-contact-note span { font-size: 0.875rem; color: var(--muted); }
      .sf-form { display: grid; gap: 16px; }
      .sf-field label { display: block; margin-bottom: 6px; font-size: 0.875rem; font-weight: 600; }
      .sf-field input, .sf-field textarea { width: 100%; padding: 11px 14px; border-radius: var(--radius-btn); border: 1px solid var(--divider); background-color: var(--bg); color: var(--text); font-family: inherit; font-size: 0.9375rem; }
      .sf-field input:focus-visible, .sf-field textarea:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
      .sf-form-status { margin: 0; font-size: 0.875rem; color: var(--accent); font-weight: 600; }
      .sf-hours-list { margin: 20px 0 0; }
      .sf-hours-row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--divider); }
      .sf-hours-row:last-child { border-bottom: none; }
      .sf-hours-row dt { font-weight: 600; }
      .sf-hours-row dd { margin: 0; color: var(--muted); text-align: right; }
      .sf-address { font-style: normal; color: var(--muted); margin: 8px 0 0; }
      .sf-prose-wrap { max-width: 68ch; }
      .sf-prose-p { margin: 16px 0 0; font-size: 1.0625rem; line-height: 1.75; color: var(--muted); }

      .sf-footer { padding: 40px 0; }
      .sf-footer-inner { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 24px; align-items: flex-start; }
      .sf-footer-links { display: flex; flex-wrap: wrap; gap: 18px; }
      .sf-footer-links a { color: var(--muted); text-decoration: none; font-size: 0.875rem; }
      .sf-footer-links a:hover { color: var(--text); text-decoration: underline; }
      .sf-footer-copy { margin: 8px 0 0; font-size: 0.8125rem; color: var(--muted); }

      .sf-page-view { display: none; }
      .sf-page-view.is-active { display: block; }

      @media (max-width: 900px) {
        .sf-hero-split-grid, .sf-hero-bento-top, .sf-contact-grid, .sf-grid-3, .sf-bento-grid, .sf-metrics-grid, .sf-logo-row { grid-template-columns: 1fr; }
        .sf-bento-wide { grid-column: auto; }
        .sf-grid-2, .sf-hero-proof, .sf-list-row { grid-template-columns: 1fr; }
      }
      @media (max-width: 720px) {
        .sf-nav, .sf-header-cta { display: none; }
        .sf-mobile-toggle { display: inline-flex; }
      }

      ${motionCss}
      ${grad.css}
      ${project.tokens.backgroundEffect === 'custom-fx' ? project.tokens.customEffectCss || '' : ''}
      ${project.customCss || ''}
  `;
}

function renderSiteHeader(project: SiteProject, activeSlug: string): string {
  const navPages = project.pages.filter((p) => p.showInNav);
  const navLinks = navPages
    .map(
      (p) =>
        `<a href="#page-${escapeHtml(p.slug)}" data-page-link="${escapeHtml(p.slug)}" ${
          p.slug === activeSlug ? 'aria-current="page"' : ''
        }>${escapeHtml(p.title)}</a>`
    )
    .join('');

  const mobileLinks = navPages
    .map(
      (p) =>
        `<a href="#page-${escapeHtml(p.slug)}" data-page-link="${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a>`
    )
    .join('');

  return `
  <header class="sf-header">
    <div class="sf-container sf-header-inner">
      <a href="#page-${escapeHtml(project.pages[0]?.slug || 'index')}" data-page-link="${escapeHtml(project.pages[0]?.slug || 'index')}" class="sf-brand">${escapeHtml(project.siteName)}</a>
      <nav class="sf-nav" aria-label="Primary navigation">
        ${navLinks}
      </nav>
      <div class="sf-header-cta">
        <a class="sf-btn sf-btn-primary" ${renderLinkAttr(project.primaryCtaTarget, project.pages, project.contactPhone)}>${escapeHtml(project.primaryCtaLabel || 'Contact')}</a>
      </div>
      <button type="button" class="sf-mobile-toggle" data-mobile-toggle aria-expanded="false">Menu</button>
    </div>
    <div class="sf-mobile-drawer" data-mobile-drawer>
      ${mobileLinks}
      <a class="sf-btn sf-btn-primary" ${renderLinkAttr(project.primaryCtaTarget, project.pages, project.contactPhone)}>${escapeHtml(project.primaryCtaLabel || 'Contact')}</a>
    </div>
  </header>`;
}

function renderSiteFooter(project: SiteProject): string {
  const year = new Date().getFullYear();
  const pageLinks = project.pages
    .map(
      (p) =>
        `<a href="#page-${escapeHtml(p.slug)}" data-page-link="${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a>`
    )
    .join('');
  const addr = [project.address, project.city].filter(Boolean).join(', ');

  return `
  <footer class="sf-footer">
    <div class="sf-container sf-footer-inner">
      <div>
        <strong class="sf-brand">${escapeHtml(project.siteName)}</strong>
        ${addr ? `<p class="sf-footer-copy">${escapeHtml(addr)}</p>` : ''}
        <p class="sf-footer-copy">© ${year} ${escapeHtml(project.siteName)}. All rights reserved.</p>
      </div>
      <div>
        <nav class="sf-footer-links" aria-label="Footer navigation">
          ${pageLinks}
          ${
            project.contactPhone
              ? `<a href="${escapeHtml(toTelHref(project.contactPhone))}" class="sf-tabular">${escapeHtml(project.contactPhone)}</a>`
              : ''
          }
        </nav>
      </div>
    </div>
  </footer>`;
}

function buildRuntimeScripts(
  project: SiteProject,
  palette: AestheticPalette,
  notifyParent: boolean
): string {
  const fx = project.tokens.backgroundEffect || 'none';
  const fxIntensity = normalizeFxIntensity(project.tokens.effectIntensity);
  const fxSpeed = Math.min(3, Math.max(0.2, project.tokens.effectSpeed ?? 1));
  const customFxJs = fx === 'custom-fx' ? project.tokens.customEffectJs || '' : '';

  return `
    <script>
      (function() {
        // 1. Multi-Page Router
        var views = document.querySelectorAll('[data-page-view]');
        var navLinks = document.querySelectorAll('[data-page-link]');
        var drawer = document.querySelector('[data-mobile-drawer]');
        var toggle = document.querySelector('[data-mobile-toggle]');

        function setPage(slug) {
          var found = false;
          views.forEach(function(v) {
            var match = v.getAttribute('data-page-view') === slug;
            if (match) found = true;
            v.classList.toggle('is-active', match);
          });
          if (!found && views.length) {
            views[0].classList.add('is-active');
            slug = views[0].getAttribute('data-page-view');
          }
          navLinks.forEach(function(link) {
            if (link.closest('.sf-nav')) {
              if (link.getAttribute('data-page-link') === slug) {
                link.setAttribute('aria-current', 'page');
              } else {
                link.removeAttribute('aria-current');
              }
            }
          });
          if (drawer) drawer.classList.remove('is-open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
          window.scrollTo({ top: 0, behavior: 'auto' });
          triggerReveals();
        }

        document.addEventListener('click', function(e) {
          var link = e.target && e.target.closest ? e.target.closest('[data-page-link]') : null;
          if (!link) return;
          var slug = link.getAttribute('data-page-link');
          if (!slug) return;
          e.preventDefault();
          setPage(slug);
          ${
            notifyParent
              ? `try { window.parent.postMessage({ type: 'siteforge-navigate', slug: slug }, '*'); } catch (err) {}`
              : `if (history.replaceState) { history.replaceState(null, '', '#page-' + slug); }`
          }
        });

        if (toggle && drawer) {
          toggle.addEventListener('click', function() {
            var open = drawer.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
        }

        // 2. Contact Forms
        document.querySelectorAll('[data-sf-contact-form]').forEach(function(form) {
          form.addEventListener('submit', function(e) {
            e.preventDefault();
            var status = form.querySelector('.sf-form-status');
            if (status) status.textContent = 'Inquiry received. Thank you — we will respond shortly.';
            form.reset();
          });
        });

        // 3. Interactive Tabs
        document.querySelectorAll('[data-sf-tab]').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var parts = (btn.getAttribute('data-sf-tab') || '').split(':');
            if (parts.length !== 2) return;
            var root = document.querySelector('[data-sf-tabs-root="' + parts[0] + '"]');
            if (!root) return;
            root.querySelectorAll('[data-sf-tab]').forEach(function(b) {
              var active = b === btn;
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            root.querySelectorAll('[data-sf-panel]').forEach(function(p) {
              p.classList.toggle('is-active', p.getAttribute('data-sf-panel') === parts[0] + ':' + parts[1]);
            });
          });
        });

        // 4. Cursor-Spotlight 3D Tilt Cards
        document.querySelectorAll('[data-sf-spotlight]').forEach(function(card) {
          card.addEventListener('pointermove', function(e) {
            var rect = card.getBoundingClientRect();
            var x = e.clientX - rect.left;
            var y = e.clientY - rect.top;
            card.style.setProperty('--sx', x + 'px');
            card.style.setProperty('--sy', y + 'px');
            var rx = ((y / rect.height) - 0.5) * -5;
            var ry = ((x / rect.width) - 0.5) * 5;
            card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
          });
          card.addEventListener('pointerleave', function() {
            card.style.transform = '';
          });
        });

        // 5. Animated Stat Counters
        function animateCounter(el) {
          if (el.dataset.counted) return;
          el.dataset.counted = '1';
          var raw = el.getAttribute('data-sf-counter') || '';
          var m = raw.match(/^([^0-9.-]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
          if (!m) return;
          var prefix = m[1], target = parseFloat(m[2]), suffix = m[3];
          var decimals = (m[2].split('.')[1] || '').length;
          var start = performance.now();
          var dur = 900;
          function step(now) {
            var t = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            var val = (target * eased).toFixed(decimals);
            el.textContent = prefix + val + suffix;
            if (t < 1) requestAnimationFrame(step);
            else el.textContent = raw;
          }
          requestAnimationFrame(step);
        }

        // 6. Scroll Reveal & Counters
        function triggerReveals() {
          var activeView = document.querySelector('.sf-page-view.is-active') || document;
          var els = activeView.querySelectorAll('[data-sf-reveal]');
          var counters = activeView.querySelectorAll('[data-sf-counter]');
          if ('IntersectionObserver' in window) {
            var io = new IntersectionObserver(function(entries) {
              entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-revealed');
                  io.unobserve(entry.target);
                }
              });
            }, { threshold: 0.08 });
            els.forEach(function(el) { io.observe(el); });

            var cio = new IntersectionObserver(function(entries) {
              entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                  animateCounter(entry.target);
                  cio.unobserve(entry.target);
                }
              });
            }, { threshold: 0.2 });
            counters.forEach(function(c) { cio.observe(c); });
          } else {
            els.forEach(function(el) { el.classList.add('is-revealed'); });
            counters.forEach(animateCounter);
          }
        }
        triggerReveals();

        // 7. Live Background Effects Engine
        var fxType = ${JSON.stringify(fx)};
        var fxCanvas = document.getElementById('sf-bg-fx-canvas');
        var fxIntensity = ${fxIntensity};
        var fxSpeed = ${fxSpeed};
        var accentColor = ${JSON.stringify(palette.accent)};
        var mutedColor = ${JSON.stringify(palette.muted)};
        var gradStops = ${JSON.stringify(
          project.tokens.gradient?.enabled && project.tokens.gradient?.applyToBackdrop
            ? project.tokens.gradient.stops
            : [palette.accent, palette.muted]
        )};

        if (fxType === 'grid-spotlight') {
          var spotEl = document.getElementById('sf-bg-fx');
          if (spotEl) {
            window.addEventListener('pointermove', function(e) {
              spotEl.style.setProperty('--mx', e.clientX + 'px');
              spotEl.style.setProperty('--my', e.clientY + 'px');
            });
          }
        }

        if (fxCanvas && fxCanvas.getContext) {
          var ctx = fxCanvas.getContext('2d');
          function resizeFx() {
            fxCanvas.width = window.innerWidth;
            fxCanvas.height = window.innerHeight;
          }
          resizeFx();
          window.addEventListener('resize', resizeFx);

          if (fxType === 'starfield-3d') {
            var stars = Array.from({ length: 85 }, function(_, idx) {
              return { x: (Math.random() - 0.5) * 1800, y: (Math.random() - 0.5) * 1200, z: Math.random() * 1200 + 80, c: gradStops[idx % gradStops.length] || accentColor };
            });
            var pmx = 0, pmy = 0;
            window.addEventListener('pointermove', function(e) {
              pmx = (e.clientX / window.innerWidth - 0.5) * 40;
              pmy = (e.clientY / window.innerHeight - 0.5) * 40;
            });
            function drawStars() {
              ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
              var cx = fxCanvas.width / 2, cy = fxCanvas.height / 2;
              var projected = [];
              for (var i = 0; i < stars.length; i++) {
                var s = stars[i];
                s.z -= 1.6 * fxSpeed;
                if (s.z <= 20) s.z = 1200;
                var k = 420 / s.z;
                var px = cx + (s.x + pmx * 4) * k;
                var py = cy + (s.y + pmy * 4) * k;
                var alpha = Math.max(0.08, Math.min(0.85, (1 - s.z / 1200) * fxIntensity));
                var r = Math.max(0.8, 2.6 * k);
                ctx.fillStyle = s.c;
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                ctx.arc(px, py, r, 0, Math.PI * 2);
                ctx.fill();
                projected.push({ x: px, y: py, a: alpha });
              }
              ctx.strokeStyle = gradStops[0] || accentColor;
              ctx.lineWidth = 0.6;
              for (var a = 0; a < projected.length; a++) {
                for (var b = a + 1; b < projected.length; b++) {
                  var dx = projected[a].x - projected[b].x;
                  var dy = projected[a].y - projected[b].y;
                  if (dx * dx + dy * dy < 12000) {
                    ctx.globalAlpha = Math.min(projected[a].a, projected[b].a) * 0.22;
                    ctx.beginPath();
                    ctx.moveTo(projected[a].x, projected[a].y);
                    ctx.lineTo(projected[b].x, projected[b].y);
                    ctx.stroke();
                  }
                }
              }
              requestAnimationFrame(drawStars);
            }
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              drawStars();
            }
          } else if (fxType === 'shader-waves') {
            var phase = 0;
            function drawWaves() {
              phase += 0.014 * fxSpeed;
              ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
              var waveGrad = ctx.createLinearGradient(0, 0, fxCanvas.width, 0);
              for (var gi = 0; gi < gradStops.length; gi++) {
                waveGrad.addColorStop(gradStops.length === 1 ? 0 : gi / (gradStops.length - 1), gradStops[gi]);
              }
              for (var w = 0; w < 5; w++) {
                ctx.beginPath();
                ctx.strokeStyle = w % 2 === 0 ? waveGrad : (gradStops[w % gradStops.length] || mutedColor);
                ctx.globalAlpha = (0.14 + w * 0.035) * fxIntensity;
                ctx.lineWidth = 1.6;
                var baseY = fxCanvas.height * (0.28 + w * 0.12);
                for (var x = 0; x <= fxCanvas.width; x += 18) {
                  var y = baseY + Math.sin(x * 0.0045 + phase + w * 0.9) * 44 + Math.cos(x * 0.009 - phase * 0.7) * 20;
                  if (x === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
                ctx.stroke();
              }
              requestAnimationFrame(drawWaves);
            }
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              drawWaves();
            }
          } else if (fxType === 'custom-fx') {
            ${
              customFxJs.trim()
                ? `try {
                    var customRunner = (${customFxJs});
                    if (typeof customRunner === 'function') {
                      customRunner(fxCanvas, ctx, { accent: accentColor, muted: mutedColor, gradStops: gradStops, intensity: fxIntensity, speed: fxSpeed });
                    }
                  } catch (err) {}`
                : ''
            }
          }
        }

        // 8. WebGL2 3D Spatial Sculpture Engine (Zero External CDN Dependencies)
        document.querySelectorAll('[data-sf-3d-stage]').forEach(function(stage) {
          var canvas = stage.querySelector('[data-sf-3d-canvas]');
          var resetBtn = stage.querySelector('[data-sf-3d-reset]');
          if (!canvas) return;
          var gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
          if (!gl) {
            gl = canvas.getContext('webgl', { alpha: true, antialias: true });
          }
          if (!gl) return;

          var isSoft = false;
          try {
            var dbg = gl.getExtension('WEBGL_debug_renderer_info');
            var ren = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
            isSoft = /SwiftShader|llvmpipe|softpipe|Software/i.test(ren);
          } catch (e) {}

          function hexToVec3(hex) {
            var c = (hex || '#3b82f6').replace('#', '');
            if (c.length !== 6) return [0.25, 0.52, 0.96];
            return [parseInt(c.slice(0,2),16)/255, parseInt(c.slice(2,4),16)/255, parseInt(c.slice(4,6),16)/255];
          }
          var colAccent = hexToVec3(accentColor);
          var colText = hexToVec3(${JSON.stringify(palette.text)});

          var vsSrc = 'attribute vec3 aPos; attribute vec3 aNorm; uniform mat4 uMvp; uniform mat4 uModel; varying vec3 vNorm; varying vec3 vPos; void main(){ vec4 wp = uModel * vec4(aPos,1.0); vPos = wp.xyz; vNorm = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNorm; gl_Position = uMvp * vec4(aPos,1.0); }';
          var fsSrc = 'precision mediump float; varying vec3 vNorm; varying vec3 vPos; uniform vec3 uColor; uniform vec3 uRim; void main(){ vec3 N = normalize(vNorm); vec3 V = normalize(vec3(0.0,0.0,4.5) - vPos); vec3 L1 = normalize(vec3(2.5,3.0,3.5)); vec3 L2 = normalize(vec3(-3.0,-1.5,1.5)); float diff1 = max(dot(N,L1), 0.0); float diff2 = max(dot(N,L2), 0.0) * 0.45; vec3 H = normalize(L1 + V); float spec = pow(max(dot(N,H), 0.0), 36.0) * 0.65; float fresnel = pow(1.0 - max(dot(N,V), 0.0), 2.5); vec3 col = uColor * (0.28 + diff1 * 0.85 + diff2) + vec3(1.0) * spec + uRim * fresnel * 0.75; gl_FragColor = vec4(col, 1.0); }';

          function compileShader(type, src) {
            var s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            return s;
          }
          var prog = gl.createProgram();
          gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSrc));
          gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSrc));
          gl.linkProgram(prog);
          gl.useProgram(prog);

          function buildTorus(R, r, segU, segV) {
            var pos = [], norm = [], idx = [];
            for (var i = 0; i <= segU; i++) {
              var u = (i / segU) * Math.PI * 2;
              var cu = Math.cos(u), su = Math.sin(u);
              for (var j = 0; j <= segV; j++) {
                var v = (j / segV) * Math.PI * 2;
                var cv = Math.cos(v), sv = Math.sin(v);
                var x = (R + r * cv) * cu;
                var y = (R + r * cv) * su;
                var z = r * sv;
                pos.push(x, y, z);
                norm.push(cv * cu, cv * su, sv);
              }
            }
            for (var i = 0; i < segU; i++) {
              for (var j = 0; j < segV; j++) {
                var a = i * (segV + 1) + j;
                var b = (i + 1) * (segV + 1) + j;
                idx.push(a, b, a + 1, b, b + 1, a + 1);
              }
            }
            return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
          }

          function buildOctaSphere(rad, rings, segs) {
            var pos = [], norm = [], idx = [];
            for (var i = 0; i <= rings; i++) {
              var phi = (i / rings) * Math.PI;
              for (var j = 0; j <= segs; j++) {
                var theta = (j / segs) * Math.PI * 2;
                var nx = Math.sin(phi) * Math.cos(theta);
                var ny = Math.cos(phi);
                var nz = Math.sin(phi) * Math.sin(theta);
                pos.push(nx * rad, ny * rad, nz * rad);
                norm.push(nx, ny, nz);
              }
            }
            for (var i = 0; i < rings; i++) {
              for (var j = 0; j < segs; j++) {
                var a = i * (segs + 1) + j;
                var b = (i + 1) * (segs + 1) + j;
                idx.push(a, b, a + 1, b, b + 1, a + 1);
              }
            }
            return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
          }

          function uploadMesh(m) {
            var pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
            var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, m.norm, gl.STATIC_DRAW);
            var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
            return { pb: pb, nb: nb, ib: ib, count: m.idx.length };
          }

          var coreMesh = uploadMesh(buildOctaSphere(0.72, 16, 24));
          var ringOuter = uploadMesh(buildTorus(1.38, 0.085, 44, 14));
          var ringInner = uploadMesh(buildTorus(1.06, 0.065, 38, 12));
          var nodeMesh = uploadMesh(buildOctaSphere(0.11, 10, 14));

          function mulMat(a, b) {
            var o = new Float32Array(16);
            for (var r = 0; r < 4; r++) {
              for (var c = 0; c < 4; c++) {
                o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
              }
            }
            return o;
          }
          function persp(fov, asp, n, f) {
            var t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
            return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*nf,-1, 0,0,2*f*n*nf,0]);
          }
          function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }
          function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
          function rotZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); }
          function trans(x,y,z) { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); }

          var aPos = gl.getAttribLocation(prog, 'aPos');
          var aNorm = gl.getAttribLocation(prog, 'aNorm');
          var uMvp = gl.getUniformLocation(prog, 'uMvp');
          var uModel = gl.getUniformLocation(prog, 'uModel');
          var uColor = gl.getUniformLocation(prog, 'uColor');
          var uRim = gl.getUniformLocation(prog, 'uRim');

          function drawPart(mesh, modelMat, viewProj, color, rim) {
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.pb);
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nb);
            gl.enableVertexAttribArray(aNorm);
            gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
            gl.uniformMatrix4fv(uModel, false, modelMat);
            gl.uniformMatrix4fv(uMvp, false, mulMat(viewProj, modelMat));
            gl.uniform3fv(uColor, color);
            gl.uniform3fv(uRim, rim);
            gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
          }

          var yaw = 0.4, pitch = 0.25, targetYaw = 0.4, targetPitch = 0.25;
          var dragging = false, lastX = 0, lastY = 0;

          canvas.addEventListener('pointerdown', function(e) {
            dragging = true; lastX = e.clientX; lastY = e.clientY;
            if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
          });
          canvas.addEventListener('pointermove', function(e) {
            if (!dragging) return;
            targetYaw += (e.clientX - lastX) * 0.01;
            targetPitch = Math.max(-1.2, Math.min(1.2, targetPitch + (e.clientY - lastY) * 0.01));
            lastX = e.clientX; lastY = e.clientY;
          });
          canvas.addEventListener('pointerup', function() { dragging = false; });
          canvas.addEventListener('pointercancel', function() { dragging = false; });
          if (resetBtn) {
            resetBtn.addEventListener('click', function() { targetYaw = 0.4; targetPitch = 0.25; });
          }

          function sizeCanvas() {
            var dpr = isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 2);
            var w = Math.max(260, stage.clientWidth);
            var h = Math.max(320, stage.clientHeight);
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
              canvas.width = Math.round(w * dpr);
              canvas.height = Math.round(h * dpr);
            }
          }

          var t0 = performance.now(), destroyed = false;
          canvas.addEventListener('webglcontextlost', function(e) { e.preventDefault(); destroyed = true; });

          function render3d(now) {
            if (destroyed) return;
            var dt = Math.min(0.05, (now - t0) / 1000);
            t0 = now;
            if (!dragging) targetYaw += dt * 0.45 * fxSpeed;
            var k = 1 - Math.exp(-7 * dt);
            yaw += (targetYaw - yaw) * k;
            pitch += (targetPitch - pitch) * k;

            sizeCanvas();
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.enable(gl.DEPTH_TEST);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            var proj = persp(0.75, canvas.width / canvas.height, 0.1, 20);
            var view = trans(0, 0, -4.4);
            var vp = mulMat(proj, view);
            var rootRot = mulMat(rotY(yaw), rotX(pitch));

            // 1. Primary Core
            drawPart(coreMesh, rootRot, vp, colAccent, [1, 1, 1]);
            // 2. Outer Beveled Ring
            var mOuter = mulMat(rootRot, mulMat(rotX(1.1), rotZ(now * 0.0005)));
            drawPart(ringOuter, mOuter, vp, colText, colAccent);
            // 3. Inner Counter-Rotating Ring
            var mInner = mulMat(rootRot, mulMat(rotY(0.9), rotX(-0.7 + now * 0.0006)));
            drawPart(ringInner, mInner, vp, colAccent, colText);
            // 4. 6 Orbiting Satellite Nodes
            for (var n = 0; n < 6; n++) {
              var ang = (n / 6) * Math.PI * 2 + now * 0.0008;
              var nx = Math.cos(ang) * 1.48;
              var nz = Math.sin(ang) * 1.48;
              var ny = Math.sin(ang * 2) * 0.35;
              var mNode = mulMat(rootRot, trans(nx, ny, nz));
              drawPart(nodeMesh, mNode, vp, colAccent, [1, 1, 1]);
            }

            if (isSoft) {
              setTimeout(function() { requestAnimationFrame(render3d); }, 80);
            } else {
              requestAnimationFrame(render3d);
            }
          }
          requestAnimationFrame(render3d);
        });

        ${
          !notifyParent
            ? `if (window.location.hash && window.location.hash.indexOf('#page-') === 0) {
                setPage(window.location.hash.replace('#page-', ''));
              }`
            : ''
        }
      })();
    </script>
    ${project.customJs ? `<script>${project.customJs}</script>` : ''}
  `;
}

export function compileMultiPageHtml(
  project: SiteProject,
  initialSlug?: string,
  options?: { notifyParentOnNavigate?: boolean }
): string {
  const activeSlug =
    project.pages.find((p) => p.slug === initialSlug)?.slug ||
    project.pages[0]?.slug ||
    'index';

  const palette = resolvePalette(project);
  const fonts = FONT_PAIRINGS[project.tokens.fontPairingId] || FONT_PAIRINGS['editorial-serif'];
  const activePage = project.pages.find((p) => p.slug === activeSlug) || project.pages[0];

  const pageViewsHtml = project.pages
    .map((page) => {
      const sectionsHtml = page.sections.map((sec) => renderSection(sec, project)).join('\n');
      const activeClass = page.slug === activeSlug ? ' is-active' : '';
      return `
      <div class="sf-page-view${activeClass}" id="page-${escapeHtml(page.slug)}" data-page-view="${escapeHtml(page.slug)}">
        ${sectionsHtml}
      </div>`;
    })
    .join('\n');

  const notifyParent = Boolean(options?.notifyParentOnNavigate);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(project.siteName)}${activePage ? ` — ${escapeHtml(activePage.title)}` : ''}</title>
    <meta name="description" content="${escapeHtml(activePage?.description || project.tagline)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=${fonts.googleFontsQuery}&display=swap" rel="stylesheet" />
    <style>${buildStylesheet(project)}</style>
  </head>
  <body id="top">
    ${renderBackgroundLayer(project)}
    ${renderSiteHeader(project, activeSlug)}
    <main>
      ${pageViewsHtml}
    </main>
    ${renderSiteFooter(project)}
    ${buildRuntimeScripts(project, palette, notifyParent)}
  </body>
</html>`;
}

export function compileSinglePageHtml(project: SiteProject, pageSlug?: string): string {
  const page = project.pages.find((p) => p.slug === pageSlug) || project.pages[0];
  if (!page) return '';
  const palette = resolvePalette(project);
  const fonts = FONT_PAIRINGS[project.tokens.fontPairingId] || FONT_PAIRINGS['editorial-serif'];
  const sectionsHtml = page.sections.map((sec) => renderSection(sec, project)).join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(project.siteName)} — ${escapeHtml(page.title)}</title>
    <meta name="description" content="${escapeHtml(page.description || project.tagline)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=${fonts.googleFontsQuery}&display=swap" rel="stylesheet" />
    <style>${buildStylesheet(project)}</style>
  </head>
  <body id="top">
    ${renderBackgroundLayer(project)}
    ${renderSiteHeader(project, page.slug)}
    <main>
      ${sectionsHtml}
    </main>
    ${renderSiteFooter(project)}
    ${buildRuntimeScripts(project, palette, false)}
  </body>
</html>`;
}
