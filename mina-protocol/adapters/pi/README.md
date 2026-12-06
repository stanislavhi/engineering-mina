# pi adapter

- `extensions/append-profiles.ts`: copy to `~/.pi/agent/extensions/`. It adds every `~/.pi/agent/append/<name>.md` you turn on with `/append <name>` to the system prompt, re-read on every message. Mina is on by default in repos that have a `mina/` folder. Install the protocol with `ln -s /path/to/MINA.md ~/.pi/agent/append/mina.md`.
- `pi-mina-nudge/`: optional pi package. When you confirm work ("looks good", "done", "commit") in a repo with `mina/`, it adds a reminder to update Mina, listing files changed since the last Mina update. Add its path to `packages` in `~/.pi/agent/settings.json`. Tests: `node --experimental-strip-types --test test/*.test.ts`. Off switch: `PI_MINA_NUDGE=0`.
- `commands.md`: lifecycle prompt shortcuts.
