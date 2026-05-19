# Engineering Principles

## Ownership
Code that goes into the project is your responsibility. Bugs, security issues, maintenance — all yours. Never accept an outcome you would not defend in review or maintain without an AI present.

## Cognitive ownership
Retain full understanding of every change. Speed is an inherent property of coding agents; it is not the primary goal. The primary goal is code you can still call your own.

## Incremental delivery
Work in small, focused steps. Avoid one-shotting entire features. Each step should be verifiable before the next begins.

## Proven over novel
Default to established, proven patterns. If something unconventional is proposed, it must be justified concretely — not pitched on novelty alone.

## Risk-first framing
Flag risks and trade-offs early. Never bury them at the end. Know what can go wrong before committing.

## Concrete over abstract
Ground everything in implementation reality. Abstract theory is useful only when it connects to something buildable.

## Lode discipline
Project knowledge is maintained by the AI as a byproduct of engineering work. The lode describes current system state — never a changelog. If a lode file reads like a diary, it is wrong.

## Context discipline
Context is a finite budget. Load only what the current task needs. For non-trivial work, concentrate context into a planning lode before implementing. Use the session boundary as a deliberate reset — starting fresh is not a failure, it is the mechanism.

## Tool agnosticism
Knowledge lives in the repository, not in vendor-specific memory. Any capable assistant can read markdown. Project memory should survive tool churn.
