import { useState } from 'react';
import { Blocks, Check, Copy, Plus, Trash2 } from 'lucide-react';
import type { CustomComponent } from '../types/builder.ts';

interface ComponentsStudioPanelProps {
  components: CustomComponent[];
  activePageTitle: string;
  onAddComponent: (comp: CustomComponent) => void;
  onUpdateComponent: (id: string, patch: Partial<CustomComponent>) => void;
  onDeleteComponent: (id: string) => void;
  onInsertIntoActivePage: (componentId: string) => void;
}

function toPascalCase(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  return cleaned || 'CustomBlock';
}

export function ComponentsStudioPanel({
  components,
  activePageTitle,
  onAddComponent,
  onUpdateComponent,
  onDeleteComponent,
  onInsertIntoActivePage,
}: ComponentsStudioPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(components[0]?.id || '');
  const [viewReact, setViewReact] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const active = components.find((c) => c.id === selectedId) || components[0] || null;

  function handleCreateNew() {
    const id = `comp-${Date.now().toString(36)}`;
    const newComp: CustomComponent = {
      id,
      name: `Interactive Widget ${components.length + 1}`,
      description: 'Reusable self-contained HTML/CSS/JS module compiled to HTML5 & React TSX.',
      html: `<div class="sf-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px">
  <div>
    <p class="sf-eyebrow">Reusable Module</p>
    <h3 class="sf-h2" style="font-size:1.5rem">Custom Component Ready</h3>
    <p class="sf-card-desc">Edit this HTML, CSS, and JS in the Components tab and reuse it on any page.</p>
  </div>
  <button type="button" class="sf-btn sf-btn-primary" data-widget-ping>Test Action</button>
</div>`,
      css: `/* Automatically inherits active theme tokens (--accent, --surface, --border) */`,
      js: `document.querySelectorAll('[data-widget-ping]').forEach(function(btn) {
  if (btn.dataset.bound) return;
  btn.dataset.bound = '1';
  btn.addEventListener('click', function() {
    btn.textContent = 'Triggered!';
  });
});`,
    };
    onAddComponent(newComp);
    setSelectedId(id);
  }

  function generateReactSnippet(comp: CustomComponent): string {
    const name = toPascalCase(comp.name);
    return `'use client';

export function ${name}() {
  return (
    <div className="sf-container">
      <style>{\`${comp.css.replace(/`/g, '\\`')}\`}</style>
      <div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(comp.html)} }} />
    </div>
  );
}`;
  }

  async function copyReactSnippet(comp: CustomComponent) {
    try {
      await navigator.clipboard.writeText(generateReactSnippet(comp));
      setCopiedId(comp.id);
      window.setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  }

  const inputClass =
    'w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Reusable Components ({components.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Code independent widgets once and drop them on any page.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New Component</span>
        </button>
      </div>

      {/* Component Selector Chips */}
      {components.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {components.map((comp) => {
            const isSel = active?.id === comp.id;
            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedId(comp.id)}
                aria-pressed={isSel}
                className={`min-h-[34px] cursor-pointer rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  isSel
                    ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {comp.name}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 p-5 text-center dark:border-slate-700">
          <Blocks className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            No custom components yet
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Create a reusable interactive module above to use across pages and Next.js exports.
          </p>
        </div>
      )}

      {active && (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onInsertIntoActivePage(active.id)}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add to &ldquo;{activePageTitle}&rdquo;</span>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewReact((v) => !v)}
                className="min-h-[34px] cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                {viewReact ? 'Edit Source' : 'React .tsx'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteComponent(active.id);
                  const remaining = components.filter((c) => c.id !== active.id);
                  setSelectedId(remaining[0]?.id || '');
                }}
                aria-label={`Delete ${active.name}`}
                className="inline-flex min-h-[34px] cursor-pointer items-center rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-slate-900 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {viewReact ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  components/{toPascalCase(active.name)}.tsx
                </span>
                <button
                  type="button"
                  onClick={() => copyReactSnippet(active)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400"
                >
                  {copiedId === active.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === active.id ? 'Copied' : 'Copy TSX'}</span>
                </button>
              </div>
              <pre className="max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {generateReactSnippet(active)}
              </pre>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Component Name
                </label>
                <input
                  type="text"
                  value={active.name}
                  onChange={(e) => onUpdateComponent(active.id, { name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Description
                </label>
                <input
                  type="text"
                  value={active.description}
                  onChange={(e) => onUpdateComponent(active.id, { description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Component HTML
                </label>
                <textarea
                  rows={5}
                  value={active.html}
                  onChange={(e) => onUpdateComponent(active.id, { html: e.target.value })}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Component CSS
                </label>
                <textarea
                  rows={4}
                  value={active.css}
                  onChange={(e) => onUpdateComponent(active.id, { css: e.target.value })}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Component JavaScript (interactive logic)
                </label>
                <textarea
                  rows={4}
                  value={active.js}
                  onChange={(e) => onUpdateComponent(active.id, { js: e.target.value })}
                  className={`${inputClass} font-mono text-[11px]`}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
