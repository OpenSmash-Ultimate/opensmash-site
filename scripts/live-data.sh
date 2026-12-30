#!/usr/bin/env bash
# Keeps the `data` branch up to date: every INTERVAL_S seconds until LOOP_S have passed. The branch is always ONE commit
# without a past (nothing piles up in the repository), made apart from the working copy, whose branch is never touched.
set -u
INTERVAL_S="${INTERVAL_S:-150}"; LOOP_S="${LOOP_S:-21000}"; REMOTE="${REMOTE:-origin}"
repo="$(cd "$(dirname "$0")/.." && pwd)"; tmp="$(mktemp -d)"; data="$tmp/data"; mkdir "$data"
export GIT_DIR; GIT_DIR="$(git -C "$repo" rev-parse --absolute-git-dir)"
export GIT_AUTHOR_NAME="github-actions[bot]" GIT_AUTHOR_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

# What the branch holds now. Only "there is no such branch" (2) starts from nothing: after any other failure the archive on it
# would be lost with the next push.
git ls-remote --exit-code --heads "$REMOTE" data > /dev/null; code=$?
if [ "$code" = 0 ]; then
  git fetch -q --depth 1 "$REMOTE" refs/heads/data && git archive FETCH_HEAD | tar -x -C "$data" || exit 1
elif [ "$code" != 2 ]; then exit 1; fi
echo '{"git":{"deploymentEnabled":false}}' > "$data/vercel.json"   # (these commits are not a new site to build)

args=(); [ "${GSP_ARCHIVE:-}" = on ] && args=(--archive)
end=$(( $(date +%s) + LOOP_S )); last=""
while :; do
  node "$repo/scripts/live-data.mjs" "$data" ${args[@]+"${args[@]}"} || echo "failed, going on"
  tree="$(cd "$data" && export GIT_WORK_TREE="$data" GIT_INDEX_FILE="$tmp/index" && git add -A . && git write-tree)"
  if [ -n "$tree" ] && [ "$tree" != "$last" ]; then
    commit="$(git commit-tree "$tree" -m "Live data $(date -u +%Y-%m-%dT%H:%M:%SZ)")"
    if git push -q --force "$REMOTE" "$commit:refs/heads/data"; then last="$tree"; echo pushed; else echo "push failed, again at the next turn"; fi
  fi
  [ $(( $(date +%s) + INTERVAL_S )) -ge "$end" ] && break
  sleep "$INTERVAL_S"
done
