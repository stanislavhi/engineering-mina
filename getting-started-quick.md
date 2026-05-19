# Getting Started in 5 Minutes

No prior Lode Coding knowledge needed.

## 1 — Clone the meta-lode

```bash
git clone <this-repo> ~/engineering-lode
```

## 2 — Bootstrap your project

```bash
cd ~/your-project

# Solo project (lode is tracked in git):
~/engineering-lode/new-project.sh

# Company project (lode stays local, only code goes to remote):
~/engineering-lode/new-project.sh --company
```

This creates `lode/` in your project, injects the system prompt, and installs the session commands.

## 3 — Add your engineer profile

Open `~/engineering-lode/summary.md` and fill in your role, stack, and communication preferences. The AI reads this to calibrate how it works with you.

## 4 — Start your first session

**Claude Code**: open the project directory, start a session. The system prompt is already in `CLAUDE.md`.

**Copilot**: run `copilot --agent lode` from the project directory.

Tell the AI:
```
Read lode/lode-map.md. This is a new project — examine the codebase and populate lode/:
start with summary.md (one paragraph), then lode-map.md (index every module),
then one file per major domain.
```

The AI builds the initial lode from what it finds. For a greenfield project, describe the architecture conversationally — it captures what you say.

## 5 — Work

Seed each session with:
```
Read ~/engineering-lode/lode-map.md for my engineering standards.
Then read lode/lode-map.md for this project.
Current task: <one sentence>.
```

For anything non-trivial, run a **planning session** first:
- Tell the AI the task, discuss the approach in chat mode
- Ask it to write `lode/tmp/plan-today-topic.md`
- Start a fresh session from that file to implement

At the end of any session: type `/closeout` (Claude Code) or `"run closeout"` (Copilot). This updates the lode and commits everything.

If the session drifts mid-way: `/reanchor` (Claude Code) or `"run reanchor"` (Copilot).

---

That's the full workflow. Read `workflow.md` when you want the mechanics behind it.
