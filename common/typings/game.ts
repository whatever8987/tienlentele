import { ArraySchema, filter, MapSchema, Schema, type } from "@colyseus/schema"

import { PlayerClass, PlayerDataClass } from "./player"
import { CardDataClass, CombinationDataClass } from "./сard"

export const maxPlayers = 4 as const
export const minPlayers = 2 as const
export const minBet = 10 as const
export const defaultBet = 20 as const

export const gameEventsArray = [
  "gameEnded",
  "playerWon",
  "playerJoined",
  "playerLeft",
  "playerPlaying",
  "playerToggledReady",
  "playerPlayCards",
  "playerPassTurn",
  "playerSurrender",
  "readyTimeout",
  "roundComplete",
  "autoWinDetected",
  "lastCardAnnounced"
] as const
export type GameEvents = (typeof gameEventsArray)[number]

export const gameErrorsArray = [
  "alreadyStarted",
  "invalidCombination",
  "cannotBeat",
  "mustPlayThreeOfSpades",
  "notYourMove",
  "notStarted",
  "notEnoughBalance",
  "unknownAction"
] as const
export type GameErrors = (typeof gameErrorsArray)[number]

export function isGameEvent(type: string | number): type is GameEvents {
  return (
    typeof type === "string" && gameEventsArray.includes(type as GameEvents)
  )
}

export type GameStatus = "waiting" | "playing" | "round_complete" | "ended"

export class MyState extends Schema {
  @type("number") bet: number
  @type("number") createdAt: number

  @type("number") minPlayers: number
  @type("number") maxPlayers: number

  @type("string") status: GameStatus

  @type("number") currentPlayer: number
  @type("number") lastPlayedPlayer: number // Player who last played valid combination
  @type("number") previousPlayer: number

  @type("number") maxRoundDuration: number
  @type("number") timer: number
  @type("number") gameTimeout: number // Max game duration (10 minutes)

  @type("number") roundNumber: number // Current round counter

  @type(CombinationDataClass) currentCombination: CombinationDataClass | null
  @type(["string"]) passedPlayers = new ArraySchema<string>() // Players who passed current round

  @type({ map: PlayerDataClass })
  players: MapSchema<PlayerDataClass, string> = new MapSchema<PlayerDataClass>()

  @type({ map: PlayerClass })
  visitors = new MapSchema<PlayerClass>()

  /**
   * Get next player (always clockwise in Tien Len)
   */
  getNextPlayer(): PlayerDataClass {
    const playersArray = Array.from(this.players.values())
    const currentPlayerIndex = playersArray.findIndex(
      (player) => player.info.id === this.currentPlayer
    )

    const nextPlayerIndex =
      (currentPlayerIndex + 1) % playersArray.length

    const player = this.players.get(
      String(playersArray[nextPlayerIndex].info.id)
    )
    if (!player) throw new Error("Player not found")

    return player
  }
}

export type Game = InstanceType<typeof MyState>

export interface Metadata {
  bet: number
  creatorId: number
  creatorName: string
  maxPlayers: number
  minPlayers: number
  playersCount: number
  status: GameStatus
}
