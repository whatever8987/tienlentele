import { calculateCardValue } from "common/utils/cardValue"

describe("Card Value Calculation", () => {
  describe("calculateCardValue", () => {
    test("should calculate 3♠ as lowest (1.0)", () => {
      expect(calculateCardValue("3", "spades")).toBe(1.0)
    })

    test("should calculate 2♠ as highest (49.0)", () => {
      expect(calculateCardValue("2", "spades")).toBe(49.0)
    })

    test("should calculate 3♣ higher than 3♠", () => {
      expect(calculateCardValue("3", "clubs")).toBe(2.0)
      expect(calculateCardValue("3", "clubs")).toBeGreaterThan(
        calculateCardValue("3", "spades")
      )
    })

    test("should calculate 3♦ higher than 3♣", () => {
      expect(calculateCardValue("3", "diamonds")).toBe(3.0)
      expect(calculateCardValue("3", "diamonds")).toBeGreaterThan(
        calculateCardValue("3", "clubs")
      )
    })

    test("should calculate 3♥ higher than 3♦", () => {
      expect(calculateCardValue("3", "hearts")).toBe(4.0)
      expect(calculateCardValue("3", "hearts")).toBeGreaterThan(
        calculateCardValue("3", "diamonds")
      )
    })

    test("should calculate 4♠ higher than 3♥", () => {
      expect(calculateCardValue("4", "spades")).toBe(5.0)
      expect(calculateCardValue("4", "spades")).toBeGreaterThan(
        calculateCardValue("3", "hearts")
      )
    })

    test("should maintain suit order within same rank", () => {
      const threeSpades = calculateCardValue("5", "spades")
      const threeClubs = calculateCardValue("5", "clubs")
      const threeDiamonds = calculateCardValue("5", "diamonds")
      const threeHearts = calculateCardValue("5", "hearts")

      expect(threeSpades).toBeLessThan(threeClubs)
      expect(threeClubs).toBeLessThan(threeDiamonds)
      expect(threeDiamonds).toBeLessThan(threeHearts)
    })

    test("should calculate all face cards correctly", () => {
      expect(calculateCardValue("J", "spades")).toBe(33.0) // (9-1)*4 + 0 + 1 = 33
      expect(calculateCardValue("Q", "spades")).toBe(37.0) // (10-1)*4 + 0 + 1 = 37
      expect(calculateCardValue("K", "spades")).toBe(41.0) // (11-1)*4 + 0 + 1 = 41
      expect(calculateCardValue("A", "spades")).toBe(45.0) // (12-1)*4 + 0 + 1 = 45
    })

    test("should calculate 2 correctly", () => {
      expect(calculateCardValue("2", "spades")).toBe(49.0) // (13-1)*4 + 0 + 1
      expect(calculateCardValue("2", "hearts")).toBe(52.0) // (13-1)*4 + 3 + 1
    })

    test("should ensure 2♠ is highest", () => {
      const twoSpades = calculateCardValue("2", "spades")
      const aceHearts = calculateCardValue("A", "hearts")

      expect(twoSpades).toBeGreaterThan(aceHearts)
    })
  })
})

