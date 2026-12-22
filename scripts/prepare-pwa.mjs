import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const projectRoot = process.cwd();
const distDir = resolve(projectRoot, 'dist');

await copyFile(resolve(projectRoot, 'public/manifest.json'), resolve(distDir, 'manifest.json'));
await copyFile(resolve(projectRoot, 'assets/icon.png'), resolve(distDir, 'pwa-icon.png'));

let html = await readFile(resolve(distDir, 'index.html'), 'utf8');

function addOrReplaceHeadTag(pattern, tag) {
  if (pattern.test(html)) {
    html = html.replace(pattern, tag);
    return;
  }

  if (!/<\/head>/i.test(html)) {
    throw new Error('Cannot add PWA metadata: generated index.html has no closing head tag.');
  }
  html = html.replace(/<\/head>/i, `${tag}\n</head>`);
}

addOrReplaceHeadTag(/<link\b(?=[^>]*\brel=["']manifest["'])[^>]*>/i, '<link rel="manifest" href="./manifest.json">');
addOrReplaceHeadTag(/<link\b(?=[^>]*\brel=["']apple-touch-icon["'])[^>]*>/i, '<link rel="apple-touch-icon" href="./pwa-icon.png">');
addOrReplaceHeadTag(/<meta\b(?=[^>]*\bname=["']apple-mobile-web-app-capable["'])[^>]*>/i, '<meta name="apple-mobile-web-app-capable" content="yes">');
addOrReplaceHeadTag(/<meta\b(?=[^>]*\bname=["']apple-mobile-web-app-title["'])[^>]*>/i, '<meta name="apple-mobile-web-app-title" content="OASHS Quiz Room">');
addOrReplaceHeadTag(/<meta\b(?=[^>]*\bname=["']apple-mobile-web-app-status-bar-style["'])[^>]*>/i, '<meta name="apple-mobile-web-app-status-bar-style" content="default">');

await writeFile(resolve(distDir, 'index.html'), html);
