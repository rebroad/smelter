# skills

Generated. Do not edit anything in here by hand, `tools/build-skill.mjs` overwrites it.

## Install

Claude Code, per project or globally:

```bash
git clone https://github.com/matthewcosier/smelter.git /tmp/smelter
mkdir -p .claude/skills
cp -r /tmp/smelter/skills/smelter .claude/skills/
```

Swap `.claude/skills` for `~/.claude/skills` to install it for every project.

Other agents read plain markdown, so `skills/smelter/SKILL.md` works as a rules file, a context file, or a paste. The frontmatter is the only Claude-specific part and it is harmless elsewhere.

There is deliberately no piped installer. `docs/security.md` bans `curl | sh` in entries, so it would be odd to ship one here.

## What is in it

- **Standing rules** are entries marked `kind: practice`, inlined in full. Standards agents do not follow by default, so they apply every time.
- **Reach for these** are entries marked `kind: technique`, listed with their conditions and a link. They apply only when the condition matches, so they stay out of context until they are needed.

That split is what keeps the skill small as the library grows.

## Pin it

Copying the directory pins you to that commit, which is what you want. Re-run the copy to update, and read the diff first. A merged pull request is a change you have not reviewed. See `docs/security.md`.
