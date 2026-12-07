---
paths:
  - 'api/**/*.py'
---

# API の命名ルール

API のエンドポイント（パス・HTTP メソッド）とハンドラの命名を定める．
対象読者は，API にエンドポイントを追加する開発者と AI エージェント．
ファイルの配置は [directory-structure.md](directory-structure.md) の api の節に従うこと．

## パス

- パスはリソースを表す名詞の複数形で表し，動詞を含めないこと（例：`/analyses`．`/analyze` は動詞のため不可）
- すべてのパスの先頭に `/api` を付けること
  - [main.py](../../api/src/main.py) の `/api` のルーターに，feature のルーターを `include_router` で取り込むため
- feature のルーターの `prefix` は，リソースのパスにすること（例：`/analyses`）
  - feature のディレクトリ名と揃えること（[directory-structure.md](directory-structure.md) を参照）

## HTTP メソッド

操作は HTTP メソッドで表すこと．

| 操作 | メソッド・パス（例）                         |
| ---- | -------------------------------------------- |
| 一覧 | `GET /analyses`                              |
| 詳細 | `GET /analyses/{id}`                         |
| 作成 | `POST /analyses`                             |
| 更新 | `PUT /analyses/{id}`・`PATCH /analyses/{id}` |
| 削除 | `DELETE /analyses/{id}`                      |

## ハンドラ

- ハンドラのファイル名は `<動詞>_<リソースの単数形>.py` とすること（例：`usecases/create_analysis.py`）
  - 一覧は複数形とすること（例：`usecases/list_analyses.py`）
- ハンドラの関数名は，ファイル名と同じにすること（例：`create_analysis`）
