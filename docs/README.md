# Documentation Map

Use the templates in `docs/templates/`. Keep the plan and progress in one file.

## Global document types

| Job | Path |
|---|---|
| Source-backed investigation | `docs/research/<topic>-YYYY-MM-DD.md` |
| Plan and ongoing progress | `docs/plans/<topic>-YYYY-MM-DD.md` |
| Nygard architecture decision | `docs/decisions/<topic>-YYYY-MM-DD.md` |
| Durable verification evidence | `docs/verification/<topic>-YYYY-MM-DD.md` |
| Repository-wide convention | `docs/conventions/<topic>.md` |
| Reusable document starting point | `docs/templates/<type>.md` |

Create a folder only when its first real document exists.

## Initiative slices

Promote an ongoing product, client, campaign, event, or subsystem to
`docs/<initiative>/` when it needs a stable entrypoint, spans multiple document
types, or accumulates roughly ten dated documents.

The slice README owns status, start-here links, folder rules, and sensitivity
notes. Add only the typed subfolders that contain real material.
