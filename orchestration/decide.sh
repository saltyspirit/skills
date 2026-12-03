#!/usr/bin/env bash
# Pass a sanitized task summary, then optionally a worker role and allowed model:effort pairs.
set -euo pipefail
summary=${1:?Missing safe summary}; shift
if (($# == 0)); then
 criteria='{"none":"One thread; small or tightly coupled work", "builder_verifier":"One result with checkable requirements and independent verification", "parallel_lanes":"Independent components with separate owners", "best_of_n":"Competing solutions with a reliable evaluator", "council":"Independent proposals from distinct models for a judgment call", "specialist_reviewers":"One artifact with several distinct risk areas"}'
 question='Select the simplest suitable pattern for this task.'
else
 role=$1; shift; (($# > 0)) || exit 2
 criteria=$(jq -nc --args '$ARGS.positional|map({key:.,value:.})|from_entries' "$@")
 question="Select the least costly suitable model and reasoning effort for this worker role: $role."
fi
body=$(jq -nc --arg state "$summary" --arg q "$question" --argjson c "$criteria" '{model:"typesafe/jev-1.13",state:$state,questions:{selection:{type:"choice",instructions:$q,criteria:$c}}}')
curl --silent --show-error --fail --max-time 25 -H @<(printf 'Authorization: Bearer %s\n' "${OPENROUTER_API_KEY:?}") -H 'Content-Type: application/json' --data-binary "$body" https://openrouter.ai/api/alpha/decisions | jq -e --argjson criteria "$criteria" 'select(.model|startswith("typesafe/jev-1.13")) | .answers.selection.choice as $c | select($criteria|has($c)) | {model,choice:$c,usage,id}'
