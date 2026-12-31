import creaturesJson from './creatures.json'
import type { Creature, Faction, MailItem, QuestDef, Rarity, Role, StageInfo, BattleRewards } from '../types'

export const CREATURES = creaturesJson as Creature[]
export const BY_ID: Record<string, Creature> = Object.fromEntries(CREATURES.map(c => [c.id, c]))

export const RARITY_COLOR: Record<Rarity, string> = {
  R: '#7dd3fc', SR: '#c084fc', SSR: '#fbbf24', UR: '#fb7185',
}
export const RARITY_BG: Record<Rarity, string> = {
  R: 'rgba(56,189,248,.14)', SR: 'rgba(168,85,247,.16)', SSR: 'rgba(251,191,36,.16)', UR: 'rgba(251,113,133,.18)',
}
export const FACTION_COLOR: Record<Faction, string> = {
  火: '#ff7043', 水: '#38bdf8', 草: '#4ade80', 雷: '#facc15',
  冰: '#67e8f9', 星灵: '#d8b4fe', 暗影: '#a78bfa', 龙武: '#fb923c',
}
export const ROLE_COLOR: Record<Role, string> = {
  强攻: '#f87171', 敏攻: '#fbbf24', 控制: '#a78bfa', 辅助: '#4ade80', 防御: '#60a5fa', 治疗: '#34d399',
}

export const CHAPTERS = [
  { id: 1, name: '第一章 · 星落平原', bg: 'battle_bg_forest', theme: '草', desc: '灵兽苏醒之地，初级魂兽盘踞。' },
  { id: 2, name: '第二章 · 炽炎峡谷', bg: 'battle_bg_0', theme: '火', desc: '熔岩与烈焰交织，火系魂兽的领地。' },
  { id: 3, name: '第三章 · 潮汐海湾', bg: 'battle_bg_1', theme: '水', desc: '潮汐涌动，深海灵兽在此栖息。' },
  { id: 4, name: '第四章 · 霜雪之境', bg: 'battle_bg_ice', theme: '冰', desc: '极寒凝魂，冰封的远古战场。' },
  { id: 5, name: '第五章 · 沙海遗迹', bg: 'battle_bg_sand', theme: '龙武', desc: '失落文明之下，魂骨沉睡。' },
  { id: 6, name: '第六章 · 魂域圣殿', bg: 'battle_bg_2', theme: '星灵', desc: '神级灵兽守望的终极试炼。' },
]

const R_IDS = CREATURES.filter(c => c.rarity === 'R').map(c => c.id)
const SR_IDS = CREATURES.filter(c => c.rarity === 'SR').map(c => c.id)
const SSR_IDS = CREATURES.filter(c => c.rarity === 'SSR').map(c => c.id)
const UR_IDS = CREATURES.filter(c => c.rarity === 'UR').map(c => c.id)

function pick<T>(arr: T[], seed: number, n: number): T[] {
  const out: T[] = []
  let s = seed >>> 0
  for (let i = 0; i < n; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    out.push(arr[s % arr.length])
  }
  return out
}

function reward(scale: number, first = false): BattleRewards {
  return {
    gold: Math.round((260 + scale * 140) * (first ? 2.5 : 1)),
    expPotion: Math.round((2 + scale * 1.2) * (first ? 2 : 1)),
    soulCoin: Math.round((4 + scale * 2) * (first ? 3 : 1)),
    ringStone: Math.round((2 + scale * 1.5) * (first ? 2 : 1)),
    boneStone: Math.round((1 + scale * 1.1) * (first ? 2 : 1)),
    diamond: first ? 40 + scale * 8 : 0,
    activityCoin: Math.round(6 + scale * 2),
  }
}

