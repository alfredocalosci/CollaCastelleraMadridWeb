// Export /playground/animation10 to MP4 (1080×1350, H.264) frame by frame.
//
// Requires: the dev server running (npm run dev), Google Chrome installed, ffmpeg on PATH.
// Usage:    npm run export:anim10 -- [--fps 30] [--out exports/animation10.mp4]
//                                    [--url http://localhost:3000/playground/animation10]
//                                    [--from 0] [--to <seconds>] [--scale 1]
//
// Each frame: window.__anim10.seek(t) → screenshot → piped to ffmpeg. Deterministic: the timeline is
// paused and seeked, so the output doesn't depend on machine speed.
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { chromium } from 'playwright-core'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1]])
    return acc
  }, []),
)
const fps = Number(args.fps ?? 30)
const out = args.out ?? 'exports/animation10.mp4'
const baseUrl = args.url ?? 'http://localhost:3000/playground/animation10'
const scale = Number(args.scale ?? 1) // 2 = supersampled 2160×2700 render, downscaled by ffmpeg
const W = 1080
const H = 1350

const browser = await chromium.launch({ channel: 'chrome', headless: true })
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: scale })

const url = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}export=1&t=0`
console.log(`→ ${url}`)
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__anim10 && window.__anim10.duration > 0, null, { timeout: 30000 })
await page.evaluate(() => document.fonts.ready)

const duration = await page.evaluate(() => window.__anim10.duration)
const from = Number(args.from ?? 0)
const to = Math.min(Number(args.to ?? duration), duration)
const frames = Math.round((to - from) * fps) + 1
console.log(`  duration ${duration.toFixed(2)}s · rendering ${from}–${to.toFixed(2)}s · ${frames} frames @ ${fps}fps`)

mkdirSync(dirname(out), { recursive: true })
const ffmpeg = spawn('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
  ...(scale !== 1 ? ['-vf', `scale=${W}:${H}:flags=lanczos`] : []),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
  '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart',
  out,
], { stdio: ['pipe', 'inherit', 'inherit'] })
const ffmpegDone = new Promise((resolve, reject) => {
  ffmpeg.on('error', reject)
  ffmpeg.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`))))
})

const started = Date.now()
for (let i = 0; i < frames; i++) {
  const t = Math.min(from + i / fps, to)
  await page.evaluate((time) => window.__anim10.seek(time), t)
  const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } })
  if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once('drain', r))
  if (i % fps === 0 || i === frames - 1) process.stdout.write(`\r  frame ${i + 1}/${frames}`)
}
ffmpeg.stdin.end()
await ffmpegDone
await browser.close()
console.log(`\n✓ ${out} (${((Date.now() - started) / 1000).toFixed(1)}s)`)
