#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
for cmd in git bash curl jq flock node; do command -v "$cmd" >/dev/null; done
for f in SKILL.md references/{local-routing,manual-runs,run-closeout}.md; do test -s "skills/agent-team-patterns/$f"; done
umask 077
t=$(mktemp -d); trap 'rm -rf -- "$t"' EXIT
cp report.mjs write-result.sh "$t/"
jq -n '{id:"first",prompt:"Compare two labels.",pattern:"none",prompts:0,decisions:0,start:1700000000,end:1700000004,result:"Complete. Labels compared.",workers:[{role:"lead",actual:"example",assignment:"existing lead",seconds:4,tokens:null}]}' > "$t/first.json"
jq '.id="second"' "$t/first.json" > "$t/second.json"
for id in first second second; do bash "$t/write-result.sh" "$t/$id.json" >/dev/null; done
node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8");if(!s.startsWith("<!-- orchestration:second -->")||s.split("<!-- orchestration:").length!==3||!s.includes("<!-- orchestration:first -->")||!s.includes("Unavailable (0 measured)"))process.exit(1)' "$t/runs.md"
printf 'PASS: dependencies, skill references, report order, duplicate handling, and missing usage.\n'
