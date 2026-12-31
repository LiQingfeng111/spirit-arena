import React, { useState } from 'react'
import { BY_ID, UP_BANNER } from '../data/content'
import { playSfx } from '../engine/audio'
import { useGame } from '../store/gameStore'
import { Icon } from './Icons'
import { ResIcon, Modal, RarityTag } from './common'

export function GachaScreen() {
  const data = useGame(s => s.data)
  const summon = useGame(s => s.summon)
  const results = useGame(s => s.summonResults)
  const clearResults = useGame(s => s.clearSummonResults)
  const [pool, setPool] = useState<'normal' | 'advanced'>('advanced')
  const up = BY_ID[UP_BANNER.creatureId]
  const ticketKey = pool === 'normal' ? 'summonTicket' : 'advancedTicket'
  const price = pool === 'normal' ? 160 : 280

  const doSummon = (count: 1 | 10) => {
    playSfx('summon', data.settings.sfx)
    summon(pool, count)
  }

  return (
    <div>
      <div className="section-title">魂契召唤 <span className="sub">50 抽必得 SSR 以上</span></div>
      <div className="tabs">
        <button className={`tab ${pool === 'advanced' ? 'active' : ''}`} onClick={() => setPool('advanced')}><Icon name="sparkle" size={12} /> 限定 UP 池</button>
        <button className={`tab ${pool === 'normal' ? 'active' : ''}`} onClick={() => setPool('normal')}><Icon name="ticket" size={12} /> 常驻召唤</button>
      </div>
      <div className="gacha-stage">
        <div className="glow" />
        <img className="feature" src={pool === 'advanced' ? up.art : BY_ID['150'].art} alt="" />
        <div style={{ position: 'absolute', bottom: 10, left: 12, zIndex: 3 }}>
          <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--hi)' }}>{pool === 'advanced' ? UP_BANNER.feature : '常驻魂契 · 全灵兽'}</div>
          <div className="muted">{pool === 'advanced' ? `限定 UR「${up.name}」概率提升` : '所有 R / SR / SSR / UR 灵兽均可召唤'}</div>
        </div>
      </div>
      <div className="panel">
        <div className="between">
          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>保底进度 <b style={{ color: 'var(--hi)' }}>{data.pity[pool]} / 50</b></div>
            <div className="muted">十连必出 SR 以上 · 重复获得转化为碎片</div>
          </div>
          <span className="chip">{pool === 'advanced' ? 'UR 3.6% / SSR 9%' : 'UR 0.5% / SSR 3.5%'}</span>
        </div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, data.pity[pool] / 50 * 100)}%` }} /></div>
        <div className="grid2" style={{ marginTop: 10 }}>
          <button className="btn" disabled={!data.infiniteCurrency && data.resources.diamond < price && data.resources[ticketKey] < 1} onClick={() => doSummon(1)}>
            召唤 1 次<div className="muted row" style={{ justifyContent: 'center', color: '#f5e9cd', marginTop: 2 }}>{data.infiniteCurrency ? '∞ 无限免费' : data.resources[ticketKey] > 0 ? <><ResIcon k={ticketKey} size={11} />×1（{data.resources[ticketKey]}）</> : <><ResIcon k="diamond" size={11} />{price}</>}</div>
          </button>
          <button className="btn gold" disabled={!data.infiniteCurrency && data.resources.diamond < price * 10 && data.resources[ticketKey] < 10} onClick={() => doSummon(10)}>
            十连召唤<div className="muted row" style={{ justifyContent: 'center', color: '#78350f', marginTop: 2 }}>{data.infiniteCurrency ? '∞ 无限免费' : data.resources[ticketKey] >= 10 ? <><ResIcon k={ticketKey} size={11} />×10（{data.resources[ticketKey]}）</> : <><ResIcon k="diamond" size={11} />{price * 10}</>}</div>
          </button>
        </div>
      </div>
      <div className="section-title">召唤概率 <span className="sub">公开透明</span></div>
      <div className="panel2">
        {pool === 'advanced'
          ? <div className="muted" style={{ lineHeight: 1.8 }}>UR 烈空坐 2.0% · 其他 UR 1.6% · SSR 9% · SR 34% · R 53.4%<br />每 10 次至少 1 名 SR 以上，第 50 次必得 SSR 以上。</div>
          : <div className="muted" style={{ lineHeight: 1.8 }}>UR 0.5% · SSR 3.5% · SR 21% · R 75%<br />每 10 次至少 1 名 SR 以上，第 50 次必得 SSR 以上。</div>}
      </div>

      {results && <Modal onClose={clearResults} title="召唤结果">
        <div className="reveal-grid">
          {results.map((r, i) => (
            <div key={i} className="reveal-card" style={{ borderColor: BY_ID[r.id].rarity === 'UR' ? '#fb7185' : undefined }}>
              <RarityTag rarity={BY_ID[r.id].rarity} />
              <img src={BY_ID[r.id].art} alt="" />
              <div style={{ fontSize: 12, fontWeight: 700 }}>{BY_ID[r.id].name}</div>
              <div className="muted row" style={{ justifyContent: 'center', gap: 2 }}>{r.isNew ? <><Icon name="sparkle" size={10} style={{ color: 'var(--warn)' }} />新获得</> : `碎片 +${r.shards}`}</div>
            </div>
          ))}
        </div>
        <button className="btn gold block" style={{ marginTop: 12 }} onClick={clearResults}>确认收下</button>
      </Modal>}
    </div>
  )
}
