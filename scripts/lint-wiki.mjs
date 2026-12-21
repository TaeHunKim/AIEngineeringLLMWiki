#!/usr/bin/env node
// Lints the wiki/ markdown tree for defects that are easy to introduce by hand
// and invisible until the site is rendered. Run before committing wiki changes:
//   npm run lint:wiki
//
// Rules (see wiki/AI/SCHEMA.md "Lint (유지보수) 규칙" for the rationale):
//   L1  table-cell wikilinks must escape the alias pipe as \|
//   L2  every wikilink target must resolve to a real .md file
//   L3  wiki/AI and wiki/en/AI must contain the same file set
//   L4  order:/nav_order: must match between the KO and EN copy of a page
//   L5  files under wiki/en/ must link with the en/ prefix
//   L6  body prose must not narrate the wiki's own gaps or edit history
//   L7  wikilinks must not sit inside a fenced code block (they render as raw text)
//   L8  KO and EN copies of a page must have the same heading-level sequence
//   L9  KO and EN copies of a page must link to the same set of targets
//   L10 KO and EN copies of a page must link to the same set of external URLs
//   L11 a markdown link destination must close its parentheses
//   L12 a ```mermaid fenced block must parse as valid Mermaid syntax
//   L13 no self-wikilinks, duplicate links in Related Concepts, or ../ in link aliases
//
// L10/L11 read the code-stripped copy, so link-like text inside fenced blocks or
// inline code (syntax examples, regexes) is never mistaken for a real link.
//
// Suppress a single line with a trailing comment:  <!-- lint-ignore: L5,L6 -->
// Suppress L8/L9/L10 for a whole page pair with frontmatter on either copy:  lint-ignore: L8,L9,L10
import { readdir, readFile } from "fs/promises"
import { join, relative } from "path"
import { JSDOM } from "jsdom"

// L12 needs browser-shaped globals before `mermaid` is imported: it reads
// `document`/`window` at module load time, not just when parsing. Mermaid never
// renders here (only `mermaid.parse()` runs), so no canvas/layout engine is needed —
// these four globals are enough for the parser path.
const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" })
globalThis.window = dom.window
globalThis.document = dom.window.document
globalThis.HTMLElement = dom.window.HTMLElement
globalThis.SVGElement = dom.window.SVGElement
globalThis.Node = dom.window.Node
const { default: mermaid } = await import("mermaid")
mermaid.initialize({ startOnLoad: false })

const WIKI_DIR = "wiki"
const KO_ROOT = "wiki/ko"
const EN_ROOT = "wiki/en"
// These two exist only in the KO tree by design and are meta-documentation
// about the wiki itself, so L3 and L6 do not apply to them.
const META_FILES = new Set(["log.md", "SCHEMA.md"])
// Whats_New.md exists in both KO and EN trees (so L3/L4/L5/L8/L9/L10 apply),
// but its purpose is summarizing wiki updates, so L6 does not apply to it.
const L6_EXEMPT_FILES = new Set(["log.md", "SCHEMA.md", "Whats_New.md"])

async function* walkMd(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* walkMd(full)
    else if (entry.name.endsWith(".md")) yield full
  }
}

const toPosix = (p) => p.split("\\").join("/")

function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}
  const out = {}
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([\w-]+):\s*(.+)/)
    if (m) out[m[1]] = m[2].trim()
  }
  return out
}

// Blank out fenced code blocks and inline code spans so that syntax *examples*
// inside backticks are not mistaken for real links or real prose.
function stripCode(text) {
  return text
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length))
}

const findings = []
const report = (rule, file, line, message, excerpt) =>
  findings.push({ rule, file: toPosix(file), line, message, excerpt })

const ignoredRules = (rawLine) => {
  const m = rawLine.match(/<!--\s*lint-ignore:\s*([^>]*?)\s*-->/)
  return m ? new Set(m[1].split(/[,\s]+/).filter(Boolean)) : new Set()
}

