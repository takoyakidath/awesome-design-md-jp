# jp-design-system スキル Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 739 件の DESIGN.md から用途に合うものを 2 つ以上選んで合成し、アプリ専用の DESIGN.md ＋ トークンを書き出す個人用 Claude Code スキルと、その土台（索引・一覧・README）を作る。

**Architecture:** `scripts/build-index.mjs` が `design-md/*/DESIGN.md` と `CATALOG.md` から 1 ブランド 1 行の `index/INDEX.md` を生成する。スキル `skills/jp-design-system/SKILL.md` は索引で候補を絞り、同梱の `make-compare.mjs` で比較ページを作って開き、全文を読んで合成する。README は短くし、一覧表は `CATALOG.md` に移す。

**Tech Stack:** Node 18+（手元は v26）、依存なし ESM（`.mjs`）、テストは `node --test`。Markdown。

**Spec:** `docs/superpowers/specs/2026-12-23-jp-design-system-skill-design.md`

## Global Constraints

- `package.json` は作らない。npm 依存なし。`node --test` と `node:fs` / `node:path` / `node:url` のみ
- `design-md/` と `template/` 以下のファイルは変更しない
- スキルは `skills/jp-design-system/`（`.claude/skills/` ではない）。`~/.claude/skills/jp-design-system` へのシンボリックリンクで使う
- DESIGN.md の節見出しは英語、説明文は日本語
- 生成物 `index/INDEX.md` はコミットする。手で編集しない
- 作業ブランチは `feat/jp-design-system`（main から切る）。コミットメッセージは既存の形式（`add:` / `fix:` / `docs:`）

## Review Focus

1. 「キーワード」「密度」行や `## 2.` 節が無い DESIGN.md（`## 2.` があるのは 738/739 件）→ その欄を空にして行は出す。落ちない（Task 2 のテスト `missing sections`）
2. 抽出した文字列に `|` や改行が入る → 表が崩れないようにエスケープ・空白化する（Task 2 のテスト `escapes pipes`）
3. `design-md/` にあるが `CATALOG.md` に無いブランド → 名前・カテゴリを空にして索引には載せる（Task 2 のテスト `brand not in catalog`）
4. 比較ページの理由文に `<` `&` `"` が入る → HTML エスケープ（Task 3 のテスト `escapes reason`）
5. 比較ページに渡す slug が `../x` のように不正、または存在しない → 不正は拒否、無いものは「見つかりません」と表示して他は出す（Task 3 のテスト `rejects bad slug` / `missing slug`）

---

### Task 0: 作業ブランチと設計書

- [ ] **Step 1:** `git switch -c feat/jp-design-system`
- [ ] **Step 2:** 設計書と本計画をコミット

```bash
git add docs/superpowers
git commit -m "docs: jp-design-system スキルの設計と計画"
```

### Task 1: README の一覧表を CATALOG.md に移す

**Files:**
- Create: `CATALOG.md`
- （README からの削除は Task 4 で行う。ここでは複製のみ）

**Interfaces:**
- Produces: `CATALOG.md` に `### Included Sites` 見出し以下の表（ヘッダー `| Service | Category | DESIGN.md | Preview |`）。各行は `| [名前](URL) | カテゴリ | [DESIGN.md](design-md/<slug>/DESIGN.md) | [preview.html](design-md/<slug>/preview.html) |`。Task 2 がこの形式を読む

- [ ] **Step 1:** `CATALOG.md` を作る。中身は、冒頭に一行の説明（「全ブランドの一覧。見た目で探すなら gallery.html」）、続けて `README.md` の英語節にある `### Included Sites` の表（現在 1218〜1959 行付近）、続けて `### Previews` のスクリーンショット表（1961〜3090 行付近、1 回分だけ）をそのまま移す。リンクは相対パスのまま有効
- [ ] **Step 2: 検証**

Run: `grep -c '^| \[' CATALOG.md`
Expected: `738`（README の `grep -c '^| \[' README.md` と同じ数）

- [ ] **Step 3:** コミット `add: CATALOG.md（全ブランド一覧）`

### Task 2: 索引スクリプト `scripts/build-index.mjs`

**Files:**
- Create: `scripts/build-index.mjs`
- Create: `scripts/build-index.test.mjs`
- Create（生成物）: `index/INDEX.md`
- Modify: `.gitignore`（`scripts/` の行を削除。他の行は残す）

