import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FilePlus2,
  Home,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { COMPONENT_CATALOG, KIT_LABELS } from '../data/componentCatalog.ts';
import { PAGE_PRESETS } from '../data/pagePresets.ts';
import { sanitizeSlug } from '../lib/siteEngine.ts';
import type {
  ComponentKit,
  CustomComponent,
  PagePresetId,
  SectionItem,
  SectionType,
  SitePage,
  SiteSection,
} from '../types/builder.ts';

export interface CreatePageInput {
  title: string;
  slug: string;
  presetId: PagePresetId;
  showInNav: boolean;
  description: string;
}

interface PagesAndBlocksPanelProps {
  pages: SitePage[];
  customComponents: CustomComponent[];
  activePageSlug: string;
  selectedSectionId: string | null;
  onSelectPage: (slug: string) => void;
  onAddPage: (input: CreatePageInput) => void;
  onUpdatePage: (slug: string, patch: Partial<SitePage>) => void;
  onMovePage: (slug: string, direction: 'up' | 'down') => void;
  onDuplicatePage: (slug: string) => void;
  onSetHomePage: (slug: string) => void;
  onDeletePage: (slug: string) => void;
  onSelectSection: (sectionId: string | null) => void;
  onAddSection: (type: SectionType) => void;
  onUpdateSection: (sectionId: string, patch: Partial<SiteSection>) => void;
  onMoveSection: (sectionId: string, direction: 'up' | 'down') => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
}

