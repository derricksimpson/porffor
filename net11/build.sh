#!/usr/bin/env bash
# builds native/libmylib.so (+ .h and .json) from lib/mylib.ts, linux only for now
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$here/native"

node --experimental-import-text \
  --disable-warning=ExperimentalWarning \
  --disable-warning=MODULE_TYPELESS_PACKAGE_JSON \
  "$here/../runtime/index.js" shared "$here/lib/mylib.ts" -o "$here/native/libmylib.so"
