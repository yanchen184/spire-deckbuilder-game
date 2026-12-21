#!/usr/bin/env bash
# Builds crazygames/emberstair/emberstair-crazygames.zip (index.html at the zip root). Run from anywhere.
set -euo pipefail
cd "$(dirname "$0")/../.."
npm run build:crazygames
rm -f crazygames/emberstair/emberstair-crazygames.zip
tar -a -c -f crazygames/emberstair/emberstair-crazygames.zip -C dist-crazygames index.html assets
