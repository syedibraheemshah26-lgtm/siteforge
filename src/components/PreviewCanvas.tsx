import type { MouseEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { AESTHETIC_PRESETS } from '../data/aesthetics.ts';
import type { SiteProject } from '../types/builder.ts';

export type ViewportWidth = 'desktop' | 'tablet' | 'mobile';

interface PreviewCanvasProps {
  project: SiteProject;
  activePageSlug: string;
  viewport: ViewportWidth;
  compiledHtml: string;
  previewBlobUrl: string;
  copied: boolean;
  onSelectPage: (slug: string) => void;
  onChangeViewport: (vp: ViewportWidth) => void;
  onCopyHtml: () => void;
  onDownloadHtml: () => void;
  onOpenNewTabClick: (e: MouseEvent<HTMLAnchorElement>) => void;
}

export function PreviewCanvas({
  project,
  activePageSlug,
  viewport,
  compiledHtml,
  previewBlobUrl,
  copied,
  onSelectPage,
  onChangeViewport,
  onCopyHtml,
  onDownloadHtml,
  onOpenNewTabClick,
}: PreviewCanvasProps) {
  const isNameMissing = !project.siteName.trim();
  const aesthetic = AESTHETIC_PRESETS[project.tokens.aestheticId];

  const frameWidthClass =
    viewport === 'mobile'
      ? 'w-[375px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-full';

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* Preview Toolbar */}
      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d131f]">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Active Page Switcher */}
            <div className="flex items-center gap-2">
              <label
                htmlFor="preview-page-select"
                className="text-xs font-semibold text-slate-600 dark:text-slate-400"
              >
                Page
              </label>
              <select
                id="preview-page-select"
                value={activePageSlug}
                onChange={(e) => onSelectPage(e.target.value)}
                className="min-h-[36px] cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {project.pages.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.title} (/{p.slug})
                  </option>
                ))}
              </select>
            </div>

            {/* Responsive Viewport Switcher */}
            <div
              role="group"
              aria-label="Viewport size"
              className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-900"
            >
              {(
                [
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'tablet', label: 'Tablet', icon: Tablet },
                  { id: 'mobile', label: '375px', icon: Smartphone },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeViewport(id)}
                  aria-pressed={viewport === id}
                  className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    viewport === id
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Export Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCopyHtml}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Copied HTML</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy HTML</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .html</span>
            </button>

            <a
              href={previewBlobUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onOpenNewTabClick}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open preview in new tab</span>
            </a>
          </div>
        </div>

        {isNameMissing && (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add a Site / Brand Name under Brand &amp; Site before exporting.</span>
          </p>
        )}
      </div>

      {/* Live Sandboxed Preview Frame */}
      <div className="flex flex-col items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-2 sm:p-4 dark:border-slate-800 dark:bg-[#070a12]">
        <div
          className={`${frameWidthClass} overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm transition-all duration-200 dark:border-slate-700`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-900">
            <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
              {project.id}.site/{activePageSlug === 'index' ? '' : activePageSlug}
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-slate-400">
              {aesthetic.name} · {project.tokens.mode}
            </span>
          </div>

          <iframe
            title="SiteForge Live Multi-Page Preview"
            srcDoc={compiledHtml}
            sandbox="allow-scripts allow-forms allow-popups"
            className="h-[72vh] min-h-[540px] w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
