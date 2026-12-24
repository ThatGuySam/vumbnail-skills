# Vumbnail Skills

Developers install the public instructions in skills/vumbnail/SKILL.md with the command in README.md. Keep gallery examples, JPEG rules and animation setup aligned with Vumbnail’s public docs. No service runs here. Git is the only durable state.

## Commands

- Run one test file with `bun test tests/git-policy.test.ts`.
- Check changed files only with `git diff --check`.
- Run the full local checks with `bash scripts/verify.sh`.

## Publication

The own-work profile is active. Pushing main publishes the files on GitHub and makes the skill available to installers. No website deploy runs. Use public examples only. Keep credentials, traffic data and private video IDs outside this repository.

## Handoff

Initial release of the vumbnail skill. Confirm discovery with `npx skills add ThatGuySam/vumbnail-skills --list` and check the directory listing after publication.
