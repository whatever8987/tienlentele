import { MoveContext } from "@actions/onMessage"
import { clearTimer } from "@helpers/clearTimer"
import { calculatePenalties, penaltyToMoney } from "@helpers/calculatePenalties"
import { sendError } from "@helpers/send"
import { updateMetadata } from "@helpers/updateMetadata"
import { updateUser } from "@helpers/updateUser"
import { countPoints } from "@utils/countPoints"
import { PlayerDataClass } from "common"
import { Game } from "common/database"
import { roundNumber } from "common/utils/roundNumber"

function moveToTheEnd(arr: PlayerDataClass[], index: number) {
  if (index < 0 || index >= arr.length) return arr

  const element = arr.splice(index, 1)
  arr.push(element[0])

  return arr
}

export async function surrender({
  client,
  player,
  room
}: MoveContext): Promise<void> {
  if (room.state.status !== "playing") return sendError(client, "notStarted")

  // Calculate penalty points for all players
  room.state.players.forEach((element) => {
    if (element.cards && element.cards.length > 0) {
      element.points = countPoints(Array.from(element.cards))
    } else {
      element.points = 0
    }
  })

  // Calculate penalties with Dem La multipliers
  const penalties = calculatePenalties(room)

  let playersArray = Array.from(room.state.players.values()).sort(
    (a, b) => (a.penaltyPoints || 0) - (b.penaltyPoints || 0)
  )
  
  // Move surrendering player to end
  playersArray = moveToTheEnd(
    playersArray,
    playersArray.findIndex((element) => element.info.id === player.info.id)
  )

  // Calculate win amounts based on penalties
  playersArray.forEach((element) => {
    const penalty = penalties.get(element.info.id) || 0
    element.winAmount = penaltyToMoney(room.state.bet, penalty)
    element.playerState = undefined
  })

  room.state.status = "ended"
  await room.unlock()
  updateMetadata(room)
  room.state.currentPlayer = 0

  clearTimer(room)

  const tax = playersArray.reduce((accumulator, currentValue) => {
    return accumulator + Math.abs(currentValue.winAmount || 0)
  }, 0)

  await Promise.all([
    ...playersArray.map((player) =>
      updateUser(player.info.id, {
        $inc: {
          [`statistics.${player.winAmount > 0 ? "win" : "lose"}`]: 1,
          balance: roundNumber(room.state.bet + player.winAmount)
        }
      })
    ),
    Game.create({
      bet: room.state.bet,
      createdAt: new Date(),
      id: room.roomId,
      players: playersArray.map((element) => ({
        id: element.info.id,
        points: element.points,
        surrender: element.info.id === player.info.id ? true : undefined,
        winAmount: element.winAmount,
        penaltyPoints: element.penaltyPoints
      })),
      status: "surrender",
      tax,
      gameType: "tien_len_dem_la"
    } as any)
  ])
}
