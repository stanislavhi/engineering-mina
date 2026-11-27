# Claude Code adapter

Two ways to use Mina:

1. **Main session (recommended):** start Claude Code with the method appended to its system prompt. Add to your shell profile:
   ```sh
   mina() {
     claude --append-system-prompt "$(sed '1,/^---$/d' "$HOME/.claude/agents/mina-agent.md")" "$@"
   }
   ```
2. **Agent file:** copy `mina-agent.md` to `~/.claude/agents/` (it is `MINA.md` plus frontmatter). The launcher above reads it from there.

Rebuild `mina-agent.md` after editing `MINA.md`: the frontmatter block plus the file.
