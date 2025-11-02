import { CardDataClass } from "common"
import {
  validateCombination,
  validatePair,
  validateSingle,
  validateStraight,
  validateThreeOfAKind
} from "common/utils/combinations"
import { calculateCardValue } from "common/utils/cardValue"

function createCard(suit: "hearts" | "diamonds" | "clubs" | "spades", rank: string): CardDataClass {
  return new CardDataClass(suit, rank as any, calculateCardValue(rank as any, suit))
}

describe("Combination Validation", () => {
  describe("validateSingle", () => {
    test("should validate single card", () => {
      const card = createCard("spades", "5")
      expect(validateSingle([card])).toBe(true)
    })

    test("should reject multiple cards", () => {
      const cards = [createCard("spades", "5"), createCard("clubs", "6")]
      expect(validateSingle(cards)).toBe(false)
    })
  })

  describe("validatePair", () => {
    test("should validate pair of same rank", () => {
      const cards = [createCard("spades", "5"), createCard("clubs", "5")]
      expect(validatePair(cards)).toBe(true)
    })

    test("should reject pair of different ranks", () => {
      const cards = [createCard("spades", "5"), createCard("clubs", "6")]
      expect(validatePair(cards)).toBe(false)
    })

    test("should reject single card", () => {
      const card = createCard("spades", "5")
      expect(validatePair([card])).toBe(false)
    })

    test("should reject three cards", () => {
      const cards = [
        createCard("spades", "5"),
        createCard("clubs", "5"),
        createCard("diamonds", "5")
      ]
      expect(validatePair(cards)).toBe(false)
    })
  })

  describe("validateThreeOfAKind", () => {
    test("should validate three of same rank", () => {
      const cards = [
        createCard("spades", "7"),
        createCard("clubs", "7"),
        createCard("diamonds", "7")
      ]
      expect(validateThreeOfAKind(cards)).toBe(true)
    })

    test("should reject three of different ranks", () => {
      const cards = [
        createCard("spades", "7"),
        createCard("clubs", "7"),
        createCard("diamonds", "8")
      ]
      expect(validateThreeOfAKind(cards)).toBe(false)
    })

    test("should reject pair", () => {
      const cards = [createCard("spades", "7"), createCard("clubs", "7")]
      expect(validateThreeOfAKind(cards)).toBe(false)
    })
  })

  describe("validateStraight", () => {
    test("should validate 3-card straight", () => {
      const cards = [
        createCard("spades", "3"),
        createCard("spades", "4"),
        createCard("spades", "5")
      ]
      expect(validateStraight(cards)).toBe(true)
    })

    test("should validate 5-card straight", () => {
      const cards = [
        createCard("diamonds", "9"),
        createCard("diamonds", "10"),
        createCard("diamonds", "J"),
        createCard("diamonds", "Q"),
        createCard("diamonds", "K")
      ]
      expect(validateStraight(cards)).toBe(true)
    })

    test("should validate K-A-2 sequence (3+ cards required)", () => {
      const cards = [
        createCard("clubs", "K"),
        createCard("clubs", "A"),
        createCard("clubs", "2")
      ]
      expect(validateStraight(cards)).toBe(true)
    })

    test("should reject non-consecutive cards", () => {
      const cards = [
        createCard("spades", "3"),
        createCard("spades", "4"),
        createCard("spades", "6")
      ]
      expect(validateStraight(cards)).toBe(false)
    })

    test("should reject different suits", () => {
      const cards = [
        createCard("spades", "3"),
        createCard("clubs", "4"),
        createCard("spades", "5")
      ]
      expect(validateStraight(cards)).toBe(false)
    })

    test("should reject 2-3 sequence", () => {
      const cards = [createCard("spades", "2"), createCard("spades", "3")]
      expect(validateStraight(cards)).toBe(false)
    })
  })

  describe("validateCombination", () => {
    test("should identify single card", () => {
      const card = createCard("spades", "5")
      expect(validateCombination([card])).toBe("single")
    })

    test("should identify pair", () => {
      const cards = [createCard("spades", "5"), createCard("clubs", "5")]
      expect(validateCombination(cards)).toBe("pair")
    })

    test("should identify three of a kind", () => {
      const cards = [
        createCard("spades", "7"),
        createCard("clubs", "7"),
        createCard("diamonds", "7")
      ]
      expect(validateCombination(cards)).toBe("three")
    })

    test("should identify straight", () => {
      const cards = [
        createCard("spades", "3"),
        createCard("spades", "4"),
        createCard("spades", "5")
      ]
      expect(validateCombination(cards)).toBe("straight")
    })

    test("should identify four of a kind", () => {
      const cards = [
        createCard("spades", "10"),
        createCard("clubs", "10"),
        createCard("diamonds", "10"),
        createCard("hearts", "10")
      ]
      expect(validateCombination(cards)).toBe("four")
    })

    test("should return null for invalid combination", () => {
      const cards = [
        createCard("spades", "5"),
        createCard("clubs", "6"),
        createCard("diamonds", "8")
      ]
      expect(validateCombination(cards)).toBeNull()
    })
  })
})

