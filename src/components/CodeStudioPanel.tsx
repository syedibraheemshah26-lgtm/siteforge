import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, Code2, Copy, Download } from 'lucide-react';
import { generateNextJsFiles } from '../lib/frameworkExporter.ts';
import type { SiteProject } from '../types/builder.ts';

type CodeTab = 'css' | 'js' | 'nextjs' | 'json' | 'html';

interface CodeStudioPanelProps {
  project: SiteProject;
  compiledHtml: string;
  onUpdateProject: (patch: Partial<SiteProject>) => void;
  onReplaceProject: (next: SiteProject) => void;
}

export function CodeStudioPanel({
  project,
  compiledHtml,
  onUpdateProject,
  onReplaceProject,
}: CodeStudioPanelProps) {
  const [tab, setTab] = useState<CodeTab>('css');
  const [jsonDraft, setJsonDraft] = useState(() => JSON.stringify(project, null, 2));
  const [jsonError, setJsonError] = useState<string>('');
  const [jsonSaved, setJsonSaved] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  const nextFiles = useMemo(() => generateNextJsFiles(project), [project]);
  const [selectedNextPath, setSelectedNextPath] = useState<string>(
    () => nextFiles[0]?.path || 'app/page.tsx'
  );

  const activeNextFile =
    nextFiles.find((f) => f.path === selectedNextPath) || nextFiles[0];

  useEffect(() => {
    setJsonDraft(JSON.stringify(project, null, 2));
  }, [project]);

  function handleApplyJson() {
    try {
      const parsed = JSON.parse(jsonDraft) as SiteProject;
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        !Array.isArray(parsed.pages) ||
        parsed.pages.length === 0
      ) {
        setJsonError('Blueprint JSON must include a non-empty "pages" array and "siteName".');
        return;
      }
      setJsonError('');
      onReplaceProject(parsed);
      setJsonSaved(true);
      window.setTimeout(() => setJsonSaved(false), 1800);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
    }
  }

  async function copyContent(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  }

  function downloadFile(fileName: string, content: string, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <section
      aria-label="Code Studio and Framework Exporter"
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d131f]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Code Studio
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            CSS, JS, Next.js / React TSX, JSON &amp; HTML5
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {(
            [
              { id: 'css', label: 'Global CSS' },
              { id: 'js', label: 'Custom JS' },
              { id: 'nextjs', label: 'Next.js / React' },
              { id: 'json', label: 'Site JSON' },
              { id: 'html', label: 'Compiled HTML' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[32px] cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {tab === 'css' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Override or extend any style across all pages. Available tokens:{' '}
              <code className="font-mono text-blue-600 dark:text-blue-400">
                --bg, --surface, --text, --muted, --accent, --radius-card, --font-display
              </code>
              .
            </p>
            <textarea
              rows={16}
              value={project.customCss}
              onChange={(e) => onUpdateProject({ customCss: e.target.value })}
              placeholder={`.sf-hero {\n  /* Example: add subtle gradient glow */\n}`}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        )}

        {tab === 'js' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Runs inside the sandboxed preview iframe and exported multi-page HTML bundle.
            </p>
            <textarea
              rows={16}
              value={project.customJs}
              onChange={(e) => onUpdateProject({ customJs: e.target.value })}
              placeholder={`/* Optional interactive JavaScript */`}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        )}

        {tab === 'nextjs' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Generated Next.js App Router &amp; React TypeScript project ({nextFiles.length} files), including reusable custom components.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {activeNextFile && (
                  <button
                    type="button"
                    onClick={() => copyContent('nextfile', activeNextFile.content)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {copiedKey === 'nextfile' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedKey === 'nextfile' ? 'Copied File' : 'Copy File'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `${project.id || 'site'}-nextjs-bundle.json`,
                      JSON.stringify({ siteId: project.id, files: nextFiles }, null, 2),
                      'application/json'
                    )
                  }
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Next.js Bundle</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-[230px_minmax(0,1fr)]">
              <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
                {nextFiles.map((file) => {
                  const active = activeNextFile?.path === file.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedNextPath(file.path)}
                      className={`min-h-[34px] cursor-pointer truncate rounded-md px-2.5 py-1.5 text-left font-mono text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {file.path}
                    </button>
                  );
                })}
              </div>

              {activeNextFile && (
                <pre className="max-h-[420px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                  {activeNextFile.content}
                </pre>
              )}
            </div>
          </div>
        )}

        {tab === 'json' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Full multi-page blueprint schema. Edit programmatically or paste JSON from an agent.
              </p>
              <button
                type="button"
                onClick={handleApplyJson}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950"
              >
                {jsonSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Applied</span>
                  </>
                ) : (
                  <span>Apply JSON Blueprint</span>
                )}
              </button>
            </div>
            {jsonError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{jsonError}</span>
              </div>
            )}
            <textarea
              rows={18}
              value={jsonDraft}
              onChange={(e) => setJsonDraft(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
        )}

        {tab === 'html' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Self-contained multi-page HTML5 output ready for any static host.
              </p>
              <button
                type="button"
                onClick={() => copyContent('html', compiledHtml)}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {copiedKey === 'html' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === 'html' ? 'Copied' : 'Copy HTML'}</span>
              </button>
            </div>
            <pre className="max-h-[460px] overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {compiledHtml}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
