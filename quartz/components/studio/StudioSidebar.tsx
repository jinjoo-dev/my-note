import { PageFrameProps } from "../frames/types"
import { FullSlug } from "../../util/path"
import { noteHref, outlineSections, studioContent } from "./data"

export function StudioNavigation({ componentData: data, left }: PageFrameProps) {
  const from = data.fileData.slug as FullSlug
  const { notes, folders } = studioContent(data.allFiles)
  const others = notes.filter((note) => note.slug !== from).slice(0, 3)
  return (
    <aside class="studio-navigation" id="studio-navigation" aria-label="글 탐색">
      <details class="studio-toolbox" open data-responsive-details>
        <summary>노트 찾아보기</summary>
        <div class="studio-native-tools left sidebar">
          {left.map((Component) => (
            <Component {...data} />
          ))}
        </div>
        <nav class="studio-folder-nav" aria-label="카테고리별 노트">
          {folders.map((folder) => (
            <details
              class="studio-folder-group"
              open={folder.notes.some((note) => note.slug === from)}
              key={folder.id}
            >
              <summary>
                <span>{folder.title}</span>
                <span class="studio-folder-count" aria-label={`${folder.notes.length}개의 글`}>
                  {String(folder.notes.length).padStart(2, "0")}
                </span>
              </summary>
              <ul>
                {folder.notes.map((note) => (
                  <li key={note.slug}>
                    <a
                      href={noteHref(from, note.slug)}
                      aria-current={note.slug === from ? "page" : undefined}
                      title={note.title}
                    >
                      {note.title}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
        {others.length > 0 && (
          <section class="studio-other-notes" aria-labelledby="studio-other-title">
            <h2 id="studio-other-title">다른 노트</h2>
            <ul>
              {others.map((note) => (
                <li key={note.slug}>
                  <a href={noteHref(from, note.slug)} title={note.title}>
                    {note.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </details>
    </aside>
  )
}

export function StudioContext({ componentData: data, right }: PageFrameProps) {
  const sections = outlineSections(data.fileData.toc ?? [])
  if (!sections.length && !right.length) return null
  return (
    <aside class="studio-context" aria-label="목차와 연결된 글">
      <details class="studio-toolbox" open data-responsive-details>
        <summary>
          이 글의 목차
          {sections.length > 0 && (
            <span class="studio-outline-position" data-outline-position aria-hidden="true">
              01 / {String(sections.length).padStart(2, "0")}
            </span>
          )}
        </summary>
        <nav class="studio-outline" aria-label="이 글의 목차" data-studio-outline>
          <ul>
            {sections.map(({ heading, children }, index) => (
              <li
                data-outline-section
                data-active={index === 0 ? "true" : undefined}
                key={heading.slug}
              >
                <a
                  href={`#${heading.slug}`}
                  data-outline-link={heading.slug}
                  aria-current={index === 0 ? "location" : undefined}
                >
                  {heading.text}
                </a>
                {children.length > 0 && (
                  <ul class="studio-outline-children">
                    {children.map((entry) => (
                      <li key={entry.slug}>
                        <a href={`#${entry.slug}`} data-outline-link={entry.slug}>
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          {!sections.length && <p class="studio-outline-empty">차례 없이 이어지는 노트예요.</p>}
        </nav>
        <div class="studio-outline-back" data-outline-back hidden>
          <p>노트의 뒷면을 보고 있어요.</p>
          <button type="button" data-paper-side="front">
            글의 목차 보기 <span aria-hidden="true">↗</span>
          </button>
        </div>
        {right.length > 0 && (
          <details class="studio-connections" data-studio-connections>
            <summary>이 노트의 연결</summary>
            <div class="studio-native-context right sidebar">
              {right.map((Component) => (
                <Component {...data} />
              ))}
            </div>
          </details>
        )}
      </details>
    </aside>
  )
}
