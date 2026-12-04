/* Crew engine - extracted verbatim from uxpilot/effect.js (ye), same license as THIRD-PARTY-NOTICES.txt. */
/* ================================================================ types */

/** Text being typed: its lines (in the element's own box), when each line starts and ends, its letters per line. */

/** The stretch of a piece the frame is dragged across, kept on screen, relative to the piece's own box. */

/* ================================================================ look */

const BLUE = '#2F5BFF'
const INK = '#141414'

/** The crew when none is given: Alma, Bruno, Cleo… each with their own colour. */
const DEFAULT_CREW               = [
  { name: 'Alma', color: '#E5539B' },
  { name: 'Bruno', color: '#7C5CFF' },
  { name: 'Cleo', color: '#1C9BE6' },
  { name: 'Dante', color: '#10A37F' },
  { name: 'Elio', color: '#F2711C' },
  { name: 'Frida', color: '#4F46E5' },
  { name: 'Gael', color: '#F4B400', ink: INK },
  { name: 'Hana', color: '#E5484D' },
  { name: 'Iker', color: '#0E9AA7' },
  { name: 'Jade', color: '#B83FD9' },
  { name: 'Lucas', color: '#3D9A3F' },
  { name: 'Nora', color: '#F25C8A' },
]

const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace'
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

const CSS = `
:host { all: initial }
.layer, .page { pointer-events: none; color: ${INK}; font: 500 11px/1.2 ${SANS};
  -webkit-font-smoothing: antialiased; --blue: ${BLUE} }
/* Fixed to the screen: cursors on their way or at rest, and frames on fixed or sticky parts. */
.layer { position: fixed; inset: 0; overflow: hidden }
/* Fixed to the page: the frame and the cursor while they draw, so they scroll with the part itself. */
.page { position: absolute; inset: 0 }
.cursor { position: absolute; left: 0; top: 0; will-change: transform; opacity: 0;
  transition: opacity .35s ease }
.cursor.on { opacity: 1 }
.cursor svg { display: block; overflow: visible; transform-origin: 2.6px 2.6px; transition: transform .14s ease }
.cursor.drag svg { transform: scale(.86) }
.cursor .ibeam { display: none; position: absolute; left: 0; top: 0 }
.cursor.type .arrow { visibility: hidden }
.cursor.type .ibeam { display: block }
.cursor .plus { display: none; position: absolute; left: 0; top: 0; transform-origin: 9.5px 9.5px }
.cursor.cross .arrow { visibility: hidden }
.cursor.cross .plus { display: block }
/* The name tag keeps its place against the pointer when the arrow turns into the crosshair. */
.cursor.cross b { left: 21.9px; top: 25.9px }
.caret { position: absolute; left: 0; top: 0; width: 2px; background: var(--blue) }
.cursor b { position: absolute; left: 15px; top: 19px; padding: 2px 5px 3px; border-radius: 3px;
  white-space: nowrap; font: 600 10.5px/1.1 ${SANS}; letter-spacing: .01em }
.frame { position: absolute; left: 0; top: 0; box-sizing: border-box; border: 1px solid var(--blue);
  transition: opacity .3s ease }
.frame.out { opacity: 0 }
.frame > i { position: absolute; width: 6px; height: 6px; box-sizing: border-box; background: #fff;
  border: 1px solid var(--blue) }
.frame > i:nth-of-type(1) { left: -3.5px; top: -3.5px }
.frame > i:nth-of-type(2) { right: -3.5px; top: -3.5px }
.frame > i:nth-of-type(3) { left: -3.5px; bottom: -3.5px }
.frame > i:nth-of-type(4) { right: -3.5px; bottom: -3.5px }
/* Guides: from the top of the screen down to the frame's left and right edges, and from the left of the
   screen across to its top and bottom edges. Long enough to reach the screen's edge from anywhere on it;
   the overlay clips them at the page's own edge. Dotted from the frame outwards, so they never shimmer. */
.frame > s { position: absolute; opacity: .75 }
.frame > s:nth-of-type(-n+2) { bottom: 100%; width: 1px; height: 200vh;
  background: repeating-linear-gradient(to top, var(--blue) 0 2px, transparent 2px 5px) }
.frame > s:nth-of-type(1) { left: -1px }
.frame > s:nth-of-type(2) { right: -1px }
.frame > s:nth-of-type(n+3) { right: 100%; width: 200vw; height: 1px;
  background: repeating-linear-gradient(to left, var(--blue) 0 2px, transparent 2px 5px) }
.frame > s:nth-of-type(3) { top: -1px }
.frame > s:nth-of-type(4) { bottom: -1px }
.dim { position: absolute; left: 50%; top: calc(100% + 6px); transform: translateX(-50%); white-space: nowrap;
  background: var(--blue); color: #fff; font: 500 9.5px/1 ${MONO}; padding: 3px 5px 3px; border-radius: 3px }
@keyframes in { from { opacity: 0 } }
`

/* ================================================================ reading the page */

const SKIP = new Set(['script', 'style', 'noscript', 'template', 'link', 'meta', 'title', 'head', 'br', 'wbr', 'source', 'track', 'base', 'slot'])
const MEDIA = new Set(['img', 'picture', 'video', 'canvas', 'svg', 'iframe', 'object', 'embed'])
const CONTROL = new Set(['button', 'input', 'textarea', 'select', 'progress', 'meter', 'hr'])
const HEADING = /^h[1-6]$/

const clamp = (v        , lo        , hi        ) => Math.min(hi, Math.max(lo, v))
const words = (s                           ) => (s ?? '').replace(/\s+/g, ' ').trim()

function alpha(color        ) {
  if (!color || color === 'transparent') return 0
  const inner = color.match(/\(([^)]*)\)/)
  if (!inner) return 1
  const parts = inner[1].split(/[\s,/]+/).filter(Boolean)
  if (!color.startsWith('rgba') && !color.includes('/')) return 1
  const a = parts[parts.length - 1]
  return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a)
}

