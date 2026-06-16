#!/bin/bash
# Build the self-contained index.html:
#   wizard.jsx --(esbuild)--> compiled JS, inlined with vendored React UMDs.
# Vendored: react.min.js / react-dom.min.js (18.3.1 UMD production).
# Usage: ./build.sh   then   npx vercel deploy --prod --yes
set -euo pipefail
cd "$(dirname "$0")"

ESBUILD=/Users/MohitAsthana/Documents/igtre-studio/node_modules/.bin/esbuild
"$ESBUILD" wizard.jsx --jsx=transform --format=iife --outfile=/tmp/cew-compiled.js --log-level=warning

python3 - <<'EOF'
head = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MohitOS · Cold Email — Campaign Wizard preview</title>
<!--
  Standalone interactive preview of the cold-email campaign wizard, synced to
  the real React build in igtre-studio/src/app/cold-email/_components/wizard/.
  FULLY SELF-CONTAINED: React inlined, JSX precompiled (esbuild) - renders
  offline and in sandboxed preview panels. Launch shows the composed idea
  brief (mock) instead of POSTing /api/campaign-runs.
  Source: wizard.jsx · Build: ./build.sh
-->
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  html, body, #root { margin: 0; height: 100%; }
  * { box-sizing: border-box; }
  body { font-family: 'Space Grotesk','IBM Plex Sans',system-ui,sans-serif; -webkit-font-smoothing: antialiased; }
  @keyframes sbBlink { 50% { opacity: 0; } }
  ::-webkit-scrollbar { width: 9px; height: 9px; }
  ::-webkit-scrollbar-thumb { background: rgba(137,126,108,.4); border-radius: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  input::placeholder, textarea::placeholder { color: rgba(137,126,108,.7); }
  textarea { font-family: inherit; }
</style>
</head>
<body>
<div id="root"></div>
<script>
'''
react = open('react.min.js').read()
reactdom = open('react-dom.min.js').read()
app = open('/tmp/cew-compiled.js').read()
assert '</script' not in app and '</script' not in react and '</script' not in reactdom, "script-close collision"
out = head + react + '\n</' + 'script>\n<script>\n' + reactdom + '\n</' + 'script>\n<script>\n' + app + '\n</' + 'script>\n</body>\n</html>\n'
open('index.html','w').write(out)
print("index.html:", len(out), "bytes")
EOF
