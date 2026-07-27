# The library

One folder per technique. No categories, no nesting. Search by tag and medium, not by browsing a tree.

```
techniques/<slug>/
  TECHNIQUE.md    the method, and the headstart prompt
  EVIDENCE.md     seed prompt, environment, what came out
  assets/         only when the licence permits redistribution
```

## Finding something

```bash
# by medium
grep -rl "^medium: 3d-web" techniques/

# by tag
grep -rl "tags:.*shaders" techniques/

# by what it claims to do
grep -ri -A3 "## What it does" techniques/ | less

# only the proven ones
grep -rl "^maturity: proven" techniques/
```

## Reading an entry

Skip to `## Headstart prompt` first. If it is not something you would paste into your agent right now, the rest of the entry is background reading, not a tool.

Then read `## What we tried that failed`. It usually saves more time than the technique itself.

Check `maturity` before you trust a number:

- `proven` reproduces from `EVIDENCE.md`
- `promising` worked once, believed but not isolated
- `folklore` believed, never demonstrated, still often useful

## Adding one

Do not write it yourself. See [CONTRIBUTE.md](../CONTRIBUTE.md), hand it to your agent.

`_template/` is the starting point and is checked by the validator for structure, so keep its headings intact if you edit it.