function hasBox(cs                     ) {
  if (alpha(cs.backgroundColor) > 0.03 || cs.backgroundImage !== 'none') return true
  if (cs.boxShadow !== 'none') return true
  return (['Top', 'Right', 'Bottom', 'Left']         ).some(side =>
    parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0 &&
    cs.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
    alpha(cs.getPropertyValue(`border-${side.toLowerCase()}-color`)) > 0.05)
}

const ownText = (el         ) =>
  Array.from(el.childNodes).some(node => node.nodeType === 3 && /\S/.test(node.nodeValue ?? ''))

function onlyInline(el         ) {
  for (const child of Array.from(el.children)) {
    if (SKIP.has(child.localName)) continue
    const display = viewOf(child).getComputedStyle(child).display
    if (display === 'none' || display === 'contents') continue
    if (!display.startsWith('inline')) return false
  }
  return true
}

const isHost = (el         ) => el.hasAttribute('data-build-crew-host')

/** A looping animation of its own that moves it: a marquee, an auto-scrolling strip. */
const MOVING = ['transform', 'translate', 'left', 'right', 'marginLeft', 'marginTop', 'top', 'backgroundPosition']
function movesByItself(el         ) {
  return el.getAnimations().some(a => {
    if (a.effect?.getTiming().iterations !== Infinity) return false
    const keyframes = (a.effect                  ).getKeyframes()
    return keyframes.some(k => MOVING.some(p => p in k))
  })
}
/** The window an element lives in, so a page in an iframe is measured in its own viewport. */
const viewOf = (el         ) => el.ownerDocument.defaultView

function collect(root         , scope                                )         {
  const view = viewOf(root)
  const vw = view.innerWidth
  const vh = view.innerHeight
  const units         = []

  const visit = (el         ) => {
    const tag = el.localName
    if (SKIP.has(tag) || isHost(el)) return
    const mark = el.getAttribute('data-build-crew')
    if (mark === 'ignore') return
    const cs = view.getComputedStyle(el)
    if (cs.display === 'none') return
    if (cs.display === 'contents') { Array.from(el.children).forEach(visit); return }
    if (cs.visibility !== 'visible' || Number(cs.opacity) === 0) return

    const rect = el.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) {
      if (cs.overflow === 'visible') Array.from(el.children).forEach(visit)
      return
    }
    // Off to the side at load (carousel slides and the like): left alone, so it never pops up to be
    // built long after the crew has finished.
    if (rect.right <= 0 || rect.left >= vw) return
    if (scope === 'viewport' && (rect.bottom <= 0 || rect.top >= vh)) return

    const push = (kind      ) => units.push({ el, kind, opacity: cs.opacity, rect, text: words(el.textContent) })
    const small = rect.width * rect.height < 52 * 52

    // Something that moves by itself, like a row of logos sliding on a loop, is built as one piece:
    // its children would otherwise keep sliding into view, one by one, long after the build.
    if (movesByItself(el)) return void push('box')
    if (MEDIA.has(tag)) return void push(small ? 'control' : 'media')
    if (CONTROL.has(tag) || el.getAttribute('role') === 'button') return void push('control')
    if (mark === 'unit') return void push('box')

    const box = hasBox(cs)
    const text = ownText(el)
    if (text && onlyInline(el)) {
      if (box && rect.height <= 64 && rect.width <= 440) return void push('control')
      const big = HEADING.test(tag) || parseFloat(cs.fontSize) >= 26
      const short = words(el.textContent).length <= 160
      return void push(big && short ? 'heading' : 'text')
    }
    if (box) {
      const backdrop = rect.width >= vw * 0.9 && rect.height >= vh * 0.75
      if (/url\(/.test(cs.backgroundImage)) push('media')
      else if (!backdrop) push('box')
    } else if (text) {
      push('text')
    }
    Array.from(el.children).forEach(visit)
  }

  Array.from(root.children).forEach(visit)
  return units
}

/* ================================================================ planning the build */

/** How long dragging a frame across a piece takes, at pace 1: longer for bigger pieces. */
const dragTime = (w        , h        ) => clamp(170 + Math.hypot(w, h) * 0.32, 220, 650)

function plan(units        )         {
  const groupKey = (el         ) => {
    const parent = el.parentElement
    if (!parent) return null
    return parent.childElementCount > 1 ? parent : parent.parentElement
  }
  const smallText = (u      ) =>
    (u.kind === 'text' || u.kind === 'control') && u.rect.height <= 44 && u.rect.width <= 360 && u.text.length <= 48 && u.text.length > 0

  // Runs of small sibling labels (a nav, footer links, tags) go up together.
  const batches           = []
  for (const unit of units) {
    const last = batches[batches.length - 1]
    const prev = last?.[last.length - 1]
    if (prev && smallText(prev) && smallText(unit) && last.length < 10 && groupKey(prev.el) === groupKey(unit.el) &&
      Math.abs(unit.rect.top - prev.rect.top) <= 64 && !prev.el.contains(unit.el)) last.push(unit)
    else batches.push([unit])
  }

  const tasks         = batches.map((batch, id) => {
    const els = batch.map(u => u.el)
    const kind       = batch.length > 1 ? 'group' : batch[0].kind
    const left = Math.min(...batch.map(u => u.rect.left))
    const top = Math.min(...batch.map(u => u.rect.top))
    const right = Math.max(...batch.map(u => u.rect.right))
    const bottom = Math.max(...batch.map(u => u.rect.bottom))
    return {
      id, els, kind,
      opacities: batch.map(u => u.opacity),
      top: top + viewOf(els[0]).scrollY,
      bottom: bottom + viewOf(els[0]).scrollY,
      seen: true, boot: true, inView: true,
      base: dragTime(Math.min(right - left, 1200), Math.min(bottom - top, 800)),
      dep: null, state: 'todo', anims: [], buildDur: 0,
    }
  })

  const owner = new Map               ()
  tasks.forEach(task => task.els.forEach(el => owner.set(el, task)))
  for (const task of tasks) {
    for (let p = task.els[0].parentElement; p; p = p.parentElement) {
      const found = owner.get(p)
      if (found && found !== task) { task.dep = found; break }
    }
  }
  return tasks.sort((a, b) => Math.round(a.top / 24) - Math.round(b.top / 24) || a.id - b.id)
}

