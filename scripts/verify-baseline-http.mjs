// Exercise every baseline URL over HTTP, including meta-refresh destinations.
// Without --site, serve public/ with GitHub Pages-style clean URLs and directory indexes.
// --site https://owner.github.io/repo/ checks the deployed site instead.
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { join, resolve, sep } from "node:path"
import { JSDOM } from "jsdom"

const baseline = await readFile("scripts/fixtures/baseline-urls.txt", "utf8")
const urls = [...baseline.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]))
const root = urls.find((url) => url.pathname.endsWith("/AIEngineeringLLMWiki/"))
if (!root || !urls.length) throw new Error("기준 URL을 읽을 수 없습니다")
const prefix = root.pathname
const siteIndex = process.argv.indexOf("--site")
let site = siteIndex < 0 ? null : process.argv[siteIndex + 1]
if (siteIndex >= 0 && !site) throw new Error("--site requires a URL")
let server
if (!site) {
  const publicDir = resolve("public")
  server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost")
      if (!url.pathname.startsWith(prefix)) {
        res.writeHead(404).end()
        return
      }
      const rel = decodeURIComponent(url.pathname.slice(prefix.length))
      const file = resolve(publicDir, rel.endsWith("/") || !rel ? join(rel, "index.html") : rel)
      if (file !== publicDir && !file.startsWith(publicDir + sep)) {
        res.writeHead(400).end()
        return
      }
      let body
      try {
        body = await readFile(file)
      } catch (error) {
        if (error.code !== "ENOENT" && error.code !== "EISDIR") throw error
        if (rel.endsWith("/")) {
          res.writeHead(404).end()
          return
        }
        // GitHub Pages resolves /path to /path.html. It does not resolve /path/ to /path.html.
        try {
          body = await readFile(file + ".html")
        } catch (fallbackError) {
          if (fallbackError.code !== "ENOENT") throw fallbackError
          res.writeHead(404).end()
          return
        }
      }
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(body)
    } catch (error) {
      res.writeHead(500).end(error.message)
    }
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  site = `http://127.0.0.1:${server.address().port}${prefix}`
}
site = new URL(site.endsWith("/") ? site : site + "/")
const errors = []
let checked = 0
let next = 0
async function verify(original) {
  const rel = original.pathname.slice(prefix.length)
  const initial = new URL(rel, site)
  const expected = rel.startsWith("ai/") ? new URL("ko/" + rel, site) : null
  let current = initial
  let refreshed = false
  for (let depth = 0; depth < 6; depth++) {
    const response = await fetch(current, {
      signal: AbortSignal.timeout(15000),
      redirect: "follow",
    })
    if (!response.ok) throw new Error(`${current.pathname}: HTTP ${response.status}`)
    const responseUrl = new URL(response.url)
    if (responseUrl.origin !== site.origin || !responseUrl.pathname.startsWith(site.pathname)) {
      throw new Error(`예상 밖 HTTP redirect: ${response.url}`)
    }
    const html = await response.text()
    if (!/http-equiv\s*=\s*["']?refresh/i.test(html)) {
      if (expected && (!refreshed || responseUrl.pathname !== expected.pathname)) {
        throw new Error(`잘못된 최종 대상: ${responseUrl.pathname} (기대 ${expected.pathname})`)
      }
      if (!expected && (refreshed || responseUrl.pathname !== initial.pathname)) {
        throw new Error(
          `기존 URL이 변경되었습니다: ${responseUrl.pathname} (기대 ${initial.pathname})`,
        )
      }
      return
    }
    const dom = new JSDOM(html)
    const meta = [...dom.window.document.querySelectorAll("meta[http-equiv]")].find(
      (element) => element.getAttribute("http-equiv")?.toLowerCase() === "refresh",
    )
    const match = meta?.getAttribute("content")?.match(/(?:^|;)\s*url\s*=\s*(.+)\s*$/i)
    dom.window.close()
    if (!match) throw new Error(`잘못된 meta refresh: ${responseUrl.pathname}`)
    current = new URL(match[1].trim().replace(/^["']|["']$/g, ""), responseUrl)
    if (current.origin !== site.origin || !current.pathname.startsWith(site.pathname)) {
      throw new Error(`예상 밖 meta redirect: ${current.href}`)
    }
    refreshed = true
  }
  throw new Error(`redirect 횟수 초과: ${initial.pathname}`)
}
async function worker() {
  while (next < urls.length) {
    const url = urls[next++]
    try {
      await verify(url)
      checked++
    } catch (error) {
      errors.push(`${url.pathname}: ${error.message}`)
    }
  }
}
try {
  await Promise.all(Array.from({ length: 6 }, worker))
} finally {
  if (server)
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    )
}
if (errors.length) {
  console.error(`✗ baseline HTTP: ${errors.length}/${urls.length} 실패`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}
console.log(
  `✓ baseline HTTP: ${checked}/${urls.length} 성공 (${site.href}, meta redirect 최종 대상 포함)`,
)