// Body prose must describe the subject, not the wiki's own history.
// Cross-references ("이 위키의 [[X]] 문서가 …") and source attribution
// ("이 위키의 기존 소스") are established conventions and stay allowed.
const SELF_REFERENCE_PATTERNS = [
  /공백을 채운/,
  /이 위키에 없었/,
  /이 위키에는[^.\n]{0,80}없[었다]/,
  /문서가 없었다/,
  /앞선 \d+개 문서/,
  /이 챕터의 앞선 문서/,
  /위키 전체 최대/,
  /정본 역할/,
  /스스로를? (?:정의했듯|명시했던 것처럼|명시한 것처럼)/,
  // Sweeping claims about the wiki's own composition. Pointing at one specific
  // sibling page ("이 위키의 [[X]] 문서가 …") stays allowed.
  /이 위키의 모든/,
  /every[^.\n]{0,40}document in this wiki/i,
  /fills that gap/i,
  /had no document/i,
  /there was no document/i,
  /this wiki lacked/i,
  /largest in the wiki/i,
  /\bthe (?:six |6 )?preceding documents in this chapter\b/i,
]

const files = []
for await (const f of walkMd(WIKI_DIR)) files.push(f)
files.sort()

// Slug set used by L2: path relative to wiki/, minus the .md extension.
const slugs = new Set(files.map((f) => toPosix(relative(WIKI_DIR, f)).replace(/\.md$/, "")))

const frontmatter = new Map()
const headings = new Map() // posix path -> [{ level, text }]
const linkTargets = new Map() // posix path -> Set of normalized targets

const externalUrls = new Map() // posix path -> Set of external URLs

// A destination is any run without whitespace whose parentheses nest at most one
// level, as in https://en.wikipedia.org/wiki/Jev_(AI_model). A destination that
// loses its closing ")" does not match at all, so it drops out of the URL set and
// L10 reports it against the intact copy.
const MD_LINK_RE = /\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g
const isExternal = (url) => /^(?:https?:\/\/|mailto:)/i.test(url)

// L11 — walk the destination after "](" and return true when it ends (at whitespace
// or end of line) with a "(" still open. Whitespace at depth 1 is the normal start
// of a link title; at depth > 1 the destination itself is unbalanced.
function hasUnclosedDestination(line, start) {
  let depth = 1
  for (let i = start; i < line.length; i++) {
    const c = line[i]
    if (c === "(") depth++
    else if (c === ")") {
      if (--depth === 0) return false
    } else if (/\s/.test(c)) {
      if (depth > 1) return true
      // a title follows; skip to its closing paren
      const close = line.indexOf(")", i)
      return close === -1
    }
  }
  return true
}

const normalizeTarget = (inner) => inner.replace(/\\\|/g, "|").split("|")[0].split("#")[0].trim()

