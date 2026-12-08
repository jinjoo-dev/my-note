import { PageFrame, PageFrameProps } from "./types"
import { FullSlug } from "../../util/path"
import { StudioFolder, StudioNote, noteDate, noteHref, studioContent } from "../studio/data"

const grip = (id: string, label: string) => (
  <button type="button" class="j-grip" data-drag={id} aria-label={label}>
    <span aria-hidden="true">⠿</span>
  </button>
)

function DocumentCard({ note, from }: { note: StudioNote; from: FullSlug }) {
  return (
    <a
      class="j-document"
      href={noteHref(from, note.slug)}
      data-studio-note
      data-search={[note.title, note.description, ...note.tags]
        .join(" ")
        .toLocaleLowerCase("ko-KR")}
    >
      <span class="j-mono">{noteDate(note.date) || "공부한 기록"}</span>
      <h3>{note.title}</h3>
      <p class="j-document-description">{note.description}</p>
      <span class="j-document-end">
        <span>{note.tags.slice(0, 2).join(" · ") || "노트"}</span>
        <span>꺼내 읽기</span>
      </span>
    </a>
  )
}

function FolderObject({ folder, index }: { folder: StudioFolder; index: number }) {
  return (
    <div
      class="j-object j-folder"
      data-object={"folder-" + index}
      style={
        "--j-x:" +
        (index === 0 ? 28 : 64) +
        "%;--j-y:" +
        (index === 0 ? 12 : 24) +
        "%;--j-angle:" +
        (index === 0 ? -5 : 4) +
        "deg;--j-folder:var(" +
        (index === 0 ? "--j-blue" : "--j-peach") +
        ")"
      }
    >
      <div class="j-folder-back" />
      <div class="j-folder-paper" aria-hidden="true" />
      {grip("folder-" + index, folder.title + " 폴더 옮기기")}
      <a
        class="j-folder-front"
        href="#studio-files"
        data-open-folder={folder.id}
        aria-haspopup="dialog"
        aria-label={folder.title + " 폴더 열기"}
      >
        <span class="j-mono">주제별 노트</span>
        <h2 class="j-folder-title">{folder.title}</h2>
        <span class="j-folder-sub">{folder.notes.length}개의 글을 모아두었어요.</span>
        <span class="j-folder-bottom">
          <span>폴더 열기</span>
          <span aria-hidden="true">＋</span>
        </span>
      </a>
    </div>
  )
}

function StudioHeader({ from, home = false }: { from: FullSlug; home?: boolean }) {
  const homeHref = noteHref(from, "index" as FullSlug)
  return (
    <header class={home ? "j-header" : "studio-header"}>
      <a class="studio-skip" href={home ? "#studio-desk" : "#studio-reading"}>
        본문으로 건너뛰기
      </a>
      <div class="studio-brand">
        <a
          class="j-logo"
          href={homeHref}
          data-studio-mode={home ? "desk" : undefined}
          aria-label="진주의 열린 작업실 홈"
        >
          Jinju&apos;s open studio
        </a>
        <span class="studio-tagline">만들고, 배우고, 기록하는 곳.</span>
      </div>
      <nav class="j-nav" aria-label="작업실 탐색">
        <a
          href={homeHref}
          data-studio-mode={home ? "desk" : undefined}
          aria-current={home ? "page" : undefined}
        >
          작업대
        </a>
        <a
          href={home ? "#studio-files" : homeHref + "#studio-files"}
          data-studio-mode={home ? "archive" : undefined}
        >
          파일함
        </a>
        {home ? (
          <>
            <button type="button" data-studio-search aria-label="전체 글 검색">
              검색
            </button>
            <button type="button" data-organize class="j-needs-js">
              <span>정리하기</span>
            </button>
          </>
        ) : (
          <a href="#studio-navigation">글 탐색</a>
        )}
      </nav>
    </header>
  )
}