export const STAGES: StageInfo[] = (() => {
  const list: StageInfo[] = []
  for (let ch = 1; ch <= 6; ch++) {
    const chapter = CHAPTERS[ch - 1]
    for (let st = 1; st <= 10; st++) {
      const idx = (ch - 1) * 10 + st
      const type: StageInfo['type'] = st === 10 ? 'boss' : st === 5 ? 'elite' : 'normal'
      const level = 1 + Math.floor(idx * 0.85)
      const pool = ch === 1 ? R_IDS : ch === 2 ? [...R_IDS, ...SR_IDS] : ch <= 4 ? [...R_IDS, ...SR_IDS, ...SSR_IDS] : [...SR_IDS, ...SSR_IDS, ...UR_IDS]
      const count = st <= 3 ? 3 : st <= 7 ? 4 : 5
      const ids = pick(pool, idx * 7919 + ch * 131, count)
      if (type === 'boss') ids[0] = ch >= 5 ? UR_IDS[(ch - 5) % UR_IDS.length] : ch >= 2 ? SSR_IDS[(ch * 3) % SSR_IDS.length] : SR_IDS[2]
      if (type === 'elite') ids[0] = ch >= 3 ? SSR_IDS[(ch + 2) % SSR_IDS.length] : SR_IDS[(ch + 2) % SR_IDS.length]
      const enemies = ids.map((id, i) => ({
        id,
        pos: (i < 3 ? 'front' : 'back') as 'front' | 'back',
        star: 1 + Math.floor(ch / 3) + (type === 'boss' ? 2 : type === 'elite' ? 1 : 0),
      }))
      const scale = idx
      const first = reward(scale, true)
      const repeat = reward(scale, false)
      if (type === 'elite') { first.diamond += 60; first.boneStone += 6 }
      if (type === 'boss') { first.diamond += 120; first.summonTicket = 1 }
      list.push({
        chapter: ch, stage: st, key: `${ch}-${st}`,
        name: `${chapter.name.split('·')[1].trim()} ${st}`,
        type, bg: chapter.bg, level, enemies, firstReward: first, repeatReward: repeat,
        power: Math.round(1800 + idx * 920 + (type === 'boss' ? 5500 : type === 'elite' ? 2200 : 0)),
      })
    }
  }
  return list
})()

export const STAGE_BY_KEY: Record<string, StageInfo> = Object.fromEntries(STAGES.map(s => [s.key, s]))

export const DUNGEONS = [
  { key: 'gold', name: '金币秘境', desc: '产出大量魂币，用于升级与技能', bg: 'battle_bg_sand', icon: '🪙', color: '#fbbf24', pool: R_IDS },
  { key: 'exp', name: '经验试炼', desc: '产出魂力药剂，快速提升等级', bg: 'battle_bg_forest', icon: '✨', color: '#4ade80', pool: [...R_IDS, ...SR_IDS] },
  { key: 'ring', name: '魂环秘境', desc: '产出魂环石，强化万年魂环', bg: 'battle_bg_0', icon: '💍', color: '#c084fc', pool: SR_IDS },
  { key: 'bone', name: '魂骨秘境', desc: '产出魂骨石，激活外附魂骨', bg: 'battle_bg_ice', icon: '🦴', color: '#38bdf8', pool: SSR_IDS },
]

export const DUNGEON_TIERS = [
  { tier: 1, name: '普通', level: 10, stamina: 10, mult: 1 },
  { tier: 2, name: '困难', level: 35, stamina: 15, mult: 2.2 },
  { tier: 3, name: '噩梦', level: 65, stamina: 20, mult: 4.5 },
]

export function dungeonEnemies(key: string, tier: number) {
  const def = DUNGEONS.find(d => d.key === key)!
  const t = DUNGEON_TIERS[tier - 1]
  const ids = pick(def.pool, key.length * 977 + tier * 313, 5)
  return ids.map((id, i) => ({ id, pos: (i < 3 ? 'front' : 'back') as 'front' | 'back', star: 1 + tier }))
}

export function dungeonRewards(key: string, tier: number): BattleRewards {
  const t = DUNGEON_TIERS[tier - 1]
  const base: BattleRewards = {
    gold: 0, expPotion: 0, soulCoin: 8 * t.mult, ringStone: 3 * t.mult,
    boneStone: 2 * t.mult, diamond: 0, activityCoin: 10 * t.mult,
  }
  if (key === 'gold') base.gold = 1800 * t.mult
  if (key === 'exp') base.expPotion = 14 * t.mult
  if (key === 'ring') base.ringStone = 16 * t.mult
  if (key === 'bone') base.boneStone = 12 * t.mult
  base.gold += 300 * t.mult
  return base
}

