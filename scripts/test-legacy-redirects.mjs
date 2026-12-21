// Regression checks against disposable build output. Always restore the generated redirect.
import { readFileSync, writeFileSync, unlinkSync } from "node:fs"
import { spawnSync } from "node:child_process"

const file = "public/ai/engineering/index.html"
const original = readFileSync(file)
function expectFailure(script, expected, label) {
  const result = spawnSync(process.execPath, [script], { encoding: "utf8" })
  if (result.error) throw result.error
  if (result.status === 0 || !(result.stdout + result.stderr).includes(expected)) {
    throw new Error(`${label}: 예상된 오류를 찾지 못했습니다\n${result.stdout}\n${result.stderr}`)
  }
  console.log(`✓ ${label}: exit ${result.status}, expected error detected`)
}
try {
  unlinkSync(file)
  expectFailure("scripts/verify-site.mjs", "/ai/engineering/", "slash index missing")
  expectFailure("scripts/verify-baseline-http.mjs", "HTTP 404", "HTTP slash URL missing")
  const changed = original.toString().replaceAll("/ko/ai/engineering/", "/ko/ai/sources/")
  if (changed === original.toString()) throw new Error("redirect target 교체 실패")
  writeFileSync(file, changed)
  expectFailure("scripts/verify-baseline-http.mjs", "잘못된 최종 대상", "wrong redirect target")
} finally {
  writeFileSync(file, original)
}
