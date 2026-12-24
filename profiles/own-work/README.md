# Own Work

Apply this only to a repository that is Sam's own work. It lets agents commit
by path, push to `main`, and merge `main` without asking each time.

- Leave it out of client and shared repositories. Other people's agents read
  the same `AGENTS.md`, so applying it there would change how they work.
- On Tiki, also add `ThatGuySam/<repository>` to
  `notes-search/tools/agent-hooks/own-repos.json`. That turns on the shared
  command list and the finish-line check.
- If a push deploys the project, write that and Sam's answer in `PROJECT.md`.
