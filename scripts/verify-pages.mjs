import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const MAX_FILE_BYTES = 100 * 1024 * 1024; // 100 MB GitHub limit
const WARN_FILE_BYTES = 50 * 1024 * 1024; // 50 MB GitHub warning
const MAX_SITE_BYTES = 1024 * 1024 * 1024; // 1 GB GitHub Pages limit

const errors = [];
const warnings = [];

function existsCaseExact(rootDir, relativePath) {
  const parts = relativePath.split('/').filter(Boolean);
  let current = rootDir;
  for (const part of parts) {
    if (!fs.existsSync(current)) return false;
    const entries = fs.readdirSync(current);
    if (!entries.includes(part)) return false;
    current = path.join(current, part);
  }
  return fs.existsSync(current);
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

if (!fs.existsSync(distDir)) {
  console.error('ERROR: dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

// 1. Verify required GitHub Pages files
const requiredFiles = ['index.html', '404.html', '.nojekyll', 'styles.css', 'script.js', 'robots.txt'];
for (const file of requiredFiles) {
  if (!existsCaseExact(distDir, file)) {
    errors.push(`Missing required file in dist/: ${file}`);
  }
}

// 2. Verify relative asset references and reject root-absolute /assets/ paths
const sourceFiles = ['index.html', '404.html', 'styles.css', 'script.js'];
const relAssetRegex = /['"(\s](\.\/(?:assets\/[^'")\s]+|styles\.css|script\.js))['")\s]/g;
const absAssetRegex = /['"(\s](\/assets\/[^'")\s]+)['")\s]/g;

for (const file of sourceFiles) {
  const fullPath = path.join(distDir, file);
  if (!fs.existsSync(fullPath)) continue;
  const content = fs.readFileSync(fullPath, 'utf8');

  let match;
  while ((match = relAssetRegex.exec(content)) !== null) {
    const rawRef = match[1];
    const cleanRef = decodeURIComponent(rawRef.replace(/^\.\//, '').split(/[?#]/)[0]);
    if (!existsCaseExact(distDir, cleanRef)) {
      errors.push(`Broken or case-mismatched reference in ${file}: ${rawRef}`);
    }
  }

  while ((match = absAssetRegex.exec(content)) !== null) {
    errors.push(
      `Root-absolute path "${match[1]}" in ${file} will break on GitHub Pages subpath hosting (use "./assets/...")`
    );
  }
}

// 3. Audit file sizes against GitHub & GitHub Pages limits
const allFiles = walkFiles(distDir);
let totalBytes = 0;

for (const fullPath of allFiles) {
  const stat = fs.statSync(fullPath);
  totalBytes += stat.size;
  const relPath = path.relative(distDir, fullPath);

  if (stat.size > MAX_FILE_BYTES) {
    errors.push(`File exceeds GitHub 100 MB limit (${(stat.size / 1048576).toFixed(1)} MB): ${relPath}`);
  } else if (stat.size > WARN_FILE_BYTES) {
    warnings.push(`File exceeds 50 MB recommendation (${(stat.size / 1048576).toFixed(1)} MB): ${relPath}`);
  }
}

if (totalBytes > MAX_SITE_BYTES) {
  errors.push(`Total dist/ size exceeds 1 GB GitHub Pages limit (${(totalBytes / 1048576).toFixed(1)} MB)`);
}

console.log(`Checked ${allFiles.length} files in dist/ (${(totalBytes / 1048576).toFixed(2)} MB total).`);

for (const warn of warnings) {
  console.warn(`WARN: ${warn}`);
}

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`ERROR: ${err}`);
  }
  process.exit(1);
}

console.log('GitHub Pages verification passed.');
