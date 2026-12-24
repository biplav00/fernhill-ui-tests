#!/usr/bin/env bash
# Picks the tests for a CI run and how many machines to use.
# Usage: pick-tests.sh <none|smoke|sanity|changed|regression|full> [area tags without the @, such as auth,checkout]
# Prints "grep=" and "shards=" lines for GITHUB_OUTPUT.
set -euo pipefail

suite=$1
areas=${2:-}
base=${BASE:-origin/main}
tests_per_shard=100
max_shards=8

everything='.*'
case $suite in
  none) ;;
  smoke) grep='@smoke' ;;
  regression) grep='@smoke|@regression' ;;
  full) grep=$everything ;;
  sanity)
    [[ $areas =~ ^[a-z]+(,[a-z]+)*$ ]] || { echo "sanity needs areas, such as auth,checkout. Got: '$areas'" >&2; exit 1; }
    grep='@smoke'
    for area in ${areas//,/ }; do
      grep -rqE "@$area\b" tests || echo "::warning::No tests are tagged @$area yet. Only smoke tests cover it." >&2
      grep+="|@$area\b"
    done
    ;;
  changed)
    code=$(git diff --name-only "$base...HEAD" | grep -vE '^docs/|\.md$' || true)
    if [[ -z $code ]]; then
      suite=none
    # Playwright follows imports, so it cannot see the effect of config, dependency or workflow changes.
    elif grep -qvE '^(tests|src)/' <<< "$code"; then
      grep=$everything
    else
      files=$(npx playwright test --only-changed="$base" --pass-with-no-tests --list --reporter=json | jq -r '.suites[].file')
      grep='@smoke'
      for file in $files; do grep+="| ${file//./\\.}"; done
    fi
    ;;
  *) echo "Unknown suite: '$suite'" >&2; exit 1 ;;
esac

if [[ $suite == none ]]; then
  echo "No tests needed" >&2
  echo "shards=[]"
  exit
fi

count=$(npx playwright test --grep "$grep" --list --reporter=json | jq '[.. | .specs? // empty | length] | add')
shards=$(( (count + tests_per_shard - 1) / tests_per_shard ))
(( shards <= max_shards )) || shards=$max_shards

echo "Suite $suite: $count tests on $shards machine(s)" >&2
echo "grep=$grep"
echo "shards=$(jq -cn --argjson n "$shards" '[range(1; $n + 1)]')"
