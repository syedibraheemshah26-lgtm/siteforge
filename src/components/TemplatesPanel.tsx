import { Layers } from 'lucide-react';
import { TEMPLATE_BLUEPRINTS } from '../data/templates.ts';
import type { SiteProject, TemplateBlueprint } from '../types/builder.ts';

interface TemplatesPanelProps {
  currentSiteName: string;
  onApplyTemplate: (blueprint: TemplateBlueprint, keepCurrentTheme: boolean) => void;
}

export function TemplatesPanel({ onApplyTemplate }: TemplatesPanelProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
          Multi-Page Templates
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Load a complete multi-page website blueprint, or keep your active aesthetic and swap structure only.
        </p>
      </div>

      <div className="space-y-3">
        {TEMPLATE_BLUEPRINTS.map((tpl) => {
          const previewProject: SiteProject = tpl.createProject();
          return (
            <div
              key={tpl.id}
              className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{tpl.domain}</span>
                <span className="tabular-nums">{previewProject.pages.length} pages</span>
              </div>
              <h3 className="font-display mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                {tpl.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {tpl.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl, false)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Load Full Blueprint</span>
                </button>
                <button
                  type="button"
                  onClick={() => onApplyTemplate(tpl, true)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Keep Current Theme
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
