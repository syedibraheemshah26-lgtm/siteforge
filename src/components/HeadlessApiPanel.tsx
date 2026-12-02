import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import type { SiteProject } from '../types/builder.ts';

interface HeadlessSiteSummary {
  id: string;
  siteName: string;
  tagline: string;
  aestheticId: string;
  mode: string;
  backgroundEffect?: string;
  pageCount: number;
  customComponentCount?: number;
  previewUrl: string;
  updatedAt: string;
}

interface HeadlessApiPanelProps {
  project: SiteProject;
  onSyncCurrent: () => Promise<void>;
  onLoadFromHeadless: (site: SiteProject) => void;
  syncing: boolean;
  lastSyncedUrl: string;
}

const HEADLESS_ENDPOINTS: Array<[string, string]> = [
  ['GET /api/headless/capabilities', 'Full manifest of 8 aesthetics, 10 gradient presets, 8 page presets, 7 background FX, 4 motion presets, 24 UI blocks, and 8 templates.'],
  ['GET /api/headless/tools', 'OpenAI / Gemini / MCP compatible JSON-schema tool declarations for autonomous agents.'],
  ['GET /api/headless/sites', 'List all stored multi-page projects with live preview URLs.'],
  ['GET /api/headless/sites/:id', 'Fetch complete SiteProject JSON blueprint.'],
  ['POST /api/headless/sites', 'Create or replace an entire multi-page SiteProject from JSON.'],
  ['POST /api/headless/sites/from-template', 'Instantiate a new site from any starter blueprint with optional aesthetic/brand overrides.'],
  ['POST /api/headless/sites/:id/clone', 'Fork an existing site project to a new ID for experimentation or A/B variants.'],
  ['DELETE /api/headless/sites/:id', 'Remove a site project from the headless store.'],
  ['PATCH /api/headless/sites/:id/tokens', 'Mutate theme, light/dark mode, multi-stop CSS/canvas gradients, backgroundEffect, intensity/speed, shader CSS/JS, and motionPreset.'],
  ['PATCH /api/headless/sites/:id/code', 'Update global customCss or customJs independently without re-sending pages.'],
  ['GET /api/headless/sites/:id/components', 'List all reusable custom HTML/CSS/JS components defined in the site.'],
  ['POST /api/headless/sites/:id/components', 'Create or update a reusable custom component and optionally insert it onto a page.'],
  ['DELETE /api/headless/sites/:id/components/:compId', 'Delete a reusable component and clean up page references.'],
  ['POST /api/headless/sites/:id/pages', 'Create any custom page (with optional pagePreset blueprint or custom sections) or append a UI block by SectionType.'],
  ['POST /api/headless/sites/:id/pages/reorder', 'Reorder pages in site navigation and sitemap by providing an ordered slugs array.'],
  ['POST /api/headless/sites/:id/pages/:slug/clone', 'Clone any existing page with all its sections into a new route slug.'],
  ['PATCH /api/headless/sites/:id/pages/:slug', 'Rename a page, update slug, toggle nav visibility, or edit SEO metadata.'],
  ['DELETE /api/headless/sites/:id/pages/:slug', 'Delete a page from a multi-page site (protects last remaining page).'],
  ['POST /api/headless/sites/:id/pages/:slug/sections', 'Insert a section block at a specific index with optional field overrides.'],
  ['PATCH /api/headless/sites/:id/pages/:slug/sections/:sectionId', 'Patch headings, items, visibility, or custom code on any block.'],
  ['DELETE /api/headless/sites/:id/pages/:slug/sections/:sectionId', 'Remove a block from a page.'],
  ['POST /api/headless/sites/:id/pages/:slug/reorder', 'Reorder all blocks on a page by orderedSectionIds array.'],
  ['POST /api/headless/validate', 'Dry-run schema validator returning normalized counts & structural checks.'],
  ['POST /api/headless/render', 'Stateless HTML5 compiler accepting a SiteProject payload or stored siteId.'],
  ['GET /api/headless/sites/:id/export?format=...', 'Export multi-page HTML, single-page HTML, Next.js App Router TSX bundle, or JSON.'],
  ['GET /api/headless/sites/:id/sitemap', 'Generate structured page routes & preview URLs for crawlers and agents.'],
  ['GET /api/headless/preview/:id(/:slug)', 'Serve live compiled HTML directly over HTTP for browsers and headless agents.'],
];

