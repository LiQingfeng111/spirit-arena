import { BY_ID, STAGE_BY_KEY, dungeonRewards, towerRewards } from '../data/content'
import type { BattleRewards, BattleSource, BattleState, BattleUnit, FormationSlots, Owned } from '../types'
import { calcStats, makeOwned, randomEnemyStats } from './progression'

const ATB_MAX = 1000
let floatSeq = 1

function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)) }
function rnd(a: number, b: number) { return a + Math.random() * (b - a) }

function makeUnit(id: string, side: 'ally' | 'enemy', pos: 'front' | 'back', slot: number, stats: { hp: number; atk: number; def: number; spd: number }, level: number, star: number, owned?: Owned): BattleUnit {
  const c = BY_ID[id]
  return {
    uid: `${side}-${pos}-${slot}-${id}`, id, side, pos, slot,
    name: c.name, art: c.art, rarity: c.rarity, role: c.role, faction: c.faction,
    hp: stats.hp, maxHp: stats.hp, atk: stats.atk, def: stats.def, spd: stats.spd,
    energy: owned ? 35 : 25, atb: rnd(0, 260), alive: true, buffs: {}, shield: 0, level, star,
  }
}

export function createBattle(
  formation: FormationSlots,
  owned: Record<string, Owned>,
  enemies: { id: string; pos: 'front' | 'back'; star: number }[],
  level: number,
  source: BattleSource,
  speed: 1 | 2 | 3 = 1,
  auto = false,
): BattleState {
  const units: BattleUnit[] = []
  formation.front.forEach((id, slot) => {
    if (id && owned[id]) {
      const o = owned[id]
      units.push(makeUnit(id, 'ally', 'front', slot, calcStats(o, formation), o.level, o.star, o))
    }
  })
  formation.back.forEach((id, slot) => {
    if (id && owned[id]) {
      const o = owned[id]
      units.push(makeUnit(id, 'ally', 'back', slot, calcStats(o, formation), o.level, o.star, o))
    }
  })
  enemies.forEach((e, i) => {
    const s = randomEnemyStats(e.id, level, e.star)
    units.push(makeUnit(e.id, 'enemy', e.pos, i, s, level, e.star))
  })
  return {
    units, round: 1, status: 'running',
    log: ['战斗开始！灵兽魂力共鸣。'], activeUid: null, speed, auto, source,
    turns: 0, floats: [], hitUid: null,
  }
}

export function aliveUnits(state: BattleState, side: 'ally' | 'enemy') {
  return state.units.filter(u => u.side === side && u.alive)
}

function effAtk(u: BattleUnit) { return u.atk * (1 + (u.buffs.atkUp || 0)) * (u.buffs.atkDown ? 0.75 : 1) }
function effDef(u: BattleUnit) { return u.def * (1 + (u.buffs.defUp || 0)) * (u.buffs.armorBreak ? 0.78 : 1) * (u.buffs.defDown ? 0.8 : 1) }
function effSpd(u: BattleUnit) { return u.spd * (1 + (u.buffs.spdUp || 0)) * (u.buffs.slow ? 0.82 : 1) }

function pushFloat(s: BattleState, uid: string, text: string, kind: 'dmg' | 'heal' | 'crit' | 'buff' | 'miss') {
  s.floats.push({ uid, text, kind, seq: floatSeq++ })
  if (s.floats.length > 24) s.floats.splice(0, s.floats.length - 24)
}
function pushLog(s: BattleState, text: string) {
  s.log.push(text)
  if (s.log.length > 36) s.log.splice(0, s.log.length - 36)
}