export function towerEnemies(floor: number) {
  const pool = floor < 10 ? [...R_IDS, ...SR_IDS] : floor < 25 ? [...SR_IDS, ...SSR_IDS] : [...SSR_IDS, ...UR_IDS]
  const seed = floor * 104729
  const ids = pick(pool, seed, floor % 5 === 0 ? 6 : 5)
  if (floor % 10 === 0) ids[0] = UR_IDS[Math.floor(floor / 10) % UR_IDS.length]
  return ids.map((id, i) => ({ id, pos: (i < 3 ? 'front' : 'back') as 'front' | 'back', star: 1 + Math.floor(floor / 15) }))
}

export function towerLevel(floor: number) { return 8 + floor * 2 }
export function towerRewards(floor: number): BattleRewards {
  const bonus = floor % 10 === 0
  return {
    gold: Math.round(300 + floor * 90), expPotion: Math.round(3 + floor * 0.4),
    soulCoin: 8 + floor, ringStone: 3 + Math.floor(floor / 3), boneStone: 2 + Math.floor(floor / 4),
    diamond: bonus ? 100 : 0, activityCoin: 10 + floor,
    shards: bonus ? { [UR_IDS[Math.floor(floor / 10) % UR_IDS.length]]: 5 } : undefined,
  }
}

export const WORLD_BOSSES = [
  { id: 'boss_garuda', name: '烈空坐 · 苍穹之主', level: 45, bg: 'battle_bg_2', desc: '撕裂魂域苍穹的远古龙神，全服共同挑战。' },
  { id: 'boss_groudon', name: '固拉多 · 大地之怒', level: 55, bg: 'battle_bg_sand', desc: '沉睡于地脉深处的创世巨兽。' },
  { id: 'boss_kyogre', name: '盖欧卡 · 沧海之灵', level: 65, bg: 'battle_bg_1', desc: '掀起灭世巨浪的深海霸主。' },
  { id: 'boss_mewtwo', name: '超梦 · 念力终焉', level: 75, bg: 'battle_bg_ice', desc: '魂力凝成的究极生命体。' },
]

export function bossEnemies(bossId: string) {
  const b = WORLD_BOSSES.find(x => x.id === bossId)!
  const id = b.name.startsWith('烈空坐') ? '384' : b.name.startsWith('固拉多') ? '382' : b.name.startsWith('盖欧卡') ? '383' : '150'
  const guards = pick([...SSR_IDS, ...UR_IDS], b.level * 37, 5)
  return [{ id, pos: 'front' as const, star: 4 }, ...guards.map((gid, i) => ({ id: gid, pos: (i < 2 ? 'front' : 'back') as 'front' | 'back', star: 3 }))]
}

export const SIGN_IN_REWARDS = [
  { day: 1, diamond: 200, summonTicket: 2 }, { day: 2, gold: 5000, expPotion: 20 },
  { day: 3, diamond: 300, ringStone: 20 }, { day: 4, soulCoin: 100, boneStone: 12 },
  { day: 5, diamond: 400, advancedTicket: 1 }, { day: 6, gold: 12000, expPotion: 40 },
  { day: 7, diamond: 800, summonTicket: 5, shards: { '6': 20 } },
]

export const SEVEN_DAY_GOALS = [
  { id: 'd1', day: 1, title: '初入魂域', desc: '首次通关 3 关主线', metric: 'stages', target: 3, reward: { diamond: 200, summonTicket: 2 } },
  { id: 'd2', day: 2, title: '灵兽召唤', desc: '累计召唤 10 次', metric: 'summon', target: 10, reward: { diamond: 300, advancedTicket: 1 } },
  { id: 'd3', day: 3, title: '魂力淬炼', desc: '升级灵兽 5 次', metric: 'upgrade', target: 5, reward: { gold: 8000, ringStone: 20 } },
  { id: 'd4', day: 4, title: '试锋竞技', desc: '竞技场获胜 2 次', metric: 'arena', target: 2, reward: { diamond: 300, soulCoin: 60 } },
  { id: 'd5', day: 5, title: '登塔问道', desc: '魂塔通过 5 层', metric: 'tower', target: 5, reward: { diamond: 400, boneStone: 15 } },
  { id: 'd6', day: 6, title: '讨伐魂兽', desc: '挑战世界 BOSS 2 次', metric: 'boss', target: 2, reward: { diamond: 400, ringStone: 30 } },
  { id: 'd7', day: 7, title: '魂域霸主', desc: '主线通关 20 关', metric: 'stages', target: 20, reward: { diamond: 800, advancedTicket: 3 } },
]

