# Cost Manager – Working Process

## Workflow for every code task

1. New branch from main: `git switch -c feature/<task-name>`. Never work on main.
2. Write the task's code.
3. Run `npm run lint` and `npm run build` and fix failures.
4. Before commit: review the diff with the `cost-manager-code-review` skill (or `/code-review`) and fix the findings.
5. Commit with a clear message; split unrelated changes into separate commits.
6. Push and open a PR against main explaining what changed and why.
7. Review the PR diff again; fix with more commits on the same branch.
8. Merge only after review passed, checks are green, no conflicts, and the user said to merge.
9. Cleanup: `git switch main`, `git pull`, delete the old branch.

## Rules
- Do not commit, push, open a PR or merge without explicit approval from the user.
- Merge is always after the review, never before.
