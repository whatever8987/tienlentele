import { playerPassTurn, playerPlayCards, surrender } from "@actions/moves"
import { clearTimer } from "@helpers/clearTimer"
import { kickInactive } from "@helpers/kickInactive"
import { setTimer } from "@helpers/setTimer"
import { MyRoom } from "@typings/room"
import { GameEvents } from "common"
import { findLowestValidCombination } from "@utils/findValidCombinations"

export default function timer(room: MyRoom, actor: number, state: GameEvents) {
  clearTimer(room)

  const playerID = String(actor)
  const player = room.state.players.get(playerID)

  if (room.state.status !== "playing" && state === "readyTimeout")
    return kickInactive(room)

  if (
    room.state.status !== "playing" ||
    !player ||
    room.state.currentPlayer !== player.info.id ||
    state !== "playerPlaying"
  )
    return

  if (player.status === "afk")
    return surrender({
      client: null,
      message: {
        type: "playerSurrender"
      },
      player,
      playerID,
      room
    })
  
  player.status = "afk"

  // Try to find a valid combination to play
  if (player.cards && player.cards.length > 0) {
    const validCombination = findLowestValidCombination(
      Array.from(player.cards),
      room.state.currentCombination
    )

    if (validCombination) {
      // Auto-play lowest valid combination
      return playerPlayCards({
        client: null,
        message: {
          cards: validCombination,
          type: "playerPlayCards"
        },
        player,
        playerID,
        room
      })
    }
  }

  // No valid combination found - auto-pass
  return playerPassTurn({
    client: null,
    message: {
      type: "playerPassTurn"
    },
    player,
    playerID,
    room
  })
}
