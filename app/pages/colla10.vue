<script lang="ts" setup>
// Internal docs page for the 10th-anniversary visual guidelines (not linked from the nav).
// Artwork: public/img/colla10 · video: public/video/colla10 (copied from exports/)
useSeoMeta({ title: 'Colla 10 · guidelines', robots: 'noindex, nofollow' })

type Swatch = { id: string; hex: string; dark: boolean }
const palette: Swatch[] = [
  { id: 'red_ccm10', hex: '#DF1A22', dark: true },
  { id: 'yellow_ccm10', hex: '#F8D847', dark: false },
  { id: 'slate_ccm10', hex: '#AFBABB', dark: false },
  { id: 'black', hex: '#000000', dark: true },
  { id: 'white', hex: '#FFFFFF', dark: false },
]
const SLATE = '#AFBABB'

type Artwork = { file: string; w: number; h: number; wide?: boolean }
type Group = { title: string; items: Artwork[] }

const sq = (file: string, size = 1080): Artwork => ({ file, w: size, h: size })
const wide = (file: string): Artwork => ({ file, w: 2160, h: 1080, wide: true })
const tall = (file: string): Artwork => ({ file, w: 1080, h: 1920 })

const groups: Group[] = [
  {
    title: 'CCM logo finetuning',
    items: ['ccm_logo_color.svg', 'ccm_logo_bi.svg', 'ccm_logo_byw.svg'].map((f) => sq(f, 4267)),
  },
  {
    title: 'ccm_10 serie',
    items: [
      'ccm_10_col.svg',
      'ccm_10_col_reverse.svg',
      'ccm_10_bg_red.svg',
      'ccm_bg_yellow.svg',
      'ccm_10_black.svg',
      'ccm_10_white.svg',
    ].map((f) => sq(f)),
  },
  { title: 'ccm_compact', items: [sq('ccm_10_compact_black.svg')] },
  {
    title: 'gatos_10 serie',
    items: [
      'gatos_10_col.svg',
      'gatos_10_color_reverse.svg',
      'gatos_10_bg_red.svg',
      'gatos_10_black.svg',
      'gatos_10_white.svg',
    ].map(wide),
  },
  {
    title: 'in_use serie',
    items: Array.from({ length: 7 }, (_, i) => tall(`in_use_0${i}.png`)),
  },
]

const src = (a: Artwork) => `/img/colla10/${a.file}`
const isSvg = (a: Artwork) => a.file.endsWith('.svg')
const baseName = (a: Artwork) => a.file.replace(/\.\w+$/, '')

const bg = ref<Swatch>(palette[2]!)
const selected = ref<Artwork | null>(null)
const busy = ref(false)

const fg = computed(() => (bg.value.dark ? 'text-white' : 'text-neutral-900'))
const muted = computed(() => (bg.value.dark ? 'text-white/60' : 'text-neutral-900/60'))

function toggle(a: Artwork) {
  selected.value = selected.value?.file === a.file ? null : a
}

