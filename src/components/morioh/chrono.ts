import type { Frame } from './frame'

const TAU = Math.PI * 2
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const out = (x: number) => 1 - (1 - clamp(x)) ** 3
const noise = (n: number) => {
  const m = Math.sin(n * 72.244 + 9.652) * 17329.847
  return m - Math.floor(m)
}
type Paint = string | CanvasGradient
const ink = '#110f28'
const ivory = '#fffbd9'
const ice = '#a0fdff'
const rose = '#ff487e'
const gleam = 'M0 -1 Q.035 -.055 .75 0 Q.035 .055 0 1 Q-.035 .055 -.75 0 Q-.035 -.055 0 -1Z'
const star = 'M0 -1L.23 -.32 .95 -.31 .38 .12 .59 .81 0 .43 -.59 .81 -.38 .12 -.95 -.31 -.23 -.32Z'

export function chrono(f: Frame): void {
  const { ctx: c, id, pass, top, bottom, left, right } = f
  if (id !== 'jotaro_p4' && id !== 'kira_p4') return
  const front = pass === 'front'
  const seed = f.count * 613
  const extent = Math.max(right - 500, 500 - left, bottom - 500, 500 - top)
  function at(x: number, y: number, a: number, size: number, fn: () => void) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(size, size)
    fn()
    c.restore()
  }
  function fade(alpha: number, fn: () => void) {
    if (alpha <= 0) return
    const old = c.globalAlpha
    c.globalAlpha = old * clamp(alpha)
    fn()
    c.globalAlpha = old
  }
  function shape(d: string | Path2D, fill: Paint | null, stroke?: Paint, width = 2) {
    const p = typeof d === 'string' ? new Path2D(d) : d
    if (fill) { c.fillStyle = fill; c.fill(p, 'evenodd') }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p) }
  }
  function arc(x: number, y: number, r: number, col: Paint, width = 0, a = 0, b = TAU) {
    c.beginPath()
    c.arc(x, y, r, a, b)
    if (width) { c.lineWidth = width; c.strokeStyle = col; c.stroke() }
    else { c.fillStyle = col; c.fill() }
  }
  function metal(r: number, ...colors: string[]) {
    const g = c.createLinearGradient(-r * .59, -r, r * .59, r)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    return g
  }
  function aura(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(.45, color + '65')
    g.addColorStop(1, color + '00')
    c.fillStyle = g
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  function polar(n: number, fn: (i: number) => void) {
    c.save()
    for (let i = 0; i < n; i++) { fn(i); c.rotate(TAU / n) }
    c.restore()
  }
  function wave(x: number, y: number, t: number, speed: number, color: string, skew: number) {
    if (t < 0 || t >= speed) return
    const u = t / speed
    const r = 64 + (extent * 1.58) * (1 - (1 - u) ** 1.64)
    at(x, y, -.11, 1, () => {
      c.scale(1, skew)
      fade(1 - u, () => {
        arc(0, 0, r, color + '55', 64 * (1 - u) + 2)
        arc(0, 0, r, '#fffef6', 10 * (1 - u) + 1)
        arc(0, 0, r * .93, color, 3)
        for (let i = 0; i < 9; i++) {
          const a = i * TAU / 9 + u * .8
          arc(0, 0, r + 19, color, 7, a, a + .25 + .19 * noise(i))
        }
      })
    })
  }

  // Each wheel has a toothed rim, lightening holes and a separate jewel bearing.
  function gear(x: number, y: number, r: number, rot: number, teeth: number, alloy: Paint) {
    at(x, y, rot, r / 100, () => {
      const p = new Path2D()
      for (let i = 0; i < teeth; i++) {
        for (const [k, w] of [[0, 89], [.13, 100], [.51, 100], [.64, 89]]) {
          const a = TAU * (i + k) / teeth
          p.lineTo(Math.cos(a) * w, Math.sin(a) * w)
        }
      }
      p.closePath()
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6
        p.moveTo(29 * Math.cos(a + .24), 29 * Math.sin(a + .24))
        p.arc(0, 0, 73, a + .085, a + .962)
        p.arc(0, 0, 29, a + .807, a + .24, true)
        p.closePath()
      }
      shape(p, alloy, ink, 2.6)
      arc(0, 0, 84, ivory, 1.7)
      arc(0, 0, 77, ink, 2)
      polar(6, () => arc(0, -81, 2.8, ink))
      arc(0, 0, 19, ink)
      arc(0, 0, 14, alloy)
      arc(0, 0, 9, '#22579d')
      arc(-3, -4, 3, '#fff')
    })
  }
  // A foreshortened gauntlet. The distant wrist stays near the vanishing
  // point, while the knuckles grow past the lens on the near plane.
  function gauntlet(x: number, y: number, scale: number, flip: number, tilt: number, cold: boolean) {
    const edge = cold ? '#c2faff' : '#ffdf77'
    const dir = Math.atan2(y - 500, x - 500)
    const reach = Math.min(310, Math.hypot(x - 500, y - 500) * .56) + scale * 33
    at(x, y, dir, 1, () => {
      c.scale(reach / 245, scale)
      shape('M-257 0 L-125 -39 -72 -62 43 -33 42 46 -56 60 -144 26Z', '#263f7ea1', '#61ccff', 2)
      shape('M-245 2L-93 -46 16 -37 -132 -21Z M-183 27L-43 35 5 66Z', '#e4faff')
      shape('M-177 -59L34 -52 -98 -48Z M-161 73L73 52 -24 67Z', ice)
      shape('M-84 -53 Q-111 0 -76 53 L-31 70 -20 -65Z', edge, ink, 4)
    })
    at(x, y, tilt, scale, () => {
      c.scale(flip, 1)
      const glove = metal(86, '#ffffff', '#96e4ff', '#598bdb', '#433e9b', '#2a276c')
      const bronze = cold ? metal(50, '#ffffff', '#8be4ff', '#3470bd') : metal(58, '#fff6b2', '#ffc853', '#9c4c3c')
      aura(0, 0, 141, '#52bbff')
      shape('M-99 -14L-93 -44 -64 -61 -28 -78 28 -74 81 -45 103 -9 82 50 24 79 -51 82 -103 47Z', '#302769', ice, 10)
      shape('M-99 -14L-93 -44 -64 -61 -28 -78 28 -74 81 -45 103 -9 82 50 24 79 -51 82 -103 47Z', glove, ink, 6)
      shape('M-73 5Q-80 59 -45 69L11 69 65 47 79 -17Z', '#211952', ink, 4)
      for (let j = 3; j >= 0; j--) {
        at(-65 + j * 44, [-30, -37, -32, -20][j], .08 + .04 * j, [1, 1.08, .96, .82][j], () => {
          shape('M-25 -18L-14 -35 11 -37 25 -24 26 19 15 44 -12 48 -25 33Z', glove, ink, 5)
          shape('M-21 -16L-11 -31 10 -32 20 -22 -3 -16 -19 -2Z', '#e1fbff')
          shape('M15 -15L21 22 11 39 -9 42 -18 29 5 26Z', '#231e6399')
          shape('M-21 10L-5 17 19 11M-17 25L-7 29 11 27', null, '#241946', 2.7)
          shape('M-16 -14L-5 -22 10 -20 15 -6 5 5 -13 3Z', bronze, ink, 3)
          shape('M-11 -13L-4 -18 6 -17 -7 -10Z', ivory)
        })
      }
      shape('M-103 -17Q-122 26 -86 60L-34 81 19 77Q31 70 26 47L10 29 -31 31 -57 16 -75 -16Z', glove, ink, 6)
      shape('M-93 24L-70 37 -48 62 12 65 24 55 14 72 -33 76 -79 55Z', '#262062')
      shape('M-92 -10L-74 -6 -58 23 -17 35 -46 42 -80 20Z', '#c9f6ff')
      shape('M-49 30L-58 44 -54 60M-39 34L-43 46M-13 37L6 41 15 55', null, ink, 3)
      at(-80, -48, -.22, 32, () => shape(gleam, ivory))
    })
  }

  function barrage(t: number, thaw: number, frost: boolean) {
    // Hold four punches at different distances during the stop.
    for (const [dx, dy, delay, size, tilt] of [
      [-233, -181, .08, .85, .37], [308, 117, .19, 1.12, -.42],
      [237, -229, .28, .68, -.31], [-232, 147, .34, 1.08, .33],
    ]) {
      const stage = out((Math.min(.6, t) - delay) / .47)
      if (!stage) continue
      const z = clamp((t - .6) / (.17 + delay * .69))
      const zoom = 1 + 3.2 * z ** 2
      const depth = .37 + .66 * stage
      fade(stage * (1 - out((z - .68) / .32)), () => {
        gauntlet(500 + dx * depth * zoom, 500 + dy * depth * zoom, size * stage * zoom, dx < 0 ? -1 : 1, tilt, frost)
      })
    }
    if (t <= .6) return
    // Last fist advances straight down the viewing axis, then strikes glass.
    const hit = clamp((t - .6) / .247)
    fade((1 - out((t - .875) / .247)) * thaw, () => {
      gauntlet(500 + (1 - hit) * 145, 500 - (1 - hit) * 90, .28 + hit ** 2.2 * 4.42, 1, -.28 + hit * .34, false)
    })
    fade(out((t - .814) / .052) * (1 - out((t - 1.04) / .45)), () => {
      const reach = out((t - .81) / .13)
      at(500, 500, 0, reach, () => {
        polar(13, i => {
          at(0, 0, noise(i) * .25, .6 + noise(i + 8) * .7, () => {
            const crack = 'M18 0L88 -18 153 21 191 6 267 24 380 -17 461 -5 701 -72 M153 21L186 64 291 124 M267 24L351 58 409 134'
            shape(crack, null, '#151e4ba6', 6)
            shape(crack, null, ice, 2)
            shape('M5 0L119 -12 68 1 236 39Z', '#d7fdff')
          })
        })
        aura(0, 0, 380 * (1 - out((t - .85) / .23)) + 30, '#eaffff')
      })
    })
    wave(500, 500, t - .817, .46, ice, 1)
  }

  function timeStop() {
    // Use the same local time for every layer during the freeze, including dust.
    const t = f.t <= .60 ? f.t : f.t <= 1.90 ? .60 : f.t - 1.30
    const up = out(t / .42)
    const release = Math.max(0, t - .6)
    const thaw = out(release / .42)
    const spin = (1 - up) * -1.65 + release * release * 4.8
    const frost = t >= .47 && release < .08
    const gold = frost
      ? metal(340, '#217291', ice, '#4194b8', '#f2ffff', '#76faff', '#2383af')
      : metal(340, '#935337', '#fff8ac', '#ca813a', '#fff8ad', '#ffdb75', '#d78d41')
    const silver = metal(350, '#2681ba', '#c3fff9', '#569ac7', '#f9ffff', '#5cc1de')
    const accent = frost ? ice : '#ffd76c'
    if (!front) {
      at(500, 500, 0, .69 + up * .31 + thaw * .2, () => {
        fade(.75, () => aura(0, 0, 590, '#298aff'))
        arc(0, 0, 418, '#101531d9')
        at(0, 0, spin * .55, 1, () => {
          gear(-248, 28, 137, -spin, 24, gold)
          gear(233, -32, 155, spin, 28, silver)
          gear(-146, -159, 92, spin * 1.5, 16, silver)
          gear(107, 154, 90, -spin * 1.65, 16, gold)
          arc(0, 0, 302, gold, 7)
          arc(0, 0, 315, silver, 2)
          polar(12, () => {
            shape('M-29 -310 Q0 -250 -6 -57 L6 -57 Q0 -250 29 -310 L0 -300Z', gold, ink, 2)
            arc(0, -301, 7, ink)
            arc(0, -301, 4, ice)
          })
        })
        arc(0, 0, 415, gold, 14)
        arc(0, 0, 429, silver, 3)
        arc(0, 0, 365, '#0d1735', 79)
        arc(0, 0, 325, gold, 4)
        arc(0, 0, 392, gold, 2)
        at(0, 0, spin * .2, 1, () => {
          polar(120, i => {
            c.fillStyle = i % 10 ? ice : ivory
            c.fillRect(i % 10 ? -1.3 : -3, -406, i % 10 ? 2.6 : 6, i % 5 ? 8 : 16)
          })
          c.fillStyle = frost ? '#e7ffff' : ivory
          c.font = 'bold 47px Georgia, "Times New Roman", serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
          polar(12, i => {
            c.fillText(roman[i], 0, -355)
            at(0, 0, TAU / 24, 1, () => shape('M0 -368L6 -355 0 -342 -6 -355Z', gold))
          })
        })
        polar(4, i => {
          at(0, -423, 0, 27, () => shape(star, i % 2 ? gold : ice, ink, .1))
        })
      })
    } else {
      wave(500, 500, t - .23, .49, ice, 1)
      wave(500, 500, t - .38, .45, '#79cfff', .32)
      wave(500, 500, t - .63, .64, '#ffe189', .78)
      wave(500, 500, t - .74, .38, ivory, .28)
      // The concentric dials lock together as the viewer’s time freezes.
      fade(1 - out((release - .17) / .51), () => {
        at(500, 500, -.085, .12 + 1.02 * up + thaw * .29, () => {
          aura(0, 0, 235, frost ? '#5cffff' : '#ffbe3c')
          arc(0, 0, 146, '#0d1837e8')
          gear(-55, -41, 58, spin * 2, 21, silver)
          gear(38, -24, 42, -spin * 2.8, 15, gold)
          gear(-26, 71, 44, spin * 2.8, 15, gold)
          gear(55, 50, 44, -spin * 2.8, 15, silver)
          arc(0, 0, 142, ink, 16)
          arc(0, 0, 143, gold, 9)
          arc(0, 0, 152, ivory, 2)
          arc(0, 0, 116, silver, 2)
          polar(60, i => {
            c.fillStyle = i % 5 ? ice : ivory
            c.fillRect(i % 5 ? -1 : -3, -135, i % 5 ? 2 : 6, i % 5 ? 7 : 16)
          })
          for (const [ang, scale] of [[-.99 + spin * .27, .72], [1.03 + spin, 1]]) {
            at(0, 0, ang, scale, () => {
              shape('M0 -125 L14 -76 5 -65 7 28 0 45 -7 28 -5 -65 -14 -76Z M0 -100L5 -78 0 -71 -5 -78Z', ivory, ink, 4)
              shape('M0 -65 L4 -50 1 29Z', gold)
            })
          }
          at(0, 0, .085 + (t - .6) * 6.3 + spin, 1, () => {
            shape('M0 -159 L5 -132 2 -122 2 56 -2 56 -2 -122 -5 -132Z', frost ? ice : rose, ink, 1.5)
            arc(0, 45, 9, ivory, 3)
          })
          arc(0, 0, 21, ink)
          at(0, 0, spin, 18, () => shape(star, accent))
          at(97, -110, .22, 39, () => shape(gleam, ivory))
        })
      })
    }
    if (front) barrage(t, thaw, frost)
    fade(up * (1 - out((release - .48) / .46)), () => {
      for (let i = front ? 1 : 0; i < 116; i += 2) {
        const a = noise(i + seed) * TAU + t * .24
        const d = 347 + noise(i + 71) * extent * .72 + spin * 72
        const x = 500 + d * Math.cos(a), y = 500 + d * Math.sin(a)
        at(x, y, a + spin, 3 + 20 * noise(i * 8), () => {
          if (i % 5 === 0) {
            shape('M-.35 .48L-.14 -1 .36 -.22 .26 .84Z', '#b7faffaf', '#efffff', .06)
            shape('M-.14 -1L.36 -.22 .26 .84Z', '#237cc8aa')
          } else shape(i % 7 ? gleam : star, i % 3 ? ivory : ice)
        })
      }
    })
  }

  function detonate() {
    const t = f.t + (f.quick ? 1.65 : 0)
    const u = t - 1.65
    if (u < 0) {
      const phase = (t / .55) % 1
      const beat = (1 - phase) ** 4
      const squeeze = clamp(t / 1.65)
      const accent = t < 1.1 ? '#ff8bc9' : '#ff553a'
      if (!front) {
        at(500, 500, -.2, 1.16 - .23 * squeeze + .06 * beat, () => {
          aura(0, 0, 620, '#ca1259')
          arc(0, 0, 403, '#2b102e', 73)
          arc(0, 0, 438, accent, 5)
          arc(0, 0, 359, '#ffb8c9', 3)
          at(0, 0, -t * .36, 1, () => {
            polar(48, i => {
              shape('M-21 -424L12 -424 23 -378 -10 -378Z', i % 4 ? '#d0266766' : accent)
            })
          })
          at(0, 0, t * .49, 1, () => {
            polar(6, () => {
              shape('M-15 -472L0 -451 15 -472 0 -433Z', ivory)
              arc(0, 0, 457, '#ff8fa7', 3, .07, .96)
            })
          })
        })
        return
      }
      at(500, 500, 0, (.48 + .52 * out(t / .2)) * (1.13 + beat * .07 + squeeze ** 8 * .09), () => {
        const enamel = metal(130, '#fff5cf', '#ffcadd', '#d470ad', '#fff4ef', '#ff82b9')
        const rim = metal(150, '#de7246', '#fff3bd', '#fb7f34', '#fff3c2')
        aura(0, 4, 285, '#ff297a')
        // A spring-loaded detonator. The cap moves into its collar, leaving
        // the retaining studs and warning stripes fixed against the glass.
        const press = clamp((t - 1.49) / .151) ** 1.58
        const cap = press * 37 + 10 * beat
        const chrome = metal(200, '#feabc4', '#852251', '#fffbce', '#615099')
        at(0, -140, 0, 1, () => {
          shape('M-64 -49H64L79 -12 66 20H-66L-79 -12Z', '#391633', ink, 6)
          shape('M-50 -45H50L58 -20H-58Z', chrome, ink, 4)
          shape('M-36 -92H36V-45H-36Z', chrome, ink, 4)
          for (let j = 0; j < 5; j++) {
            c.fillStyle = '#421632'
            c.fillRect(-36, -89 + j * 9, 72, 4)
          }
          at(0, cap, 0, 1, () => {
            shape('M-66 -105Q-66 -120 -53 -120H53Q66 -120 66 -105V-77H-66Z', '#b9094b', ink, 6)
            shape('M-62 -106Q-61 -117 -52 -117H52Q59 -117 62 -108V-96H-62Z', press > .74 ? '#fff6aa' : '#ff5a62')
            shape('M-55 -109H-13L-23 -102H-55Z', ivory)
            shape('M-54 -88H53', null, '#ff4c5c', 4)
          })
          shape('M-72 -46H72V-21H-72Z', '#25122e', chrome, 4)
          for (let j = 0; j < 7; j++) {
            at(-60 + j * 19, -33, 0, 1, () => shape('M-5 9L4 -9H14L5 9Z', '#ffca49'))
          }
          for (const side of [-1, 1]) {
            arc(side * 60, -6, 8, rim)
            arc(side * 60, -6, 4, ink)
          }
          fade(press, () => aura(0, -56, 117, '#ff4957'))
        })
        at(0, 0, .12 * (1 - out(t / .15)), 1, () => {
          polar(4, () => {
            shape('M-212 -134V-201H-143M-210 -179H-198', null, '#ff9bbd', 4)
            arc(-211, -202, 5, ivory)
          })
        })
        arc(0, 0, 140, '#220f29ec')
        arc(0, 0, 145, ink, 17)
        arc(0, 0, 151, rim, 4)
        arc(0, 0, 137, '#921343', 11)
        arc(0, 0, 137, accent, 11, -Math.PI / 2, TAU * (1 - squeeze) - Math.PI / 2)
        polar(36, i => {
          c.fillStyle = i % 3 ? '#ff88bd' : ivory
          c.fillRect(-1.6, -150, 3.2, i % 3 ? 7 : 15)
        })
        for (const sign of [-1, 1]) {
          c.save()
          c.scale(sign, 1)
          shape('M82 -13L138 -47 115 -9 214 -31 172 -2 137 4 167 12 104 39 124 17 79 30Z', rim, ink, 5)
          shape('M102 5L188 -20 152 -1Z', '#fff6bd')
          c.restore()
        }
        // Enamel relief, inset ear facets and crossed fangs.
        at(0, -19, -.05, .92, () => {
          const crest = 'M-97 -123Q-54 -103 -42 -78 Q0 -91 42 -78Q61 -108 97 -123L88 -37 Q115 9 77 44L56 52 49 79Q0 93 -49 79L-56 52 -77 44Q-115 9 -88 -37Z'
          shape(crest, enamel, ink, 11)
          shape(crest, null, ivory, 3)
          for (const sign of [-1, 1]) {
            c.save()
            c.scale(sign, 1)
            shape('M54 -71L86 -103 79 -45Z', '#68204e', ink, 3)
            shape('M17 -64 Q56 -60 83 -21L55 -41Z', '#fffbea')
            shape('M9 15Q25 -7 76 -25 Q72 28 37 32Q15 34 9 15Z', ink, '#8b285a', 3)
            shape('M16 15L65 -15Q56 21 25 23Z', accent)
            shape('M39 -4L46 4 40 21 35 9Z', '#fffbc5')
            shape('M78 12L70 36 48 44 42 59 36 46Z', '#9a477b')
            shape('M49 54L42 94 32 54Z', ivory, ink, 3)
            c.restore()
          }
          shape('M0 19L11 39 0 36 -11 39Z M-30 50Q0 59 30 50L27 73Q0 79 -27 73Z', ink)
          for (let j = -2; j <= 2; j++) {
            c.fillStyle = ivory
            c.fillRect(j * 11 - 4, 57 - Math.abs(j), 8, 13)
          }
          at(0, -40, 0, 15, () => shape('M0 -1L.58 0 0 1 -.58 0Z', '#bc2969', ivory, .15))
        })
        at(0, 104, 0, 1, () => {
          shape('M-69 -39H69L45 36H-45Z', ink, rim, 4)
          c.font = 'italic 1000 76px Impact,"Arial Black",sans-serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillStyle = ivory
          c.fillText(String(3 - Math.min(2, Math.floor(t / .55))), 0, 2)
        })
        at(82, -123, .16, 20 + beat * 55, () => shape(gleam, ivory))
        fade(clamp((t - 1.45) * 5) * .73, () => aura(0, 0, 225, '#fff6ac'))
      })
      return
    }

    const burst = out(u / .56)
    const tail = 1 - out((u - .74) / .86)
    function flash(r: number, points: number, col: string, stroke: string, width: number) {
      const p = new Path2D()
      for (let i = 0; i < points * 2; i++) {
        const a = i * Math.PI / points
        const d = r * (i % 2 ? .36 + noise(i) * .16 : .69 + noise(4 * i) * .45)
        p.lineTo(Math.cos(a) * d, Math.sin(a) * d)
      }
      p.closePath()
      shape(p, col, stroke, width)
    }
    if (!front) {
      fade(tail, () => {
        at(500, 500, .08 * u, .64 + .59 * burst, () => {
          aura(0, 0, 750, '#ff4225')
          flash(748, 31, '#e11c43', ink, 12)
          flash(597, 27, '#ff9133', ink, 6)
          flash(484, 22, '#ffe978', '#fffca9', 5)
        })
      })
    } else {
      wave(500, 500, u, .68, '#ff743b', .81)
      wave(500, 500, u - .09, .71, '#ffe183', .21)
      fade(1 - out((u - .07) / .43), () => {
        at(500, 500, -.04, .54 + .70 * burst, () => {
          flash(614, 20, '#ff9920', ink, 9)
          flash(552, 17, '#fff6a2', '#ffcf33', 5)
          flash(384, 15, '#fffef3', ivory, 4)
          aura(0, 0, 525, '#ffffd3')
        })
      })
    }
    // Puffs travel radially outwards, then drift up as incandescent fragments fall.
    fade(tail, () => {
      for (let i = front ? 1 : 0; i < 24; i += 2) {
        const a = i * TAU / 24 + .12 * noise(i + seed)
        const v = Math.max(0, u - .12 * noise(i))
        const d = (front ? 484 : 362) * out(v / .81) + 92 * v
        const x = 500 + d * Math.cos(a), y = 500 + d * Math.sin(a) * .74 - 85 * v * v

        const s = out(v / .53) * (.61 + .74 * noise(42 + i)) * (1 - .31 * v)
        if (s < .01) continue
        at(x, y, a + .12 * v, s, () => {
          const d = 'M-108 18Q-128 -44 -66 -52Q-45 -118 18 -87C68 -124 122 -64 99 -28Q151 10 104 49Q98 100 39 85Q-5 116 -39 79Q-90 88 -88 50Q-120 50 -108 18Z'
          shape(d, v < .42 ? '#c92734' : '#562140', ink, 8)
          shape('M-104 15Q-92 -42 -54 -28Q-28 -96 12 -53Q50 -88 78 -44L49 -47Q102 -4 61 28Q66 -6 23 7Q39 46 8 39Q0 78 -43 55Q-91 77 -104 15Z', '#ff6126')
          shape('M-107 12Q-71 -31 -42 -7Q-23 -51 19 -33Q-18 -29 -4 1Q-2 28 -36 22Q-61 55 -107 12Z', '#ffe65c')
          shape('M40 -69Q68 -86 83 -54M104 -12Q121 11 96 28M32 65Q64 77 77 50', null, '#ffb259', 6)
        })
      }
      if (front) {
        // Ejected fragments increase in apparent size as they pass the viewer.
        for (let i = 0; i < 18; i++) {
          const z = clamp((u - noise(i + 42) * .28) / (.37 + noise(i + 8) * .54))
          if (z === 0 || z === 1) continue
          const a = i * 2.399964 + .2 * noise(seed + i)
          const near = z * z
          const d = near * (extent * 1.5) + z * 76
          const x = 500 + d * Math.cos(a)
          const y = 500 + d * Math.sin(a) + 58 * z ** 3
          at(x, y, a, .23 + near * 2.65, () => {
            shape('M-102 -4L-3 -14 21 -3 -16 6Z', '#fff1a1ca')
            c.rotate(i + z * 4.8)
            c.scale(.23 + .77 * Math.abs(Math.cos(i + 4 * z)), 1)
            if (i % 3 === 0) {
              shape('M-26 2L-22 -22 6 -29 29 -7 20 21 -5 27Z', '#ec9536', ink, 4)
              shape('M-21 -21L6 -26 19 -15 -15 -8Z', ivory)
              arc(1, 0, 11, ink)
            } else {
              shape('M-26 -7L23 -27 17 5 -8 32Z', '#a9295b', ink, 4)
              shape('M-25 -6L20 -25 9 -12 -7 3Z', '#ffc9ca')
              shape('M-6 5L13 -4 -7 26Z', '#491541')
            }
          })
        }
        fade(out((u - .15) / .3) * (1 - out((u - .55) / .84)), () => {
          for (let i = 0; i < 10; i++) {
            const a = i * TAU / 10 + .25 * u
            const d = 240 * burst + 135 * u
            at(500 + Math.cos(a) * d, 500 + Math.sin(a) * d - u * 76, a, .46 + noise(i + 7) * .8, () => {
              shape('M-58 -83Q33 -175 86 -56Q153 -32 100 26Q105 108 32 99Q-44 142 -64 55Q-101 22 -59 -5Q-88 -47 -58 -83Z', '#351536da', ink, 5)
              shape('M-47 -74Q36 -156 75 -55Q14 -102 -22 -47L-52 -15Z', '#ae3f54')
              shape('M-56 23Q-24 -4 -11 36Q19 32 11 75Q-45 93 -56 23Z', '#e0543b')
            })
          }
        })
      }
      for (let i = front ? 1 : 0; i < 130; i += 2) {
        const a = TAU * noise(i + seed)
        const v = Math.max(0, u - noise(i + 93) * .21)
        const d = (157 + 1.12 * extent * noise(i + 30)) * (1 - Math.exp(-4 * v))
        const x = 500 + d * Math.cos(a)
        const y = 500 + d * Math.sin(a) + 194 * v * v
        if (v <= 0) continue
        at(x, y, a + (i % 3 ? 0 : v * 5), .35 + noise(4 * i), () => {
          if (i % 3) {
            c.scale(1.86 - clamp(v * 2) * 1.7, 1)
            shape('M-63 0L1 -3 15 0 1 3Z', i % 5 ? ivory : '#ff8228')
          } else {
            shape('M-21 -11L3 -17 18 -3 6 11 -20 5Z', '#912539', ink, 3)
            shape('M-21 -11L3 -17 18 -3 0 -7Z', '#ffad39')
          }
        })
      }
    })
  }

  c.save()
  try {
    c.lineJoin = 'round'
    c.lineCap = 'round'
    if (id === 'jotaro_p4') timeStop()
    else detonate()
  } finally {
    c.restore()
  }
}
