#!/bin/zsh
cd -- "${0:A:h}"
if [[ ! -d node_modules ]]; then
  npm ci || exit 1
fi
if [[ ! -f dist/index.html ]]; then
  npm run build || exit 1
fi
if curl -fsS http://localhost:4173/ >/dev/null 2>&1; then
  open http://localhost:4173/
else
  (sleep 2; open http://localhost:4173/) &
  npm run preview
fi