function downloadUrl(url: string, name: string) {
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

// Rasterise an SVG at its native viewBox size, transparent background.
async function svgToPng(a: Artwork) {
  const img = await loadImage(src(a))
  const canvas = document.createElement('canvas')
  canvas.width = a.w
  canvas.height = a.h
  canvas.getContext('2d')!.drawImage(img, 0, 0, a.w, a.h)
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'))
  if (!blob) throw new Error('PNG encoding failed')
  const url = URL.createObjectURL(blob)
  downloadUrl(url, `${baseName(a)}.png`)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function downloadSvg() {
  const a = selected.value
  if (a && isSvg(a)) downloadUrl(src(a), a.file)
}

async function downloadPng() {
  const a = selected.value
  if (!a) return
  if (!isSvg(a)) return downloadUrl(src(a), a.file)
  busy.value = true
  try {
    await svgToPng(a)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div
    class="min-h-screen transition-colors duration-700 ease-in-out"
    :class="fg"
    :style="{ backgroundColor: bg.hex }"
    @click="selected = null"
  >
    <!-- Toolbar: sits under the fixed GlobalHeader -->
    <div
      class="sticky top-16 z-30 transition-colors duration-700 ease-in-out"
      :style="{ backgroundColor: bg.hex }"
      @click.stop
    >
      <div class="ccm_container flex flex-wrap items-center gap-x-6 gap-y-6 py-3">
        <div class="flex items-center gap-2">
          <span class="text-xs uppercase tracking-wider mr-6" :class="muted">Fondo</span>

          <button
            v-for="s in palette"
            :key="s.id"
            type="button"
            :aria-label="s.id"
            :title="s.id"
            class="size-5 rounded-full border border-black/20 transition-transform hover:scale-110"
            :class="bg.id === s.id ? 'ring-2 ring-offset-2 ring-current' : ''"
            :style="{ backgroundColor: s.hex }"
            @click="bg = s"
          />
        </div>

        <div class="ml-auto flex items-center gap-3">
          <span class="text-sm font-mono truncate max-w-56" :class="selected ? '' : muted">
            {{ selected ? selected.file : 'Selecciona un artwork' }}
          </span>
          <UButton
            size="sm"
            color="neutral"
            variant="solid"
            icon="i-lucide-download"
            :disabled="!selected || !isSvg(selected)"
            @click="downloadSvg"
          >
            SVG
          </UButton>
          <UButton
            size="sm"
            color="neutral"
            variant="solid"
            icon="i-lucide-download"
            :loading="busy"
            :disabled="!selected"
            @click="downloadPng"
          >
            PNG
          </UButton>
        </div>
      </div>
    </div>

    <main class="ccm_container pt-24 pb-24 space-y-16">
      <header>
        <h1 class="text-3xl font-display font-bold tracking-tight">Colla 10</h1>
        <p class="mt-1" :class="muted">Ideas en curso para las guías visuales del 10º aniversario.</p>
      </header>

      <!-- Palette -->
      <section>
        <h2 class="text-sm uppercase tracking-wider mb-4" :class="muted">Colores</h2>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <button
            v-for="s in palette"
            :key="s.id"
            type="button"
            class="text-left rounded-lg overflow-hidden border border-black/10 bg-white text-neutral-900 transition-shadow hover:shadow-lg"
            :class="bg.id === s.id ? 'ring-2 ring-current' : ''"
            @click.stop="bg = s"
          >
            <div class="h-24 border-b border-black/10" :style="{ backgroundColor: s.hex }" />
            <div class="px-3 py-2">
              <div class="font-mono text-sm font-semibold">{{ s.id }}</div>
              <div class="font-mono text-xs text-neutral-500">{{ s.hex }}</div>
            </div>
          </button>
        </div>
      </section>

      <!-- Animation -->
      <section>
        <h2 class="text-sm uppercase tracking-wider mb-4" :class="muted">Animación</h2>
        <div class="rounded-lg p-6 sm:p-10 flex justify-center" >
          <video
            src="/video/colla10/animation10.mp4"
            class="max-h-[80vh] w-auto max-w-full"
            autoplay
            muted
            loop
            playsinline
            controls
          />
        </div>
      </section>

      <!-- Bento -->
      <section v-for="g in groups" :key="g.title">
        <h2 class="text-sm uppercase tracking-wider mb-4" :class="muted">{{ g.title }}</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            v-for="a in g.items"
            :key="a.file"
            type="button"
            class="group relative rounded-lg border p-3 transition"
            :class="[
              a.wide ? 'sm:col-span-2' : '',
              selected?.file === a.file
                ? 'border-transparent ring-4 ring-current'
                : 'border-current/15 hover:border-current/50',
            ]"
            :aria-pressed="selected?.file === a.file"
            @click.stop="toggle(a)"
          >
            <img
              :src="src(a)"
              :alt="a.file"
              loading="lazy"
              class="w-full h-auto object-contain"
              :style="{ aspectRatio: `${a.w} / ${a.h}` }"
            />
            <span class="absolute left-3 bottom-2 font-mono text-[11px] opacity-0 group-hover:opacity-70 transition-opacity">
              {{ a.file }}
            </span>
          </button>
        </div>
      </section>
    </main>
  </div>
</template>