**Interfaces:**
- Consumes: Task 1 の `CATALOG.md` の行形式
- Produces（export）:
  - `parseDesignMd(text: string): { keywords: string, density: string, colors: string[], jpFont: string }`
  - `parseCatalog(text: string): Map<string, { name: string, category: string }>`（キーは slug）
  - `formatIndex(entries: Array<{ slug, name, category, keywords, density, colors, jpFont }>): string`
  - `buildIndex(repoRoot: string): string`（読み込み＋整形。書き込みはしない）
  - CLI: `node scripts/build-index.mjs [repoRoot]`。既定は スクリプトの 1 つ上。`index/INDEX.md` に書き、`indexed N brands` を出力
- 索引の形式（Task 3 のスキルが grep で読む）:
  - 1 行目 `# Brand Index`、説明 1 行（`node scripts/build-index.mjs で生成。手で編集しない`）、空行、表
  - ヘッダー `| slug | name | category | keywords | density | colors | jp-font |`
  - slug の昇順、1 ブランド 1 行

抽出ルール（仕様で決めた値）:
- `keywords`: 最初の `- **キーワード**:` 行の値。`**` とバッククォートを除き、前後の空白を削る。60 文字で切る
- `density`: 最初の `- **密度**:` 行の値。同じ整形で 30 文字で切る
- `colors`: `## 2.` から次の `## ` 見出しまでに出る `#` ＋ 3〜8 桁の16進数。小文字化、重複除去、先頭 3 個
- `jpFont`: `### 3.3` 節（無ければ `## 3.` 節全体）の最初の `font-family:` 行を `,` で分け、引用符を外し、和文フォントの最初の 1 つ。和文判定: 非 ASCII 文字を含む、または `/JP|Hiragino|Yu ?(Gothic|Mincho)|Meiryo|BIZ ?UD|Shippori|Zen |M PLUS|Kozuka|Sawarabi|Noto (Sans|Serif) CJK/i`
- セル内の `|` は `\|` に、改行は空白に。見つからない値は空文字

- [ ] **Step 1: 失敗するテストを書く**（`scripts/build-index.test.mjs`、`node:test` と `node:assert/strict`）

```js
test('parseDesignMd extracts fields', () => {
  const md = [
    '## 1. Visual Theme & Atmosphere', '',
    '- **密度**: ゆったりとしたメディア型。商品画像と余白を活かした構成',
    '- **キーワード**: 素朴、`静謐`、**無装飾**', '',
    '## 2. Color Palette & Roles', '- **Primary** (`#7F0019`): x', '- (`#dd0c14`) (`#7f0019`) (`#fff`) (`#000`)', '',
    '## 3. Typography Rules', '### 3.3 font-family 指定', '```css',
    'font-family: "Helvetica Neue", Arial, "Noto Sans JP", Meiryo, sans-serif;', '```',
  ].join('\n');
  const r = parseDesignMd(md);
  assert.equal(r.keywords, '素朴、静謐、無装飾');
  assert.equal(r.density, 'ゆったりとしたメディア型。商品画像と余白を活かした構成'.slice(0, 30));
  assert.deepEqual(r.colors, ['#7f0019', '#dd0c14', '#fff']);
  assert.equal(r.jpFont, 'Noto Sans JP');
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

test('brand not in catalog', () => {
  // 一時ディレクトリに design-md/zz/DESIGN.md と空の CATALOG.md を作る
  // buildIndex(tmp) の出力に '| zz |  |  |' で始まる行があること
});

test('sorted by slug', () => {
  // formatIndex に b, a の順で渡し、a の行が b の行より前にあること
});
```

（`brand not in catalog` と `sorted by slug` は、コメントの手順と assert をそのとおりに実装する）

- [ ] **Step 2:** `node --test scripts/` → FAIL（モジュールが無い）
- [ ] **Step 3:** `scripts/build-index.mjs` に上の Interfaces を実装する。直接実行されたときだけ CLI を動かす（`import.meta.url === pathToFileURL(process.argv[1]).href`）
- [ ] **Step 4:** `node --test scripts/` → 全 PASS
- [ ] **Step 5:** 実データで生成して確かめる

Run: `node scripts/build-index.mjs && grep -c '^| [a-z0-9]' index/INDEX.md && grep '^| muji ' index/INDEX.md`
Expected: `indexed 739 brands`、件数 `739`（ヘッダー行は `| slug` で始まるため数に入らない）、muji の行にキーワード「素朴、静謐…」と `#7f0019` が入っている

