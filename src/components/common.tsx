import React from 'react'
import { BY_ID, FACTION_COLOR, RARITY_COLOR, RARITY_BG, ROLE_COLOR } from '../data/content'
import type { BattleRewards, Owned, Rarity, Resources } from '../types'
import { calcStats, maxStar } from '../engine/progression'
import { useGame, type Screen } from '../store/gameStore'

export const RES_LABEL: Record<keyof Resources, string> = {
  gold: '魂币', diamond: '钻石', stamina: '体力', soulCoin: '魂币印记',
  expPotion: '魂力药剂', ringStone: '魂环石', boneStone: '魂骨石',
  summonTicket: '召唤券', advancedTicket: '高级券', activityCoin: '活动币',
}
export const RES_ICON: Record<keyof Resources, string> = {
  gold: '🪙', diamond: '💎', stamina: '⚡', soulCoin: '🔮',
  expPotion: '✨', ringStone: '💍', boneStone: '🦴',
  summonTicket: '🎟️', advancedTicket: '🌟', activityCoin: '🎖️',
}

export function Stars({ n, max = 5 }: { n: number; max?: number }) {
  return <span className="stars">{'★'.repeat(Math.min(n, max))}{'☆'.repeat(Math.max(0, max - n))}</span>
}

export function RarityTag({ rarity }: { rarity: Rarity }) {
  return <span className="rarity-ribbon" style={{ color: RARITY_COLOR[rarity] }}>{rarity}</span>
}

export function RewardChips({ rewards }: { rewards: Partial<Resources> | BattleRewards; shards?: Record<string, number> }) {
  const items = Object.entries(rewards).filter(([, v]) => (v ?? 0) > 0).map(([k, v]) => `${RES_ICON[k as keyof Resources] || ''}${RES_LABEL[k as keyof Resources] || k} ×${v}`)
  return <div className="reward-line">{items.map((t, i) => <span className="reward-chip" key={i}>{t}</span>)}</div>
}

export function CreatureCard({ id, owned, onClick, selected, compact }: {
  id: string; owned?: Owned; onClick?: () => void; selected?: boolean; compact?: boolean
}) {
  const c = BY_ID[id]
  if (!c) return null
  return (
    <div className="creature-card" onClick={onClick} style={{
      borderColor: selected ? '#fbbf24' : RARITY_COLOR[c.rarity],
      boxShadow: selected ? '0 0 16px rgba(251,191,36,.6)' : `inset 0 0 18px ${RARITY_BG[c.rarity]}`,
      padding: compact ? 4 : 6,
    }}>
      <RarityTag rarity={c.rarity} />
      <span className="role-dot" style={{ color: ROLE_COLOR[c.role] }}>{c.role}</span>
      <div className="art-wrap">
        <img src={c.art} alt={c.name} loading="lazy" />
      </div>
      <div className="name">{c.name}</div>
      <div className="meta">
        <span style={{ color: FACTION_COLOR[c.faction] }}>{c.faction}</span>
        <Stars n={owned?.star ?? 1} max={maxStar(c.rarity)} />
      </div>
      {owned && <div className="meta"><span>Lv.{owned.level}</span><span>战力 {calcStats(owned).power.toLocaleString()}</span></div>}
    </div>
  )
}

export function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title?: string }) {
  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title || '详情'}</h3>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function TopBar() {
  const data = useGame(s => s.data)
  const setScreen = useGame(s => s.setScreen)
  const toggleTestMode = useGame(s => s.toggleTestMode)
  const resetSave = useGame(s => s.resetSave)
  const setSetting = useGame(s => s.setSetting)
  const [showSettings, setShowSettings] = React.useState(false)
  return (
    <div className="topbar">
      <div className="brand-row">
        <div className="brand">灵兽觉醒<small>魂域之战</small></div>
        <div className="row">
          {data.testMode && <span className="tag" style={{ color: '#fb7185' }}>测试档</span>}
          <button className="icon-btn" title="设置" onClick={() => setShowSettings(true)}>⚙</button>
          <button className="icon-btn" title="邮件" onClick={() => setScreen('mail')}>✉</button>
        </div>
      </div>
      <div className="res-strip">
        <div className="res-pill"><span className="ic">🪙</span>{data.resources.gold.toLocaleString()}</div>
        <div className="res-pill"><span className="ic">💎</span>{data.resources.diamond.toLocaleString()}</div>
        <div className="res-pill"><span className="ic">⚡</span>{data.resources.stamina}</div>
        <div className="res-pill"><span className="ic">🎟️</span>{data.resources.summonTicket}</div>
        <div className="res-pill"><span className="ic">🎖️</span>{data.resources.activityCoin}</div>
      </div>
      {showSettings && <Modal onClose={() => setShowSettings(false)} title="系统设置">
        <div className="list-row"><div><b>背景音乐</b><div className="muted">主城与战斗 BGM</div></div><button className={`btn sm ${data.settings.bgm ? 'green' : 'ghost'}`} onClick={() => setSetting('bgm', !data.settings.bgm)}>{data.settings.bgm ? '开启' : '关闭'}</button></div>
        <div className="list-row"><div><b>战斗音效</b><div className="muted">技能、命中、召唤音效</div></div><button className={`btn sm ${data.settings.sfx ? 'green' : 'ghost'}`} onClick={() => setSetting('sfx', !data.settings.sfx)}>{data.settings.sfx ? '开启' : '关闭'}</button></div>
        <div className="list-row"><div><b>全解锁测试模式</b><div className="muted">解锁全部 50 只灵兽、满级满星与海量资源；关闭后恢复正式存档</div></div><button className={`btn sm ${data.testMode ? 'gold' : ''}`} onClick={toggleTestMode}>{data.testMode ? '关闭测试档' : '开启测试档'}</button></div>
        <div className="list-row"><div><b>重置存档</b><div className="muted">清空本地进度并重新开始（不可撤销）</div></div><button className="btn sm ghost" onClick={() => { if (window.confirm('确定重置全部存档？')) { resetSave(); setShowSettings(false) } }}>重置</button></div>
        <div className="muted" style={{ textAlign: 'center', marginTop: 10 }}>灵兽觉醒 · 魂域之战 v0.1 · 个人非商用学习版<br />图像/音频资源来自 spirit-beasts 仓库，已剔除异常页面截图</div>
      </Modal>}
    </div>
  )
}

const NAV: { key: Screen; icon: string; label: string }[] = [
  { key: 'home', icon: '🏰', label: '主城' },
  { key: 'campaign', icon: '⚔️', label: '主线' },
  { key: 'roster', icon: '🐾', label: '灵兽' },
  { key: 'formation', icon: '🛡️', label: '阵容' },
  { key: 'gacha', icon: '✨', label: '召唤' },
  { key: 'events', icon: '🎁', label: '活动' },
]

export function BottomNav() {
  const screen = useGame(s => s.screen)
  const setScreen = useGame(s => s.setScreen)
  return (
    <nav className="bottom-nav">
      {NAV.map(n => (
        <button key={n.key} className={`nav-item ${screen === n.key ? 'active' : ''}`} onClick={() => setScreen(n.key)}>
          <span className="ni">{n.icon}</span><span>{n.label}</span>
        </button>
      ))}
    </nav>
  )
}
