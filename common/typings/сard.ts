import { Schema, type } from "@colyseus/schema"

export const cardSuits = ["hearts", "diamonds", "clubs", "spades"] as const
export type CardSuit = (typeof cardSuits)[number]

export const cardRanks = [
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
  "A",
  "2"
] as const
export type CardRank = (typeof cardRanks)[number]

export type CombinationType =
  | "single"
  | "pair"
  | "three"
  | "straight"
  | "four"
  | null

export class CardDataClass extends Schema {
  @type("string") suit: CardSuit
  @type("string") rank: CardRank
  @type("number") value: number // Numeric value for comparison (3♠ = 1.0, 2♠ = 52.0)

  constructor(suit: CardSuit, rank: CardRank, value: number) {
    super()

    this.suit = suit
    this.rank = rank
    this.value = value
  }
}

export type CardData = InstanceType<typeof CardDataClass>

export class CombinationDataClass extends Schema {
  @type([CardDataClass]) cards = new ArraySchema<CardDataClass>()
  @type("string") type: CombinationType
  @type("number") playerId: number
  @type("number") beatCount: number // How many times this combination has been beaten

  constructor(
    cards: CardDataClass[],
    type: CombinationType,
    playerId: number,
    beatCount: number = 0
  ) {
    super()

    cards.forEach((card) => this.cards.push(card))
    this.type = type
    this.playerId = playerId
    this.beatCount = beatCount
  }
}

export type CombinationData = InstanceType<typeof CombinationDataClass>
