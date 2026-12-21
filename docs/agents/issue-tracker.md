# Issue tracker: GitHub

Issues and specs for `cruzmarcus/jobpulse` live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies and follow the repo template sections (**Overview, Context, Scope, Out of Scope, Suggestion of Implementation**).
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards. Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Blocking**: Prefer GitHub native issue dependencies (`gh issue edit <child> --add-blocked-by <blocker>`), or fall back to `Blocked by: #<n>` at the top of the child body.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: Post the explanation with `gh issue comment <number> --body "..."`, then `gh issue close <number>`.

Infer the repo from `git remote -v`; always verify `gh repo view --json nameWithOwner` returns `cruzmarcus/jobpulse` before creating issues.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo ever treats external PRs as feature requests.)_

## When a skill says "publish to the issue tracker"

Create a GitHub issue in `cruzmarcus/jobpulse`.

## When a skill says "fetch the relevant ticket"

Read it via `gh issue view <number> --json number,title,body,labels,comments`.
