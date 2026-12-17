/**
 * Browser half of the DSH input-backdrop bundle.
 *
 * The supplied Beiming24 v7 WebGL piece is mounted as the backdrop of the
 * whole conversation main panel — the area that holds the header, the message
 * stream and the composer (input + output). The panel's own children stay
 * untouched and paint above the layer; the panel surface is made transparent
 * so the live scene shows through.
 *
 * The renderer is copied verbatim from the supplied `kun.js` (build step);
 * only the mount/teardown wiring below is ours.
 */
/* The registered module id MUST equal this package's name: the DSH client
   module loader keys its factory table by the id passed here and treats any
   other id as "loaded without registering <package>" (the client half then
   never mounts). build.mjs fills this from package.json's `name`. */
window.__ModuleLoader__.load({
  id: '__MODULE_ID__',
  factory(require) {
    'use strict'

    /* ── 北冥 · 暮色双相 (Beiming24 v7) — verbatim renderer ─────────── */
/*__KUN__*/
    /* ── end of supplied renderer ──────────────────────────────────── */

    const ATTR = 'data-dsh-ib-main'
    const STYLE_ID = 'dsh-input-bg-style'
    const LAYER_CLASS = 'dsh-ib-layer'
    const CANVAS_CLASS = 'dsh-ib-canvas'
    const TINT_CLASS = 'dsh-ib-tint'
    const LAND_CLASS = 'dsh-ib-landscape'
    const POSTER = '__POSTER_DATA__'

    const CSS = `
/* DSH main backdrop — the layer lives inside the conversation main panel, behind its content. */
[data-dsh-ib-main="on"] {
  position: relative;
  isolation: isolate;
  background: #060b15 !important;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
  background-color: #060b15;
  background-image: url("${POSTER}");
  background-position: 50% 50%;
  background-size: cover;
  background-repeat: no-repeat;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(180deg,
    rgba(6, 10, 22, .70) 0%,
    rgba(6, 10, 22, .62) 16%,
    rgba(6, 10, 22, .46) 34%,
    rgba(6, 10, 22, .40) 62%,
    rgba(6, 10, 22, .46) 82%,
    rgba(6, 10, 22, .60) 100%);
}
/* The sky at the top of the dusk scene is the brightest part of the artwork;
   the host's muted tool-row ink is lifted a little inside the panel so it
   still clears AA on the animated surface. */
body[data-ds-dark-theme] [data-dsh-ib-main="on"] {
  --dsw-alias-label-secondary: #e2e6ec;
  --dsw-alias-label-tertiary: #cdd2da;
  --dsw-alias-label-caption: #b0b6c1;
  /* The active view tab and caret ride the business blue; one step brighter
     keeps them readable on the rose phase of the backdrop. */
  --dsw-alias-state-business-primary: #8ab4ff;
}
[data-dsh-ib-main="on"] > .dsh-ib-layer > canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: 50% 50%;
  pointer-events: none;
}
/* Light theme: the dusk scene sits behind dark ink, so the panel gets a pale
   veil and the host's light label colours stay legible on top of it. */
body:not([data-ds-dark-theme]) [data-dsh-ib-main="on"] > .dsh-ib-layer::after {
  background: linear-gradient(180deg,
    rgba(252, 250, 248, .86) 0%,
    rgba(252, 250, 248, .82) 16%,
    rgba(252, 250, 248, .82) 70%,
    rgba(252, 250, 248, .86) 100%);
}
/* The host's light-theme muted ink is tuned for a flat near-white page; on the
   pale dusk veil the muted rows are darkened so they keep their contrast.
   The active tab's business blue is one step deeper for the same reason. */
body:not([data-ds-dark-theme]) [data-dsh-ib-main="on"] {
  --dsw-alias-label-secondary: #3f444d;
  --dsw-alias-label-tertiary: #4b505a;
  --dsw-alias-label-caption: #555a64;
  --dsw-alias-state-business-primary: #2456c4;
}
/* Ambient tint: the lower part of the main panel (and, through the sidebar
   tokens below, the left column) follows the animation's dominant colour.
   The element is a sibling after .dsh-ib-layer, so it sits above the veil
   but still inside the panel's negative z-index and below all content. */
[data-dsh-ib-main="on"] > .dsh-ib-tint {
  position: absolute;
  inset: -26px;
  z-index: -1;
  pointer-events: none;
  background-color: transparent;
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 24%, rgba(0, 0, 0, .5) 35%, rgba(0, 0, 0, .95) 51%, #000 65%);
  mask-image: linear-gradient(to bottom, transparent 24%, rgba(0, 0, 0, .5) 35%, rgba(0, 0, 0, .95) 51%, #000 65%);
  /* Frosted glass: the tint layer's background is a small blurred snapshot of
     the running scene (set from JS), painted with an ambient tint gradient and
     softened; the mask above fades it in from the 24% line down. */
  filter: blur(10px) saturate(1.12);
}
/* Landscape ornament for the hero's empty lower band: ocean waves while the
   flock is a whale (kun), mountain ridges while it is a bird (peng), cross-
   faded by the animation's own phase. Drawn on a 2D canvas that sits above
   the frosted tint and below content; only the hero phase (the layout with
   that empty space) shows it. */
[data-dsh-ib-main="on"] > .dsh-ib-landscape {
  display: block;
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 34%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 30%);
  mask-image: linear-gradient(to bottom, transparent 0%, #000 30%);
}
/* Conversation view: the ornament also lives inside the sticky composer seat,
   above its solid backdrop and below the composer itself, so the waves /
   mountains show around and under the input card in history conversations.
   The first 36px stay transparent to match the seat's own transcript fade.
   The seat is its own stacking context (sticky + z-index: 9, plus
   will-change: transform), so a negative z-index paints the canvas above the
   seat's background but below ALL in-flow composer content — including
   takeovers such as the approval card whose roots are not positioned. With
   z-index: 0 this positioned canvas painted over that static content and hid
   the approval prompt and its action buttons. */
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] > .dsh-ib-seatland {
  display: block;
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0px, #000 36px);
  mask-image: linear-gradient(to bottom, transparent 0px, #000 36px);
}
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] > :not(.dsh-ib-seatland) {
  position: relative;
  z-index: 1;
}
/* Frosted-glass pane over the sidebar column: injected as its first child
   while the backdrop is active. It shows a heavily blurred, tiny snapshot of
   the running animation under a soft scrim, below the sidebar's own content. */
[data-dsh-ib-sidebar="on"] {
  position: relative;
}
[data-dsh-ib-sidebar="on"] > .dsh-ib-sbglass {
  position: absolute;
  inset: -28px;
  z-index: 0;
  pointer-events: none;
  background-position: top center;
  background-size: 100% 200%;
  background-repeat: no-repeat;
  filter: blur(24px) saturate(1.25) brightness(.94);
  opacity: .96;
}
[data-dsh-ib-sidebar="on"] > :not(.dsh-ib-sbglass) {
  position: relative;
  z-index: 1;
}
/* The docked composer seat paints an opaque gradient (transparent -> bg-base
   over 36px) so the transcript fades out underneath the input card. Swap its
   solid colour for the ambient colour the tint layer has at the bottom of the
   panel (computed in JS as --dsh-ib-seat-rgb), so the strip below and beside
   the card follows the animation's main colour too. Only the active
   (conversation) phase has that gradient; the hero seat stays transparent. */
[data-dsh-ib-main="on"][data-phase="active"] [data-composer-seat] {
  background: linear-gradient(180deg,
    rgba(var(--dsh-ib-seat-rgb, 6, 10, 22), 0) 0px,
    rgb(var(--dsh-ib-seat-rgb, 6, 10, 22)) 36px) !important;
}
`

    function findMainPanel() {
      // The conversation body marks itself `data-conversation-content`; its
      // closest `[data-phase]` ancestor is the ConversationMainPanel root
      // (header + transcript + composer). Embedded occurrences are skipped.
      const anchors = document.querySelectorAll('[data-conversation-content]:not([data-conversation-variant="embedded"])')
      for (let i = 0; i < anchors.length; i += 1) {
        const anchor = anchors[i]
        if (!(anchor instanceof HTMLElement)) continue
        const root = anchor.closest('[data-phase]')
        if (root instanceof HTMLElement && root.querySelector('[data-composer-card]') !== null) return root
      }
      return null
    }

    // One shared 24-second clock for the whole app. Every mount reads the same
    // phase instead of replaying from frame 0, so switching or creating a
    // session (both re-create the panel element) continues the animation where
    // the previous panel left it. The clock lives on globalThis so a plugin
    // re-apply (HMR / disable -> enable) keeps the same phase too.
    const CLOCK_KEY = '__dshInputBgClockStart'
    const DURATION_SECONDS = 24
    function clockSeconds() {
      const g = globalThis
      if (typeof g[CLOCK_KEY] !== 'number') g[CLOCK_KEY] = performance.now()
      return ((performance.now() - g[CLOCK_KEY]) / 1000) % DURATION_SECONDS
    }

    // Colour helpers for the ambient tint (h in 0..1, s/l in 0..1).
    function rgbToHsl(r, g, b) {
      const max = Math.max(r, g, b), min = Math.min(r, g, b)
      const l = (max + min) / 2
      const d = max - min
      if (d < 1e-6) return [0, 0, l]
      const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
      let h
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0))
      else if (max === g) h = ((b - r) / d + 2)
      else h = ((r - g) / d + 4)
      return [h / 6, s, l]
    }
    function hslToRgb(h, s, l) {
      const hue = ((h % 1) + 1) % 1
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      const channel = (t) => {
        let x = t
        if (x < 0) x += 1
        if (x > 1) x -= 1
        if (x < 1 / 6) return p + (q - p) * 6 * x
        if (x < 1 / 2) return q
        if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6
        return p
      }
      return [Math.round(channel(hue + 1 / 3) * 255), Math.round(channel(hue) * 255), Math.round(channel(hue - 1 / 3) * 255)]
    }

    function smooth01(a, b, x) {
      const u = Math.min(1, Math.max(0, (x - a) / (b - a)))
      return u * u * (3 - 2 * u)
    }
    // 0 = kun/whale phase (waves), 1 = peng/bird phase (mountains). Mirrors the
    // artwork's own rhythm: morph 5.5-11.8s, peng 11.8-17.3s, back 17.3-23.6s.
    function pengTargetAt() {
      const t = clockSeconds()
      return smooth01(6.2, 11.2, t) * (1 - smooth01(17.8, 22.8, t))
    }

    // Sidebar tokens the ambient tint overrides on <body> (dark + light palettes
    // both read these; only the macOS vibrancy sidebar column consumes them).
    const AMBIENT_BODY_VARS = [
      '--dsw-specific-sidebar-tint',
      '--dsw-specific-sidebar-wash-top',
      '--dsw-specific-sidebar-wash-top-clear',
      '--dsw-specific-sidebar-wash-bottom',
      '--dsw-specific-sidebar-wash-bottom-clear',
      '--dsw-alias-label-secondary',
      '--dsw-alias-label-tertiary',
      '--dsw-alias-label-caption',
    ]

    function apply(ctx) {
      if (typeof document === 'undefined') return

      let styleEl = null
      let syncRaf = 0
      let paintRaf = 0
      let lastPaint = -Infinity
      let disposed = false
      let sampleCanvas = null
      let shotCanvas = null
      let lastSampleAt = -Infinity
      let sbGlassEl = null
      let sbGlassCol = null
      let seatLandEl = null
      let seatLandCtx = null
      /** @type {Map<HTMLElement, {layer: HTMLDivElement, canvas: HTMLCanvasElement, bg: ReturnType<typeof mountKun> | null, ro: ResizeObserver | null, tint: HTMLDivElement}>} */
      const records = new Map()
      const reduceQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null

      function ensureStyle() {
        if (styleEl !== null && styleEl.isConnected) return
        styleEl = document.getElementById(STYLE_ID) || document.createElement('style')
        styleEl.id = STYLE_ID
        styleEl.textContent = CSS
        if (!styleEl.isConnected) document.head.appendChild(styleEl)
      }

      function renderAt(rec, seconds) {
        if (rec.bg === null) return
        try { rec.bg.render(seconds) } catch (error) { console.warn('[dsh-input-bg] render failed', error) }
      }

      function paint() {
        if (disposed || document.hidden) return
        if (reduceQuery !== null && reduceQuery.matches) return
        const seconds = clockSeconds()
        for (const rec of records.values()) renderAt(rec, seconds)
      }

      function findSidebarColumn() {
        const scrollport = document.querySelector('[data-sidebar-scrollport]')
        if (scrollport === null) return null
        let el = scrollport
        let best = null
        while (el !== null && el !== document.body) {
          const rect = el.getBoundingClientRect()
          if (rect.width >= 160 && rect.width <= 520 && rect.height >= 400) best = el
          el = el.parentElement
        }
        return best
      }

      function removeSidebarGlass() {
        if (sbGlassEl !== null) { sbGlassEl.remove(); sbGlassEl = null }
        if (sbGlassCol !== null) { sbGlassCol.removeAttribute('data-dsh-ib-sidebar'); sbGlassCol = null }
      }

      function syncSidebarGlass() {
        const col = records.size > 0 ? findSidebarColumn() : null
        if (sbGlassCol !== null && (col === null || col !== sbGlassCol)) removeSidebarGlass()
        if (col === null) return
        if (sbGlassEl === null || sbGlassEl.parentNode !== col) {
          const glass = document.createElement('div')
          glass.className = 'dsh-ib-sbglass'
          glass.setAttribute('aria-hidden', 'true')
          col.insertBefore(glass, col.firstChild)
          col.setAttribute('data-dsh-ib-sidebar', 'on')
          sbGlassEl = glass
          sbGlassCol = col
        }
      }

      function syncSeatLand(main) {
        let seat = null
        if (main !== null && main.getAttribute('data-phase') === 'active') {
          seat = main.querySelector('[data-composer-seat]')
        }
        if (seatLandEl !== null && (seat === null || seatLandEl.parentNode !== seat)) {
          seatLandEl.remove()
          seatLandEl = null
          seatLandCtx = null
        }
        if (seat === null) return
        if (seatLandEl === null) {
          const cv = document.createElement('canvas')
          cv.className = 'dsh-ib-seatland'
          cv.setAttribute('aria-hidden', 'true')
          seat.insertBefore(cv, seat.firstChild)
          seatLandEl = cv
          seatLandCtx = cv.getContext('2d')
        }
      }

      function clearAmbient() {
        lastSampleAt = -Infinity
        if (seatLandEl !== null) { seatLandEl.remove(); seatLandEl = null; seatLandCtx = null }
        amb = null
        pengShown = 0
        lastTokenAt = -Infinity
        lastSeatRgb = ''
        lastDeepRgb = ''
        lastMidRgb = ''
        removeSidebarGlass()
        if (typeof document === 'undefined' || document.body === null) return
        const st = document.body.style
        for (const name of AMBIENT_BODY_VARS) st.removeProperty(name)
      }

      // The ambient colour follows the sampled hue/saturation with a short
      // exponential ease (1s, evaluated every frame) so the hand-off between
      // the blue and rose phases glides instead of stepping at sample cadence.
      const AMBIENT_TAU = 1.5
      let amb = null
      let pengShown = 0
      let lastTokenAt = -Infinity
      let lastSeatRgb = ''
      let lastDeepRgb = ''
      let lastMidRgb = ''

      function applyAmbientFrame(now, force) {
        if (amb === null) return
        const h = amb.h
        const s = amb.s
        const bottom = amb.bottom
        const dark = document.body.hasAttribute('data-ds-dark-theme')
        const sat = Math.min(0.72, Math.max(0.3, s * 1.35 + 0.05))
        const mid = hslToRgb(h, sat, dark ? 0.42 : 0.6)
        const deep = hslToRgb(h, sat, dark ? 0.22 : 0.35)
        const aTop = dark ? 0.48 : 0.20
        const aBottom = dark ? 0.60 : 0.30

        // Per-frame surfaces: the main tint gradient and the sidebar glass.
        if (amb.shot !== null) {
          for (const rec of records.values()) {
            if (rec.tint !== null) {
              rec.tint.style.backgroundImage =
                `linear-gradient(180deg, rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, ${aTop}), rgba(${mid[0]}, ${mid[1]}, ${mid[2]}, ${aBottom})), url("${amb.shot}")`
            }
          }
        }
        if (sbGlassEl !== null && amb.shotSmall !== null) {
          const sbTop = hslToRgb(h, sat, dark ? 0.30 : 0.68)
          const sbBottom = hslToRgb(h, sat, dark ? 0.18 : 0.55)
          const a1 = dark ? 0.82 : 0.72
          const a2 = dark ? 0.88 : 0.80
          sbGlassEl.style.backgroundImage =
            `linear-gradient(180deg, rgba(${sbTop[0]}, ${sbTop[1]}, ${sbTop[2]}, ${a1}), rgba(${sbBottom[0]}, ${sbBottom[1]}, ${sbBottom[2]}, ${a2})), url("${amb.shotSmall}")`
        }

        // Body-level tokens and the composer-seat colour only need ~10Hz.
        if (!force && now - lastTokenAt < 110) return
        lastTokenAt = now

        const midRgb = `rgb(${mid[0]}, ${mid[1]}, ${mid[2]})`
        const deepRgb = `rgb(${deep[0]}, ${deep[1]}, ${deep[2]})`
        // tint = mid * alpha over the blurred snapshot (art bottom colour); the
        // composer seat uses the same result so the strip below the input card
        // continues the gradient.
        const alpha = (aTop + aBottom) / 2
        const seat = [0, 1, 2].map((i) => Math.round(mid[i] * alpha + bottom[i] * (1 - alpha)))
        const seatRgb = `${seat[0]}, ${seat[1]}, ${seat[2]}`
        if (seatRgb !== lastSeatRgb) {
          lastSeatRgb = seatRgb
          for (const el of records.keys()) el.style.setProperty('--dsh-ib-seat-rgb', seatRgb)
        }
        const st = document.body.style
        if (midRgb !== lastMidRgb || deepRgb !== lastDeepRgb) {
          lastMidRgb = midRgb
          lastDeepRgb = deepRgb
          // Dark: a deep tint under the vibrancy. Light: a pale pastel (mid,
          // low alpha) so the column stays a light surface for dark ink.
          st.setProperty('--dsw-specific-sidebar-tint', `color-mix(in srgb, ${dark ? deepRgb : midRgb} ${dark ? 80 : 30}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-top', `color-mix(in srgb, ${midRgb} ${dark ? 22 : 12}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-top-clear', `color-mix(in srgb, ${midRgb} 0%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-bottom', `color-mix(in srgb, ${midRgb} ${dark ? 15 : 10}%, transparent)`)
          st.setProperty('--dsw-specific-sidebar-wash-bottom-clear', `color-mix(in srgb, ${midRgb} 0%, transparent)`)
        }
        if (force) {
          // The tinted column is a little brighter than the bare sidebar, so
          // its muted ink is lifted one step for the lifetime of the tint.
          if (dark) {
            st.setProperty('--dsw-alias-label-secondary', '#e4e7ec')
            st.setProperty('--dsw-alias-label-tertiary', '#d4d9e2')
            st.setProperty('--dsw-alias-label-caption', '#b8bec9')
          } else {
            st.setProperty('--dsw-alias-label-secondary', '#3f444d')
            st.setProperty('--dsw-alias-label-tertiary', '#4b505a')
            st.setProperty('--dsw-alias-label-caption', '#555a64')
          }
        }
      }

      // Exponential ease of the displayed ambient state toward the latest
      // sampled target (shortest arc on the hue circle).
      function stepAmbient(now) {
        if (amb === null) return
        let dt = (now - amb.lastStep) / 1000
        if (!(dt > 0)) dt = 0.033
        if (dt > 0.25) dt = 0.25
        amb.lastStep = now
        const k = 1 - Math.exp(-dt / AMBIENT_TAU)
        let dh = amb.targetH - amb.h
        if (dh > 0.5) dh -= 1
        if (dh < -0.5) dh += 1
        amb.h = (amb.h + dh * k + 1) % 1
        amb.s += (amb.targetS - amb.s) * k
        for (let i = 0; i < 3; i += 1) amb.bottom[i] += (amb.targetBottom[i] - amb.bottom[i]) * k
        pengShown += (pengTargetAt() - pengShown) * k
        applyAmbientFrame(now, false)
      }

      // ── Hero landscape ornament (waves <-> mountains) ───────────────────
      function landColor(h, sat, l, a) {
        const c = hslToRgb(h, Math.min(0.8, sat * 0.9), l)
        return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`
      }

      // Paint the waves/mountains onto one canvas (used for the hero's lower
      // band and for the composer seat in conversations).
      function drawLandInto(ctx, cv, now) {
        if (amb === null || ctx === null || cv === null) return
        const w = cv.clientWidth
        const h = cv.clientHeight
        if (w < 40 || h < 24) return
        const dpr = Math.min(2, window.devicePixelRatio || 1)
        const pw = Math.round(w * dpr)
        const ph = Math.round(h * dpr)
        if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        const sat = Math.min(0.72, Math.max(0.3, amb.s * 1.35 + 0.05))
        const hh = amb.h
        const peng = Math.max(0, Math.min(1, pengShown))
        const whale = 1 - peng
        const sec = now / 1000

        // Waves — layered rolling swells that drift sideways like the artwork's
        // water; drawn while the flock is a whale (fade out during the morph).
        if (whale > 0.01) {
          ctx.save()
          ctx.globalAlpha = whale
          for (let L = 0; L < 3; L += 1) {
            const base = h * (0.42 + L * 0.16)
            const amp = h * (0.05 + L * 0.028)
            const k1 = 0.009 + L * 0.003
            const k2 = 0.021 - L * 0.003
            const sp = sec * (0.8 + L * 0.45)
            ctx.beginPath()
            ctx.moveTo(0, h)
            for (let x = 0; x <= w + 6; x += 6) {
              const y = base + Math.sin(x * k1 + sp * 1.6 + L * 1.3) * amp + Math.sin(x * k2 - sp * 2.3 + L * 2.1) * amp * 0.42
              ctx.lineTo(x, y)
            }
            ctx.lineTo(w, h)
            ctx.closePath()
            ctx.fillStyle = landColor(hh, sat, 0.20 - L * 0.045, 0.9)
            ctx.fill()
            if (L === 0) {
              ctx.lineWidth = 1.1
              ctx.strokeStyle = landColor(hh, sat, 0.46, 0.42)
              ctx.stroke()
            }
          }
          ctx.restore()
        }

        // Mountains — the previous three parallax ranges (kept as-is: the
        // user asked to restore this version). Rounded-to-sharp ridges built
        // from (1-d)^1.25 peaks + a little jitter; they rise as the flock
        // becomes the peng and fade in with the same smoothed weight.
        if (peng > 0.01) {
          ctx.save()
          ctx.globalAlpha = peng
          const layers = [
            { l: 0.21, a: 0.92, peaks: [[0.12, 0.62, 0.16], [0.32, 0.88, 0.2], [0.55, 0.52, 0.17], [0.8, 0.74, 0.22]] },
            { l: 0.14, a: 0.94, peaks: [[0.2, 0.66, 0.18], [0.43, 0.98, 0.21], [0.66, 0.56, 0.16], [0.9, 0.44, 0.18]] },
            { l: 0.085, a: 0.96, peaks: [[0.08, 0.32, 0.2], [0.32, 0.44, 0.22], [0.56, 0.34, 0.2], [0.82, 0.4, 0.22]] },
          ]
          const drift = Math.sin(sec * 0.12) * w * 0.006
          const short = h < 260
          const rise = short ? 0.92 : 0.78 + 0.2 * peng
          for (let L = 0; L < layers.length; L += 1) {
            const cfg = layers[L]
            const shape = (px) => {
              let v = 0
              for (let i = 0; i < cfg.peaks.length; i += 1) {
                const pk = cfg.peaks[i]
                const cx = pk[0] * w + drift * (0.4 + L * 0.3)
                const d = Math.abs(px - cx) / (pk[2] * w)
                if (d < 1) {
                  const val = Math.pow(1 - d, 1.25) * pk[1]
                  if (val > v) v = val
                }
              }
              if (v > 0.01) v += 0.014 * Math.sin(px * 0.06 + L * 1.7) + 0.008 * Math.sin(px * 0.15 - L)
              return Math.max(0, v)
            }
            ctx.beginPath()
            ctx.moveTo(0, h)
            for (let x = 0; x <= w + 5; x += 5) {
              ctx.lineTo(x, h - shape(x) * h * rise)
            }
            ctx.lineTo(w, h)
            ctx.closePath()
            ctx.fillStyle = landColor(hh, sat, cfg.l, cfg.a)
            ctx.fill()
            if (L === 0) {
              ctx.lineWidth = 1.1
              ctx.strokeStyle = landColor(hh, sat, 0.46, 0.34)
              ctx.stroke()
            }
          }
          ctx.restore()
        }
      }

      function drawLandscape(now) {
        if (amb === null) return
        let land = null
        for (const rec of records.values()) { if (rec.land != null) { land = rec.land; break } }
        if (land !== null && land.canvas !== null) drawLandInto(land.ctx, land.canvas, now)
        if (seatLandEl !== null && seatLandCtx !== null) drawLandInto(seatLandCtx, seatLandEl, now)
      }

      // Snapshot the freshly rendered canvas into a tiny 2D bitmap and reduce it
      // to the dominant hue of the scene: pixels are weighted by chroma and
      // brightness and their hues are averaged on the colour circle, so the
      // dark sea / near-black bird particles fall away and the sky's current
      // main colour (indigo -> rose) wins, moving continuously while the two
      // palettes overlap during the morph.
      function sampleAmbient(canvas) {
        let source = canvas
        if (source === undefined) {
          source = null
          for (const rec of records.values()) { if (rec.bg !== null) { source = rec.canvas; break } }
        }
        if (source === null || source === undefined || source.width === 0 || source.height === 0) return
        try {
          if (sampleCanvas === null) {
            sampleCanvas = document.createElement('canvas')
            sampleCanvas.width = 24
            sampleCanvas.height = 19
          }
          const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true })
          if (sctx === null) return
          sctx.drawImage(source, 0, 0, 24, 19)
          const px = sctx.getImageData(0, 0, 24, 19).data
          let hx = 0, hy = 0, ssum = 0, sw = 0
          let br = 0, bgc = 0, bb = 0, bn = 0
          for (let y = 0; y < 19; y += 1) {
            for (let x = 0; x < 24; x += 1) {
              const i = (y * 24 + x) * 4
              const r = px[i], g = px[i + 1], b = px[i + 2]
              if (y >= 14) { br += r; bgc += g; bb += b; bn += 1 }
              const mx = Math.max(r, g, b), mn = Math.min(r, g, b)
              const w = ((mx - mn) / 255 * 0.85 + 0.15) * (mx / 255) + 1e-4
              const [ph, ps] = rgbToHsl(r / 255, g / 255, b / 255)
              if (ps > 0.03) {
                const ang = ph * Math.PI * 2
                hx += Math.cos(ang) * w
                hy += Math.sin(ang) * w
                ssum += ps * w
              }
              sw += w
            }
          }
          if (sw <= 0) return
          const targetH = ((Math.atan2(hy, hx) / (Math.PI * 2)) + 1) % 1
          const targetS = ssum / sw
          const bottom = bn > 0 ? [br / bn, bgc / bn, bb / bn] : null
          let shotUrl = null
          try {
            if (shotCanvas === null) {
              shotCanvas = document.createElement('canvas')
              shotCanvas.width = 96
              shotCanvas.height = 77
            }
            const shotCtx = shotCanvas.getContext('2d')
            if (shotCtx !== null) {
              shotCtx.drawImage(source, 0, 0, 96, 77)
              shotUrl = shotCanvas.toDataURL('image/jpeg', 0.72)
            }
          } catch { shotUrl = null }
          let shotSmall = null
          try { shotSmall = sampleCanvas.toDataURL('image/png') } catch { shotSmall = null }
          if (amb === null) {
            const b0 = bottom ? bottom.slice() : [20, 20, 34]
            amb = {
              h: targetH, s: targetS, bottom: b0,
              targetH, targetS, targetBottom: b0.slice(),
              shot: shotUrl, shotSmall, lastStep: performance.now(),
            }
            pengShown = pengTargetAt()
            applyAmbientFrame(performance.now(), true)
          } else {
            amb.targetH = targetH
            amb.targetS = targetS
            if (bottom) amb.targetBottom = bottom
            amb.shot = shotUrl
            amb.shotSmall = shotSmall
          }
        } catch { /* the 2D snapshot is best-effort */ }
      }

      function frame(now) {
        if (disposed) { paintRaf = 0; return }
        paintRaf = requestAnimationFrame(frame)
        if (now - lastPaint < 1000 / 30 - 0.6) return
        lastPaint = now
        paint()
        if (now - lastSampleAt >= 250) {
          lastSampleAt = now
          sampleAmbient()
        }
        stepAmbient(now)
        drawLandscape(now)
      }

      function ensureLoop() {
        if (disposed || paintRaf !== 0) return
        if (reduceQuery !== null && reduceQuery.matches) return
        lastPaint = -Infinity
        paintRaf = requestAnimationFrame(frame)
      }

      function stopLoop() {
        if (paintRaf === 0) return
        cancelAnimationFrame(paintRaf)
        paintRaf = 0
      }

      function release(el, rec) {
        try { rec.ro?.disconnect() } catch { /* already gone */ }
        try { rec.bg?.destroy?.() } catch (error) { console.warn('[dsh-input-bg] renderer teardown failed', error) }
        try {
          const gl = rec.canvas.getContext('webgl2')
          gl?.getExtension('WEBGL_lose_context')?.loseContext()
        } catch { /* the context was never created */ }
        rec.layer.remove()
        rec.tint?.remove()
        rec.land?.canvas?.remove()
        el.style.removeProperty('--dsh-ib-seat-rgb')
        if (el.getAttribute(ATTR) !== null) el.removeAttribute(ATTR)
      }

      function attach(el) {
        const layer = document.createElement('div')
        layer.className = LAYER_CLASS
        layer.setAttribute('aria-hidden', 'true')
        const canvas = document.createElement('canvas')
        canvas.className = CANVAS_CLASS
        canvas.width = 2000
        canvas.height = 1600
        layer.appendChild(canvas)
        el.insertBefore(layer, el.firstChild)
        const tint = document.createElement('div')
        tint.className = TINT_CLASS
        tint.setAttribute('aria-hidden', 'true')
        el.insertBefore(tint, layer.nextSibling)
        const landCanvas = document.createElement('canvas')
        landCanvas.className = LAND_CLASS
        landCanvas.setAttribute('aria-hidden', 'true')
        el.insertBefore(landCanvas, tint.nextSibling)

        let bg = null
        try {
          // Manual mode: the shared loop below owns the clock, so every mount
          // renders the same moment of the 24s loop.
          bg = mountKun(canvas, { shade: 1, manual: true })
        } catch (error) {
          canvas.style.display = 'none'
          console.warn('[dsh-input-bg] WebGL 2 is unavailable; showing the still poster.', error)
        }

        const rec = { layer, canvas, bg, ro: null, tint, land: { canvas: landCanvas, ctx: landCanvas.getContext('2d') } }
        if (bg !== null) {
          const fit = () => {
            const dpr = window.devicePixelRatio || 1
            const scale = Math.min(1, Math.max(canvas.clientWidth / 2000, canvas.clientHeight / 1600) * dpr)
            const unit = Math.max(80, Math.round(400 * scale))
            if (canvas.width !== unit * 5 || canvas.height !== unit * 4) {
              canvas.width = unit * 5
              canvas.height = unit * 4
            }
            renderAt(rec, clockSeconds())
          }
          if (typeof ResizeObserver === 'function') {
            rec.ro = new ResizeObserver(fit)
            rec.ro.observe(canvas)
          }
          fit()
        }
        return rec
      }

      function sync() {
        syncRaf = 0
        if (disposed || !document.body) return

        const main = findMainPanel()

        // Drop records whose panel left the document, was replaced, or is no
        // longer the active conversation main panel (other panels, other page).
        for (const [el, rec] of records) {
          if (!el.isConnected || el !== main || rec.layer.parentNode !== el) {
            release(el, rec)
            records.delete(el)
          }
        }
        if (records.size === 0) clearAmbient()

        if (main === null) {
          stopLoop()
          return
        }

        let rec = records.get(main)
        if (rec === undefined) {
          rec = attach(main)
          records.set(main, rec)
        }
        if (main.getAttribute(ATTR) !== 'on') main.setAttribute(ATTR, 'on')
        syncSidebarGlass()
        syncSeatLand(main)
        if (rec.bg !== null && lastSampleAt === -Infinity) {
          lastSampleAt = performance.now()
          sampleAmbient(rec.canvas)
        }
        ensureLoop()
      }

      function schedule() {
        if (disposed || syncRaf !== 0) return
        syncRaf = requestAnimationFrame(sync)
      }

      ctx.effect(() => {
        ensureStyle()

        const mo = new MutationObserver(schedule)
        const onReduceChange = () => {
          if (disposed) return
          if (reduceQuery !== null && reduceQuery.matches) {
            stopLoop()
            paint()
          } else {
            ensureLoop()
          }
        }
        const start = () => {
          if (disposed) return
          sync()
          mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-phase'] })
        }
        if (document.body) start()
        else document.addEventListener('DOMContentLoaded', start, { once: true })
        reduceQuery?.addEventListener?.('change', onReduceChange)

        return () => {
          disposed = true
          document.removeEventListener('DOMContentLoaded', start)
          mo.disconnect()
          reduceQuery?.removeEventListener?.('change', onReduceChange)
          if (syncRaf !== 0) cancelAnimationFrame(syncRaf)
          syncRaf = 0
          stopLoop()
          for (const [el, rec] of records) release(el, rec)
          records.clear()
          clearAmbient()
          if (styleEl !== null) styleEl.remove()
          styleEl = null
        }
      }, 'dsh-input-bg: main panel backdrop')
    }

    return { inject: [], apply }
  },
})
