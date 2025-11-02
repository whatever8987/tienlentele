import { CardDataClass } from "../typings/сard"

/**
 * Sort cards for Tien Len display
 * Sorts by suit first (spades > clubs > diamonds > hearts)
 * Then by rank (3 < 4 < ... < 2)
 */
export function sortTienLenCards(
  cards: CardDataClass[]
): CardDataClass[] {
  const suitOrder: Record<string, number> = {
    spades: 0,
    clubs: 1,
    diamonds: 2,
    hearts: 3
  }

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

  return [...cards].sort((a, b) => {
    const suitDiff = suitOrder[a.suit] - suitOrder[b.suit]
    if (suitDiff !== 0) return suitDiff

    return rankOrder[a.rank] - rankOrder[b.rank]
  })
}

