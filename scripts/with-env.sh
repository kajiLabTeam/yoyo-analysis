#!/bin/sh
# .env.<local|prod> を dotenvx で復号し，一時ファイルに書いて，その path を渡してコマンドを実行する．
# 一時ファイルは，コマンドの終了時に消す．復号鍵はリポジトリのルートの .env.keys を使う．
#
# 使い方（path は実行場所からの相対．例は api/ で実行する場合）：
#   sh ../scripts/with-env.sh <local|prod> <コマンド> [引数...]
# コマンドの引数に含まれる __ENV_FILE__ は，復号した一時ファイルの path に置き換える．
#   例：sh ../scripts/with-env.sh local uv run pywrangler dev --env-file __ENV_FILE__

set -eu

if [ "$#" -lt 2 ]; then
  echo "使い方：sh scripts/with-env.sh <local|prod> <コマンド> [引数...]" >&2
  exit 1
fi

name="$1"
shift

case "$name" in
  local | prod) ;;
  *)
    echo "環境には local，prod のいずれかを指定してください．" >&2
    exit 1
    ;;
esac

repo_root="$(git rev-parse --show-toplevel)"
env_file="$repo_root/.env.$name"
env_keys_file="$repo_root/.env.keys"

if [ ! -f "$env_file" ]; then
  echo ".env.$name が見つかりません．mise run env:set $name <KEY> で作成してください．" >&2
  exit 1
fi

umask 077
tmp_file="$(mktemp)"
trap 'rm -f "$tmp_file"' EXIT
trap 'exit 1' HUP INT TERM

dotenvx decrypt -f "$env_file" -fk "$env_keys_file" --stdout > "$tmp_file"

# __ENV_FILE__ を一時ファイルの path に置き換えた引数列を作る
for arg in "$@"; do
  shift
  if [ "$arg" = "__ENV_FILE__" ]; then
    set -- "$@" "$tmp_file"
  else
    set -- "$@" "$arg"
  fi
done

# exec すると trap が効かず一時ファイルが残るため，子プロセスとして実行する
"$@"
