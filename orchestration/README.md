# Orchestration for Hermes Agent

Use this skill when you want Hermes to decide whether a task needs more than one agent. You start the run yourself. JEV selects a pattern and recommends a model and reasoning effort for each new worker. The current agent stays in charge. The shell scripts request decisions and write reports; the Hermes agent dispatches workers and checks their results. There is no background hook or final judge.

## Ask Hermes to install it

Paste this prompt into the Hermes profile where you want to use the skill:

```text
Install agent-team-patterns from https://github.com/saltyspirit/orchestration for my current Hermes profile only. Follow the README. Keep the helper scripts in the checkout and install the full skill directory, including its references. If a checkout or skill already exists, compare it first. Ask before replacing local changes.

Inspect the scripts, check the dependencies, and run the offline smoke test. Verify that this profile can find the skill. Tell me what passed and what I still need for live routing. Do not start a paid run or ask me to paste an API key into chat.

Then show me one example request I can copy to start a run. Explain when I will see JEV’s pattern and worker assignments, how to ask for a change, and when to say “write the result” in the same chat. Give me the local path where my private report will be saved.
```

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

The [pattern guide](skills/agent-team-patterns/SKILL.md) covers a single thread, builder and verifier, parallel lanes, best of N, a council of models, and specialist reviewers.

## Write the result

When the workers have finished and the lead has checked their work, the lead tells you the result is ready. The run stays open. Ask for a correction to keep working on the same task, or send this message **in the chat where you started the run**:

> write the result

You do not need a run ID or a shell command. If a worker is still running or waiting for your answer, the lead tells you what remains. It does not cancel the worker or close the run. For example, answer a verifier’s open question first, wait for the lead’s update, then send `write the result` again.

Once the work has stopped, the lead closes the run with one of three outcomes: **Complete** if the required checks passed, **Incomplete** if a check failed or evidence is missing, or **Cancelled** if you stopped the work. The lead uses the private record in `runs/<id>/run.json` to add the report to **`runs.md` in your orchestration checkout**. The first report creates the file. Each later report goes above the earlier ones. Repeating the command for the same run does not add a duplicate, call JEV, or start more work.

### Read a run report

Each report has two tables:

| Table | What to look for |
|---|---|
| Run summary | The time work ended (Croatian date format, Zagreb time), your original prompt, JEV’s pattern and its description, extra prompts and decisions, final outcome, total run time, and total tokens. `none` means JEV chose a single thread; `unavailable` means it returned no usable choice. |
| Worker details | Each worker’s role, the model and reasoning effort JEV assigned, the model and effort used, seconds, and tokens. The existing lead is listed separately because JEV did not select it. |

Run time excludes the wait for you to request the report. Do not add worker times to calculate run time: workers can run at the same time. Extra prompt and decision counts exclude the original request and `write the result`. If a worker’s token count is missing, the report shows the measured subtotal instead of guessing the total. For example, `Unavailable (900 measured)` means at least 900 tokens were counted, not that the whole run used 900.

**Keep reports private.** They include your original prompt verbatim. Git excludes `runs.md`, the `runs/` directory, and local notes; anyone with access to the checkout may still be able to read them.

### Test without starting a run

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
