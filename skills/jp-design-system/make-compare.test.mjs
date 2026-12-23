import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildCompareHtml } from './make-compare.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('escapes reason', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'muji', reason: '<b>&"' }]);
  assert.ok(html.includes('&lt;b&gt;&amp;&quot;'));
  assert.ok(!html.includes('<b>&"'));
});

test('links screenshot and preview by absolute file url', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'muji', reason: 'x' }]);
  assert.ok(html.includes(pathToFileURL(path.join(repoRoot, 'design-md/muji/preview-screenshot.png')).href));
  assert.ok(html.includes(pathToFileURL(path.join(repoRoot, 'design-md/muji/preview.html')).href));
  assert.ok(html.includes('<html lang="ja">'));
});

test('rejects bad slug', () => {
  assert.throws(() => buildCompareHtml(repoRoot, [{ slug: '../etc', reason: '' }]));
});

test('missing slug', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'no-such-brand-zz', reason: '' }, { slug: 'muji', reason: '' }]);
  assert.ok(html.includes('見つかりません'));
  assert.ok(html.includes('design-md/muji/preview-screenshot.png'));
});
