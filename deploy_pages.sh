#!/bin/sh
# Publish the two interactive apps to GitHub Pages (saulnierjb.github.io/recipes/).
# This repo is its own Pages site, served from docs/ on main.
# Usage: ./deploy_pages.sh "Commit message"
# The canonical sources stay in sources/; docs/ only receives copies.
set -eu

msg="${1:?usage: deploy_pages.sh \"commit message\"}"
here="$(cd "$(dirname "$0")" && pwd)"

git -C "$here" pull --ff-only
mkdir -p "$here/docs"
cp "$here/sources/shopping_list_app.html" "$here/docs/shopping-list.html"
cp "$here/sources/recipe_book_app.html" "$here/docs/recipe-book.html"
# An executable bit makes GitHub Pages refuse the deploy silently.
chmod 644 "$here/docs/"*.html

git -C "$here" add -A
if git -C "$here" diff --cached --quiet; then
  echo "Nothing changed: the site already has these versions."
  exit 0
fi
git -C "$here" commit -m "$msg"
git -C "$here" push
echo "Pushed. Live in about a minute:"
echo "  https://saulnierjb.github.io/recipes/shopping-list.html"
echo "  https://saulnierjb.github.io/recipes/recipe-book.html"
