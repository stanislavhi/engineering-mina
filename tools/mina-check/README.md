# mina-check

Mechanical checks for a Mina folder. No dependencies; Node 18.3 or later.

```sh
node /path/to/engineering-mina/tools/mina-check/mina-check.mjs           # from anywhere inside the project
node .../mina-check.mjs --mina docs/mina --strict --json                 # options
```

Run it in the settle checklist (MINA.md, step 3), in a pre-commit hook, or in CI.

## Checks

| Kind | Severity | Meaning |
|---|---|---|
| `broken-pointer` | error | A `path:line` pointer names a file that does not exist, or a directory |
| `pointer-out-of-range` | error | The line (or `line-end` range) is past the end of the file |
| `broken-link` | error | A relative markdown link in a Mina file resolves to nothing |
| `map-missing` / `map-missing-entry` | error | `mina-map.md` is absent, or a Mina file is not listed in it |
| `map-dead-entry` | error | The map lists a file that does not exist |
| `map-no-trigger` | error | A map entry has no `— read when <task>` trigger |
| `outdated` | warning | Code the file points to changed after the file was last updated |
| `too-long` | warning | Over 250 lines; decompose |
| `no-history` | warning | Mina has no git history, so the outdated check cannot run |

Pointers are read from inline code spans outside fenced blocks, relative to the repository root. Pointers abbreviated with `...` or written as placeholders are counted but not checked. A token without a `/` is treated as a pointer only if that file exists at the root, so `localhost:8080` is ignored.

## Outdated check

A Mina file covers the code files it points to: valid `path:line` pointers and inline-code paths of existing files outside `mina/`. Directories are not covered, so mentioning `src/` in `architecture.md` does not make it outdated on every commit.

The file is outdated when a covered file changed after the Mina file's last update:

- **Repo tracks `mina/`:** compares against the last commit that touched the Mina file. Squash merges that carry code and Mina together stay fresh.
- **`mina/` has its own repository:** compares against the `Code-Commit: <sha>` trailer of the Mina file's last commit (MINA.md asks for it). Without a trailer, falls back to commit time, which can be wrong after rebases.
- Uncommitted changes to covered code count; an uncommitted edit to the Mina file itself counts as being updated.

Outdated means "look again", not "wrong": a refactor that keeps behaviour still triggers it. Use the audit ([`docs/audit.md`](../../docs/audit.md)) to check claims.

## Exit codes

`0` clean (warnings allowed), `1` errors, or any finding with `--strict`, `2` usage error or no Mina folder.

## Tests

```sh
cd tools/mina-check && node --test test/*.test.mjs
```
