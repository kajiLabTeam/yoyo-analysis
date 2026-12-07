# yoyo-analysis

リポジトリの概要と，開発環境のセットアップ・基本コマンドを示す．
対象読者は，このリポジトリで開発を始める開発者．

## 構成

| ディレクトリ | 内容                                       |
| ------------ | ------------------------------------------ |
| `web/`       | Web アプリ（React・TanStack Router・Vite） |
| `api/`       | API（FastAPI・Cloudflare Python Workers）  |
| `scripts/`   | 開発用スクリプト                           |

ツールのバージョンは [mise.toml](mise.toml) で管理

## セットアップ

[mise](https://mise.jdx.dev/) を導入したうえで，リポジトリのルートで実行すること．

```bash
mise install
```

## コマンド

リポジトリのルートで，`mise <タスク名>` として実行すること（例：`mise check`）．
定義は [mise.toml](mise.toml) の `tasks`．

| コマンド          | 内容                                                          |
| ----------------- | ------------------------------------------------------------- |
| `mise dev`        | web・api を並列に起動                                         |
| `mise deploy`     | web をビルドし，web・api を 1 つの Worker としてデプロイ      |
| `mise typecheck`  | web の型検査                                                  |
| `mise lint`       | web を oxlint で検査                                          |
| `mise format`     | web を oxfmt で整形                                           |
| `mise check`      | `lint:ci`・`format:ci`・`typecheck` をまとめて実行            |
| `mise secrets:push` | `.env.prod` を復号して Worker のシークレットとして登録（[scripts/with-env.sh](scripts/with-env.sh)） |
| `mise env:set`    | 環境変数を dotenvx で設定（[scripts/env.sh](scripts/env.sh)） |
| `mise env:read`   | 環境変数を dotenvx で復号して表示（同上）                     |

## 開発ルール

作業方針は [CLAUDE.md](CLAUDE.md) と [.claude/rules/](.claude/rules/) に記載．
