import { PlayerDataClass } from "common"
import { CardDataClass } from "common/typings/сard"
import { MyRoom } from "@typings/room"

/**
 * Calculate penalty points for remaining cards
 * Cards 3-10: face value
 * J/Q/K: 11/12/13 points
 * A/2: 15/20 points
 */
export function calculatePenaltyPoints(cards: CardDataClass[]): number {
  let points = 0

  for (const card of cards) {
    switch (card.rank) {
      case "3":
      case "4":
      case "5":
      case "6":
      case "7":
      case "8":
      case "9":
      case "10":
        points += Number(card.rank)
        break
      case "J":
        points += 11
        break
      case "Q":
        points += 12
        break
      case "K":
        points += 13
        break
      case "A":
        points += 15
        break
      case "2":
        points += 20
        break
    }
  }

  return points
}

/**
 * Calculate penalties for all players and apply Dem La multipliers
 * First place: -1x penalties (wins money)
 * Second place: +0.5x penalties
 * Third place: +1x penalties
 * Fourth place: +1.5x penalties
 */
export function calculatePenalties(room: MyRoom): Map<number, number> {
  const penalties = new Map<number, number>()

  // Calculate penalty points for each player
  for (const player of room.state.players.values()) {
    if (player.cards && player.cards.length > 0) {
      const penaltyPoints = calculatePenaltyPoints(Array.from(player.cards))
      penalties.set(player.info.id, penaltyPoints)
      player.penaltyPoints = (player.penaltyPoints || 0) + penaltyPoints
    } else {
      penalties.set(player.info.id, 0)
      player.penaltyPoints = player.penaltyPoints || 0
    }
  }

  // Sort players by penalty points (ascending - lower is better)
  const playersArray = Array.from(room.state.players.values()).sort(
    (a, b) => (a.penaltyPoints || 0) - (b.penaltyPoints || 0)
  )

  // Apply Dem La multipliers
  const playerCount = playersArray.length
  const multipliers: Record<number, number> = {
    1: -1.0, // First place wins (negative means they receive money)
    2: 0.5, // Second place pays less
    3: 1.0, // Third place pays normal
    4: 1.5 // Fourth place pays more
  }

  // Calculate final scores based on position
  for (let i = 0; i < playersArray.length; i++) {
    const player = playersArray[i]
    const position = i + 1
    const multiplier = multipliers[position] || 1.0

    const basePenalty = penalties.get(player.info.id) || 0
    const finalPenalty = Math.round(basePenalty * multiplier * 100) / 100

    penalties.set(player.info.id, finalPenalty)
  }

  return penalties
}

/**
 * Convert penalty points to monetary value
 * @param bet The base bet amount
 * @param penaltyPenalty The penalty points (can be negative for winners)
 * @returns Monetary value (negative for winners to add to balance)
 */
export function penaltyToMoney(bet: number, penaltyPenalty: number): number {
  // For winners (negative penalty), they receive bet + winnings
  // For losers (positive penalty), they pay bet + penalties
  return Math.round(bet * penaltyPenalty * 10) / 10
}

