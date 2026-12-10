# skills

Generated. Do not edit anything in here by hand, `tools/build-skill.mjs` overwrites it.

## Install

Clone the repository once, then copy the skill folder into the directory used by
your agent. On Linux, for example:

```bash
git clone https://github.com/matthewcosier/smelter.git /var/tmp/smelter
```

| Agent | This project | All your projects |
|---|---|---|
| Codex | `mkdir -p .agents/skills && cp -r /var/tmp/smelter/skills/smelter .agents/skills/` | `mkdir -p ~/.agents/skills && cp -r /var/tmp/smelter/skills/smelter ~/.agents/skills/` |
| Claude Code | `mkdir -p .claude/skills && cp -r /var/tmp/smelter/skills/smelter .claude/skills/` | `mkdir -p ~/.claude/skills && cp -r /var/tmp/smelter/skills/smelter ~/.claude/skills/` |

For other agents, use their documented skills directory or provide
`skills/smelter/SKILL.md` as a rules or context file. The skill is plain Markdown;
its frontmatter is compatible with Codex and is only Claude-specific metadata.

There is deliberately no piped installer. `docs/security.md` bans `curl | sh` in entries, so it would be odd to ship one here.

## What is in it

- **Standing rules** are entries marked `kind: practice`, inlined in full. Standards agents do not follow by default, so they apply every time.
- **Reach for these** are entries marked `kind: technique`, listed with their conditions and a link. They apply only when the condition matches, so they stay out of context until they are needed.

That split is what keeps the skill small as the library grows.

## Pin it

Copying the directory pins you to that commit, which is what you want. Re-run the copy to update, and read the diff first. A merged pull request is a change you have not reviewed. See `docs/security.md`.
