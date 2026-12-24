# Vumbnail Skills

Add Vimeo and YouTube thumbnails to your project with a coding agent.

Run this in the project where you want to use the skill.

```sh
npx skills add ThatGuySam/vumbnail-skills --skill vumbnail
```

Then ask your agent to “Use Vumbnail to turn the video links on this page into a responsive gallery. Load each player only when clicked.”

[Read the skill](skills/vumbnail/SKILL.md) · [Skills CLI](https://skills.sh/docs) · [Vumbnail docs](https://vumbnail.com/docs/)

The skill contains instructions only. It does not install a runtime dependency or register your domain. Web JPEGs work without a key. [Animated thumbnails](https://animated-beta.vumbnail.com/docs) require additional setup.

## Contributing

Read [PROJECT.md](PROJECT.md) and run `bash scripts/verify.sh` before committing.
