import { DimensionContext } from "@contexts/Dimension"
import { CardDataClass } from "common"
import React, { useContext } from "react"
import { cardSuitSymbols } from "@utils/cardSuitsCode"

export interface CardProps {
  card: CardDataClass
  type: "inFan" | "main"
}

const fullWidth = 3910
const fullHeight = 1380
export const cardWidth = 230
export const cardHeight = 345

// Card sprite positions for Tien Len
// Assuming cards are arranged: suits (rows) x ranks (columns)
const suits = ["spades", "clubs", "diamonds", "hearts"] as const
const ranks = ["3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "2"] as const

export default function Card({ card, type }: CardProps) {
  const { cardScale } = useContext(DimensionContext)

  const scale = cardScale + (type === "main" ? 0.1 : 0)

  // Calculate sprite position
  const suitIndex = suits.indexOf(card.suit)
  const rankIndex = ranks.indexOf(card.rank)

  const xPos = -rankIndex * cardWidth
  const yPos = -suitIndex * cardHeight

  return (
    <div
      style={{
        backgroundImage: "url(/assets/cards_deck.svg)",
        backgroundOrigin: "border-box",
        backgroundPosition: `${xPos * scale}px ${yPos * scale}px`,
        backgroundSize: `${fullWidth * scale}px ${fullHeight * scale}px`,
        height: `${cardHeight * scale}px`,
        width: `${cardWidth * scale}px`,
        position: "relative"
      }}
    >
      {/* Fallback: Show suit and rank as text if sprite doesn't work */}
      <div
        className="absolute inset-0 flex items-center justify-center text-white opacity-0 hover:opacity-100"
        style={{
          fontSize: `${cardHeight * scale * 0.3}px`,
          fontWeight: "bold",
          textShadow: "2px 2px 4px rgba(0,0,0,0.8)"
        }}
      >
        <div className="text-center">
          <div>{card.rank}</div>
          <div>{cardSuitSymbols[card.suit]}</div>
        </div>
      </div>
    </div>
  )
}
