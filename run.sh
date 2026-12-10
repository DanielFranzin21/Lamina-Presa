#!/bin/bash
# uso: tests/run.sh script.py  (sobe um servidor estático, roda o teste, derruba o servidor)
cd "$(dirname "$0")/.."
python3 -m http.server 8765 >/dev/null 2>&1 & SP=$!
sleep 1; python3 "$@"; RC=$?; kill $SP 2>/dev/null; exit $RC