function applyElement(s: BattleState, actor: BattleUnit, targets: BattleUnit[], skillPower: number) {
  const f = actor.faction
  if (f === '星灵') { actor.energy = clamp(actor.energy + 14, 0, 100); return }
  targets.forEach(t => {
    if (!t.alive) return
    if (f === '火') t.buffs.burn = Math.max(t.buffs.burn || 0, 2)
    if (f === '水') t.buffs.slow = Math.max(t.buffs.slow || 0, 2)
    if (f === '草') t.buffs.poison = Math.max(t.buffs.poison || 0, 2)
    if (f === '龙武') t.buffs.armorBreak = Math.max(t.buffs.armorBreak || 0, 2)
    if (f === '雷' && Math.random() < 0.22) { t.buffs.stun = Math.max(t.buffs.stun || 0, 1); pushLog(s, `${t.name} 被雷电麻痹！`) }
    if (f === '冰' && Math.random() < 0.18) { t.buffs.stun = Math.max(t.buffs.stun || 0, 1); pushLog(s, `${t.name} 被冰封！`) }
    if (f === '暗影') {
      const heal = Math.round(actor.atk * skillPower * 0.25)
      actor.hp = clamp(actor.hp + heal, 0, actor.maxHp)
      pushFloat(s, actor.uid, `+${heal}`, 'heal')
    }
  })
}

function damage(s: BattleState, actor: BattleUnit, target: BattleUnit, mult: number, label = ''): number {
  if (!target.alive) return 0
  const raw = Math.max(1, effAtk(actor) * mult - effDef(target) * 0.42)
  const crit = Math.random() < (0.14 + actor.star * 0.02)
  const dmg = Math.max(1, Math.round(raw * rnd(0.93, 1.07) * (crit ? 1.6 : 1)))
  let remain = dmg
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, remain)
    target.shield -= absorbed
    remain -= absorbed
  }
  target.hp = clamp(target.hp - remain, 0, target.maxHp)
  if (target.hp === 0) {
    target.alive = false
    target.atb = 0
    pushLog(s, `${target.name} 魂力耗尽倒下！`)
  }
  pushFloat(s, target.uid, `${crit ? '暴击 ' : ''}-${dmg}`, crit ? 'crit' : 'dmg')
  s.hitUid = target.uid
  if (label) pushLog(s, `${actor.name} 施展「${label}」，对 ${target.name} 造成 ${dmg} 伤害${crit ? '（暴击）' : ''}`)
  return dmg
}

function healUnit(s: BattleState, target: BattleUnit, amount: number) {
  if (!target.alive) return
  const v = Math.round(amount)
  target.hp = clamp(target.hp + v, 0, target.maxHp)
  pushFloat(s, target.uid, `+${v}`, 'heal')
}

function pickTargets(s: BattleState, actor: BattleUnit, count: number, anyRow = false): BattleUnit[] {
  const foes = aliveUnits(s, actor.side === 'ally' ? 'enemy' : 'ally')
  if (!foes.length) return []
  const front = foes.filter(u => u.pos === 'front')
  const pool = anyRow || front.length === 0 ? foes : front
  const sorted = [...pool].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)
  return sorted.slice(0, count)
}

function tickDots(s: BattleState, u: BattleUnit) {
  if (u.buffs.burn) {
    const d = Math.round(u.maxHp * 0.035)
    u.hp = clamp(u.hp - d, 0, u.maxHp)
    pushFloat(s, u.uid, `-${d}`, 'dmg')
    u.buffs.burn--
    if (u.hp === 0) { u.alive = false; pushLog(s, `${u.name} 被灼烧击败！`) }
  }
  if (u.buffs.poison && u.alive) {
    const d = Math.round(u.maxHp * 0.03)
    u.hp = clamp(u.hp - d, 0, u.maxHp)
    pushFloat(s, u.uid, `-${d}`, 'dmg')
    u.buffs.poison--
    if (u.hp === 0) { u.alive = false; pushLog(s, `${u.name} 中毒倒下！`) }
  }
}

export function skillCost(skillIndex: number) { return skillIndex === 0 ? 0 : skillIndex === 1 ? 50 : 100 }

export function canUseSkill(u: BattleUnit, skillIndex: number) {
  return u.alive && u.energy >= skillCost(skillIndex)
}

export function aiChoose(s: BattleState, u: BattleUnit): { skill: number; target?: string } {
  if (u.buffs.stun) return { skill: -1 }
  if (u.energy >= 100) return { skill: 2 }
  const allies = aliveUnits(s, u.side)
  const foes = aliveUnits(s, u.side === 'ally' ? 'enemy' : 'ally')
  if (u.energy >= 50) {
    if ((u.role === '治疗' || u.role === '辅助') && allies.some(a => a.hp / a.maxHp < 0.65)) return { skill: 1 }
    if (u.role === '控制' || u.role === '防御' || Math.random() < 0.65) return { skill: 1 }
  }
  return { skill: 0 }
}