function StudioHome(props: PageFrameProps) {
  const data = props.componentData
  const from = data.fileData.slug!
  const { notes, folders } = studioContent(data.allFiles)
  const latest = notes[0]
  const second = notes[1] ?? latest
  const Content = props.pageBody

  return (
    <div id="jinju-spatial-studio" class="center studio-home" data-view="desk">
      <StudioHeader from={from} home />
      <main class="j-main">
        <section id="studio-desk" class="j-desk" aria-label="진주의 작업대" data-enter>
          <div class="j-sceneline">
            <span>
              {notes.length}개의 기록 · {folders.length}개의 주제
            </span>
            <a href="#studio-files" data-studio-mode="archive">
              전체 글 펼치기
            </a>
          </div>
          <div
            class="j-object j-receipt"
            data-object="receipt"
            style="--j-x:4%;--j-y:12%;--j-angle:-2deg"
          >
            {grip("receipt", "소개 종이 옮기기")}
            <div class="j-receipt-body">
              <div class="j-mono">박진주의 개발 노트</div>
              <div class="j-initial" aria-hidden="true">
                j.
              </div>
              <div class="j-person">
                <h1>
                  진주의
                  <br />
                  열린 작업실
                </h1>
                <p>
                  {"일하며 생긴 질문과 "}
                  <br />
                  {"공부한 것들을 "}
                  <br />
                  차곡차곡 남깁니다.
                </p>
              </div>
              <a
                class="j-receipt-link"
                href="#studio-files"
                data-studio-about
                aria-haspopup="dialog"
              >
                작업실 소개
              </a>
            </div>
          </div>
          {folders.slice(0, 2).map((folder, index) => (
            <FolderObject folder={folder} index={index} key={folder.id} />
          ))}
          {latest && (
            <div
              class="j-object j-book-object"
              data-object="book"
              style="--j-x:28%;--j-y:65%;--j-angle:-3deg"
            >
              {grip("book", "최근 노트 옮기기")}
              <a
                class="j-book-wrap"
                href={noteHref(from, latest.slug)}
                data-studio-note
                aria-label={latest.title + " 꺼내 읽기"}
              >
                <span class="j-book">
                  <span class="j-mono">최근 남긴 기록</span>
                  <span class="j-book-title">{latest.title}</span>
                </span>
                <span class="j-pocket">
                  <span>노트 꺼내 읽기</span>
                  <span aria-hidden="true">↑</span>
                </span>
              </a>
            </div>
          )}
          {second && (
            <div
              class="j-object j-sticky"
              data-object="memo"
              style="--j-x:65%;--j-y:72%;--j-angle:3deg"
            >
              {grip("memo", "펼쳐 둔 글 옮기기")}
              <a class="j-sticky-body" href={noteHref(from, second.slug)} data-studio-note>
                <span class="j-mono">함께 펼쳐 둘 글</span>
                <p>{second.title}</p>
                <small>{second.tags.slice(0, 2).join(" · ") || "개발 노트"}</small>
              </a>
            </div>
          )}
          <div class="j-mark" aria-hidden="true">
            Work in progress.<span>배우는 중, 기록하는 중.</span>
          </div>
        </section>
        <section id="studio-files" class="j-archive" aria-labelledby="studio-files-title">
          <div class="j-archive-heading">
            <div>
              <span class="j-mono">차곡차곡 모은 기록</span>
              <h2 id="studio-files-title">작업실의 파일함</h2>
            </div>
            <label class="j-search-label" for="studio-query">
              글 검색
              <input
                id="studio-query"
                type="search"
                placeholder="제목, 내용 요약, 태그로 찾기"
                autocomplete="off"
              />
            </label>
          </div>
          <p class="j-search-status" role="status" data-search-status>
            {notes.length}개의 글이 있어요.
          </p>
          {folders.map((folder, index) => (
            <section class="j-file" data-archive-folder={folder.id} key={folder.id}>
              <h3 class="j-file-heading">
                <button
                  type="button"
                  class="j-file-tab"
                  data-archive-toggle={folder.id}
                  aria-expanded="true"
                  aria-controls={"studio-group-" + index}
                >
                  <span>{folder.title}</span>
                  <span>
                    {folder.notes.length}개의 글{" "}
                    <span class="j-file-chevron" aria-hidden="true">
                      −
                    </span>
                  </span>
                </button>
              </h3>
              <div id={"studio-group-" + index} class="j-file-content">
                <div class="j-document-grid">
                  {folder.notes.map((note) => (
                    <DocumentCard note={note} from={from} key={note.slug} />
                  ))}
                </div>
              </div>
            </section>
          ))}
          {notes.length === 0 && <p>아직 공개된 글이 없어요.</p>}
        </section>
      </main>
      <dialog class="j-tray" id="studio-folder-dialog" aria-labelledby="studio-folder-title">
        <div class="j-overlay-top">
          <h2 id="studio-folder-title">주제별 노트</h2>
          <form method="dialog">
            <button class="j-close" type="submit">
              다시 넣기 <span aria-hidden="true">×</span>
            </button>
          </form>
        </div>
        {folders.map((folder) => (
          <div data-folder-panel={folder.id} hidden key={folder.id}>
            <p class="j-tray-description">{folder.description}</p>
            <div class="j-document-grid">
              {folder.notes.map((note) => (
                <DocumentCard note={note} from={from} key={note.slug} />
              ))}
            </div>
          </div>
        ))}
      </dialog>
      <dialog class="j-reader" id="studio-about-dialog" aria-labelledby="studio-about-title">
        <div class="j-overlay-top">
          <h2 id="studio-about-title">작업실 소개</h2>
          <form method="dialog">
            <button class="j-close" type="submit">
              작업대로 <span aria-hidden="true">×</span>
            </button>
          </form>
        </div>
        <p>안녕하세요, 프론트엔드 개발자 박진주입니다.</p>
        <p>개발하며 만난 개념과 일하면서 생긴 질문을 이곳에 기록해요.</p>
        <div class="studio-original-intro">
          <Content {...data} />
        </div>
        <a href="https://github.com/jinjoo-dev" class="studio-profile-link">
          GitHub에서 만나기
        </a>
      </dialog>
      <footer class="j-footer">
        <span>박진주의 개발 노트</span>
        <span class="j-bottom-links">
          <a href="#studio-files" data-studio-mode="archive">
            전체 글
          </a>
          <a href="https://github.com/jinjoo-dev/my-note">GitHub</a>
          <a href="./index.xml" data-router-ignore>
            RSS
          </a>
        </span>
      </footer>
      <span class="j-sr" role="status" data-studio-status />
    </div>
  )
}

