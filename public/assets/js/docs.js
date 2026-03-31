/**
 * LinkWrks - Docs Renderer
 * Fetches markdown files and renders them dynamically.
 */

const DOCS_MANIFEST = [
  {
    section: 'Legal & Policies',
    items: [
      { title: 'Privacy Policy', slug: 'privacy-policy' },
      { title: 'Terms of Service', slug: 'terms-of-service' },
      { title: 'Data Protection', slug: 'data-protection' },
      { title: 'Data Safety', slug: 'data-safety' }
    ]
  }
];

function getDocMeta(slug) {
  for (const section of DOCS_MANIFEST) {
    const item = section.items.find(entry => entry.slug === slug);
    if (item) {
      return {
        ...item,
        section: section.section
      };
    }
  }

  return null;
}

function parseMarkdown(md) {
  const lines = md.split('\n');
  const html = [];
  let inCode = false;
  let inTable = false;
  let inUl = false;
  let inOl = false;

  function closeLists() {
    if (inUl) {
      html.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      html.push('</ol>');
      inOl = false;
    }
    if (inTable) {
      html.push('</tbody></table>');
      inTable = false;
    }
  }

  function inlineMarkup(text) {
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  }

  lines.forEach(line => {
    if (line.startsWith('```')) {
      closeLists();
      if (inCode) {
        html.push('</code></pre>');
        inCode = false;
      } else {
        const lang = line.slice(3).trim() || 'text';
        html.push(`<pre><code class="language-${lang}">`);
        inCode = true;
      }
      return;
    }

    if (inCode) {
      html.push(escapeHtml(line));
      return;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)/);
    if (headingMatch) {
      closeLists();
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      html.push(`<h${level} id="${id}">${inlineMarkup(text)}</h${level}>`);
      return;
    }

    if (/^---+$/.test(line.trim())) {
      closeLists();
      html.push('<hr>');
      return;
    }

    if (line.startsWith('> ')) {
      closeLists();
      html.push(`<blockquote>${inlineMarkup(line.slice(2))}</blockquote>`);
      return;
    }

    if (line.startsWith('|')) {
      if (!inTable) {
        html.push('<table><thead>');
        const headers = line
          .split('|')
          .filter(cell => cell.trim())
          .map(cell => `<th>${inlineMarkup(cell.trim())}</th>`)
          .join('');
        html.push(`<tr>${headers}</tr></thead><tbody>`);
        inTable = true;
      } else if (line.replace(/[\s:|-]/g, '') === '') {
        // Separator row.
      } else {
        const cells = line
          .split('|')
          .filter(cell => cell.trim())
          .map(cell => `<td>${inlineMarkup(cell.trim())}</td>`)
          .join('');
        html.push(`<tr>${cells}</tr>`);
      }
      return;
    }

    if (inTable && !line.startsWith('|')) {
      html.push('</tbody></table>');
      inTable = false;
    }

    const ulMatch = line.match(/^[-*+]\s+(.*)/);
    if (ulMatch) {
      if (!inUl) {
        html.push('<ul>');
        inUl = true;
      }
      html.push(`<li>${inlineMarkup(ulMatch[1])}</li>`);
      return;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)/);
    if (olMatch) {
      if (!inOl) {
        html.push('<ol>');
        inOl = true;
      }
      html.push(`<li>${inlineMarkup(olMatch[1])}</li>`);
      return;
    }

    if (inUl || inOl) {
      closeLists();
    }

    if (!line.trim()) {
      return;
    }

    html.push(`<p>${inlineMarkup(line)}</p>`);
  });

  if (inCode) {
    html.push('</code></pre>');
  }
  closeLists();

  return html.join('\n');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildSidebar() {
  const container = document.getElementById('docs-nav');
  if (!container) return;

  container.innerHTML = '';
  const fragment = document.createDocumentFragment();

  DOCS_MANIFEST.forEach(section => {
    const sectionEl = document.createElement('div');
    sectionEl.className = 'docs-sidebar__section';

    const titleEl = document.createElement('div');
    titleEl.className = 'docs-sidebar__section-title';
    titleEl.textContent = section.section;
    sectionEl.appendChild(titleEl);

    const navEl = document.createElement('nav');
    navEl.className = 'docs-sidebar__nav';
    navEl.setAttribute('aria-label', section.section);

    section.items.forEach(item => {
      const link = document.createElement('a');
      link.className = 'docs-sidebar__link';
      link.href = `#${item.slug}`;
      link.textContent = item.title;
      link.dataset.slug = item.slug;
      link.dataset.section = section.section;

      link.addEventListener('click', event => {
        event.preventDefault();
        loadDoc(item.slug, item.title, section.section);
        setActiveLink(link);
        updateUrlHash(item.slug);

        const sidebar = document.getElementById('docs-sidebar');
        if (sidebar) {
          sidebar.classList.remove('is-open');
        }
      });

      navEl.appendChild(link);
    });

    sectionEl.appendChild(navEl);
    fragment.appendChild(sectionEl);
  });

  container.appendChild(fragment);
}

