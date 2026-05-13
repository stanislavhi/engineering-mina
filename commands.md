# Session Commands

Two commands power the Lode Coding workflow: `/closeout` and `/reanchor`. The command content lives in `commands/closeout.md` and `commands/reanchor.md` — plain markdown, tool-agnostic. Installation is tool-specific.

## What the commands do

**`/closeout`** — end-of-session ritual. Updates all affected lode files, graduates staged knowledge, writes session lode for unresolved items, commits code + lode together. See `commands/closeout.md` for the full step list.

**`/reanchor`** — re-grounds a drifting session. Re-reads core lode files, loads domain lode for the current task, reconciles contradictions, states next action. See `commands/reanchor.md`.

---

## Installation by tool

### Claude Code

Copy to `.claude/commands/` in the project root. Claude Code discovers any `.md` file in this directory as a `/command-name` slash command.

```bash
mkdir -p .claude/commands
cp ~/IdeaProjects/engineering-lode/commands/closeout.md .claude/commands/closeout.md
cp ~/IdeaProjects/engineering-lode/commands/reanchor.md .claude/commands/reanchor.md
```

Invoke with `/closeout` and `/reanchor` in the chat input.

`new-project.sh` does this automatically.

---

### Cursor

Cursor exposes custom prompts via `.cursor/rules/` (project-level) or `~/.cursor/rules/` (global). Each `.mdc` file becomes a reusable rule the agent can apply.

```bash
mkdir -p .cursor/rules
cp ~/IdeaProjects/engineering-lode/commands/closeout.md .cursor/rules/closeout.mdc
cp ~/IdeaProjects/engineering-lode/commands/reanchor.md .cursor/rules/reanchor.mdc
```

In Cursor chat, reference the rule explicitly: `"Run the closeout rule"` or `"Apply @closeout"` depending on Cursor version. Cursor does not have a `/command` shorthand — you prompt the rule by name.

Alternatively, paste the command content directly into the Cursor system prompt (Settings → Rules for AI) to make it always-available without explicit invocation.

---

### GitHub Copilot (VS Code)

Copilot supports custom agents via `~/.copilot/agents/`. Each `.agent.md` file is a named agent with its own system prompt and instructions.

The bundled `copilot-agent.md` in this repo already includes the lode workflow. To add the commands as explicit instructions inside that agent, append the closeout/reanchor steps to `copilot-agent.md` under an `## Instructions` section.

```bash
cp ~/IdeaProjects/engineering-lode/copilot-agent.md ~/.copilot/agents/lode.agent.md
```

Invoke in Copilot chat with `@lode closeout` or `@lode reanchor`.

Note: Copilot does not support `/slash` commands directly — the agent name is the dispatch mechanism.

---

### JetBrains AI (Junie / AI Assistant)

JetBrains AI Assistant supports custom prompts via **Prompt Library** (Settings → Tools → AI Assistant → Prompt Library). Each saved prompt is accessible from the chat input.

```
1. Open Settings → Tools → AI Assistant → Prompt Library
2. Click + to add a new prompt
3. Name: "Closeout" — paste contents of commands/closeout.md
4. Name: "Reanchor" — paste contents of commands/reanchor.md
```

Invoke by clicking the prompt name in the Prompt Library panel or by typing its name in the chat and selecting from autocomplete.

No file-based install — prompts are stored in IDE settings and not project-portable. For team sharing, export via Settings → Export Settings.

---

### Any tool (manual fallback)

Paste the relevant command content directly into the chat when needed:

```
[paste contents of commands/closeout.md]
```

This always works. It's less ergonomic but fully portable to any AI tool with a chat interface.

---

## Keeping commands in sync

The command content in `commands/closeout.md` and `commands/reanchor.md` is the single source of truth. If you update the workflow, update those files and re-copy to your tool's install location.

The `new-project.sh` script only installs for Claude Code automatically. For other tools, re-run the manual install step after pulling changes.
