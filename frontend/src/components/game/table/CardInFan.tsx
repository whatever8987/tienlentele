import { DimensionContext } from "@contexts/Dimension"
import { useDraggable } from "@dnd-kit/core"
import Card from "@table/Card"
import type { CardDataClass } from "common"
import React, { useContext } from "react"

export type CardInFanProps = {
  card: CardDataClass
  index: number
  cardsCount: number
  isSelected?: boolean
  canBeUsed?: boolean
  onCardClick?: (card: CardDataClass) => void
}

const countAngle = (baseAngle: number, cardsCount: number, index: number) => {
  let angle = baseAngle

  if (cardsCount > 13) angle += 8 * (cardsCount - 13)

  return -angle / 2 + (angle / (cardsCount + 1)) * (index + 1)
}

const widthExtension = 0.2

export default function CardInFan({
  card,
  canBeUsed,
  cardsCount,
  index,
  isSelected = false,
  onCardClick
}: CardInFanProps) {
  const dimension = useContext(DimensionContext)

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    data: card,
    id: `${index}_${card.suit}_${card.rank}`
  })

  const rotateAngle = countAngle(80, cardsCount, index)
  const width = window.innerWidth
  const halfOfCards = (cardsCount - 1) / 2
  const shift =
    widthExtension *
    (width / cardsCount) *
    (halfOfCards === index
      ? 0
      : halfOfCards > index
        ? halfOfCards - index
        : index - halfOfCards) *
    (halfOfCards === index ? 0 : halfOfCards > index ? -1 : 1)

  const defaultStyles = {
    left: width / 2 - dimension.cardWidth / 2 + shift,
    top:
      dimension.height -
      dimension.cardHeight *
        (dimension.height / dimension.cardHeight > 4 ? 1.1 : 0.9) +
      (canBeUsed ? -dimension.cardHeight * 0.07 : 0) +
      (isSelected ? -dimension.cardHeight * 0.1 : 0),
    touchAction: "none",
    transform: `rotate(${rotateAngle}deg)`,
    transformOrigin: "bottom",
    opacity: isSelected ? 0.8 : 1,
    border: isSelected ? "3px solid yellow" : "none",
    borderRadius: isSelected ? "8px" : "0"
  }

  const style = transform
    ? {
        ...defaultStyles,
        transform: `translate(${transform.x}px, ${transform.y}px)`,
        zIndex: 11
      }
    : defaultStyles

  return (
    <div
      className={`fixed ${!transform ? "transition-all" : ""} ${
        isSelected ? "ring-4 ring-yellow-400" : ""
      } ${onCardClick ? "cursor-pointer" : ""}`}
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      key={index}
      onClick={() => onCardClick?.(card)}
    >
      <div>
        <Card card={card} type="inFan" />
      </div>
    </div>
  )
}
