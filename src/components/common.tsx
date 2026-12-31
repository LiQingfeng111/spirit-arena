import React from 'react'
import { BY_ID, FACTION_COLOR, RARITY_COLOR, RARITY_BG, ROLE_COLOR } from '../data/content'
import { calcStats, maxStar } from '../engine/progression'
import { useGame, type Screen } from '../store/gameStore'
import type { BattleRewards, Owned, Rarity, Resources } from '../types'
import { Icon, type IconName } from './Icons'

export const RES_LABEL: Record<keyof Resources, string> = {
  gold: '魂币', diamond: '钻石', stamina: '体力', soulCoin: '魂币印记',
  expPotion: '魂力药剂', ringStone: '魂环石', boneStone: '魂骨石',
  summonTicket: '召唤券', advancedTicket: '高级券', activityCoin: '活动币',
}
export const RES_ICON: Record<keyof Resources, IconName> = {
  gold: 'coin', diamond: 'diamond', stamina: 'bolt', soulCoin: 'soul',
  expPotion: 'potion', ringStone: 'ring', boneStone: 'bone',
  summonTicket: 'ticket', advancedTicket: 'sparkle', activityCoin: 'medal',
}
export const RES_COLOR: Record<keyof Resources, string> = {
  gold: 'var(--warn)', diamond: '#67e8f9', stamina: '#facc15', soulCoin: '#c084fc',
  expPotion: 'var(--ok)', ringStone: '#d8b4fe', boneStone: '#93c5fd',
  summonTicket: 'var(--warn)', advancedTicket: '#fb7185', activityCoin: '#fb923c',
}

export function ResIcon({ k, size = 13 }: { k: keyof Resources; size?: number }) {
  return <Icon name={RES_ICON[k]} size={size} style={{ color: RES_COLOR[k], filter: `drop-shadow(0 0 4px ${RES_COLOR[k]}66)` }} />
}

export function Stars({ n, max = 5 }: { n: number; max?: number }) {
  return (
    <span className="stars" style={{ display: 'inline-flex', gap: 1 }}>
      {Array.from({ length: Math.max(0, max) }, (_, i) => (
        <Icon key={i} name="star" size={10} style={{ color: i < n ? 'var(--warn)' : 'rgba(31,61,52,.22)', fill: i < n ? 'var(--warn)' : 'none' }} />
      ))}
    </span>
  )
}

export function RarityTag({ rarity }: { rarity: Rarity }) {
  return <span className="rarity-ribbon" style={{ color: RARITY_COLOR[rarity], borderColor: RARITY_COLOR[rarity] + '88' }}>{rarity}</span>
}

export function RewardChips({ rewards }: { rewards: Partial<Resources> | BattleRewards }) {
  const items = Object.entries(rewards).filter(([, v]) => (v ?? 0) > 0)
  return <div className="reward-line">{items.map(([k, v]) => {
    const key = k as keyof Resources
    return <span className="reward-chip" key={k}><ResIcon k={key} size={11} />{RES_LABEL[key] || k} ×{v}</span>
  })}</div>
}

