---
name: agent-team-patterns
description: Use when the user requests an orchestration run.
disable-model-invocation: true
---
# Choose the team for the task

Start only when the user explicitly selects this skill or asks to use it. Use ASD-STE100 Simplified Technical English when speaking to the user. There is no hook and no end-of-run judge. Follow [manual runs](references/manual-runs.md) at the start, during work and when the user says `write the result`.

Keep simple or tightly coupled work in one thread. Use the guide below to choose a pattern. Combine patterns only when each added worker has a distinct job. For a large change or a costly failure, add specialist review.

| Choose this pattern | When | How to run it |
|---|---|---|
| Builder and verifier | One result has checkable requirements. | Have one worker build it and a fresh verifier check it. Recheck failed criteria against the corrected revision. |
| Parallel lanes | Independent pieces can be combined. | Agree on interfaces and assign disjoint paths. Dispatch independent lanes together; sequence changes to a shared interface. Inspect each lane’s changes and run integration tests on the combined revision. |
| Best of N | Competing solutions have a reliable evaluator. | Fix the baseline, N, evaluator, metric and tie rule before dispatch. Run the same task and checks under identical conditions. Reject candidates with failed or unverified required checks. If none qualify, report **no winner**. Retest the winner after integration. |
| Council of models | A judgment call has no decisive test. | Load [local routing](references/local-routing.md) before choosing models. Collect independent proposals, remove author identifiers, shuffle the proposals and have fresh judges apply the same rubric. Compare reasons as well as votes; leave unresolved trade-offs to the decision owner. |
| Specialist reviewers | One result carries distinct risks. | Assign each fresh reviewer a risk, such as accessibility or data exposure. Ask for the location, consequence and evidence of each finding. Verify findings before editing; recheck affected findings after fixes. |

## Before dispatch

Use `delegate_task` for session work and the existing Kanban workflow for durable work. For a status question, read the current task, its latest attempt and its dependencies without restarting it. For an explicit resume request, check for an active worker first. If none owns the work, record what changed on the existing task, resume only the unfinished assignment and verify that the worker accepted it. A repeated request does not authorize a second builder. If considering JEV, load [local routing](references/local-routing.md) before sending any context. Set limits proportionate to the task: workers, concurrency, attempts or review rounds, and elapsed time. Cap spend where measurable; otherwise cap calls and state that cost is uncertain.

At every agent handoff, check that the recipient may receive the full prompt and supporting material. If not, choose an authorized route or ask before sharing. Label and copy the original task prompt **verbatim** from its source. Include applicable user corrections verbatim in order; the latest applicable correction governs. Separately state the assignment, context summary, acceptance criteria, exact input revision, allowed actions and expected evidence. The assignment limits authority; a summary or redaction never stands in for the original prompt.

For an independent review, supply the approved requirements, constraints, relevant decision records, exact artifact or snapshot, and evidence needed to check it. When a signature controls release, give the verifier two questions: does this exact revision pass the offline checks, and what remains necessary to activate it? Keep activation on hold without blocking authorized offline work. Ask the owner to sign only when the reviewed revision and the action the signature permits are both known. Keep the builder’s self-assessment and persuasive explanation out of the initial review; consult them afterward if a finding needs clarification. Restrict reviewer tools where available. A read-only instruction does not enforce permissions.

Give parallel lanes and competing candidates separate workspaces from the same baseline. Directories do not isolate databases, browser sessions, cloud resources, credentials or deployment targets. Prefer isolated test resources. Assign one owner per shared mutable resource and sequence necessary writes through that owner.

## Return and closeout

Each worker returns the exact artifact location and revision where applicable; each criterion marked **pass, fail or unverified**; checks actually performed and evidence locations; and remaining risks, blockers or decisions. Separate observations from assumptions. List temporary files and resources created, what can be removed and what must remain.

On timeout, failure or budget exhaustion, preserve useful partial results, name unmet criteria and retry only within the agreed limits. Report incomplete work and missing checks. The lead verifies consequential claims before integration or publication and reports the route, evidence checked and open decisions. Merge, publication and deployment stay with the authorized owner; reviewer agreement does not authorize release.

The lead coordinates cleanup. Load [run closeout](references/run-closeout.md) when allocating workspaces or temporary resources and again before removing anything.