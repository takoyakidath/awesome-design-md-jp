---
name: jp-design-system
description: 日本語ブランド 739 件の DESIGN.md から 2 つ以上を選んで組み合わせ、今のアプリ専用の DESIGN.md とデザイントークン（Tailwind v4 の @theme または CSS 変数）を作る。アプリのデザインシステムを作りたい、見た目の方針を決めたい、と言われたときに使う。
---

# jp-design-system

今いるアプリのリポジトリに、そのアプリ専用のデザインシステムを作ります。
材料は awesome-design-md-jp（このスキルが入っているリポジトリ）にある、日本のブランドの DESIGN.md です。
**最低 2 つ以上のブランドを採用し、それぞれのいいところを組み合わせます。**

会話は日本語で行います。質問は一度に 1 つずつにします。調べれば分かることは聞きません。

## 0. 素材の場所を見つける

このファイルがあるディレクトリをシンボリックリンクを解決して求め、その 2 つ上を素材リポジトリ `<repo>` とします。

```sh
node -e 'const fs=require("fs"),p=require("path");console.log(p.resolve(fs.realpathSync(process.argv[1]),"../.."))' "<このスキルのディレクトリ>"
```

`<repo>` の中で使うもの:

- `index/INDEX.md` — 1 ブランド 1 行の索引（slug / name / category / keywords / density / colors / jp-font）
- `design-md/<slug>/DESIGN.md` — 各ブランドの仕様（9 節構成）
- `design-md/<slug>/preview.html`、`preview-screenshot.png` — 見た目
- `template/DESIGN.md` — 出力する DESIGN.md のひな形
- `skills/jp-design-system/make-compare.mjs` — 比較ページを作るスクリプト

`index/INDEX.md` が無いときは、`node <repo>/scripts/build-index.mjs` を実行してよいかユーザーに聞きます。

## 1. 用途を聞く

最初に、次のことを一度に 1 つずつ聞きます。

- 何のアプリか（何ができるのか）
- 誰が使うか
- どんな印象にしたいか（ユーザーの言葉のまま受け取る。選択肢は出さない）

並行して、技術構成は自分で調べます。`package.json`（next / react / vite / tailwindcss / @tailwindcss/postcss など）、`app/` や `src/` の構成、`*.xcodeproj` や `pubspec.yaml` などを見ます。分かったことは一行で伝え、聞きません。

## 2. 既存のデザインを確認する

今のリポジトリに次のものがあれば読みます。

- `DESIGN.md`
- Tailwind v4 の `@theme`（`globals.css` など）、`tailwind.config.*`
- `components.json`（shadcn）
- `:root` の CSS 変数、使われているフォント（`next/font` など）

あわせて「参考にしたい別のリポジトリ（以前作ったアプリなど）はありますか？」と聞きます。パスをもらったら、同じように読みます。

見つかった色・フォント・角丸・余白などを短くまとめ、**カテゴリごとに「引き継ぐ」か「置き換える」か**をユーザーに確認します。何も無ければ、そう伝えて次へ進みます。

## 3. 候補を絞る

索引は大きいので、全体を一度に読みません。用途や雰囲気を表す言葉、カテゴリ名で grep し、ヒットした行を読みます。足りなければ言葉を変えて検索し直します。

```sh
grep -iE '信頼|ニュートラル|SaaS|Fintech' <repo>/index/INDEX.md
```

候補を **10〜15 件**に絞り、それぞれ選んだ理由を一言付けて表で示します。

## 4. 見た目で比べる

候補を `make-compare.mjs` に渡して比較ページを作り、ブラウザで開きます。

```sh
echo '[{"slug":"muji","reason":"余白が広く静か"},{"slug":"smarthr","reason":"業務UIの信頼感"}]' \
  | node <repo>/skills/jp-design-system/make-compare.mjs /tmp/jp-design-compare.html
```

このスキルは Mac でも Linux（WSL を含む）でも使います。**開く前に必ず `uname -s` で OS を確認し**、その OS の方法で開きます。

```sh
f=/tmp/jp-design-compare.html   # 絶対パスにする
case "$(uname -s)" in
  Darwin)
    open "$f" ;;
  Linux)
    if curl -fsS -m 5 -o /dev/null -X PUT "http://127.0.0.1:9333/json/new?file://$f" 2>/dev/null; then echo "claude-deck のブラウザで開きました"
    elif command -v xdg-open >/dev/null; then xdg-open "$f"
    else echo "開く方法がありません: $f"
    fi ;;
  *)
    echo "開く方法がありません: $f" ;;
esac
```

- **Mac（Darwin）**: `open` で普段のブラウザに開きます。claude-deck は使いません
- **Linux**: まず [claude-deck](https://github.com/takoyakidath/claude-deck) の共用ブラウザ（Linux の中の Chromium）で開きます。開けたら「claude-deck の 🌐 で『候補の比較』のタブを見てください」と伝えます。WSL でも Windows 側のコマンドやブラウザは使いません

開く方法が無い、または失敗したときは、ファイルの絶対パスを伝えてユーザーに開いてもらいます。開いてもらえるまで、見た目の感想を前提に進めません。

（一時ファイルの置き場所は、作業用の一時ディレクトリがあればそちらを使います。）

ユーザーの反応を聞いて、**4〜6 件**に絞ります。

## 5. 全文を読んで採用案を出す

残った候補の `DESIGN.md` を**全文**読みます。索引だけで決めてはいけません。

そのうえで、**2 つ以上のブランド**から節ごとに何を採るかを表にして示します。

| 節 | 採用元 | 採るもの | 理由 |
|---|---|---|---|
| 配色 | A | … | … |
| タイポグラフィ | B | … | … |
| 余白・レイアウト | C | … | … |

守ること:

- 1 ブランドの丸写しにしない。看板の配色と看板のフォントの組み合わせをまるごと使うなど、どのブランドか一目で分かる組み合わせは避ける
- 手順 2 で「引き継ぐ」とした既存の値を優先する

ユーザーの承認を得てから次に進みます。

## 6. 合成して書き出す

書き出す前に、ファイルの置き場所をユーザーに確認します。

**DESIGN.md**（アプリのルート）

- `<repo>/template/DESIGN.md` の 9 節構成に従う。節見出しは英語、説明は日本語
- 値は採用元の DESIGN.md の実測値を使う。合成で調整した値は、そのことを書く
- 末尾に `## Sources` 節を付け、どの部分をどのブランドから採ったかを記す

**トークンファイル**

- Tailwind v4 → `@theme { ... }` を含む CSS を新しいファイルとして置く（例: Next.js なら `app/design-tokens.css`）
- それ以外の Web → `:root { ... }` の CSS 変数ファイル
- Web 以外 → トークンファイルは作らず、DESIGN.md だけ
- 既存の CSS や設定は、承認なしに書き換えない。読み込むための `@import` の一行を案内する

**書き出した後の確認**（結果を報告に含める）

- 本文の文字色と背景色のコントラストが 4.5:1 以上（WCAG AA）。主要なボタンの文字と背景も確かめる
- font-family が和文 → 欧文 → generic の順になっている（採用元が欧文を先に置く設計なら、その意図を DESIGN.md に書く）
- DESIGN.md に書いた値とトークンファイルの値が一致している

## 7. 報告

短くまとめます。

- 作ったファイル
- 採用元（どのブランドから何を採ったか）
- 確認の結果（コントラスト比の数値など）
- 決めきれなかったこと、ユーザーが確かめるべきこと
