import { GameErrors, GameEvents } from "./game"
import { CardData } from "./сard"

export interface MessageInit {
  type: GameEvents
  cards?: CardData[] // Array of cards for combinations
}

export interface MessageInput {
  type: GameEvents | GameErrors
  cards?: CardData[] // Array of cards for combinations
  playerFrom?: string
  playerTo?: string
  ok?: boolean
}

export interface ConnectOptions {
  player: {
    id: number
    name: string
    language: string
  }
  id: string
  privateGame: boolean
  bet: number
  initDataRaw: string
  minPlayers: number
  maxPlayers: number
}
