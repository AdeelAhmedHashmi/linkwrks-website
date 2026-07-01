const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const ROOT_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT || 8788);

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
};

function getMimeType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function normalizeRequestPath(requestUrl) {
  const url = new URL(requestUrl, `http://127.0.0.1:${PORT}`);
  const decodedPath = decodeURIComponent(url.pathname);

  if (decodedPath === "/") {
    return "/index.html";
  }

  return decodedPath;
}

async function resolveFilePath(requestPath) {
  const safePath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    return null;
  }

  try {
    const stats = await fs.stat(filePath);

    if (stats.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
  } catch {
    if (!path.extname(filePath)) {
      const htmlPath = `${filePath}.html`;

      try {
        await fs.access(htmlPath);
        filePath = htmlPath;
      } catch {
        return null;
      }
    } else {
      return null;
    }
  }

  return filePath;
}

const server = http.createServer(async (request, response) => {
  try {
    const requestPath = normalizeRequestPath(request.url || "/");
    const filePath = await resolveFilePath(requestPath);

    if (!filePath) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const content = await fs.readFile(filePath);
    response.writeHead(200, {
      "Cache-Control": "no-cache",
      "Content-Type": getMimeType(filePath),
    });
    response.end(content);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Internal server error");
    console.error(error);
  }
});

server.listen(PORT, () => {
  console.log(`LinkWrks local preview running at http://127.0.0.1:${PORT}`);
  console.log("Use `npm run dev:pages` if you want the Cloudflare Pages preview server.");
});
