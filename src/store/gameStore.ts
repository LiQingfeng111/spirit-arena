import { create } from 'zustand'
import {
  BY_ID, CREATURES, DAILY_QUESTS, INITIAL_MAIL, SEVEN_DAY_GOALS, SHOP_ITEMS,
  SIGN_IN_REWARDS, STAGES, STAGE_BY_KEY, UP_BANNER, WORLD_BOSSES,
  dungeonEnemies, towerEnemies, bossEnemies,
} from '../data/content'
import {
  addRes, boneUpCost, breakthroughCost, calcStats, canPay, emptyResources, levelUpCost,
  makeOwned, maxLevel, maxStar, pay, ringUpCost, skillUpCost, starUpShards,
} from '../engine/progression'
import {
  createBattle, makeBattleRewards, performAction, tickBattle,
} from '../engine/battle'
import type {
  BattleRewards, BattleState, BattleSource, FormationSlots, Owned, Resources, SaveData,
} from '../types'

const SAVE_KEY = 'spirit-arena-save-v1'
const BACKUP_KEY = 'spirit-arena-normal-backup-v1'
const today = () => new Date().toISOString().slice(0, 10)

function freshSave(): SaveData {
  const owned: Record<string, Owned> = {}
  for (const id of ['6', '7', '66', '25', '1', '133']) {
    const o = makeOwned(id)
    o.level = id === '6' ? 6 : 4
    owned[id] = o
  }
  return {
    version: 1,
    resources: { ...emptyResources(), diamond: 2000, summonTicket: 10, advancedTicket: 3, expPotion: 80 },
    owned,
    formation: { front: ['6', '7', '66'], back: ['25', '1', '133'] },
    campaign: {}, chapterChests: {}, dungeons: {}, towerFloor: 0, bossDamage: {}, bossClaimed: {}, bossRewardClaimed: {},
    arenaRank: 1000, arenaPoints: 0, arenaAttempts: 10, arenaWins: 0,
    signIn: [], sevenDay: {}, sevenDayClaimed: {}, dailyQuests: {}, dailyReset: today(),
    mail: INITIAL_MAIL.map(m => ({ ...m })), shopBought: {},
    pity: { normal: 0, advanced: 0, guaranteeSSR: false },
    idleLast: Date.now(),
    stats: { stages: 0, summons: 0, upgrades: 0, arena: 0, idle: 0, boss: 0, tower: 0, wins: 0 },
    settings: { bgm: true, sfx: true, auto: false, speed: 1 },
    testMode: false, infiniteCurrency: false, tutorialDone: false, createdAt: Date.now(),
  }
}

function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw) {
      const d = JSON.parse(raw) as SaveData
      if (d.version === 1 && d.resources && d.owned) {
        // 兼容旧存档：补齐草莓熊邮件与无限货币字段
        const ids = new Set(d.mail.map(m => m.id))
        const extra = INITIAL_MAIL.filter(m => !ids.has(m.id)).map(m => ({ ...m }))
        return { ...d, infiniteCurrency: !!d.infiniteCurrency, mail: [...extra, ...d.mail] }
      }
    }
  } catch { /* ignore */ }
  return freshSave()
}

function persist(data: SaveData) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)) } catch { /* ignore */ }
}

export type Screen =
  | 'home' | 'battle' | 'campaign' | 'roster' | 'formation' | 'gacha'
  | 'events' | 'dungeon' | 'tower' | 'boss' | 'arena' | 'shop' | 'mail' | 'quests'

export interface SummonResult { id: string; isNew: boolean; shards: number }

interface GameStore {
  data: SaveData
  screen: Screen
  battle: BattleState | null
  battleResult: { rewards: BattleRewards; stars: number; firstClear: boolean; damage?: number } | null
  summonResults: SummonResult[] | null
  inspectId: string | null
  toast: string | null
  bgmPlaying: boolean