for (const file of files) {
  const raw = await readFile(file, "utf8")
  const rawLines = raw.split(/\r?\n/)
  const codeless = stripCode(raw).split(/\r?\n/)
  // Track fence membership separately: L7 needs to look *inside* fences, while
  // every other rule reads the code-stripped copy.
  const inFence = []
  {
    let open = false
    for (const l of rawLines) {
      if (l.trimStart().startsWith("```")) {
        open = !open
        inFence.push(false)
      } else inFence.push(open)
    }
  }
  const posix = toPosix(file)
  const base = posix.split("/").pop()
  const isMeta = META_FILES.has(base)
  const isEn = posix.startsWith("wiki/en/")

  // L13 — duplicate targets inside ## 관련 개념 / ## Related Concepts
  {
    let inRelated = false
    const seenRelated = new Set()
    rawLines.forEach((rawLine, idx) => {
      const h = rawLine.match(/^(#{1,6})\s+(.*)/)
      if (h) {
        inRelated = /^(?:관련 개념|Related Concepts)\s*$/i.test(h[2].trim())
        return
      }
      if (!inRelated) return
      const line = codeless[idx] ?? ""
      const skip = ignoredRules(rawLine)
      if (skip.has("L13")) return
      for (const m of line.matchAll(/\[\[([^\]]+?)\]\]/g)) {
        const t = normalizeTarget(m[1])
        if (!t) continue
        if (seenRelated.has(t)) {
          report("L13", file, idx + 1, `관련 개념 섹션에 중복 링크가 있습니다: ${t}`, m[0])
        }
        seenRelated.add(t)
      }
    })
  }

  frontmatter.set(posix, parseFrontmatter(raw))

  const fileHeadings = []
  const fileTargets = new Set()
  const fileUrls = new Set()
  codeless.forEach((l) => {
    for (const m of l.matchAll(MD_LINK_RE)) if (isExternal(m[1])) fileUrls.add(m[1])
    const h = l.match(/^(#{1,6}) +(.*)/)
    if (h) fileHeadings.push({ level: h[1].length, text: h[2].trim() })
    for (const m of l.matchAll(/\[\[([^\]]+?)\]\]/g)) {
      const t = normalizeTarget(m[1])
      if (t) fileTargets.add(t)
    }
  })
  headings.set(posix, fileHeadings)
  linkTargets.set(posix, fileTargets)
  externalUrls.set(posix, fileUrls)

  // L12 — collect ```mermaid fenced blocks (opening fence line + raw body) to
  // validate below. Suppress a single block with <!-- lint-ignore: L12 --> on its
  // opening ```mermaid line.
  const mermaidBlocks = []
  {
    let collecting = false
    let openLine = 0
    let body = []
    let skipThis = false
    rawLines.forEach((l, idx) => {
      const trimmed = l.trimStart()
      if (!collecting && trimmed.startsWith("```mermaid")) {
        collecting = true
        openLine = idx + 1
        body = []
        skipThis = ignoredRules(l).has("L12")
      } else if (collecting && trimmed.startsWith("```")) {
        collecting = false
        if (!skipThis) mermaidBlocks.push({ line: openLine, code: body.join("\n") })
      } else if (collecting) {
        body.push(l)
      }
    })
  }
  for (const block of mermaidBlocks) {
    try {
      await mermaid.parse(block.code)
    } catch (e) {
      report("L12", file, block.line, "mermaid 다이어그램 문법 오류", e.message.split("\n")[0])
    }
  }

  rawLines.forEach((rawLine, idx) => {
    const lineNo = idx + 1
    const skip = ignoredRules(rawLine)
    const line = codeless[idx] ?? ""
    const isTableRow = line.trim().startsWith("|")

    for (const m of line.matchAll(/\[\[([^\]]+?)\]\]/g)) {
      const inner = m.group ?? m[1]
      const link = m[0]

      // L1 — inside a table an unescaped | ends the cell and truncates the link
      if (isTableRow && /(?<!\\)\|/.test(inner) && !skip.has("L1")) {
        report(
          "L1",
          file,
          lineNo,
          "표 셀 안 wikilink의 파이프를 \\| 로 이스케이프해야 합니다",
          link,
        )
      }

      const target = normalizeTarget(inner)
      if (!target) continue

      // L2 — dangling target
      if (!slugs.has(target) && !skip.has("L2")) {
        report("L2", file, lineNo, `링크 대상이 존재하지 않습니다: ${target}`, link)
      }

      // L5 — an EN page linking into the KO tree
      if (isEn && /^AI\//.test(target) && !skip.has("L5")) {
        report("L5", file, lineNo, `EN 문서의 링크에 en/ 접두사가 빠졌습니다: ${target}`, link)
      }

      // L13 — self-wikilink or ../ left inside display alias
      const selfSlug = toPosix(relative(WIKI_DIR, file)).replace(/\.md$/, "")
      if (target === selfSlug && !skip.has("L13")) {
        report("L13", file, lineNo, `문서가 자기 자신을 링크했습니다: ${target}`, link)
      }
      const pipeIdx = inner.indexOf("|")
      if (pipeIdx !== -1 && inner.slice(pipeIdx + 1).includes("../") && !skip.has("L13")) {
        report("L13", file, lineNo, "wikilink 표시 별칭에 상대경로(../)가 남아 있습니다", link)
      }
    }

    // L11 — a link destination whose "(" is never closed, e.g. a URL with "(...)"
    // that lost its final ")". It renders as broken text or a truncated link.
    if (!skip.has("L11")) {
      for (const m of line.matchAll(/\]\(/g)) {
        const start = m.index + 2
        if (hasUnclosedDestination(line, start)) {
          report(
            "L11",
            file,
            lineNo,
            "링크 대상의 괄호가 닫히지 않았습니다",
            line.slice(m.index, m.index + 100).trim(),
          )
        }
      }
    }

    // L7 — a wikilink inside a fence is never rendered; it shows as raw [[path|alias]]
    if (!isMeta && inFence[idx] && !skip.has("L7")) {
      const m = rawLine.match(/\[\[[^\]]+?\]\]/)
      if (m) {
        report("L7", file, lineNo, "코드 블록 안 wikilink는 링크로 렌더링되지 않습니다", m[0])
      }
    }

    // L6 — gap / edit-history narration in body prose
    if (!L6_EXEMPT_FILES.has(base) && !skip.has("L6")) {
      for (const re of SELF_REFERENCE_PATTERNS) {
        const hit = line.match(re)
        if (hit) {
          report("L6", file, lineNo, "본문에 위키의 결핍·편집 이력을 서술했습니다", hit[0])
          break
        }
      }
    }
  })
}

