// 빌드 산출물(public/) 스모크 검사. 링크 검사는 lint-wiki.mjs가 담당하고, 여기서는 렌더 결과만 본다.
// 검사: (1) 기준 URL(fixtures/baseline-urls.txt) 해결 가능 (페이지 또는 alias redirect HTML)
//       (2) ko/ 페이지는 lang="ko", en/ 페이지는 lang="en"
//       (3) ko/ ↔ en/ 대응 페이지 쌍 존재 (랜딩 index 제외)
//       (4) 랜딩과 각 언어 홈의 H1이 하나인지 검사
//       (5) content index의 title과 원본에 선언된 order 확인
//       (6) 출처 목록에 체크박스가 렌더링되지 않는지 확인
// 사용: npm run build && node scripts/patch-content-index.mjs && npm run verify:site
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs"
import { join, relative, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { JSDOM } from "jsdom"
import { parse as parseYaml } from "yaml"
import { findSourceCheckboxes } from "./source-checkboxes.mjs"

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))
const PUBLIC = join(ROOT, "public")
const BASE_FILE = join(ROOT, "scripts/fixtures/baseline-urls.txt")

const errors = []
const fail = (msg) => errors.push(msg)

// (1) 기준 URL
const baseline = [
  ...readFileSync(BASE_FILE, "utf8").matchAll(
    /<loc>https?:\/\/[^/]+\/AIEngineeringLLMWiki(\/[^<]*)<\/loc>/g,
  ),
].map((m) => m[1])
for (const u of baseline) {
  const p = u.replace(/\/$/, "")
  const cands = u.endsWith("/") ? [p + "/index.html"] : [p + ".html", p + "/index.html"]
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
    if (lang !== want) fail(`lang 불일치: ${rel}.html (lang=${lang}, 기대 ${want})`)
    pages.set(rel, lang)
    const dom = new JSDOM(html)
    for (const heading of findSourceCheckboxes(dom.window.document.querySelector("article"))) {
      fail(`출처 목록에 체크박스가 렌더링됐습니다: ${rel}.html (${heading})`)
    }
    dom.window.close()
  }
}
for (const rel of pages.keys()) {
  if (rel === "ko/index" || rel === "en/index") continue
  const other = (rel.startsWith("ko/") ? "en/" : "ko/") + rel.slice(3)
  if (!pages.has(other)) fail(`대응 쌍 없음: ${rel} ↔ ${other}`)
}

// (4) 홈은 article title과 본문 heading을 합쳐 H1이 정확히 하나여야 한다.
for (const rel of ["index.html", "ko/index.html", "en/index.html"]) {
  const file = join(PUBLIC, rel)
  if (!existsSync(file)) {
    fail(`홈 파일이 없습니다: ${rel}`)
    continue
  }
  const dom = new JSDOM(readFileSync(file, "utf8"))
  const count = dom.window.document.querySelectorAll("h1").length
  dom.window.close()
  if (count !== 1) fail(`홈 H1 개수 오류: ${rel} (실제 ${count}, 기대 1)`)
}

// (5) source와 자동 생성 폴더는 order가 없어도 된다. 원본에 order가 있으면
// patch-content-index.mjs가 정확한 숫자를 기록했는지 확인한다.
const indexPath = join(PUBLIC, "static/contentIndex.json")
let index
try {
  index = JSON.parse(readFileSync(indexPath, "utf8"))
  if (!index || typeof index !== "object" || Array.isArray(index) || !Object.keys(index).length) {
    throw new Error("비어 있거나 객체가 아닙니다")
  }
} catch (error) {
  fail(`content index를 읽을 수 없습니다: ${indexPath} (${error.message})`)
  index = {}
}
let ordered = 0
for (const [slug, entry] of Object.entries(index)) {
  if (
    !entry ||
    typeof entry !== "object" ||
    typeof entry.title !== "string" ||
    !entry.title.trim()
  ) {
    fail(`content index title 누락: ${slug}`)
    continue
  }
  if (
    Object.hasOwn(entry, "order") &&
    (typeof entry.order !== "number" || !Number.isFinite(entry.order))
  ) {
    fail(`content index order가 유효한 숫자가 아닙니다: ${slug} (${entry.order})`)
  }
  if (typeof entry.filePath !== "string") continue // 자동 생성 항목
  const source = join(ROOT, "wiki", entry.filePath)
  if (!existsSync(source)) continue // 자동 생성 폴더·tag 페이지
  const text = readFileSync(source, "utf8")
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!frontmatter) continue
  let metadata
  try {
    metadata = parseYaml(frontmatter[1])
  } catch (error) {
    fail(`frontmatter를 읽을 수 없습니다: ${entry.filePath} (${error.message})`)
    continue
  }
  if (metadata && Object.hasOwn(metadata, "order")) {
    ordered++
    if (
      typeof metadata.order !== "number" ||
      !Number.isFinite(metadata.order) ||
      entry.order !== metadata.order
    ) {
      fail(`content index order 불일치: ${slug} (원본 ${metadata.order}, index ${entry.order})`)
    }
  }
}

// 트랙 지도는 두 언어에서 공용 SVG를 참조하며 배포 서브패스에서도 해결돼야 한다.
for (const lang of ["ko", "en"]) {
  const page = join(PUBLIC, lang, "ai/agentic_software_engineering/index.html")
  if (!existsSync(page)) {
    fail(`트랙 페이지가 없습니다: ${page}`)
    continue
  }
  const dom = new JSDOM(readFileSync(page, "utf8"))
  const image = dom.window.document.querySelector(
    'img[src*="agentic-software-engineering-map.svg"]',
  )
  const pageUrl = `https://example.test/AIEngineeringLLMWiki/${lang}/ai/agentic_software_engineering/`
  const target = image && new URL(image.getAttribute("src"), pageUrl).pathname
  if (target !== "/AIEngineeringLLMWiki/assets/agentic-software-engineering-map.svg") {
    fail(`트랙 지도 경로 오류: ${lang} (${target})`)
  }
  if (!image?.getAttribute("alt")?.trim()) fail(`트랙 지도 대체 텍스트 누락: ${lang}`)
}
if (!existsSync(join(PUBLIC, "assets/agentic-software-engineering-map.svg"))) {
  fail("트랙 지도 SVG 산출물이 없습니다")
}

if (errors.length) {
  console.error(`✗ verify-site: ${errors.length}건`)
  for (const e of errors.slice(0, 50)) console.error("  - " + e)
  if (errors.length > 50) console.error(`  ... 외 ${errors.length - 50}건`)
  process.exit(1)
}
console.log(
  `✓ verify-site: 기준 URL ${baseline.length}개 산출물 확인, 페이지 ${pages.size}개 lang·쌍 및 출처 목록, 홈 H1 3개, content index ${Object.keys(index).length}개 title 및 ${ordered}개 order 검사 통과`,
)
