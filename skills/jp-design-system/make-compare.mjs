#!/usr/bin/env node
// 候補ブランドのスクリーンショットを並べた比較ページを作る。
// 使い方: echo '[{"slug":"muji","reason":"余白が広い"}]' | node make-compare.mjs <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function card(repoRoot, { slug, reason }) {
  if (!SLUG.test(slug)) throw new Error(`不正な slug です: ${slug}`);
  const dir = path.join(repoRoot, 'design-md', slug);
  if (!fs.existsSync(dir)) {
    return `<article class="card missing"><h2>${esc(slug)}</h2><p>見つかりません</p></article>`;
  }
  const url = (f) => esc(pathToFileURL(path.join(dir, f)).href);
  return `<article class="card">
  <h2>${esc(slug)}</h2>
  <p class="reason">${esc(reason ?? '')}</p>
  <a href="${url('preview.html')}" target="_blank"><img src="${url('preview-screenshot.png')}" alt="${esc(slug)} のプレビュー" loading="lazy"></a>
  <p class="links"><a href="${url('preview.html')}" target="_blank">preview.html</a> · <a href="${url('DESIGN.md')}" target="_blank">DESIGN.md</a></p>
</article>`;
}

export function buildCompareHtml(repoRoot, items) {
  const cards = items.map((it) => card(repoRoot, it)).join('\n');
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>候補の比較</title>
<style>
  body { margin: 0; padding: 24px; font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; line-height: 1.7; background: #f6f6f4; color: #222; }
  h1 { font-size: 20px; margin: 0 0 16px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }
  .card { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 16px; }
  .card h2 { font-size: 16px; margin: 0 0 4px; }
  .card img { width: 100%; border: 1px solid #eee; border-radius: 4px; display: block; }
  .reason { margin: 0 0 12px; font-size: 14px; color: #444; }
  .links { font-size: 13px; margin: 8px 0 0; }
  .missing { color: #a00; }
</style>
</head>
<body>
<h1>候補の比較（${items.length} 件）</h1>
<div class="grid">
${cards}
</div>
</body>
</html>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const out = process.argv[2];
  if (!out) {
    console.error('使い方: echo \'[{"slug":"muji","reason":"..."}]\' | node make-compare.mjs <out.html>');
    process.exit(1);
  }
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const items = JSON.parse(fs.readFileSync(0, 'utf8'));
  fs.writeFileSync(out, buildCompareHtml(repoRoot, items));
  console.log(path.resolve(out));
}
