import React from 'react'
import { BY_ID, SIGN_IN_REWARDS, UP_BANNER } from '../data/content'
import { calcStats } from '../engine/progression'
import { useGame, type Screen } from '../store/gameStore'
import type { IconName } from './Icons'
import { Icon } from './Icons'
import { ResIcon, RES_LABEL, RewardChips } from './common'
import type { Resources } from '../types'

export function HomeScreen() {
  const data = useGame(s => s.data)
  const setScreen = useGame(s => s.setScreen)
  const claimIdle = useGame(s => s.claimIdle)
  const claimSignIn = useGame(s => s.claimSignIn)
  const claimMail = useGame(s => s.claimMail)
  const toggleInfiniteCurrency = useGame(s => s.toggleInfiniteCurrency)
  const refillStamina = useGame(s => s.refillStamina)
  const startBattle = useGame(s => s.startBattle)

  const teamIds = [...data.formation.front, ...data.formation.back].filter(Boolean) as string[]
  const power = teamIds.reduce((a, id) => a + (data.owned[id] ? calcStats(data.owned[id], data.formation).power : 0), 0)
  const minutes = Math.min(480, Math.max(0, Math.floor((Date.now() - data.idleLast) / 60000)))
  const cleared = Object.keys(data.campaign).length
  const up = BY_ID[UP_BANNER.creatureId]
  const signDay = data.signIn.length
  const bearMail = data.mail.find(m => m.id === 'strawberry_bear')
  const supplyOn = data.infiniteCurrency

  const quick: { icon: IconName; label: string; screen: Screen }[] = [
    { icon: 'map', label: '资源秘境', screen: 'dungeon' },
    { icon: 'tower', label: '魂塔', screen: 'tower' },
    { icon: 'dragon', label: '世界BOSS', screen: 'boss' },
    { icon: 'trophy', label: '竞技场', screen: 'arena' },
    { icon: 'shop', label: '商店', screen: 'shop' },
    { icon: 'scroll', label: '任务', screen: 'quests' },
    { icon: 'mail', label: '邮件', screen: 'mail' },
    { icon: 'shield', label: '阵容', screen: 'formation' },
  ]

  return (
    <div>
      {/* 草莓熊来信横幅 */}
      <div className="bear-banner" onClick={() => setScreen('mail')}>
        <img className="bear-avatar" src="/assets/ui/strawberry-bear.png" alt="草莓熊" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="bb-title">草莓熊的邮件</div>
          <div className="bb-sub">嘿，收藏家！信箱里给你留了点东西～</div>
        </div>
        <Icon name="chevron" size={16} style={{ color: 'var(--gold-hi)' }} />
      </div>

      {/* 无限补给状态卡 */}
      <div className="panel supply-card">
        <div className="sc-head">
          <span className="sc-title">无限补给状态</span>
          <span className={`sc-state ${supplyOn ? 'on' : ''}`}>{supplyOn ? '已开启 · 无限补给' : '未开启 · 真实手游节奏'}</span>
        </div>
        <div className="sc-desc">
          开启后，抽卡、升级、突破、升星、魂环魂骨强化、商店兑换均不消耗货币与体力；可随时在设置或邮件页关闭，回到真实节奏。
        </div>
        <div className="row" style={{ gap: 7 }}>
          <button className={`btn sm ${supplyOn ? 'ghost' : 'gold'}`} onClick={toggleInfiniteCurrency}>
            {supplyOn ? '关闭无限补给' : '开启无限补给'}
          </button>
          <button className="btn sm green" onClick={refillStamina}><Icon name="bolt" size={11} /> 补充活力</button>
        </div>
      </div>

      {/* 草莓熊补给包正文卡 */}
      {bearMail && (
        <div className="panel bear-mail" style={{ marginBottom: 9 }}>
          <div className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
            <img className="bear-avatar" src={bearMail.avatar} alt="草莓熊" />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--ink)' }}>草莓熊 · 岁华初启</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#9a6f26', marginTop: 2 }}>给收藏家的无限补给包</div>
            </div>
          </div>
          <div className="sc-desc" style={{ marginBottom: 4 }}>{bearMail.body}</div>
          {bearMail.rewards && (
            <div className="attach-line">
              {Object.entries(bearMail.rewards).filter(([, v]) => (v ?? 0) > 0).slice(0, 8).map(([k, v], i) => (
                <span className={`attach-chip c${i % 4}`} key={k}>
                  <ResIcon k={k as keyof Resources} size={10} />{RES_LABEL[k as keyof Resources] || k} ×{v}
                </span>
              ))}
            </div>
          )}
          <button className="btn sm gold" style={{ marginTop: 8 }} disabled={bearMail.claimed} onClick={() => claimMail(bearMail.id)}>
            {bearMail.claimed ? (supplyOn ? '无限补给已生效' : '已领取') : '领取无限补给包'}
          </button>
        </div>
      )}

      <div className="hero-banner">
        <img className="bg" src="/assets/bg/battle_bg_2.png" alt="" />
        <span className="ornament tl" /><span className="ornament br" />
        <div className="hero-info">
          <h2>魂域启程</h2>
          <p>集结灵兽，缔结魂契，<br />登顶魂域之巅！</p>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn gold sm" onClick={() => startBattle({ kind: 'campaign', chapter: Math.min(6, Math.floor(cleared / 10) + 1), stage: (cleared % 10) + 1 })}><Icon name="swords" size={13} /> 继续推图</button>
            <button className="btn sm" onClick={() => setScreen('gacha')}><Icon name="sparkle" size={13} /> 召唤</button>
          </div>
        </div>
        <img className="hero-art" src={BY_ID['384'].art} alt="烈空坐" />
      </div>

      <div className="section-title">出战战队 <span className="sub">主线 {cleared}/60 关 · 魂塔 {data.towerFloor}/50 层</span></div>
      <div className="panel">
        <div className="between">
          <div>
            <div style={{ fontSize: 13, fontWeight: 800 }}>当前阵容</div>
            <div className="muted">战力 <b style={{ color: '#9a6f26', fontFamily: 'Pixeloid, monospace', fontSize: 14 }}>{power.toLocaleString()}</b> · 3 前排 + 3 后排</div>
          </div>
          <button className="btn sm ghost" onClick={() => setScreen('formation')}>调整阵容</button>
        </div>
        <div className="row" style={{ marginTop: 8, gap: 5 }}>
          {teamIds.map(id => <img key={id} src={BY_ID[id]?.icon} alt={BY_ID[id]?.name} style={{ width: 44, height: 38, objectFit: 'contain', background: 'rgba(201,161,90,.14)', borderRadius: 7, padding: 2, border: '1px solid rgba(201,161,90,.3)' }} />)}
        </div>
      </div>

      <div className="section-title">限时活动 <span className="sub">每日刷新</span></div>
      <div className="feature-banner" onClick={() => setScreen('gacha')}>
        <img className="fb-art" src={up.art} alt={up.name} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--gold-hi)' }}>{UP_BANNER.feature}</div>
          <div className="muted" style={{ color: 'var(--gold-pale)' }}>限定 UR 概率提升，50 抽必得 SSR 以上</div>
        </div>
        <button className="btn sm gold">前往 <Icon name="chevron" size={11} /></button>
      </div>
      <div className="feature-banner alt" onClick={() => setScreen('events')}>
        <div className="fb-art fb-icon"><Icon name="calendar" size={26} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--gold-hi)' }}>七日签到 · 第 {Math.min(7, signDay + 1)} 天</div>
          <div className="muted" style={{ color: 'var(--gold-pale)' }}>今日：{signDay < 7 ? `钻石 ${SIGN_IN_REWARDS[signDay].diamond} + 召唤券` : '已全部领取'}</div>
        </div>
        <button className="btn sm gold" onClick={e => { e.stopPropagation(); claimSignIn() }}>{signDay < 7 ? '领取' : '完成'}</button>
      </div>

      <div className="panel" style={{ marginTop: 10 }}>
        <div className="between">
          <div className="row"><Icon name="clock" size={15} style={{ color: '#9a6f26' }} /><span style={{ fontWeight: 800, fontSize: 13 }}>挂机收益</span></div>
          <span className="muted">已积累 {minutes} 分钟 / 上限 8 小时</span>
        </div>
        <div className="reward-line">
          <span className="reward-chip"><ResIcon k="gold" size={11} />魂币 ×{(minutes * (110 + Math.max(1, Math.floor(cleared / 10)) * 45)).toLocaleString()}</span>
          <span className="reward-chip"><ResIcon k="expPotion" size={11} />药剂 ×{Math.floor(minutes / 4) * (1 + Math.floor(Math.max(1, Math.floor(cleared / 10)) / 2))}</span>
        </div>
        <button className="btn gold block sm" style={{ marginTop: 8 }} onClick={claimIdle}>领取挂机收益</button>
      </div>

      <div className="section-title">玩法入口</div>
      <div className="quick-grid">
        {quick.map(q => <button key={q.screen} className="quick" onClick={() => setScreen(q.screen)}><Icon name={q.icon} size={22} /><span>{q.label}</span></button>)}
      </div>

      <div className="panel" style={{ marginTop: 10 }}>
        <div className="between"><b style={{ fontSize: 13 }}>开服狂欢</b><button className="btn sm ghost" onClick={() => setScreen('events')}>全部活动</button></div>
        <div className="muted" style={{ marginTop: 4 }}>邮件领取 1200 钻石 + 10 连召唤券；完成七日目标再领大量高级召唤券与 UR 碎片。</div>
        <RewardChips rewards={{ diamond: 1200, summonTicket: 10, advancedTicket: 3 }} />
      </div>
    </div>
  )
}
