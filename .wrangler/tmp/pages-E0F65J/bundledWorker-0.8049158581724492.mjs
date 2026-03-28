var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// _worker.js
var SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join("; ")
};
var MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};
function getExtension(pathname) {
  const lastDot = pathname.lastIndexOf(".");
  if (lastDot === -1) return "";
  return pathname.slice(lastDot).toLowerCase();
}
__name(getExtension, "getExtension");
function getContentType(pathname) {
  const ext = getExtension(pathname);
  return MIME_TYPES[ext] || "application/octet-stream";
}
__name(getContentType, "getContentType");
function addSecurityHeaders(response) {
  const newHeaders = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    newHeaders.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders
  });
}
__name(addSecurityHeaders, "addSecurityHeaders");
function getCacheControl(pathname) {
  const ext = getExtension(pathname);
  if (ext === ".html" || ext === "") {
    return "public, max-age=0, must-revalidate";
  }
  if (ext === ".md") {
    return "public, max-age=300, stale-while-revalidate=600";
  }
  if (ext === ".css" || ext === ".js") {
    return "public, max-age=86400, stale-while-revalidate=3600";
  }
  return "public, max-age=2592000, immutable";
}
__name(getCacheControl, "getCacheControl");
function handleAPIRequest(request, url) {
  const path = url.pathname;
  if (path === "/api/health") {
    return new Response(JSON.stringify({
      status: "ok",
      platform: "LinkWrks",
      version: "1.0.0",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }
  if (path === "/api/info") {
    return new Response(JSON.stringify({
      name: "LinkWrks",
      tagline: "Connect. Collaborate. Create.",
      description: "Pakistan's premier verified freelance marketplace for tech professionals in SCO-backed Software Technology Parks.",
      version: "1.0.0",
      regions: [
        "Muzaffarabad STP",
        "Rawalakot STP",
        "Gilgit STP",
        "Skardu STP",
        "Mirpur STP"
      ],
      stats: {
        professionals: 2400,
        projects_completed: 840,
        stps_connected: 12,
        satisfaction_rate: 98.3
      },
      links: {
        website: "https://linkwrks.com",
        docs: "https://linkwrks.com/docs.html",
        terms: "https://linkwrks.com/terms.html",
        privacy: "https://linkwrks.com/privacy.html"
      }
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }
  if (path === "/api/docs/search") {
    const query = (url.searchParams.get("q") || "").toLowerCase().trim();
    const docs = [
      { slug: "privacy-policy", title: "Privacy Policy", section: "Legal & Policies" },
      { slug: "terms-of-service", title: "Terms of Service", section: "Legal & Policies" },
      { slug: "data-protection", title: "Data Protection", section: "Legal & Policies" },
      { slug: "data-safety", title: "Data Safety", section: "Legal & Policies" }
    ];
    const results = query ? docs.filter(
      (d) => d.title.toLowerCase().includes(query) || d.section.toLowerCase().includes(query) || d.slug.includes(query)
    ) : docs;
    return new Response(JSON.stringify({ query, results, total: results.length }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }
  return new Response(JSON.stringify({
    error: "Not Found",
    message: `API endpoint ${path} does not exist.`
  }), {
    status: 404,
    headers: { "Content-Type": "application/json" }
  });
}
__name(handleAPIRequest, "handleAPIRequest");
var worker_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let { pathname } = url;
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400"
        }
      });
    }
    if (pathname.startsWith("/api/")) {
      const apiResponse = handleAPIRequest(request, url);
      return addSecurityHeaders(apiResponse);
    }
    if (pathname !== "/" && pathname.endsWith("/")) {
      return Response.redirect(`${url.origin}${pathname.slice(0, -1)}`, 301);
    }
    if (pathname === "/") {
      pathname = "/index.html";
    }
    if (!getExtension(pathname)) {
      pathname = `${pathname}.html`;
    }
    try {
      const assetUrl = new URL(pathname, url.origin);
      const assetRequest = new Request(assetUrl.toString(), request);
      let response;
      if (env && env.ASSETS) {
        response = await env.ASSETS.fetch(assetRequest);
      } else {
        response = await fetch(assetRequest);
      }
      if (response.status === 404) {
        const notFoundResponse = new Response(generate404Page(), {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
        return addSecurityHeaders(notFoundResponse);
      }
      const newHeaders = new Headers(response.headers);
      newHeaders.set("Content-Type", getContentType(pathname));
      newHeaders.set("Cache-Control", getCacheControl(pathname));
      const enhancedResponse = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders
      });
      return addSecurityHeaders(enhancedResponse);
    } catch (err) {
      const errorResponse = new Response(generate404Page(), {
        status: 500,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
      return addSecurityHeaders(errorResponse);
    }
  }
};
function generate404Page() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 \u2014 LinkWrks</title>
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
      background: linear-gradient(135deg, var(--clr-emerald-400), var(--clr-cyan-400));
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
__name(generate404Page, "generate404Page");

// ../node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// ../.wrangler/tmp/bundle-RZaGGw/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// ../.wrangler/tmp/bundle-RZaGGw/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=bundledWorker-0.8049158581724492.mjs.map
