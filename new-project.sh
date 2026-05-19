#!/usr/bin/env bash
# Bootstrap a new project with Lode Coding structure.
# Run from the project root: ~/path/to/engineering-lode/new-project.sh
#
# Usage:
#   new-project.sh           # solo mode: lode/ is git-tracked
#   new-project.sh --company # company mode: lode/ is git-ignored (only code goes to the remote)
#
# No external dependencies — system prompt is bundled in prompts/system-prompt.txt

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SYSTEM_PROMPT="$SCRIPT_DIR/prompts/system-prompt.txt"
TEMPLATES="$SCRIPT_DIR/templates"
COMPANY_MODE=false

for arg in "$@"; do
    if [ "$arg" = "--company" ]; then
        COMPANY_MODE=true
    fi
done

echo "Bootstrapping Lode Coding structure in: $(pwd)"
[ "$COMPANY_MODE" = true ] && echo "  mode: company (lode/ will be git-ignored)"
echo ""

# Create lode scaffold
mkdir -p lode/plans lode/sessions lode/tmp

# .gitkeep for sessions/ so the dir is tracked (in solo mode)
touch lode/sessions/.gitkeep

# Create lode files from templates (skip if already exist)
DESTS="lode/summary.md lode/terminology.md lode/practices.md lode/lode-map.md"
SRCS="$TEMPLATES/lode-summary.md $TEMPLATES/lode-terminology.md $TEMPLATES/lode-practices.md $TEMPLATES/lode-map.md"

set -- $DESTS
for src in $SRCS; do
    dest="$1"; shift
    if [ ! -f "$dest" ]; then
        if [ -f "$src" ]; then
            cp "$src" "$dest"
            echo "  created $dest (from template)"
        else
            touch "$dest"
            echo "  created $dest (empty — template not found)"
        fi
    else
        echo "  skipped $dest (exists)"
    fi
done

# Update .gitignore
gitignore_append() {
    local entry="$1"
    if [ -f .gitignore ]; then
        if ! grep -qF "$entry" .gitignore; then
            printf '\n%s\n' "$entry" >> .gitignore
            echo "  added $entry to .gitignore"
        else
            echo "  skipped .gitignore ($entry already present)"
        fi
    else
        printf '%s\n' "$entry" > .gitignore
        echo "  created .gitignore with $entry"
    fi
}

gitignore_append "lode/tmp/"

if [ "$COMPANY_MODE" = true ]; then
    gitignore_append "lode/"
fi

# Inject system prompt into CLAUDE.md (Claude Code)
# Uses a sentinel so injection is idempotent and upgradeable
SENTINEL="<!-- lode-coding-system-prompt -->"
if [ -f "$SYSTEM_PROMPT" ]; then
    if [ ! -f CLAUDE.md ]; then
        printf '%s\n' "$SENTINEL" > CLAUDE.md
        cat "$SYSTEM_PROMPT" >> CLAUDE.md
        echo "  created CLAUDE.md with Lode Coding system prompt"
    elif ! grep -qF "$SENTINEL" CLAUDE.md; then
        printf '\n%s\n' "$SENTINEL" >> CLAUDE.md
        cat "$SYSTEM_PROMPT" >> CLAUDE.md
        echo "  appended Lode Coding system prompt to CLAUDE.md"
    else
        echo "  skipped CLAUDE.md (sentinel already present — run with --upgrade to replace)"
    fi
else
    echo "  warning: prompts/system-prompt.txt not found — CLAUDE.md not updated"
fi

# Install Claude Code slash commands
if [ -d "$SCRIPT_DIR/commands" ]; then
    mkdir -p .claude/commands
    if [ -f "$SCRIPT_DIR/commands/closeout.md" ]; then
        cp "$SCRIPT_DIR/commands/closeout.md" .claude/commands/closeout.md
    fi
    if [ -f "$SCRIPT_DIR/commands/reanchor.md" ]; then
        cp "$SCRIPT_DIR/commands/reanchor.md" .claude/commands/reanchor.md
    fi
    echo "  installed /closeout and /reanchor to .claude/commands/"
fi

# Install Copilot agent to ~/.copilot/agents/ (used by `copilot --agent lode`)
COPILOT_AGENTS="$HOME/.copilot/agents"
if [ -d "$COPILOT_AGENTS" ]; then
    if [ -f "$SCRIPT_DIR/copilot-agent.md" ]; then
        cp "$SCRIPT_DIR/copilot-agent.md" "$COPILOT_AGENTS/lode.agent.md"
        echo "  installed copilot agent to $COPILOT_AGENTS/lode.agent.md"
        echo "  start with: copilot --agent lode  (or /agent menu)"
    fi
fi

# Install Cursor rules (only if project already uses Cursor)
if [ -d ".cursor" ]; then
    mkdir -p .cursor/rules
    if [ -f "$SCRIPT_DIR/commands/closeout.md" ]; then
        cp "$SCRIPT_DIR/commands/closeout.md" .cursor/rules/closeout.mdc
    fi
    if [ -f "$SCRIPT_DIR/commands/reanchor.md" ]; then
        cp "$SCRIPT_DIR/commands/reanchor.md" .cursor/rules/reanchor.mdc
    fi
    echo "  installed closeout and reanchor rules to .cursor/rules/"
    echo "  note: Cursor .mdc files require YAML frontmatter to activate as rules"
fi

echo ""
echo "Done. Next steps:"
echo "  1. Start a Claude Code session in this directory"
echo "  2. Tell the AI:"
echo "     'This is a new project. Read lode/lode-map.md."
echo "      Examine the codebase and populate lode/ — start with summary.md (one paragraph),"
echo "      then lode-map.md (index every module), then one file per major domain.'"
echo "  3. Seed with your meta-lode at every session start:"
echo "     'Read ~/engineering-lode/lode-map.md for my engineering standards, then lode/lode-map.md for this project.'"
