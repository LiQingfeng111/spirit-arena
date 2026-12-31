import React, { useEffect, useRef, useState } from 'react'
import { BY_ID, STAGES } from '../data/content'
import { canUseSkill, skillCost } from '../engine/battle'
import { playSfx, startBgm } from '../engine/audio'
import { useGame } from '../store/gameStore'
import type { BattleUnit } from '../types'
import { Icon, type IconName } from './Icons'
import { RewardChips } from './common'

const BUFF_ICON: Record<string, IconName> = {
  stun: 'sparkle', burn: 'flame', poison: 'skull', slow: 'snow',
  atkUp: 'arrowUp', defUp: 'shield', spdUp: 'bolt', armorBreak: 'crack', defDown: 'arrowDown',
}
const BUFF_COLOR: Record<string, string> = {
  stun: '#facc15', burn: '#f87171', poison: 'var(--ok)', slow: '#67e8f9',
  atkUp: '#fb923c', defUp: '#60a5fa', spdUp: '#facc15', armorBreak: '#f87171', defDown: '#a78bfa',
}

function UnitTile({ u, active, targetable, hit, onSelect, floats }: {
  u: BattleUnit; active: boolean; targetable: boolean; hit?: boolean; onSelect?: () => void; floats: { text: string; kind: string; seq: number }[]
}) {
  const hpPct = Math.max(0, Math.round(u.hp / u.maxHp * 100))
  const enPct = Math.round(u.energy)
  const buffs = Object.entries(u.buffs).filter(([, n]) => n > 0).slice(0, 3)
  return (
    <div className={`b-unit ${u.side} ${active ? 'ready' : ''} ${!u.alive ? 'down' : ''} ${hit ? 'hit' : ''} ${targetable ? 'targetable' : ''}`} onClick={onSelect}>
      <div className="b-buffs">{buffs.map(([k, n]) => <span key={k} title={k} style={{ color: BUFF_COLOR[k] || '#ddd' }}><Icon name={BUFF_ICON[k] || 'sparkle'} size={9} />{n}</span>)}</div>
      <span className={`side-badge ${u.side}`}>{u.side === 'enemy' ? '敌' : '我'}</span>
      {u.shield > 0 && <div style={{ position: 'absolute', bottom: 22, right: 3, fontSize: 9, color: '#93c5fd', display: 'flex', alignItems: 'center', gap: 1 }}><Icon name="shield" size={9} />{u.shield}</div>}
      <img className="bimg" src={u.art} alt={u.name} />
      <div className="bname"><span>{u.name}</span><span style={{ color: 'var(--warn)' }}>{u.rarity}</span></div>
      <div className={`b-bar hp ${hpPct < 35 ? 'low' : ''}`}><div style={{ width: `${hpPct}%` }} /></div>
      <div className="b-bar en"><div style={{ width: `${enPct}%` }} /></div>
      {floats.map(f => <div key={f.seq} className={`float ${f.kind}`}>{f.text}</div>)}
    </div>
  )
}

