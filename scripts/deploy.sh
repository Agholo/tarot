#!/bin/sh
# Builds the site and publishes dist/ to the gh-pages branch, which GitHub Pages serves.
# Usage: npm run deploy
set -eu

cd "$(dirname "$0")/.."

remote=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
commit=$(git rev-parse --short HEAD)

# A project site is served from /<repository>/. For a custom domain: BASE_PATH=/ npm run deploy
repo=$(basename "$remote" .git)
base=${BASE_PATH:-/$repo/}

npx tsc -b
npx vite build --base="$base"

# Pages has no rewrite rules; serving the app as the 404 page lets deep links such as
# /cards/the-magician load. .nojekyll stops Pages from running the files through Jekyll.
cp dist/index.html dist/404.html
touch dist/.nojekyll

# gh-pages holds only the latest build, so it is replaced on every deploy.
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "Deploy $commit"
git push -q --force "$remote" gh-pages
rm -rf .git

echo "Published $commit to gh-pages with base $base"