export function performAction(state: BattleState, uid: string, skillIndex: number, targetUid?: string): BattleState {
  const s: BattleState = { ...state, units: state.units.map(u => ({ ...u, buffs: { ...u.buffs } })), floats: [], hitUid: null }
  const actor = s.units.find(u => u.uid === uid)
  if (!actor || !actor.alive || s.status !== 'running') return s
  if (skillIndex < 0 || !canUseSkill(actor, skillIndex)) skillIndex = 0
  if (actor.buffs.stun) {
    pushLog(s, `${actor.name} 陷入控制，本回合无法行动！`)
    actor.buffs.stun--
    actor.energy = clamp(actor.energy + 20, 0, 100)
    actor.atb = 0
    s.activeUid = null
    s.turns++
    return checkEnd(s)
  }
  const c = BY_ID[actor.id]
  // decay own buffs each action
  for (const k of Object.keys(actor.buffs)) {
    if (k === 'stun' || k === 'burn' || k === 'poison') continue
    actor.buffs[k]--
    if (actor.buffs[k] <= 0) delete actor.buffs[k]
  }
  tickDots(s, actor)
  if (!actor.alive) { s.activeUid = null; return checkEnd(s) }

  const foes = aliveUnits(s, actor.side === 'ally' ? 'enemy' : 'ally')
  const allies = aliveUnits(s, actor.side)
  const chosen = targetUid ? s.units.find(u => u.uid === targetUid && u.alive && u.side !== actor.side) : undefined
  const primary = chosen || pickTargets(s, actor, 1)[0]

  if (skillIndex === 0) {
    if (primary) {
      const label = c.skills.basic
      damage(s, actor, primary, 0.98, label)
      applyElement(s, actor, [primary], 0.98)
    }
    actor.energy = clamp(actor.energy + 28, 0, 100)
  } else if (skillIndex === 1) {
    actor.energy = clamp(actor.energy - 50, 0, 100)
    const label = c.skills.active
    pushLog(s, `${actor.name} 释放魂技「${label}」！`)
    switch (actor.role) {
      case '强攻': {
        const t = chosen || pickTargets(s, actor, 1)[0]
        if (t) { damage(s, actor, t, 1.95, label); applyElement(s, actor, [t], 1.95) }
        actor.buffs.atkUp = 2
        break
      }
      case '敏攻': {
        const ts = pickTargets(s, actor, 2, true)
        ts.forEach(t => { damage(s, actor, t, 1.28, label); applyElement(s, actor, [t], 1.28) })
        actor.buffs.spdUp = 2
        break
      }
      case '控制': {
        const t = chosen || pickTargets(s, actor, 1)[0]
        if (t) {
          damage(s, actor, t, 1.2, label)
          if (Math.random() < 0.72 && t.alive) { t.buffs.stun = 1; pushLog(s, `${t.name} 被控制！`) }
          applyElement(s, actor, [t], 1.2)
        }
        break
      }
      case '辅助': {
        allies.forEach(a => { a.buffs.atkUp = 2; a.energy = clamp(a.energy + 14, 0, 100); pushFloat(s, a.uid, '攻击↑', 'buff') })
        pushLog(s, `全队获得魂力共鸣，攻击提升！`)
        break
      }
      case '防御': {
        allies.forEach(a => { a.shield += Math.round(actor.def * 0.9); pushFloat(s, a.uid, '护盾', 'buff') })
        actor.buffs.defUp = 2
        break
      }
      case '治疗': {
        const low = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]
        if (low) healUnit(s, low, actor.atk * 2.1)
        allies.forEach(a => healUnit(s, a, actor.atk * 0.35))
        pushLog(s, `${actor.name} 释放治愈魂力！`)
        break
      }
    }
  } else {
    actor.energy = 0
    const label = c.skills.ultimate
    pushLog(s, `${actor.name} 开启武魂真身「${label}」！！`)
    s.hitUid = actor.uid
    switch (actor.role) {
      case '强攻':
      case '敏攻': {
        const t = chosen || pickTargets(s, actor, 1)[0]
        if (t) { damage(s, actor, t, 3.1, label); applyElement(s, actor, [t], 3.1) }
        foes.filter(f => f.uid !== t?.uid).forEach(f => { damage(s, actor, f, 0.9); applyElement(s, actor, [f], 0.9) })
        actor.buffs.atkUp = 3
        break
      }
      case '控制': {
        foes.forEach(f => {
          damage(s, actor, f, 1.55, label)
          if (Math.random() < 0.5 && f.alive) f.buffs.stun = 1
          applyElement(s, actor, [f], 1.55)
        })
        break
      }
      case '辅助': {
        allies.forEach(a => { a.buffs.atkUp = 3; a.shield += Math.round(actor.def * 0.6); a.energy = clamp(a.energy + 30, 0, 100); pushFloat(s, a.uid, '魂力沸腾', 'buff') })
        break
      }
      case '防御': {
        allies.forEach(a => { a.shield += Math.round(actor.def * 1.6); a.buffs.defUp = 3; healUnit(s, a, actor.atk * 0.5); pushFloat(s, a.uid, '玄甲', 'buff') })
        break
      }
      case '治疗': {
        allies.forEach(a => { healUnit(s, a, actor.atk * 1.9); a.buffs.atkUp = 2; pushFloat(s, a.uid, '复苏', 'buff') })
        foes.forEach(f => damage(s, actor, f, 0.8))
        break
      }
    }
  }
  actor.atb = 0
  s.turns++
  s.activeUid = null
  return checkEnd(s)
}

