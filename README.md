# LinkWrks — Website

> **Connect. Collaborate. Create.**

Pakistan's premier verified freelance marketplace for tech professionals — built for SCO-backed Software Technology Parks.

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | HTML5, CSS3 (custom design system), Vanilla JavaScript (ES6+) |
| Backend   | Cloudflare Workers (JavaScript) |
| Hosting   | Cloudflare Pages |
| Fonts     | Inter (Google Fonts) |

## Project Structure

```
linkwrks-website/
├── assets/
│   ├── css/
│   │   ├── tokens.css        # Design tokens (colors, spacing, type scale)
│   │   ├── base.css           # Reset, typography, layout utilities
│   │   ├── components.css     # Navbar, buttons, cards, badges, footer
│   │   ├── sections.css       # Hero, stats, features, CTA sections
│   │   └── pages.css          # Docs renderer, legal pages
│   └── js/
│       ├── main.js            # Navbar, scroll reveal, counters, smooth scroll
│       └── docs.js            # Markdown docs engine (fetch, parse, sidebar)
├── docs/
│   ├── privacy-policy.md      # Privacy Policy (markdown)
│   ├── terms-of-service.md    # Terms of Service (markdown)
│   ├── data-protection.md     # Data Protection Policy (markdown)
│   └── data-safety.md         # Data Safety Overview (markdown)
├── index.html                 # Landing page
├── docs.html                  # Documentation viewer
├── terms.html                 # Terms of Service (standalone)
├── privacy.html               # Privacy Policy (standalone)
├── data-protection.html       # Data Protection Policy (standalone)
├── data-safety.html           # Data Safety Overview (standalone)
├── worker.js                  # Cloudflare Worker (security headers, API, routing)
├── wrangler.toml              # Wrangler configuration
├── package.json               # npm scripts (dev, deploy)
└── README.md                  # This file
```

## Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

### Setup

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev
```

The site will be available at `http://localhost:8787`.

### Alternative: Pages dev server

```bash
npm run preview
```

Serves at `http://localhost:8788` with Pages-style routing.

## Deployment

### Cloudflare Pages (Recommended)

1. **Connect your repository** to Cloudflare Pages via the dashboard
2. **Build configuration:**
   - Build command: *(leave empty — no build step needed)*
   - Build output directory: `.`
3. **Deploy** — Cloudflare Pages will serve all static files automatically

### Cloudflare Worker

If you want the Worker to handle routing and security headers in front of Pages:

```bash
# Deploy the Worker
npm run deploy:worker
```

Or deploy via Wrangler directly:

```bash
wrangler deploy
```

### Manual Pages Deploy

```bash
npm run deploy
```

This runs `wrangler pages deploy . --project-name linkwrks-website`.

## API Endpoints (Worker)

The Cloudflare Worker exposes the following API routes:

| Endpoint              | Method | Description                     |
|-----------------------|--------|---------------------------------|
| `/api/health`         | GET    | Health check / status           |
| `/api/info`           | GET    | Platform info and stats         |
| `/api/docs/search?q=` | GET    | Search documentation by keyword |

### Example

```bash
curl https://linkwrks.com/api/health
# {"status":"ok","platform":"LinkWrks","version":"1.0.0","timestamp":"..."}
```

## Security Headers

The Worker automatically injects the following headers on every response:

- `Strict-Transport-Security`
- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (camera, microphone, geolocation all denied)

## Design System

Built on a custom CSS design system with:

- **8px spacing grid** (via CSS custom properties)
- **Professional dark theme** with brand indigo accent
- **Scroll-reveal animations** via IntersectionObserver
- **Fully responsive** — mobile-first, fluid typography via `clamp()`
- **BEM-inspired naming** for components

## Pages

| Page | Path | Description |
|------|------|-------------|
| Landing | `/` | Full marketing page with all sections |
| Docs | `/docs.html` | Dynamic markdown doc viewer |
| Terms | `/terms.html` | Terms of Service |
| Privacy | `/privacy.html` | Privacy Policy |
| Data Protection | `/data-protection.html` | Data Protection Policy |
| Data Safety | `/data-safety.html` | Data Safety Overview |

## License

Proprietary — LinkWrks. All rights reserved.
