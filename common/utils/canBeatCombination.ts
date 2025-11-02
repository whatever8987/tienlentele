import { CardDataClass, CombinationDataClass, CombinationType } from "../typings/сard"
import { validateCombination } from "./combinations"

/**
 * Check if a new combination can beat the current combination
 * Rules:
 * - Must be same type
 * - Must have higher value (highest card for single/pair/three/four, highest card for straight)
 */
export function canBeatCombination(
  currentCombination: CombinationDataClass | null,
  newCards: CardDataClass[]
): boolean {
  // If no current combination, any valid combination can be played
  if (!currentCombination) {
    return validateCombination(newCards) !== null
  }

  const newType = validateCombination(newCards)

  // Invalid combination cannot beat anything
  if (!newType) return false

  // Must be same type to beat
  if (newType !== currentCombination.type) return false

  // For single, pair, three, four: compare by highest card value
  if (
    newType === "single" ||
    newType === "pair" ||
    newType === "three" ||
    newType === "four"
  ) {
    const currentMaxValue = Math.max(
      ...Array.from(currentCombination.cards).map((c) => c.value)
    )
    const newMaxValue = Math.max(...newCards.map((c) => c.value))

    return newMaxValue > currentMaxValue
  }

  // For straight: compare by highest card value
  if (newType === "straight") {
    const currentMaxValue = Math.max(
      ...Array.from(currentCombination.cards).map((c) => c.value)
    )
    const newMaxValue = Math.max(...newCards.map((c) => c.value))

    return newMaxValue > currentMaxValue
  }

  return false
}

