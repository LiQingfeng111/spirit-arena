import { BY_ID, CREATURES, FACTION_COLOR } from '../data/content'
import type { Creature, Faction, FormationSlots, Owned, Resources, UnitStats } from '../types'

export const RING_NAMES = ['百年', '千年', '万年', '万年', '十万年', '神级']
export const BONE_NAMES = ['头骨', '躯干骨', '左臂骨', '右臂骨', '左腿骨', '外附魂骨']

export function maxLevel(breakthrough: number) { return 20 + breakthrough * 20 }
export function maxStar(rarity: Creature['rarity']) { return rarity === 'UR' ? 6 : 5 }

export function makeOwned(id: string, testMode = false): Owned {
  const c = BY_ID[id]
  if (!c) throw new Error('unknown creature ' + id)
  const star = testMode ? maxStar(c.rarity) : 1
  return {
    id, level: testMode ? 100 : 1, star, breakthrough: testMode ? 4 : 0, exp: 0,
    rings: Array(6).fill(testMode ? 10 : 0),
    bones: Array(6).fill(testMode ? 10 : 0),
    skillLevels: testMode ? [5, 5, 5] : [1, 1, 1],
    shards: 0,
  }
}

export function calcStats(o: Owned, formation?: FormationSlots): UnitStats {
  const c = BY_ID[o.id]
  const b = c.base
  const lvMul = 1 + (o.level - 1) * 0.036
  const btMul = 1 + o.breakthrough * 0.14
  const starMul = 1 + (o.star - 1) * 0.16
  let ringHp = 0, ringAtk = 0, ringDef = 0, ringSpd = 0
  o.rings.forEach((lv, i) => {
    ringHp += lv * (70 + i * 28)
    ringAtk += lv * (14 + i * 6)
    ringDef += lv * (10 + i * 4)
    ringSpd += lv * (2 + i)
  })
  let boneHp = 0, boneAtk = 0, boneDef = 0, boneSpd = 0
  o.bones.forEach((lv, i) => {
    boneHp += lv * 55
    boneAtk += lv * (12 + i * 3)
    boneDef += lv * (9 + i * 2)
    boneSpd += lv * (i === 5 ? 5 : 2)
  })
  let bondAtk = 1, bondHp = 1
  if (formation) {
    const ids = [...formation.front, ...formation.back].filter(Boolean) as string[]
    const factions = ids.map(id => BY_ID[id]?.faction).filter(Boolean) as Faction[]
    const counts = factions.reduce<Record<string, number>>((acc, f) => { acc[f] = (acc[f] || 0) + 1; return acc }, {})
    const same = counts[c.faction] || 0
    if (same >= 2) bondAtk += 0.08
    if (same >= 3) bondAtk += 0.12
    const distinct = Object.keys(counts).length
    if (distinct >= 4) bondHp += 0.10
    if (distinct >= 6) bondHp += 0.10
  }
  const hp = Math.round((b.hp * lvMul * btMul * starMul + ringHp + boneHp) * bondHp)
  const atk = Math.round((b.atk * lvMul * btMul * starMul + ringAtk + boneAtk) * bondAtk)
  const def = Math.round((b.def * lvMul * btMul * starMul + ringDef + boneDef))
  const spd = Math.round(b.spd * (1 + o.breakthrough * 0.03) + ringSpd + boneSpd)
  return { hp, atk, def, spd, power: Math.round(hp * 0.45 + atk * 3.4 + def * 2.2 + spd * 2.5 + (o.rings.reduce((a, b) => a + b, 0) + o.bones.reduce((a, b) => a + b, 0)) * 55) }
}

export function levelUpCost(o: Owned) {
  return { gold: Math.round(180 + o.level * 110), expPotion: Math.ceil(1 + o.level / 8) }
}
export function breakthroughCost(o: Owned) {
  return { gold: 3000 + o.breakthrough * 4500, soulCoin: 40 + o.breakthrough * 50, shard: o.id }
}
export function starUpShards(o: Owned) {
  const r = BY_ID[o.id].rarity
  return [0, 10, 20, 35, 60, 100][o.star] * (r === 'UR' ? 1.5 : 1)
}
export function ringUpCost(slot: number, lv: number) {
  return { gold: 300 + slot * 160 + lv * 220, ringStone: 4 + slot * 2 + lv * 3 }
}
export function boneUpCost(lv: number) {
  return { gold: 500 + lv * 260, boneStone: 5 + lv * 4 }
}
export function skillUpCost(lv: number) {
  return { gold: 900 + lv * 1200, soulCoin: 12 + lv * 15 }
}

export function emptyResources(): Resources {
  return {
    gold: 12000, diamond: 1600, stamina: 120, soulCoin: 120, expPotion: 60,
    ringStone: 40, boneStone: 24, summonTicket: 10, advancedTicket: 3, activityCoin: 0,
  }
}

export function canPay(res: Resources, cost: Partial<Resources>) {
  return Object.entries(cost).every(([k, v]) => (res[k as keyof Resources] ?? 0) >= (v ?? 0))
}
export function pay(res: Resources, cost: Partial<Resources>): Resources {
  const next = { ...res }
  for (const [k, v] of Object.entries(cost)) next[k as keyof Resources] -= v ?? 0
  return next
}
export function addRes(res: Resources, gain: Partial<Resources>): Resources {
  const next = { ...res }
  for (const [k, v] of Object.entries(gain)) next[k as keyof Resources] = (next[k as keyof Resources] ?? 0) + (v ?? 0)
  return next
}

export function factionBondText(formation: FormationSlots): string[] {
  const ids = [...formation.front, ...formation.back].filter(Boolean) as string[]
  const counts = ids.map(id => BY_ID[id]?.faction).filter(Boolean).reduce<Record<string, number>>((a, f) => { a[f] = (a[f] || 0) + 1; return a }, {})
  const out: string[] = []
  Object.entries(counts).forEach(([f, n]) => {
    if (n >= 2) out.push(`${f}系 ${n} 人：攻击 +${n >= 3 ? 20 : 8}%`)
  })
  const distinct = Object.keys(counts).length
  if (distinct >= 4) out.push(`多元阵容 ${distinct} 系：生命 +${distinct >= 6 ? 20 : 10}%`)
  return out
}

export function randomEnemyStats(id: string, level: number, star: number) {
  const c = BY_ID[id] ?? CREATURES[0]
  const o = makeOwned(id)
  o.level = Math.min(100, level)
  o.star = Math.min(6, star)
  o.breakthrough = Math.min(4, Math.floor(level / 20))
  o.rings = Array(6).fill(Math.min(10, Math.floor(level / 9)))
  o.bones = Array(6).fill(Math.min(10, Math.floor(level / 10)))
  const s = calcStats(o)
  // Enemy units are tuned slightly below player equivalents so campaign progression stays approachable
  return { hp: Math.round(s.hp * 0.85), atk: Math.round(s.atk * 0.72), def: Math.round(s.def * 0.85), spd: Math.round(s.spd * 0.95), power: Math.round(s.power * 0.8) }
}