export const DAILY_QUESTS: QuestDef[] = [
  { id: 'q_stage', title: '推图历练', desc: '通关主线 3 次', target: 3, metric: 'stages', reward: { diamond: 100, gold: 3000 } },
  { id: 'q_summon', title: '魂契召唤', desc: '进行 1 次召唤', target: 1, metric: 'summon', reward: { diamond: 80, summonTicket: 1 } },
  { id: 'q_upgrade', title: '魂力培养', desc: '强化灵兽 3 次', target: 3, metric: 'upgrade', reward: { expPotion: 15, ringStone: 10 } },
  { id: 'q_arena', title: '竞技争锋', desc: '竞技场挑战 1 次', target: 1, metric: 'arena', reward: { diamond: 80, soulCoin: 30 } },
  { id: 'q_idle', title: '领取挂机', desc: '领取 1 次挂机收益', target: 1, metric: 'idle', reward: { diamond: 60, gold: 2000 } },
]

export const SHOP_ITEMS = [
  { id: 's_summon', name: '普通召唤券', icon: '🎟️', currency: 'diamond', price: 160, limit: 5, desc: '普通魂契召唤 1 次' },
  { id: 's_adv', name: '高级召唤券', icon: '💎', currency: 'diamond', price: 280, limit: 3, desc: '限定 UP 池召唤 1 次' },
  { id: 's_exp', name: '魂力药剂 ×20', icon: '✨', currency: 'gold', price: 2500, limit: 10, desc: '升级灵兽必备' },
  { id: 's_ring', name: '魂环石 ×10', icon: '💍', currency: 'soulCoin', price: 60, limit: 8, desc: '强化魂环' },
  { id: 's_bone', name: '魂骨石 ×10', icon: '🦴', currency: 'soulCoin', price: 60, limit: 8, desc: '强化魂骨' },
  { id: 's_stamina', name: '魂力丹 ×60', icon: '⚡', currency: 'diamond', price: 60, limit: 5, desc: '恢复 60 点体力' },
  { id: 's_act_exp', name: '魂力药剂 ×30', icon: '✨', currency: 'activityCoin', price: 120, limit: 5, desc: '活动兑换' },
  { id: 's_act_ticket', name: '高级召唤券', icon: '💎', currency: 'activityCoin', price: 400, limit: 2, desc: '活动兑换' },
]

export const INITIAL_MAIL: MailItem[] = [
  {
    id: 'strawberry_bear',
    title: '【草莓熊】草莓味的无限礼袋',
    body: '嘿嘿，我是草莓熊！闻到了吗？这袋刚摘的草莓金币送你啦～从现在起，魂币、钻石、体力、召唤券……所有货币都用不完，随便抽、随便升星，和灵兽们痛痛快快玩吧！',
    time: '开服', sender: '草莓熊', avatar: '/assets/ui/strawberry-bear.png', special: 'infinite',
    rewards: { diamond: 9999, gold: 999999, summonTicket: 30, advancedTicket: 10, expPotion: 999, ringStone: 999, boneStone: 999, soulCoin: 9999, stamina: 9999, activityCoin: 9999 },
    read: false, claimed: false,
  },
  {
    id: 'welcome', title: '【系统】魂域启程礼', body: '欢迎来到灵兽觉醒！赠送 10 连召唤券、钻石与起始灵兽资源，愿你在魂域所向披靡。',
    time: '开服', rewards: { diamond: 1200, summonTicket: 10, advancedTicket: 3, gold: 10000 }, read: false, claimed: false,
  },
  {
    id: 'notice', title: '【公告】魂环与魂骨系统', body: '每只灵兽可装配 6 枚魂环与 6 块魂骨。魂环通过秘境获取魂环石强化，魂骨可通过魂骨秘境与爬塔获得。',
    time: '开服', read: false, claimed: false,
  },
  {
    id: 'testmode', title: '【提示】全解锁测试模式', body: '设置中可开启「全解锁测试模式」，一键解锁全部 50 只灵兽、满级满星与海量资源，方便直接体验战斗与全部活动。',
    time: '开服', read: false, claimed: false,
  },
]

export const UP_BANNER = { creatureId: '384', name: '烈空坐', feature: '限定 UP · 苍穹龙神', rate: 0.035 }
