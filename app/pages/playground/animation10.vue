<script lang="ts" setup>
// Playground: "10 años" Instagram animation (1080×1350), meant for MP4 export.
// Storyboard: docs/animation10/step_1..7.svg · timeline: app/utils/animation10.ts
// Seek hook for frame capture: window.__anim10.seek(t) · query: ?t=<seconds> · ?export=1 (bare stage)
import type gsap from 'gsap'
import { ANIM10_PATHS as P } from '~/utils/animation10Paths'
import { ANIM10_H, ANIM10_W, GEO, buildAnimation10Timeline } from '~/utils/animation10'

declare global {
  interface Window {
    __anim10?: { duration: number; seek: (t: number) => void; labels: Record<string, number> }
  }
}

const route = useRoute()
const exportMode = computed(() => route.query.export === '1')
// Fixed site header (~46px) + breathing room above the stage
const TOP_SPACE = 96

// Units odometer column: 7,8,9,0,1,…,7 stacked one pitch apart, centred on the "7" slot
const UNITS_CX = 595.504
const unitDigits = ['7', '8', '9', '0', '1', '2', '3', '4', '5', '6', '7'] as const
const digitGlyph = (ch: (typeof unitDigits)[number]) => P.digits[ch]

// GATS letters, in left-to-right order
const gatsLetters = ['G', 'A', 'T', 'S'] as const

const logoEl = ref<SVGGElement>()
const legacyEl = ref<SVGGElement>()
const innerEl = ref<SVGCircleElement>()
const senyeraEl = ref<SVGGElement>()
const unoEl = ref<SVGGElement>()
const barEl = ref<SVGRectElement>()
const armEl = ref<SVGRectElement>()
const anosEl = ref<SVGGElement>()
const gatsEls = ref<SVGGElement[]>([])
const desdeEl = ref<SVGPathElement>()
const yearEl = ref<SVGGElement>()
const tensEl = ref<SVGGElement>()
const unitsEl = ref<SVGGElement>()

let tl: gsap.core.Timeline | undefined
const time = ref(0)
const duration = ref(0)
const playing = ref(false)
const labels = ref<[string, number][]>([])

onMounted(() => {
  tl = buildAnimation10Timeline({
    logo: logoEl.value!,
    legacy: legacyEl.value!,
    inner: innerEl.value!,
    senyera: senyeraEl.value!,
    uno: unoEl.value!,
    bar: barEl.value!,
    arm: armEl.value!,
    anos: anosEl.value!,
    gats: gatsEls.value,
    desde: desdeEl.value!,
    year: yearEl.value!,
    tens: tensEl.value!,
    units: unitsEl.value!,
  })
  duration.value = tl.duration()
  labels.value = Object.entries(tl.labels).sort((a, b) => a[1] - b[1])
  tl.eventCallback('onUpdate', () => {
    time.value = tl!.time()
  })
  tl.eventCallback('onComplete', () => {
    playing.value = false
  })

  window.__anim10 = {
    duration: tl.duration(),
    labels: { ...tl.labels },
    seek: (t: number) => {
      playing.value = false
      tl!.pause().seek(t, false)
      time.value = t
    },
  }

  const t0 = Number(route.query.t)
  if (Number.isFinite(t0) && route.query.t !== undefined) window.__anim10.seek(t0)
  else if (!exportMode.value) play()
  else tl.seek(0)
})

onBeforeUnmount(() => {
  tl?.kill()
  tl = undefined
  delete window.__anim10
})

function play() {
  if (!tl) return
  if (tl.progress() >= 1) tl.seek(0)
  tl.play()
  playing.value = true
}
function pause() {
  tl?.pause()
  playing.value = false
}
function restart() {
  tl?.seek(0)
  play()
}
function scrub(e: Event) {
  const t = Number((e.target as HTMLInputElement).value)
  window.__anim10?.seek(t)
}
function jump(t: number) {
  window.__anim10?.seek(t)
}
</script>