function checkEnd(s: BattleState): BattleState {
  if (!aliveUnits(s, 'enemy').length) { s.status = 'victory'; pushLog(s, '战斗胜利！') }
  else if (!aliveUnits(s, 'ally').length) { s.status = 'defeat'; pushLog(s, '全队战败，请调整阵容或提升魂力。') }
  else if (s.turns >= 120) { s.status = 'defeat'; pushLog(s, '战斗超时，请提升输出能力。') }
  return s
}

export function tickBattle(state: BattleState, dt: number): BattleState {
  if (state.status !== 'running') return state
  const s: BattleState = {
    ...state, units: state.units.map(u => ({ ...u, buffs: { ...u.buffs } })), floats: [],
  }
  if (s.activeUid) return s
  const rate = s.speed * 11.5
  for (let iter = 0; iter < 14; iter++) {
    if (s.status !== 'running' || s.activeUid) break
    let ready: BattleUnit | null = null
    for (const u of s.units) {
      if (!u.alive) continue
      if (u.buffs.stun) { u.atb = Math.min(ATB_MAX, u.atb + effSpd(u) * rate * dt * 0.35); continue }
      u.atb = Math.min(ATB_MAX, u.atb + effSpd(u) * rate * dt)
      if (u.atb >= ATB_MAX && (!ready || u.spd > ready.spd)) ready = u
    }
    if (!ready) break
    if (ready.side === 'ally' && !s.auto) {
      s.activeUid = ready.uid
      break
    }
    const choice = aiChoose(s, ready)
    const next = performAction(s, ready.uid, choice.skill, choice.target)
    Object.assign(s, next)
    if (s.status !== 'running') break
  }
  return s
}

export function makeBattleRewards(source: BattleSource, victory: boolean, firstClear: boolean): BattleRewards {
  const empty: BattleRewards = { gold: 0, expPotion: 0, soulCoin: 0, ringStone: 0, boneStone: 0, diamond: 0, activityCoin: 0 }
  if (!victory) return empty
  if (source.kind === 'campaign') {
    const st = STAGE_BY_KEY[`${source.chapter}-${source.stage}`]
    return firstClear ? st.firstReward : st.repeatReward
  }
  if (source.kind === 'dungeon') return dungeonRewards(source.key, source.tier)
  if (source.kind === 'tower') return towerRewards(source.floor)
  if (source.kind === 'boss') {
    return { gold: 2400, expPotion: 20, soulCoin: 40, ringStone: 20, boneStone: 14, diamond: 100, activityCoin: 40 }
  }
  return { gold: 1800, expPotion: 12, soulCoin: 25, ringStone: 8, boneStone: 6, diamond: 60, activityCoin: 20 }
}
