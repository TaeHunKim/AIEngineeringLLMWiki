import { test } from "node:test"
import assert from "node:assert/strict"
import { JSDOM } from "jsdom"
import { findSourceCheckboxes } from "./source-checkboxes.mjs"

test("출처 섹션과 하위 섹션의 체크박스만 검출한다", () => {
  const dom = new JSDOM(`
    <input type="checkbox">
    <article>
      <h2>출처</h2>
      <ul><li><strong>[1]</strong> 정상 출처</li>
        <li><input type="checkbox" checked> 숫자로 잘못 렌더된 출처</li>
        <li><p><input type="checkbox"> 미완료 출처</p></li></ul>
      <h3>세부 자료</h3><ul><li><input type="checkbox" checked> 하위 출처</li></ul>
      <pre><code>&lt;li&gt;&lt;input type="checkbox"&gt;&lt;/li&gt;</code></pre>
      <h2>체크리스트</h2><ul><li><input type="checkbox"> 실제 작업</li></ul>
      <h2>References</h2><ul><li><input type="checkbox" checked> 영문 출처</li></ul>
      <h1>다음 장</h1><ul><li><input type="checkbox"> 실제 작업</li></ul>
    </article>`)
  assert.deepEqual(findSourceCheckboxes(dom.window.document.querySelector("article")), [
    "출처",
    "출처",
    "출처",
    "References",
  ])
  dom.window.close()
})

test("출처 제목 변형과 중첩 범위를 인식한다", () => {
  for (const title of ["자료 목록", "Source List", "근거와 읽은 문서", "Sources Read and Basis"]) {
    const dom = new JSDOM(`<article><h2>${title}</h2><h3>하위</h3>
      <ul><li><input type="checkbox"></li></ul><h2>다음</h2>
      <ul><li><input type="checkbox"></li></ul></article>`)
    assert.deepEqual(findSourceCheckboxes(dom.window.document.querySelector("article")), [title])
    dom.window.close()
  }
  assert.deepEqual(findSourceCheckboxes(null), [])
})