export function CreatureCard({ id, owned, onClick, selected, compact }: {
  id: string; owned?: Owned; onClick?: () => void; selected?: boolean; compact?: boolean
}) {
  const c = BY_ID[id]
  if (!c) return null
  return (
    <div className={`creature-card rarity-${c.rarity.toLowerCase()}`} onClick={onClick} style={{
      borderColor: selected ? 'var(--warn)' : RARITY_COLOR[c.rarity],
      boxShadow: selected ? '0 0 18px rgba(251,191,36,.6)' : `inset 0 0 22px ${RARITY_BG[c.rarity]}`,
      padding: compact ? 4 : 6,
    }}>
      <RarityTag rarity={c.rarity} />
      <span className="role-dot" style={{ color: ROLE_COLOR[c.role] }}>{c.role}</span>
      <div className="art-wrap">
        <img src={c.art} alt={c.name} loading="lazy" />
        {(c.rarity === 'SSR' || c.rarity === 'UR') && <span className="card-sheen" />}
        <span className="corner tl" /><span className="corner br" />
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
          <button className="icon-btn" onClick={onClose}><Icon name="close" size={14} /></button>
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
  const toggleInfiniteCurrency = useGame(s => s.toggleInfiniteCurrency)
  const resetSave = useGame(s => s.resetSave)
  const setSetting = useGame(s => s.setSetting)
  const [showSettings, setShowSettings] = React.useState(false)
  return (
    <div className="topbar">
      <div className="brand-row">
        <div className="brand">灵兽觉醒<small>魂域之战</small></div>
        <div className="row">
          {data.infiniteCurrency && <span className="bear-chip"><img src="/assets/ui/strawberry-bear.png" alt="" style={{ width: 14, height: 14, borderRadius: 3 }} />无限</span>}
          {data.testMode && <span className="tag" style={{ color: '#fb7185' }}>测试档</span>}
          <button className="icon-btn" title="设置" onClick={() => setShowSettings(true)}><Icon name="settings" size={15} /></button>
          <button className="icon-btn" title="邮件" onClick={() => setScreen('mail')}><Icon name="mail" size={15} /></button>
        </div>
      </div>
      <div className="res-strip">
        {(['gold', 'diamond', 'stamina', 'summonTicket', 'activityCoin'] as const).map(k => (
          <div className={`res-pill ${data.infiniteCurrency ? 'infinite' : ''}`} key={k}>
            <ResIcon k={k} size={12} />
            <span style={{ color: RES_COLOR[k] }}>{data.infiniteCurrency ? '∞' : data.resources[k].toLocaleString()}</span>
          </div>
        ))}
      </div>
      {showSettings && <Modal onClose={() => setShowSettings(false)} title="系统设置">
        <div className="list-row"><div><b>背景音乐</b><div className="muted">主城与战斗 BGM</div></div><button className={`btn sm ${data.settings.bgm ? 'green' : 'ghost'}`} onClick={() => setSetting('bgm', !data.settings.bgm)}>{data.settings.bgm ? '开启' : '关闭'}</button></div>
        <div className="list-row"><div><b>战斗音效</b><div className="muted">技能、命中、召唤音效</div></div><button className={`btn sm ${data.settings.sfx ? 'green' : 'ghost'}`} onClick={() => setSetting('sfx', !data.settings.sfx)}>{data.settings.sfx ? '开启' : '关闭'}</button></div>
        <div className="list-row"><div><b>草莓熊 · 无限货币</b><div className="muted">所有资源显示 ∞，抽卡、升级、商店等消费不再扣除</div></div><button className={`btn sm ${data.infiniteCurrency ? 'gold' : 'ghost'}`} onClick={toggleInfiniteCurrency}>{data.infiniteCurrency ? '已开启 / 关闭' : '开启'}</button></div>
        <div className="list-row"><div><b>全解锁测试模式</b><div className="muted">解锁全部 50 只灵兽、满级满星与海量资源；关闭后恢复正式存档</div></div><button className={`btn sm ${data.testMode ? 'gold' : ''}`} onClick={toggleTestMode}>{data.testMode ? '关闭测试档' : '开启测试档'}</button></div>
        <div className="list-row"><div><b>重置存档</b><div className="muted">清空本地进度并重新开始（不可撤销）</div></div><button className="btn sm ghost" onClick={() => { if (window.confirm('确定重置全部存档？')) { resetSave(); setShowSettings(false) } }}>重置</button></div>
        <div className="muted" style={{ textAlign: 'center', marginTop: 10 }}>灵兽觉醒 · 魂域之战 v0.1.1 · 个人非商用学习版<br />图像/音频资源来自 spirit-beasts 仓库，已剔除异常页面截图</div>
      </Modal>}
    </div>
  )
}

const NAV: { key: Screen; icon: IconName; label: string }[] = [
  { key: 'home', icon: 'home', label: '主城' },
  { key: 'campaign', icon: 'swords', label: '主线' },
  { key: 'roster', icon: 'paw', label: '灵兽' },
  { key: 'formation', icon: 'shield', label: '阵容' },
  { key: 'gacha', icon: 'sparkle', label: '召唤' },
  { key: 'events', icon: 'gift', label: '活动' },
]

export function BottomNav() {
  const screen = useGame(s => s.screen)
  const setScreen = useGame(s => s.setScreen)
  return (
    <nav className="bottom-nav">
      {NAV.map(n => (
        <button key={n.key} className={`nav-item ${screen === n.key ? 'active' : ''}`} onClick={() => setScreen(n.key)}>
          <Icon name={n.icon} size={20} />
          <span>{n.label}</span>
        </button>
      ))}
    </nav>
  )
}
