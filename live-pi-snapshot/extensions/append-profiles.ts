import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const DIR = join(homedir(), ".pi", "agent", "append");
const ENTRY = "append-profiles";

const available = (): string[] =>
  existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort() : [];

// Agent files carry YAML frontmatter that is metadata for the subagent loader, not prompt text.
const body = (name: string): string | undefined => {
  try {
    return readFileSync(join(DIR, `${name}.md`), "utf8").replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  } catch {
    return undefined;
  }
};

export default function (pi: ExtensionAPI) {
  let active: string[] = [];

  pi.on("session_start", async (_event, ctx) => {
    const saved = ctx.sessionManager.getEntries().filter((e: any) => e?.type === "custom" && e.customType === ENTRY).pop() as any;
    if (Array.isArray(saved?.data?.active)) active = saved.data.active;
    else active = existsSync(join(ctx.cwd, "mina")) && available().includes("mina") ? ["mina"] : [];
  });

  pi.registerCommand("append", {
    description: "System prompt add-ons from ~/.pi/agent/append/*.md: /append (list), /append <name> (toggle), /append off",
    getArgumentCompletions: (prefix: string) =>
      ["off", ...available()].filter((n) => n.startsWith(prefix)).map((n) => ({ value: n, label: n })),
    handler: async (args, ctx) => {
      const name = (args ?? "").trim();
      if (!name) {
        const all = available();
        return ctx.ui.notify(`append: active ${active.join(", ") || "none"}; available ${all.join(", ") || "none"} (${DIR})`, "info");
      }
      if (name === "off") active = [];
      else if (!available().includes(name)) return ctx.ui.notify(`append: no ${join(DIR, `${name}.md`)}`, "warning");
      else active = active.includes(name) ? active.filter((n) => n !== name) : [...active, name];
      pi.appendEntry(ENTRY, { active });
      ctx.ui.notify(`append: ${active.join(", ") || "none"} from the next turn`, "info");
    },
  });

  pi.on("before_agent_start", async (event) => {
    if (Number(process.env.PI_SUBAGENT_DEPTH) > 0) return; // subagents keep the prompt their agent file defines
    const o = event.systemPromptOptions;
    // Prepended, read every turn: edits apply without /reload, and unchanged files keep the cache prefix byte-stable.
    const add = active.map(body).filter((t): t is string => !!t && !o.appendSystemPrompt.includes(t));
    if (add.length) o.appendSystemPrompt = [...add, o.appendSystemPrompt].filter(Boolean).join("\n\n");
  });
}
