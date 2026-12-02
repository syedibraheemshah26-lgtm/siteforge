import { CloudUpload } from 'lucide-react';

export type WorkspaceView = 'visual' | 'code' | 'headless';

interface StudioTopBarProps {
  activeView: WorkspaceView;
  syncing: boolean;
  onChangeView: (view: WorkspaceView) => void;
  onSyncHeadless: () => void;
}

export function StudioTopBar({
  activeView,
  syncing,
  onChangeView,
  onSyncHeadless,
}: StudioTopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d131f]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onChangeView('visual')}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-left text-lg font-bold tracking-tight text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-slate-100"
        >
          SiteForge Preview
        </button>

        <nav
          aria-label="Studio workspace views"
          className="flex items-center gap-5 text-sm font-medium sm:gap-7"
        >
          <button
            type="button"
            onClick={() => onChangeView('visual')}
            aria-current={activeView === 'visual' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer whitespace-nowrap py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              activeView === 'visual'
                ? 'font-semibold text-slate-900 underline decoration-2 underline-offset-8 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Visual Studio
          </button>
          <button
            type="button"
            onClick={() => onChangeView('code')}
            aria-current={activeView === 'code' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer whitespace-nowrap py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              activeView === 'code'
                ? 'font-semibold text-slate-900 underline decoration-2 underline-offset-8 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Code Studio
          </button>
          <button
            type="button"
            onClick={() => onChangeView('headless')}
            aria-current={activeView === 'headless' ? 'page' : undefined}
            className={`shrink-0 cursor-pointer whitespace-nowrap py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${
              activeView === 'headless'
                ? 'font-semibold text-slate-900 underline decoration-2 underline-offset-8 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Headless API
          </button>
        </nav>

        <div className="hidden shrink-0 sm:block">
          <button
            type="button"
            onClick={onSyncHeadless}
            disabled={syncing}
            className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <CloudUpload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{syncing ? 'Publishing...' : 'Publish to Headless'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
