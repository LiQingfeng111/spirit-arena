import React, { useState } from 'react'
import {
  BY_ID, DAILY_QUESTS, DUNGEONS, DUNGEON_TIERS, SEVEN_DAY_GOALS, SHOP_ITEMS,
  SIGN_IN_REWARDS, UP_BANNER, WORLD_BOSSES, towerLevel, towerRewards,
} from '../data/content'
import { useGame } from '../store/gameStore'
import { Icon, type IconName } from './Icons'
import { ResIcon, RES_LABEL, RewardChips } from './common'
import type { Resources } from '../types'

function InlineCost({ k, n }: { k: keyof Resources; n: number }) {
  return <span className="inline-res"><ResIcon k={k} size={11} />{n}</span>
}

export function DungeonScreen() {
  const data = useGame(s => s.data)
  const startBattle = useGame(s => s.startBattle)
  const sweep = useGame(s => s.sweepDungeon)
  const icons: Record<string, IconName> = { gold: 'coin', exp: 'potion', ring: 'ring', bone: 'bone' }
  return (
    <div>
      <div className="section-title">资源秘境 <span className="sub row" style={{ gap: 4 }}><ResIcon k="stamina" size={11} />{data.resources.stamina} · 通关后可扫荡</span></div>
      {DUNGEONS.map(d => (
        <div className="panel" key={d.key} style={{ marginBottom: 9, borderColor: d.color + '66' }}>
          <div className="row">
            <div className="dungeon-icon" style={{ color: d.color, borderColor: d.color + '66', boxShadow: `inset 0 0 14px ${d.color}22` }}><Icon name={icons[d.key]} size={24} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: d.color }}>{d.name}</div>
              <div className="muted">{d.desc}</div>
            </div>
          </div>
          <div className="grid3" style={{ marginTop: 8 }}>
            {DUNGEON_TIERS.map(t => {
              const cleared = !!data.dungeons[`${d.key}-${t.tier}`]
              return (
                <div className="panel2" key={t.tier} style={{ padding: 7 }}>
                  <div style={{ fontSize: 11, fontWeight: 700 }}>{t.name}</div>
                  <div className="muted row" style={{ gap: 3 }}>Lv.{t.level} · <ResIcon k="stamina" size={10} />{t.stamina}</div>
                  <div className="row" style={{ marginTop: 5, gap: 4 }}>
                    <button className="btn sm" style={{ flex: 1, padding: '5px 4px' }} onClick={() => startBattle({ kind: 'dungeon', key: d.key, tier: t.tier })}>挑战</button>
                    {cleared && <button className="btn sm gold" style={{ padding: '5px 4px' }} onClick={() => sweep(d.key, t.tier)}>扫荡</button>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export function TowerScreen() {
  const data = useGame(s => s.data)
  const startBattle = useGame(s => s.startBattle)
  const floor = Math.min(50, data.towerFloor + 1)
  return (
    <div>
      <div className="section-title">魂塔试炼 <span className="sub">最高 {data.towerFloor} / 50 层</span></div>
      <div className="panel" style={{ textAlign: 'center', background: 'linear-gradient(160deg,rgba(124,58,237,.28),rgba(15,12,36,.92))' }}>
        <div className="tower-emblem"><Icon name="tower" size={28} /></div>
        <div style={{ fontSize: 12, color: '#ddd6fe' }}>当前挑战</div>
        <div style={{ fontSize: 30, fontFamily: 'Pixeloid, monospace', color: 'var(--hi)', margin: '4px 0' }}>{floor <= 50 ? `第 ${floor} 层` : '已登顶'}</div>
        <div className="muted">推荐等级 Lv.{towerLevel(floor)} · 通关可继续爬塔</div>
        <div className="reward-line" style={{ justifyContent: 'center' }}>
          {Object.entries(towerRewards(floor)).filter(([, v]) => (v ?? 0) > 0).map(([k, v]) => {
            const key = k as keyof Resources
            return <span className="reward-chip" key={k}><ResIcon k={key} size={11} />{RES_LABEL[key] || k} ×{v}</span>
          })}
        </div>
        <button className="btn gold block" style={{ marginTop: 12 }} disabled={floor > 50} onClick={() => startBattle({ kind: 'tower', floor })}><Icon name="swords" size={14} /> 挑战第 {floor} 层</button>
      </div>
      <div className="section-title">里程碑奖励</div>
      <div className="grid2">
        {[5, 10, 20, 30, 40, 50].map(f => (
          <div className="panel2" key={f} style={{ opacity: data.towerFloor >= f ? 1 : .55 }}>
            <div className="between"><b style={{ fontSize: 12 }}>第 {f} 层</b><Icon name={data.towerFloor >= f ? 'check' : 'lock'} size={13} style={{ color: data.towerFloor >= f ? 'var(--ok)' : '#64748b' }} /></div>
            <div className="muted row" style={{ gap: 3 }}>
              {f % 10 === 0 ? <><ResIcon k="diamond" size={10} />100 + UR 碎片×5</> : <><ResIcon k="ringStone" size={10} />魂环石 · <ResIcon k="boneStone" size={10} />魂骨石</>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function BossScreen() {
  const data = useGame(s => s.data)
  const startBattle = useGame(s => s.startBattle)
  const claim = useGame(s => s.claimBossReward)
  const [sel, setSel] = useState(0)
  const b = WORLD_BOSSES[sel]
  const best = data.bossDamage[b.id] || 0
  const bossArt = BY_ID[b.name.startsWith('烈空坐') ? '384' : b.name.startsWith('固拉多') ? '382' : b.name.startsWith('盖欧卡') ? '383' : '150'].art
  return (
    <div>
      <div className="section-title">世界 BOSS <span className="sub">每日共同讨伐</span></div>
      <div className="tabs">
        {WORLD_BOSSES.map((x, i) => <button key={x.id} className={`tab ${sel === i ? 'active' : ''}`} onClick={() => setSel(i)}>{x.name.split(' · ')[0]}</button>)}
      </div>
      <div className="panel" style={{ background: `linear-gradient(160deg,rgba(127,29,29,.35),rgba(15,12,36,.92)),url(/assets/bg/${b.bg}.png)`, backgroundSize: 'cover', backgroundBlendMode: 'overlay' }}>
        <div className="row">
          <img src={bossArt} style={{ width: 88, height: 88, objectFit: 'contain' }} alt="" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--hi)' }}>{b.name}</div>
            <div className="muted">Lv.{b.level} · {b.desc}</div>
            <div className="muted" style={{ marginTop: 5 }}>个人最高伤害：<b style={{ color: '#fca5a5' }}>{best.toLocaleString()}</b></div>
          </div>
        </div>
        <button className="btn gold block" style={{ marginTop: 10 }} onClick={() => startBattle({ kind: 'boss', bossId: b.id })}><Icon name="swords" size={14} /> 讨伐 BOSS</button>
      </div>
      <div className="section-title">伤害档位奖励</div>
      {[10000, 60000, 180000].map((need, i) => (
        <div className="list-row" key={need}>
          <div><b>伤害 ≥ {need.toLocaleString()}</b><div className="muted row" style={{ gap: 5 }}>
            {i === 0 ? <><InlineCost k="diamond" n={100} /><InlineCost k="ringStone" n={10} /></>
              : i === 1 ? <><InlineCost k="diamond" n={250} /><InlineCost k="boneStone" n={15} /><InlineCost k="soulCoin" n={60} /></>
                : <><InlineCost k="diamond" n={500} /><InlineCost k="advancedTicket" n={2} /><InlineCost k="boneStone" n={30} /></>}
          </div></div>
          <button className="btn sm gold" disabled={best < need || data.bossRewardClaimed[`${b.id}-${i + 1}`]} onClick={() => claim(b.id, i + 1)}>
            {data.bossRewardClaimed[`${b.id}-${i + 1}`] ? '已领' : best >= need ? '领取' : '未达成'}
          </button>
        </div>
      ))}
    </div>
  )
}

export function ArenaScreen() {
  const data = useGame(s => s.data)
  const startBattle = useGame(s => s.startBattle)
  const opponents = ['星落·凌风', '炽炎·赤霄', '潮汐·澜月', '霜雪·寒星', '沙海·砂岩', '圣殿·光羽']
  const idx = data.stats.arena % opponents.length
  const ranks: [number, keyof Resources, number][] = [[900, 'diamond', 200], [600, 'advancedTicket', 2], [300, 'diamond', 800], [100, 'diamond', 1500]]
  return (
    <div>
      <div className="section-title">竞技场 <span className="sub">排名 #{data.arenaRank} · 积分 {data.arenaPoints}</span></div>
      <div className="panel" style={{ textAlign: 'center', background: 'linear-gradient(160deg,rgba(251,191,36,.2),rgba(15,12,36,.92))' }}>
        <div className="tower-emblem" style={{ color: 'var(--warn)' }}><Icon name="trophy" size={28} /></div>
        <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--hi)' }}>第 {data.arenaRank} 名</div>
        <div className="muted">今日剩余挑战 {data.arenaAttempts} / 10 · 胜场 {data.arenaWins}</div>
        <div className="panel2" style={{ marginTop: 10, textAlign: 'left' }}>
          <div className="between"><b style={{ fontSize: 12 }}>对手：{opponents[idx]}</b><span className="muted">积分 +30 / 胜</span></div>
          <div className="muted">阵容战力随排名动态提升，胜利提升排名并获得钻石奖励。</div>
        </div>
        <button className="btn gold block" style={{ marginTop: 10 }} disabled={data.arenaAttempts <= 0} onClick={() => startBattle({ kind: 'arena', opponent: opponents[idx] })}><Icon name="swords" size={14} /> 发起挑战</button>
      </div>
      <div className="section-title">段位奖励</div>
      {ranks.map(([r, k, n]) => (
        <div className="list-row" key={r}>
          <div><b>排名 ≤ {r}</b><div className="muted"><InlineCost k={k} n={n} />{k === 'advancedTicket' ? ' · UR 碎片×20' : ''}</div></div>
          <span className="tag" style={{ color: data.arenaRank <= r ? 'var(--ok)' : '#9ca3c9' }}>{data.arenaRank <= r ? '已达成' : '未达成'}</span>
        </div>
      ))}
    </div>
  )
}

export function EventsScreen() {
  const data = useGame(s => s.data)
  const claimSignIn = useGame(s => s.claimSignIn)
  const claimSeven = useGame(s => s.claimSevenDay)
  const claimQuest = useGame(s => s.claimDailyQuest)
  const setScreen = useGame(s => s.setScreen)
  const [tab, setTab] = useState<'sign' | 'seven' | 'daily' | 'open'>('sign')
  return (
    <div>
      <div className="section-title">活动中心 <span className="sub">持续更新</span></div>
      <div className="tabs">
        {[['sign', '七日签到'], ['seven', '七日目标'], ['daily', '每日任务'], ['open', '开服狂欢']].map(([k, l]) => (
          <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k as typeof tab)}>{l}</button>
        ))}
      </div>
      {tab === 'sign' && <div className="panel">
        <div className="between" style={{ marginBottom: 8 }}><b>连续签到 · 已签 {data.signIn.length}/7 天</b><button className="btn sm gold" disabled={data.signIn.length >= 7} onClick={claimSignIn}>立即签到</button></div>
        <div className="grid4">
          {SIGN_IN_REWARDS.map(r => (
            <div key={r.day} className="panel2" style={{ textAlign: 'center', opacity: data.signIn.includes(r.day) ? .55 : 1, borderColor: r.day === data.signIn.length + 1 ? 'var(--warn)' : undefined }}>
              <div className="muted">第{r.day}天</div>
              <div style={{ color: data.signIn.includes(r.day) ? 'var(--ok)' : 'var(--warn)', display: 'flex', justifyContent: 'center', margin: '3px 0' }}>
                <Icon name={data.signIn.includes(r.day) ? 'check' : 'gift'} size={18} />
              </div>
              <div style={{ fontSize: 10, color: 'var(--hi)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}><ResIcon k="diamond" size={10} />{r.diamond}</div>
            </div>
          ))}
        </div>
      </div>}
      {tab === 'seven' && <div>
        {SEVEN_DAY_GOALS.map(g => {
          const reached = !!data.sevenDay[g.id]
          const claimed = !!data.sevenDayClaimed[g.id]
          return (
            <div className="list-row" key={g.id}>
              <div><b>第{g.day}天 · {g.title}</b><div className="muted">{g.desc}</div><RewardChips rewards={g.reward} /></div>
              <button className="btn sm gold" disabled={!reached || claimed} onClick={() => claimSeven(g.id)}>{claimed ? '已领' : reached ? '领取' : '进行中'}</button>
            </div>
          )
        })}
      </div>}
      {tab === 'daily' && <div>
        {DAILY_QUESTS.map(q => {
          const p = data.dailyQuests[q.id] || { progress: 0, claimed: false }
          return (
            <div className="list-row" key={q.id}>
              <div style={{ flex: 1 }}>
                <div className="between"><b style={{ fontSize: 12 }}>{q.title}</b><span className="muted">{p.progress}/{q.target}</span></div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${Math.min(100, p.progress / q.target * 100)}%` }} /></div>
                <RewardChips rewards={q.reward} />
              </div>
              <button className="btn sm gold" disabled={p.progress < q.target || p.claimed} onClick={() => claimQuest(q.id)}>{p.claimed ? '已领' : '领取'}</button>
            </div>
          )
        })}
      </div>}
      {tab === 'open' && <div>
        <div className="panel" style={{ background: 'linear-gradient(130deg,rgba(147,51,234,.3),rgba(251,191,36,.16))' }}>
          <div className="row" style={{ color: 'var(--hi)', fontWeight: 900, fontSize: 17 }}><Icon name="gift" size={20} /> 开服狂欢 · 魂域启程</div>
          <div className="muted" style={{ margin: '6px 0' }}>登录即领 1200 钻石、10 连召唤券与 3 张高级券；七日目标再送限定 UR 碎片。</div>
          <RewardChips rewards={{ diamond: 1200, summonTicket: 10, advancedTicket: 3 }} />
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm gold" onClick={() => setScreen('mail')}>去邮件领取</button>
            <button className="btn sm" onClick={() => setScreen('gacha')}>前往 UP 池「{UP_BANNER.name}」</button>
          </div>
        </div>
      </div>}
    </div>
  )
}

export function ShopScreen() {
  const data = useGame(s => s.data)
  const buy = useGame(s => s.buyShop)
  const itemIcon: Record<string, IconName> = {
    s_summon: 'ticket', s_adv: 'sparkle', s_exp: 'potion', s_ring: 'ring',
    s_bone: 'bone', s_stamina: 'bolt', s_act_exp: 'potion', s_act_ticket: 'sparkle',
  }
  return (
    <div>
      <div className="section-title">魂域商店 <span className="sub">每日 0 点刷新限购</span></div>
      {SHOP_ITEMS.map(item => {
        const bought = data.shopBought[item.id] || 0
        const currency = item.currency as keyof Resources
        const enough = data.infiniteCurrency || data.resources[currency] >= item.price
        return (
          <div className="list-row" key={item.id}>
            <div className="dungeon-icon" style={{ color: RES_LABEL[currency] ? 'var(--warn)' : '#fff' }}><Icon name={itemIcon[item.id] || 'bag'} size={19} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{item.name} <span className="muted">({bought}/{item.limit})</span></div>
              <div className="muted">{item.desc}</div>
            </div>
            <button className="btn sm gold" disabled={bought >= item.limit || !enough} onClick={() => buy(item.id)}>
              <ResIcon k={currency} size={11} />{item.price}
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function MailScreen() {
  const data = useGame(s => s.data)
  const claim = useGame(s => s.claimMail)
  const read = useGame(s => s.readMail)
  const special = (m: { special?: string }) => m.special === 'infinite'
  return (
    <div>
      <div className="section-title">系统邮件 <span className="sub">{data.mail.filter(m => !m.read).length} 封未读</span></div>
      {data.mail.map(m => (
        <div className={`panel ${special(m) ? 'bear-mail' : ''}`} key={m.id}
          style={{ marginBottom: 8 }}
          onClick={() => !m.read && read(m.id)}>
          <div className="between">
            <div className="row" style={{ gap: 7 }}>
              {m.avatar && <img className="bear-avatar" src={m.avatar} alt={m.sender || '草莓熊'} />}
              <div>
                {m.sender && <div style={{ fontSize: 10, color: '#9a6f26', fontWeight: 800 }}>发件人：{m.sender}</div>}
                <b style={{ fontSize: 13 }}>{m.title}</b>
              </div>
            </div>
            {!m.read && <span className="tag" style={{ color: '#9a6f26' }}>NEW</span>}
          </div>
          <div className="muted" style={{ margin: '5px 0', lineHeight: 1.6 }}>{m.body}</div>
          {special(m) && <div className="bear-infinite-note"><Icon name="sparkle" size={12} /> 领取后解锁「无限补给」：所有消费不再扣除，顶栏显示 ∞</div>}
          {m.rewards && <div className="attach-line">
            {Object.entries(m.rewards).filter(([, v]) => (v ?? 0) > 0).map(([k, v], i) => (
              <span className={`attach-chip c${i % 4}`} key={k}>
                <ResIcon k={k as keyof Resources} size={10} />{RES_LABEL[k as keyof Resources] || k} ×{v}
              </span>
            ))}
          </div>}
          {m.rewards && <button className="btn sm gold" style={{ marginTop: 8 }} disabled={m.claimed} onClick={e => { e.stopPropagation(); claim(m.id) }}>
            {m.claimed ? (special(m) ? (data.infiniteCurrency ? '无限补给已生效' : '已领取') : '已领取') : special(m) ? '领取草莓熊无限补给包' : '领取附件'}
          </button>}
        </div>
      ))}
    </div>
  )
}

export function QuestScreen() {
  const data = useGame(s => s.data)
  const claimQuest = useGame(s => s.claimDailyQuest)
  return (
    <div>
      <div className="section-title">每日任务 <span className="sub">完成获取钻石与活动币</span></div>
      {DAILY_QUESTS.map(q => {
        const p = data.dailyQuests[q.id] || { progress: 0, claimed: false }
        return (
          <div className="list-row" key={q.id}>
            <div style={{ flex: 1 }}>
              <div className="between"><b style={{ fontSize: 12 }}>{q.title}</b><span className="muted">{p.progress}/{q.target}</span></div>
              <div className="muted">{q.desc}</div>
              <RewardChips rewards={q.reward} />
            </div>
            <button className="btn sm gold" disabled={p.progress < q.target || p.claimed} onClick={() => claimQuest(q.id)}>{p.claimed ? '已领' : '领取'}</button>
          </div>
        )
      })}
      <div className="section-title">成长里程碑</div>
      <div className="panel2">
        {Object.entries(data.stats).map(([k, v]) => (
          <div className="between" key={k} style={{ padding: '3px 0' }}>
            <span className="muted">{{ stages: '主线通关', summons: '累计召唤', upgrades: '强化次数', arena: '竞技挑战', idle: '领取挂机', boss: 'BOSS 挑战', tower: '魂塔层数', wins: '战斗胜利' }[k] || k}</span>
            <b style={{ fontFamily: 'Pixeloid, monospace', color: 'var(--hi)' }}>{v}</b>
          </div>
        ))}
      </div>
    </div>
  )
}
