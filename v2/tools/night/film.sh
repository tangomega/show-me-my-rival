#!/bin/bash
# Builds a page of its own and films a job on it, at most three at a time on this machine:   v2/tools/night/film.sh <name> '<job of script.js>'      output in /tmp/film/<name>/
set -u; here="$(cd "$(dirname "$0")" && pwd)"; out=/tmp/film/$1; mkdir -p "$out"
( n=0; while :; do for i in 1 2 3; do exec 9>/tmp/film/.slot$i; if flock -n 9; then n=$i; break 2; fi; done; sleep 2; done
  rm -rf "$out"/*.jpg "$out"/*.png; node "$here/../build_night.js" --out "$out/night.html" | tail -1
  node -e 'const j=JSON.parse(process.argv[1]);j.page=j.page||process.argv[2]+"/night.html";j.out=process.argv[2];j.view=j.view||"360x640";process.stdout.write(JSON.stringify(j))' "$2" "$out" > "$out/job.json"
  timeout 420 node "$here/script.js" "$out/job.json"; ls "$out" | grep -v '^f[0-9]' | tr '\n' ' ' ) 