export function HeadlessApiPanel({
  project,
  onSyncCurrent,
  onLoadFromHeadless,
  syncing,
  lastSyncedUrl,
}: HeadlessApiPanelProps) {
  const [sites, setSites] = useState<HeadlessSiteSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [toolsPreview, setToolsPreview] = useState<string>('');

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const fetchSites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/headless/sites');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { sites: HeadlessSiteSummary[] };
      setSites(data.sites || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach headless API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSites();
  }, [fetchSites, lastSyncedUrl]);

  async function handleOpenSiteInStudio(id: string) {
    try {
      const res = await fetch(`/api/headless/sites/${encodeURIComponent(id)}`);
      if (!res.ok) return;
      const data = (await res.json()) as { site: SiteProject };
      if (data.site) {
        onLoadFromHeadless(data.site);
      }
    } catch {
      // Ignore transient error
    }
  }

  async function handleInspectTools() {
    try {
      const res = await fetch('/api/headless/tools');
      if (!res.ok) return;
      const data = await res.json();
      setToolsPreview(JSON.stringify(data, null, 2));
    } catch {
      // Ignore
    }
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Ignore
    }
  }

  const curlCreatePage = `curl -s -X POST ${origin}/api/headless/sites/${project.id}/pages \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Portfolio","slug":"work","pagePreset":"portfolio","showInNav":true}'`;
  const curlPatchFx = `curl -s -X PATCH ${origin}/api/headless/sites/${project.id}/tokens \\
  -H "Content-Type: application/json" \\
  -d '{"backgroundEffect":"starfield-3d","gradient":{"enabled":true,"type":"linear","angle":135,"stops":["#6366F1","#EC4899"],"applyToButtons":true,"applyToHeadings":true}}'`;
  const curlExportNext = `curl -s "${origin}/api/headless/sites/${project.id}/export?format=nextjs" | jq '.files[].path'`;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header & Sync Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#0d131f]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <span>Headless Agent Engine</span>
          </div>
          <h1 className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
            Full-Spectrum {HEADLESS_ENDPOINTS.length}-Endpoint Agent API &amp; Tool Manifest
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Agents can create unlimited custom pages from blueprints, reorder or clone routes, configure multi-stop gradients, 3D/shader tokens, author reusable modules, and export Next.js or HTML5.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleInspectTools}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>Inspect Tool Schema</span>
          </button>

          <button
            type="button"
            onClick={onSyncCurrent}
            disabled={syncing}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <CloudUpload className="h-4 w-4" aria-hidden="true" />
            <span>{syncing ? 'Publishing...' : `Publish "${project.siteName || 'Current Site'}"`}</span>
          </button>
        </div>
      </div>

      {lastSyncedUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
          <span>
            Live headless preview available at{' '}
            <code className="font-mono font-semibold">{lastSyncedUrl}</code>
          </span>
          <a
            href={lastSyncedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold underline"
          >
            <span>Open Live URL</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {toolsPreview && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d131f]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              GET /api/headless/tools Response
            </h2>
            <button
              type="button"
              onClick={() => setToolsPreview('')}
              className="cursor-pointer text-xs font-semibold text-slate-500 hover:underline"
            >
              Close
            </button>
          </div>
          <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
            {toolsPreview}
          </pre>
        </div>
      )}

      {/* Endpoints Reference */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d131f]">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          Headless Endpoints ({HEADLESS_ENDPOINTS.length})
        </h2>
        <div className="mt-4 max-h-[380px] divide-y divide-slate-200 overflow-y-auto pr-2 text-xs dark:divide-slate-800">
          {HEADLESS_ENDPOINTS.map(([route, desc]) => (
            <div key={route} className="grid grid-cols-1 gap-2 py-2.5 sm:grid-cols-[360px_1fr]">
              <code className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                {route}
              </code>
              <span className="text-slate-600 dark:text-slate-400">{desc}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Create Custom Page from Blueprint
              </span>
              <button
                type="button"
                onClick={() => copyText('page', curlCreatePage)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
              >
                {copiedKey === 'page' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'page' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
              {curlCreatePage}
            </pre>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Export Next.js TSX via API
              </span>
              <button
                type="button"
                onClick={() => copyText('next', curlExportNext)}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
              >
                {copiedKey === 'next' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'next' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
              {curlExportNext}
            </pre>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Mutate Multi-Stop Gradients &amp; Background FX
            </span>
            <button
              type="button"
              onClick={() => copyText('patchfx', curlPatchFx)}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
            >
              {copiedKey === 'patchfx' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'patchfx' ? 'Copied' : 'Copy Command'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
            {curlPatchFx}
          </pre>
        </div>
      </div>

      {/* Stored Headless Sites */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d131f]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Headless Site Store ({sites.length})
          </h2>
          <button
            type="button"
            onClick={fetchSites}
            disabled={loading}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sites.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{s.id}</span>
                  <span className="tabular-nums">
                    {s.pageCount} pages{s.backgroundEffect ? ` · ${s.backgroundEffect}` : ''}
                  </span>
                </div>
                <h3 className="font-display mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                  {s.siteName}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                  {s.tagline}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenSiteInStudio(s.id)}
                  className="min-h-[34px] cursor-pointer rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950"
                >
                  Open in Studio
                </button>
                <a
                  href={s.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <span>Live HTML</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={`/api/headless/sites/${encodeURIComponent(s.id)}/export?format=nextjs`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Download className="h-3 w-3" />
                  <span>Next.js JSON</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