function setActiveLink(activeLink) {
  document.querySelectorAll('.docs-sidebar__link').forEach(link => {
    link.classList.toggle('is-active', link === activeLink);
  });
}

function updateUrlHash(slug) {
  history.pushState(null, '', `#${slug}`);
}

const docCache = new Map();

async function loadDoc(slug, title, sectionTitle) {
  const contentEl = document.getElementById('docs-body');
  const breadcrumbSection = document.getElementById('breadcrumb-section');
  const breadcrumbSlug = document.getElementById('breadcrumb-slug');
  if (!contentEl) return;

  const meta = getDocMeta(slug);
  const resolvedTitle = title || meta?.title || 'Document';
  const resolvedSection = sectionTitle || meta?.section || DOCS_MANIFEST[0]?.section || 'Docs';

  if (breadcrumbSection) {
    breadcrumbSection.textContent = resolvedSection;
  }

  if (breadcrumbSlug) {
    breadcrumbSlug.textContent = resolvedTitle;
  }

  contentEl.style.transition = 'opacity 150ms ease-out, transform 150ms ease-out';
  contentEl.style.opacity = '0';
  contentEl.style.transform = 'translateY(4px)';

  let rendered;
  if (docCache.has(slug)) {
    rendered = docCache.get(slug);
  } else {
    try {
      const response = await fetch(`/docs/${slug}.md`);
      if (!response.ok) throw new Error(`${response.status}`);

      const text = await response.text();
      rendered = `<div class="docs-body">${parseMarkdown(text)}</div>`;
      docCache.set(slug, rendered);
    } catch (error) {
      rendered = `
        <div class="docs-body">
          <h1>Document Not Found</h1>
          <p>The document <code>${slug}</code> could not be loaded. Please check the URL or try another section.</p>
        </div>
      `;
    }
  }

  setTimeout(() => {
    contentEl.innerHTML = rendered;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    requestAnimationFrame(() => {
      contentEl.style.opacity = '1';
      contentEl.style.transform = 'translateY(0)';
    });
  }, 150);
}

function initSearch() {
  const input = document.getElementById('docs-search');
  if (!input) return;

  input.addEventListener('input', () => {
    const query = input.value.toLowerCase().trim();

    document.querySelectorAll('.docs-sidebar__link').forEach(link => {
      const match = link.textContent.toLowerCase().includes(query);
      link.style.display = match ? '' : 'none';
    });

    document.querySelectorAll('.docs-sidebar__section').forEach(section => {
      const hasVisible = Array.from(section.querySelectorAll('.docs-sidebar__link'))
        .some(link => link.style.display !== 'none');
      section.style.display = hasVisible ? '' : 'none';
    });
  });
}

function initMobileSidebarToggle() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('docs-sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('is-open');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  buildSidebar();
  initSearch();
  initMobileSidebarToggle();

  const hash = location.hash.slice(1);
  const defaultSlug = 'privacy-policy';
  const defaultTitle = 'Privacy Policy';
  const defaultSection = DOCS_MANIFEST[0]?.section || 'Docs';

  if (hash) {
    const matchingLink = document.querySelector(`[data-slug="${hash}"]`);
    if (matchingLink) {
      setActiveLink(matchingLink);
      loadDoc(hash, matchingLink.textContent, matchingLink.dataset.section);
    } else {
      const firstLink = document.querySelector('.docs-sidebar__link');
      if (firstLink) {
        setActiveLink(firstLink);
      }
      loadDoc(defaultSlug, defaultTitle, defaultSection);
    }
  } else {
    const firstLink = document.querySelector('.docs-sidebar__link');
    if (firstLink) {
      setActiveLink(firstLink);
    }
    loadDoc(defaultSlug, defaultTitle, defaultSection);
  }
});
