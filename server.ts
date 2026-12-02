import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  AESTHETIC_LIST,
  BACKDROP_OPTIONS,
  BACKGROUND_EFFECT_OPTIONS,
  DEFAULT_GRADIENT,
  FONT_PAIRINGS,
  GRADIENT_PRESETS,
  MOTION_PRESET_OPTIONS,
} from './src/data/aesthetics.ts';
import { COMPONENT_CATALOG } from './src/data/componentCatalog.ts';
import { PAGE_PRESETS, getPagePreset } from './src/data/pagePresets.ts';
import { TEMPLATE_BLUEPRINTS } from './src/data/templates.ts';
import { generateNextJsFiles } from './src/lib/frameworkExporter.ts';
import { compileMultiPageHtml, compileSinglePageHtml, sanitizeSlug } from './src/lib/siteEngine.ts';
import type {
  CustomComponent,
  DesignTokens,
  GradientConfig,
  PagePresetId,
  SectionType,
  SitePage,
  SiteProject,
  SiteSection,
} from './src/types/builder.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const SITES_FILE = path.resolve(DATA_DIR, 'sites.json');

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function assertInsideDataDir(targetPath: string): void {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
}

function loadStore(): Map<string, SiteProject> {
  const map = new Map<string, SiteProject>();
  try {
    assertInsideDataDir(SITES_FILE);
    if (fs.existsSync(SITES_FILE)) {
      const raw = fs.readFileSync(SITES_FILE, 'utf8');
      const parsed = JSON.parse(raw) as SiteProject[];
      if (Array.isArray(parsed)) {
        for (const site of parsed) {
          if (site && typeof site.id === 'string' && SAFE_ID_REGEX.test(site.id)) {
            map.set(site.id, {
              ...site,
              tokens: {
                ...site.tokens,
                gradient: {
                  ...DEFAULT_GRADIENT,
                  ...(site.tokens?.gradient || {}),
                },
              },
              customComponents: Array.isArray(site.customComponents) ? site.customComponents : [],
            });
          }
        }
      }
    }
  } catch {
    // Fall back to seeded store
  }

  if (map.size === 0) {
    const saas = TEMPLATE_BLUEPRINTS[0].createProject();
    const culinary = TEMPLATE_BLUEPRINTS[1].createProject();
    map.set(saas.id, saas);
    map.set(culinary.id, culinary);
    saveStore(map);
  }
  return map;
}

function saveStore(map: Map<string, SiteProject>): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    assertInsideDataDir(SITES_FILE);
    const list = Array.from(map.values());
    fs.writeFileSync(SITES_FILE, JSON.stringify(list, null, 2), 'utf8');
  } catch {
    // Continue with in-memory store if filesystem is read-only
  }
}