/* ================================================================ the drag */

/** Slow out of the corner, quick across, gentle into the far corner, like a hand dragging. */
const dragEase = (t        ) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Keyframes over the drag's progress (0 to 1, linear) that clip an element to the part of the frame
 * dragged so far. Insets are percentages of the element: Chrome runs clip-path animations on the
 * compositor, where px values come out scaled by the device pixel ratio.
 */
function dragFrames(el         , right0        , bottom0        , w        , h        )             {
  const frames             = []
  for (let i = 0; i <= 16; i++) {
    const e = i / 16
    const r = clamp((el.right - (right0 + w * e)) / Math.max(1, el.width), 0, 1) * 100
    const b = clamp((el.bottom - (bottom0 + h * e)) / Math.max(1, el.height), 0, 1) * 100
    frames.push({ clipPath: `inset(0% ${r.toFixed(3)}% ${b.toFixed(3)}% 0%)`, offset: e })
  }
  return frames
}

/* ================================================================ typing */

/** How long typing a piece of text takes, at pace 1: about 11 ms a letter. */
const typeTime = (chars        ) => clamp(180 + chars * 11, 280, 1400)

/** The lines of a block of text, in its own box, from the browser's own line boxes. */
function linesOf(el         )         {
  const base = el.getBoundingClientRect()
  const range = el.ownerDocument.createRange()
  range.selectNodeContents(el)
  const rects = Array.from(range.getClientRects()).filter(r => r.width > 0.5 && r.height > 0.5)
  rects.sort((a, b) => a.top - b.top || a.left - b.left)
  const lines         = []
  for (const r of rects) {
    const mid = (r.top + r.bottom) / 2
    const line = lines.find(l => mid > l.top && mid < l.bottom)
    if (line) {
      line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right)
      line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom)
    } else lines.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom })
  }
  return lines
    .map(l => ({ left: l.left - base.left, top: l.top - base.top, right: l.right - base.left, bottom: l.bottom - base.top }))
    .sort((a, b) => a.top - b.top)
}

function typingOf(lines        , chars        )         {
  const widths = lines.map(l => Math.max(1, l.right - l.left))
  const sum = widths.reduce((a, b) => a + b, 0)
  let acc = 0
  const offsets = widths.map(w => { const o                   = [acc / sum, (acc + w) / sum]; acc += w; return o })
  const steps = widths.map(w => Math.max(1, Math.round((chars * w) / sum)))
  return { lines, offsets, steps, chars }
}

const poly = (points            , width        , height        ) =>
  `polygon(${points.map(([x, y]) => `${((x / width) * 100).toFixed(3)}% ${((y / height) * 100).toFixed(3)}%`).join(', ')})`

/**
 * A clip over the typing's progress (0 to 1) that uncovers the text a letter at a time, line by line,
 * with every earlier line whole. Line boxes overlap under tight leading, so lines are split halfway
 * between their centres: below one line's descenders and above the next line's ascenders.
 */
function typingFrames(tp        , width        , height        )             {
  const pad = 32
  const L = -pad
  const R = width + pad
  const centre = (l      ) => (l.top + l.bottom) / 2
  const cut = (i        ) => (centre(tp.lines[i - 1]) + centre(tp.lines[i])) / 2
  const frames             = []
  tp.lines.forEach((line, i) => {
    const top = i === 0 ? -pad : cut(i)
    const bottom = i === tp.lines.length - 1 ? height + pad : cut(i + 1)
    const shape = (x        ) => poly([[L, -pad], [R, -pad], [R, top], [x, top], [x, bottom], [L, bottom]], width, height)
    frames.push({ clipPath: shape(line.left), offset: tp.offsets[i][0], easing: `steps(${tp.steps[i]}, end)` })
    frames.push({ clipPath: shape(line.right + 2), offset: tp.offsets[i][1] })
  })
  frames.push({ clipPath: poly([[L, -pad], [R, -pad], [R, height + pad], [R, height + pad], [R, height + pad], [L, height + pad]], width, height), offset: 1 })
  return frames
}

/** Where the caret stands at progress `p`, stepped a letter at a time like the clip. */
function caretAt(tp        , p        ) {
  const last = tp.lines.length - 1
  for (let i = 0; i <= last; i++) {
    const [a, b] = tp.offsets[i]
    if (p > b && i < last) continue
    const local = b > a ? clamp((p - a) / (b - a), 0, 1) : 1
    const q = Math.floor(local * tp.steps[i]) / tp.steps[i]
    const line = tp.lines[i]
    const h = line.bottom - line.top
    return { x: line.left + (line.right - line.left) * q, top: line.top + h * 0.12, bottom: line.bottom - h * 0.08 }
  }
  return { x: 0, top: 0, bottom: 0 }
}

/* ================================================================ the engine */

/** The text cursor (I-beam) a crew member turns into over text; its centre sits at (7, 11). */
const IBEAM = (fill        ) =>
  `<svg class="ibeam" width="14" height="22" viewBox="0 0 14 22" aria-hidden="true"><path d="M3.5 2.5h7M7 2.5v17M3.5 19.5h7" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><path d="M3.5 2.5h7M7 2.5v17M3.5 19.5h7" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/></svg>`
const IBEAM_X = 7
const IBEAM_Y = 11
/** The crosshair a crew member draws frames with, when `crosshair` is on; its centre sits at (9.5, 9.5). */
const CROSS = (fill        ) =>
  `<svg class="plus" width="19" height="19" viewBox="0 0 19 19" aria-hidden="true"><path d="M9.5 2.5v14M2.5 9.5h14" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/><path d="M9.5 2.5v14M2.5 9.5h14" fill="none" stroke="${fill}" stroke-width="2.2" stroke-linecap="round"/></svg>`
