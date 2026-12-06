# Mina audit

An on-demand check that what Mina files claim is still true of the code. Run it when Mina feels unreliable, before a large change in an area, or periodically on long-lived projects. Never automatically: it reads a lot of code and costs tokens accordingly.

It complements `mina-check` ([`tools/mina-check`](../tools/mina-check)): the checker finds mechanical problems (broken `path:line` pointers, map gaps, files whose code changed since their last update) for free; the audit finds claims that are wrong even though every pointer still resolves.

## Prompt

Replace `<scope>` with a `mina/` folder or file. Audit one boundary at a time; a whole Mina in one pass exceeds what a session can verify carefully.

```
Audit the Mina for <scope>.
1. If mina-check is available, run it and fix its errors first. Start the audit with the
   files it reports as outdated.
2. For each Mina file in scope, list its concrete claims: behaviour, invariants, contracts,
   commands, helper locations, rationale tied to code.
3. Check each claim against the code it points to, then against the code that implements
   the behaviour if the pointer is not enough. Code is the source of truth.
4. Report per file: claims that are false, outdated, or unverifiable, each with the code
   evidence (path:line) and the proposed Mina fix. Do not report claims that hold.
5. Wait for my confirmation, then apply the confirmed fixes as current state, and run the
   settle checklist.
```

## What it does not do

- It does not judge the code. A Mina file that accurately describes bad code passes; raise the code problem separately.
- It does not prove completeness. Missing knowledge (an integration with no file, a helper nobody listed) surfaces only if you ask for it: add "and list what this area does that no Mina file covers" to step 4.
