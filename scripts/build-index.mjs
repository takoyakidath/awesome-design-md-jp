#!/usr/bin/env node
// design-md/*/DESIGN.md と CATALOG.md から、1 ブランド 1 行の索引 index/INDEX.md を作る。
// 使い方: node scripts/build-index.mjs [repoRoot]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KEYWORDS_MAX = 60;
const DENSITY_MAX = 30;
const COLORS_MAX = 3;
const JP_FONT = /[^\x00-\x7f]|JP|Hiragino|Yu ?(Gothic|Mincho)|Meiryo|BIZ ?UD|Shippori|Zen |M PLUS|Kozuka|Sawarabi|Noto (Sans|Serif) CJK|A1 (Gothic|Mincho)|Ryumin|MB101|Midashi|Shin ?Go|UD ?(Shin|Kaku|Reimin)|Morisawa|FOT-|TBUD|Iwata|Japanese|ryo-|dnp-|shuei|a-otf|kozuka|tazugane/i;

const clean = (s) => s.replace(/\*\*/g, '').replace(/`/g, '').trim();
const cut = (s, n) => [...s].slice(0, n).join('');

function field(text, label) {
  const m = text.match(new RegExp(`^- \\*\\*${label}\\*\\*:[ \\t]*(.*)$`, 'm'));
  return m ? clean(m[1]) : '';
}

// `## N.` で始まる節（次の `## ` まで）を返す。無ければ空文字
function section(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.startsWith(heading));
  if (start < 0) return '';
  const level = heading.match(/^#+/)[0];
  const end = lines.findIndex((l, i) => i > start && /^#+ /.test(l) && l.match(/^#+/)[0].length <= level.length);
  return lines.slice(start, end < 0 ? undefined : end).join('\n');
}

function jpFontOf(text) {
  const typo = section(text, '### 3.3') || section(text, '## 3.');
  for (const [, decl] of typo.matchAll(/(?:font-family|--font[\w-]*):\s*([^;\n]+)/g)) {
    const fam = decl.split(',').map((f) => f.trim().replace(/^["']|["']$/g, '')).find((f) => JP_FONT.test(f));
    if (fam) return fam;
  }
  return '';
}

export function parseDesignMd(text) {
  const colorSec = section(text, '## 2.');
  const colors = [];
  for (const [hex] of colorSec.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const h = hex.toLowerCase();
    if (!colors.includes(h)) colors.push(h);
    if (colors.length === COLORS_MAX) break;
  }
  return {
    keywords: cut(field(text, 'キーワード'), KEYWORDS_MAX),
    density: cut(field(text, '密度'), DENSITY_MAX),
    colors,
    jpFont: jpFontOf(text),
  };
}

export function parseCatalog(text) {
  const map = new Map();
  const row = /^\| \[([^\]]*)\]\([^)]*\) \| ([^|]*) \| \[DESIGN\.md\]\(design-md\/([^/]+)\/DESIGN\.md\)/;
  for (const line of text.split('\n')) {
    const m = line.match(row);
    if (m) map.set(m[3], { name: m[1].trim(), category: m[2].trim() });
  }
  return map;
}

const cell = (s) => String(s).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|');

export function formatIndex(entries) {
  const rows = [...entries]
    .sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0))
    .map((e) => `| ${[e.slug, e.name, e.category, e.keywords, e.density, e.colors.join(' '), e.jpFont].map(cell).join(' | ')} |`);
  return [
    '# Brand Index',
    '',
    '`node scripts/build-index.mjs` で生成。手で編集しない。',
    '',
    '| slug | name | category | keywords | density | colors | jp-font |',
    '|---|---|---|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
}

export function buildIndex(repoRoot) {
  const catalogPath = path.join(repoRoot, 'CATALOG.md');
  const catalog = parseCatalog(fs.existsSync(catalogPath) ? fs.readFileSync(catalogPath, 'utf8') : '');
  const dir = path.join(repoRoot, 'design-md');
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'DESIGN.md')))
    .map((d) => {
      const info = catalog.get(d.name) ?? { name: '', category: '' };
      return { slug: d.name, ...info, ...parseDesignMd(fs.readFileSync(path.join(dir, d.name, 'DESIGN.md'), 'utf8')) };
    });
  return formatIndex(entries);
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const out = buildIndex(root);
  fs.mkdirSync(path.join(root, 'index'), { recursive: true });
  fs.writeFileSync(path.join(root, 'index', 'INDEX.md'), out);
  const count = out.split('\n').filter((l) => /^\| [a-z0-9]/.test(l)).length;
  console.log(`indexed ${count} brands`);
}