function validateSitePayload(
  input: unknown
): { ok: true; site: SiteProject } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Request body must be a SiteProject JSON object.' };
  }
  const obj = input as Partial<SiteProject>;
  const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
  const id = SAFE_ID_REGEX.test(rawId) ? rawId : sanitizeSlug(obj.siteName || 'site') || 'site';

  if (typeof obj.siteName !== 'string' || !obj.siteName.trim()) {
    return { ok: false, error: 'Field "siteName" is required and must be a non-empty string.' };
  }
  if (!Array.isArray(obj.pages) || obj.pages.length === 0) {
    return { ok: false, error: 'Field "pages" must be a non-empty array of page definitions.' };
  }

  const defaultBlueprint = TEMPLATE_BLUEPRINTS[0].createProject();
  const normalizedPages: SitePage[] = obj.pages.map((p, idx) => ({
    id: typeof p.id === 'string' && p.id ? p.id : `page-${idx + 1}`,
    title: typeof p.title === 'string' && p.title.trim() ? p.title.trim() : `Page ${idx + 1}`,
    slug: sanitizeSlug(typeof p.slug === 'string' && p.slug ? p.slug : p.title || `page-${idx + 1}`),
    showInNav: p.showInNav !== false,
    description: typeof p.description === 'string' ? p.description : '',
    sections: Array.isArray(p.sections) ? p.sections : [],
  }));

  const site: SiteProject = {
    id,
    siteName: obj.siteName.trim(),
    tagline: typeof obj.tagline === 'string' ? obj.tagline : '',
    contactEmail: typeof obj.contactEmail === 'string' ? obj.contactEmail : '',
    contactPhone: typeof obj.contactPhone === 'string' ? obj.contactPhone : '',
    address: typeof obj.address === 'string' ? obj.address : '',
    city: typeof obj.city === 'string' ? obj.city : '',
    primaryCtaLabel:
      typeof obj.primaryCtaLabel === 'string' && obj.primaryCtaLabel.trim()
        ? obj.primaryCtaLabel.trim()
        : 'Contact',
    primaryCtaTarget:
      typeof obj.primaryCtaTarget === 'string' && obj.primaryCtaTarget.trim()
        ? obj.primaryCtaTarget.trim()
        : normalizedPages[0].slug,
    tokens: {
      ...defaultBlueprint.tokens,
      ...(obj.tokens && typeof obj.tokens === 'object' ? obj.tokens : {}),
      gradient: {
        ...DEFAULT_GRADIENT,
        ...(obj.tokens && typeof obj.tokens === 'object' && obj.tokens.gradient
          ? obj.tokens.gradient
          : {}),
      },
    },
    customComponents: Array.isArray(obj.customComponents) ? obj.customComponents : [],
    pages: normalizedPages,
    customCss: typeof obj.customCss === 'string' ? obj.customCss : '',
    customJs: typeof obj.customJs === 'string' ? obj.customJs : '',
    updatedAt: new Date().toISOString(),
  };

  return { ok: true, site };
}