function StudioReading(props: PageFrameProps) {
  const {
    componentData: data,
    pageBody: Content,
    header,
    beforeBody,
    afterBody,
    left,
    right,
  } = props
  const from = data.fileData.slug!
  const home = noteHref(from, "index" as FullSlug)
  const { notes } = studioContent(data.allFiles)
  const current = notes.find((note) => note.slug === from)
  const related = notes
    .filter((note) => note.slug !== from)
    .sort((a, b) => Number(b.group === current?.group) - Number(a.group === current?.group))
    .slice(0, 4)
  return (
    <div class="studio-reading">
      <StudioHeader from={from} />
      <div class="studio-reading-layout">
        <aside class="studio-navigation" id="studio-navigation" aria-label="글 탐색">
          <details class="studio-toolbox" open data-responsive-details>
            <summary>노트 찾아보기</summary>
            <div class="left sidebar">
              {left.map((Component) => (
                <Component {...data} />
              ))}
            </div>
          </details>
        </aside>
        <main id="studio-reading" class="center studio-paper">
          <div class="studio-paper-top">
            <a href={home} class="studio-return">
              작업실에 다시 넣기
            </a>
            <div class="studio-paper-tabs" role="group" aria-label="노트 앞뒷면">
              <button type="button" data-paper-side="front" aria-pressed="true">
                앞면 · 글
              </button>
              <button type="button" data-paper-side="back" aria-pressed="false">
                뒷면 · 연결
              </button>
            </div>
          </div>
          <div data-paper-front>
            <div class="page-header">
              {header.map((Component) => (
                <Component {...data} />
              ))}
              <div class="popover-hint">
                {beforeBody.map((Component) => (
                  <Component {...data} />
                ))}
              </div>
            </div>
            <Content {...data} />
            <div class="page-footer">
              {afterBody.map((Component) => (
                <Component {...data} />
              ))}
            </div>
          </div>
          <section
            class="studio-note-back"
            data-paper-back
            hidden
            aria-labelledby="studio-back-title"
          >
            <span class="studio-eyebrow">이 노트의 뒷면</span>
            <h1 id="studio-back-title">{data.fileData.frontmatter?.title ?? "노트"}</h1>
            {current?.description && <p class="studio-back-description">{current.description}</p>}
            {current?.date && <p class="studio-note-date">{noteDate(current.date)}에 남긴 기록</p>}
            {!!current?.tags.length && (
              <ul class="studio-tag-list">
                {current.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            )}
            <h2>함께 꺼내 읽기</h2>
            <div class="studio-related-notes">
              {related.map((note) => (
                <DocumentCard note={note} from={from} key={note.slug} />
              ))}
            </div>
            <a href={home + "#studio-files"} class="studio-all-notes">
              파일함에서 다른 글 찾기
            </a>
          </section>
        </main>
        <aside class="studio-context" aria-label="목차와 연결된 글">
          <details class="studio-toolbox" open data-responsive-details>
            <summary>이 노트 살펴보기</summary>
            <div class="right sidebar">
              {right.map((Component) => (
                <Component {...data} />
              ))}
            </div>
          </details>
        </aside>
      </div>
      <footer class="studio-reading-footer">
        <a href={home}>진주의 열린 작업실</a>
        <span>
          <a href="https://github.com/jinjoo-dev/my-note">GitHub</a> · Published with Quartz
        </span>
      </footer>
    </div>
  )
}

export const StudioFrame: PageFrame = {
  name: "studio",
  render(props) {
    return props.componentData.fileData.slug === "index" ? (
      <StudioHome {...props} />
    ) : (
      <StudioReading {...props} />
    )
  },
}
