import { AlertCircle } from 'lucide-react';
import type { SiteProject } from '../types/builder.ts';

interface SiteSettingsPanelProps {
  project: SiteProject;
  onUpdateProject: (patch: Partial<SiteProject>) => void;
}

export function SiteSettingsPanel({ project, onUpdateProject }: SiteSettingsPanelProps) {
  const inputClass =
    'w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  const isNameMissing = !project.siteName.trim();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
          Brand &amp; Global Site Settings
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Shared across your navigation header, contact blocks, and footer on every page.
        </p>
      </div>

      <div>
        <label
          htmlFor="global-site-name"
          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Site / Brand Name
        </label>
        <input
          id="global-site-name"
          type="text"
          value={project.siteName}
          onChange={(e) => onUpdateProject({ siteName: e.target.value })}
          placeholder="e.g. Vektor Cloud"
          aria-invalid={isNameMissing}
          className={`${inputClass} ${isNameMissing ? 'border-red-600 dark:border-red-500' : ''}`}
        />
        {isNameMissing && (
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Brand name is required for exporting.</span>
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="global-tagline"
          className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Global Description / Tagline
        </label>
        <textarea
          id="global-tagline"
          rows={2}
          value={project.tagline}
          onChange={(e) => onUpdateProject({ tagline: e.target.value })}
          className={`${inputClass} min-h-[68px] resize-y`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="global-phone"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Phone
          </label>
          <input
            id="global-phone"
            type="tel"
            value={project.contactPhone}
            onChange={(e) => onUpdateProject({ contactPhone: e.target.value })}
            placeholder="+92 300 5184920"
            className={`${inputClass} tabular-nums`}
          />
        </div>

        <div>
          <label
            htmlFor="global-email"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Contact Email
          </label>
          <input
            id="global-email"
            type="email"
            value={project.contactEmail}
            onChange={(e) => onUpdateProject({ contactEmail: e.target.value })}
            placeholder="hello@example.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="global-address"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Area / Street
          </label>
          <input
            id="global-address"
            type="text"
            value={project.address}
            onChange={(e) => onUpdateProject({ address: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="global-city"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            City
          </label>
          <input
            id="global-city"
            type="text"
            value={project.city}
            onChange={(e) => onUpdateProject({ city: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
        <div>
          <label
            htmlFor="global-cta-label"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Top Bar CTA Label
          </label>
          <input
            id="global-cta-label"
            type="text"
            value={project.primaryCtaLabel}
            onChange={(e) => onUpdateProject({ primaryCtaLabel: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="global-cta-target"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Top Bar CTA Target
          </label>
          <input
            id="global-cta-target"
            type="text"
            value={project.primaryCtaTarget}
            onChange={(e) => onUpdateProject({ primaryCtaTarget: e.target.value })}
            placeholder="contact, pricing, or tel:..."
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
