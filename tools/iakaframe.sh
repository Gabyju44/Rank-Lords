#!/bin/sh
# Installe la commande iakaframe (licence MIT, https://github.com/iakasju/iakaframe), version figée et relue.
set -e
V=2c823d6ebe5ebfb7731a2866ffc7c74a9841a565
D="${TMPDIR:-/tmp}/iakaframe-$V"
command -v iakaframe >/dev/null && { echo "iakaframe est déjà installé."; exit 0; }
if [ ! -d "$D/cli" ]; then
  mkdir -p "$D"; git -C "$D" init -q
  git -C "$D" fetch -q --depth 1 https://github.com/iakasju/iakaframe "$V"
  git -C "$D" checkout -q FETCH_HEAD
fi
npm install -g --ignore-scripts "$D/cli"
echo "iakaframe est installé."
