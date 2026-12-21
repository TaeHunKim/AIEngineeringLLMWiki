// Reproduce missing order on generated folder index entries, then restore build output.
import { readFileSync, writeFileSync } from "node:fs"
import { spawnSync } from "node:child_process"

const file = "public/static/contentIndex.json"
const original = readFileSync(file)
try {
  const index = JSON.parse(original)
  const targets = Object.entries(index).filter(([slug, entry]) => {
    if (!slug.endsWith("/index") || typeof entry.filePath !== "string") return false
    const fileSlug = entry.filePath.replace(/\\/g, "/").replace(/\.md$/, "").toLowerCase()
    return fileSlug !== slug && typeof entry.order === "number"
  })
  if (!targets.length) throw new Error("테스트할 폴더 노트가 없습니다")
  const expected = new Map(targets.map(([slug, entry]) => [slug, entry.order]))
  for (const [, entry] of targets) delete entry.order
  writeFileSync(file, JSON.stringify(index))
  const result = spawnSync(process.execPath, ["scripts/patch-content-index.mjs"], {
    encoding: "utf8",
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(result.stderr)
  const patched = JSON.parse(readFileSync(file, "utf8"))
  for (const [slug, order] of expected) {
    if (patched[slug]?.order !== order) {
      throw new Error(`folder order 불일치: ${slug} (기대 ${order}, 실제 ${patched[slug]?.order})`)
    }
  }
  console.log(`✓ folder note order: ${expected.size}개 누락 후 복원 확인`)
} finally {
  writeFileSync(file, original)
}
