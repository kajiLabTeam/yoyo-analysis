# yoyo-analysis

リポジトリの概要と，開発者・AI エージェント向けの作業方針を示す．

## 構成

| ディレクトリ | 内容                                       |
| ------------ | ------------------------------------------ |
| `web/`       | Web アプリ（React・TanStack Router・Vite） |
| `api/`       | API（FastAPI・Cloudflare Python Workers）  |
| `docs/`      | ドキュメント                               |

- pnpm は `web/` の中でのみ使う（[web/pnpm-workspace.yaml](web/pnpm-workspace.yaml)）
- `api/` は Python で，uv で管理し，`pyproject.toml`・`uv.lock`・`pylock.toml`・`wrangler.jsonc` は `api/` に置く（[api/pyproject.toml](api/pyproject.toml)）。pywrangler は `pyproject.toml` と同じ場所の `wrangler.jsonc` を探すため
- oxlint・oxfmt は `web/` の依存で，対象も `web/` のみ
- ツールのバージョンは [mise.toml](mise.toml) で管理

## コマンド

ルートの [mise.toml](mise.toml) の `tasks` から，`mise` で実行すること．

```bash
mise dev        # web・api を並列に起動
mise dev:web    # web のみ起動
mise dev:api    # api のみ起動
mise build      # web をビルド
mise lint       # web を oxlint で検査
mise format     # web を oxfmt で整形
mise check      # lint:ci・format:ci・typecheck をまとめて実行
```

- ルートを追加・移動した場合，`web/` で `pnpm run generate-routes` を実行すること

## ルール

作業前に，対象に応じて [.claude/rules/](.claude/rules/) のルールを読むこと．

| ルール                                                         | 内容                    |
| -------------------------------------------------------------- | ----------------------- |
| [common.md](.claude/rules/common.md)                           | 共通ルール・検証の手順  |
| [directory-structure.md](.claude/rules/directory-structure.md) | ディレクトリ構成        |
| [typescript.md](.claude/rules/typescript.md)                   | TypeScript コーディング |
| [jsx.md](.claude/rules/jsx.md)                                 | JSX コーディング        |
| [naming.md](.claude/rules/naming.md)                           | 命名                    |
| [api-naming.md](.claude/rules/api-naming.md)                   | API の命名              |
| [comment.md](.claude/rules/comment.md)                         | コメント                |
| [testing.md](.claude/rules/testing.md)                         | テスト                  |
| [documents.md](.claude/rules/documents.md)                     | ドキュメント作成        |
