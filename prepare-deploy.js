const fs = require("fs/promises");
const path = require("path");

const ROOT_DIR = __dirname;
const SOURCE_DIR = path.join(ROOT_DIR, "public");
const OUTPUT_DIR = path.join(ROOT_DIR, ".deploy");
const VERSION = new Date().toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
const ASSET_REF_PATTERN =
  /((?:src|href)=["'])(\/?assets\/[^"'?]+\.(?:css|js|png|jpe?g|webp|svg|gif|avif|ico))(?:\?[^"']*)?(["'])/g;

async function copyDirectory(sourceDir, destinationDir) {
  await fs.mkdir(destinationDir, { recursive: true });
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(sourceDir, entry.name);
    const destinationPath = path.join(destinationDir, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, destinationPath);
      continue;
    }

    await fs.copyFile(sourcePath, destinationPath);
  }
}

async function rewriteHtmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await rewriteHtmlFiles(filePath);
      continue;
    }

    if (path.extname(entry.name) !== ".html") {
      continue;
    }

    const original = await fs.readFile(filePath, "utf8");
    const updated = original.replace(
      ASSET_REF_PATTERN,
      `$1$2?v=${VERSION}$3`,
    );

    if (updated !== original) {
      await fs.writeFile(filePath, updated, "utf8");
    }
  }
}

async function main() {
  await fs.rm(OUTPUT_DIR, { recursive: true, force: true });
  await copyDirectory(SOURCE_DIR, OUTPUT_DIR);
  await rewriteHtmlFiles(OUTPUT_DIR);

  process.stdout.write(
    `Prepared Cloudflare Pages build in .deploy with asset version ${VERSION}\n`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
