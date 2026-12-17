#!/usr/bin/env bash
# Make a private, buildable copy of this package for a parallel worker:
#   tools/sandbox.sh DIR      (DIR must not exist)
# The copy shares node_modules by symlink and has its own vite config, so
#   cd DIR && npx vite build      builds DIR/dist without touching the package,
# and a half-written file in one sandbox can't break another worker's build.
set -euo pipefail
PKG="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$1"
[ -e "$DIR" ] && { echo "exists: $DIR" >&2; exit 1; }
mkdir -p "$DIR"
cp -R "$PKG/src" "$PKG/index.html" "$PKG/style.css" "$PKG/public" "$DIR/"
ln -s "$PKG/../../node_modules" "$DIR/node_modules"
printf "import { defineConfig } from 'vite'\nexport default defineConfig({ base: './', build: { outDir: 'dist', emptyOutDir: true } })\n" > "$DIR/vite.config.js"
echo "$DIR"