// L3 / L4 — KO and EN trees must mirror each other
const rel = (root, f) => toPosix(relative(root, f))
const koFiles = new Set(
  files.filter((f) => toPosix(f).startsWith(KO_ROOT + "/")).map((f) => rel(KO_ROOT, f)),
)
const enFiles = new Set(
  files.filter((f) => toPosix(f).startsWith(EN_ROOT + "/")).map((f) => rel(EN_ROOT, f)),
)

for (const f of koFiles) {
  if (META_FILES.has(f.split("/").pop())) continue
  if (!enFiles.has(f))
    report(
      "L3",
      `${KO_ROOT}/${f}`,
      0,
      "대응하는 EN 문서가 없습니다 (npm run translate:wiki -- <KO 파일> 로 생성 가능)",
      "",
    )
}
for (const f of enFiles) {
  if (!koFiles.has(f)) report("L3", `${EN_ROOT}/${f}`, 0, "대응하는 KO 문서가 없습니다", "")
}
for (const f of koFiles) {
  if (!enFiles.has(f)) continue
  const ko = frontmatter.get(`${KO_ROOT}/${f}`) ?? {}
  const en = frontmatter.get(`${EN_ROOT}/${f}`) ?? {}
  for (const key of ["order", "nav_order"]) {
    if (ko[key] !== en[key]) {
      report(
        "L4",
        `${KO_ROOT}/${f}`,
        0,
        `${key} 값이 KO/EN 간 다릅니다 (KO=${ko[key] ?? "없음"}, EN=${en[key] ?? "없음"})`,
        "",
      )
    }
  }
}

// L8 / L9 — internal structure of each KO/EN pair
const fileIgnored = (fm, rule) =>
  new Set((fm["lint-ignore"] ?? "").split(/[,\s]+/).filter(Boolean)).has(rule)

