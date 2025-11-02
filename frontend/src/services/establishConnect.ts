import { client } from "@services/colyseus"
import { InitResult } from "@tma.js/sdk-react"
import { Game } from "@typings/game"
import { getUser } from "@utils/getUser"
import { serialize } from "@utils/serialize"
import { Room } from "colyseus.js"
import { MyState } from "common"
import { Dispatch, SetStateAction } from "react"

export const establishConnect = async (
  initData: InitResult["initData"] | null,
  initDataRaw: string | undefined,
  gameId: string | null,
  privateGame: boolean,
  doCreate: boolean,
  bet: number,
  minPlayers: number,
  maxPlayers: number,
  setGame: Dispatch<SetStateAction<Game>>
): Promise<Room> => {
  if (initData === null || initData.user === null) throw Error("no initData")
  
  // Check if client is available (client is null on server)
  if (!client) {
    throw new Error("Colyseus client not available. Make sure you're in the browser.")
  }

  const player = {
    id: initData.user.id,
    name: initData.user.firstName
  }
  const params = JSON.parse(
    JSON.stringify({
      bet,
      id: gameId,
      initDataRaw,
      maxPlayers,
      minPlayers,
      player,
      privateGame
    })
  )

  const maxAttempts = 30
  const delay = 100

  const tryConnect = async (): Promise<Room<MyState> | null> => {
    let attempts = 0

    let reconnectionToken = localStorage.getItem(
      `${initData.user.id}_lastGameReconnectionToken`
    )

    while (attempts < maxAttempts) {
      try {
        if (
          (gameId && gameId !== reconnectionToken?.split(":")[0]) ||
          (gameId && !reconnectionToken)
        ) {
          try {
            console.log("🔄 Joining game by ID:", gameId)
            return await client.joinById<MyState>(gameId, params)
          } catch (e) {
            console.log("❌ Failed to join by ID, creating new game:", e)
            return await client.create<MyState>("game", params)
          }
        } else if (reconnectionToken) {
          console.log("🔄 Reconnecting to game:", reconnectionToken)
          return await client.reconnect(reconnectionToken)
        } else {
          if (doCreate) {
            console.log("➕ Creating new game with params:", params)
            return await client.create<MyState>("game", params)
          } else {
            console.log("🔍 Joining or creating game...")
            return await client.joinOrCreate<MyState>("game", params)
          }
        }
      } catch (e) {
        console.error("❌ Game connection error (attempt", attempts + 1, "):", e)
        console.error("Params:", params)
        console.error("Game ID:", gameId)
        console.error("Do Create:", doCreate)
        attempts++

        if (attempts >= maxAttempts) {
          console.error("❌ Max connection attempts reached (", maxAttempts, ")")
          return null
        }

        await new Promise((resolve) =>
          setTimeout(resolve, reconnectionToken ? 1 : delay)
        )

        if (reconnectionToken) {
          reconnectionToken = undefined
          localStorage.removeItem(
            `${initData.user.id}_lastGameReconnectionToken`
          )
        }
      }
    }

    return null
  }

  const connectToGame = async (): Promise<Room> => {
    const connect = await tryConnect()

    if (connect === null) {
      // Provide more detailed error message
      const wsUrl = client?.endpoint || "unknown"
      const errorMsg = `Failed to connect to game server after ${maxAttempts} attempts. ` +
        `WebSocket URL: ${wsUrl}. ` +
        `Check if backend is running and WebSocket connection is available.`
      console.error("❌ Connection failed:", errorMsg)
      throw new Error(errorMsg)
    }

    const updateState = (state: MyState) => {
      const gameState = state.toJSON() as unknown as Game

      serialize(state, gameState)

      setGame(gameState)
    }

    connect.onStateChange((state) => updateState(state))
    connect.state.listen("status", () => getUser(initDataRaw))

    connect.onLeave(async (code) => {
      if (code === 4003) return

      if (code !== 4000) await connectToGame()
    })

    return connect
  }

  return await connectToGame()
}
