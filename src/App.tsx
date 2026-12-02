import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { CodeStudioPanel } from './components/CodeStudioPanel.tsx';
import { ComponentsStudioPanel } from './components/ComponentsStudioPanel.tsx';
import { HeadlessApiPanel } from './components/HeadlessApiPanel.tsx';
import { type CreatePageInput, PagesAndBlocksPanel } from './components/PagesAndBlocksPanel.tsx';
import { PreviewCanvas, type ViewportWidth } from './components/PreviewCanvas.tsx';
import { SiteSettingsPanel } from './components/SiteSettingsPanel.tsx';
import { StudioTopBar, type WorkspaceView } from './components/StudioTopBar.tsx';
import { TemplatesPanel } from './components/TemplatesPanel.tsx';
import { ThemesAndDesignPanel } from './components/ThemesAndDesignPanel.tsx';
import { AESTHETIC_PRESETS, DEFAULT_GRADIENT } from './data/aesthetics.ts';
import { getComponentDef } from './data/componentCatalog.ts';
import { getPagePreset } from './data/pagePresets.ts';
import { TEMPLATE_BLUEPRINTS } from './data/templates.ts';
import { compileMultiPageHtml, sanitizeSlug, slugifyName } from './lib/siteEngine.ts';
import type {
  AestheticId,
  CustomComponent,
  DesignTokens,
  SectionType,
  SitePage,
  SiteProject,
  SiteSection,
  TemplateBlueprint,
} from './types/builder.ts';

const STORAGE_KEY = 'siteforge_studio_v2';

type InspectorTab = 'blocks' | 'components' | 'design' | 'templates' | 'brand';

function normalizeProject(raw: Partial<SiteProject>): SiteProject {
  const fallback = TEMPLATE_BLUEPRINTS[0].createProject();
  return {
    ...fallback,
    ...raw,
    tokens: {
      ...fallback.tokens,
      ...(raw.tokens || {}),
      gradient: {
        ...DEFAULT_GRADIENT,
        ...(raw.tokens?.gradient || {}),
      },
    },
    customComponents: Array.isArray(raw.customComponents) ? raw.customComponents : [],
    pages: Array.isArray(raw.pages) && raw.pages.length > 0 ? raw.pages : fallback.pages,
  };
}

