import { CardDataClass, CombinationDataClass } from "common"
import { canBeatCombination, validateCombination } from "common/utils"

/**
 * Find all valid combinations that can be played by a player
 * Returns array of card indices arrays (each sub-array is a valid combination)
 */
export function findValidCombinations(
  playerCards: CardDataClass[],
  currentCombination: CombinationDataClass | null
): CardDataClass[][] {
  if (!playerCards || playerCards.length === 0) return []

  const validCombinations: CardDataClass[][] = []

  // Generate all possible combinations of cards
  // Single cards
  for (const card of playerCards) {
    const combination = [card]
    if (validateCombination(combination) && canBeatCombination(currentCombination, combination)) {
      validCombinations.push(combination)
    }
  }

  // Pairs (2 cards)
  for (let i = 0; i < playerCards.length - 1; i++) {
    for (let j = i + 1; j < playerCards.length; j++) {
      const combination = [playerCards[i], playerCards[j]]
      if (validateCombination(combination) && canBeatCombination(currentCombination, combination)) {
        validCombinations.push(combination)
      }
    }
  }

  // Three of a kind (3 cards)
  for (let i = 0; i < playerCards.length - 2; i++) {
    for (let j = i + 1; j < playerCards.length - 1; j++) {
      for (let k = j + 1; k < playerCards.length; k++) {
        const combination = [playerCards[i], playerCards[j], playerCards[k]]
        if (validateCombination(combination) && canBeatCombination(currentCombination, combination)) {
          validCombinations.push(combination)
        }
      }
    }
  }

  // Four of a kind (4 cards)
  for (let i = 0; i < playerCards.length - 3; i++) {
    for (let j = i + 1; j < playerCards.length - 2; j++) {
      for (let k = j + 1; k < playerCards.length - 1; k++) {
        for (let l = k + 1; l < playerCards.length; l++) {
          const combination = [playerCards[i], playerCards[j], playerCards[k], playerCards[l]]
          if (validateCombination(combination) && canBeatCombination(currentCombination, combination)) {
            validCombinations.push(combination)
          }
        }
      }
    }
  }

  // Straights (3+ consecutive cards of same suit)
  // Sort cards by suit and rank
  const cardsBySuit: Record<string, CardDataClass[]> = {}
  for (const card of playerCards) {
    if (!cardsBySuit[card.suit]) cardsBySuit[card.suit] = []
    cardsBySuit[card.suit].push(card)
  }

  for (const suit in cardsBySuit) {
    const suitCards = cardsBySuit[suit].sort((a, b) => a.value - b.value)
    
    // Find straights of length 3+
    for (let start = 0; start <= suitCards.length - 3; start++) {
      for (let end = start + 3; end <= suitCards.length; end++) {
        const combination = suitCards.slice(start, end)
        if (validateCombination(combination) && canBeatCombination(currentCombination, combination)) {
          validCombinations.push(combination)
        }
      }
    }
  }

  // If no current combination, any valid combination can be played
  if (!currentCombination) {
    // Return all valid combinations
    return validCombinations.filter((c) => validateCombination(c) !== null)
  }

  return validCombinations
}

/**
 * Find the lowest valid combination (by highest card value)
 */
export function findLowestValidCombination(
  playerCards: CardDataClass[],
  currentCombination: CombinationDataClass | null
): CardDataClass[] | null {
  const validCombinations = findValidCombinations(playerCards, currentCombination)
  
  if (validCombinations.length === 0) return null

  // Find combination with lowest highest card value
  return validCombinations.reduce((lowest, current) => {
    const lowestMax = Math.max(...lowest.map((c) => c.value))
    const currentMax = Math.max(...current.map((c) => c.value))
    
    return currentMax < lowestMax ? current : lowest
  })
}