さらに `awk -F'|' 'NR>4 && $4 ~ /^ *$/' index/INDEX.md | wc -l` で category が空の行数を確かめ、報告に書く（0 か 1 のはず）

- [ ] **Step 6:** `.gitignore` から `scripts/` 行を削除
- [ ] **Step 7:** コミット `add: ブランド索引 index/INDEX.md と生成スクリプト`

### Task 3: スキル `skills/jp-design-system/`

**Files:**
- Create: `skills/jp-design-system/SKILL.md`
- Create: `skills/jp-design-system/make-compare.mjs`
- Create: `skills/jp-design-system/make-compare.test.mjs`

**Interfaces:**
- Consumes: `index/INDEX.md`（Task 2 の形式）、`design-md/<slug>/preview-screenshot.png` と `preview.html`
- Produces（export）:
  - `buildCompareHtml(repoRoot: string, items: Array<{ slug: string, reason: string }>): string`
  - CLI: `node make-compare.mjs <out.html>`。標準入力に `[{"slug":"muji","reason":"..."}]` の JSON。リポジトリのルートは `realpath(このファイル)` の 2 つ上。書いたパスを出力

`buildCompareHtml` の仕様:
- 自己完結の HTML 1 枚、`<html lang="ja">`、カードをグリッドに並べる
- 各カード: slug、理由文、`<img src="file:///…/design-md/<slug>/preview-screenshot.png">`、`preview.html` と `DESIGN.md` への `file://` リンク（絶対パス）
- slug は `/^[a-z0-9][a-z0-9-]*$/` 以外なら `Error` を投げる
- ディレクトリが無い slug は、カードに「見つかりません」と出し、他のカードはそのまま
- 理由文は `& < > " '` をエスケープ

- [ ] **Step 1: 失敗するテストを書く**（`make-compare.test.mjs`）

```js
test('escapes reason', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'muji', reason: '<b>&"' }]);
  assert.ok(html.includes('&lt;b&gt;&amp;&quot;'));
  assert.ok(!html.includes('<b>&"'));
});
test('links screenshot and preview by absolute file url', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'muji', reason: 'x' }]);
  assert.ok(html.includes(pathToFileURL(path.join(repoRoot, 'design-md/muji/preview-screenshot.png')).href));
  assert.ok(html.includes('preview.html'));
});
test('rejects bad slug', () => {
  assert.throws(() => buildCompareHtml(repoRoot, [{ slug: '../etc', reason: '' }]));
});
test('missing slug', () => {
  const html = buildCompareHtml(repoRoot, [{ slug: 'no-such-brand-zz', reason: '' }, { slug: 'muji', reason: '' }]);
  assert.ok(html.includes('見つかりません'));
  assert.ok(html.includes('design-md/muji/preview-screenshot.png'));
});
```

（`repoRoot` はテストファイルから 2 つ上。実リポジトリの muji を使う）

- [ ] **Step 2:** `node --test skills/` → FAIL
- [ ] **Step 3:** `make-compare.mjs` を実装
- [ ] **Step 4:** `node --test skills/ scripts/` → 全 PASS
- [ ] **Step 5:** `SKILL.md` を書く

frontmatter:

```yaml
---
name: jp-design-system
description: 日本語ブランド 739 件の DESIGN.md から 2 つ以上を選んで組み合わせ、今のアプリ専用の DESIGN.md とデザイントークン（Tailwind v4 の @theme または CSS 変数）を作る。アプリのデザインシステムを作りたい、見た目の方針を決めたい、と言われたときに使う。
---
```

