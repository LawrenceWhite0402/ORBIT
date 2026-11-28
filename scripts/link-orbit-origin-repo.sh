#!/usr/bin/env bash
# 将本仓库 main 推送到 Origin 正式仓库 carlos04020030/<slug>。
# 用法：./scripts/link-orbit-origin-repo.sh [slug]
# 默认 slug：ORBIT（Origin 正式仓库 carlos04020030/ORBIT）

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SLUG="${1:-ORBIT}"
REMOTE_NAME="${ORBIT_REMOTE_NAME:-orbit}"
REMOTE_URL="https://origin.cursor.com/git/carlos04020030/${SLUG}.git"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "错误：当前目录不是 git 仓库。" >&2
  exit 1
fi

if git remote get-url "$REMOTE_NAME" >/dev/null 2>&1; then
  git remote set-url "$REMOTE_NAME" "$REMOTE_URL"
else
  git remote add "$REMOTE_NAME" "$REMOTE_URL"
fi

echo "推送到 ${REMOTE_URL} (分支 main) …"
git push -u "$REMOTE_NAME" main

echo ""
echo "完成。正式仓库：carlos04020030/${SLUG}"
echo "若要将默认 origin 指向该仓库，可在本地执行："
echo "  git remote set-url origin ${REMOTE_URL}"