export function BattleScreen() {
  const battle = useGame(s => s.battle)
  const result = useGame(s => s.battleResult)
  const data = useGame(s => s.data)
  const tick = useGame(s => s.tick)
  const act = useGame(s => s.act)
  const setAuto = useGame(s => s.setAuto)
  const setSpeed = useGame(s => s.setSpeed)
  const startBattle = useGame(s => s.startBattle)
  const closeBattle = useGame(s => s.closeBattle)
  const setScreen = useGame(s => s.setScreen)
  const [targetUid, setTargetUid] = useState<string | null>(null)
  const lastHit = useRef<string | null>(null)

  useEffect(() => {
    startBgm(data.settings.bgm, true)
  }, [data.settings.bgm])

  useEffect(() => {
    if (!battle || battle.status !== 'running') return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      tick(dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [battle?.status, battle?.speed, battle?.auto, battle?.activeUid])

  useEffect(() => {
    if (battle?.hitUid && battle.hitUid !== lastHit.current) {
      lastHit.current = battle.hitUid
      const u = battle.units.find(x => x.uid === battle.hitUid)
      const key = u?.faction === '火' ? 'fire' : u?.faction === '冰' || u?.faction === '水' ? 'water' : 'hit'
      playSfx(key, data.settings.sfx)
    }
  }, [battle?.hitUid, battle?.turns])

  if (!battle) return null
  const src = battle.source
  const active = battle.units.find(u => u.uid === battle.activeUid)
  const enemies = battle.units.filter(u => u.side === 'enemy')
  const allies = battle.units.filter(u => u.side === 'ally')
  const rowFront = (arr: BattleUnit[]) => arr.filter(u => u.pos === 'front').sort((a, b) => a.slot - b.slot)
  const rowBack = (arr: BattleUnit[]) => arr.filter(u => u.pos === 'back').sort((a, b) => a.slot - b.slot)
  const bg = src.kind === 'campaign'
    ? STAGES.find(s => s.chapter === src.chapter && s.stage === src.stage)?.bg || 'battle_bg_forest'
    : src.kind === 'dungeon'
      ? ({ gold: 'battle_bg_sand', exp: 'battle_bg_forest', ring: 'battle_bg_0', bone: 'battle_bg_ice' } as Record<string, string>)[src.key]
      : 'battle_bg_2'
  const sourceName = src.kind === 'campaign' ? `主线 ${src.chapter}-${src.stage}`
    : src.kind === 'dungeon' ? '秘境试炼'
    : src.kind === 'tower' ? `魂塔 第 ${src.floor} 层`
    : src.kind === 'boss' ? '世界 BOSS'
    : '竞技场'

  const floatsFor = (uid: string) => battle.floats.filter(f => f.uid === uid)
  const targetable = !!active && !battle.auto && active.side === 'ally'
  const getTarget = () => {
    if (targetUid && enemies.some(u => u.uid === targetUid && u.alive)) return targetUid
    return undefined
  }
  const useSkill = (idx: number) => {
    if (!active) return
    playSfx(idx === 2 ? 'summon' : 'ui', data.settings.sfx)
    act(idx, getTarget())
    setTargetUid(null)
  }

  return (
    <div className="battle-screen">
      <img className="battle-bg" src={`/assets/bg/${bg}.png`} alt="" />
      <div className="battle-shade" />
      <div className="battle-top">
        <button className="icon-btn" onClick={closeBattle}><Icon name="close" size={14} /></button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--hi)' }}>{sourceName}</div>
          <div className="muted">回合 {battle.round} · 出手 {battle.turns}</div>
        </div>
        <div className="row">
          <button className={`btn sm ${battle.auto ? 'gold' : 'ghost'}`} onClick={() => setAuto(!battle.auto)}>{battle.auto ? '自动中' : '自动'}</button>
          <button className="btn sm ghost" onClick={() => setSpeed(battle.speed === 3 ? 1 : (battle.speed + 1) as 1 | 2 | 3)}>{battle.speed}×</button>
        </div>
      </div>

      {/* enemy back row */}
      <div className="battle-row">{rowBack(enemies).map(u => <UnitTile key={u.uid} u={u} active={false} targetable={targetable} hit={battle.hitUid === u.uid} floats={floatsFor(u.uid)} onSelect={() => setTargetUid(u.uid)} />)}</div>
      {/* enemy front row */}
      <div className="battle-row enemy-front">{rowFront(enemies).map(u => <UnitTile key={u.uid} u={u} active={false} targetable={targetable} hit={battle.hitUid === u.uid} floats={floatsFor(u.uid)} onSelect={() => setTargetUid(u.uid)} />)}</div>
      <div className="battle-divider">
        <span className="enemy-label">◀ 敌方阵地</span>
        <span className="line" />
        <span className="ally-label">我方阵地 ▶</span>
      </div>
      {/* ally front row */}
      <div className="battle-row">{rowFront(allies).map(u => <UnitTile key={u.uid} u={u} active={battle.activeUid === u.uid} targetable={false} hit={battle.hitUid === u.uid} floats={floatsFor(u.uid)} />)}</div>
      {/* ally back row */}
      <div className="battle-row">{rowBack(allies).map(u => <UnitTile key={u.uid} u={u} active={battle.activeUid === u.uid} targetable={false} hit={battle.hitUid === u.uid} floats={floatsFor(u.uid)} />)}</div>

      <div className="battle-log">{battle.log[battle.log.length - 1]}</div>

      <div className="skill-bar">
        {active && !battle.auto && active.side === 'ally' ? (
          <>
            <div className="between" style={{ marginBottom: 6, fontSize: 11 }}>
              <span style={{ color: 'var(--hi)', fontWeight: 700 }}>{active.name} 行动 · 点击敌方选择目标</span>
              <span className="muted">魂力 {active.energy}/100</span>
            </div>
            <div className="skill-btns">
              {[0, 1, 2].map(i => {
                const c = BY_ID[active.id]
                const name = [c.skills.basic, c.skills.active, c.skills.ultimate][i]
                const cost = skillCost(i)
                return (
                  <button key={i} className={`skill-btn ${i === 2 ? 'ult' : ''}`} disabled={!canUseSkill(active, i)} onClick={() => useSkill(i)}>
                    <b>{name}</b>
                    <small>{cost === 0 ? '普攻 +28魂力' : `消耗 ${cost} 魂力`}</small>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div className="skill-wait">{battle.status === 'running' ? (battle.auto ? '自动战斗中…' : '灵兽行动条蓄力中…') : '战斗结束'}</div>
        )}
      </div>

      {result && (
        <div className="modal-mask" style={{ alignItems: 'center', padding: 16 }}>
          <div className="panel" style={{ width: '100%', padding: 18, borderColor: battle.status === 'victory' ? 'var(--warn)' : '#f87171', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: battle.status === 'victory' ? 'var(--hi)' : '#c05050' }}>
              {battle.status === 'victory' ? '战斗胜利' : '战斗失败'}
            </div>
            {battle.status === 'victory' && <div className="star-row" style={{ display: 'flex', justifyContent: 'center', gap: 5, marginTop: 4 }}>
              {[0, 1, 2].map(i => <Icon key={i} name="star" size={20} style={{ color: i < result.stars ? 'var(--warn)' : 'rgba(31,61,52,.2)', fill: i < result.stars ? 'var(--warn)' : 'none' }} />)}
            </div>}
            {result.damage !== undefined && <div className="muted">本次 BOSS 伤害：{result.damage.toLocaleString()}</div>}
            {result.firstClear && <div className="tag" style={{ color: 'var(--warn)', marginTop: 6 }}>首通额外奖励</div>}
            <div style={{ marginTop: 10, textAlign: 'left' }}>
              <div className="muted">战斗奖励</div>
              <RewardChips rewards={result.rewards} />
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn ghost" style={{ flex: 1 }} onClick={closeBattle}>返回主城</button>
              {battle.status === 'victory' && src.kind === 'campaign' && src.stage < 10 && (
                <button className="btn gold" style={{ flex: 1 }} onClick={() => startBattle({ kind: 'campaign', chapter: src.chapter, stage: src.stage + 1 })}>下一关</button>
              )}
              {battle.status === 'victory' && src.kind === 'campaign' && src.stage === 10 && src.chapter < 6 && (
                <button className="btn gold" style={{ flex: 1 }} onClick={() => startBattle({ kind: 'campaign', chapter: src.chapter + 1, stage: 1 })}>下一章</button>
              )}
              {battle.status === 'defeat' && <button className="btn gold" style={{ flex: 1 }} onClick={() => { setScreen('formation'); closeBattle() }}>调整阵容</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
