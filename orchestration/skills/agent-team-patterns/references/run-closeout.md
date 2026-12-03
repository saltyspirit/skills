# Run closeout

The lead coordinates cleanup; a separate cleanup worker is not needed by default. These steps do not grant deletion permission.

- At setup, assign a dedicated run workspace or scratch directory where practical. Place large workspaces, copies and runtimes on the storage volume designated by the operator. Record who created each temporary resource and why. A scratch path, temporary-looking name or untracked Git status is not proof of ownership.
- Collect each worker’s list of created, disposable and still-needed items. On failure or cancellation, retain partial work and the diagnostics needed to resume it. Do not automatically delete a failed run.
- Before final cleanup, confirm relevant workers have stopped, integration and verification are complete, and required deliverables and referenced evidence are saved outside the workspace to be removed. Preserve unmerged changes and unresolved-failure diagnostics. If a condition cannot be confirmed, leave cleanup pending.
- Remove only clearly run-owned disposable items within existing permissions. Never delete pre-existing files, unrelated untracked files or items of uncertain ownership. For Git worktrees and external resources, use the relevant safe removal procedure rather than directory deletion. Leave uncertain items in place and report them.
- Keep a record outside any directory being removed: what was removed, what was retained and why, and any cleanup still pending.