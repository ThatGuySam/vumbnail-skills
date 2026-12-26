# Vumbnail Skills

Developers install the public instructions in skills/vumbnail/SKILL.md with the command in README.md. Keep gallery examples, JPEG rules and animation setup aligned with Vumbnail’s public docs. No service runs here. Git is the only durable state.

## Commands

- Run one test file with `bun test tests/git-policy.test.ts`.
- Check changed files only with `git diff --check`.
- Run the full local checks with `bash scripts/verify.sh`.
- Check a staged commit with `bash scripts/verify-scope.sh local`. For a committed range use `BASE=$(git rev-parse HEAD^) bash scripts/verify-scope.sh ci`. Documents keep link, table, manifest and security-policy checks. Everything else, including any `SKILL.md`, runs full verification. The commit hook runs the scoped starter checks and a separate secret scan.

## Examples

`examples/` holds the code from vumbnail.com/docs, one folder per page and one per language. A script in the private website repository writes it, so change a sample there, not here.

## Publication

The own-work profile is active. Pushing main publishes the files on GitHub and makes the skill available to installers. No website deploy runs. Use public examples only. Keep credentials, traffic data and private video IDs outside this repository.

## Handoff

The gallery example validates two public URL formats, preserves a YouTube start time and shares one selected player across tiles. Email instructions cover private beta access, credentials and unlisted links. After publishing, compare the installed instructions with the repository and verify that the skills directory links to this skill.
