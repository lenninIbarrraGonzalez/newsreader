#!/usr/bin/env bash
# Deploy app to webOS TV
# Uses Node.js 18 for ares-* compatibility (ares-tools don't support Node 24+)

set -e

source "$HOME/.nvm/nvm.sh"
nvm use 18 --silent

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(dirname "$SCRIPT_DIR")"

IPK=$(ls "$APP_DIR"/build/*.ipk 2>/dev/null | head -1)

if [ -z "$IPK" ]; then
  echo "Error: no .ipk found in build/"
  exit 1
fi

echo "Installing $IPK on myTV..."
ares-install --device myTV "$IPK"

echo "Launching com.lgtv.newsreader..."
ares-launch --device myTV com.lgtv.newsreader

echo "Done."
