<p align="center">
  <img src="designmd-jp.jpg" alt="Awesome Design MD JP" width="100%">
</p>

# Awesome Design MD JP（個人用フォーク）

日本のWebサービス・ブランド 739 件の `DESIGN.md` を集めたリポジトリです。
このフォークでは、それを材料に **自分のアプリ専用のデザインシステムを作る** ためのスキル `jp-design-system` を足しています。

- フォーク元: [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp)

**[日本語](#日本語) | [English](#english)**

---

## 日本語

### クイックスタート

**1. スキルを入れる**（一度だけ。このリポジトリのルートで実行）

```sh
ln -s "$(pwd)/skills/jp-design-system" ~/.claude/skills/jp-design-system
```

**2. アプリのリポジトリで呼ぶ**

```sh
cd ~/path/to/your-app
claude
> /jp-design-system
```

スキルは次の順に進めます。

1. アプリの用途・使う人・印象を聞く（技術構成は自分で調べる）
2. 既存のデザイン（`DESIGN.md`、Tailwind の `@theme`、CSS 変数など）を読み、参考にしたい別のリポジトリがあれば聞く
3. 索引から候補を 10〜15 件に絞る
4. 候補のスクリーンショットを並べた比較ページをブラウザで開く
5. 4〜6 件の DESIGN.md を全文読み、**2 つ以上**のブランドから節ごとの採用案を出す
6. アプリのルートに `DESIGN.md` と、トークンのファイル（Tailwind v4 なら `@theme`、それ以外は CSS 変数）を書き出す
7. コントラストや値の一致を確かめて報告する

既存の CSS や設定は、確認なしには書き換えません。

### ブランドの探し方

| 目的 | 使うもの |
|---|---|
| 見た目で眺める | [gallery.html](gallery.html)（ブラウザで開く） |
| 名前・カテゴリで探す | [CATALOG.md](CATALOG.md) |
| 雰囲気・色・フォントで絞る | [index/INDEX.md](index/INDEX.md)（`grep` 向けの 1 ブランド 1 行の索引） |
| 1 件を詳しく見る | `design-md/<slug>/DESIGN.md` と `preview.html` |

スキルを使わずに、1 件の `DESIGN.md` をアプリにコピーして使うこともできます。各ファイルの「9. Agent Prompt Guide」にあるクイックリファレンスだけをプロンプトに貼るのも手軽です。

### DESIGN.md とは

[DESIGN.md](https://stitch.withgoogle.com/docs/design-md/overview/) は Google Stitch が提唱するフォーマットで、AIエージェントが一貫したUIを生成するためのデザイン仕様書です。プレーンテキストの Markdown で書き、コードベースに `AGENTS.md`（作り方）と並べて `DESIGN.md`（見た目と雰囲気）として置きます。

### なぜ日本語版か

欧米サービス中心の [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) には、日本語タイポグラフィの仕様がありません。日本語UIには次の仕様が必要です。

- **和文フォントのフォールバックチェーン**（和文 → 欧文 → generic）
- **広い行間**（line-height 1.5〜2.0）
- **日本語の字間**（本文に 0.04〜0.1em 程度）
- **禁則処理**（句読点や括弧の行頭・行末ルール）
- **OpenType 機能**（`palt`、`kern` によるプロポーショナル組版）
- **混植ルール**（和文と欧文の組み合わせ）

### DESIGN.md の構成

[`template/DESIGN.md`](template/DESIGN.md) は次の 9 節でできています。

1. **Visual Theme & Atmosphere** — 視覚テーマと雰囲気
2. **Color Palette & Roles** — カラーパレットと役割
3. **Typography Rules** — タイポグラフィ（3.1 和文フォント 〜 3.8 縦書き）
4. **Component Stylings** — コンポーネント
5. **Layout Principles** — レイアウト
6. **Depth & Elevation** — 深度と影
7. **Do's and Don'ts** — デザインガードレール
8. **Responsive Behavior** — レスポンシブ
9. **Agent Prompt Guide** — エージェント向けクイックリファレンス

節見出しは英語（エージェントが読みやすいように）、値の説明と Do's and Don'ts は日本語で書きます。

### リポジトリ構成

```
design-md/<slug>/            各ブランドの DESIGN.md・preview.html・スクリーンショット
template/DESIGN.md           新しく書くときのひな形
skills/jp-design-system/     アプリ専用デザインシステムを作るスキル
scripts/build-index.mjs      index/INDEX.md を作るスクリプト
index/INDEX.md               ブランド索引（生成物）
CATALOG.md                   全ブランドの一覧表
gallery.html                 全ブランドのギャラリー
```

テストは `node --test scripts/ skills/` で実行できます（依存なし、Node 18 以上）。

### ブランドを追加する

[CONTRIBUTING.md](CONTRIBUTING.md) を参照してください。追加したら `node scripts/build-index.mjs` で索引を作り直します。

---

## English

A personal fork of [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp): 739 `DESIGN.md` files for Japanese web services, with the Japanese typography details (CJK font fallback chains, line-height, letter-spacing, kinsoku shori, `palt`) that Western collections lack.

This fork adds a Claude Code skill, `jp-design-system`. Run it in an app's repository: it asks what the app is for, reads any existing design tokens, shortlists brands from `index/INDEX.md`, opens a visual comparison page, and blends **two or more** brands into an app-specific `DESIGN.md` plus a token file (Tailwind v4 `@theme` or CSS variables).

Install: `ln -s "$(pwd)/skills/jp-design-system" ~/.claude/skills/jp-design-system`, then run `/jp-design-system` in your app. Browse brands in [gallery.html](gallery.html), [CATALOG.md](CATALOG.md) or [index/INDEX.md](index/INDEX.md).

---

## Credits

Forked from [kzhrknt/awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp). Inspired by [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md). The 9-section DESIGN.md format and preview.html concept originate from that project.

## Disclaimer

The DESIGN.md files in this repository are **not official design system documentation** from the respective companies. All design token values are extracted from publicly available CSS on each service's website using browser computed styles. Service names and trademarks belong to their respective owners.

## License

[MIT](LICENSE)
