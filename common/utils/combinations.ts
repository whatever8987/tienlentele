import { CardDataClass, CombinationType } from "../typings/сard"

/**
 * Validate a single card
 */
export function validateSingle(cards: CardDataClass[]): boolean {
  return cards.length === 1
}

/**
 * Validate a pair (two cards of same rank)
 */
export function validatePair(cards: CardDataClass[]): boolean {
  if (cards.length !== 2) return false
  return cards[0].rank === cards[1].rank
}

/**
 * Validate three of a kind (three cards of same rank)
 */
export function validateThreeOfAKind(cards: CardDataClass[]): boolean {
  if (cards.length !== 3) return false
  return (
    cards[0].rank === cards[1].rank && cards[1].rank === cards[2].rank
  )
}

/**
 * Validate four of a kind (four cards of same rank)
 */
export function validateFourOfAKind(cards: CardDataClass[]): boolean {
  if (cards.length !== 4) return false
  return (
    cards[0].rank === cards[1].rank &&
    cards[1].rank === cards[2].rank &&
    cards[2].rank === cards[3].rank
  )
}

/**
 * Validate a straight (3+ consecutive cards, same suit)
 * Cards must be consecutive in rank and same suit
 */
export function validateStraight(cards: CardDataClass[]): boolean {
  if (cards.length < 3) return false

  // All cards must have same suit
  const firstSuit = cards[0].suit
  if (!cards.every((card) => card.suit === firstSuit)) return false

  // Sort by value
  const sortedCards = [...cards].sort((a, b) => a.value - b.value)

  // Check if consecutive
  for (let i = 1; i < sortedCards.length; i++) {
    const rankOrder: Record<string, number> = {
      "3": 0,
      "4": 1,
      "5": 2,
      "6": 3,
      "7": 4,
      "8": 5,
      "9": 6,
      "10": 7,
      J: 8,
      Q: 9,
      K: 10,
      A: 11,
      "2": 12
    }

    const prevRank = rankOrder[sortedCards[i - 1].rank]
    const currRank = rankOrder[sortedCards[i].rank]

    // Special case: if previous is A and current is 2, it's valid
    if (sortedCards[i - 1].rank === "A" && sortedCards[i].rank === "2")
      continue

    // Special case: if previous is 2, next cannot be 3 (2 is highest)
    if (sortedCards[i - 1].rank === "2") return false

    // Regular consecutive check
    if (currRank !== prevRank + 1) return false
  }

  return true
}

/**
 * Determine the type of combination or null if invalid
 */
export function validateCombination(
  cards: CardDataClass[]
): CombinationType {
  if (cards.length === 0) return null

  if (validateSingle(cards)) return "single"
  if (validatePair(cards)) return "pair"
  if (validateThreeOfAKind(cards)) return "three"
  if (validateStraight(cards)) return "straight"
  if (validateFourOfAKind(cards)) return "four"

  return null
}

