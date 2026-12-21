// 빌드 산출물(public/) 스모크 검사. 링크 검사는 lint-wiki.mjs가 담당하고, 여기서는 렌더 결과만 본다.
// 검사: (1) 기준 URL(fixtures/baseline-urls.txt) 해결 가능 (페이지 또는 alias redirect HTML)
//       (2) ko/ 페이지는 lang="ko", en/ 페이지는 lang="en"
//       (3) ko/ ↔ en/ 대응 페이지 쌍 존재 (랜딩 index 제외)
// 사용: npm run verify:site (먼저 npx quartz build -d wiki && node scripts/patch-content-index.mjs)
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs"
import { join, relative, dirname } from "node:path"

const ROOT = dirname(dirname(new URL(import.meta.url).pathname))
const PUBLIC = join(ROOT, "public")
const BASE_FILE = join(ROOT, "scripts/fixtures/baseline-urls.txt")

// 의도적으로 제거한 옛 URL. 원본 .md가 없는 자동 생성 폴더 페이지라 alias로 연결할 수 없다.
const KNOWN_LOST = new Set(["/ai/sources/"])

const errors = []
const fail = (msg) => errors.push(msg)

// (1) 기준 URL
const baseline = [
  ...readFileSync(BASE_FILE, "utf8").matchAll(
    /<loc>https?:\/\/[^/]+\/AIEngineeringLLMWiki(\/[^<]*)<\/loc>/g,
  ),
].map((m) => m[1])
for (const u of baseline) {
  if (KNOWN_LOST.has(u)) continue
  const p = u.replace(/\/$/, "")
  const cands = u.endsWith("/")
    ? [p + "/index.html", p + ".html"]
    : [p + ".html", p + "/index.html"]
  if (!cands.some((c) => existsSync(join(PUBLIC, c)))) fail(`기준 URL이 해결되지 않습니다: ${u}`)
}

// (2)(3) 렌더된 페이지
const walk = (d) =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const htmlFiles = walk(PUBLIC).filter((f) => f.endsWith(".html"))
const pages = new Map() // slug (lang prefix 포함, .html 제외) -> lang attr
for (const f of htmlFiles) {
  const rel = relative(PUBLIC, f)
    .split("\\")
    .join("/")
    .replace(/\.html$/, "")
  if (rel.startsWith("ko/") || rel.startsWith("en/")) {
    const html = readFileSync(f, "utf8")
    // alias redirect 페이지(meta refresh)는 lang·쌍 검사 대상이 아니다
    if (/http-equiv="refresh"/i.test(html)) continue
    const lang = (html.match(/<html lang="([^"]*)"/) || [])[1]
    const want = rel.startsWith("ko/") ? "ko" : "en"
    // alias redirect 페이지는 lang을 갖지만 본문이 없으므로 pages에는 포함해도 무방
    if (lang !== want) fail(`lang 불일치: ${rel}.html (lang=${lang}, 기대 ${want})`)
    pages.set(rel, lang)
  }
}
for (const rel of pages.keys()) {
  if (rel === "ko/index" || rel === "en/index") continue
  const other = (rel.startsWith("ko/") ? "en/" : "ko/") + rel.slice(3)
  if (!pages.has(other)) fail(`대응 쌍 없음: ${rel} ↔ ${other}`)
}

if (errors.length) {
  console.error(`✗ verify-site: ${errors.length}건`)
  for (const e of errors.slice(0, 50)) console.error("  - " + e)
  if (errors.length > 50) console.error(`  ... 외 ${errors.length - 50}건`)
  process.exit(1)
}
console.log(
  `✓ verify-site: 기준 URL ${baseline.length - KNOWN_LOST.size}개 해결, 페이지 ${pages.size}개 lang·쌍 검사 통과`,
)
