const bgm = new Audio('/assets/audio/overworld.ogg')
bgm.loop = true
bgm.volume = 0.28
let currentBgm = 'overworld'

export function startBgm(enabled: boolean, battle = false) {
  const want = battle ? 'battle' : 'overworld'
  if (want !== currentBgm) {
    bgm.pause()
    bgm.src = want === 'battle' ? '/assets/audio/battle.ogg' : '/assets/audio/overworld.ogg'
    currentBgm = want
  }
  if (!enabled) { bgm.pause(); return }
  bgm.play().catch(() => { /* autoplay blocked until tap */ })
}

export function stopBgm() { bgm.pause() }

const sfxMap: Record<string, string> = {
  hit: '/assets/audio/scratch.mp3',
  fire: '/assets/audio/fire.wav',
  ice: '/assets/audio/ice.mp3',
  water: '/assets/audio/splash.wav',
  crit: '/assets/audio/explosion.wav',
  heal: '/assets/audio/green.wav',
  ui: '/assets/audio/notice.wav',
  summon: '/assets/audio/evolution.mp3',
}

export function playSfx(key: keyof typeof sfxMap, enabled: boolean) {
  if (!enabled) return
  const src = sfxMap[key]
  if (!src) return
  const a = new Audio(src)
  a.volume = 0.34
  a.play().catch(() => {})
}
