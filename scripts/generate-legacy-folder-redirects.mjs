// Generate directory-index redirects for legacy Korean folder URLs in the baseline.
// Quartz aliases produce foo.html, which does not serve requests for foo/ on GitHub Pages.
import { readFile, mkdir, writeFile, access } from "node:fs/promises"
import { join, dirname } from "node:path"

const baseline = await readFile("scripts/fixtures/baseline-urls.txt", "utf8")
const urls = [...baseline.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]))
const root = urls.find((url) => url.pathname.endsWith("/AIEngineeringLLMWiki/"))
if (!root) throw new Error("기준 사이트 루트 URL이 없습니다")
const prefix = root.pathname
let written = 0

for (const url of urls) {
  if (!url.pathname.startsWith(prefix + "ai/") || !url.pathname.endsWith("/")) continue
  const legacy = url.pathname.slice(prefix.length)
  const target = `${prefix}ko/${legacy}`
  const sourceFile = join("public", "ko", legacy, "index.html")
  const output = join("public", legacy, "index.html")
  try {
    await access(sourceFile)
  } catch {
    throw new Error(`redirect 대상이 없습니다: ${sourceFile}`)
  }
  try {
    await access(output)
    const current = await readFile(output, "utf8")
    if (!current.includes("data-legacy-folder-redirect")) {
      throw new Error(`기존 페이지를 덮어쓰지 않습니다: ${output}`)
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error
  }
  await mkdir(dirname(output), { recursive: true })
  await writeFile(
    output,
    `<!DOCTYPE html>
<html lang="ko" data-legacy-folder-redirect>
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<title>Redirect</title>
</head>
<body><a href="${target}">이동 / Continue</a></body>
</html>
`,
  )
  written++
}
console.log(`Generated ${written} legacy folder redirects.`)