<template>
  <div class="w-full px-4 pb-6" :style="{ paddingTop: `${TOP_SPACE}px` }">
    <!-- ?export=1: stage teleported to <body>, above the site header, at exactly 1080×1350 -->
    <Teleport to="#teleports" :disabled="!exportMode">
    <div
      :style="exportMode ? { position: 'fixed', inset: '0', zIndex: 2147483647, background: 'black' } : undefined"
    >
    <div
      class="relative mx-auto"
      :style="exportMode
        ? { width: `${ANIM10_W}px`, height: `${ANIM10_H}px` }
        : { aspectRatio: `${ANIM10_W} / ${ANIM10_H}`, height: `min(calc(100vh - ${TOP_SPACE + 110}px), calc((100vw - 32px) * 1.25))` }"
    >
      <svg
        class="absolute inset-0 w-full h-full"
        :viewBox="`0 0 ${ANIM10_W} ${ANIM10_H}`"
        :width="ANIM10_W"
        :height="ANIM10_H"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="anim10-year-clip">
            <rect :x="GEO.yearClip.x" :y="GEO.yearClip.y" :width="GEO.yearClip.w" :height="GEO.yearClip.h" />
          </clipPath>
        </defs>

        <rect :width="ANIM10_W" :height="ANIM10_H" fill="#AFBABB" />

        <!-- GATS letters (step_7) — below the "10", as in the storyboard -->
        <!-- No shared wrapper <g>: Chrome caches a parent group's bounds while the letters are off-frame
             and then skips painting it during frame-by-frame seeks (letters missing in the MP4). -->
        <g v-for="l in gatsLetters" :key="l" ref="gatsEls" fill="white">
          <path :d="P.gats[l]" />
        </g>

        <!-- Logo: authored in step_2 space, scaled/moved as a whole -->
        <g ref="logoEl">
          <circle cx="544" cy="540" r="180" fill="black" />
          <circle ref="innerEl" cx="543.239" cy="540" r="141.225" fill="#DF1A22" />
          <g ref="senyeraEl" fill="#F8D847">
            <path v-for="(d, i) in P.senyera" :key="i" :d="d" />
          </g>
          <!-- colla / stars / pilar: step_1 space mapped into step_2 space -->
          <g ref="legacyEl" :transform="GEO.legacyTransform">
            <path v-for="(d, i) in P.stars" :key="`s${i}`" :d="d" fill="white" fill-rule="evenodd" clip-rule="evenodd" />
            <path :d="P.pilar" fill="black" />
            <path v-for="(d, i) in P.colla" :key="`c${i}`" :d="d" fill="white" />
          </g>
        </g>

        <!-- The "1": Rectangle 79 (bar) + arm that completes it in step_6 -->
        <g ref="unoEl" fill="black">
          <rect ref="barEl" :x="GEO.bar.x" :y="GEO.bar.y" :width="GEO.bar.w" :height="GEO.bar.h" />
          <rect ref="armEl" :x="GEO.arm.x" :y="GEO.arm.y" :width="GEO.arm.w" :height="GEO.arm.h" />
        </g>

        <!-- AÑOS (step_6) -->
        <g ref="anosEl" fill="white">
          <path v-for="(d, i) in P.anos" :key="i" :d="d" />
        </g>

        <!-- desde -->
        <path ref="desdeEl" :d="P.desde" fill="#534B46" />

        <!-- Year odometer -->
        <g ref="yearEl" fill="black" clip-path="url(#anim10-year-clip)">
          <path :d="P.year.d2" />
          <path :d="P.year.d0" />
          <g ref="tensEl">
            <path :d="P.year.d1" />
            <path :d="P.year.tens2" />
          </g>
          <g ref="unitsEl">
            <path
              v-for="(ch, i) in unitDigits"
              :key="i"
              :d="digitGlyph(ch).d"
              :transform="`translate(${UNITS_CX - digitGlyph(ch).cx} ${P.digitsDy + i * GEO.pitch})`"
            />
          </g>
        </g>
      </svg>
    </div>
    </div>
    </Teleport>

    <!-- Preview controls -->
    <div v-if="!exportMode" class="mx-auto mt-4 max-w-xl flex flex-col gap-3 text-sm">
      <div class="flex items-center gap-2">
        <UButton size="sm" :icon="playing ? 'i-lucide-pause' : 'i-lucide-play'" @click="playing ? pause() : play()" />
        <UButton size="sm" icon="i-lucide-rotate-ccw" variant="soft" @click="restart" />
        <input
          type="range"
          class="flex-1"
          min="0"
          :max="duration"
          step="0.01"
          :value="time"
          @input="scrub"
        >
        <span class="tabular-nums w-24 text-right">{{ time.toFixed(2) }} / {{ duration.toFixed(2) }}s</span>
      </div>
      <div class="flex flex-wrap gap-1">
        <UButton
          v-for="[name, t] in labels"
          :key="name"
          size="xs"
          variant="outline"
          @click="jump(t)"
        >
          {{ name }} · {{ t.toFixed(1) }}s
        </UButton>
      </div>
    </div>
  </div>
</template>
