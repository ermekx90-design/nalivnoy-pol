#!/usr/bin/env bash
# Собирает веб-приложение в папку docs/ из исходников в src/.
#   src/app.html            — калькулятор (тот же файл, что в артефакте claude.ai)
#   src/head.html, foot.html — обёртка: манифест, иконки, режим «как приложение», работа без интернета
#   src/install-banner.html — подсказка «На экран Домой»
set -euo pipefail
cd "$(dirname "$0")"
rm -rf docs && mkdir -p docs

VERSION="$(date -u +%Y%m%d%H%M)"

{
  cat src/head.html
  # в артефакте первые две строки — <title> и служебный meta claude.ai; в приложении они в head
  tail -n +3 src/app.html | sed '/<div class="app">/r src/install-banner.html'
  cat src/foot.html
} > docs/index.html

sed "s/__VERSION__/${VERSION}/" src/sw.js > docs/sw.js
cp src/manifest.webmanifest docs/
touch docs/.nojekyll
node render-icons.js
echo "Готово: docs/ (версия ${VERSION})"
