// "10 años" Instagram animation (1080×1350) — storyboard in docs/animation10/step_1..7.svg.
// One paused, deterministic GSAP timeline: safe to seek to any time (needed for frame-by-frame MP4 export).
import gsap from 'gsap'

export const ANIM10_W = 1080
export const ANIM10_H = 1350

/** Durations / holds in seconds — tweak here. */
export const TIMING = {
  introFade: 0.8, // step_1: "desde" + "2017" fade in
  introHold: 3, // pause after step_1
  step2: 1.0, // colla/pilar/stars fade + logo shrink to step_2 size
  step2Fade: 0.6,
  step3: 1.1, // inner + senyera bouncy shrink
  gapBeforeOdometer: 0.3,
  // one entry per year 2017→2027: slow start, fast middle, slow settle
  odometer: [0.45, 0.35, 0.28, 0.22, 0.2, 0.2, 0.22, 0.28, 0.38, 0.55],
  tensLag: 0.35, // tens digit starts this fraction into the units roll (units first)
  holdAfterOdometer: 0.6,
  step6Move: 0.9,
  step6Arm: 0.5,
  step6Anos: 0.6,
  holdAfterStep6: 1.5,
  step7AnosOut: 0.4,
  step7Shrink: 1.0,
  gatsDrop: 1.1,
  gatsMaxDelay: 0.6,
  gatsSeed: 10,
  yearRollback: 0.8,
  finalHold: 2,
}

/** Geometry derived from the storyboard SVGs (stage coordinates unless noted). */
export const GEO = {
  logoOrigin: '544 540', // step_2 logo centre; logo children are authored in step_2 space
  step1: { scale: 302 / 180, y: 522 - 540 }, // step_1 logo: r=302 centred at 544,522
  /** colla/stars/pilar paths are in step_1 space → map into step_2 space */
  legacyTransform: `translate(544 540) scale(${180 / 302}) translate(-544 -522)`,
  innerStep2: { cx: 543.239, cy: 540, r: 141.225 },
  innerStep3: { cx: 544.699, cy: 540.7, r: 45.7 },
  senyeraStep3: { svgOrigin: '545.23 542.04', scale: 0.339 },
  step6Logo: { x: 104, y: -1 }, // centre → 648,539
  step7Logo: { x: 165.5, y: -0.75, scale: 100.5 / 180 }, // centre → 709.5,539.25 r=100.5
  // "1" (uno) local geometry = step_5 Rectangle 79 + new arm, before the step_6 move
  bar: { x: 211, y: 366, w: 125, h: 346 },
  arm: { x: 143, y: 366, w: 69, h: 114 },
  unoOrigin: '336 712', // bottom-right corner of the bar
  step6Uno: { x: 103 },
  step7Uno: { x: 594 - 336, y: 635.75 - 712, scale: 0.558 },
  // year odometer
  yearClip: { x: 390, y: 1095, w: 315, h: 63 },
  pitch: 59,
  yearRollbackY: -31, // tens column halfway between "1" and "2" (step_6/7 masked state)
  gatsDropY: -700,
}

export interface Anim10Els {
  logo: SVGGElement
  legacy: SVGGElement
  inner: SVGCircleElement
  senyera: SVGGElement
  uno: SVGGElement
  bar: SVGRectElement
  arm: SVGRectElement
  anos: SVGGElement
  gats: SVGGElement[] // order: G, A, T, S
  desde: SVGPathElement
  year: SVGGElement
  tens: SVGGElement
  units: SVGGElement
}

