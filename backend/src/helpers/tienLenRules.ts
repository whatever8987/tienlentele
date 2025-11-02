import { PlayerDataClass } from "common"
import { CardDataClass } from "common/typings/сard"
import { validateCombination } from "common/utils"
import { MyRoom } from "@typings/room"

/**
 * Check if player has the three of spades (3♠)
 */
export function hasThreeOfSpades(player: PlayerDataClass): boolean {
  if (!player.cards) return false

  return player.cards.some(
    (card) => card.rank === "3" && card.suit === "spades"
  )
}

/**
 * Find player with three of spades (3♠) - starting player
 */
export function findPlayerWithThreeOfSpades(
  players: Map<string, PlayerDataClass>
): PlayerDataClass | null {
  for (const player of players.values()) {
    if (hasThreeOfSpades(player)) return player
  }
  return null
}

/**
 * Check for 6 pairs auto-win condition
 */
function hasSixPairs(cards: CardDataClass[]): boolean {
  if (cards.length !== 12) return false

  const rankCounts: Record<string, number> = {}
  for (const card of cards) {
    rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1
  }

  let pairCount = 0
  for (const count of Object.values(rankCounts)) {
    if (count === 2) pairCount++
  }

  return pairCount === 6
}

/**
 * Check for 4 three-of-a-kinds auto-win condition
 */
function hasFourThreeOfAKind(cards: CardDataClass[]): boolean {
  if (cards.length !== 12) return false

  const rankCounts: Record<string, number> = {}
  for (const card of cards) {
    rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1
  }

  let threeOfAKindCount = 0
  for (const count of Object.values(rankCounts)) {
    if (count === 3) threeOfAKindCount++
  }

  return threeOfAKindCount === 4
}

/**
 * Check for 13 different cards (no pairs) auto-win condition
 */
function hasThirteenDifferent(cards: CardDataClass[]): boolean {
  if (cards.length !== 13) return false

  const ranks = new Set<string>()
  for (const card of cards) {
    ranks.add(card.rank)
  }

  // All 13 cards must have different ranks (no pairs)
  return ranks.size === 13
}

/**
 * Check if player has an auto-win condition
 */
export function checkAutoWin(player: PlayerDataClass): boolean {
  if (!player.cards || player.cards.length === 0) return false

  const cards = Array.from(player.cards)

  // Check all three auto-win conditions
  if (hasSixPairs(cards)) return true
  if (hasFourThreeOfAKind(cards)) return true
  if (hasThirteenDifferent(cards)) return true

  return false
}

