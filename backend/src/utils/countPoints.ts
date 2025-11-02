import { CardDataClass } from "common"
import { calculatePenaltyPoints } from "@helpers/calculatePenalties"

export function countPoints(cards: CardDataClass[]): number {
  return calculatePenaltyPoints(cards)
}
