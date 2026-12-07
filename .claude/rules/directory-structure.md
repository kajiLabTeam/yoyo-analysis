---
description: ディレクトリ構成ルール
---

# ディレクトリ構成ルール

リポジトリ全体と，`web/`・`api/` の `src/` 配下の構成を定める．
`api/` は Python のため，`api` の節では `.py` のファイル名で示す．
対象読者は，コードを追加する開発者と AI エージェント．

# リポジトリ全体

```text
yoyo-analysis/
├── web/                  # Web アプリ（React・TanStack Router・Vite・Panda CSS）
├── api/                  # API（FastAPI・Cloudflare Python Workers）
└── docs/                 # ドキュメント
```

# web

`web/src/` 配下は次の構成とすること．

```text
web/src/
├── routes/                    # 画面（TanStack Router のファイルベースルーティング）
├── features/<feature-name>/   # 特定の機能・画面ドメインに閉じた実装
├── components/
│   └── ui/                    # ドメイン知識を持たない UI プリミティブ
├── main.tsx                   # エントリポイント
├── router.tsx                 # ルーターの生成
├── routeTree.gen.ts           # pnpm run generate-routes で生成するルート定義
└── global.css                 # グローバルスタイル（Panda CSS）
```

- `features/`・`components/` は，現状は存在しない．初めて必要になった時点で作成すること
- `web/src/` 配下のモジュールは，`#/` から始まるパスで import してよい（例：`#/features/foo`）
  - [web/package.json](../../web/package.json) の `imports` で `#/*` を `./src/*` に対応させているため

## routes

- 画面は `web/src/routes/` 配下に，TanStack Router のファイルベースルーティングで配置すること
- URL のセグメントごとにフォルダを分けること（例：`routes/teams/new.tsx`）
  - `teams.new.tsx` のようなドット区切りのファイル名を使わないこと
  - 同じセグメント配下に入れ子にしない画面がある場合，`<segment>.tsx` ではなく `<segment>/index.tsx` とすること（例：`routes/profile/index.tsx` と `routes/profile/edit.tsx`）
    - `<segment>.tsx`・`<segment>/route.tsx` はレイアウトルートになり，同じフォルダの画面が子ルートになるため
- [routes/\_\_root.tsx](../../web/src/routes/__root.tsx) はアプリ全体のルートとし，すべての画面に共通する要素（`Outlet`・開発用ツール・`global.css` の読み込み）のみを記述すること
- ルートファイルを追加・移動した場合，`web/` で `pnpm run generate-routes` を実行し，`routeTree.gen.ts` と `createFileRoute` のパスを更新すること
  - `routeTree.gen.ts` は生成ファイルのため，手で編集しないこと
- ルートファイルは loader と，feature・共通コンポーネントの組み合わせのみを記述し，画面固有の実装は feature に配置すること
  - 現状の [routes/index.tsx](../../web/src/routes/index.tsx) は雛形のため，画面を実装するときに feature へ移すこと

## features

- 特定の機能・画面ドメインに閉じたコンポーネントや hook は `web/src/features/<feature-name>/` に配置すること
- feature ディレクトリ配下は次の構成とし，該当するものがある場合のみ配置すること

```text
features/<feature-name>/
├── index.tsx      # 公開 API
├── components/    # プレゼンテーション用コンポーネント
├── hooks/         # その feature だけで使う hook
└── *.ts           # 検証・変換・選択肢・型定義など（例：validation.ts，types.ts）
```

- feature 名は，広い語ではなく内容を具体的に表す名前とすること
- `web/src/features/<feature-name>/index.tsx` は，その feature の公開 API とすること
  - feature 外部（他の feature やルート）からは，`index.tsx` 以外のモジュール（`components/`・`hooks/` 配下や feature 直下の `*.ts`）を直接 import せず，必ずこの `index.tsx` を経由すること
  - feature が独自の hook を持つ場合，`index.tsx` はその hook を呼び出し，取得した値を `components/` 配下のプレゼンテーション用コンポーネントへ渡すこと
    - ただし，コンポーネントの内部の状態（例：時間軸の再生位置）に応じて取得する hook は，そのコンポーネントから呼んでよい
      - 状態を `index.tsx` へ持ち上げると，状態が変わるたびに画面全体を描き直すため

## コンポーネント

- 複数のルート・feature で使用する共通コンポーネントは `web/src/components` に配置すること
- `web/src/components` には hook を置かないこと
  - 複数のルート・feature で使う hook も，feature の `hooks/` に配置して `index.tsx` から公開すること
- ボタンなどのプリミティブな UI 要素は，複数の feature で使う場合も feature に置かず `web/src/components/ui` に配置すること
- 複数のルート・feature で，ドメイン知識を持たない同じ見た目の UI が重複した場合，`web/src/components/ui` に切り出すこと

## 見た目のスタイル

- 見た目は Panda CSS の `css()` で記述すること
- 見た目に関する CSS（`css()` 等）は，`web/src/components/` 配下か `web/src/features/<feature-name>/components/` 配下でのみ書くこと
  - ルートファイル・feature の `index.tsx`・hook には書かないこと
  - ルートで余白や最大幅を指定したい場合も，コンポーネントに切り出すこと

# api

`api/src/` 配下は，現状 [main.py](../../api/src/main.py)（FastAPI アプリ）．
機能を追加する場合は，次の構成とすること．

```text
api/src/
├── main.py                    # FastAPI アプリのエントリポイント．ルーターのマウントのみ
├── features/<resource>/       # 特定のリソースに閉じたルート・ハンドラ・ドメインの処理
└── lib/                       # ドメイン知識を持たない基盤（DB クライアント，外部 API クライアントなど）
```

## features

- 特定のリソースに閉じたルート・ハンドラ・ドメインの処理は `api/src/features/<resource>/` に配置すること
- `<resource>` はルートをマウントするパスと揃えること（例：`/records` → `records/`）
- feature ディレクトリ配下は次の構成とし，`domain/` は該当するものがある場合のみ配置すること

```text
features/<resource>/
├── routes.py      # ルート（APIRouter）
├── usecases/      # ハンドラ（1エンドポイント1ファイル）
└── domain/        # その feature だけで使う DB アクセス・純粋関数・ミドルウェア
```

- feature から他の feature を import しないこと
  - 複数の feature で使うものは `lib/` に配置すること

### routes.py

- ルートはパス・ミドルウェア・ハンドラの組み合わせのみを記述し，具体的な実装を持たないこと

### usecases

- 各エンドポイントのハンドラは `usecases/<handler_name>.py` に，1エンドポイント1ファイルで配置すること
- DB アクセスやドメインロジックはハンドラに直接書かず，`domain/` に配置すること

## lib

- DB クライアント・外部 API クライアント・エラーハンドラ・検証の補助関数など，ドメイン知識を持たない基盤は `api/src/lib/` に配置すること
- `lib/` から `features/` を import しないこと
