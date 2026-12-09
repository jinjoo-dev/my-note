import { QuartzPluginData } from "../../plugins/vfile"
import { FullSlug, resolveRelative } from "../../util/path"

export interface StudioNote {
  slug: FullSlug
  title: string
  description: string
  tags: string[]
  group: string
  date?: Date
}

export interface StudioFolder {
  id: string
  title: string
  description: string
  notes: StudioNote[]
}

interface OutlineEntry {
  depth: number
  text: string
  slug: string
}

export function outlineSections(entries: OutlineEntry[]) {
  const depth = Math.min(...entries.map((entry) => entry.depth))
  const sections: { heading: OutlineEntry; children: OutlineEntry[] }[] = []
  for (const entry of entries) {
    if (entry.depth === depth || !sections.length) sections.push({ heading: entry, children: [] })
    else sections.at(-1)!.children.push(entry)
  }
  return sections
}

function isHidden(value: unknown) {
  return value === true || value === "true"
}

export function studioContent(files: QuartzPluginData[]) {
  const notes: StudioNote[] = files
    .filter(
      (file) =>
        file.slug &&
        file.slug !== "index" &&
        file.slug !== "404" &&
        !file.slug.endsWith("/index") &&
        !file.slug.startsWith("tags/") &&
        !isHidden(file.frontmatter?.draft) &&
        !isHidden(file.frontmatter?.unlisted),
    )
    .map((file) => {
      const slug = file.slug!
      const folder = slug.includes("/") ? slug.split("/")[0] : "notes"
      const candidate = file.dates?.[file.defaultDateType ?? "modified"]
      const date =
        candidate && Number.isFinite(new Date(candidate).valueOf())
          ? new Date(candidate)
          : undefined
      return {
        slug,
        group: folder,
        title: file.frontmatter?.title ?? slug.split("/").at(-1)!,
        description: file.frontmatter?.description ?? file.description ?? "",
        tags: file.frontmatter?.tags ?? [],
        date,
      }
    })
    .sort(
      (a, b) =>
        (b.date?.valueOf() ?? 0) - (a.date?.valueOf() ?? 0) || a.slug.localeCompare(b.slug, "ko"),
    )

  const folders: StudioFolder[] = []
  for (const note of notes) {
    let folder = folders.find((item) => item.id === note.group)
    if (!folder) {
      const index = files.find((item) => item.slug === note.group + "/index")
      folder = {
        id: note.group,
        title: index?.frontmatter?.title ?? (note.group === "notes" ? "남긴 생각" : note.group),
        description: index?.frontmatter?.description ?? index?.description ?? "",
        notes: [],
      }
      folders.push(folder)
    }
    folder.notes.push(note)
  }
  return { notes, folders }
}

export function noteHref(from: FullSlug, to: FullSlug) {
  return resolveRelative(from, to)
}

export function noteDate(date?: Date) {
  return date
    ? new Intl.DateTimeFormat("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "Asia/Seoul",
      }).format(date)
    : ""
}
