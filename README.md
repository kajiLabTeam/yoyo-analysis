# yoyo-analysis

リポジトリの概要と，開発環境のセットアップ・基本コマンドを示す．
対象読者は，このリポジトリで開発を始める開発者．

## 構成

| ディレクトリ | 内容                                       |
| ------------ | ------------------------------------------ |
| `web/`       | Web アプリ（React・TanStack Router・Vite） |
| `api/`       | API（FastAPI・Cloudflare Python Workers）  |
| `docs/`      | ドキュメント                               |
| `scripts/`   | 開発用スクリプト                           |

- pnpm は `web/` の中でのみ使う（[web/pnpm-workspace.yaml](web/pnpm-workspace.yaml)）
- `api/` は Python で，uv で管理し，`pyproject.toml`・`uv.lock`・`pylock.toml`・`wrangler.jsonc` は `api/` に置く（[api/pyproject.toml](api/pyproject.toml)）。pywrangler は `pyproject.toml` と同じ場所の `wrangler.jsonc` を探すため
- ツールのバージョンは [mise.toml](mise.toml) で管理

## セットアップ

[mise](https://mise.jdx.dev/) を導入したうえで，リポジトリのルートで実行すること．

```bash
mise install
mise run setup
```

- `mise install` で Node.js・pnpm・dotenvx・uv を導入する
- `mise run setup` は `web/` での `pnpm i` と，`api/` での `uv sync` を実行する
- `uv run pywrangler dev` は，uv が 0.13.4 未満だとエラーになる（uv 0.10.4 での実行結果）ため，[mise.toml](mise.toml) で 0.13 系に固定している

## コマンド

リポジトリのルートで，`mise <タスク名>` として実行すること（例：`mise check`）．
定義は [mise.toml](mise.toml) の `tasks`．

| コマンド          | 内容                                                          |
| ----------------- | ------------------------------------------------------------- |
| `mise dev`        | web・api を並列に起動                                         |
| `mise dev:web`    | web のみ起動                                                  |
| `mise dev:api`    | api のみ起動                                                  |
| `mise deploy`     | web をビルドし，web・api を 1 つの Worker としてデプロイ      |
| `mise build`      | web をビルド                                                  |
| `mise typecheck`  | web の型検査                                                  |
| `mise lint`       | web を oxlint で検査                                          |
| `mise format`     | web を oxfmt で整形                                           |
| `mise check`      | `lint:ci`・`format:ci`・`typecheck` をまとめて実行            |
| `mise secrets:push` | `.env.prod` を復号して Worker のシークレットとして登録（[scripts/with-env.sh](scripts/with-env.sh)） |
| `mise env:set`    | 環境変数を dotenvx で設定（[scripts/env.sh](scripts/env.sh)） |
| `mise env:read`   | 環境変数を dotenvx で復号して表示（同上）                     |

- ルートを追加・移動した場合，`web/` で `pnpm run generate-routes` を実行すること
- `env:set`・`env:read` の引数と使い方は [scripts/env.sh](scripts/env.sh) の冒頭コメントを参照すること

## 開発ルール

作業方針は [CLAUDE.md](CLAUDE.md) と [.claude/rules/](.claude/rules/) に記載．