  setScreen: (s: Screen) => void
  setInspect: (id: string | null) => void
  notify: (msg: string) => void
  clearToast: () => void
  update: (fn: (d: SaveData) => SaveData) => void
  resetDaily: () => void

  startBattle: (source: BattleSource) => void
  tick: (dt: number) => void
  act: (skill: number, targetUid?: string) => void
  setAuto: (auto: boolean) => void
  setSpeed: (speed: 1 | 2 | 3) => void
  closeBattle: () => void

  summon: (pool: 'normal' | 'advanced', count: 1 | 10) => void
  clearSummonResults: () => void
  levelUp: (id: string, times?: number) => void
  breakthrough: (id: string) => void
  starUp: (id: string) => void
  ringUp: (id: string, slot: number) => void
  boneUp: (id: string, slot: number) => void
  skillUp: (id: string, idx: number) => void
  setFormation: (pos: 'front' | 'back', slot: number, id: string | null) => void
  swapFormation: (from: { pos: 'front' | 'back'; slot: number }, to: { pos: 'front' | 'back'; slot: number }) => void
  autoFormation: () => void

  claimSignIn: () => void
  claimSevenDay: (id: string) => void
  claimDailyQuest: (id: string) => void
  claimIdle: () => void
  claimMail: (id: string) => void
  readMail: (id: string) => void
  buyShop: (id: string) => void
  sweepDungeon: (key: string, tier: number) => void
  claimChapterChest: (chapter: number, need: number) => void
  claimBossReward: (bossId: string, tier: number) => void
  toggleTestMode: () => void
  toggleInfiniteCurrency: () => void
  refillStamina: () => void
  resetSave: () => void
  setSetting: (k: 'bgm' | 'sfx', v: boolean) => void
  setBgmPlaying: (v: boolean) => void
}

function normalizeDaily(d: SaveData): SaveData {
  if (d.dailyReset === today()) return d
  const quests: SaveData['dailyQuests'] = {}
  DAILY_QUESTS.forEach(q => { quests[q.id] = { progress: 0, claimed: false } })
  return { ...d, dailyReset: today(), dailyQuests: quests, arenaAttempts: 10, bossClaimed: {} }
}

