#!/bin/sh
# WRANGLER_ENV に対応する .env.<環境> の値を，dotenvx で設定・取得する．
# 環境は mise のタスクで切り替える（例：mise stg run env:set api WORKOS_API_KEY）．
# 復号鍵はリポジトリのルートの .env.keys を使う．
#
# 使い方（リポジトリのルートで実行する）：
# - mise run env:set <api|web> <KEY> [--plain]：値を暗号化して設定する
#   - シェルの履歴に値を残さないよう，VALUE は引数ではなく実行後に標準入力から受け取る
#   - --plain を付けると暗号化せずに設定する
# - mise run env:read <api|web> <KEY>：値を復号して表示する

set -eu
# KEY の検証で [A-Za-z] がロケールによって他の文字にも一致しないよう，C ロケールで判定する
export LC_ALL=C

usage() {
  echo "使い方：" >&2
  echo "  mise <dev|stg|prod> run env:set <api|web> <KEY> [--plain]" >&2
  echo "  mise <dev|stg|prod> run env:read <api|web> <KEY>" >&2
  exit 1
}

if [ "$#" -lt 3 ]; then
  usage
fi

command="$1"
target="$2"
key="$3"
shift 3

case "$target" in
  api | web) ;;
  *)
    echo "対象には api，web のいずれかを指定してください．" >&2
    usage
    ;;
esac

case "$key" in
  [A-Za-z_]*) ;;
  *)
    echo "KEY には英字または _ で始まる名前を指定してください．" >&2
    exit 1
    ;;
esac
case "$key" in
  *[!A-Za-z0-9_]*)
    echo "KEY には英数字と _ のみを使ってください．" >&2
    exit 1
    ;;
esac

wrangler_env="${WRANGLER_ENV:-dev}"

case "$wrangler_env" in
  dev | stg | prod) ;;
  *)
    echo "WRANGLER_ENV には dev，stg，prod のいずれかを指定してください．" >&2
    exit 1
    ;;
esac

repo_root="$(git rev-parse --show-toplevel)"
env_file="$repo_root/$target/.env.$wrangler_env"
env_keys_file="$repo_root/.env.keys"

# 環境の指定を間違えていないか確かめられるよう，対象のファイルを表示する
echo "対象：$target/.env.$wrangler_env" >&2

set_value() {
  # dotenvx set の -f は複数のファイルを受け取るため，保存先が増えないよう追加の引数は --plain だけに限る
  case "$#:${1:-}" in
    0: | 1:--plain) ;;
    *) usage ;;
  esac

  # 端末から入力する場合は，画面に値を表示しない
  if [ -t 0 ]; then
    trap 'stty echo' EXIT
    trap 'exit 1' HUP INT TERM
    stty -echo
  fi
  printf 'VALUE: ' >&2
  IFS= read -r value || true
  if [ -t 0 ]; then
    stty echo
  fi
  echo >&2
  if [ -z "$value" ]; then
    echo "VALUE が空です．" >&2
    exit 1
  fi
  # dotenvx は復号時に $NAME・${NAME} を変数として展開し，$(...) をコマンドとして実行するため，そのまま残すには \$ と書く
  case "$value" in
    *\$*) echo "注意：VALUE の \$ は復号時に展開されます（\$NAME は変数，\$(...) はコマンドの実行結果）．文字として残す場合は \\\$ と入力してください．" >&2 ;;
  esac

  # dotenvx set はファイルがないと何も設定せずに成功するため，空のファイルを作ってから設定する
  created=false
  if [ ! -f "$env_file" ]; then
    : > "$env_file"
    created=true
  fi

  if ! dotenvx set -f "$env_file" -fk "$env_keys_file" "$@" -- "$key" "$value"; then
    # 次回の実行で空のファイルに対して処理が進まないよう，作成したファイルを消す
    if [ "$created" = true ]; then
      rm -f "$env_file"
    fi
    exit 1
  fi
  if [ "$created" = true ]; then
    echo "$target/.env.$wrangler_env を作成しました．" >&2
  fi
}

read_value() {
  if [ "$#" -ne 0 ]; then
    usage
  fi

  if [ ! -f "$env_file" ]; then
    echo "$target/.env.$wrangler_env が見つかりません．" >&2
    exit 1
  fi

  # 既定ではシェルの環境変数がファイルの値より優先されるため，--overload でファイルの値を返す
  dotenvx get -f "$env_file" -fk "$env_keys_file" --overload -- "$key"
}

case "$command" in
  set) set_value "$@" ;;
  read) read_value "$@" ;;
  *) usage ;;
esac