const CROSS_C = 9.5
/** A rounded arrowhead with no tail; its tip sits at (2.6, 2.6). */
const CURSOR = (fill        ) =>
  `<svg class="arrow" width="21" height="21" viewBox="0 0 21 21" aria-hidden="true"><path d="M3.7 2.5 18.9 8.4c1 .4.9 1.8-.1 2.1l-6.6 1.8-1.8 6.6c-.3 1-1.7 1.1-2.1.1L2.5 3.7c-.4-.8.4-1.6 1.2-1.2Z" fill="${fill}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`
const TIP = 2.6

function crewOf(crew                          , tasks        )               {
  const list = Array.isArray(crew) && crew.length ? crew : DEFAULT_CREW
  // A crew asked for (a number or a list) is the crew you get; only the default of 8 shrinks to what
  // the first screen calls for.
  const count = Array.isArray(crew) && crew.length ? crew.length : typeof crew === 'number' ? Math.round(crew) : Math.min(8, tasks)
  return Array.from({ length: Math.max(1, count) }, (_, i) => {
    const m = list[i % list.length]
    return i < list.length ? m : { ...m, name: `${m.name} ${Math.floor(i / list.length) + 1}` }
  })
}

/** How long a cursor with nothing to build waits before it fades out where it is. */
const IDLE_FADE = 200