for (const f of koFiles) {
  if (!enFiles.has(f)) continue
  if (META_FILES.has(f.split("/").pop())) continue
  const koPath = `${KO_ROOT}/${f}`
  const enPath = `${EN_ROOT}/${f}`
  const koFm = frontmatter.get(koPath) ?? {}
  const enFm = frontmatter.get(enPath) ?? {}
  const skipPair = (rule) => fileIgnored(koFm, rule) || fileIgnored(enFm, rule)

  if (!skipPair("L8")) {
    const ko = headings.get(koPath) ?? []
    const en = headings.get(enPath) ?? []
    let i = 0
    while (i < ko.length && i < en.length && ko[i].level === en[i].level) i++
    if (i < ko.length || i < en.length) {
      const fmt = (h) => (h ? `${"#".repeat(h.level)} ${h.text}` : "(없음)")
      report(
        "L8",
        koPath,
        0,
        `heading 구조가 KO/EN 간 다릅니다 (KO ${ko.length}개 / EN ${en.length}개, ${i + 1}번째 heading부터 갈라짐)`,
        `KO: ${fmt(ko[i])}  |  EN: ${fmt(en[i])}`,
      )
    }
  }

  if (!skipPair("L9")) {
    const ko = new Set([...(linkTargets.get(koPath) ?? [])].map((t) => t.replace(/^ko\//, "")))
    const en = new Set([...(linkTargets.get(enPath) ?? [])].map((t) => t.replace(/^en\//, "")))
    const onlyKo = [...ko].filter((t) => !en.has(t))
    const onlyEn = [...en].filter((t) => !ko.has(t))
    if (onlyKo.length || onlyEn.length) {
      const parts = []
      if (onlyKo.length) parts.push(`KO에만: ${onlyKo.join(", ")}`)
      if (onlyEn.length) parts.push(`EN에만: ${onlyEn.join(", ")}`)
      report("L9", koPath, 0, "wikilink 대상 집합이 KO/EN 간 다릅니다", parts.join("  |  "))
    }
  }

  if (!skipPair("L10")) {
    const ko = externalUrls.get(koPath) ?? new Set()
    const en = externalUrls.get(enPath) ?? new Set()
    const onlyKo = [...ko].filter((u) => !en.has(u))
    const onlyEn = [...en].filter((u) => !ko.has(u))
    if (onlyKo.length || onlyEn.length) {
      const parts = []
      if (onlyKo.length) parts.push(`KO에만: ${onlyKo.join(", ")}`)
      if (onlyEn.length) parts.push(`EN에만: ${onlyEn.join(", ")}`)
      report(
        "L10",
        koPath,
        0,
        "외부 링크 URL 집합이 KO/EN 간 다릅니다 (번역 중 URL이 바뀌었거나 깨졌을 수 있음)",
        parts.join("  |  "),
      )
    }
  }
}

const RULE_LABEL = {
  L1: "표 셀 wikilink 파이프 미이스케이프",
  L2: "끊어진 링크",
  L3: "KO/EN 파일 집합 불일치",
  L4: "KO/EN order 불일치",
  L5: "EN 문서의 en/ 접두사 누락",
  L6: "본문 자기참조·결핍 서술",
  L7: "코드 블록 안 wikilink (렌더링 안 됨)",
  L8: "KO/EN heading 구조 불일치",
  L9: "KO/EN wikilink 대상 집합 불일치",
  L10: "KO/EN 외부 링크 URL 집합 불일치",
  L11: "링크 대상 괄호 미닫힘",
  L12: "mermaid 다이어그램 문법 오류",
  L13: "자기 링크·관련 개념 중복·상대경로 별칭",
}

if (findings.length === 0) {
  console.log(`✓ lint-wiki: ${files.length}개 파일, 위반 0건`)
  process.exit(0)
}

const byRule = new Map()
for (const f of findings) {
  if (!byRule.has(f.rule)) byRule.set(f.rule, [])
  byRule.get(f.rule).push(f)
}

for (const rule of Object.keys(RULE_LABEL)) {
  const list = byRule.get(rule)
  if (!list) continue
  console.log(`\n${rule} — ${RULE_LABEL[rule]} (${list.length}건)`)
  for (const f of list) {
    const where = f.line ? `${f.file}:${f.line}` : f.file
    console.log(`  ${where}\n      ${f.message}${f.excerpt ? `\n      ${f.excerpt}` : ""}`)
  }
}

console.log(`\n✗ lint-wiki: 총 ${findings.length}건 위반 (${files.length}개 파일 검사)`)
process.exit(1)
