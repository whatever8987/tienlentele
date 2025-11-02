import { MoveContext } from "@actions/onMessage"
import { advanceTurn, checkRoundEnd, completeRound } from "@helpers/roundManagement"
import { broadcast, sendError } from "@helpers/send"
import { MyRoom } from "@typings/room"

export async function playerPassTurn({
  client,
  player,
  playerID,
  room
}: MoveContext): Promise<void> {
  if (room.state.status !== "playing") return sendError(client, "notStarted")

  if (room.state.currentPlayer !== player.info.id) {
    return sendError(client, "notYourMove")
  }

  // Check if player has already passed in this round
  const alreadyPassed = room.state.passedPlayers.includes(String(player.info.id))
  if (alreadyPassed) {
    return sendError(client, "unknownAction")
  }

  // Mark player as passed
  room.state.passedPlayers.push(String(player.info.id))
  player.playerState = "passed"

  // Broadcast pass action
  broadcast(room, "playerPassTurn", {
    playerFrom: playerID
  })

  // Check if round should end (all players passed)
  if (checkRoundEnd(room)) {
    await completeRound(room)
    return
  }

  // Advance turn to next player
  advanceTurn(room)
}

