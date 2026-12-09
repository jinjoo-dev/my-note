const STORAGE_KEY = "jinju-open-studio-layout-v1"
const scattered = {
  receipt: [4, 12, -2],
  "folder-0": [28, 12, -5],
  "folder-1": [64, 24, 4],
  book: [28, 65, -3],
  memo: [65, 72, 3],
}
const arranged = {
  receipt: [4, 12, 0],
  "folder-0": [28, 12, 0],
  "folder-1": [64, 12, 0],
  book: [29, 65, 0],
  memo: [65, 67, 0],
}

let cleanup = () => {}

function readLayout() {
  try {
    const value = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}")
    const positions = {}
    for (const key of Object.keys(scattered)) {
      const item = value.positions?.[key]
      if (Array.isArray(item) && item.length === 3 && item.every(Number.isFinite)) {
        positions[key] = [
          Math.max(1, Math.min(80, item[0])),
          Math.max(8, Math.min(78, item[1])),
          Math.max(-8, Math.min(8, item[2])),
        ]
      }
    }
    return {
      mode: value.mode === "archive" ? "archive" : "desk",
      ordered: value.ordered === true,
      positions,
    }
  } catch {
    return { mode: "desk", ordered: false, positions: {} }
  }
}

function initializeStudio() {
  cleanup()
  const controller = new AbortController()
  const { signal } = controller
  cleanup = () => {
    document
      .querySelectorAll("#jinju-spatial-studio dialog[open]")
      .forEach((dialog) => dialog.close())
    controller.abort()
  }
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  const animate = (element, keyframes, duration = 380) => {
    if (!reduced() && element?.animate) {
      element.animate(keyframes, { duration, easing: "cubic-bezier(.2,.8,.2,1)" })
    }
  }
  document.querySelectorAll("[data-responsive-details]").forEach((details) => {
    details.open = !matchMedia("(max-width: 1100px)").matches
  })

  const reading = document.querySelector(".studio-reading")
  if (reading) {
    const front = reading.querySelector("[data-paper-front]")
    const back = reading.querySelector("[data-paper-back]")
    const outline = reading.querySelector("[data-studio-outline]")
    const outlineBack = reading.querySelector("[data-outline-back]")
    const sections = Array.from(reading.querySelectorAll("[data-outline-section]"))
    const headings = Array.from(reading.querySelectorAll("[data-outline-link]"))
      .map((link) => ({ link, heading: document.getElementById(link.dataset.outlineLink) }))
      .filter(({ heading }) => heading)
    let outlineFrame = 0
    const markHeading = (link) => {
      const section = link.closest("[data-outline-section]")
      for (const { link: item } of headings) {
        if (item === link) item.setAttribute("aria-current", "location")
        else item.removeAttribute("aria-current")
      }
      for (const item of sections) {
        item.dataset.active = String(item === section)
      }
      const position = reading.querySelector("[data-outline-position]")
      if (position) {
        position.textContent = `${String(sections.indexOf(section) + 1).padStart(2, "0")} / ${String(sections.length).padStart(2, "0")}`
      }
    }
    const updateOutline = () => {
      outlineFrame = 0
      if (!headings.length || front?.hidden) return
      let current = headings[0]
      for (const item of headings) {
        if (item.heading.getBoundingClientRect().top <= 140) current = item
        else break
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        current = headings.at(-1)
      }
      markHeading(current.link)
    }
    const queueOutline = () => {
      if (!outlineFrame) outlineFrame = requestAnimationFrame(updateOutline)
    }
    window.addEventListener("scroll", queueOutline, { passive: true, signal })
    window.addEventListener("resize", queueOutline, { passive: true, signal })
    signal.addEventListener("abort", () => cancelAnimationFrame(outlineFrame), { once: true })
    outline?.addEventListener(
      "click",
      (event) => {
        const link = event.target.closest("[data-outline-link]")
        if (link) markHeading(link)
      },
      { signal },
    )
    reading.querySelector("[data-studio-connections]")?.addEventListener(
      "toggle",
      (event) => {
        // Quartz redraws its graph after the closed disclosure gets a measurable width.
        if (event.target.open) document.dispatchEvent(new CustomEvent("render"))
      },
      { signal },
    )
    queueOutline()
    reading.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest("[data-paper-side]")
        if (!button || !front || !back) return
        const isBack = button.dataset.paperSide === "back"
        front.hidden = isBack
        back.hidden = !isBack
        if (outline) outline.hidden = isBack
        if (outlineBack) outlineBack.hidden = !isBack
        reading.querySelectorAll(".studio-paper-tabs [data-paper-side]").forEach((item) => {
          item.setAttribute(
            "aria-pressed",
            String(item.dataset.paperSide === button.dataset.paperSide),
          )
        })
        if (!isBack) queueOutline()
        animate(
          isBack ? back : front,
          [
            { transform: "perspective(1200px) rotateY(-5deg)", opacity: 0.5 },
            { transform: "none", opacity: 1 },
          ],
          300,
        )
      },
      { signal },
    )
    animate(reading.querySelector(".studio-paper"), [
      { transform: "translateY(18px) scale(.99)", opacity: 0.7 },
      { transform: "none", opacity: 1 },
    ])
  }

  const root = document.getElementById("jinju-spatial-studio")
  if (!root) return
  const q = (selector) => root.querySelector(selector)
  const qa = (selector) => Array.from(root.querySelectorAll(selector))
  const state = readLayout()
  if (location.hash === "#studio-files") state.mode = "archive"
  const desk = q(".j-desk")
  const archive = q(".j-archive")
  const dialog = q("#studio-folder-dialog")
  const about = q("#studio-about-dialog")
  let drag = null
  let nextZ = 10
  const announce = (text) => {
    q("[data-studio-status]").textContent = text
  }
  const save = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* Storage is optional. */
    }
  }
  const drawObjects = () => {
    qa("[data-object]").forEach((element) => {
      const id = element.dataset.object
      const position = state.ordered ? arranged[id] : state.positions[id] || scattered[id]
      if (!position) return
      element.style.setProperty("--j-x", position[0] + "%")
      element.style.setProperty("--j-y", position[1] + "%")
      element.style.setProperty("--j-angle", position[2] + "deg")
    })
  }
  const setMode = (mode, updateUrl = false) => {
    state.mode = mode
    root.dataset.view = mode
    qa(".j-nav [data-studio-mode]").forEach((link) => {
      if (link.dataset.studioMode === mode) link.setAttribute("aria-current", "page")
      else link.removeAttribute("aria-current")
    })
    q("[data-organize] span").textContent = state.ordered ? "흩어놓기" : "정리하기"
    if (updateUrl) {
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search + (mode === "archive" ? "#studio-files" : ""),
      )
    }
    save()
  }
  const closeDialogs = () => qa("dialog[open]").forEach((item) => item.close())
  const openDialog = (element, origin) => {
    if (!element?.showModal) {
      setMode("archive", true)
      return
    }
    closeDialogs()
    element.showModal()
    const rect = element.getBoundingClientRect()
    const x = origin
      ? Math.max(-180, Math.min(180, origin.left + origin.width / 2 - rect.left - rect.width / 2))
      : 0
    animate(element, [
      { transform: "translate(" + x + "px, 36px) scale(.92)", opacity: 0.5 },
      { transform: "none", opacity: 1 },
    ])
  }

  root.dataset.enhanced = "true"
  setMode(state.mode)
  drawObjects()

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target.closest("a,button")
      if (!target || !root.contains(target)) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0)
        return
      if (target.hasAttribute("data-studio-note")) {
        save()
        closeDialogs()
        return
      }
      const mode = target.dataset.studioMode
      if (mode) {
        event.preventDefault()
        event.stopPropagation()
        closeDialogs()
        setMode(mode, true)
        announce(mode === "desk" ? "작업대를 펼쳤어요." : "파일함을 펼쳤어요.")
      }
      if (target.hasAttribute("data-studio-search")) {
        setMode("archive", true)
        q("#studio-query").focus()
      }
      if (target.hasAttribute("data-organize")) {
        closeDialogs()
        state.ordered = !state.ordered
        setMode("desk", true)
        drawObjects()
        announce(state.ordered ? "작업대를 정리했어요." : "작업대를 다시 펼쳤어요.")
      }
      if (target.hasAttribute("data-open-folder")) {
        event.preventDefault()
        event.stopPropagation()
        const id = target.dataset.openFolder
        const folder = qa("[data-archive-folder]").find(
          (element) => element.dataset.archiveFolder === id,
        )
        if (!folder) return
        qa("[data-folder-panel]").forEach((panel) => {
          panel.hidden = panel.dataset.folderPanel !== id
        })
        q("#studio-folder-title").textContent =
          folder.querySelector(".j-file-tab > span").textContent
        dialog.style.setProperty(
          "--j-folder",
          getComputedStyle(folder).getPropertyValue("--j-file-color"),
        )
        openDialog(dialog, target.getBoundingClientRect())
      }
      if (target.hasAttribute("data-studio-about")) {
        event.preventDefault()
        event.stopPropagation()
        openDialog(about, target.getBoundingClientRect())
      }
      if (target.hasAttribute("data-archive-toggle")) {
        const expanded = target.getAttribute("aria-expanded") !== "true"
        target.setAttribute("aria-expanded", String(expanded))
        target.querySelector(".j-file-chevron").textContent = expanded ? "−" : "＋"
        q("#" + target.getAttribute("aria-controls")).hidden = !expanded
      }
    },
    { signal },
  )

  for (const modal of [dialog, about]) {
    modal.addEventListener(
      "click",
      (event) => {
        if (event.target !== modal) return
        const box = modal.getBoundingClientRect()
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          modal.close()
      },
      { signal },
    )
  }

  q("#studio-query").addEventListener(
    "input",
    (event) => {
      const query = event.target.value.trim().toLocaleLowerCase("ko-KR")
      let total = 0
      qa("[data-archive-folder]").forEach((folder) => {
        let count = 0
        folder.querySelectorAll(".j-document").forEach((card) => {
          const match = !query || card.dataset.search.includes(query)
          card.hidden = !match
          if (match) count++
        })
        folder.hidden = count === 0
        const toggle = folder.querySelector("[data-archive-toggle]")
        const content = q("#" + toggle.getAttribute("aria-controls"))
        content.hidden = query ? false : toggle.getAttribute("aria-expanded") !== "true"
        total += count
      })
      q("[data-search-status]").textContent = query
        ? total
          ? total + "개의 글을 찾았어요."
          : "찾는 글이 없어요. 다른 단어로 검색해 보세요."
        : total + "개의 글이 있어요."
    },
    { signal },
  )

  const unstack = () => {
    if (state.ordered) {
      for (const id of Object.keys(arranged)) state.positions[id] = arranged[id].slice()
      state.ordered = false
    }
    q("[data-organize] span").textContent = "정리하기"
  }
  const clampPosition = (id, element, x, y) => {
    state.positions[id] = [
      Math.max(1, Math.min(99 - (element.offsetWidth / desk.clientWidth) * 100, x)),
      Math.max(8, Math.min(99 - (element.offsetHeight / desk.clientHeight) * 100, y)),
      0,
    ]
  }
  root.addEventListener(
    "pointerdown",
    (event) => {
      const handle = event.target.closest("[data-drag]")
      if (!handle || event.button !== 0 || matchMedia("(max-width: 720px)").matches) return
      const element = handle.closest("[data-object]")
      const id = element.dataset.object
      const base = (state.ordered ? arranged[id] : state.positions[id] || scattered[id]).slice()
      unstack()
      drag = {
        handle,
        element,
        id,
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: base[0],
        top: base[1],
      }
      handle.setPointerCapture(event.pointerId)
      element.classList.add("is-dragging")
      element.style.zIndex = String(++nextZ)
      event.preventDefault()
    },
    { signal },
  )
  root.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || drag.pointer !== event.pointerId) return
      clampPosition(
        drag.id,
        drag.element,
        drag.left + ((event.clientX - drag.x) / desk.clientWidth) * 100,
        drag.top + ((event.clientY - drag.y) / desk.clientHeight) * 100,
      )
      drawObjects()
    },
    { signal },
  )
  const endDrag = (event) => {
    if (!drag || drag.pointer !== event.pointerId) return
    drag.element.classList.remove("is-dragging")
    if (drag.handle.hasPointerCapture(event.pointerId))
      drag.handle.releasePointerCapture(event.pointerId)
    drag = null
    save()
  }
  root.addEventListener("pointerup", endDrag, { signal })
  root.addEventListener("pointercancel", endDrag, { signal })
  root.addEventListener(
    "keydown",
    (event) => {
      const handle = event.target.closest("[data-drag]")
      const directions = {
        ArrowLeft: [-2, 0],
        ArrowRight: [2, 0],
        ArrowUp: [0, -2],
        ArrowDown: [0, 2],
      }
      if (
        !handle ||
        !Object.hasOwn(directions, event.key) ||
        matchMedia("(max-width: 720px)").matches
      )
        return
      event.preventDefault()
      const element = handle.closest("[data-object]")
      const id = element.dataset.object
      const base = (state.ordered ? arranged[id] : state.positions[id] || scattered[id]).slice()
      unstack()
      clampPosition(
        id,
        element,
        base[0] + directions[event.key][0],
        base[1] + directions[event.key][1],
      )
      drawObjects()
      save()
    },
    { signal },
  )
  window.addEventListener(
    "hashchange",
    () => {
      if (location.hash === "#studio-files") setMode("archive")
    },
    { signal },
  )
  if (document.referrer && new URL(document.referrer).origin === location.origin) return
  animate(
    desk,
    [
      { opacity: 0.65, transform: "translateY(10px)" },
      { opacity: 1, transform: "none" },
    ],
    500,
  )
}

document.addEventListener("nav", initializeStudio)
initializeStudio()