async function startServer() {
  const app = express();
  const siteStore = loadStore();

  app.use(express.json({ limit: '4mb' }));

  // 1. Capabilities Manifest
  app.get('/api/headless/capabilities', (_req, res) => {
    res.json({
      service: 'SiteForge Headless Website Engine',
      version: '3.0',
      description:
        'Full-spectrum programmatic multi-page website, 3D WebGL, animated UI, custom component, and Next.js/HTML compiler API for AI agents.',
      endpoints: {
        capabilities: 'GET /api/headless/capabilities',
        agentTools: 'GET /api/headless/tools',
        listSites: 'GET /api/headless/sites',
        getSite: 'GET /api/headless/sites/:id',
        upsertSite: 'POST /api/headless/sites',
        createFromTemplate: 'POST /api/headless/sites/from-template',
        cloneSite: 'POST /api/headless/sites/:id/clone',
        deleteSite: 'DELETE /api/headless/sites/:id',
        patchTokens: 'PATCH /api/headless/sites/:id/tokens',
        patchCode: 'PATCH /api/headless/sites/:id/code',
        listComponents: 'GET /api/headless/sites/:id/components',
        upsertComponent: 'POST /api/headless/sites/:id/components',
        deleteComponent: 'DELETE /api/headless/sites/:id/components/:compId',
        upsertPage: 'POST /api/headless/sites/:id/pages',
        patchPage: 'PATCH /api/headless/sites/:id/pages/:slug',
        clonePage: 'POST /api/headless/sites/:id/pages/:slug/clone',
        reorderPages: 'POST /api/headless/sites/:id/pages/reorder',
        deletePage: 'DELETE /api/headless/sites/:id/pages/:slug',
        addSection: 'POST /api/headless/sites/:id/pages/:slug/sections',
        patchSection: 'PATCH /api/headless/sites/:id/pages/:slug/sections/:sectionId',
        deleteSection: 'DELETE /api/headless/sites/:id/pages/:slug/sections/:sectionId',
        reorderSections: 'POST /api/headless/sites/:id/pages/:slug/reorder',
        validateSite: 'POST /api/headless/validate',
        statelessRender: 'POST /api/headless/render',
        exportBundle: 'GET /api/headless/sites/:id/export?format=html|single|nextjs|json',
        sitemap: 'GET /api/headless/sites/:id/sitemap',
        livePreview: 'GET /api/headless/preview/:id',
        livePagePreview: 'GET /api/headless/preview/:id/:slug',
      },
      aesthetics: AESTHETIC_LIST.map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category,
        tagline: a.tagline,
        defaultMode: a.defaultMode,
        defaultBackgroundEffect: a.defaultBackgroundEffect,
        defaultMotionPreset: a.defaultMotionPreset,
      })),
      fontPairings: Object.values(FONT_PAIRINGS).map((f) => ({ id: f.id, label: f.label })),
      backgroundEffects: BACKGROUND_EFFECT_OPTIONS,
      gradientPresets: GRADIENT_PRESETS,
      pagePresets: PAGE_PRESETS.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        defaultTitle: p.defaultTitle,
        defaultSlug: p.defaultSlug,
      })),
      motionPresets: MOTION_PRESET_OPTIONS,
      radiusScales: ['sharp', 'balanced', 'soft', 'pill'],
      spacingDensities: ['compact', 'standard', 'airy'],
      surfaceStyles: ['bordered', 'elevated', 'minimal'],
      backdropPatterns: BACKDROP_OPTIONS,
      components: COMPONENT_CATALOG.map((c) => ({
        type: c.type,
        kit: c.kit,
        name: c.name,
        description: c.description,
        sampleSection: c.createSection('sample'),
      })),
      templates: TEMPLATE_BLUEPRINTS.map((t) => ({
        id: t.id,
        name: t.name,
        domain: t.domain,
        description: t.description,
      })),
    });
  });

  // 2. Machine-Readable LLM Function Tool Definitions
  app.get('/api/headless/tools', (_req, res) => {
    res.json({
      format: 'function_declarations_v1',
      tools: [
        {
          name: 'siteforge_create_from_template',
          endpoint: 'POST /api/headless/sites/from-template',
          description: 'Instantiate a new multi-page site project from a curated template with optional theme & background effect overrides.',
          parameters: {
            type: 'object',
            required: ['templateId'],
            properties: {
              templateId: { type: 'string', enum: TEMPLATE_BLUEPRINTS.map((t) => t.id) },
              id: { type: 'string' },
              siteName: { type: 'string' },
              aestheticId: { type: 'string', enum: AESTHETIC_LIST.map((a) => a.id) },
              mode: { type: 'string', enum: ['light', 'dark'] },
              backgroundEffect: { type: 'string', enum: BACKGROUND_EFFECT_OPTIONS.map((b) => b.id) },
            },
          },
        },
        {
          name: 'siteforge_patch_tokens',
          endpoint: 'PATCH /api/headless/sites/:id/tokens',
          description: 'Update aesthetic system, light/dark mode, custom hex accent, multi-stop CSS/canvas gradients, typography, radius, background effect, intensity/speed, custom shader CSS/JS, or motion preset.',
          parameters: {
            type: 'object',
            properties: {
              aestheticId: { type: 'string' },
              mode: { type: 'string', enum: ['light', 'dark'] },
              accentOverride: { type: 'string' },
              gradient: {
                type: 'object',
                properties: {
                  enabled: { type: 'boolean' },
                  type: { type: 'string', enum: ['linear', 'radial', 'conic'] },
                  angle: { type: 'number' },
                  stops: { type: 'array', items: { type: 'string' } },
                  applyToButtons: { type: 'boolean' },
                  applyToHeadings: { type: 'boolean' },
                  applyToHero: { type: 'boolean' },
                  applyToCards: { type: 'boolean' },
                  applyToBackdrop: { type: 'boolean' },
                },
              },
              backgroundEffect: { type: 'string' },
              effectIntensity: { type: 'number' },
              effectSpeed: { type: 'number' },
              customEffectCss: { type: 'string' },
              customEffectJs: { type: 'string' },
              motionPreset: { type: 'string', enum: MOTION_PRESET_OPTIONS.map((m) => m.id) },
            },
          },
        },
        {
          name: 'siteforge_upsert_page',
          endpoint: 'POST /api/headless/sites/:id/pages',
          description: 'Create any custom page (with optional pagePreset blueprint or custom sections) or update an existing page in the multi-page site.',
          parameters: {
            type: 'object',
            required: ['title'],
            properties: {
              title: { type: 'string' },
              slug: { type: 'string' },
              pagePreset: { type: 'string', enum: PAGE_PRESETS.map((p) => p.id) },
              showInNav: { type: 'boolean' },
              description: { type: 'string' },
              index: { type: 'number' },
              appendComponentType: { type: 'string', enum: COMPONENT_CATALOG.map((c) => c.type) },
            },
          },
        },
        {
          name: 'siteforge_reorder_pages',
          endpoint: 'POST /api/headless/sites/:id/pages/reorder',
          description: 'Reorder pages in the site navigation and sitemap by providing an ordered list of page slugs.',
          parameters: {
            type: 'object',
            required: ['slugs'],
            properties: {
              slugs: { type: 'array', items: { type: 'string' } },
            },
          },
        },
        {
          name: 'siteforge_upsert_component',
          endpoint: 'POST /api/headless/sites/:id/components',
          description: 'Create or update a separate reusable custom HTML/CSS/JS component that can be referenced on any page via custom-component-ref.',
          parameters: {
            type: 'object',
            required: ['name', 'html'],
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string' },
              html: { type: 'string' },
              css: { type: 'string' },
              js: { type: 'string' },
            },
          },
        },
        {
          name: 'siteforge_add_section',
          endpoint: 'POST /api/headless/sites/:id/pages/:slug/sections',
          description: 'Add a 3D, animated, layout, conversion, or custom-component section to a specific page.',
          parameters: {
            type: 'object',
            required: ['type'],
            properties: {
              type: { type: 'string', enum: COMPONENT_CATALOG.map((c) => c.type) },
              index: { type: 'number' },
              heading: { type: 'string' },
              subheading: { type: 'string' },
              componentId: { type: 'string' },
              items: { type: 'array' },
            },
          },
        },
        {
          name: 'siteforge_export_site',
          endpoint: 'GET /api/headless/sites/:id/export?format=nextjs|html|single|json',
          description: 'Export the full multi-page site as Next.js App Router TSX files, standalone HTML5, or JSON blueprint.',
          parameters: {
            type: 'object',
            properties: {
              format: { type: 'string', enum: ['html', 'single', 'nextjs', 'json'] },
              pageSlug: { type: 'string' },
            },
          },
        },
      ],
    });
  });

  // 3. List stored sites
  app.get('/api/headless/sites', (_req, res) => {
    const sites = Array.from(siteStore.values()).map((s) => ({
      id: s.id,
      siteName: s.siteName,
      tagline: s.tagline,
      aestheticId: s.tokens.aestheticId,
      backgroundEffect: s.tokens.backgroundEffect || 'none',
      mode: s.tokens.mode,
      pageCount: s.pages.length,
      componentCount: (s.customComponents || []).length,
      pages: s.pages.map((p) => ({ title: p.title, slug: p.slug, sectionCount: p.sections.length })),
      previewUrl: `/api/headless/preview/${s.id}`,
      exportNextJsUrl: `/api/headless/sites/${s.id}/export?format=nextjs`,
      updatedAt: s.updatedAt,
    }));
    res.json({ count: sites.length, sites });
  });

  // 4. Get single site JSON
  app.get('/api/headless/sites/:id', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    res.json({
      site,
      previewUrl: `/api/headless/preview/${site.id}`,
    });
  });

  // 5. Upsert full site
  app.post('/api/headless/sites', (req, res) => {
    const result = validateSitePayload(req.body);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    siteStore.set(result.site.id, result.site);
    saveStore(siteStore);
    res.status(201).json({
      ok: true,
      id: result.site.id,
      previewUrl: `/api/headless/preview/${result.site.id}`,
      siteUrl: `/api/headless/sites/${result.site.id}`,
      site: result.site,
    });
  });

  // 6. Create site directly from Template
  app.post('/api/headless/sites/from-template', (req, res) => {
    const body = req.body as {
      templateId?: string;
      id?: string;
      siteName?: string;
      aestheticId?: DesignTokens['aestheticId'];
      mode?: DesignTokens['mode'];
      backgroundEffect?: DesignTokens['backgroundEffect'];
    };
    const tpl = TEMPLATE_BLUEPRINTS.find((t) => t.id === body.templateId);
    if (!tpl) {
      res.status(400).json({
        error: `Unknown templateId. Available: ${TEMPLATE_BLUEPRINTS.map((t) => t.id).join(', ')}`,
      });
      return;
    }
    const site = tpl.createProject();
    if (typeof body.siteName === 'string' && body.siteName.trim()) {
      site.siteName = body.siteName.trim();
    }
    const desiredId =
      typeof body.id === 'string' && SAFE_ID_REGEX.test(body.id.trim())
        ? body.id.trim()
        : sanitizeSlug(site.siteName) || site.id;
    site.id = desiredId;
    if (body.aestheticId && AESTHETIC_LIST.some((a) => a.id === body.aestheticId)) {
      site.tokens.aestheticId = body.aestheticId;
    }
    if (body.mode === 'light' || body.mode === 'dark') {
      site.tokens.mode = body.mode;
    }
    if (
      body.backgroundEffect &&
      BACKGROUND_EFFECT_OPTIONS.some((b) => b.id === body.backgroundEffect)
    ) {
      site.tokens.backgroundEffect = body.backgroundEffect;
    }
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);

    res.status(201).json({
      ok: true,
      id: site.id,
      previewUrl: `/api/headless/preview/${site.id}`,
      site,
    });
  });

  // 7. Clone site
  app.post('/api/headless/sites/:id/clone', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    const source = siteStore.get(id);
    if (!source) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    const body = req.body as { newId?: string; siteName?: string };
    const newId =
      typeof body.newId === 'string' && SAFE_ID_REGEX.test(body.newId.trim())
        ? body.newId.trim()
        : `${source.id}-copy-${Date.now().toString(36).slice(-4)}`;

    const cloned: SiteProject = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      siteName:
        typeof body.siteName === 'string' && body.siteName.trim()
          ? body.siteName.trim()
          : `${source.siteName} Copy`,
      updatedAt: new Date().toISOString(),
    };
    siteStore.set(cloned.id, cloned);
    saveStore(siteStore);
    res.status(201).json({
      ok: true,
      id: cloned.id,
      previewUrl: `/api/headless/preview/${cloned.id}`,
      site: cloned,
    });
  });

  // 8. Delete site
  app.delete('/api/headless/sites/:id', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    if (!siteStore.has(id)) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    siteStore.delete(id);
    saveStore(siteStore);
    res.json({ ok: true, deletedId: id });
  });

  // 9. Patch Design Tokens / Aesthetic / Background FX / Motion
  app.patch('/api/headless/sites/:id/tokens', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    const patch = req.body as Partial<DesignTokens> & { gradient?: Partial<GradientConfig> };
    site.tokens = {
      ...site.tokens,
      ...patch,
      gradient: {
        ...DEFAULT_GRADIENT,
        ...(site.tokens.gradient || {}),
        ...(patch.gradient && typeof patch.gradient === 'object' ? patch.gradient : {}),
      },
    };
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, id: site.id, tokens: site.tokens, previewUrl: `/api/headless/preview/${site.id}` });
  });

  // 10. Patch Global Custom CSS / JS / FX Shaders
  app.patch('/api/headless/sites/:id/code', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    const body = req.body as {
      customCss?: string;
      customJs?: string;
      customEffectCss?: string;
      customEffectJs?: string;
    };
    if (typeof body.customCss === 'string') site.customCss = body.customCss;
    if (typeof body.customJs === 'string') site.customJs = body.customJs;
    if (typeof body.customEffectCss === 'string') site.tokens.customEffectCss = body.customEffectCss;
    if (typeof body.customEffectJs === 'string') site.tokens.customEffectJs = body.customEffectJs;
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, id: site.id, previewUrl: `/api/headless/preview/${site.id}` });
  });

  // 11. Reusable Custom Components CRUD
  app.get('/api/headless/sites/:id/components', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    res.json({ count: (site.customComponents || []).length, components: site.customComponents || [] });
  });

  app.post('/api/headless/sites/:id/components', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const body = req.body as Partial<CustomComponent>;
    if (typeof body.name !== 'string' || !body.name.trim()) {
      res.status(400).json({ error: 'Component "name" is required.' });
      return;
    }
    const compId =
      typeof body.id === 'string' && SAFE_ID_REGEX.test(body.id)
        ? body.id
        : `comp-${sanitizeSlug(body.name)}`;
    const comp: CustomComponent = {
      id: compId,
      name: body.name.trim(),
      description: typeof body.description === 'string' ? body.description : '',
      html: typeof body.html === 'string' ? body.html : '',
      css: typeof body.css === 'string' ? body.css : '',
      js: typeof body.js === 'string' ? body.js : '',
    };
    if (!Array.isArray(site.customComponents)) site.customComponents = [];
    const idx = site.customComponents.findIndex((c) => c.id === compId);
    if (idx >= 0) site.customComponents[idx] = comp;
    else site.customComponents.push(comp);
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.status(201).json({ ok: true, component: comp });
  });

  app.delete('/api/headless/sites/:id/components/:compId', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    site.customComponents = (site.customComponents || []).filter((c) => c.id !== req.params.compId);
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, deletedCompId: req.params.compId });
  });

  // 12. Page CRUD
  app.post('/api/headless/sites/:id/pages', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid site id.' });
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).json({ error: `Site "${id}" not found.` });
      return;
    }
    const body = req.body as {
      title?: string;
      slug?: string;
      showInNav?: boolean;
      description?: string;
      pagePreset?: PagePresetId;
      index?: number;
      sections?: SiteSection[];
      appendComponentType?: SectionType;
    };
    const slug = sanitizeSlug(body.slug || body.title || 'new-page');
    let page = site.pages.find((p) => p.slug === slug);
    if (!page) {
      const title = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : slug;
      const initialSections = Array.isArray(body.sections)
        ? body.sections
        : body.pagePreset
          ? getPagePreset(body.pagePreset).createSections(site.siteName, title)
          : [];
      page = {
        id: `page-${Date.now().toString(36)}`,
        title,
        slug,
        showInNav: body.showInNav !== false,
        description: typeof body.description === 'string' ? body.description : '',
        sections: initialSections,
      };
      if (typeof body.index === 'number' && body.index >= 0 && body.index <= site.pages.length) {
        site.pages.splice(body.index, 0, page);
      } else {
        site.pages.push(page);
      }
    } else if (typeof body.title === 'string' && body.title.trim()) {
      page.title = body.title.trim();
    }
    if (body.appendComponentType) {
      const def = COMPONENT_CATALOG.find((c) => c.type === body.appendComponentType);
      if (!def) {
        res.status(400).json({ error: `Unknown component type "${body.appendComponentType}".` });
        return;
      }
      page.sections.push(def.createSection());
    }
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, siteId: site.id, page, previewUrl: `/api/headless/preview/${site.id}/${page.slug}` });
  });

  app.post('/api/headless/sites/:id/pages/reorder', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const body = req.body as { slugs?: string[] };
    if (!Array.isArray(body.slugs)) {
      res.status(400).json({ error: 'Field "slugs" must be an array of page slugs.' });
      return;
    }
    const bySlug = new Map(site.pages.map((p) => [p.slug, p]));
    const reordered: SitePage[] = [];
    for (const rawSlug of body.slugs) {
      const found = bySlug.get(sanitizeSlug(rawSlug));
      if (found) {
        reordered.push(found);
        bySlug.delete(found.slug);
      }
    }
    for (const leftover of bySlug.values()) reordered.push(leftover);
    site.pages = reordered;
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, pages: site.pages.map((p) => ({ title: p.title, slug: p.slug })) });
  });

  app.post('/api/headless/sites/:id/pages/:slug/clone', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const source = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!source) {
      res.status(404).json({ error: 'Source page not found.' });
      return;
    }
    const body = req.body as { title?: string; slug?: string };
    const newTitle = typeof body.title === 'string' && body.title.trim() ? body.title.trim() : `${source.title} Copy`;
    let newSlug = sanitizeSlug(body.slug || newTitle);
    let counter = 2;
    while (site.pages.some((p) => p.slug === newSlug)) {
      newSlug = `${sanitizeSlug(body.slug || newTitle)}-${counter++}`;
    }
    const cloned: SitePage = {
      ...JSON.parse(JSON.stringify(source)),
      id: `page-${Date.now().toString(36)}`,
      title: newTitle,
      slug: newSlug,
    };
    site.pages.push(cloned);
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.status(201).json({ ok: true, page: cloned, previewUrl: `/api/headless/preview/${site.id}/${cloned.slug}` });
  });

  app.patch('/api/headless/sites/:id/pages/:slug', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const page = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    const body = req.body as Partial<SitePage>;
    if (typeof body.title === 'string' && body.title.trim()) page.title = body.title.trim();
    if (typeof body.slug === 'string' && body.slug.trim()) page.slug = sanitizeSlug(body.slug);
    if (typeof body.showInNav === 'boolean') page.showInNav = body.showInNav;
    if (typeof body.description === 'string') page.description = body.description;
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, page });
  });

  app.delete('/api/headless/sites/:id/pages/:slug', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    if (site.pages.length <= 1) {
      res.status(400).json({ error: 'Cannot delete the last remaining page.' });
      return;
    }
    const targetSlug = sanitizeSlug(req.params.slug);
    site.pages = site.pages.filter((p) => p.slug !== targetSlug);
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, deletedSlug: targetSlug });
  });

  // 13. Granular Section CRUD & Reordering
  app.post('/api/headless/sites/:id/pages/:slug/sections', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const page = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    const body = req.body as Partial<SiteSection> & { index?: number };
    const def = COMPONENT_CATALOG.find((c) => c.type === body.type);
    if (!def) {
      res.status(400).json({ error: `Unknown section type "${String(body.type)}".` });
      return;
    }
    const base = def.createSection();
    const section: SiteSection = {
      ...base,
      ...body,
      id: typeof body.id === 'string' && body.id ? body.id : base.id,
      type: def.type,
      visible: body.visible !== false,
      items: Array.isArray(body.items) ? body.items : base.items,
    };
    if (typeof body.index === 'number' && body.index >= 0 && body.index <= page.sections.length) {
      page.sections.splice(body.index, 0, section);
    } else {
      page.sections.push(section);
    }
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.status(201).json({ ok: true, section, previewUrl: `/api/headless/preview/${site.id}/${page.slug}` });
  });

  app.patch('/api/headless/sites/:id/pages/:slug/sections/:sectionId', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const page = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    const sec = page.sections.find((s) => s.id === req.params.sectionId);
    if (!sec) {
      res.status(404).json({ error: 'Section not found.' });
      return;
    }
    const patch = req.body as Partial<SiteSection>;
    Object.assign(sec, patch, { id: sec.id });
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, section: sec });
  });

  app.delete('/api/headless/sites/:id/pages/:slug/sections/:sectionId', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const page = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    page.sections = page.sections.filter((s) => s.id !== req.params.sectionId);
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, deletedSectionId: req.params.sectionId });
  });

  app.post('/api/headless/sites/:id/pages/:slug/reorder', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const page = site.pages.find((p) => p.slug === sanitizeSlug(req.params.slug));
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    const body = req.body as { sectionIds?: string[] };
    if (!Array.isArray(body.sectionIds)) {
      res.status(400).json({ error: 'Field "sectionIds" must be an array of section IDs.' });
      return;
    }
    const byId = new Map(page.sections.map((s) => [s.id, s]));
    const reordered: SiteSection[] = [];
    for (const sid of body.sectionIds) {
      const found = byId.get(sid);
      if (found) {
        reordered.push(found);
        byId.delete(sid);
      }
    }
    for (const leftover of byId.values()) reordered.push(leftover);
    page.sections = reordered;
    site.updatedAt = new Date().toISOString();
    siteStore.set(site.id, site);
    saveStore(siteStore);
    res.json({ ok: true, order: page.sections.map((s) => s.id) });
  });

  // 14. Validate Spec
  app.post('/api/headless/validate', (req, res) => {
    const result = validateSitePayload(req.body);
    if (!result.ok) {
      res.status(400).json({ valid: false, error: result.error });
      return;
    }
    res.json({ valid: true, normalizedId: result.site.id, pageCount: result.site.pages.length });
  });

  // 15. Stateless Render
  app.post('/api/headless/render', (req, res) => {
    const body = req.body as {
      siteId?: string;
      templateId?: string;
      pageSlug?: string;
      project?: unknown;
    };

    let project: SiteProject | undefined;
    if (body.project) {
      const validated = validateSitePayload(body.project);
      if (!validated.ok) {
        res.status(400).json({ error: validated.error });
        return;
      }
      project = validated.site;
    } else if (typeof body.siteId === 'string') {
      if (!SAFE_ID_REGEX.test(body.siteId)) {
        res.status(400).json({ error: 'Invalid siteId.' });
        return;
      }
      project = siteStore.get(body.siteId);
    } else if (typeof body.templateId === 'string') {
      const tpl = TEMPLATE_BLUEPRINTS.find((t) => t.id === body.templateId);
      if (tpl) project = tpl.createProject();
    }

    if (!project) {
      res.status(404).json({ error: 'Provide a valid "project" object, "siteId", or "templateId".' });
      return;
    }

    const activeSlug = body.pageSlug ? sanitizeSlug(body.pageSlug) : project.pages[0]?.slug;
    res.json({
      siteName: project.siteName,
      activeSlug,
      pages: project.pages.map((p) => ({ title: p.title, slug: p.slug })),
      multiPageHtml: compileMultiPageHtml(project, activeSlug),
      singlePageHtml: compileSinglePageHtml(project, activeSlug),
    });
  });

  // 16. Export Next.js / React / HTML / JSON
  app.get('/api/headless/sites/:id/export', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    const format = String(req.query.format || 'html').toLowerCase();
    const pageSlug = typeof req.query.pageSlug === 'string' ? sanitizeSlug(req.query.pageSlug) : undefined;

    if (format === 'nextjs' || format === 'react') {
      const files = generateNextJsFiles(site);
      res.json({ siteId: site.id, format: 'nextjs-app-router-tsx', fileCount: files.length, files });
      return;
    }
    if (format === 'json') {
      res.json(site);
      return;
    }
    if (format === 'single') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(compileSinglePageHtml(site, pageSlug));
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(compileMultiPageHtml(site, pageSlug));
  });

  // 17. Sitemap
  app.get('/api/headless/sites/:id/sitemap', (req, res) => {
    const site = siteStore.get(req.params.id);
    if (!site) {
      res.status(404).json({ error: 'Site not found.' });
      return;
    }
    res.json({
      siteId: site.id,
      siteName: site.siteName,
      pages: site.pages.map((p) => ({
        title: p.title,
        slug: p.slug,
        showInNav: p.showInNav,
        previewUrl: `/api/headless/preview/${site.id}/${p.slug}`,
        sectionTypes: p.sections.map((s) => s.type),
      })),
    });
  });

  // 18. Live HTML Previews
  app.get('/api/headless/preview/:id', (req, res) => {
    const id = req.params.id;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).send('Invalid site id');
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).send('Site not found');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(compileMultiPageHtml(site, site.pages[0]?.slug));
  });

  app.get('/api/headless/preview/:id/:slug', (req, res) => {
    const { id, slug } = req.params;
    if (!SAFE_ID_REGEX.test(id)) {
      res.status(400).send('Invalid site id');
      return;
    }
    const site = siteStore.get(id);
    if (!site) {
      res.status(404).send('Site not found');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(compileMultiPageHtml(site, sanitizeSlug(slug)));
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SiteForge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
