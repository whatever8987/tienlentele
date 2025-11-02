import { DndContext } from "@dnd-kit/core"
import CardFan from "@table/CardFan"
import MainCard from "@table/MainCard"
import { Game } from "@typings/game"
import type { PlayerDataClass } from "common"
import { canBeatCombination, validateCombination } from "common/utils"
import React from "react"

interface CardProps {
  game: Game
  thisPlayer: PlayerDataClass
}

export default function CardTable({ game, thisPlayer }: CardProps) {
  // Check if player has any valid combinations
  const playerHasValidCards =
    typeof thisPlayer.cards === "undefined"
      ? false
      : Array.from(thisPlayer.cards).some((card) => {
          const combo = validateCombination([card])
          return (
            combo !== null &&
            canBeatCombination(game.currentCombination, [card])
          )
        })

  return (
    <DndContext>
      <MainCard
        card={game.currentCombination?.cards?.[0] || null}
        combination={game.currentCombination}
        isCurrentMove={game.currentPlayer === thisPlayer.info.id}
        playerCardsCanBeUsed={playerHasValidCards}
        playerState={thisPlayer.playerState || null}
      />
      {thisPlayer.cards && (
        <CardFan
          cards={thisPlayer.cards}
          isCurrentMove={game.currentPlayer === thisPlayer.info.id}
        />
      )}
    </DndContext>
  )
}
