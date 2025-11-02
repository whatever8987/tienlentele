import { ArraySchema } from "@colyseus/schema"
import { CardDataClass } from "common"
import { sortTienLenCards } from "common/utils"

export function sortCards(cards: ArraySchema<CardDataClass> | CardDataClass[]) {
  const cardArray = Array.isArray(cards) ? cards : Array.from(cards)
  return sortTienLenCards(cardArray) as ArraySchema<CardDataClass>
}
