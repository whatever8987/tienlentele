import {
  CardDataClass,
  CombinationDataClass,
  GameStatus,
  PlayerClass,
  PlayerDataClass
} from "common"

export interface Game {
  bet: number
  createdAt: number

  minPlayers: number
  maxPlayers: number

  status: GameStatus

  currentPlayer: number
  lastPlayedPlayer: number
  previousPlayer: number

  maxRoundDuration: number
  timer: number
  gameTimeout: number

  roundNumber: number

  currentCombination: CombinationDataClass | null
  passedPlayers: string[]

  players: Map<string, PlayerDataClass>
  visitors: Map<string, PlayerClass>
}
