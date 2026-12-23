import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseDesignMd, parseCatalog, formatIndex, buildIndex } from './build-index.mjs';

test('parseDesignMd extracts fields', () => {
  const md = [
    '## 1. Visual Theme & Atmosphere', '',
    '- **密度**: ゆったりとしたメディア型。商品画像と余白を活かした構成、写真を大きく見せる余白重視のレイアウト',
    '- **キーワード**: 素朴、`静謐`、**無装飾**', '',
    '## 2. Color Palette & Roles', '- **Primary** (`#7F0019`): x', '- (`#dd0c14`) (`#7f0019`) (`#fff`) (`#000`)', '',
    '## 3. Typography Rules', '### 3.3 font-family 指定', '```css',
    'font-family: "Helvetica Neue", Arial, "Noto Sans JP", Meiryo, sans-serif;', '```',
  ].join('\n');
  const r = parseDesignMd(md);
  assert.equal(r.keywords, '素朴、静謐、無装飾');
  assert.equal(r.density, 'ゆったりとしたメディア型。商品画像と余白を活かした構成、写真を大'.slice(0, 30));
  assert.equal([...r.density].length, 30);
  assert.deepEqual(r.colors, ['#7f0019', '#dd0c14', '#fff']);
  assert.equal(r.jpFont, 'Noto Sans JP');
});

test('jpFont accepts japanese family names', () => {
  const md = '## 3. Typography Rules\n### 3.3 font-family 指定\nfont-family: Arial, "ヒラギノ角ゴ ProN", sans-serif;\n';
  assert.equal(parseDesignMd(md).jpFont, 'ヒラギノ角ゴ ProN');
});

test('jpFont looks past a latin-only first declaration', () => {
  const md = '## 3. Typography Rules\n### 3.3 font-family 指定\nfont-family: Montserrat, serif;\nfont-family: Montserrat, "Noto Sans JP", sans-serif;\n';
  assert.equal(parseDesignMd(md).jpFont, 'Noto Sans JP');
});

test('jpFont knows ascii-named japanese fonts', () => {
  const md = '### 3.3 font-family 指定\nfont-family: "A1 Gothic R", sans-serif;\n';
  assert.equal(parseDesignMd(md).jpFont, 'A1 Gothic R');
});

test('jpFont reads css custom property declarations', () => {
  const md = '### 3.3 font-family 指定\n  --font-sans-serif: "Zen Kaku Gothic New", sans-serif;\n';
  assert.equal(parseDesignMd(md).jpFont, 'Zen Kaku Gothic New');
});

test('jpFont knows web-font service names', () => {
  const md = '### 3.3 font-family 指定\nfont-family: "DM Sans", dnp-shuei-gothic-gin-std, sans-serif;\nfont-family: "Noto Sans Japanese", sans-serif;\n';
  assert.equal(parseDesignMd(md).jpFont, 'dnp-shuei-gothic-gin-std');
});

test('missing sections', () => {
  assert.deepEqual(parseDesignMd('# empty'), { keywords: '', density: '', colors: [], jpFont: '' });
});

test('parseCatalog reads slug, name, category', () => {
  const cat = '| [MUJI](https://www.muji.com/) | Retail / Lifestyle | [DESIGN.md](design-md/muji/DESIGN.md) | [preview.html](design-md/muji/preview.html) |';
  assert.deepEqual(parseCatalog(cat).get('muji'), { name: 'MUJI', category: 'Retail / Lifestyle' });
});

test('escapes pipes', () => {
  const out = formatIndex([{ slug: 'a', name: 'A|B', category: 'c', keywords: 'x\ny', density: '', colors: ['#fff'], jpFont: '' }]);
  const row = out.split('\n').find((l) => l.startsWith('| a '));
  assert.ok(row.includes('A\\|B'));
  assert.ok(row.includes('x y'));
});

test('sorted by slug', () => {
  const e = (slug) => ({ slug, name: '', category: '', keywords: '', density: '', colors: [], jpFont: '' });
  const lines = formatIndex([e('b'), e('a')]).split('\n');
  assert.ok(lines.findIndex((l) => l.startsWith('| a ')) < lines.findIndex((l) => l.startsWith('| b ')));
});

test('brand not in catalog', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'idx-'));
  fs.mkdirSync(path.join(tmp, 'design-md', 'zz'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'design-md', 'zz', 'DESIGN.md'), '- **キーワード**: 静か\n');
  fs.writeFileSync(path.join(tmp, 'CATALOG.md'), '');
  const out = buildIndex(tmp);
  assert.ok(out.split('\n').some((l) => l.startsWith('| zz |  |  | 静か |')));
  fs.rmSync(tmp, { recursive: true });
});
