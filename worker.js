/**
 * LinkWrks — Cloudflare Worker
 * Handles routing, security headers, and API endpoints.
 */

// ── Security Headers ─────────────────────────────────────────

const SECURITY_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ')
};

// ── MIME Types ────────────────────────────────────────────────

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

// ── Utility Functions ────────────────────────────────────────

function getExtension(pathname) {
  const lastDot = pathname.lastIndexOf('.');
  if (lastDot === -1) return '';
  return pathname.slice(lastDot).toLowerCase();
}

function getContentType(pathname) {
  const ext = getExtension(pathname);
  return MIME_TYPES[ext] || 'application/octet-stream';
}

function addSecurityHeaders(response) {
  const newHeaders = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    newHeaders.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

// ── Cache Control ────────────────────────────────────────────

function getCacheControl(pathname) {
  const ext = getExtension(pathname);
  // HTML pages: no cache (always fresh)
  if (ext === '.html' || ext === '') {
    return 'public, max-age=0, must-revalidate';
  }
  // Markdown docs: short cache
  if (ext === '.md') {
    return 'public, max-age=300, stale-while-revalidate=600';
  }
  // CSS, JS: cache with revalidation
  if (ext === '.css' || ext === '.js') {
    return 'public, max-age=86400, stale-while-revalidate=3600';
  }
  // Static assets (images, fonts): long cache
  return 'public, max-age=2592000, immutable';
}

// ── API Endpoints ────────────────────────────────────────────

function handleAPIRequest(request, url) {
  const path = url.pathname;

  // Health check
  if (path === '/api/health') {
    return new Response(JSON.stringify({
      status: 'ok',
      platform: 'LinkWrks',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Platform info
  if (path === '/api/info') {
    return new Response(JSON.stringify({
      name: 'LinkWrks',
      tagline: 'Connect. Collaborate. Create.',
      description: 'Pakistan\'s premier verified freelance marketplace for tech professionals in SCO-backed Software Technology Parks.',
      version: '1.0.0',
      regions: [
        'Muzaffarabad STP',
        'Rawalakot STP',
        'Gilgit STP',
        'Skardu STP',
        'Mirpur STP',
      ],
      stats: {
        professionals: 2400,
        projects_completed: 840,
        stps_connected: 12,
        satisfaction_rate: 98.3,
      },
      links: {
        website: 'https://linkwrks.com',
        docs: 'https://linkwrks.com/docs.html',
        terms: 'https://linkwrks.com/terms.html',
        privacy: 'https://linkwrks.com/privacy.html',
      },
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Search docs (simple keyword search in doc titles)
  if (path === '/api/docs/search') {
    const query = (url.searchParams.get('q') || '').toLowerCase().trim();
    const docs = [
      { slug: 'privacy-policy', title: 'Privacy Policy', section: 'Legal & Policies' },
      { slug: 'terms-of-service', title: 'Terms of Service', section: 'Legal & Policies' },
      { slug: 'data-protection', title: 'Data Protection', section: 'Legal & Policies' },
      { slug: 'data-safety', title: 'Data Safety', section: 'Legal & Policies' },
    ];

    const results = query
      ? docs.filter(d =>
          d.title.toLowerCase().includes(query) ||
          d.section.toLowerCase().includes(query) ||
          d.slug.includes(query)
        )
      : docs;

    return new Response(JSON.stringify({ query, results, total: results.length }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 404 for unknown API routes
  return new Response(JSON.stringify({
    error: 'Not Found',
    message: `API endpoint ${path} does not exist.`,
  }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
}

// ── Main Request Handler ─────────────────────────────────────

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let { pathname } = url;

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    // API routes
    if (pathname.startsWith('/api/')) {
      const apiResponse = handleAPIRequest(request, url);
      return addSecurityHeaders(apiResponse);
    }

    // Redirect trailing slashes (except root)
    if (pathname !== '/' && pathname.endsWith('/')) {
      return Response.redirect(`${url.origin}${pathname.slice(0, -1)}`, 301);
    }

    // Default to index.html for root
    if (pathname === '/') {
      pathname = '/index.html';
    }

    // If no extension, try .html
    if (!getExtension(pathname)) {
      pathname = `${pathname}.html`;
    }

    // Attempt to serve the asset from Cloudflare Pages
    // (In production Pages will serve static assets automatically.
    //  When using a Worker in front of Pages, use env.ASSETS.fetch)
    try {
      const assetUrl = new URL(pathname, url.origin);
      const assetRequest = new Request(assetUrl.toString(), request);
      let response;

      // env.ASSETS is available when Worker is bound to Pages
      if (env && env.ASSETS) {
        response = await env.ASSETS.fetch(assetRequest);
      } else {
        response = await fetch(assetRequest);
      }

      if (response.status === 404) {
        // If .html fallback didn't work, return custom 404
        const notFoundResponse = new Response(generate404Page(), {
          status: 404,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
        return addSecurityHeaders(notFoundResponse);
      }

      // Clone to modify headers
      const newHeaders = new Headers(response.headers);
      newHeaders.set('Content-Type', getContentType(pathname));
      newHeaders.set('Cache-Control', getCacheControl(pathname));

      const enhancedResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });

      return addSecurityHeaders(enhancedResponse);
    } catch (err) {
      const errorResponse = new Response(generate404Page(), {
        status: 500,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
      return addSecurityHeaders(errorResponse);
    }
  },
};

// ── 404 Page ─────────────────────────────────────────────────

function generate404Page() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 — LinkWrks</title>
  <link rel="stylesheet" href="/assets/css/tokens.css" />
  <link rel="stylesheet" href="/assets/css/base.css" />
  <link rel="stylesheet" href="/assets/css/components.css" />
  <style>
    .error-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--sp-8);
    }
    .error-page__code {
      font-size: 6rem;
      font-weight: 800;
      letter-spacing: -0.04em;
      background: linear-gradient(135deg, var(--clr-brand-400), var(--clr-accent-400));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
      margin-bottom: 1rem;
    }
    .error-page__msg {
      font-size: 1.25rem;
      color: var(--clr-text-muted);
      margin-bottom: 2rem;
    }
  </style>
</head>
<body>
  <div class="error-page">
    <div>
      <div class="error-page__code">404</div>
      <p class="error-page__msg">The page you're looking for doesn't exist.</p>
      <a href="/" class="btn btn--primary">Go Home</a>
    </div>
  </div>
</body>
</html>`;
}
