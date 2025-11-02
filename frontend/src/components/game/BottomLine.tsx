import { DimensionContext } from "@contexts/Dimension"
import { GameContext } from "@contexts/Game"
import { MessageInit, PlayerDataClass } from "common"
import { canBeatCombination, validateCombination } from "common/utils"
import Image from "next/image"
import { useTranslations } from "next-intl"
import React, { useContext, useEffect, useState } from "react"

type BottomLineProps = {
  thisPlayer: PlayerDataClass
}

export default function BottomLine({ thisPlayer }: BottomLineProps) {
  const { cardHeight } = useContext(DimensionContext)
  const { game, room } = useContext(GameContext)

  const t = useTranslations("BottomLine")

  const [percentage, setPercentage] = useState(100)
  useEffect(() => {
    if (
      (game.status === "playing" &&
        thisPlayer.info?.id === game.currentPlayer) ||
      (game.status !== "playing" && game.timer && !thisPlayer.ready)
    ) {
      const intervalId = setInterval(() => {
        const timeElapsed = Date.now() - (game.timer - game.maxRoundDuration)
        let newPercentage = (timeElapsed / game.maxRoundDuration) * 100

        if (newPercentage < 0) newPercentage = 0
        if (newPercentage > 100) newPercentage = 100

        setPercentage(newPercentage)
      }, 100)

      return () => clearInterval(intervalId)
    } else setPercentage(100)
  }, [thisPlayer, game.currentPlayer])

  const isCurrentMove = game.status === "playing" && game.currentPlayer === thisPlayer.info.id

  // Check if player has any valid single cards
  const hasValidSingleCard =
    typeof thisPlayer.cards !== "undefined" &&
    Array.from(thisPlayer.cards).some((card) => {
      const combo = validateCombination([card])
      return (
        combo !== null &&
        canBeatCombination(game.currentCombination, [card])
      )
    })

  const buttonText =
    game.status !== "playing"
      ? thisPlayer.ready
        ? "ready"
        : "notReady"
      : isCurrentMove
        ? hasValidSingleCard
          ? "playOrPass"
          : "pass"
        : "waitingMove"

  return (
    <div
      className={`fixed bottom-0 flex w-full items-center justify-between rounded-t-2xl bg-[--button-color] ${
        (game.status === "playing" && isCurrentMove) ||
        (game.status !== "playing" && !thisPlayer.ready)
          ? "animate-pulse cursor-pointer"
          : ""
      }`}
      style={{ height: cardHeight * 0.28 }}
      onClick={() => {
        if (game.status !== "playing")
          return room.send("game", {
            type: "playerToggledReady"
          } as MessageInit)

        if (!isCurrentMove) return

        // Pass turn (card selection happens in CardFan)
        room.send("game", {
          type: "playerPassTurn"
        } as MessageInit)
      }}
    >
      <div
        className="transition-width absolute left-0 z-[1] h-full rounded-t-2xl bg-[--button-color-dark] duration-300"
        style={{ width: `${100 - percentage}%` }}
      ></div>
      <div className="relative left-1/2 z-[2] -translate-x-1/2 text-lg font-semibold text-[--button-text-color]">
        {t(buttonText)}
      </div>
      
      {/* Last card announcement - show if player has 1 card */}
      {isCurrentMove && thisPlayer.cardsCount === 1 && (
        <div
          className="z-[3] flex cursor-pointer items-center justify-end pr-4 animate-pulse"
        >
          <button
            type="button"
            className="flex items-center rounded-full bg-[--hint-color-dark] px-4 text-center text-base font-medium text-[--button-text-color] hover:bg-[--hint-color-light] focus:bg-[--hint-color-dark]"
            onClick={(e) => {
              e.stopPropagation()
              // Last card announcement (automatic on play, but can show indicator)
            }}
            style={{
              paddingBottom: `${cardHeight * 0.027}px`,
              paddingTop: `${cardHeight * 0.027}px`
            }}
          >
            <Image
              src={`/assets/blue_fire.svg`}
              alt=""
              width={cardHeight * 0.12}
              height={cardHeight * 0.12}
              className="mr-1 inline-block"
            />
            Last Card
          </button>
        </div>
      )}
    </div>
  )
}
