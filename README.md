# オリジナルビンゴメーカー（Original Bingo Maker）

任意のお題（ボウリングのスコア表記など）でビンゴカードを作成し、ルームで複数人リアルタイム対戦できる Web アプリです。

## 技術スタック

- Next.js（App Router）+ TypeScript
- Tailwind CSS
- Supabase（Postgres + Realtime）
- Zustand / PapaParse / Framer Motion / canvas-confetti
- デプロイ: Vercel

## セットアップ

### 1. 依存関係

```bash
npm install
```

### 2. Supabase

1. [Supabase](https://supabase.com/) でプロジェクトを作成
2. SQL Editor で `supabase/schema.sql` を実行
3. Project Settings → API から URL / anon key を控える

Realtime の `alter publication` で「already member」と出た場合は、その行はスキップして問題ありません。

### 3. 環境変数

`.env.example` をコピーして `.env.local` を作成します。

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

**API キーはコードにハードコードしないでください。**

### 4. 開発サーバー

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) を開きます。

## 主な画面

| パス | 内容 |
|---|---|
| `/` | トップ（作成 / 参加） |
| `/create` | ルーム作成（マス数・項目・CSV・モード） |
| `/room/[code]/join` | ニックネーム入力して入室 |
| `/room/[code]/host` | ホスト進行（抽選・参加者一覧） |
| `/room/[code]/play` | プレイヤー用ビンゴカード |

## ゲームモード

- **クリックモード**: 各プレイヤーがマスを自己申告で開く
- **抽選モード**: ホストがガラガラ抽選。出た項目が全員のカードに自動反映

## Vercel デプロイ

1. GitHub にリポジトリを push
2. [Vercel](https://vercel.com/) で Import
3. Environment Variables に以下を登録
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

## GitHub 初回 push 例

```bash
git init
git add .
git commit -m "初回コミット: オリジナルビンゴメーカーの土台を追加"
gh repo create original-bingo-maker --public --source=. --remote=origin --push
```

`gh` が無い場合は GitHub 上でリポジトリ作成後、`git remote add origin <URL>` して push してください。

## ライセンス

Private / 個人利用想定
