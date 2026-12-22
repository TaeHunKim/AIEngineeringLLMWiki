// Inspect rendered articles rather than guessing how Quartz parses task markers.
const SOURCE_HEADING =
  /^(?:출처|참고\s*문헌|참고\s*자료|자료\s*목록|근거와 읽은 문서|sources?|references|bibliography|source list|sources read and basis)$/i

export function findSourceCheckboxes(article) {
  if (!article) return []
  const findings = []
  let section = null
  for (const element of article.querySelectorAll(
    'h1, h2, h3, h4, h5, h6, input[type="checkbox"]',
  )) {
    if (/^H[1-6]$/.test(element.tagName)) {
      const level = Number(element.tagName[1])
      if (section && level <= section.level) section = null
      const heading = element.textContent.trim()
      if (!section && SOURCE_HEADING.test(heading)) section = { level, heading }
    } else if (section && element.closest("li") && !element.closest("pre, code")) {
      findings.push(section.heading)
    }
  }
  return findings
}