本文は設計書 5.3 の手順 0〜7 をそのまま指示として書く。必ず入れること:
- 手順 0: このファイルのディレクトリを `realpath` で解決し、2 つ上を素材リポジトリとする。`index/INDEX.md` が無ければ `node <repo>/scripts/build-index.mjs` を提案
- 手順 1: 質問は一度に 1 つ。技術構成は `package.json` などから自分で調べ、聞かない
- 手順 2: 既存の `DESIGN.md`、`@theme`、`tailwind.config.*`、`components.json`、`globals.css` などを読み、別のリポジトリを参考にしたいか聞く。カテゴリ（色・フォント・角丸・余白など）ごとに引き継ぐか置き換えるかを確認
- 手順 3: 索引は全体を一度に読まず、用途・雰囲気の言葉やカテゴリで grep し、必要なら分けて読む。候補 10〜15 件を理由付きで
- 手順 4: `make-compare.mjs` で比較ページを一時ディレクトリに作り、`open` で開く
- 手順 5: 4〜6 件の DESIGN.md を全文読み、**2 つ以上**から節ごとの採用表（節 / 採用元 / 理由）を出して承認をもらう。1 ブランドの丸写しや、看板の配色とフォントの組み合わせをまるごと使うことはしない
- 手順 6: `<repo>/template/DESIGN.md` の 9 節で `DESIGN.md` をアプリのルートに書き、末尾に `## Sources` 節。トークンファイルは新規ファイルで置き、既存 CSS は承認なしに書き換えない（`@import` の一行を案内）。Tailwind v4 → `@theme`、他の Web → `:root` 変数、Web 以外 → 作らない。書く前に置き場所をユーザーに確認
- 手順 6 の確認: 本文色と背景のコントラスト 4.5:1 以上、font-family が和文→欧文→generic の順（元ブランドが欧文先行ならその意図を DESIGN.md に書く）、DESIGN.md とトークンファイルの値が一致
- 手順 7: 作ったファイル・採用元・確認結果・未決事項を短く報告

- [ ] **Step 6: 検証**

Run: `head -4 skills/jp-design-system/SKILL.md && grep -c '' skills/jp-design-system/SKILL.md`
Expected: frontmatter に `name: jp-design-system` があり、本文が手順 0〜7 を含む

- [ ] **Step 7:** コミット `add: jp-design-system スキルと比較ページ生成`

### Task 4: README・CONTRIBUTING の書き直しとスキルの導入確認

**Files:**
- Modify: `README.md`（全面的に書き直す）
- Modify: `CONTRIBUTING.md`

- [ ] **Step 1:** `README.md` を設計書 5.5 の構成で書き直す
  - 冒頭: 画像、タイトル、「このフォークは何か」数行（日本語）
  - クイックスタート: `ln -s "$(pwd)/skills/jp-design-system" ~/.claude/skills/jp-design-system`、アプリのリポジトリで `/jp-design-system`
  - ブランドの探し方: `gallery.html` / `CATALOG.md` / `index/INDEX.md`
  - DESIGN.md とは、なぜ日本語版か、テンプレートと 9 節構成（今の文章を短くして残す）
  - English: 数段落の要約
  - Credits（フォーク元 kzhrknt/awesome-design-md-jp と VoltAgent/awesome-design-md）、Disclaimer、License は残す
  - 一覧表とスクリーンショット表は削除（Task 1 で CATALOG.md に移した）
- [ ] **Step 2:** `CONTRIBUTING.md` を直す: 命名を「ローマ字小文字。単語の区切りにハイフン可（例: `digital-go`）」に。追加手順に「`CATALOG.md` に行を足す」「`node scripts/build-index.mjs` を実行して `index/INDEX.md` もコミット」を足す
- [ ] **Step 3: 検証**

Run: `wc -l README.md && grep -c '^| \[' README.md; for f in CATALOG.md index/INDEX.md gallery.html template/DESIGN.md skills/jp-design-system/SKILL.md; do grep -q "$f" README.md && echo "ok $f" || echo "MISSING $f"; done`
Expected: README は 300 行未満、一覧表の行は `0`、5 つすべて `ok`

- [ ] **Step 4: スキルの導入確認**（リンクが既にあれば作らない）

Run: `ls -l ~/.claude/skills/jp-design-system 2>/dev/null || ln -s "$(pwd)/skills/jp-design-system" ~/.claude/skills/jp-design-system`
続けて: `node -e 'const p=require("fs").realpathSync(process.env.HOME+"/.claude/skills/jp-design-system");console.log(require("path").resolve(p,"../.."))'`
Expected: このリポジトリのルートの絶対パス（手順 0 の解決方法が symlink 越しに正しいこと）

- [ ] **Step 5:** `node --test scripts/ skills/` → 全 PASS
- [ ] **Step 6:** コミット `docs: README をスキル中心に書き直し、一覧を CATALOG.md へ`