export function PagesAndBlocksPanel({
  pages,
  customComponents,
  activePageSlug,
  selectedSectionId,
  onSelectPage,
  onAddPage,
  onUpdatePage,
  onMovePage,
  onDuplicatePage,
  onSetHomePage,
  onDeletePage,
  onSelectSection,
  onAddSection,
  onUpdateSection,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
}: PagesAndBlocksPanelProps) {
  const [showCreatePageModal, setShowCreatePageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [newPagePreset, setNewPagePreset] = useState<PagePresetId>('about');
  const [newPageInNav, setNewPageInNav] = useState(true);
  const [newPageDesc, setNewPageDesc] = useState('');

  const [showPicker, setShowPicker] = useState(false);
  const [kitFilter, setKitFilter] = useState<ComponentKit | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activePage = pages.find((p) => p.slug === activePageSlug) || pages[0];
  const activePageIndex = pages.findIndex((p) => p.slug === activePage?.slug);
  const selectedSection = activePage?.sections.find((s) => s.id === selectedSectionId) || null;

  const filteredComponents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((comp) => {
      const kitMatch = kitFilter === 'all' || comp.kit === kitFilter;
      const textMatch =
        !q ||
        comp.name.toLowerCase().includes(q) ||
        comp.description.toLowerCase().includes(q);
      return kitMatch && textMatch;
    });
  }, [kitFilter, searchQuery]);

  function openNewPageModal() {
    const preset = PAGE_PRESETS[0];
    setNewPagePreset(preset.id);
    setNewPageTitle('');
    setNewPageSlug('');
    setSlugTouched(false);
    setNewPageInNav(true);
    setNewPageDesc('');
    setShowCreatePageModal(true);
  }

  function handleSelectPresetForNewPage(presetId: PagePresetId) {
    setNewPagePreset(presetId);
    const def = PAGE_PRESETS.find((p) => p.id === presetId);
    if (def && !newPageTitle.trim()) {
      setNewPageTitle(def.defaultTitle);
      if (!slugTouched) setNewPageSlug(def.defaultSlug);
    }
  }

  function handleCreatePageSubmit() {
    const presetDef = PAGE_PRESETS.find((p) => p.id === newPagePreset);
    const title = newPageTitle.trim() || presetDef?.defaultTitle || 'Custom Page';
    const slug = sanitizeSlug(newPageSlug.trim() || title);
    onAddPage({
      title,
      slug,
      presetId: newPagePreset,
      showInNav: newPageInNav,
      description: newPageDesc.trim(),
    });
    setShowCreatePageModal(false);
  }

  function updateSectionItem(
    section: SiteSection,
    itemId: string,
    patch: Partial<SectionItem>
  ) {
    const nextItems = section.items.map((it) =>
      it.id === itemId ? { ...it, ...patch } : it
    );
    onUpdateSection(section.id, { items: nextItems });
  }

  function addSectionItem(section: SiteSection) {
    const newItem: SectionItem = {
      id: `item-${Date.now().toString(36)}`,
      title: 'New Entry',
      subtitle: 'Subtitle',
      description: 'Concise description of this item or capability.',
      meta: '',
      span: 'normal',
    };
    onUpdateSection(section.id, { items: [...section.items, newItem] });
  }

  function removeSectionItem(section: SiteSection, itemId: string) {
    onUpdateSection(section.id, {
      items: section.items.filter((it) => it.id !== itemId),
    });
  }

  const inputClass =
    'w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-5">
      {/* Multi-Page Architecture Manager */}
      <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Site Pages ({pages.length})
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Build unlimited routes, reorder nav, or clone pages.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewPageModal}
            className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Page</span>
          </button>
        </div>

        {/* Ordered Page List */}
        <div className="space-y-1.5">
          {pages.map((page, idx) => {
            const active = page.slug === activePage?.slug;
            const isHome = idx === 0;
            return (
              <div
                key={page.id}
                className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/60 dark:border-blue-400 dark:bg-blue-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectPage(page.slug)}
                  className="min-w-0 flex-1 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                      {page.title}
                    </span>
                    {isHome && (
                      <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                        Home
                      </span>
                    )}
                    {!page.showInNav && (
                      <span className="text-[10px] text-slate-500">Hidden nav</span>
                    )}
                  </div>
                  <p className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    /{page.slug} · {page.sections.length} blocks
                  </p>
                </button>

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    title="Move page up in navigation"
                    aria-label={`Move ${page.title} up`}
                    disabled={idx === 0}
                    onClick={() => onMovePage(page.slug, 'up')}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Move page down in navigation"
                    aria-label={`Move ${page.title} down`}
                    disabled={idx === pages.length - 1}
                    onClick={() => onMovePage(page.slug, 'down')}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Duplicate page"
                    aria-label={`Duplicate ${page.title}`}
                    onClick={() => onDuplicatePage(page.slug)}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Page Settings */}
        {activePage && (
          <div className="mt-3 space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="active-page-title"
                  className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
                >
                  Page Title
                </label>
                <input
                  id="active-page-title"
                  type="text"
                  value={activePage.title}
                  onChange={(e) =>
                    onUpdatePage(activePage.slug, { title: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="active-page-slug"
                  className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
                >
                  URL Slug
                </label>
                <input
                  id="active-page-slug"
                  type="text"
                  value={activePage.slug}
                  onChange={(e) =>
                    onUpdatePage(activePage.slug, { slug: sanitizeSlug(e.target.value) })
                  }
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="active-page-desc"
                className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
              >
                Page Meta Description (SEO)
              </label>
              <input
                id="active-page-desc"
                type="text"
                value={activePage.description || ''}
                onChange={(e) =>
                  onUpdatePage(activePage.slug, { description: e.target.value })
                }
                placeholder="Brief summary for search engines & social sharing"
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={activePage.showInNav}
                  onChange={(e) =>
                    onUpdatePage(activePage.slug, { showInNav: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Show in header nav</span>
              </label>

              <div className="flex items-center gap-3">
                {activePageIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => onSetHomePage(activePage.slug)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Home className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Set Home</span>
                  </button>
                )}
                {pages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeletePage(activePage.slug)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section Stack for Active Page */}
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            Blocks on /{activePage?.slug} ({activePage?.sections.length || 0})
          </h2>
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Block</span>
          </button>
        </div>

        <div className="space-y-2">
          {activePage?.sections.map((sec, idx) => {
            const isSelected = sec.id === selectedSection?.id;
            const compDef = COMPONENT_CATALOG.find((c) => c.type === sec.type);
            const linkedComp =
              sec.type === 'custom-component-ref'
                ? customComponents.find((c) => c.id === sec.componentId)
                : undefined;

            return (
              <div
                key={sec.id}
                className={`rounded-lg border transition-colors ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40 dark:border-blue-400 dark:bg-blue-950/20'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectSection(isSelected ? null : sec.id)}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {compDef?.name || sec.type}
                    </p>
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                      {linkedComp
                        ? linkedComp.name
                        : sec.heading || sec.eyebrow || 'Untitled Block'}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      title="Move up"
                      aria-label="Move section up"
                      disabled={idx === 0}
                      onClick={() => onMoveSection(sec.id, 'up')}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      aria-label="Move section down"
                      disabled={idx === activePage.sections.length - 1}
                      onClick={() => onMoveSection(sec.id, 'down')}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title={sec.visible ? 'Hide section' : 'Show section'}
                      aria-label={sec.visible ? 'Hide section' : 'Show section'}
                      onClick={() => onUpdateSection(sec.id, { visible: !sec.visible })}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {sec.visible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-amber-600" />
                      )}
                    </button>
                    <button
                      type="button"
                      title="Duplicate section"
                      aria-label="Duplicate section"
                      onClick={() => onDuplicateSection(sec.id)}
                      className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete section"
                      aria-label="Delete section"
                      onClick={() => onDeleteSection(sec.id)}
                      className="rounded p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Section Editor */}
                {isSelected && (
                  <div className="space-y-3 border-t border-slate-200 p-3 dark:border-slate-800">
                    {sec.type === 'custom-component-ref' ? (
                      <div className="space-y-2">
                        <label
                          htmlFor={`comp-ref-${sec.id}`}
                          className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400"
                        >
                          Linked Reusable Component
                        </label>
                        <select
                          id={`comp-ref-${sec.id}`}
                          value={sec.componentId || ''}
                          onChange={(e) =>
                            onUpdateSection(sec.id, { componentId: e.target.value })
                          }
                          className={inputClass}
                        >
                          <option value="">Select a reusable component...</option>
                          {customComponents.map((cc) => (
                            <option key={cc.id} value={cc.id}>
                              {cc.name} ({cc.id})
                            </option>
                          ))}
                        </select>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Manage HTML, CSS, and JS for reusable components in the{' '}
                          <strong>Modules</strong> tab.
                        </p>
                      </div>
                    ) : sec.type === 'custom-code' ? (
                      <div className="space-y-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Block Label (Internal)
                          </label>
                          <input
                            type="text"
                            value={sec.heading || ''}
                            onChange={(e) =>
                              onUpdateSection(sec.id, { heading: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Custom HTML
                          </label>
                          <textarea
                            rows={6}
                            value={sec.customHtml || ''}
                            onChange={(e) =>
                              onUpdateSection(sec.id, { customHtml: e.target.value })
                            }
                            className={`${inputClass} font-mono`}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Scoped Custom CSS
                          </label>
                          <textarea
                            rows={5}
                            value={sec.customCss || ''}
                            onChange={(e) =>
                              onUpdateSection(sec.id, { customCss: e.target.value })
                            }
                            className={`${inputClass} font-mono`}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                              Eyebrow / Kicker
                            </label>
                            <input
                              type="text"
                              value={sec.eyebrow || ''}
                              onChange={(e) =>
                                onUpdateSection(sec.id, { eyebrow: e.target.value })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                              Primary CTA Label
                            </label>
                            <input
                              type="text"
                              value={sec.primaryCtaLabel || ''}
                              onChange={(e) =>
                                onUpdateSection(sec.id, { primaryCtaLabel: e.target.value })
                              }
                              placeholder="Optional"
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Heading
                          </label>
                          <input
                            type="text"
                            value={sec.heading || ''}
                            onChange={(e) =>
                              onUpdateSection(sec.id, { heading: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                            Subheading
                          </label>
                          <textarea
                            rows={2}
                            value={sec.subheading || ''}
                            onChange={(e) =>
                              onUpdateSection(sec.id, { subheading: e.target.value })
                            }
                            className={inputClass}
                          />
                        </div>

                        {(sec.primaryCtaLabel || sec.secondaryCtaLabel) && (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                Primary CTA Target (slug/url)
                              </label>
                              <input
                                type="text"
                                value={sec.primaryCtaTarget || ''}
                                onChange={(e) =>
                                  onUpdateSection(sec.id, { primaryCtaTarget: e.target.value })
                                }
                                placeholder="contact, pricing, tel:..."
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                Secondary CTA Label
                              </label>
                              <input
                                type="text"
                                value={sec.secondaryCtaLabel || ''}
                                onChange={(e) =>
                                  onUpdateSection(sec.id, { secondaryCtaLabel: e.target.value })
                                }
                                placeholder="Optional"
                                className={inputClass}
                              />
                            </div>
                          </div>
                        )}

                        {sec.type === 'editorial-prose' && (
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                              Body Prose (separate paragraphs with blank line)
                            </label>
                            <textarea
                              rows={5}
                              value={sec.body || ''}
                              onChange={(e) =>
                                onUpdateSection(sec.id, { body: e.target.value })
                              }
                              className={inputClass}
                            />
                          </div>
                        )}

                        {/* Items Editor */}
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                              Block Items ({sec.items.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => addSectionItem(sec)}
                              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                            >
                              <Plus className="h-3 w-3" /> Add Item
                            </button>
                          </div>

                          {sec.items.map((item, itemIdx) => (
                            <div
                              key={item.id}
                              className="space-y-2 rounded-md border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-950/50"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[11px] text-slate-500">
                                  Item 0{itemIdx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeSectionItem(sec, item.id)}
                                  className="cursor-pointer text-[11px] text-red-600 hover:underline dark:text-red-400"
                                >
                                  Remove
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) =>
                                    updateSectionItem(sec, item.id, { title: e.target.value })
                                  }
                                  placeholder="Title"
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  value={item.meta || ''}
                                  onChange={(e) =>
                                    updateSectionItem(sec, item.id, { meta: e.target.value })
                                  }
                                  placeholder="Price / Tag / Meta"
                                  className={inputClass}
                                />
                              </div>
                              <input
                                type="text"
                                value={item.subtitle || ''}
                                onChange={(e) =>
                                  updateSectionItem(sec, item.id, { subtitle: e.target.value })
                                }
                                placeholder="Subtitle / Role (optional)"
                                className={inputClass}
                              />
                              <textarea
                                rows={2}
                                value={item.description}
                                onChange={(e) =>
                                  updateSectionItem(sec, item.id, {
                                    description: e.target.value,
                                  })
                                }
                                placeholder="Description"
                                className={inputClass}
                              />
                              {(sec.type === 'bento-grid' || sec.type === 'spotlight-bento') && (
                                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                                  <input
                                    type="checkbox"
                                    checked={item.span === 'wide'}
                                    onChange={(e) =>
                                      updateSectionItem(sec, item.id, {
                                        span: e.target.checked ? 'wide' : 'normal',
                                      })
                                    }
                                  />
                                  <span>Span 2 columns (Wide Bento tile)</span>
                                </label>
                              )}
                              {sec.type === 'pricing-tiers' && (
                                <input
                                  type="text"
                                  value={(item.features || []).join(', ')}
                                  onChange={(e) =>
                                    updateSectionItem(sec, item.id, {
                                      features: e.target.value
                                        .split(',')
                                        .map((s) => s.trim())
                                        .filter(Boolean),
                                    })
                                  }
                                  placeholder="Comma-separated features"
                                  className={inputClass}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create New Page Modal with Starter Blueprints */}
      {showCreatePageModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create New Page"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1623]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Create Multi-Page Route
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add any custom page with a pre-built layout or blank canvas. Every page inherits your active theme, gradients, and FX.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close create page dialog"
                onClick={() => setShowCreatePageModal(false)}
                className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-page-title-input"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Page Title
                  </label>
                  <input
                    id="new-page-title-input"
                    type="text"
                    value={newPageTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewPageTitle(val);
                      if (!slugTouched) {
                        setNewPageSlug(val ? sanitizeSlug(val) : '');
                      }
                    }}
                    placeholder="e.g. Portfolio, About, Services"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-page-slug-input"
                    className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    URL Path Slug
                  </label>
                  <input
                    id="new-page-slug-input"
                    type="text"
                    value={newPageSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setNewPageSlug(sanitizeSlug(e.target.value));
                    }}
                    placeholder="portfolio"
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-page-desc-input"
                  className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  SEO Meta Description (optional)
                </label>
                <input
                  id="new-page-desc-input"
                  type="text"
                  value={newPageDesc}
                  onChange={(e) => setNewPageDesc(e.target.value)}
                  placeholder="Describe this page for search engines and social shares"
                  className={inputClass}
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={newPageInNav}
                  onChange={(e) => setNewPageInNav(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Include in site header navigation automatically</span>
              </label>

              <div>
                <span className="mb-2 block text-xs font-bold text-slate-800 dark:text-slate-200">
                  Starter Page Blueprint
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PAGE_PRESETS.map((preset) => {
                    const active = newPagePreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPresetForNewPage(preset.id)}
                        aria-pressed={active}
                        className={`flex cursor-pointer flex-col rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/30'
                            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/60'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {preset.name}
                        </span>
                        <span className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                          {preset.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowCreatePageModal(false)}
                className="min-h-[38px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreatePageSubmit}
                className="min-h-[38px] cursor-pointer rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400"
              >
                Create Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UI Component Library Picker Modal */}
      {showPicker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="UI Component Library"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0f1623]">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  UI Component Library
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {COMPONENT_CATALOG.length} modular blocks including 3D WebGL scenes, interactive tabs, spotlights, and reusable modules.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close component library"
                onClick={() => setShowPicker(false)}
                className="cursor-pointer rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setKitFilter('all')}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold ${
                      kitFilter === 'all'
                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    All ({COMPONENT_CATALOG.length})
                  </button>
                  {(Object.keys(KIT_LABELS) as ComponentKit[]).map((kit) => (
                    <button
                      key={kit}
                      type="button"
                      onClick={() => setKitFilter(kit)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold ${
                        kitFilter === kit
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {KIT_LABELS[kit]}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter blocks..."
                    className="min-h-[34px] w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 text-xs text-slate-900 sm:w-44 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 overflow-y-auto p-5 sm:grid-cols-2">
              {filteredComponents.map((comp) => (
                <button
                  key={comp.type}
                  type="button"
                  onClick={() => {
                    onAddSection(comp.type);
                    setShowPicker(false);
                  }}
                  className="flex cursor-pointer flex-col items-start justify-between rounded-lg border border-slate-200 bg-white p-4 text-left transition-colors hover:border-blue-600 hover:bg-blue-50/30 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-blue-400 dark:hover:bg-blue-950/20"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      {KIT_LABELS[comp.kit]}
                    </span>
                    <h4 className="font-display mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {comp.name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {comp.description}
                    </p>
                  </div>
                  <span className="mt-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    + Insert block
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
