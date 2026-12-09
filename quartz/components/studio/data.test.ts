import test from "node:test"
import assert from "node:assert/strict"
import { QuartzPluginData } from "../../plugins/vfile"
import { FullSlug } from "../../util/path"
import { noteDate, noteHref, outlineSections, studioContent } from "./data"

const file = (slug: string, title: string, properties: Record<string, unknown> = {}) =>
  ({ slug, frontmatter: { title, ...properties } }) as QuartzPluginData

test("lists every public note under its existing category, without changing source data", () => {
  const files = [
    file("index", "My Note"),
    file("finance-it/index", "금융 IT"),
    file("finance-it/financial-system-terms", "금융 시스템 용어"),
    file("infra/index", "인프라"),
    file("infra/nginx-reverse-proxy-load-balancing", "Nginx"),
    file("404", "Not Found"),
    file("tags/금융", "금융 태그"),
    file("private/draft", "초안", { draft: true }),
    file("private/unlisted", "숨긴 노트", { unlisted: "true" }),
  ]
  const original = JSON.stringify(files)
  const { notes, folders } = studioContent(files)
  assert.equal(notes.length, 2)
  assert.deepEqual(
    notes.map((note) => note.slug),
    ["finance-it/financial-system-terms", "infra/nginx-reverse-proxy-load-balancing"],
  )
  assert.deepEqual(
    folders.map((folder) => folder.title),
    ["금융 IT", "인프라"],
  )
  assert.equal(JSON.stringify(files), original)
})

test("future root and nested notes retain their canonical slugs and valid relative links", () => {
  const { notes, folders } = studioContent([
    file("나의-메모", "내 메모"),
    file("infra/index", "인프라"),
    file("infra/network/new-note", "새 노트"),
  ])
  assert.ok(folders.some((folder) => folder.id === "notes"))
  assert.ok(folders.some((folder) => folder.id === "infra" && folder.notes.length === 1))
  const current = "infra/network/new-note" as FullSlug
  for (const note of notes) {
    const target = new URL(
      noteHref(current, note.slug),
      "https://example.com/my-note/infra/network/new-note",
    )
    assert.equal(decodeURIComponent(target.pathname), "/my-note/" + note.slug)
  }
})

test("orders notes by real dates and formats them in Korea time", () => {
  const old = file("old", "이전")
  old.dates = {
    created: new Date("2026-10-20T00:00:00Z"),
    modified: new Date("2026-10-20T00:00:00Z"),
    published: new Date("2026-10-20T00:00:00Z"),
  }
  const recent = file("recent", "최근")
  recent.dates = { ...old.dates, modified: new Date("2026-10-22T16:00:00Z") }
  assert.deepEqual(
    studioContent([old, recent]).notes.map((note) => note.slug),
    ["recent", "old"],
  )
  assert.equal(noteDate(recent.dates.modified), "2026. 10. 23.")
  assert.equal(noteDate(), "")
})

test("groups both normalized and HTML heading depths without losing nested headings", () => {
  for (const base of [0, 2]) {
    const entries = [
      { depth: base, text: "첫 절", slug: "first" },
      { depth: base + 1, text: "소항목", slug: "child" },
      { depth: base + 2, text: "깊은 항목", slug: "nested" },
      { depth: base, text: "다음 절", slug: "next" },
    ]
    const original = JSON.stringify(entries)
    const sections = outlineSections(entries)
    assert.deepEqual(
      sections.map(({ heading }) => heading.slug),
      ["first", "next"],
    )
    assert.deepEqual(
      sections[0].children.map(({ slug }) => slug),
      ["child", "nested"],
    )
    assert.equal(JSON.stringify(entries), original)
  }
  assert.deepEqual(outlineSections([]), [])
  const unusual = [
    { depth: 3, text: "먼저 나온 소제목", slug: "leading" },
    { depth: 2, text: "큰 제목", slug: "main" },
  ]
  assert.deepEqual(
    outlineSections(unusual).map(({ heading }) => heading.slug),
    ["leading", "main"],
  )
})
