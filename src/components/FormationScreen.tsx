import React, { useState } from 'react'
import { BY_ID, RARITY_COLOR } from '../data/content'
import { calcStats, factionBondText } from '../engine/progression'
import { useGame } from '../store/gameStore'
import { Stars } from './common'

export function FormationScreen() {
  const data = useGame(s => s.data)
  const setFormation = useGame(s => s.setFormation)
  const swapFormation = useGame(s => s.swapFormation)
  const autoFormation = useGame(s => s.autoFormation)
  const setInspect = useGame(s => s.setInspect)
  const [selectedSlot, setSelectedSlot] = useState<{ pos: 'front' | 'back'; slot: number } | null>(null)
  const [filter, setFilter] = useState<'all' | '强攻' | '防御' | '辅助' | '治疗' | '控制'>('all')

  const ownedList = Object.values(data.owned).sort((a, b) => calcStats(b, data.formation).power - calcStats(a, data.formation).power)
  const totalPower = [...data.formation.front, ...data.formation.back].filter(Boolean).reduce((a, id) => a + calcStats(data.owned[id!], data.formation).power, 0)
  const bonds = factionBondText(data.formation)

  const onSlotTap = (pos: 'front' | 'back', slot: number) => {
    if (selectedSlot) {
      if (selectedSlot.pos !== pos || selectedSlot.slot !== slot) {
        swapFormation(selectedSlot, { pos, slot })
        setSelectedSlot(null)
        return
      }
      setSelectedSlot(null)
    } else {
      setSelectedSlot({ pos, slot })
    }
  }

  return (
    <div>
      <div className="section-title">出战阵容 <span className="sub">总战力 {totalPower.toLocaleString()}</span></div>
      <div className="panel">
        <div className="between" style={{ marginBottom: 8 }}>
          <div className="muted">前排承伤 · 后排输出辅助；点两个站位可交换</div>
          <button className="btn sm gold" onClick={autoFormation}>一键最强</button>
        </div>
        <div className="muted" style={{ marginBottom: 4 }}>前排</div>
        <div className="slot-grid">
          {data.formation.front.map((id, i) => (
            <div key={'f' + i} className={`slot ${id ? 'filled' : ''}`} style={{ borderColor: selectedSlot?.pos === 'front' && selectedSlot.slot === i ? 'var(--warn)' : undefined }} onClick={() => onSlotTap('front', i)}>
              <span className="pos-tag">前{i + 1}</span>
              {id ? <img src={BY_ID[id].art} alt={BY_ID[id].name} onDoubleClick={() => setInspect(id)} /> : <span className="muted">+</span>}
              {id && <span className="slot-label">{BY_ID[id].name}</span>}
            </div>
          ))}
        </div>
        <div className="muted" style={{ margin: '10px 0 4px' }}>后排</div>
        <div className="slot-grid">
          {data.formation.back.map((id, i) => (
            <div key={'b' + i} className={`slot ${id ? 'filled' : ''}`} style={{ borderColor: selectedSlot?.pos === 'back' && selectedSlot.slot === i ? 'var(--warn)' : undefined }} onClick={() => onSlotTap('back', i)}>
              <span className="pos-tag">后{i + 1}</span>
              {id ? <img src={BY_ID[id].art} alt={BY_ID[id].name} onDoubleClick={() => setInspect(id)} /> : <span className="muted">+</span>}
              {id && <span className="slot-label">{BY_ID[id].name}</span>}
            </div>
          ))}
        </div>
      </div>

      {bonds.length > 0 && <div className="panel2" style={{ marginTop: 8 }}>
        <b style={{ fontSize: 12 }}>魂力羁绊</b>
        {bonds.map((b, i) => <div key={i} className="muted" style={{ color: 'var(--hi)', marginTop: 3 }}>◆ {b}</div>)}
      </div>}

      <div className="section-title">灵兽列表 <span className="sub">{selectedSlot ? `点击灵兽放入 ${selectedSlot.pos === 'front' ? '前排' : '后排'} ${selectedSlot.slot + 1}` : '点击站位后选择灵兽'}</span></div>
      <div className="tabs">
        {(['all', '强攻', '防御', '辅助', '治疗', '控制'] as const).map(f => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {{ all: '全部', 强攻: '强攻', 防御: '防御', 辅助: '辅助', 治疗: '治疗', 控制: '控制' }[f]}
          </button>
        ))}
      </div>
      <div className="grid2">
        {ownedList.filter(o => filter === 'all' || BY_ID[o.id].role === filter).map(o => {
          const c = BY_ID[o.id]
          const inTeam = [...data.formation.front, ...data.formation.back].includes(o.id)
          return (
            <div className="list-row" key={o.id} style={{ borderColor: RARITY_COLOR[c.rarity], cursor: 'pointer' }}
              onClick={() => {
                if (selectedSlot) { setFormation(selectedSlot.pos, selectedSlot.slot, o.id); setSelectedSlot(null) }
                else setInspect(o.id)
              }}>
              <img src={c.icon} alt={c.name} style={{ width: 40, height: 36, objectFit: 'contain' }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{c.name} {inTeam && <span className="tag" style={{ color: 'var(--ok)' }}>上阵</span>}</div>
                <div className="muted">Lv.{o.level} <Stars n={o.star} max={c.rarity === 'UR' ? 6 : 5} /></div>
              </div>
              <div className="muted" style={{ textAlign: 'right', fontFamily: 'Pixeloid, monospace' }}>{calcStats(o, data.formation).power}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
