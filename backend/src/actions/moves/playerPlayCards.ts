import { MoveContext } from "@actions/onMessage"
import { endGame } from "@helpers/endGame"
import { advanceTurn, checkRoundEnd, completeRound } from "@helpers/roundManagement"
import { broadcast, sendError } from "@helpers/send"
import { checkAutoWin, hasThreeOfSpades } from "@helpers/tienLenRules"
import { MyRoom } from "@typings/room"
import { CardDataClass, CombinationDataClass } from "common"
import {
  canBeatCombination,
  validateCombination
} from "common/utils"
import { sortCards } from "@utils/sortCards"

/**
 * Validate if player can play cards (check for 3♠ on first round)
 */
function canPlayCards(
  room: MyRoom,
  playerId: number,
  cards: CardDataClass[]
): { canPlay: boolean; error?: string } {
  // Check if it's the first round and player must play 3♠
  if (room.state.roundNumber === 1 && !room.state.currentCombination) {
    const player = room.state.players.get(String(playerId))
    if (!player) return { canPlay: false, error: "notStarted" }

    // Check if player has 3♠
    const hasThreeSpades = player.cards?.some(
      (c) => c.rank === "3" && c.suit === "spades"
    )

    if (hasThreeSpades) {
      // If player has 3♠, they must play it
      const hasThreeSpadesInCards = cards.some(
        (c) => c.rank === "3" && c.suit === "spades"
      )
      if (!hasThreeSpadesInCards) {
        return { canPlay: false, error: "mustPlayThreeOfSpades" }
      }
    }
  }

  return { canPlay: true }
}

export async function playerPlayCards({
  client,
  message,
  player,
  playerID,
  room
}: MoveContext): Promise<void> {
  if (room.state.status !== "playing") return sendError(client, "notStarted")

  if (room.state.currentPlayer !== player.info.id || !message.cards) {
    return sendError(client, "notYourMove")
  }

  if (!message.cards || message.cards.length === 0) {
    return sendError(client, "invalidCombination")
  }

  // Convert message cards to CardDataClass instances
  const cardsToPlay: CardDataClass[] = []
  const cardIndices: number[] = []

  for (const messageCard of message.cards) {
    const cardIndex = player.cards.findIndex(
      (c) => c.suit === messageCard.suit && c.rank === messageCard.rank
    )

    if (cardIndex === -1) {
      return sendError(client, "invalidCombination")
    }

    cardIndices.push(cardIndex)
    cardsToPlay.push(player.cards[cardIndex])
  }

  // Validate combination
  const combinationType = validateCombination(cardsToPlay)
  if (!combinationType) {
    return sendError(client, "invalidCombination")
  }

  // Check if can beat current combination
  if (!canBeatCombination(room.state.currentCombination, cardsToPlay)) {
    return sendError(client, "cannotBeat")
  }

  // Check if player can play (3♠ rule on first round)
  const canPlay = canPlayCards(room, player.info.id, cardsToPlay)
  if (!canPlay.canPlay) {
    return sendError(client, canPlay.error as any)
  }

  // Remove cards from player's hand
  cardIndices.sort((a, b) => b - a) // Sort descending to remove from end first
  for (const index of cardIndices) {
    player.cards.splice(index, 1)
  }

  player.cards = sortCards(player.cards)
  player.cardsCount = player.cards.length
  player.playerState = null

  // Create combination and update state
  const combination = new CombinationDataClass(
    cardsToPlay,
    combinationType,
    player.info.id,
    0
  )
  room.state.currentCombination = combination
  room.state.lastPlayedPlayer = player.info.id
  room.state.passedPlayers.clear() // Clear passed players when new combination is played

  // Check for auto-win
  if (checkAutoWin(player)) {
    broadcast(room, "autoWinDetected", {
      playerFrom: playerID
    })
    return void endGame(room)
  }

  // Check if player won (no cards left)
  if (player.cards.length === 0) {
    // Last card announcement
    broadcast(room, "lastCardAnnounced", {
      playerFrom: playerID
    })
    return void endGame(room)
  }

  // Check if round should end (all players passed)
  if (checkRoundEnd(room)) {
    await completeRound(room)
    return
  }

  // Advance turn
  advanceTurn(room)

  // Broadcast card play
  broadcast(room, "playerPlayCards", {
    cards: cardsToPlay,
    playerFrom: playerID
  })
}

