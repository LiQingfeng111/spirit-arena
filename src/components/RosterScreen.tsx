import React, { useState } from 'react'
import { BY_ID, CREATURES, FACTION_COLOR, RARITY_COLOR, ROLE_COLOR } from '../data/content'
import {
  BONE_NAMES, RING_NAMES, boneUpCost, breakthroughCost, calcStats, levelUpCost,
  makeOwned, maxLevel, maxStar, ringUpCost, skillUpCost, starUpShards,
} from '../engine/progression'
import { useGame } from '../store/gameStore'
import type { Owned, Resources } from '../types'
import { CreatureCard, Modal, ResIcon, Stars } from './common'

function Detail({ id, onClose }: { id: string; onClose: () => void }) {
  const data = useGame(s => s.data)
  const levelUp = useGame(s => s.levelUp)
  const breakthrough = useGame(s => s.breakthrough)
  const starUp = useGame(s => s.starUp)
  const ringUp = useGame(s => s.ringUp)
  const boneUp = useGame(s => s.boneUp)
  const skillUp = useGame(s => s.skillUp)
  const [tab, setTab] = useState<'grow' | 'ring' | 'bone' | 'skill'>('grow')
  const c = BY_ID[id]
  const o: Owned | undefined = data.owned[id]
  const stats = o ? calcStats(o, data.formation) : calcStats(makeOwned(id))
  const lvCost = o ? levelUpCost(o) : null
  const btCost = o ? breakthroughCost(o) : null
  const canBreak = o && o.level >= maxLevel(o.breakthrough) && o.breakthrough < 4
  const canPay = (cost: Partial<Resources>) => data.infiniteCurrency || Object.entries(cost).every(([k, v]) => data.resources[k as keyof Resources] >= (v ?? 0))

  return (
    <Modal onClose={onClose} title={c.name}>
      <div className="detail-hero">
        <img src={c.art} alt={c.name} />
        <div style={{ flex: 1 }}>
          <div className="row" style={{ gap: 5 }}>
            <span className="tag" style={{ color: RARITY_COLOR[c.rarity] }}>{c.rarity}</span>
            <span className="tag" style={{ color: FACTION_COLOR[c.faction] }}>{c.faction}</span>
            <span className="tag" style={{ color: ROLE_COLOR[c.role] }}>{c.role}</span>
          </div>
          <div style={{ margin: '5px 0' }}><Stars n={o?.star ?? 0} max={maxStar(c.rarity)} /> <span className="muted">Lv.{o?.level ?? 1} · 战力 {stats.power.toLocaleString()}</span></div>
          <div className="muted">{c.types.join(' / ')} · {c.desc}</div>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-box"><b>{stats.hp.toLocaleString()}</b><span>生命</span></div>
        <div className="stat-box"><b>{stats.atk.toLocaleString()}</b><span>攻击</span></div>
        <div className="stat-box"><b>{stats.def.toLocaleString()}</b><span>防御</span></div>
        <div className="stat-box"><b>{stats.spd}</b><span>速度</span></div>
      </div>
      {!o ? (
        <div className="panel2" style={{ textAlign: 'center' }}>
          <div className="muted">尚未获得此灵兽 · 可通过「召唤」获取，重复获得自动转化为碎片</div>
          <div style={{ marginTop: 8 }}>当前碎片：<b style={{ color: 'var(--hi)' }}>0</b> / {starUpShards({ ...makeOwned(id), star: 0 })}</div>
        </div>
      ) : (
        <>
          <div className="tabs">
            {[['grow', '等级/突破'], ['ring', '魂环'], ['bone', '魂骨'], ['skill', '魂技']].map(([k, label]) => (
              <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k as typeof tab)}>{label}</button>
            ))}
          </div>
          {tab === 'grow' && <div>
            <div className="list-row">
              <div><b>等级提升</b><div className="muted row" style={{ gap: 4 }}>Lv.{o.level} / {maxLevel(o.breakthrough)} · <ResIcon k="gold" size={11} />{lvCost?.gold} <ResIcon k="expPotion" size={11} />{lvCost?.expPotion}</div></div>
              <div className="row">
                <button className="btn sm" disabled={o.level >= maxLevel(o.breakthrough) || !canPay(lvCost || {})} onClick={() => levelUp(id, 1)}>+1</button>
                <button className="btn sm gold" disabled={o.level >= maxLevel(o.breakthrough) || !canPay(lvCost || {})} onClick={() => levelUp(id, 10)}>+10</button>
              </div>
            </div>
            <div className="list-row">
              <div><b>魂力突破</b><div className="muted row" style={{ gap: 4 }}>第 {o.breakthrough + 1} 阶 · <ResIcon k="gold" size={11} />{btCost?.gold} <ResIcon k="soulCoin" size={11} />{btCost?.soulCoin} · 碎片 10</div></div>
              <button className="btn sm gold" disabled={!canBreak || !canPay(btCost || {}) || (!data.infiniteCurrency && o.shards < 10)} onClick={() => breakthrough(id)}>{o.breakthrough >= 4 ? '已满' : '突破'}</button>
            </div>
            <div className="list-row">
              <div><b>升星</b><div className="muted row" style={{ gap: 4 }}>{o.star >= maxStar(c.rarity) ? <>已达最高 <Stars n={o.star} max={maxStar(c.rarity)} /></> : <><Stars n={o.star} max={maxStar(c.rarity)} /> → <Stars n={o.star + 1} max={maxStar(c.rarity)} /> · 需要碎片 {starUpShards(o)}（现有 {o.shards}）</>}</div></div>
              <button className="btn sm gold" disabled={o.star >= maxStar(c.rarity) || (!data.infiniteCurrency && o.shards < starUpShards(o))} onClick={() => starUp(id)}>{o.star >= maxStar(c.rarity) ? '已满星' : '升星'}</button>
            </div>
          </div>}
          {tab === 'ring' && <div className="grid2">
            {o.rings.map((lv, i) => {
              const cost = ringUpCost(i, lv)
              return (
                <div className="panel2" key={i}>
                  <div className="between"><b style={{ fontSize: 12 }}>{RING_NAMES[i]}魂环</b><span className="tag" style={{ color: RARITY_COLOR[lv >= 8 ? 'UR' : lv >= 5 ? 'SSR' : 'SR'] }}>+{lv}</span></div>
                  <div className="muted">生命 +{lv * (70 + i * 28)} · 攻击 +{lv * (14 + i * 6)}</div>
                  <button className="btn sm block row" style={{ marginTop: 6, justifyContent: 'center', gap: 4 }} disabled={lv >= 10 || !canPay(cost)} onClick={() => ringUp(id, i)}>{lv >= 10 ? '满级' : <><ResIcon k="gold" size={11} />{cost.gold} <ResIcon k="ringStone" size={11} />{cost.ringStone}</>}</button>
                </div>
              )
            })}
          </div>}
          {tab === 'bone' && <div className="grid2">
            {o.bones.map((lv, i) => {
              const cost = boneUpCost(lv)
              return (
                <div className="panel2" key={i}>
                  <div className="between"><b style={{ fontSize: 12 }}>{BONE_NAMES[i]}</b><span className="tag" style={{ color: RARITY_COLOR[lv >= 8 ? 'UR' : 'SSR'] }}>+{lv}</span></div>
                  <div className="muted">攻击 +{lv * (12 + i * 3)} · 防御 +{lv * (9 + i * 2)}</div>
                  <button className="btn sm block row" style={{ marginTop: 6, justifyContent: 'center', gap: 4 }} disabled={lv >= 10 || !canPay(cost)} onClick={() => boneUp(id, i)}>{lv >= 10 ? '满级' : <><ResIcon k="gold" size={11} />{cost.gold} <ResIcon k="boneStone" size={11} />{cost.boneStone}</>}</button>
                </div>
              )
            })}
          </div>}
          {tab === 'skill' && <div>
            {[c.skills.basic, c.skills.active, c.skills.ultimate].map((name, i) => {
              const lv = o.skillLevels[i]
              const cost = skillUpCost(lv)
              return (
                <div className="list-row" key={i}>
                  <div><b>{name}</b><div className="muted">Lv.{lv}/5 · {['普攻', '魂技', '武魂真身'][i]}</div></div>
                  <button className="btn sm row" disabled={lv >= 5 || !canPay(cost)} onClick={() => skillUp(id, i)}>{lv >= 5 ? '满级' : <><ResIcon k="gold" size={11} />{cost.gold} <ResIcon k="soulCoin" size={11} />{cost.soulCoin}</>}</button>
                </div>
              )
            })}
          </div>}
        </>
      )}
    </Modal>
  )
}

