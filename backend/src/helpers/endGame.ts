import { clearTimer } from "@helpers/clearTimer"
import { calculatePenalties, penaltyToMoney } from "@helpers/calculatePenalties"
import { updateMetadata } from "@helpers/updateMetadata"
import { updateUser } from "@helpers/updateUser"
import { MyRoom } from "@typings/room"
import { countPoints } from "@utils/countPoints"
import { Game } from "common/database"
import { roundNumber } from "common/utils/roundNumber"

export async function endGame(room: MyRoom): Promise<void> {
  // Calculate penalty points for all players
  room.state.players.forEach((player) => {
    if (player.cards && player.cards.length > 0) {
      player.points = countPoints(Array.from(player.cards))
    } else {
      player.points = 0 // Winner has no cards
    }
  })

  // Calculate penalties with Dem La multipliers
  const penalties = calculatePenalties(room)

  // Sort players by penalty points (ascending - lower is better)
  const playersArray = Array.from(room.state.players.values()).sort(
    (a, b) => (a.penaltyPoints || 0) - (b.penaltyPoints || 0)
  )

  // Calculate win amounts based on penalties
  playersArray.forEach((player) => {
    const penalty = penalties.get(player.info.id) || 0
    // Negative penalty means winner (receives money)
    // Positive penalty means loser (pays money)
    player.winAmount = penaltyToMoney(room.state.bet, penalty)
    player.playerState = undefined
  })

  room.state.status = "ended"
  await room.unlock()
  updateMetadata(room)
  room.state.currentPlayer = 0

  clearTimer(room)

  const tax = playersArray.reduce((accumulator, currentValue) => {
    return accumulator + Math.abs(currentValue.winAmount || 0)
  }, 0)

  // Prepare final hands data for game record
  const finalHands: Record<string, any[]> = {}
  const penaltiesRecord: Record<string, number> = {}

  for (const player of playersArray) {
    finalHands[player.info.id.toString()] =
      player.cards?.map((c) => ({
        suit: c.suit,
        rank: c.rank,
        value: c.value
      })) || []
    penaltiesRecord[player.info.id.toString()] = player.penaltyPoints || 0
  }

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
      players: playersArray.map((player) => ({
        id: player.info.id,
        points: player.points,
        winAmount: player.winAmount,
        penaltyPoints: player.penaltyPoints
      })),
      status: "ended",
      tax,
      gameType: "tien_len_dem_la",
      rounds: room.state.roundNumber,
      finalHands,
      penalties: penaltiesRecord
    } as any)
  ])
}
