import { buildStylesheet } from './siteEngine.ts';
import type { SitePage, SiteProject, SiteSection } from '../types/builder.ts';

function toPascalCase(str: string): string {
  const cleaned = str
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  return cleaned || 'CustomBlock';
}

function renderReactSectionJsx(sec: SiteSection, project: SiteProject): string {
  if (!sec.visible) return '';
  if (sec.type === 'custom-component-ref') {
    const comp = (project.customComponents || []).find((c) => c.id === sec.componentId);
    const compName = toPascalCase(comp?.name || 'CustomBlock');
    return `      <${compName} />`;
  }
  if (sec.type === 'custom-code') {
    return `      <section className="sf-section">
        <div className="sf-container" dangerouslySetInnerHTML={{ __html: ${JSON.stringify(sec.customHtml || '')} }} />
      </section>`;
  }

  return `      <section className="sf-section" data-section-type="${sec.type}">
        <div className="sf-container">
          ${sec.eyebrow ? `<p className="sf-eyebrow">${sec.eyebrow}</p>` : ''}
          ${sec.heading ? `<h2 className="sf-h2">${sec.heading}</h2>` : ''}
          ${sec.subheading ? `<p className="sf-lead">${sec.subheading}</p>` : ''}
          ${
            sec.items.length > 0
              ? `<div className="sf-grid-3">
            {${JSON.stringify(sec.items)}.map((item) => (
              <article key={item.id} className="sf-card">
                {item.meta && <p className="sf-mono-tag">{item.meta}</p>}
                <h3 className="sf-card-title">{item.title}</h3>
                <p className="sf-card-desc">{item.description}</p>
              </article>
            ))}
          </div>`
              : ''
          }
        </div>
      </section>`;
}

export interface ExportedFrameworkFile {
  path: string;
  content: string;
}

export function generateNextJsFiles(project: SiteProject): ExportedFrameworkFile[] {
  const files: ExportedFrameworkFile[] = [];

  files.push({
    path: 'styles/tokens.css',
    content: buildStylesheet(project),
  });

  files.push({
    path: 'components/SiteHeader.tsx',
    content: `import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="sf-header">
      <div className="sf-container sf-header-inner">
        <Link href="/" className="sf-brand">${project.siteName}</Link>
        <nav className="sf-nav" aria-label="Primary navigation">
          ${project.pages
            .filter((p) => p.showInNav)
            .map(
              (p) =>
                `<Link href="${p.slug === 'index' ? '/' : `/${p.slug}`}">${p.title}</Link>`
            )
            .join('\n          ')}
        </nav>
        <div className="sf-header-cta">
          <Link href="/${project.primaryCtaTarget}" className="sf-btn sf-btn-primary">
            ${project.primaryCtaLabel}
          </Link>
        </div>
      </div>
    </header>
  );
}
`,
  });

  for (const comp of project.customComponents || []) {
    const name = toPascalCase(comp.name);
    files.push({
      path: `components/${name}.tsx`,
      content: `'use client';

export function ${name}() {
  return (
    <div className="sf-container">
      <style>{\`${comp.css.replace(/`/g, '\\`')}\`}</style>
      <div dangerouslySetInnerHTML={{ __html: ${JSON.stringify(comp.html)} }} />
    </div>
  );
}
`,
    });
  }

  for (const page of project.pages as SitePage[]) {
    const routePath = page.slug === 'index' ? 'app/page.tsx' : `app/${page.slug}/page.tsx`;
    const imports = (project.customComponents || [])
      .filter((c) => page.sections.some((s) => s.type === 'custom-component-ref' && s.componentId === c.id))
      .map((c) => `import { ${toPascalCase(c.name)} } from '@/components/${toPascalCase(c.name)}';`)
      .join('\n');

    files.push({
      path: routePath,
      content: `import { SiteHeader } from '@/components/SiteHeader';
${imports}

export const metadata = {
  title: ${JSON.stringify(`${project.siteName} — ${page.title}`)},
  description: ${JSON.stringify(page.description || project.tagline)},
};

export default function ${toPascalCase(page.title)}Page() {
  return (
    <>
      <SiteHeader />
      <main>
${page.sections.map((s) => renderReactSectionJsx(s, project)).join('\n')}
      </main>
    </>
  );
}
`,
    });
  }

  return files;
}
