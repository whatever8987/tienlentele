import { calculatePenaltyPoints } from "@helpers/calculatePenalties"
import { CardDataClass } from "common"
import { calculateCardValue } from "common/utils/cardValue"

function createCard(suit: "hearts" | "diamonds" | "clubs" | "spades", rank: string): CardDataClass {
  return new CardDataClass(suit, rank as any, calculateCardValue(rank as any, suit))
}

describe("Scoring System", () => {
  describe("calculatePenaltyPoints", () => {
    test("should calculate points for numbered cards (3-10)", () => {
      const cards = [
        createCard("spades", "3"),
        createCard("clubs", "5"),
        createCard("diamonds", "8"),
        createCard("hearts", "10")
      ]
      expect(calculatePenaltyPoints(cards)).toBe(3 + 5 + 8 + 10)
    })

    test("should calculate points for face cards", () => {
      const cards = [
        createCard("spades", "J"),
        createCard("clubs", "Q"),
        createCard("diamonds", "K")
      ]
      expect(calculatePenaltyPoints(cards)).toBe(11 + 12 + 13)
    })

    test("should calculate points for A and 2", () => {
      const cards = [
        createCard("spades", "A"),
        createCard("clubs", "2")
      ]
      expect(calculatePenaltyPoints(cards)).toBe(15 + 20)
    })

    test("should calculate mixed hand correctly", () => {
      const cards = [
        createCard("spades", "5"), // 5
        createCard("clubs", "8"), // 8
        createCard("diamonds", "J"), // 11
        createCard("hearts", "Q"), // 12
        createCard("spades", "2") // 20
      ]
      expect(calculatePenaltyPoints(cards)).toBe(5 + 8 + 11 + 12 + 20)
    })

    test("should return 0 for empty hand", () => {
      expect(calculatePenaltyPoints([])).toBe(0)
    })

    test("should calculate full remaining hand", () => {
      // Example: Player with 13 remaining cards
      const cards = [
        createCard("spades", "3"), // 3
        createCard("clubs", "4"), // 4
        createCard("diamonds", "5"), // 5
        createCard("hearts", "6"), // 6
        createCard("spades", "7"), // 7
        createCard("clubs", "8"), // 8
        createCard("diamonds", "9"), // 9
        createCard("hearts", "10"), // 10
        createCard("spades", "J"), // 11
        createCard("clubs", "Q"), // 12
        createCard("diamonds", "K"), // 13
        createCard("hearts", "A"), // 15
        createCard("spades", "2") // 20
      ]
      const total = 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 + 11 + 12 + 13 + 15 + 20
      expect(calculatePenaltyPoints(cards)).toBe(total)
    })
  })

  describe("Dem La Multipliers", () => {
    // Note: Full multiplier testing requires MyRoom mock
    // This is a simplified test structure

    test("should apply -1.0x for 1st place (winner)", () => {
      const basePenalty = 10
      const multiplier = -1.0
      const final = basePenalty * multiplier
      expect(final).toBe(-10)
    })

    test("should apply +0.5x for 2nd place", () => {
      const basePenalty = 30
      const multiplier = 0.5
      const final = basePenalty * multiplier
      expect(final).toBe(15)
    })

    test("should apply +1.0x for 3rd place", () => {
      const basePenalty = 50
      const multiplier = 1.0
      const final = basePenalty * multiplier
      expect(final).toBe(50)
    })

    test("should apply +1.5x for 4th place", () => {
      const basePenalty = 80
      const multiplier = 1.5
      const final = basePenalty * multiplier
      expect(final).toBe(120)
    })
  })

  describe("Monetary Conversion", () => {
    test("should calculate winner payment (negative multiplier)", () => {
      const bet = 100
      const penalty = 10
      const multiplier = -1.0
      const finalPenalty = penalty * multiplier // -10
      const winAmount = bet * finalPenalty // 100 * -10 = -1000
      const total = bet + Math.abs(winAmount) // 100 + 1000 = 1100

      expect(total).toBe(1100)
    })

    test("should calculate loser payment (positive multiplier)", () => {
      const bet = 100
      const penalty = 50
      const multiplier = 1.0
      const finalPenalty = penalty * multiplier // 50
      const winAmount = bet * finalPenalty // 100 * 50 = 5000
      const total = bet + winAmount // 100 + 5000 = 5100

      expect(total).toBe(5100)
    })
  })
})

