import { DimensionContext } from "@contexts/Dimension"
import { GameContext } from "@contexts/Game"
import { useDroppable } from "@dnd-kit/core"
import Card from "@table/Card"
import type { CardDataClass, PlayerState } from "common"
import { MessageInit } from "common"
import Image from "next/image"
import React, { useContext } from "react"

export type MainCardProps = {
  card: CardDataClass | null
  combination: any // CombinationDataClass | null
  isCurrentMove: boolean
  playerCardsCanBeUsed: boolean
  playerState: PlayerState
}

export default function MainCard({
  card,
  combination,
  isCurrentMove,
  playerCardsCanBeUsed,
  playerState
}: MainCardProps) {
  const { room } = useContext(GameContext)
  const { cardHeight, cardScale, cardWidth } = useContext(DimensionContext)

  const { setNodeRef } = useDroppable({
    id: "droppable"
  })

  // Show current combination or single card
  const displayCard = combination?.cards?.[0] || card

  return (
    <div>
      {/* No draw deck in Tien Len - remove card back */}
      
      {/* Display current combination or single card */}
      {displayCard && (
        <div
          className={`fixed left-[30%] top-[23%] ${
            playerCardsCanBeUsed && isCurrentMove && playerState !== "passed"
              ? "animate-pulse"
              : ""
          }`}
          style={{
            top: cardHeight * 0.85
          }}
          ref={setNodeRef}
        >
          <Card card={displayCard} type="main" />
          
          {/* Show combination type if multiple cards */}
          {combination && combination.cards.length > 1 && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black bg-opacity-70 text-white px-3 py-1 rounded text-sm">
              {combination.type} ({combination.cards.length} cards)
            </div>
          )}
        </div>
      )}

      {/* Round number indicator */}
      {room.state.roundNumber && (
        <div
          className="fixed left-[50%] top-[10%] -translate-x-1/2 bg-black bg-opacity-70 text-white px-4 py-2 rounded text-base font-semibold"
        >
          Round {room.state.roundNumber}
        </div>
      )}
    </div>
  )
}
