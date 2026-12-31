export type Rarity = 'R' | 'SR' | 'SSR' | 'UR'
export type Role = '强攻' | '敏攻' | '控制' | '辅助' | '防御' | '治疗'
export type Faction = '火' | '水' | '草' | '雷' | '冰' | '星灵' | '暗影' | '龙武'

export interface Creature {
  id: string
  name: string
  nameEn: string
  types: string[]
  faction: Faction
  rarity: Rarity
  role: Role
  desc: string
  color: number[]
  legendary: boolean
  base: { hp: number; atk: number; def: number; spd: number }
  skills: { basic: string; active: string; ultimate: string }
  art: string
  icon: string
}

export interface Owned {
  id: string
  level: number
  star: number
  breakthrough: number
  exp: number
  rings: number[]   // 6 slots, level 0..10
  bones: number[]   // 6 slots, level 0..10
  skillLevels: [number, number, number]
  shards: number
}

export interface Resources {
  gold: number
  diamond: number
  stamina: number
  soulCoin: number
  expPotion: number
  ringStone: number
  boneStone: number
  summonTicket: number
  advancedTicket: number
  activityCoin: number
}

export interface UnitStats {
  hp: number
  atk: number
  def: number
  spd: number
  power: number
}

export interface FormationSlots {
  front: (string | null)[]
  back: (string | null)[]
}

export interface BattleUnit {
  uid: string
  id: string
  side: 'ally' | 'enemy'
  pos: 'front' | 'back'
  slot: number
  name: string
  art: string
  rarity: Rarity
  role: Role
  faction: Faction
  hp: number
  maxHp: number
  atk: number
  def: number
  spd: number
  energy: number
  atb: number
  alive: boolean
  buffs: Record<string, number>
  shield: number
  level: number
  star: number
}

export interface BattleState {
  units: BattleUnit[]
  round: number
  status: 'running' | 'victory' | 'defeat'
  log: string[]
  activeUid: string | null
  speed: 1 | 2 | 3
  auto: boolean
  source: BattleSource
  turns: number
  floats: { uid: string; text: string; kind: 'dmg' | 'heal' | 'crit' | 'buff' | 'miss'; seq: number }[]
  hitUid: string | null
}

export type BattleSource =
  | { kind: 'campaign'; chapter: number; stage: number }
  | { kind: 'dungeon'; key: string; tier: number }
  | { kind: 'tower'; floor: number }
  | { kind: 'boss'; bossId: string }
  | { kind: 'arena'; opponent: string }

export interface BattleRewards {
  gold: number
  expPotion: number
  soulCoin: number
  ringStone: number
  boneStone: number
  diamond: number
  activityCoin: number
  summonTicket?: number
  shards?: Record<string, number>
}

export interface StageInfo {
  chapter: number
  stage: number
  key: string
  name: string
  type: 'normal' | 'elite' | 'boss'
  bg: string
  level: number
  enemies: { id: string; pos: 'front' | 'back'; star: number }[]
  firstReward: BattleRewards
  repeatReward: BattleRewards
  power: number
}

export interface MailItem {
  id: string
  title: string
  body: string
  time: string
  sender?: string
  avatar?: string
  special?: 'infinite'
  rewards?: Partial<Resources>
  read: boolean
  claimed: boolean
}

export interface QuestDef {
  id: string
  title: string
  desc: string
  target: number
  metric: 'stages' | 'summon' | 'upgrade' | 'arena' | 'idle' | 'boss' | 'tower'
  reward: Partial<Resources>
}

export interface SaveData {
  version: number
  resources: Resources
  owned: Record<string, Owned>
  formation: FormationSlots
  campaign: Record<string, { stars: number; clears: number }>
  chapterChests: Record<string, boolean>
  dungeons: Record<string, number>
  towerFloor: number
  bossDamage: Record<string, number>
  bossClaimed: Record<string, boolean>
  bossRewardClaimed: Record<string, boolean>
  arenaRank: number
  arenaPoints: number
  arenaAttempts: number
  arenaWins: number
  signIn: number[]      // days claimed
  sevenDay: Record<string, boolean>       // milestone reached
  sevenDayClaimed: Record<string, boolean> // reward claimed
  dailyQuests: Record<string, { progress: number; claimed: boolean }>
  dailyReset: string
  mail: MailItem[]
  shopBought: Record<string, number>
  pity: { normal: number; advanced: number; guaranteeSSR: boolean }
  idleLast: number
  stats: { stages: number; summons: number; upgrades: number; arena: number; idle: number; boss: number; tower: number; wins: number }
  settings: { bgm: boolean; sfx: boolean; auto: boolean; speed: 1 | 2 | 3 }
  testMode: boolean
  infiniteCurrency: boolean
  tutorialDone: boolean
  createdAt: number
}
