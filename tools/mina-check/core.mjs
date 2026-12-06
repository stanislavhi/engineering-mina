// Pure checks over Mina text. No filesystem or git access: callers pass an `fsx` view of the repo.
import { posix } from "node:path";

export const MAP_FILE = "mina-map.md";
export const MAX_LINES = 250;

/**
 * @typedef {{ severity: "error" | "warning", kind: string, file: string, line?: number, message: string, [k: string]: unknown }} Finding
 * @typedef {{ kind(path: string): "file" | "dir" | null, lineCount(path: string): number }} Fsx  repo-relative posix paths
 */

/** Calls fn(line, lineNo) for every line outside fenced code blocks. */
function eachProseLine(text, fn) {
  let fence = null;
  text.split("\n").forEach((line, i) => {
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1];
      else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      return;
    }
    if (!fence) fn(line, i + 1);
  });
}

/** Inline code spans outside fenced blocks, with 1-based line numbers. */
export function inlineCode(text) {
  const out = [];
  eachProseLine(text, (line, lineNo) => {
    for (const m of line.matchAll(/(`+)([^`]+?)\1(?!`)/g)) out.push({ code: m[2].trim(), line: lineNo });
  });
  return out;
}

/** Relative markdown link targets outside fenced blocks and inline code (no URLs, no pure anchors). */
export function mdLinks(text) {
  const out = [];
  eachProseLine(text, (line, lineNo) => {
    const prose = line.replace(/(`+)[^`]+?\1(?!`)/g, "");
    for (const m of prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      const raw = m[1];
      if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("#")) continue;
      let target = raw.split("#")[0];
      try { target = decodeURIComponent(target); } catch { /* keep raw */ }
      if (target) out.push({ target, line: lineNo });
    }
  });
  return out;
}

const POINTER = /^(.+?):(\d+)(?:-(\d+))?$/;

