import React, { useEffect, useRef } from 'react'
import { BattleScreen } from './components/BattleScreen'
import { CampaignScreen } from './components/CampaignScreen'
import { BottomNav, TopBar } from './components/common'
import { FormationScreen } from './components/FormationScreen'
import { GachaScreen } from './components/GachaScreen'
import { HomeScreen } from './components/HomeScreen'
import {
  ArenaScreen, BossScreen, DungeonScreen, EventsScreen, MailScreen, QuestScreen,
  ShopScreen, TowerScreen,
} from './components/PlayScreens'
import { RosterScreen } from './components/RosterScreen'
import { startBgm } from './engine/audio'
import { useGame } from './store/gameStore'

export default function App() {
  const screen = useGame(s => s.screen)
  const toast = useGame(s => s.toast)
  const data = useGame(s => s.data)
  const resetDaily = useGame(s => s.resetDaily)
  const scrollRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => { resetDaily() }, [])
  useEffect(() => {
    if (screen !== 'battle') startBgm(data.settings.bgm, false)
  }, [screen, data.settings.bgm])
  useEffect(() => { scrollRef.current?.scrollTo(0, 0) }, [screen])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => useGame.getState().clearToast(), 2600)
    return () => clearTimeout(timer)
  }, [toast])

  const onFirstTap = () => {
    if (!started.current) {
      started.current = true
      startBgm(data.settings.bgm, screen === 'battle')
    }
  }

  const render = () => {
    switch (screen) {
      case 'home': return <HomeScreen />
      case 'campaign': return <CampaignScreen />
      case 'roster': return <RosterScreen />
      case 'formation': return <FormationScreen />
      case 'gacha': return <GachaScreen />
      case 'events': return <EventsScreen />
      case 'dungeon': return <DungeonScreen />
      case 'tower': return <TowerScreen />
      case 'boss': return <BossScreen />
      case 'arena': return <ArenaScreen />
      case 'shop': return <ShopScreen />
      case 'mail': return <MailScreen />
      case 'quests': return <QuestScreen />
      case 'battle': return null
    }
  }

  return (
    <div className="app" onPointerDown={onFirstTap}>
      {screen !== 'battle' && <TopBar />}
      <div className="scroll" ref={scrollRef}>{render()}</div>
      {screen !== 'battle' && <BottomNav />}
      {screen === 'battle' && <BattleScreen />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
