/**
 * LinkWrks — Docs Renderer
 * Fetches markdown files and renders them dynamically
 */

const DOCS_MANIFEST = [
  {
    section: 'Legal & Policies',
    items: [
      { title: 'Privacy Policy',      slug: 'privacy-policy' },
      { title: 'Terms of Service',    slug: 'terms-of-service' },
      { title: 'Data Protection',     slug: 'data-protection' },
      { title: 'Data Safety',         slug: 'data-safety' },
    ]
  }
];

/* ── Minimal Markdown → HTML parser ─────────────────────── */

function parseMarkdown(md) {
  const lines = md.split('\n');
  const html = [];
  let inCode = false;
  let inTable = false;
  let inUl = false;
  let inOl = false;

  function closeLists() {
    if (inUl) { html.push('</ul>'); inUl = false; }
    if (inOl) { html.push('</ol>'); inOl = false; }
    if (inTable) { html.push('</tbody></table>'); inTable = false; }
  }

  function inlineMarkup(text) {
    return text
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  }

  lines.forEach(line => {
    // Code fence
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

    // Headings
    const h = line.match(/^(#{1,6})\s+(.*)/);
    if (h) {
      closeLists();
      const level = h[1].length;
      const id = h[2].toLowerCase().replace(/[^a-z0-9]+/g, '-');
      html.push(`<h${level} id="${id}">${inlineMarkup(h[2])}</h${level}>`);
      return;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      closeLists();
      html.push('<hr>');
      return;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      closeLists();
      html.push(`<blockquote>${inlineMarkup(line.slice(2))}</blockquote>`);
      return;
    }

    // Table
    if (line.startsWith('|')) {
      if (!inTable) {
        html.push('<table><thead>');
        const headers = line.split('|').filter(c => c.trim()).map(c => `<th>${inlineMarkup(c.trim())}</th>`).join('');
        html.push(`<tr>${headers}</tr></thead><tbody>`);
        inTable = true;
      } else if (line.replace(/[\s:|-]/g, '') === '') {
        // separator row – skip
      } else {
        const cells = line.split('|').filter(c => c.trim()).map(c => `<td>${inlineMarkup(c.trim())}</td>`).join('');
        html.push(`<tr>${cells}</tr>`);
      }
      return;
    }

    if (inTable && !line.startsWith('|')) {
      html.push('</tbody></table>');
      inTable = false;
    }

    // Unordered list
    const ulMatch = line.match(/^[-*+]\s+(.*)/);
    if (ulMatch) {
      if (!inUl) { html.push('<ul>'); inUl = true; }
      html.push(`<li>${inlineMarkup(ulMatch[1])}</li>`);
      return;
    }

    // Ordered list
    const olMatch = line.match(/^\d+\.\s+(.*)/);
    if (olMatch) {
      if (!inOl) { html.push('<ol>'); inOl = true; }
      html.push(`<li>${inlineMarkup(olMatch[1])}</li>`);
      return;
    }

    // Close lists if non-list line
    if (inUl || inOl) closeLists();

    // Empty line
    if (!line.trim()) {
      return;
    }

    // Paragraph
    html.push(`<p>${inlineMarkup(line)}</p>`);
  });

  if (inCode) html.push('</code></pre>');
  closeLists();

  return html.join('\n');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/* ── Build Sidebar ───────────────────────────────────────── */

function buildSidebar() {
  const container = document.getElementById('docs-nav');
  if (!container) return;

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

      link.addEventListener('click', (e) => {
        e.preventDefault();
        loadDoc(item.slug, item.title);
        setActiveLink(link);
        updateUrlHash(item.slug);
        // close mobile sidebar
        const sidebar = document.getElementById('docs-sidebar');
        if (sidebar) sidebar.classList.remove('is-open');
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

/* ── Load a Doc ──────────────────────────────────────────── */

const docCache = new Map();

async function loadDoc(slug, title) {
  const contentEl = document.getElementById('docs-body');
  const breadcrumbSlug = document.getElementById('breadcrumb-slug');
  if (!contentEl) return;

  // Show skeleton
  contentEl.innerHTML = renderSkeleton();

  if (breadcrumbSlug) breadcrumbSlug.textContent = title;

  // Check cache
  if (docCache.has(slug)) {
    contentEl.innerHTML = docCache.get(slug);
    return;
  }

  try {
    const response = await fetch(`/docs/${slug}.md`);
    if (!response.ok) throw new Error(`${response.status}`);

    const text = await response.text();
    const rendered = `<div class="docs-body">${parseMarkdown(text)}</div>`;
    docCache.set(slug, rendered);
    contentEl.innerHTML = rendered;
  } catch (err) {
    contentEl.innerHTML = `
      <div class="docs-body">
        <h1>Document Not Found</h1>
        <p>The document <code>${slug}</code> could not be loaded. Please check the URL or try another section.</p>
      </div>
    `;
  }
}

function renderSkeleton() {
  return `
    <div class="docs-loading">
      <div class="skeleton" style="height:48px;width:60%;margin-bottom:1rem;"></div>
      <div class="skeleton" style="height:16px;width:100%;margin-bottom:0.5rem;"></div>
      <div class="skeleton" style="height:16px;width:90%;margin-bottom:0.5rem;"></div>
      <div class="skeleton" style="height:16px;width:95%;margin-bottom:2rem;"></div>
      <div class="skeleton" style="height:32px;width:40%;margin-bottom:1rem;"></div>
      <div class="skeleton" style="height:16px;width:100%;margin-bottom:0.5rem;"></div>
      <div class="skeleton" style="height:16px;width:85%;margin-bottom:0.5rem;"></div>
      <div class="skeleton" style="height:16px;width:92%;"></div>
    </div>
  `;
}

/* ── Filter / Search ─────────────────────────────────────── */

function initSearch() {
  const input = document.getElementById('docs-search');
  if (!input) return;

  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    document.querySelectorAll('.docs-sidebar__link').forEach(link => {
      const match = link.textContent.toLowerCase().includes(q);
      link.style.display = match ? '' : 'none';
    });
    document.querySelectorAll('.docs-sidebar__section').forEach(section => {
      const hasVisible = Array.from(section.querySelectorAll('.docs-sidebar__link'))
        .some(l => l.style.display !== 'none');
      section.style.display = hasVisible ? '' : 'none';
    });
  });
}

/* ── Mobile sidebar toggle ───────────────────────────────── */

function initMobileSidebarToggle() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('docs-sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('is-open');
  });
}

/* ── Initialize ─────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  buildSidebar();
  initSearch();
  initMobileSidebarToggle();

  // Load from hash or default
  const hash = location.hash.slice(1);
  const defaultSlug = 'privacy-policy';
  const defaultTitle = 'Privacy Policy';

  if (hash) {
    // Find link matching hash
    const matchingLink = document.querySelector(`[data-slug="${hash}"]`);
    if (matchingLink) {
      setActiveLink(matchingLink);
      const parentSection = matchingLink.closest('.docs-sidebar__section');
      const titleEl = matchingLink.textContent;
      loadDoc(hash, titleEl);
    } else {
      loadDoc(defaultSlug, defaultTitle);
    }
  } else {
    const firstLink = document.querySelector('.docs-sidebar__link');
    if (firstLink) setActiveLink(firstLink);
    loadDoc(defaultSlug, defaultTitle);
  }
});
