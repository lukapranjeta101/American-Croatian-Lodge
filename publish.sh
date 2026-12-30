#!/bin/sh
# Builds the site and publishes it to the GitHub Pages preview.
set -e
cd "$(dirname "$0")"
rm -rf dist
SITE=https://lukapranjeta101.github.io/American-Croatian-Lodge/ node build.mjs
touch dist/.nojekyll

# Commit dist to the gh-pages branch without touching the current branch or its files
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/pages-index"
rm -f "$GIT_INDEX_FILE"
git --work-tree=dist add -A .
tree=$(git write-tree)
rm -f "$GIT_INDEX_FILE"
git fetch -q origin gh-pages 2>/dev/null && parent="-p $(git rev-parse FETCH_HEAD)" || parent=""
commit=$(git commit-tree "$tree" $parent -m "Publish site")
git -c http.postBuffer=157286400 push origin "$commit:refs/heads/gh-pages"