export function RosterScreen() {
  const data = useGame(s => s.data)
  const setInspect = useGame(s => s.setInspect)
  const inspectId = useGame(s => s.inspectId)
  const [filter, setFilter] = useState<'all' | 'owned' | 'SSR+' | '火' | '水' | '雷' | '暗影' | '龙武'>('all')
  const [query, setQuery] = useState('')

  const list = CREATURES.filter(c => {
    if (filter === 'owned' && !data.owned[c.id]) return false
    if (filter === 'SSR+' && !['SSR', 'UR'].includes(c.rarity)) return false
    if (!['all', 'owned', 'SSR+'].includes(filter) && c.faction !== filter) return false
    if (query && !c.name.includes(query)) return false
    return true
  }).sort((a, b) => {
    const oa = data.owned[a.id], ob = data.owned[b.id]
    if (!!ob !== !!oa) return ob ? 1 : -1
    return CREATURES.indexOf(b) - CREATURES.indexOf(a)
  })

  return (
    <div>
      <div className="section-title">灵兽图鉴 <span className="sub">已拥有 {Object.keys(data.owned).length} / {CREATURES.length}</span></div>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索灵兽名称…" style={{ width: '100%', padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,.06)', border: '1px solid var(--border)', color: '#fff', fontSize: 12, outline: 'none', marginBottom: 8 }} />
      <div className="tabs">
        {(['all', 'owned', 'SSR+', '火', '水', '雷', '暗影', '龙武'] as const).map(f => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {({ all: '全部', owned: '已拥有', 'SSR+': 'SSR 以上' } as Record<string, string>)[f] || f}
          </button>
        ))}
      </div>
      <div className="grid3">
        {list.map(c => <CreatureCard key={c.id} id={c.id} owned={data.owned[c.id]} onClick={() => setInspect(c.id)} />)}
      </div>
      {inspectId && <Detail id={inspectId} onClose={() => setInspect(null)} />}
    </div>
  )
}