export const useGame = create<GameStore>((set, get) => {
  const update = (fn: (d: SaveData) => SaveData) => {
    const d = normalizeDaily(get().data)
    const next = fn(d)
    const cap = next.infiniteCurrency ? 999999999 : Infinity
    next.resources = Object.fromEntries(
      Object.entries(next.resources).map(([k, v]) => [k, Math.min(cap, Math.max(0, Math.floor(v)))])
    ) as unknown as Resources
    persist(next)
    set({ data: next })
  }

  const incMetric = (d: SaveData, metric: keyof SaveData['stats'], n = 1): SaveData => {
    const stats = { ...d.stats, [metric]: d.stats[metric] + n }
    const quests = { ...d.dailyQuests }
    DAILY_QUESTS.forEach(q => {
      if (q.metric === metric) {
        const cur = quests[q.id] || { progress: 0, claimed: false }
        quests[q.id] = { ...cur, progress: Math.min(q.target, cur.progress + n) }
      }
    })
    const sevenDay = { ...d.sevenDay }
    SEVEN_DAY_GOALS.forEach(g => {
      if (g.metric === metric && !sevenDay[g.id] && stats[metric] >= g.target) sevenDay[g.id] = true
    })
    return { ...d, stats, dailyQuests: quests, sevenDay }
  }

  const playerPower = (d: SaveData) =>
    [...d.formation.front, ...d.formation.back].filter(Boolean).reduce((sum, id) => sum + calcStats(d.owned[id!], d.formation).power, 0)

  const afford = (d: SaveData, res: Resources, cost: Partial<Resources>) => d.infiniteCurrency || canPay(res, cost)
  const spend = (d: SaveData, res: Resources, cost: Partial<Resources>) => d.infiniteCurrency ? { ...res } : pay(res, cost)

  return {
    data: loadSave(), screen: 'home', battle: null, battleResult: null,
    summonResults: null, inspectId: null, toast: null, bgmPlaying: false,

    setScreen: s => set({ screen: s, battle: s === 'battle' ? get().battle : null }),
    setInspect: id => set({ inspectId: id }),
    notify: msg => { set({ toast: msg }); setTimeout(() => { if (get().toast === msg) set({ toast: null }) }, 2600) },
    clearToast: () => set({ toast: null }),
    update,
    resetDaily: () => update(d => normalizeDaily(d)),

    startBattle: source => {
      const d = normalizeDaily(get().data)
      const ids = [...d.formation.front, ...d.formation.back].filter(Boolean) as string[]
      if (!ids.length) { set({ toast: '请先上阵至少 1 只灵兽' }); return }
      let enemies: { id: string; pos: 'front' | 'back'; star: number }[] = []
      let level = 10
      let bg = 'battle_bg_forest'
      if (source.kind === 'campaign') {
        const st = STAGE_BY_KEY[`${source.chapter}-${source.stage}`]
        enemies = st.enemies; level = st.level; bg = st.bg
      } else if (source.kind === 'dungeon') {
        enemies = dungeonEnemies(source.key, source.tier); level = DungeonLevel(source.tier)
        bg = source.key === 'gold' ? 'battle_bg_sand' : source.key === 'exp' ? 'battle_bg_forest' : source.key === 'ring' ? 'battle_bg_0' : 'battle_bg_ice'
      } else if (source.kind === 'tower') {
        enemies = towerEnemies(source.floor); level = 8 + source.floor * 2
        bg = ['battle_bg_forest', 'battle_bg_0', 'battle_bg_1', 'battle_bg_ice', 'battle_bg_sand', 'battle_bg_2'][Math.floor(source.floor / 8) % 6]
      } else if (source.kind === 'boss') {
        enemies = bossEnemies(source.bossId)
        const b = WORLD_BOSSES.find(x => x.id === source.bossId)!
        level = b.level; bg = b.bg
      } else {
        const seed = source.opponent.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
        const pool = CREATURES.filter(c => c.rarity !== 'UR').map(c => c.id)
        const ids2: string[] = []
        for (let i = 0; i < 6; i++) ids2.push(pool[(seed * 13 + i * 97 + Math.floor(playerPower(d) / 5000)) % pool.length])
        enemies = ids2.map((id, i) => ({ id, pos: (i < 3 ? 'front' : 'back') as 'front' | 'back', star: 2 + Math.floor(d.arenaRank / 300) }))
        level = Math.max(10, Math.round(10 + d.arenaRank / 12))
        bg = 'battle_bg_2'
      }
      const battle = createBattle(d.formation, d.owned, enemies, level, source, d.settings.speed, d.settings.auto)
      set({ battle, battleResult: null, screen: 'battle' })
    },

    tick: dt => {
      const b = get().battle
      if (!b || b.status !== 'running') return
      const next = tickBattle(b, dt)
      if (next === b) return
      set({ battle: next })
      if (next.status !== 'running') finishBattle(get, set, incMetric)
    },

    act: (skill, targetUid) => {
      const b = get().battle
      if (!b || !b.activeUid) return
      const next = performAction(b, b.activeUid, skill, targetUid)
      set({ battle: next })
      if (next.status !== 'running') finishBattle(get, set, incMetric)
    },

    setAuto: auto => {
      const b = get().battle
      if (b) set({ battle: { ...b, auto, activeUid: auto ? null : b.activeUid } })
      update(d => ({ ...d, settings: { ...d.settings, auto } }))
    },
    setSpeed: speed => {
      const b = get().battle
      if (b) set({ battle: { ...b, speed } })
      update(d => ({ ...d, settings: { ...d.settings, speed } }))
    },
    closeBattle: () => set({ battle: null, battleResult: null, screen: 'home' }),

    summon: (pool, count) => {
      const d = normalizeDaily(get().data)
      const ticketKey = pool === 'normal' ? 'summonTicket' : 'advancedTicket'
      const price = pool === 'normal' ? 160 : 280
      const useTickets = d.infiniteCurrency ? 0 : Math.min(count, d.resources[ticketKey])
      const needDiamond = d.infiniteCurrency ? 0 : (count - useTickets) * price
      if (d.resources.diamond < needDiamond) {
        set({ toast: pool === 'normal' ? '召唤券或钻石不足' : '高级召唤券或钻石不足' })
        return
      }
      let cur = { ...d, resources: spend(d, d.resources, { [ticketKey]: useTickets, diamond: needDiamond }) }
      const owned = { ...cur.owned }
      const pity = { ...cur.pity }
      const results: SummonResult[] = []
      for (let i = 0; i < count; i++) {
        pity[pool]++
        let r = Math.random()
        let rarity: 'R' | 'SR' | 'SSR' | 'UR'
        if (pool === 'normal') rarity = r < 0.005 ? 'UR' : r < 0.04 ? 'SSR' : r < 0.25 ? 'SR' : 'R'
        else rarity = r < 0.02 ? 'UR' : r < 0.11 ? 'SSR' : r < 0.45 ? 'SR' : 'R'
        if (i === count - 1 && count === 10 && rarity === 'R') rarity = 'SR'
        if (pity[pool] >= 50 && rarity === 'R') rarity = 'SSR'
        if (pity[pool] >= 50) pity[pool] = 0
        let cand = CREATURES.filter(c => c.rarity === rarity)
        if (pool === 'advanced' && rarity === 'UR' && Math.random() < 0.6) {
          const up = BY_ID[UP_BANNER.creatureId]
          if (up) cand = [up]
        }
        const pick = cand[Math.floor(Math.random() * cand.length)]
        const isNew = !owned[pick.id]
        let shards = 0
        if (isNew) owned[pick.id] = makeOwned(pick.id)
        else {
          shards = rarity === 'R' ? 10 : rarity === 'SR' ? 20 : rarity === 'SSR' ? 35 : 50
          owned[pick.id] = { ...owned[pick.id], shards: owned[pick.id].shards + shards }
        }
        results.push({ id: pick.id, isNew, shards })
      }
      cur = { ...cur, owned, pity }
      cur = incMetric(cur, 'summons', count)
      persist(cur)
      set({ data: cur, summonResults: results })
    },
    clearSummonResults: () => set({ summonResults: null }),

    levelUp: (id, times = 1) => {
      update(d => {
        const o = d.owned[id]
        if (!o) return d
        let next = { ...d }
        let res = { ...d.resources }
        let cur = { ...o }
        let ups = 0
        for (let i = 0; i < times; i++) {
          if (cur.level >= maxLevel(cur.breakthrough)) break
          const c = levelUpCost(cur)
          if (!afford(d, res, c)) break
          res = spend(d, res, c)
          cur = { ...cur, level: cur.level + 1 }
          ups++
        }
        if (!ups) { set({ toast: '魂币或魂力药剂不足 / 已达等级上限' }); return d }
        next.resources = res
        next.owned = { ...d.owned, [id]: cur }
        return incMetric(next, 'upgrades', ups)
      })
    },
    breakthrough: id => update(d => {
      const o = d.owned[id]
      if (!o || o.breakthrough >= 4) return d
      if (o.level < maxLevel(o.breakthrough)) { set({ toast: '需先达到当前等级上限' }); return d }
      const c = breakthroughCost(o)
      if (!d.infiniteCurrency && (d.owned[id].shards || 0) < 10) { set({ toast: '灵兽碎片不足（需要 10 片）' }); return d }
      if (!afford(d, d.resources, c)) { set({ toast: '突破材料不足' }); return d }
      return incMetric({
        ...d,
        resources: spend(d, d.resources, c),
        owned: { ...d.owned, [id]: { ...o, breakthrough: o.breakthrough + 1, shards: d.infiniteCurrency ? o.shards : o.shards - 10 } },
      }, 'upgrades')
    }),
    starUp: id => update(d => {
      const o = d.owned[id]
      if (!o || o.star >= maxStar(BY_ID[id].rarity)) return d
      const need = starUpShards(o)
      if (!d.infiniteCurrency && o.shards < need) { set({ toast: `碎片不足，需要 ${need} 片` }); return d }
      return incMetric({
        ...d,
        owned: { ...d.owned, [id]: { ...o, star: o.star + 1, shards: d.infiniteCurrency ? o.shards : o.shards - need } },
      }, 'upgrades')
    }),
    ringUp: (id, slot) => update(d => {
      const o = d.owned[id]
      if (!o || o.rings[slot] >= 10) return d
      const c = ringUpCost(slot, o.rings[slot])
      if (!afford(d, d.resources, c)) { set({ toast: '魂环石或魂币不足' }); return d }
      const rings = [...o.rings]; rings[slot]++
      return incMetric({ ...d, resources: spend(d, d.resources, c), owned: { ...d.owned, [id]: { ...o, rings } } }, 'upgrades')
    }),
    boneUp: (id, slot) => update(d => {
      const o = d.owned[id]
      if (!o || o.bones[slot] >= 10) return d
      const c = boneUpCost(o.bones[slot])
      if (!afford(d, d.resources, c)) { set({ toast: '魂骨石或魂币不足' }); return d }
      const bones = [...o.bones]; bones[slot]++
      return incMetric({ ...d, resources: spend(d, d.resources, c), owned: { ...d.owned, [id]: { ...o, bones } } }, 'upgrades')
    }),
    skillUp: (id, idx) => update(d => {
      const o = d.owned[id]
      if (!o || o.skillLevels[idx] >= 5) return d
      const c = skillUpCost(o.skillLevels[idx])
      if (!afford(d, d.resources, c)) { set({ toast: '技能升级材料不足' }); return d }
      const skillLevels = [...o.skillLevels] as [number, number, number]
      skillLevels[idx]++
      return incMetric({ ...d, resources: spend(d, d.resources, c), owned: { ...d.owned, [id]: { ...o, skillLevels } } }, 'upgrades')
    }),

    setFormation: (pos, slot, id) => update(d => {
      const front = [...d.formation.front]; const back = [...d.formation.back]
      const arr = pos === 'front' ? front : back
      const prev = arr[slot]
      if (id && prev === id) return d
      if (id) {
        // remove from other slots
        for (let i = 0; i < 3; i++) { if (front[i] === id) front[i] = null; if (back[i] === id) back[i] = null }
      }
      arr[slot] = id
      return { ...d, formation: { front, back } }
    }),
    swapFormation: (from, to) => update(d => {
      const front = [...d.formation.front]; const back = [...d.formation.back]
      const a = from.pos === 'front' ? front : back
      const b = to.pos === 'front' ? front : back
      const tmp = a[from.slot]; a[from.slot] = b[to.slot]; b[to.slot] = tmp
      return { ...d, formation: { front, back } }
    }),
    autoFormation: () => update(d => {
      const ids = Object.values(d.owned).map(o => o)
        .sort((a, b) => calcStats(b, d.formation).power - calcStats(a, d.formation).power)
        .slice(0, 6).map(o => o.id)
      const tanks = ids.filter(id => ['防御', '辅助', '治疗'].includes(BY_ID[id]?.role || ''))
      const dps = ids.filter(id => !tanks.includes(id))
      const front: (string | null)[] = [...tanks, ...dps].slice(0, 3)
      const back: (string | null)[] = [...tanks, ...dps].slice(3, 6)
      while (front.length < 3) front.push(null)
      while (back.length < 3) back.push(null)
      return { ...d, formation: { front, back } }
    }),

    claimSignIn: () => update(d => {
      const day = d.signIn.length
      if (day >= 7) { set({ toast: '今日已签到' }); return d }
      const r = SIGN_IN_REWARDS[day]
      const gain: Partial<Resources> = { diamond: r.diamond, gold: r.gold, summonTicket: r.summonTicket, advancedTicket: r.advancedTicket, ringStone: r.ringStone, boneStone: r.boneStone, soulCoin: r.soulCoin, expPotion: r.expPotion }
      const owned = { ...d.owned }
      if (r.shards) Object.entries(r.shards).forEach(([id, n]) => {
        if (owned[id]) owned[id] = { ...owned[id], shards: owned[id].shards + n }
      })
      set({ toast: `第 ${day + 1} 天签到奖励已领取` })
      return { ...d, signIn: [...d.signIn, day + 1], resources: addRes(d.resources, gain), owned }
    }),
    claimSevenDay: id => update(d => {
      const g = SEVEN_DAY_GOALS.find(x => x.id === id)
      if (!g || !d.sevenDay[id] || d.sevenDayClaimed[id]) { set({ toast: '目标尚未达成或已领取' }); return d }
      return { ...d, sevenDayClaimed: { ...d.sevenDayClaimed, [id]: true }, resources: addRes(d.resources, g.reward) }
    }),
    claimDailyQuest: id => update(d => {
      const q = DAILY_QUESTS.find(x => x.id === id)
      const p = d.dailyQuests[id]
      if (!q || !p || p.progress < q.target || p.claimed) { set({ toast: '任务未完成或已领取' }); return d }
      return { ...d, dailyQuests: { ...d.dailyQuests, [id]: { ...p, claimed: true } }, resources: addRes(d.resources, q.reward) }
    }),
    claimIdle: () => update(d => {
      const mins = Math.min(480, Math.max(0, Math.floor((Date.now() - d.idleLast) / 60000)))
      if (mins < 1) { set({ toast: '挂机收益不足 1 分钟' }); return d }
      const chapter = Math.max(1, Math.max(...Object.keys(d.campaign).map(k => Number(k.split('-')[0])), 1))
      const gain: Partial<Resources> = {
        gold: mins * (110 + chapter * 45),
        expPotion: Math.floor(mins / 4) * (1 + Math.floor(chapter / 2)),
        ringStone: Math.floor(mins / 8),
      }
      set({ toast: `领取了 ${mins} 分钟挂机收益` })
      return incMetric({ ...d, idleLast: Date.now(), resources: addRes(d.resources, gain) }, 'idle')
    }),
    claimMail: id => update(d => {
      const m = d.mail.find(x => x.id === id)
      if (!m || m.claimed) return d
      set({ toast: m.special === 'infinite' ? '草莓熊送了你无限货币！所有消费不再扣除' : '邮件奖励已领取' })
      return {
        ...d,
        infiniteCurrency: d.infiniteCurrency || m.special === 'infinite',
        mail: d.mail.map(x => x.id === id ? { ...x, read: true, claimed: true } : x),
        resources: addRes(d.resources, m.rewards || {}),
      }
    }),
    readMail: id => update(d => ({ ...d, mail: d.mail.map(x => x.id === id ? { ...x, read: true } : x) })),
    buyShop: id => update(d => {
      const item = SHOP_ITEMS.find(x => x.id === id)
      if (!item) return d
      if ((d.shopBought[id] || 0) >= item.limit) { set({ toast: '已达每日限购' }); return d }
      if (!d.infiniteCurrency && d.resources[item.currency as keyof Resources] < item.price) { set({ toast: '货币不足' }); return d }
      const gain: Partial<Resources> = {}
      if (id === 's_summon') gain.summonTicket = 1
      if (id === 's_adv') gain.advancedTicket = 1
      if (id === 's_exp') gain.expPotion = 20
      if (id === 's_ring') gain.ringStone = 10
      if (id === 's_bone') gain.boneStone = 10
      if (id === 's_stamina') gain.stamina = 60
      if (id === 's_act_exp') gain.expPotion = 30
      if (id === 's_act_ticket') gain.advancedTicket = 1
      return {
        ...d,
        resources: addRes(spend(d, d.resources, { [item.currency]: item.price }), gain),
        shopBought: { ...d.shopBought, [id]: (d.shopBought[id] || 0) + 1 },
      }
    }),

    sweepDungeon: (key, tier) => update(d => {
      if (!d.dungeons[`${key}-${tier}`]) { set({ toast: '首次通关需手动挑战' }); return d }
      const cost = [10, 15, 20][tier - 1]
      if (!d.infiniteCurrency && d.resources.stamina < cost) { set({ toast: '体力不足' }); return d }
      const rep = makeBattleRewards({ kind: 'dungeon', key, tier }, true, false)
      set({ toast: '扫荡完成' })
      return { ...d, resources: addRes(spend(d, d.resources, { stamina: cost }), rep) }
    }),
    claimChapterChest: (chapter, need) => update(d => {
      const key = `${chapter}-${need}`
      if (d.chapterChests[key]) return d
      const stars = STAGES.filter(s => s.chapter === chapter).reduce((a, s) => a + (d.campaign[s.key]?.stars || 0), 0)
      if (stars < need) { set({ toast: `章节星数不足 ${need}` }); return d }
      const reward = need === 10 ? { diamond: 150 } : need === 20 ? { diamond: 300 } : { advancedTicket: 2, diamond: 400 }
      set({ toast: '星级宝箱已领取' })
      return { ...d, chapterChests: { ...d.chapterChests, [key]: true }, resources: addRes(d.resources, reward) }
    }),
    claimBossReward: (bossId, tier) => update(d => {
      const key = `${bossId}-${tier}`
      if (d.bossRewardClaimed[key]) { set({ toast: '已领取' }); return d }
      const need = [10000, 60000, 180000][tier - 1]
      if ((d.bossDamage[bossId] || 0) < need) { set({ toast: `伤害需达到 ${need.toLocaleString()}` }); return d }
      const reward: Partial<Resources> = [
        { diamond: 100, ringStone: 10 },
        { diamond: 250, boneStone: 15, soulCoin: 60 },
        { diamond: 500, advancedTicket: 2, boneStone: 30 },
      ][tier - 1]
      set({ toast: 'BOSS 伤害奖励已领取' })
      return { ...d, bossRewardClaimed: { ...d.bossRewardClaimed, [key]: true }, resources: addRes(d.resources, reward) }
    }),

    toggleTestMode: () => {
      const d = get().data
      if (!d.testMode) {
        localStorage.setItem(BACKUP_KEY, JSON.stringify(d))
        const owned: Record<string, Owned> = {}
        CREATURES.forEach(c => { owned[c.id] = makeOwned(c.id, true) })
        const campaign: SaveData['campaign'] = {}
        STAGES.forEach(s => { campaign[s.key] = { stars: 3, clears: 1 } })
        const next: SaveData = {
          ...d, testMode: true, owned, campaign, towerFloor: 50,
          resources: {
            gold: 9999999, diamond: 999999, stamina: 9999, soulCoin: 99999,
            expPotion: 99999, ringStone: 99999, boneStone: 99999,
            summonTicket: 999, advancedTicket: 999, activityCoin: 99999,
          },
          formation: { front: ['384', '150', '382'], back: ['383', '250', '6'] },
          arenaRank: 1, arenaPoints: 5000,
        }
        persist(next); set({ data: next, toast: '全解锁测试模式已开启' })
      } else {
        const backup = localStorage.getItem(BACKUP_KEY)
        const next = backup ? JSON.parse(backup) as SaveData : freshSave()
        persist(next); set({ data: next, toast: '已恢复正式存档' })
      }
    },
    toggleInfiniteCurrency: () => update(d => {
      set({ toast: d.infiniteCurrency ? '已关闭无限补给，回到真实节奏' : '草莓熊祝福生效：所有货币无限使用！' })
      return { ...d, infiniteCurrency: !d.infiniteCurrency }
    }),
    refillStamina: () => update(d => {
      set({ toast: '活力已补满！' })
      return { ...d, resources: { ...d.resources, stamina: Math.max(d.resources.stamina, 9999) } }
    }),
    resetSave: () => {
      const n = freshSave()
      persist(n); localStorage.removeItem(BACKUP_KEY)
      set({ data: n, battle: null, battleResult: null, screen: 'home', toast: '存档已重置' })
    },
    setSetting: (k, v) => update(d => ({ ...d, settings: { ...d.settings, [k]: v } })),
    setBgmPlaying: v => set({ bgmPlaying: v }),
  }
})