function startBuildCrew(options                   = {})                      {
  const idle                      = { skip() {}, dispose() {}, pause() {}, elapsed: () => 0, finished: Promise.resolve() }
  if (typeof window === 'undefined') return idle
  // The window's own globals (IntersectionObserver…) belong to it: a page in an iframe has its own.
  const view = (options.view ?? window)
  const document = view.document
  const {
    root = document.body, scope = 'scroll', crew, duration = 4000, speed = 1, text = 'type',
    names = false, keepCursors = true, stayAfterBuild = false, guides = true, crosshair = true,
    delay = 120, respectReducedMotion = true, onComplete,
  } = options
  const clock = () => view.performance.now()
  /** The crew is left on screen once the build is done, until `dispose()`. */
  const stays = keepCursors && stayAfterBuild

  if ((respectReducedMotion && view.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
    typeof document.body.animate !== 'function' || !root) {
    onComplete?.()
    return idle
  }

  // Lifting the guard (visibility: hidden over the page) starts a visibility transition on anything with
  // `transition: all`, and for that first instant the browser still reports it hidden: such a piece
  // would be left out of the build and pop in by itself a moment later. End those transitions first.
  document.getAnimations?.().forEach(animation => {
    if ((animation                 ).transitionProperty !== 'visibility') return
    try { animation.finish() } catch { /* a transition always has an end; nothing to do otherwise */ }
  })
  const units = collect(root, scope)
  if (!units.length) { onComplete?.(); return idle }
  const tasks = plan(units)
  const byScroll = scope === 'scroll'
  if (byScroll || scope === 'page') {
    // What is on screen at the start. In `scroll` that is the first screen, built on load, and everything
    // else waits until the visitor scrolls to it; in `page` the crew starts there and scrolls on.
    const w = view.innerWidth
    const h = view.innerHeight
    tasks.forEach(t => {
      t.inView = t.els.some(el => {
        const r = el.getBoundingClientRect()
        return r.bottom > 0 && r.top < h && r.right > 0 && r.left < w
      })
      if (byScroll) t.seen = t.boot = t.inView
    })
  }

  // Hold every element at opacity 0, before the browser paints again.
  const holds = new Map                    ()
  tasks.forEach(task => task.els.forEach(el => holds.set(el, el.animate({ opacity: [0, 0] }, { duration: 1, fill: 'forwards' }))))
  const release = (el         ) => { holds.get(el)?.cancel(); holds.delete(el) }

  let resolveFinished
  const finished = new Promise      (resolve => { resolveFinished = resolve })

  // The overlay lives in a shadow root, so neither the page's CSS nor ours leaks across.
  const host = document.createElement('div')
  host.setAttribute('data-build-crew-host', '')
  host.setAttribute('aria-hidden', 'true')
  // The host spans the whole page, so what is drawn on its page layer scrolls with the page natively,
  // in the same frame as the content: nothing is moved by script while scrolling, so nothing lags.
  // It clips, so nothing on it can make the page longer or wider; its fixed layer escapes the clip.
  host.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:0;overflow:hidden;overflow:clip;z-index:2147483647;pointer-events:none;overflow-anchor:none;'
  const shadow = host.attachShadow({ mode: 'open' })
  shadow.innerHTML = `<style>${CSS}</style><div class="page"></div><div class="layer"></div>`
  const pageLayer = shadow.querySelector('.page')
  const stage = shadow.querySelector('.layer')
  document.body.appendChild(host)
  let hostHeight = 0
  /** The page's full height, read with the rest of the layout at the start of every frame. */
  let pageHeight = 0
  /** The host's top-left corner on screen; page-layer positions are relative to it. */
  let origin = { left: 0, top: 0 }
  const measure = () => {
    const box = host.getBoundingClientRect()
    origin = { left: box.left, top: box.top }
    pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)
    const height = pageHeight - (box.top + view.scrollY)
    if (Math.abs(height - hostHeight) > 1) { hostHeight = height; host.style.height = `${Math.max(0, height)}px` }
  }
  measure()

  // ---------------------------------------------------------------- pace
  const first = tasks.filter(t => t.boot)
  const members = crewOf(crew, Math.max(first.length, byScroll ? 6 : 1))
  // In `page` mode the crew can only take on what is on screen, so past the default eight a bigger crew
  // adds free hands rather than a slower pace.
  const hands = scope === 'page' ? Math.min(members.length, 8) : members.length
  const estimate = first.reduce((sum, t) => sum + 260 + 80 + t.base, 0) / hands
  // Never slower than the base pace; quicker when the first screen holds more than fits in `duration`.
  const loadRate = clamp(estimate / Math.max(1000, duration), 1, 6) * Math.max(0.1, speed)
  // Parts reached by scrolling are built briskly, so the crew keeps up with the visitor.
  const scrollRate = Math.max(loadRate, 1.7 * Math.max(0.1, speed))
  let rate = loadRate

  // ---------------------------------------------------------------- the crew
  const vw = () => view.innerWidth
  const vh = () => view.innerHeight
  const agents          = members.map(member => {
    const node = document.createElement('div')
    node.className = 'cursor'
    node.innerHTML = `${CURSOR(member.color)}${IBEAM(member.color)}${crosshair ? CROSS(member.color) : ''}${names ? '<b></b>' : ''}`
    const tag = node.querySelector('b')
    if (tag) {
      tag.textContent = member.name
      tag.style.background = member.color
      tag.style.color = member.ink ?? '#fff'
    }
    stage.appendChild(node)
    const x = vw() * (0.1 + Math.random() * 0.8)
    const y = vh() * (0.12 + Math.random() * 0.62)
    node.style.transform = `translate3d(${x - TIP}px, ${y - TIP}px, 0)`
    // Cursors that stay are all there from the start, as in a design tool: one with no piece yet waits
    // where it is, so a crew of 12 shows 12 even when the first screen has fewer pieces to hand out.
    // They fade in as the crew arrives, after `delay`, as the others do when they get to work.
    if (keepCursors) {
      node.classList.add('on')
      node.animate({ opacity: [0, 1] }, { duration: 350, delay, easing: 'ease', fill: 'backwards' })
    }
    return { member, node, x, y, vx: 0, vy: 0, gx: x, gy: y, task: null, phase: 'idle', t0: 0, idleSince: 0, ox: 0, oy: 0 }
  })

  // ---------------------------------------------------------------- frames
  const closing                                      = []

  const rectOf = (task      )       => {
    if (task.els.length === 1) return task.els[0].getBoundingClientRect()
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity
    for (const el of task.els) {
      const rc = el.getBoundingClientRect()
      l = Math.min(l, rc.left); t = Math.min(t, rc.top); r = Math.max(r, rc.right); b = Math.max(b, rc.bottom)
    }
    return { left: l, top: t, width: r - l, height: b - t }
  }

  /** Where the drag starts and how far it goes: the piece's box, kept on screen with a small margin. */
  const dragOf = (r      )       => {
    const x0 = clamp(r.left, 6, vw() - 6)
    const y0 = clamp(r.top, 6, vh() - 6)
    const x1 = clamp(r.left + r.width, x0 + 6, vw() - 6)
    const y1 = clamp(r.top + r.height, y0 + 6, vh() - 6)
    return { x: x0 - r.left, y: y0 - r.top, w: x1 - x0, h: y1 - y0 }
  }

  /** The frame at `e` of the drag: anchored at the drag's start, grown to the cursor's corner. */
  const place = (task      , r      , e        ) => {
    const f = task.frame
    const d = task.drag
    if (!f || !d) return
    const dx = task.pinned ? 0 : origin.left
    const dy = task.pinned ? 0 : origin.top
    f.node.style.transform = `translate3d(${r.left + d.x - dx - 0.5}px, ${r.top + d.y - dy - 0.5}px, 0)`
    f.node.style.width = `${Math.max(1, d.w * e) + 1}px`
    f.node.style.height = `${Math.max(1, d.h * e) + 1}px`
    f.dim.textContent = `${Math.round(d.w * e)} × ${Math.round(d.h * e)}`
  }

  const openFrame = (task      , r      ) => {
    const node = document.createElement('div')
    node.className = 'frame'
    // The guides go first, so the corner handles sit on top of them.
    node.innerHTML = `${guides ? '<s></s><s></s><s></s><s></s>' : ''}<i></i><i></i><i></i><i></i><span class="dim"></span>`
    task.pinned = task.els.some(pinnedToScreen)
    ;(task.pinned ? stage : pageLayer).appendChild(node)
    // A text box is selected whole, then typed into; anything else is dragged out from a corner.
    task.drag = task.typing ? { x: 0, y: 0, w: r.width, h: r.height } : dragOf(r)
    let caret
    if (task.typing) {
      caret = document.createElement('span')
      caret.className = 'caret'
      node.appendChild(caret)
    }
    task.frame = { node, dim: node.querySelector('.dim')               , caret }
    place(task, r, task.typing ? 1 : 0)
  }

  /** Text that can be typed: a block of its own (not an inline run), with letters and line boxes. */
  const prepare = (task      ) => {
    task.typing = undefined
    if (text !== 'type' || (task.kind !== 'heading' && task.kind !== 'text') || task.els.length !== 1) return
    const el = task.els[0]
    if (view.getComputedStyle(el).display === 'inline') return
    const chars = words(el.textContent).length
    const lines = chars ? linesOf(el) : []
    if (lines.length) task.typing = typingOf(lines, chars)
  }

  /** A part that does not scroll with the page: fixed or sticky, itself or an ancestor. */
  const pinnedToScreen = (el         ) => {
    for (let e                 = el; e && e !== document.body; e = e.parentElement) {
      const position = view.getComputedStyle(e).position
      if (position === 'fixed' || position === 'sticky') return true
    }
    return false
  }

  /**
   * A cursor drawing a part rides the page layer with it; otherwise it sits on the screen layer, so
   * it stays put on the screen while the page scrolls. Its own coordinates are always the screen's.
   */
  const put = (agent       ) => {
    const task = agent.task
    const anchored = !!task && !task.pinned && (agent.phase === 'select' || agent.phase === 'build')
    const layer = anchored ? pageLayer : stage
    if (agent.node.parentNode !== layer) layer.appendChild(agent.node)
    const dx = anchored ? origin.left : 0
    const dy = anchored ? origin.top : 0
    // The point it acts on: the I-beam's middle, the crosshair's centre or the arrow's tip.
    const look = agent.node.classList
    const hx = look.contains('type') ? IBEAM_X : look.contains('cross') ? CROSS_C : TIP
    const hy = look.contains('type') ? IBEAM_Y : look.contains('cross') ? CROSS_C : TIP
    agent.node.style.transform = `translate3d(${agent.x - dx - hx}px, ${agent.y - dy - hy}px, 0)`
  }

  const closeFrame = (task      , now        ) => {
    if (!task.frame) return
    task.frame.node.classList.add('out')
    closing.push({ node: task.frame.node, at: now + 320 })
    task.frame = undefined
  }

  // ---------------------------------------------------------------- building
  let io                              = null

  const settle = (task      ) => {
    task.state = 'done'
    task.els.forEach(el => io?.unobserve(el))
  }

  /**
   * The drag begins: every element of the piece is clipped to the frame's corner by an animation that
   * stays paused; the tick sets its time from the drag's progress, so the element fills in exactly as
   * far as the cursor has dragged.
   */
  const startBuild = (task      , r      ) => {
    if (task.typing) {
      const el = task.els[0]
      task.buildDur = typeTime(task.typing.chars) / rate
      if (el.isConnected) {
        const own = el.getBoundingClientRect()
        const anim = el.animate(typingFrames(task.typing, own.width, own.height), { duration: 1000, fill: 'both' })
        anim.pause()
        anim.currentTime = 0
        task.anims.push(anim)
        release(el)
      }
      return
    }
    const d = task.drag ?? dragOf(r)
    task.drag = d
    task.buildDur = dragTime(d.w, d.h) / rate
    const right0 = r.left + d.x
    const bottom0 = r.top + d.y
    task.els.forEach(el => {
      if (!el.isConnected) return
      const anim = el.animate(dragFrames(el.getBoundingClientRect(), right0, bottom0, d.w, d.h), { duration: 1000, fill: 'both' })
      anim.pause()
      anim.currentTime = 0
      task.anims.push(anim)
      release(el)
    })
  }

  /** Drag progress `e` (0 to 1) shown on the piece. */
  const scrub = (task      , e        ) => {
    for (const anim of task.anims) anim.currentTime = e * 1000
  }

  const finishBuild = (task      , now        ) => {
    task.anims.forEach(a => a.cancel())
    task.anims = []
    task.els.forEach(release)
    settle(task)
    closeFrame(task, now)
  }

  /** Show a piece without the crew: a short fade, or at once when it is out of sight. */
  const revealNow = (task      , fade = true) => {
    task.anims.forEach(a => a.cancel())
    task.anims = []
    if (task.state !== 'done') {
      task.els.forEach((el, i) => {
        if (fade && holds.has(el)) el.animate([{ opacity: 0 }, { opacity: task.opacities[i] }], { duration: 320, easing: 'ease-out' })
        release(el)
      })
      settle(task)
    }
    if (task.frame) closeFrame(task, clock() - pausedFor)
  }

  // ---------------------------------------------------------------- scrolling
  const startScroll = view.scrollY
  // `page` mode scrolls along with the crew until the visitor scrolls in any way (wheel, scrollbar,
  // keys, touch, a script): from then on the page is theirs, and only what is on screen is built.
  let userScrolled = false
  let autoY = view.scrollY
  /** The page's own scroll in `page` mode: where it is heading, with sub-pixel steps kept, and how fast. */
  let autoAt = view.scrollY
  let autoV = 0
  /** Since when nothing has been left within reach of the scroll, in `page` mode; 0 while there is. */
  let strandedAt = 0
  const takeOver = () => { userScrolled = true }
  const onScreenOnly = () => byScroll || userScrolled
  const keys = (e               ) => {
    if (e.key === 'Escape') skip()
    else if (/^(Arrow|Page|Home|End| )/.test(e.key)) takeOver()
  }
  if (scope === 'page') {
    view.addEventListener('wheel', takeOver, { passive: true })
    view.addEventListener('touchmove', takeOver, { passive: true })
  }
  view.addEventListener('keydown', keys)

  if (byScroll || scope === 'page') {
    // Every part waits, hidden, until it is on screen, and is built then. A part scrolled past before
    // the crew got to it stays waiting, and is built when it comes back into view.
    const owner = new Map               ()
    const visible = new Set         ()
    tasks.forEach(t => t.els.forEach(el => owner.set(el, t)))
    io = new view.IntersectionObserver(entries => {
      for (const entry of entries) {
        const task = owner.get(entry.target)
        if (!task) continue
        if (entry.isIntersecting) visible.add(entry.target)
        else visible.delete(entry.target)
        task.inView = task.els.some(el => visible.has(el))
        if (task.inView) task.seen = true
      }
    }, { root: document })
    owner.forEach((_, el) => io .observe(el))
  }

  // ---------------------------------------------------------------- the loop
  const start = clock() + delay
  let last = clock()
  let pausedAt = 0
  let pausedFor = 0
  let raf = 0
  let state                            = 'run'
  let endAt = 0
  let booting = true
  // `page` mode has every screen of the page to pass over, so its failsafe allows for the page's length.
  const screens = scope === 'page'
    ? Math.max(0, (Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - view.scrollY) / view.innerHeight - 1)
    : 0
  const deadline = start + Math.max(duration, 1500) * 4 + 8000 + screens * 1000

  /**
   * The next piece to build: the first on screen, top first. When it sits in a box that is not built
   * yet, the outermost unbuilt box goes first, even if most of that box is off screen, so nothing on
   * screen is ever left waiting for a part nobody will build. Only what is on screen is handed out, in
   * every mode: a frame is drawn where the visitor can see it, and one for a piece out of view would be
   * squashed flat against the screen's edge. `below` looks past the bottom of the screen instead, for
   * the piece `page` mode scrolls to next.
   */
  const available = (below = false) => {
    for (const t of tasks) {
      if (t.state !== 'todo' || !t.seen) continue
      if (below ? t.inView || t.top - view.scrollY < vh() : !t.inView) continue
      let pick = t
      for (let d = t.dep; d; d = d.dep) if (d.state !== 'done') pick = d
      if (pick.state === 'todo') return pick
    }
    return undefined
  }

  /** Where the cursor goes: the corner the frame is dragged from, or the first letter of the text. */
  const anchor = (task      , r      ) => {
    if (task.typing) {
      const line = task.typing.lines[0]
      return { x: r.left + line.left, y: r.top + (line.top + line.bottom) / 2 }
    }
    const d = task.drag ?? dragOf(r)
    return { x: r.left + d.x, y: r.top + d.y }
  }

  /** Stop a cursor dead where it is. */
  const hold = (a       ) => {
    a.gx = a.x
    a.gy = a.y
    a.vx = a.vy = 0
  }

  const tick = (frameTime        ) => {
    raf = view.requestAnimationFrame(tick)
    if (pausedAt) { last = frameTime; return }
    const now = frameTime - pausedFor
    const dt = Math.min(0.05, (frameTime - last) / 1000)
    last = frameTime
    if (now < start) return
    if (state === 'run' && !onScreenOnly() && now > deadline) { skip(); return }

    // Once the first screen is up, parts reached by scrolling are built at the brisker pace.
    if (booting && first.every(t => t.state === 'done')) { booting = false; rate = scrollRate }

    // Hand out work: what is on screen, top first. A cursor with nothing left fades out where it is.
    // The one that has waited longest goes first (one that has not worked yet before any other), so
    // the whole crew takes part, not only the first few cursors over and over.
    if (state === 'run') {
      const waiting = agents.filter(agent => !agent.task).sort((a, b) => a.idleSince - b.idleSince)
      for (const agent of waiting) {
        const task = available()
        if (!task) break
        if (!task.els.some(el => el.isConnected)) { settle(task); continue }
        task.state = 'active'
        prepare(task)
        agent.task = task
        agent.phase = 'travel'
        agent.t0 = now
        agent.node.classList.add('on')
      }
    }

    const travelMax = 700 / Math.sqrt(rate)
    const selectTime = 80 / rate
    // A calm, critically damped follow: the cursor glides in and settles without overshooting.
    const omega = 2 * Math.PI * 2.8 * Math.sqrt(Math.min(rate, 3))

    // Read every rect first, then write.
    measure()
    const rects = new Map            ()
    for (const agent of agents) if (agent.task) rects.set(agent.task, rectOf(agent.task))

    const W = vw()
    const H = vh()
    let focus = Infinity
    for (const agent of agents) {
      const task = agent.task
      // Without work a cursor stays put on the screen: the overlay is fixed, so scrolling leaves it there.
      let tx = agent.gx
      let ty = agent.gy
      if (task) {
        const r = rects.get(task)
        focus = Math.min(focus, r.top)
        const a = anchor(task, r)
        tx = a.x; ty = a.y
        if (agent.phase === 'travel') {
          // In `page` mode a piece only just peeking in at the bottom is pressed on once the page has
          // glided far enough to drag a frame across it; the clock for the trip starts again from there.
          if (scope === 'page' && !userScrolled && H - r.top < Math.min(24, r.height) && view.scrollY + H < pageHeight - 1) agent.t0 = now
          else if (Math.hypot(a.x - agent.x, a.y - agent.y) < 4 || now - agent.t0 > travelMax) {
            agent.phase = 'select'; agent.t0 = now
            openFrame(task, r)
            agent.node.classList.add(task.typing ? 'type' : 'drag')
            // With `crosshair`, it turns into a crosshair as it presses on the corner, and draws with it.
            if (crosshair && !task.typing) agent.node.classList.add('cross')
          }
        } else if (agent.phase === 'select') {
          // A beat on the corner, pressing down, before the drag; held exactly on it.
          agent.x = agent.gx = tx = a.x
          agent.y = agent.gy = ty = a.y
          agent.vx = agent.vy = 0
          place(task, r, task.typing ? 1 : 0)
          if (now - agent.t0 >= selectTime) {
            startBuild(task, r)
            agent.phase = 'build'; agent.t0 = now
            agent.ox = agent.x - a.x; agent.oy = agent.y - a.y
          }
        } else if (agent.phase === 'build') {
          const p = clamp((now - agent.t0) / task.buildDur, 0, 1)
          const settleIn = 1 - Math.min(1, p * 5)
          let cx
          let cy
          if (task.typing) {
            // Typing: the clip and the caret step a letter at a time. The text cursor stays where it
            // clicked, at the first letter, like a hand resting on the mouse while the keys do the work.
            scrub(task, p)
            place(task, r, 1)
            const c = caretAt(task.typing, p)
            if (task.frame?.caret) {
              task.frame.caret.style.transform = `translate3d(${c.x}px, ${c.top}px, 0)`
              task.frame.caret.style.height = `${c.bottom - c.top}px`
            }
            cx = a.x
            cy = a.y
          } else {
            const e = dragEase(p)
            const d = task.drag
            scrub(task, e)
            place(task, r, e)
            // The cursor holds the frame's far corner itself, with no easing in between.
            cx = r.left + d.x + d.w * e + agent.ox * settleIn
            cy = r.top + d.y + d.h * e + agent.oy * settleIn
          }
          if (dt > 0) { agent.vx = (cx - agent.x) / dt; agent.vy = (cy - agent.y) / dt }
          agent.x = agent.gx = tx = cx
          agent.y = agent.gy = ty = cy
          if (p >= 1) {
            finishBuild(task, now)
            agent.task = null
            agent.phase = 'idle'
            agent.idleSince = now
            // The frame is done: back to the arrow at once.
            agent.node.classList.remove('drag', 'type', 'cross')
            // Let go and ease to a stop right where it is.
            agent.gx = tx = agent.x + agent.vx * 0.06
            agent.gy = ty = agent.y + agent.vy * 0.06
          } else {
            put(agent)
            continue
          }
        }
      } else if (!keepCursors && now - agent.idleSince > IDLE_FADE && agent.node.classList.contains('on')) {
        // Its part is done and nothing is waiting: it fades out right here, and stays exactly here on the
        // screen until there is more to build. With `keepCursors` it just stays, at rest.
        agent.node.classList.remove('on')
        hold(agent)
      }

      if (!agent.task && !agent.node.classList.contains('on')) continue
      tx = clamp(tx, -40, W + 40)
      ty = clamp(ty, -40, H + 40)
      // The goal itself is eased first (new targets never jump), then followed by a
      // critically damped spring, sub-stepped so it stays stable at any frame rate.
      const ease = 1 - Math.exp(-dt / 0.05)
      agent.gx += (tx - agent.gx) * ease
      agent.gy += (ty - agent.gy) * ease
      const k = omega * omega
      const c = 2 * omega
      const n = Math.ceil(dt / (1 / 240))
      const h = dt / n
      for (let s = 0; s < n; s++) {
        agent.vx += (k * (agent.gx - agent.x) - c * agent.vx) * h
        agent.vy += (k * (agent.gy - agent.y) - c * agent.vy) * h
        agent.x += agent.vx * h
        agent.y += agent.vy * h
      }
      put(agent)
    }

    while (closing.length && closing[0].at <= now) closing.shift() .node.remove()

    // Follow the work down the page. The topmost piece still to build (a cursor on it, or on screen and
    // waiting for one, or else the next one below) is kept near the top of the screen, so the rest of
    // the screen holds the work ahead: nothing is scrolled away before it is built, and the crew never
    // works out of sight.
    if (scope === 'page' && !userScrolled && Math.abs(view.scrollY - autoY) > 2) takeOver()
    if (scope === 'page' && !userScrolled && state === 'run') {
      const waiting = available()
      if (waiting) focus = Math.min(focus, waiting.top - view.scrollY)
      if (focus === Infinity) { const next = available(true); if (next) focus = next.top - view.scrollY }
      // The speed eases toward the distance left, so the page glides on instead of lurching from piece
      // to piece. `instant`, or a page with `scroll-behavior: smooth` restarts a smooth scroll every frame.
      const want = focus === Infinity ? 0 : clamp((focus - H * 0.15) * 3.2, 0, H * 3)
      autoV += (want - autoV) * Math.min(1, dt * 6)
      if (autoV * dt > 0.05) {
        autoAt = Math.max(autoAt, view.scrollY) + autoV * dt
        view.scrollTo({ top: autoAt, behavior: 'instant' })
        // At the bottom the page stops short: carry on from where it really is, so a page that grows
        // later is not jumped down to catch up.
        autoAt = Math.min(autoAt, view.scrollY + 1)
      }
      autoY = view.scrollY
      // Nothing left on or below the screen and the whole crew free: what is left is out of reach (above
      // where the build started, or clipped out of sight), and is shown as it is. First a look at where
      // it really is now, as late images and the like may have moved a part down below the screen,
      // where the scroll can still take the crew to it.
      if (focus === Infinity && agents.every(a => !a.task)) {
        if (!strandedAt) strandedAt = now
        else if (now - strandedAt > 600) {
          strandedAt = 0
          let below = false
          for (const t of tasks) {
            if (t.state !== 'todo') continue
            const r = rectOf(t)
            t.top = r.top + view.scrollY
            t.bottom = r.top + r.height + view.scrollY
            if (r.top >= H) below = true
          }
          if (!below) tasks.forEach(t => { if (t.state === 'todo') revealNow(t, false) })
        }
      } else strandedAt = 0
    }

    if (state === 'run' && tasks.every(t => t.state === 'done')) {
      state = 'ending'
      endAt = now
      // Everything is built: the crew fades out together, unless it stays.
      agents.forEach(a => {
        a.node.classList.remove('drag', 'type', 'cross')
        if (!stays) a.node.classList.remove('on')
      })
      if (scope === 'page' && !userScrolled) view.scrollTo({ top: startScroll, behavior: 'smooth' })
    }
    if (state === 'ending' && now - endAt > 600) finish()
  }

  /** Stop everything; with `keepCrew`, the cursors stay on screen where they are until `dispose()`. */
  const cleanup = (keepCrew         ) => {
    view.cancelAnimationFrame(raf)
    io?.disconnect()
    view.removeEventListener('wheel', takeOver)
    view.removeEventListener('touchmove', takeOver)
    view.removeEventListener('keydown', keys)
    if (!keepCrew) { host.remove(); return }
    // Only the screen layer is left, with the crew at rest on it: nothing that scrolls, and a host of
    // no height, so the page is laid out exactly as without it.
    agents.forEach(a => { a.task = null; put(a) })
    pageLayer.replaceChildren()
    host.style.height = '0px'
  }

  const finish = () => {
    if (state === 'gone') return
    state = 'gone'
    cleanup(stays)
    onComplete?.()
    resolveFinished()
  }

  function skip() {
    if (state !== 'run') return
    tasks.forEach(task => revealNow(task))
    const now = clock() - pausedFor
    agents.forEach(a => {
      a.task = null
      a.phase = 'idle'
      a.idleSince = now
      a.node.classList.remove('drag', 'type', 'cross')
      if (!stays) a.node.classList.remove('on')
      hold(a)
    })
    state = 'ending'
    endAt = now - 200
  }

  function pause(paused         ) {
    if (state === 'gone' || paused === Boolean(pausedAt)) return
    // The drags are scrubbed by the tick, which stands still while paused.
    if (paused) pausedAt = clock()
    else {
      pausedFor += clock() - pausedAt
      pausedAt = 0
    }
  }

  const elapsed = () => Math.max(0, (pausedAt || clock()) - pausedFor - start)

  function dispose() {
    // A finished build may have left its crew on screen (`stayAfterBuild`): that goes too.
    if (state === 'gone') { host.remove(); return }
    tasks.forEach(t => { t.anims.forEach(a => a.cancel()); t.anims = [] })
    holds.forEach(h => h.cancel())
    holds.clear()
    state = 'gone'
    cleanup(false)
    resolveFinished()
  }

  raf = view.requestAnimationFrame(tick)
  return { skip, dispose, pause, elapsed, finished }
}
export { startBuildCrew };
export { startBuildCrew as buildCrew };

// StudyHub: expose the engine for the opening build component (loaded as a module).
window.__studyhubBuildCrew = startBuildCrew;

