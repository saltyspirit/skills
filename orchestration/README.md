# Orchestration for Hermes Agent

Use this skill when you want Hermes to decide whether a task needs more than one agent. You start the run yourself. JEV selects a pattern and recommends a model and reasoning effort for each new worker. The current agent stays in charge. The shell scripts request decisions and write reports; the Hermes agent dispatches workers and checks their results. There is no background hook or final judge.

## Install

Use a Linux account with [Hermes Agent](https://hermes-agent.nousresearch.com/docs), Git, Bash, curl, jq, Node.js (tested with 22), and `flock` from util-linux. The scripts use Node’s standard library; there are no npm packages to install. Live routing needs an OpenRouter account with access to [JEV](https://openrouter.ai/typesafe/jev-1.13). Workers need their own authorized model routes. Use a configured Hermes Kanban board for work that must outlive the session.

```bash
mkdir -p "$HOME/projects"
git clone https://github.com/saltyspirit/orchestration.git "$HOME/projects/orchestration"
cd "$HOME/projects/orchestration"
export ORCHESTRATION_HOME="$PWD"
bash smoke-test.sh
```

Install the skill in the profile that will run it. This example uses the default profile and refuses to replace an existing skill:

```bash
skills_dir="${HERMES_HOME:-$HOME/.hermes}/skills"
mkdir -p "$skills_dir"
(test ! -e "$skills_dir/agent-team-patterns" && cp -R skills/agent-team-patterns "$skills_dir/")
```

Start a fresh Hermes chat in that profile. If the skill already exists, compare the installed files with this copy before updating. Supply `OPENROUTER_API_KEY` through the profile’s secret manager or its launch environment. A variable set in a terminal does not automatically reach an already running Desktop app. Keep the key out of chat and source control.

## Use the skill

> Use `agent-team-patterns` to compare two approaches to importing a CSV file. Give me a recommendation. Do not change the application.

The lead sends JEV a sanitized task summary. It tells you which pattern JEV chose and why the team uses it. Before each worker starts, you see its role, model, and reasoning effort. If the run uses Kanban, you also get the board name. A worker waiting for your answer still has an open assignment.

The [pattern guide](skills/agent-team-patterns/SKILL.md) covers a single thread, builder and verifier, parallel lanes, best of N, a council of models, and specialist reviewers. When the work is ready, you can ask for a change or say **write the result**. That command closes the run and puts its report at the top of `runs.md`. The report shows the original prompt, decisions, outcome, worker time and usage. Missing measurements stay marked unavailable. Run reports, worker records, and local notes are excluded from Git. They may contain verbatim prompts; control access to the checkout itself.

For an offline check, run `bash smoke-test.sh`. It uses sample data in a temporary directory, does not contact a provider, and does not change your reports. To test live routing with an approved example, run `bash decide.sh 'Compare two short public labels.'` with the key available. This makes one billable API call; it does not start a worker.

## Adapt it for another user

| Change | Where and how |
|---|---|
| Profile and paths | Copy the skill into that user’s profile. Set `ORCHESTRATION_HOME` to their checkout in the Hermes runtime, or use `$HOME/projects/orchestration`. Keep separate checkouts for users who must not share reports. |
| Providers, models and effort | Edit [local routing](skills/agent-team-patterns/references/local-routing.md). List the providers allowed to receive that user’s data. Pass only available `model:effort` pairs to `decide.sh`; use `default` when a provider cannot set the effort. Remove the example Codex or Neon routes from the [manual run procedure](skills/agent-team-patterns/references/manual-runs.md) if the user does not have them. |
| Language and reports | Set the chat language in `SKILL.md`. To change Croatian report dates, edit the locale, time zone and displayed zone label in `report.mjs`. The defaults are `hr-HR` and `Europe/Zagreb`. |
| Storage and cleanup | Set the user’s scratch volume in [Run closeout](skills/agent-team-patterns/references/run-closeout.md). Keep deliverables and evidence outside any directory that will be removed. |
| Permissions and limits | Set worker, time and spend limits for the task. Select the appropriate Kanban board and release owner. A model recommendation does not grant access or permission to publish. |

After editing the repository copy, review the differences and update the installed skill in that user’s profile. Run the offline test again before sending a real task.