function DungeonLevel(tier: number) { return [12, 38, 70][tier - 1] || 12 }

function finishBattle(
  get: () => GameStore,
  set: (p: Partial<GameStore>) => void,
  incMetric: (d: SaveData, m: keyof SaveData['stats'], n?: number) => SaveData,
) {
  const b = get().battle
  if (!b || b.status === 'running') return
  const d = normalizeDaily(get().data)
  const victory = b.status === 'victory'
  const source = b.source
  const firstClear = victory && source.kind === 'campaign' && !d.campaign[`${source.chapter}-${source.stage}`]
  const rewards = makeBattleRewards(source, victory, firstClear)
  let stars = 0
  if (victory) {
    const alive = b.units.filter(u => u.side === 'ally' && u.alive).length
    stars = alive === 6 ? 3 : alive >= 4 ? 2 : 1
  }
  let damage = 0
  if (source.kind === 'boss') {
    const boss = b.units.find(u => u.side === 'enemy' && u.pos === 'front' && u.slot === 0)
    if (boss) damage = Math.max(0, boss.maxHp - boss.hp)
  }
  let next: SaveData = { ...d, resources: addRes(d.resources, rewards) }
  if (victory) {
    next.stats = { ...next.stats, wins: next.stats.wins + 1 }
    if (source.kind === 'campaign') {
      const key = `${source.chapter}-${source.stage}`
      const prev = d.campaign[key] || { stars: 0, clears: 0 }
      next.campaign = { ...d.campaign, [key]: { stars: Math.max(prev.stars, stars), clears: prev.clears + 1 } }
      next = incMetric(next, 'stages')
    } else if (source.kind === 'dungeon') {
      const key = `${source.key}-${source.tier}`
      next.dungeons = { ...d.dungeons, [key]: (d.dungeons[key] || 0) + 1 }
    } else if (source.kind === 'tower') {
      next.towerFloor = Math.max(d.towerFloor, source.floor)
      next = incMetric(next, 'tower')
    } else if (source.kind === 'boss') {
      next.bossDamage = { ...d.bossDamage, [source.bossId]: Math.max(d.bossDamage[source.bossId] || 0, damage) }
      next = incMetric(next, 'boss')
    } else if (source.kind === 'arena') {
      next.arenaAttempts = Math.max(0, d.arenaAttempts - 1)
      next.arenaPoints = Math.max(0, d.arenaPoints + 30)
      next.arenaRank = Math.max(1, 1000 - Math.floor(next.arenaPoints / 8))
      next.arenaWins = d.arenaWins + 1
      next = incMetric(next, 'arena')
    }
  } else if (source.kind === 'arena') {
    next.arenaAttempts = Math.max(0, d.arenaAttempts - 1)
    next.arenaPoints = Math.max(0, d.arenaPoints - 8)
    next.arenaRank = Math.max(1, 1000 - Math.floor(next.arenaPoints / 8))
    next = incMetric(next, 'arena')
  } else if (source.kind === 'boss') {
    next.bossDamage = { ...d.bossDamage, [source.bossId]: Math.max(d.bossDamage[source.bossId] || 0, damage) }
    next = incMetric(next, 'boss')
  }
  persist(next)
  set({ data: next, battleResult: { rewards, stars, firstClear, damage: source.kind === 'boss' ? damage : undefined } })
}
