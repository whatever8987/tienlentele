import { ArraySchema } from "@colyseus/schema"
import { GameContext } from "@contexts/Game"
import { DragEndEvent, useDndMonitor } from "@dnd-kit/core"
import CardInFan from "@table/CardInFan"
import type { CardDataClass } from "common"
import { MessageInit } from "common"
import { canBeatCombination, validateCombination } from "common/utils"
import React, { useContext, useState } from "react"

type CardFanProps = {
  cards: ArraySchema<CardDataClass>
  isCurrentMove: boolean
}

export default function CardFan({ cards, isCurrentMove }: CardFanProps) {
  const { room } = useContext(GameContext)
  const [selectedCards, setSelectedCards] = useState<CardDataClass[]>([])

  // Toggle card selection
  const toggleCardSelection = (card: CardDataClass) => {
    if (!isCurrentMove) return

    setSelectedCards((prev) => {
      const index = prev.findIndex(
        (c) => c.suit === card.suit && c.rank === card.rank
      )

      if (index >= 0) {
        // Deselect card
        return prev.filter((_, i) => i !== index)
      } else {
        // Select card
        return [...prev, card]
      }
    })
  }

  // Check if selected cards form a valid combination
  const checkCombination = (
    selected: CardDataClass[],
    currentCombination: any
  ): boolean => {
    if (selected.length === 0) return false

    const combinationType = validateCombination(selected)
    if (!combinationType) return false

    return canBeatCombination(currentCombination, selected)
  }

  // Play selected cards
  const playSelectedCards = () => {
    if (selectedCards.length === 0) return

    const combinationType = validateCombination(selectedCards)
    if (!combinationType) {
      // Invalid combination - clear selection
      setSelectedCards([])
      return
    }

    if (
      !checkCombination(selectedCards, room.state.currentCombination)
    ) {
      // Cannot beat current combination - clear selection
      setSelectedCards([])
      return
    }

    // Send play cards message
    room.send("game", {
      cards: selectedCards.map((c) => ({ suit: c.suit, rank: c.rank, value: c.value })),
      type: "playerPlayCards"
    } as MessageInit)

    // Clear selection after playing
    setSelectedCards([])
  }

  // Pass turn
  const passTurn = () => {
    room.send("game", {
      type: "playerPassTurn"
    } as MessageInit)
  }

  useDndMonitor({
    onDragEnd(event: DragEndEvent) {
      if (event.collisions && event.collisions.length) {
        // Card dropped on main card area - check if valid combination
        const card = event.active.data.current as CardDataClass

        // Add to selection or play single card
        if (selectedCards.length === 0) {
          // Play single card if valid
          const comboType = validateCombination([card])
          if (comboType && canBeatCombination(room.state.currentCombination, [card])) {
            room.send("game", {
              cards: [{ suit: card.suit, rank: card.rank, value: card.value }],
              type: "playerPlayCards"
            } as MessageInit)
          }
        } else {
          // Add to selection and check
          const newSelection = [...selectedCards, card]
          const comboType = validateCombination(newSelection)
          if (comboType && canBeatCombination(room.state.currentCombination, newSelection)) {
            room.send("game", {
              cards: newSelection.map((c) => ({ suit: c.suit, rank: c.rank, value: c.value })),
              type: "playerPlayCards"
            } as MessageInit)
            setSelectedCards([])
          }
        }
      }
    }
  })

  return (
    <div className="fixed">
      {cards.map((card, index) => {
        const isSelected = selectedCards.some(
          (c) => c.suit === card.suit && c.rank === card.rank
        )

        // Check if card can be part of valid combination
        const canBeUsed = isCurrentMove && validateCombination([card]) !== null

        return (
          <CardInFan
            key={index}
            card={card}
            index={index}
            isSelected={isSelected}
            canBeUsed={canBeUsed}
            cardsCount={cards.length}
            onCardClick={toggleCardSelection}
          />
        )
      })}
      
      {/* Action buttons when cards selected */}
      {isCurrentMove && selectedCards.length > 0 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex gap-4">
          <button
            onClick={playSelectedCards}
            disabled={!checkCombination(selectedCards, room.state.currentCombination)}
            className="px-6 py-3 rounded-lg bg-green-500 text-white font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-green-600"
          >
            Play ({selectedCards.length} cards)
          </button>
          <button
            onClick={() => setSelectedCards([])}
            className="px-6 py-3 rounded-lg bg-gray-500 text-white font-semibold hover:bg-gray-600"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  )
}
