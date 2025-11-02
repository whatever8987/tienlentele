import { CardDataClass, CardRank, CardSuit } from "../typings/сard"

/**
 * Calculate numeric value for card comparison in Tien Len
 * Card hierarchy: 3♠ (lowest) -> 2♠ (highest)
 * @param rank Card rank
 * @param suit Card suit
 * @returns Numeric value (3♠ = 1.0, 2♠ = 52.0)
 */
export function calculateCardValue(rank: CardRank, suit: CardSuit): number {
  const rankValues: Record<CardRank, number> = {
    "3": 1,
    "4": 2,
    "5": 3,
    "6": 4,
    "7": 5,
    "8": 6,
    "9": 7,
    "10": 8,
    J: 9,
    Q: 10,
    K: 11,
    A: 12,
    "2": 13
  }

  const suitValues: Record<CardSuit, number> = {
    spades: 0, // Highest suit
    clubs: 1,
    diamonds: 2,
    hearts: 3 // Lowest suit
  }

  // Formula: (rankValue - 1) * 4 + suitValue
  // This ensures: 3♠ = 1.0, 3♣ = 2.0, 3♦ = 3.0, 3♥ = 4.0, 4♠ = 5.0, ..., 2♠ = 52.0
  return (rankValues[rank] - 1) * 4 + suitValues[suit] + 1
}

/**
 * Get card value from CardDataClass instance
 */
export function getCardValue(card: CardDataClass): number {
  return card.value
}

