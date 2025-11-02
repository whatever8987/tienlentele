import { broadcast } from "@helpers/send"
import { setTimer } from "@helpers/setTimer"
import { MyRoom } from "@typings/room"
import { checkAutoWin } from "./tienLenRules"
import { endGame } from "./endGame"

/**
 * Advance turn to next player
 */
export function advanceTurn(room: MyRoom): void {
  const nextPlayer = room.state.getNextPlayer()
  room.state.currentPlayer = nextPlayer.info.id
  room.state.previousPlayer = room.state.currentPlayer
  setTimer(room, room.state.currentPlayer, "playerPlaying")
}

/**
 * Check if round should end (all players passed)
 */
export function checkRoundEnd(room: MyRoom): boolean {
  const activePlayers = Array.from(room.state.players.values()).filter(
    (p) => !p.cards || p.cards.length > 0
  )

  // If all players passed, round ends
  if (room.state.passedPlayers.length >= activePlayers.length) {
    return true
  }

  // If only one player has cards, round ends
  const playersWithCards = activePlayers.filter(
    (p) => p.cards && p.cards.length > 0
  )
  if (playersWithCards.length <= 1) {
    return true
  }

  return false
}

/**
 * Start a new round (when all players pass)
 */
export async function startNewRound(room: MyRoom): Promise<void> {
  room.state.roundNumber += 1
  room.state.currentCombination = null
  room.state.passedPlayers.clear()

  // Find player with lowest card or first player to start new round
  const activePlayers = Array.from(room.state.players.values()).filter(
    (p) => p.cards && p.cards.length > 0
  )

  if (activePlayers.length === 0) {
    // No players with cards - end game
    return void endGame(room)
  }

  // Start with last player who played (if available) or first active player
  if (room.state.lastPlayedPlayer) {
    const lastPlayer = room.state.players.get(
      String(room.state.lastPlayedPlayer)
    )
    if (lastPlayer && lastPlayer.cards && lastPlayer.cards.length > 0) {
      room.state.currentPlayer = room.state.lastPlayedPlayer
    } else {
      room.state.currentPlayer = activePlayers[0].info.id
    }
  } else {
    room.state.currentPlayer = activePlayers[0].info.id
  }

  room.state.lastPlayedPlayer = room.state.currentPlayer

  broadcast(room, "roundComplete", {
    roundNumber: room.state.roundNumber
  })

  setTimer(room, room.state.currentPlayer, "playerPlaying")
}

/**
 * Complete current round and start new one or end game
 */
export async function completeRound(room: MyRoom): Promise<void> {
  // Check if game should end (player won by playing all cards)
  const activePlayers = Array.from(room.state.players.values()).filter(
    (p) => p.cards && p.cards.length > 0
  )

  if (activePlayers.length <= 1) {
    // Game ended - player won
    return void endGame(room)
  }

  // Start new round
  await startNewRound(room)
}