/** Tokens of an inline code span that may name repo paths: `{ path, line?, end? }`. */
export function refsFromCode(code) {
  const refs = [];
  for (let tok of code.split(/[\s,;()]+/)) {
    tok = tok.replace(/^\.\//, "").replace(/[.,;]+$/, "");
    if (!tok || tok.includes("://")) continue;
    const m = tok.match(POINTER);
    if (m) refs.push({ path: m[1].replace(/^\.\//, ""), line: Number(m[2]), end: m[3] ? Number(m[3]) : undefined });
    else refs.push({ path: tok.replace(/\/+$/, "") });
  }
  return refs;
}

/** Paths abbreviated with `...` or written as placeholders cannot be checked. */
export const isElided = (p) => p.includes("...") || /[<>*{}[\]]/.test(p);

const inDir = (p, dir) => p === dir || p.startsWith(dir + "/");

/**
 * Checks one Mina file: `path:line` pointers, relative links, size.
 * Returns the code files it points to (outside Mina), used for the outdated check.
 * @param {{ fileRel: string, text: string, minaRel: string, fsx: Fsx }} input
 * @returns {{ findings: Finding[], covers: string[], pointers: number, unverifiable: number }}
 */
export function checkFile({ fileRel, text, minaRel, fsx }) {
  /** @type {Finding[]} */
  const findings = [];
  const covers = new Set();
  let pointers = 0;
  let unverifiable = 0;

  for (const { code, line } of inlineCode(text)) {
    for (const ref of refsFromCode(code)) {
      const kind = isElided(ref.path) ? null : fsx.kind(ref.path);
      if (ref.line === undefined) {
        if (kind === "file" && !inDir(ref.path, minaRel)) covers.add(ref.path);
        continue;
      }
      if (!ref.path.includes("/") && kind === null && !isElided(ref.path)) continue; // `host:8080`, `ratio:2`
      pointers++;
      const shown = `${ref.path}:${ref.line}${ref.end ? `-${ref.end}` : ""}`;
      if (isElided(ref.path)) { unverifiable++; continue; }
      if (kind === null) {
        findings.push({ severity: "error", kind: "broken-pointer", file: fileRel, line, message: `${shown}: file does not exist` });
        continue;
      }
      if (kind === "dir") {
        findings.push({ severity: "error", kind: "broken-pointer", file: fileRel, line, message: `${shown}: points to a directory` });
        continue;
      }
      const count = fsx.lineCount(ref.path);
      const end = ref.end ?? ref.line;
      if (ref.line < 1 || end < ref.line || end > count) {
        findings.push({ severity: "error", kind: "pointer-out-of-range", file: fileRel, line, message: `${shown}: file has ${count} lines` });
        continue;
      }
      if (!inDir(ref.path, minaRel)) covers.add(ref.path);
    }
  }

  for (const { target, line } of mdLinks(text)) {
    const resolved = posix.normalize(posix.join(posix.dirname(fileRel), target)).replace(/\/+$/, "");
    if (resolved.startsWith("..") || fsx.kind(resolved) === null) {
      findings.push({ severity: "error", kind: "broken-link", file: fileRel, line, message: `${target}: not found` });
    }
  }

  const lines = lineTotal(text);
  if (lines > MAX_LINES) {
    findings.push({ severity: "warning", kind: "too-long", file: fileRel, message: `${lines} lines; decompose into files under ${MAX_LINES}` });
  }

  return { findings, covers: [...covers].sort(), pointers, unverifiable };
}

export function lineTotal(text) {
  if (text === "") return 0;
  const n = text.split("\n").length;
  return text.endsWith("\n") ? n - 1 : n;
}

/**
 * Checks `mina-map.md` against the Mina files: every file listed, every entry exists, every entry has its trigger.
 * @param {string} mapText
 * @param {string[]} minaFiles  paths relative to the Mina folder, posix, excluding `tmp/`
 * @param {string} mapRel  repo-relative path of the map, for reporting
 * @returns {Finding[]}
 */
export function checkMap(mapText, minaFiles, mapRel) {
  /** @type {Finding[]} */
  const findings = [];
  const listed = new Set();
  const existing = new Set(minaFiles);

  eachProseLine(mapText, (line, lineNo) => {
    if (!/^\s*[-*+]\s/.test(line)) return;
    const targets = mdLinks(line).map((l) => posix.normalize(l.target)).filter((t) => t.endsWith(".md"));
    if (!targets.length) return;
    for (const t of targets) {
      listed.add(t);
      if (!existing.has(t)) {
        findings.push({ severity: "error", kind: "map-dead-entry", file: mapRel, line: lineNo, message: `${t} is listed but does not exist` });
      }
    }
    if (!/\bread when\b/i.test(line)) {
      findings.push({ severity: "error", kind: "map-no-trigger", file: mapRel, line: lineNo, message: `${targets[0]} has no "— read when <task>" trigger` });
    }
  });

  for (const f of minaFiles) {
    if (f !== MAP_FILE && !listed.has(f)) {
      findings.push({ severity: "error", kind: "map-missing-entry", file: mapRel, message: `${f} is not in the map` });
    }
  }
  return findings;
}

/** `Code-Commit: <sha>` trailer of a Mina commit message (Mina with its own git history). */
export function codeCommitTrailer(body) {
  const m = body.match(/^Code-Commit:\s*([0-9a-f]{7,40})\s*$/im);
  return m ? m[1] : null;
}

/** Human-readable report. */
export function formatReport(findings, summary) {
  const errors = findings.filter((f) => f.severity === "error");
  const warnings = findings.filter((f) => f.severity === "warning");
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const head =
    `mina-check: ${plural(errors.length, "error")}, ${plural(warnings.length, "warning")} ` +
    `(${plural(summary.files, "file")}, ${plural(summary.pointers, "pointer")}` +
    `${summary.unverifiable ? `, ${summary.unverifiable} abbreviated` : ""}, history: ${summary.history})`;
  const block = (title, list) =>
    list.length
      ? `\n\n${title}\n` + list.map((f) => `  ${f.file}${f.line ? `:${f.line}` : ""}  ${f.kind}  ${f.message}`).join("\n")
      : "";
  return head + block("errors", errors) + block("warnings", warnings);
}
