const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const WORKSPACES_DIR = path.join(ROOT_DIR, 'public', 'assets', 'images', 'workspaces');
const BACKUP_DIR = path.join(ROOT_DIR, 'assets-source', 'workspaces');

function getAllFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of list) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      results = results.concat(getAllFiles(fullPath));
    } else if (/\.(webp|png|jpe?g)$/i.test(item.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

async function copyOriginals(files) {
  for (const file of files) {
    const relativePath = path.relative(WORKSPACES_DIR, file);
    const destPath = path.join(BACKUP_DIR, relativePath);
    const destDir = path.dirname(destPath);
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    if (!fs.existsSync(destPath)) {
      fs.copyFileSync(file, destPath);
    }
  }
}

async function optimizeImages() {
  console.log('--- Starting Image Optimization for Workspaces ---');
  const files = getAllFiles(WORKSPACES_DIR);

  // 1. Back up original files first to assets-source/workspaces if not already backed up
  console.log(`Backing up ${files.length} original files to assets-source/workspaces...`);
  await copyOriginals(files);

  let totalOriginal = 0;
  let totalOptimized = 0;

  for (const file of files) {
    const fileBuffer = fs.readFileSync(file);
    const originalSize = fileBuffer.length;
    totalOriginal += originalSize;

    const metadata = await sharp(fileBuffer).metadata();
    const originalWidth = metadata.width;
    const originalHeight = metadata.height;

    // Constrain max width to 1440px (crisp 2x retina display for max 720px card width)
    const targetWidth = Math.min(originalWidth, 1440);

    const buffer = await sharp(fileBuffer)
      .resize({
        width: targetWidth,
        withoutEnlargement: true,
      })
      .webp({
        quality: 82,
        effort: 6,
      })
      .toBuffer();

    fs.writeFileSync(file, buffer);
    const newSize = buffer.length;
    totalOptimized += newSize;

    const relPath = path.relative(WORKSPACES_DIR, file);
    console.log(
      `✓ ${relPath}: ${(originalSize / 1024).toFixed(0)}KB -> ${(newSize / 1024).toFixed(0)}KB (${originalWidth}x${originalHeight} -> ${targetWidth}w)`
    );
  }

  const savedBytes = totalOriginal - totalOptimized;
  const pct = ((savedBytes / totalOriginal) * 100).toFixed(1);

  console.log('\n--- Optimization Summary ---');
  console.log(`Original Total:  ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Optimized Total: ${(totalOptimized / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Total Saved:     ${(savedBytes / 1024 / 1024).toFixed(2)} MB (${pct}% reduction)`);
}

optimizeImages().catch((err) => {
  console.error('Error optimizing images:', err);
  process.exit(1);
});
