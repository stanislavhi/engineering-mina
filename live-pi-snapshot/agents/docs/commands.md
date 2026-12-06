# Mina Commands — Tool-Specific Shortcuts

These are optional convenience shortcuts for the three Mina lifecycle actions (anchor, re-anchor, closeout). They are **not** part of the method — the method lives in the mina agent definition and is tool-agnostic. These commands just save you from retyping the lifecycle prompts.

Keep these out of project instruction files. They are per-tool, per-developer convenience, not shared project knowledge.

---

## Pi

Use `@mina` to invoke the Mina agent, then use these as prompts:

**anchor**
```
Anchor this session using the Mina method. Read mina/mina-map.md, mina/summary.md,
and mina/terminology.md, then load the Mina files relevant to my first request.
Confirm your domain knowledge briefly before proceeding.
```

**re-anchor (mid-session reset)**
```
Re-anchor. Discard speculative context from this session. Re-read mina/mina-map.md
and the Mina files relevant to the task I'm now working on. Summarize where we
stand in two or three sentences, then continue.
```

**closeout (session end)**
```
Close out this session per the Mina method:
1. Update every Mina file touched this session to current system state.
2. Strip historical narration and changelog commentary from those files.
3. Verify mina/mina-map.md matches the actual Mina files; fix if not.
4. If work is incomplete, write a handover to mina/tmp/ (task state, decisions,
   approaches tried, blockers, next steps).
```

---

## Notes
- The wording deliberately matches the lifecycle section of the agent prompt, so behaviour is identical whether you trigger it by command or by typing it out.
- If you switch tools, the commands change but the method does not — that's the point of keeping them separate.
