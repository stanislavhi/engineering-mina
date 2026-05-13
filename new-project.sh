#!/usr/bin/env bash
# Bootstrap a new project with Lode Coding structure.
# Run from the project root.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SYSTEM_PROMPT="$SCRIPT_DIR/../lode/prompts/SystemPrompt.txt"

echo "Bootstrapping Lode Coding structure..."

# Create lode scaffold
mkdir -p lode/plans lode/sessions lode/tmp

# Create stub files if they don't exist
for f in lode/summary.md lode/terminology.md lode/practices.md lode/lode-map.md; do
    if [ ! -f "$f" ]; then
        touch "$f"
        echo "  created $f"
    else
        echo "  skipped $f (exists)"
    fi
done

# Add lode/tmp/ to .gitignore
if [ -f .gitignore ]; then
    if ! grep -q "lode/tmp/" .gitignore; then
        echo "lode/tmp/" >> .gitignore
        echo "  added lode/tmp/ to .gitignore"
    fi
else
    echo "lode/tmp/" > .gitignore
    echo "  created .gitignore with lode/tmp/"
fi

# Inject system prompt into CLAUDE.md (Claude Code)
if [ -f "$SYSTEM_PROMPT" ]; then
    if [ ! -f CLAUDE.md ]; then
        cat "$SYSTEM_PROMPT" > CLAUDE.md
        echo "  created CLAUDE.md with Lode Coding system prompt"
    elif ! grep -q "Lode Coding" CLAUDE.md; then
        echo "" >> CLAUDE.md
        cat "$SYSTEM_PROMPT" >> CLAUDE.md
        echo "  appended Lode Coding system prompt to CLAUDE.md"
    else
        echo "  skipped CLAUDE.md (Lode Coding already present)"
    fi
else
    echo "  warning: SystemPrompt.txt not found at $SYSTEM_PROMPT"
    echo "  manually append ~/IdeaProjects/lode/prompts/SystemPrompt.txt to CLAUDE.md"
fi

echo ""
echo "Done. Next steps:"
echo "  1. Start a Claude Code session"
echo "  2. Tell the AI: 'Examine the codebase and populate lode/ starting with summary.md and lode-map.md'"
echo "  3. Reference meta-lode at session start: 'Read ~/IdeaProjects/engineering-lode/lode-map.md for my engineering standards'"
