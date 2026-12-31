import React, { useState } from 'react'
import { CHAPTERS, STAGES, STAGE_BY_KEY } from '../data/content'
import { useGame } from '../store/gameStore'
import { Icon } from './Icons'

export function CampaignScreen() {
  const data = useGame(s => s.data)
  const startBattle = useGame(s => s.startBattle)
  const claimChapterChest = useGame(s => s.claimChapterChest)
  const [chapter, setChapter] = useState(1)
  const stages = STAGES.filter(s => s.chapter === chapter)
  const ch = CHAPTERS[chapter - 1]
  const totalStars = Object.values(data.campaign).reduce((a, v) => a + v.stars, 0)
  const unlocked = (key: string) => {
    const [c, s] = key.split('-').map(Number)
    if (c < chapter) return true
    if (s === 1) return c === 1 || Object.keys(data.campaign).some(k => k.startsWith(`${c - 1}-`))
    return !!data.campaign[`${c}-${s - 1}`]
  }

  return (
    <div>
      <div className="section-title">主线征途 <span className="sub">总星数 {totalStars} / 180</span></div>
      <div className="tabs">
        {CHAPTERS.map(c => <button key={c.id} className={`tab ${chapter === c.id ? 'active' : ''}`} onClick={() => setChapter(c.id)}>第{c.id}章</button>)}
      </div>
      <div className="panel" style={{ background: `linear-gradient(120deg,rgba(14,53,44,.94),rgba(10,34,29,.9)),url(/assets/bg/${ch.bg}.png)`, backgroundSize: 'cover', backgroundPosition: 'center', ['--hi' as string]: '#fde68a', ['--ink' as string]: '#f5e9cd', ['--ink2' as string]: '#b7cfc3', ['--muted' as string]: '#b7cfc3' } as React.CSSProperties}>
        <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--hi)' }}>{ch.name}</div>
        <div className="muted" style={{ marginTop: 3 }}>{ch.desc}</div>
        <div className="row" style={{ marginTop: 8 }}>
          <span className="chip">推荐战力 {STAGES[(chapter - 1) * 10].power.toLocaleString()}</span>
          <span className="chip"><Icon name="star" size={10} /> 星星宝箱 10 / 20 / 30</span>
        </div>
      </div>
      <div className="section-title">关卡列表 <span className="sub">通关解锁下一关</span></div>
      <div className="list-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
        {stages.map(st => {
          const prog = data.campaign[st.key]
          const open = unlocked(st.key)
          const star = prog?.stars || 0
          return (
            <div key={st.key} className="between" style={{ opacity: open ? 1 : .45 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, display: 'grid', placeItems: 'center', fontWeight: 800, background: st.type === 'boss' ? '#7f1d1d' : st.type === 'elite' ? '#581c87' : 'rgba(255,255,255,.08)', border: '1px solid var(--border)' }}>
                  {st.type === 'boss' ? <Icon name="crown" size={16} /> : st.type === 'elite' ? <Icon name="bolt" size={15} /> : st.stage}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{st.name} {st.type !== 'normal' && <span className="tag" style={{ color: st.type === 'boss' ? '#f87171' : '#c084fc' }}>{st.type === 'boss' ? 'BOSS' : '精英'}</span>}</div>
                  <div className="muted row" style={{ gap: 3 }}>Lv.{st.level} · 战力 {st.power.toLocaleString()} · {[0, 1, 2].map(i => <Icon key={i} name="star" size={9} style={{ color: i < star ? 'var(--warn)' : 'rgba(31,61,52,.2)', fill: i < star ? 'var(--warn)' : 'none' }} />)}</div>
                </div>
              </div>
              <button className={`btn sm ${open ? (prog ? 'ghost' : 'gold') : 'ghost'}`} disabled={!open} onClick={() => startBattle({ kind: 'campaign', chapter: st.chapter, stage: st.stage })}>
                {!open ? <Icon name="lock" size={12} /> : prog ? '再战' : '挑战'}
              </button>
            </div>
          )
        })}
      </div>
      <div className="panel2" style={{ marginTop: 8 }}>
        <div className="between"><b style={{ fontSize: 12 }}>章节星级宝箱</b><span className="muted row" style={{ gap: 3 }}>本章 {stages.reduce((a, s) => a + (data.campaign[s.key]?.stars || 0), 0)} / 30 <Icon name="star" size={10} style={{ color: 'var(--warn)' }} /></span></div>
        <div className="grid3" style={{ marginTop: 8 }}>
          {[10, 20, 30].map((need, i) => {
            const stars = stages.reduce((a, s) => a + (data.campaign[s.key]?.stars || 0), 0)
            const claimed = data.chapterChests[`${chapter}-${need}`]
            return <div key={need} className="panel2" style={{ textAlign: 'center', opacity: stars >= need ? 1 : .5, padding: 8, cursor: stars >= need && !claimed ? 'pointer' : 'default' }}
              onClick={() => stars >= need && !claimed && claimChapterChest(chapter, need)}>
              <div style={{ color: claimed ? 'var(--ok)' : stars >= need ? 'var(--warn)' : '#64748b', display: 'flex', justifyContent: 'center' }}>
                <Icon name={claimed ? 'check' : stars >= need ? 'gift' : 'lock'} size={20} />
              </div>
              <div className="muted">{need} 星</div>
              <div style={{ fontSize: 10, color: 'var(--hi)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                {i === 2 ? <><Icon name="sparkle" size={10} />高级券×2 · <Icon name="diamond" size={10} />400</> : <><Icon name="diamond" size={10} />{i === 0 ? 150 : 300}</>}
              </div>
            </div>
          })}
        </div>
      </div>
    </div>
  )
}