function loadInitialProject(): SiteProject {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteProject>;
      if (
        parsed &&
        typeof parsed.siteName === 'string' &&
        Array.isArray(parsed.pages) &&
        parsed.pages.length > 0 &&
        parsed.tokens
      ) {
        return normalizeProject(parsed);
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return TEMPLATE_BLUEPRINTS[0].createProject();
}

export default function App() {
  const [project, setProject] = useState<SiteProject>(() => loadInitialProject());
  const [activeView, setActiveView] = useState<WorkspaceView>('visual');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('blocks');
  const [activePageSlug, setActivePageSlug] = useState<string>(
    () => project.pages[0]?.slug || 'index'
  );
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    () => project.pages[0]?.sections[0]?.id || null
  );
  const [viewport, setViewport] = useState<ViewportWidth>('desktop');
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedUrl, setLastSyncedUrl] = useState('');
  const [statusNotice, setStatusNotice] = useState('');

  const copyTimerRef = useRef<number | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  // Ensure activePageSlug stays valid when pages change
  useEffect(() => {
    if (!project.pages.some((p) => p.slug === activePageSlug)) {
      const first = project.pages[0];
      if (first) {
        setActivePageSlug(first.slug);
        setSelectedSectionId(first.sections[0]?.id || null);
      }
    }
  }, [project.pages, activePageSlug]);

  // Sync Tailwind dark class with site mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', project.tokens.mode === 'dark');
  }, [project.tokens.mode]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // Ignore storage quota errors
    }
  }, [project]);

  // Listen for internal multi-page navigation inside the sandboxed preview iframe
  useEffect(() => {
    function handleMessage(e: MessageEvent) {
      if (
        e.data &&
        typeof e.data === 'object' &&
        e.data.type === 'siteforge-navigate' &&
        typeof e.data.slug === 'string'
      ) {
        const matched = project.pages.find((p) => p.slug === e.data.slug);
        if (matched) {
          setActivePageSlug(matched.slug);
          setSelectedSectionId(matched.sections[0]?.id || null);
        }
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [project.pages]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  function flashNotice(msg: string) {
    setStatusNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setStatusNotice(''), 3000);
  }

  const studioPreviewHtml = useMemo(
    () => compileMultiPageHtml(project, activePageSlug, { notifyParentOnNavigate: true }),
    [project, activePageSlug]
  );

  const exportHtml = useMemo(
    () => compileMultiPageHtml(project, activePageSlug, { notifyParentOnNavigate: false }),
    [project, activePageSlug]
  );

  const [previewBlobUrl, setPreviewBlobUrl] = useState('');

  useEffect(() => {
    const blob = new Blob([exportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    setPreviewBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [exportHtml]);

  function updateProject(patch: Partial<SiteProject>) {
    setProject((prev) => ({
      ...prev,
      ...patch,
      id:
        patch.siteName && prev.id === slugifyName(prev.siteName)
          ? slugifyName(patch.siteName)
          : patch.id || prev.id,
      updatedAt: new Date().toISOString(),
    }));
  }

  function updateTokens(patch: Partial<DesignTokens>) {
    setProject((prev) => ({
      ...prev,
      tokens: { ...prev.tokens, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }

  function applyAesthetic(aestheticId: AestheticId) {
    const preset = AESTHETIC_PRESETS[aestheticId];
    setProject((prev) => ({
      ...prev,
      tokens: {
        ...prev.tokens,
        aestheticId,
        mode: preset.defaultMode,
        accentOverride: '',
        fontPairingId: preset.defaultFontPairingId,
        radiusScale: preset.defaultRadius,
        surfaceStyle: preset.defaultSurface,
        density: preset.defaultDensity,
        backdropPattern: preset.defaultPattern,
        backgroundEffect: preset.defaultBackgroundEffect,
        motionPreset: preset.defaultMotionPreset,
      },
      updatedAt: new Date().toISOString(),
    }));
  }

  function applyTemplate(blueprint: TemplateBlueprint, keepCurrentTheme: boolean) {
    const fresh = blueprint.createProject();
    setProject((prev) => ({
      ...fresh,
      tokens: keepCurrentTheme ? prev.tokens : fresh.tokens,
    }));
    setActivePageSlug(fresh.pages[0]?.slug || 'index');
    setSelectedSectionId(fresh.pages[0]?.sections[0]?.id || null);
    flashNotice(`Loaded template: ${blueprint.name}`);
  }

  function handleSelectPage(slug: string) {
    setActivePageSlug(slug);
    const page = project.pages.find((p) => p.slug === slug);
    setSelectedSectionId(page?.sections[0]?.id || null);
  }

  function handleAddPage(input: CreatePageInput) {
    const baseSlug = sanitizeSlug(input.slug || input.title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (project.pages.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    const presetDef = getPagePreset(input.presetId);
    const sections = presetDef.createSections(project.siteName || 'Studio', input.title);

    const newPage: SitePage = {
      id: `page-${Date.now().toString(36)}`,
      title: input.title,
      slug: uniqueSlug,
      showInNav: input.showInNav,
      description: input.description || `${input.title} — ${project.siteName}`,
      sections,
    };

    setProject((prev) => ({
      ...prev,
      pages: [...prev.pages, newPage],
      updatedAt: new Date().toISOString(),
    }));
    setActivePageSlug(uniqueSlug);
    setSelectedSectionId(sections[0]?.id || null);
    flashNotice(`Created page /${uniqueSlug}`);
  }

  function handleUpdatePage(slug: string, patch: Partial<SitePage>) {
    setProject((prev) => {
      const nextPages = prev.pages.map((p) =>
        p.slug === slug ? { ...p, ...patch } : p
      );
      return { ...prev, pages: nextPages, updatedAt: new Date().toISOString() };
    });
    if (patch.slug && patch.slug !== slug) {
      setActivePageSlug(patch.slug);
    }
  }

  function handleMovePage(slug: string, direction: 'up' | 'down') {
    setProject((prev) => {
      const idx = prev.pages.findIndex((p) => p.slug === slug);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.pages.length) return prev;
      const copy = [...prev.pages];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return { ...prev, pages: copy, updatedAt: new Date().toISOString() };
    });
  }

  function handleSetHomePage(slug: string) {
    setProject((prev) => {
      const idx = prev.pages.findIndex((p) => p.slug === slug);
      if (idx <= 0) return prev;
      const copy = [...prev.pages];
      const [moved] = copy.splice(idx, 1);
      copy.unshift(moved);
      return { ...prev, pages: copy, updatedAt: new Date().toISOString() };
    });
    flashNotice(`Set "${slug}" as first / Home page.`);
  }

  function handleDuplicatePage(slug: string) {
    const source = project.pages.find((p) => p.slug === slug);
    if (!source) return;
    let uniqueSlug = `${source.slug}-copy`;
    let counter = 2;
    while (project.pages.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${source.slug}-copy-${counter++}`;
    }
    const clone: SitePage = {
      ...JSON.parse(JSON.stringify(source)),
      id: `page-${Date.now().toString(36)}`,
      title: `${source.title} Copy`,
      slug: uniqueSlug,
    };
    setProject((prev) => ({
      ...prev,
      pages: [...prev.pages, clone],
      updatedAt: new Date().toISOString(),
    }));
    setActivePageSlug(uniqueSlug);
    setSelectedSectionId(clone.sections[0]?.id || null);
    flashNotice(`Duplicated /${source.slug} to /${uniqueSlug}`);
  }

  function handleDeletePage(slug: string) {
    if (project.pages.length <= 1) return;
    setProject((prev) => {
      const remaining = prev.pages.filter((p) => p.slug !== slug);
      return { ...prev, pages: remaining, updatedAt: new Date().toISOString() };
    });
  }

  function mutateActivePageSections(updater: (sections: SiteSection[]) => SiteSection[]) {
    setProject((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        p.slug === activePageSlug ? { ...p, sections: updater(p.sections) } : p
      ),
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleAddSection(type: SectionType) {
    const newSec = getComponentDef(type).createSection();
    if (type === 'custom-component-ref' && project.customComponents.length > 0) {
      newSec.componentId = project.customComponents[0].id;
    }
    mutateActivePageSections((secs) => [...secs, newSec]);
    setSelectedSectionId(newSec.id);
  }

  function handleUpdateSection(sectionId: string, patch: Partial<SiteSection>) {
    mutateActivePageSections((secs) =>
      secs.map((s) => (s.id === sectionId ? { ...s, ...patch } : s))
    );
  }

  function handleMoveSection(sectionId: string, direction: 'up' | 'down') {
    mutateActivePageSections((secs) => {
      const idx = secs.findIndex((s) => s.id === sectionId);
      if (idx === -1) return secs;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= secs.length) return secs;
      const copy = [...secs];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  }

  function handleDuplicateSection(sectionId: string) {
    mutateActivePageSections((secs) => {
      const idx = secs.findIndex((s) => s.id === sectionId);
      if (idx === -1) return secs;
      const source = secs[idx];
      const clone: SiteSection = {
        ...JSON.parse(JSON.stringify(source)),
        id: `sec-${Date.now().toString(36)}`,
      };
      const copy = [...secs];
      copy.splice(idx + 1, 0, clone);
      setSelectedSectionId(clone.id);
      return copy;
    });
  }

  function handleDeleteSection(sectionId: string) {
    mutateActivePageSections((secs) => secs.filter((s) => s.id !== sectionId));
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null);
    }
  }

  function handleAddCustomComponent(comp: CustomComponent) {
    setProject((prev) => ({
      ...prev,
      customComponents: [...prev.customComponents, comp],
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleUpdateCustomComponent(id: string, patch: Partial<CustomComponent>) {
    setProject((prev) => ({
      ...prev,
      customComponents: prev.customComponents.map((c) =>
        c.id === id ? { ...c, ...patch } : c
      ),
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleDeleteCustomComponent(id: string) {
    setProject((prev) => ({
      ...prev,
      customComponents: prev.customComponents.filter((c) => c.id !== id),
      pages: prev.pages.map((p) => ({
        ...p,
        sections: p.sections.filter(
          (s) => !(s.type === 'custom-component-ref' && s.componentId === id)
        ),
      })),
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleInsertCustomComponentIntoPage(componentId: string) {
    const newSec = getComponentDef('custom-component-ref').createSection();
    newSec.componentId = componentId;
    const comp = project.customComponents.find((c) => c.id === componentId);
    if (comp) newSec.heading = comp.name;
    mutateActivePageSections((secs) => [...secs, newSec]);
    setSelectedSectionId(newSec.id);
    flashNotice(`Inserted "${comp?.name || 'Component'}" onto ${activePageSlug}`);
  }

  function validateSiteReady(): boolean {
    if (!project.siteName.trim()) {
      setActiveView('visual');
      setInspectorTab('brand');
      flashNotice('Enter a Site / Brand Name before exporting.');
      return false;
    }
    return true;
  }

  async function handleCopyHtml() {
    if (!validateSiteReady()) return;
    try {
      await navigator.clipboard.writeText(exportHtml);
      setCopied(true);
      flashNotice('Multi-page HTML copied to clipboard.');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      flashNotice('Clipboard restricted — use Download .html instead.');
    }
  }

  function handleDownloadHtml() {
    if (!validateSiteReady()) return;
    const fileName = `${slugifyName(project.siteName)}.html`;
    const blob = new Blob([exportHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flashNotice(`Downloaded ${fileName}.`);
  }

  function handleOpenNewTabClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!validateSiteReady()) {
      e.preventDefault();
    }
  }

  async function handleSyncHeadless() {
    if (!validateSiteReady()) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/headless/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      const data = (await res.json()) as { previewUrl?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish to headless API.');
      }
      if (data.previewUrl) {
        setLastSyncedUrl(data.previewUrl);
        flashNotice(`Published! Headless URL: ${data.previewUrl}`);
      }
    } catch (err) {
      flashNotice(err instanceof Error ? err.message : 'Headless publish failed.');
    } finally {
      setSyncing(false);
    }
  }

  const activePageTitle =
    project.pages.find((p) => p.slug === activePageSlug)?.title || activePageSlug;

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-[#070a12] dark:text-slate-100">
      <StudioTopBar
        activeView={activeView}
        syncing={syncing}
        onChangeView={setActiveView}
        onSyncHeadless={handleSyncHeadless}
      />

      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-blue-200 bg-blue-50 px-4 py-2 text-center text-xs font-semibold text-blue-900 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-200"
        >
          {statusNotice}
        </div>
      )}

      <main className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 sm:py-5">
        {activeView === 'headless' ? (
          <HeadlessApiPanel
            project={project}
            onSyncCurrent={handleSyncHeadless}
            onLoadFromHeadless={(site) => {
              const normalized = normalizeProject(site);
              setProject(normalized);
              setActivePageSlug(normalized.pages[0]?.slug || 'index');
              setSelectedSectionId(normalized.pages[0]?.sections[0]?.id || null);
              setActiveView('visual');
              flashNotice(`Loaded "${normalized.siteName}" from Headless Store.`);
            }}
            syncing={syncing}
            lastSyncedUrl={lastSyncedUrl}
          />
        ) : (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[380px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)]">
            {/* Left Studio Inspector */}
            <aside
              aria-label="Builder inspector"
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d131f]"
            >
              <div
                role="tablist"
                aria-label="Builder panels"
                className="grid grid-cols-5 border-b border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900/60"
              >
                {(
                  [
                    { id: 'blocks', label: 'Pages' },
                    { id: 'components', label: 'Modules' },
                    { id: 'design', label: 'FX & Theme' },
                    { id: 'templates', label: 'Templates' },
                    { id: 'brand', label: 'Brand' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === t.id}
                    onClick={() => setInspectorTab(t.id)}
                    className={`min-h-[36px] cursor-pointer truncate rounded-md px-1 text-[11px] font-semibold transition-colors sm:text-xs ${
                      inspectorTab === t.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="max-h-[78vh] overflow-y-auto p-4">
                {inspectorTab === 'blocks' && (
                  <PagesAndBlocksPanel
                    pages={project.pages}
                    customComponents={project.customComponents}
                    activePageSlug={activePageSlug}
                    selectedSectionId={selectedSectionId}
                    onSelectPage={handleSelectPage}
                    onAddPage={handleAddPage}
                    onUpdatePage={handleUpdatePage}
                    onMovePage={handleMovePage}
                    onDuplicatePage={handleDuplicatePage}
                    onSetHomePage={handleSetHomePage}
                    onDeletePage={handleDeletePage}
                    onSelectSection={setSelectedSectionId}
                    onAddSection={handleAddSection}
                    onUpdateSection={handleUpdateSection}
                    onMoveSection={handleMoveSection}
                    onDuplicateSection={handleDuplicateSection}
                    onDeleteSection={handleDeleteSection}
                  />
                )}

                {inspectorTab === 'components' && (
                  <ComponentsStudioPanel
                    components={project.customComponents}
                    activePageTitle={activePageTitle}
                    onAddComponent={handleAddCustomComponent}
                    onUpdateComponent={handleUpdateCustomComponent}
                    onDeleteComponent={handleDeleteCustomComponent}
                    onInsertIntoActivePage={handleInsertCustomComponentIntoPage}
                  />
                )}

                {inspectorTab === 'design' && (
                  <ThemesAndDesignPanel
                    tokens={project.tokens}
                    onUpdateTokens={updateTokens}
                    onApplyAesthetic={applyAesthetic}
                  />
                )}

                {inspectorTab === 'templates' && (
                  <TemplatesPanel
                    currentSiteName={project.siteName}
                    onApplyTemplate={applyTemplate}
                  />
                )}

                {inspectorTab === 'brand' && (
                  <SiteSettingsPanel
                    project={project}
                    onUpdateProject={updateProject}
                  />
                )}
              </div>
            </aside>

            {/* Right Workspace: Visual Preview + Optional Code Studio */}
            <div className="min-w-0 space-y-5">
              {activeView === 'code' && (
                <CodeStudioPanel
                  project={project}
                  compiledHtml={exportHtml}
                  onUpdateProject={updateProject}
                  onReplaceProject={(next) => {
                    const normalized = normalizeProject(next);
                    setProject(normalized);
                    setActivePageSlug(normalized.pages[0]?.slug || 'index');
                    setSelectedSectionId(normalized.pages[0]?.sections[0]?.id || null);
                  }}
                />
              )}

              <PreviewCanvas
                project={project}
                activePageSlug={activePageSlug}
                viewport={viewport}
                compiledHtml={studioPreviewHtml}
                previewBlobUrl={previewBlobUrl}
                copied={copied}
                onSelectPage={handleSelectPage}
                onChangeViewport={setViewport}
                onCopyHtml={handleCopyHtml}
                onDownloadHtml={handleDownloadHtml}
                onOpenNewTabClick={handleOpenNewTabClick}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
