#!/usr/bin/env bash
# Bootstrap a new project with Lode Coding structure.
# Run from the project root: ~/path/to/engineering-lode/new-project.sh
# No external dependencies — system prompt is bundled in prompts/system-prompt.txt

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SYSTEM_PROMPT="$SCRIPT_DIR/prompts/system-prompt.txt"
TEMPLATES="$SCRIPT_DIR/templates"

echo "Bootstrapping Lode Coding structure in: $(pwd)"
echo ""

# Create lode scaffold
mkdir -p lode/plans lode/sessions lode/tmp

# .gitkeep for sessions/ so the dir is tracked
touch lode/sessions/.gitkeep

# Create lode files from templates (skip if already exist)
declare -A TEMPLATE_MAP=(
    ["lode/summary.md"]="$TEMPLATES/lode-summary.md"
    ["lode/terminology.md"]="$TEMPLATES/lode-terminology.md"
    ["lode/practices.md"]="$TEMPLATES/lode-practices.md"
    ["lode/lode-map.md"]="$TEMPLATES/lode-map.md"
)
for dest in "${!TEMPLATE_MAP[@]}"; do
    src="${TEMPLATE_MAP[$dest]}"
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

# Add lode/tmp/ to .gitignore
if [ -f .gitignore ]; then
    if ! grep -q "lode/tmp/" .gitignore; then
        echo "lode/tmp/" >> .gitignore
        echo "  added lode/tmp/ to .gitignore"
    else
        echo "  skipped .gitignore (lode/tmp/ already present)"
    fi
else
    echo "lode/tmp/" > .gitignore
    echo "  created .gitignore"
fi

# Inject system prompt into CLAUDE.md (Claude Code)
if [ -f "$SYSTEM_PROMPT" ]; then
    if [ ! -f CLAUDE.md ]; then
        cat "$SYSTEM_PROMPT" > CLAUDE.md
        echo "  created CLAUDE.md with Lode Coding system prompt"
    elif ! grep -q "Lode Coding" CLAUDE.md; then
        printf "\n" >> CLAUDE.md
        cat "$SYSTEM_PROMPT" >> CLAUDE.md
        echo "  appended Lode Coding system prompt to CLAUDE.md"
    else
        echo "  skipped CLAUDE.md (Lode Coding already present)"
    fi
else
    echo "  warning: prompts/system-prompt.txt not found — CLAUDE.md not updated"
fi

# Install Claude Code slash commands
if [ -d "$SCRIPT_DIR/commands" ]; then
    mkdir -p .claude/commands
    cp "$SCRIPT_DIR/commands/closeout.md" .claude/commands/closeout.md
    cp "$SCRIPT_DIR/commands/reanchor.md" .claude/commands/reanchor.md
    echo "  installed /closeout and /reanchor to .claude/commands/"
fi

# Install Cursor rules
if [ -d ".cursor" ] || command -v cursor &>/dev/null; then
    mkdir -p .cursor/rules
    cp "$SCRIPT_DIR/commands/closeout.md" .cursor/rules/closeout.mdc
    cp "$SCRIPT_DIR/commands/reanchor.md" .cursor/rules/reanchor.mdc
    echo "  installed closeout and reanchor rules to .cursor/rules/"
fi

# Copy Copilot agent if ~/.copilot/agents/ exists
COPILOT_AGENTS="$HOME/.copilot/agents"
if [ -d "$COPILOT_AGENTS" ]; then
    cp "$SCRIPT_DIR/copilot-agent.md" "$COPILOT_AGENTS/lode.agent.md"
    echo "  installed copilot-agent.md to $COPILOT_AGENTS/lode.agent.md"
fi

echo ""
echo "Done. Next steps:"
echo "  1. Start a Claude Code session in this directory"
echo "  2. Tell the AI:"
echo "     'This is a new project. Read lode/lode-map.md."
echo "      Examine the codebase and populate lode/ — start with summary.md (one paragraph),"
echo "      then lode-map.md (index every module), then one file per major domain.'"
echo "  3. Seed with your meta-lode at every session start:"
echo "     'Read $SCRIPT_DIR/lode-map.md for my engineering standards, then lode/lode-map.md for this project.'"
