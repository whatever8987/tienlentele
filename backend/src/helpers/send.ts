import { MyRoom } from "@typings/room"
import { Client } from "colyseus"
import { CardData, GameErrors, GameEvents, MessageInput, Player } from "common"

export function sendError(client: Client<Player>, reason: GameErrors) {
  if (!client) return

  return client.send("game", {
    ok: false,
    type: reason
  } as MessageInput)
}

interface propsSendMessage {
  cards?: CardData[]
}

export function sendMessage(
  client: Client<Player>,
  reason: GameEvents,
  { cards }: propsSendMessage
) {
  if (!client) return

  return client.send(
    "game",
    JSON.parse(
      JSON.stringify({
        cards,
        ok: true,
        type: reason
      } as MessageInput)
    )
  )
}

interface propsBroadcast {
  playerFrom?: string
  playerTo?: string
  cards?: CardData[]
}

export function broadcast(
  room: MyRoom,
  reason: GameEvents,
  { cards, playerFrom, playerTo }: propsBroadcast
): void {
  room.broadcast(
    "game",
    JSON.parse(
      JSON.stringify({
        cards,
        ok: true,
        playerFrom,
        playerTo,
        type: reason
      } as MessageInput)
    )
  )
}