/** Small seeded PRNG so the "random" GATS delays are identical on every render. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildAnimation10Timeline(el: Anim10Els): gsap.core.Timeline {
  const T = TIMING
  const G = GEO

  // ---- initial state (step_1). svgOrigins are set once here and never changed. ----
  gsap.set(el.logo, { svgOrigin: G.logoOrigin, scale: G.step1.scale, x: 0, y: G.step1.y })
  gsap.set(el.legacy, { opacity: 1 })
  gsap.set(el.inner, { attr: G.innerStep2 })
  gsap.set(el.senyera, { svgOrigin: G.senyeraStep3.svgOrigin, scale: 1 })
  gsap.set(el.uno, { svgOrigin: G.unoOrigin, x: 0, y: 0, scale: 1 })
  gsap.set(el.bar, { svgOrigin: `${G.bar.x + G.bar.w / 2} ${G.bar.y + G.bar.h}`, scaleY: 0 })
  gsap.set(el.arm, { svgOrigin: `${G.arm.x + G.arm.w} ${G.arm.y + G.arm.h / 2}`, scaleX: 0 })
  gsap.set(el.anos, { opacity: 0 })
  gsap.set(el.gats, { y: G.gatsDropY })
  gsap.set([el.desde, el.year], { opacity: 0 })
  gsap.set([el.tens, el.units], { y: 0 })

  const tl = gsap.timeline({ paused: true })

  // ---- step_1: "desde 2017" fades in, then hold ----
  tl.addLabel('step1', 0)
  tl.to([el.desde, el.year], { opacity: 1, duration: T.introFade, ease: 'power1.out' }, 'step1')
  tl.to({}, { duration: T.introHold })

  // ---- step_2: colla/pilar/stars fade out while the logo shrinks to step_2 size ----
  tl.addLabel('step2')
  tl.to(el.legacy, { opacity: 0, duration: T.step2Fade, ease: 'power1.out' }, 'step2')
  tl.to(el.logo, { scale: 1, y: 0, duration: T.step2, ease: 'power2.inOut' }, 'step2')

  // ---- step_3: inner + senyera shrink with a bounce ----
  tl.addLabel('step3')
  tl.to(el.inner, { attr: G.innerStep3, duration: T.step3, ease: 'elastic.out(1, 0.55)' }, 'step3')
  tl.to(el.senyera, { scale: G.senyeraStep3.scale, duration: T.step3, ease: 'elastic.out(1, 0.55)' }, 'step3')
  tl.to({}, { duration: T.gapBeforeOdometer })

  // ---- step_4/5: odometer 2017 → 2027 (units first), Rectangle 79 grows in parallel ----
  tl.addLabel('step4')
  const odoTotal = T.odometer.reduce((a, b) => a + b, 0)
  tl.to(el.desde, { opacity: 0, duration: 0.5, ease: 'power1.out' }, 'step4')
  tl.to(el.bar, { scaleY: 1, duration: odoTotal, ease: 'power2.inOut' }, 'step4')
  let at = 0
  T.odometer.forEach((d, i) => {
    const last = i === T.odometer.length - 1
    tl.to(
      el.units,
      { y: -G.pitch * (i + 1), duration: d, ease: last ? 'back.out(2.2)' : 'power1.inOut' },
      `step4+=${at}`,
    )
    // 2019 → 2020: units roll 9→0, tens follows slightly later
    if (i === 2) {
      tl.to(el.tens, { y: -G.pitch, duration: d * 1.4, ease: 'back.out(1.6)' }, `step4+=${at + d * T.tensLag}`)
    }
    at += d
  })
  tl.addLabel('step5', `step4+=${odoTotal}`)
  tl.to({}, { duration: T.holdAfterOdometer }, 'step5')

  // ---- step_6: everything (except year) moves right, arm completes the "1", AÑOS fades in ----
  tl.addLabel('step6')
  tl.to(el.logo, { ...G.step6Logo, duration: T.step6Move, ease: 'power3.inOut' }, 'step6')
  tl.to(el.uno, { ...G.step6Uno, duration: T.step6Move, ease: 'power3.inOut' }, 'step6')
  tl.to(el.arm, { scaleX: 1, duration: T.step6Arm, ease: 'power2.out' }, `step6+=${T.step6Move * 0.75}`)
  tl.to(el.anos, { opacity: 1, duration: T.step6Anos, ease: 'power1.out' }, `step6+=${T.step6Move * 0.75 + T.step6Arm}`)
  tl.to({}, { duration: T.holdAfterStep6 })

  // ---- step_7: AÑOS out, "10" shrinks right, GATS letters drop, year rolls back halfway ----
  tl.addLabel('step7')
  tl.to(el.anos, { opacity: 0, duration: T.step7AnosOut, ease: 'power1.in' }, 'step7')
  const shrinkAt = `step7+=${T.step7AnosOut * 0.5}`
  tl.to(el.logo, { ...G.step7Logo, duration: T.step7Shrink, ease: 'power3.inOut' }, shrinkAt)
  tl.to(el.uno, { ...G.step7Uno, duration: T.step7Shrink, ease: 'power3.inOut' }, shrinkAt)

  const rand = mulberry32(T.gatsSeed)
  const dropStart = T.step7AnosOut * 0.5 + T.step7Shrink * 0.6
  let dropEnd = 0
  el.gats.forEach((letter) => {
    const delay = rand() * T.gatsMaxDelay
    tl.to(letter, { y: 0, duration: T.gatsDrop, ease: 'bounce.out' }, `step7+=${dropStart + delay}`)
    dropEnd = Math.max(dropEnd, dropStart + delay + T.gatsDrop)
  })
  tl.to(el.tens, { y: G.yearRollbackY, duration: T.yearRollback, ease: 'power2.inOut' }, `step7+=${dropEnd + 0.1}`)
  tl.addLabel('end')
  tl.to({}, { duration: T.finalHold })

  return tl
}
