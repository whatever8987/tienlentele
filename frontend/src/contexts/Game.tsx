"use client"

import { ToastContext } from "@contexts/Toast"
import { establishConnect } from "@services/establishConnect"
import { useInitDataSafe } from "@hooks/useInitDataSafe"
import { useSDKContextSafe } from "@hooks/useSDKContextSafe"
import { Game } from "@typings/game"
import { Room } from "colyseus.js"
import type { MessageInput, MyState } from "common"
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams
} from "next/navigation"
import { useTranslations } from "next-intl"
import {
  Context,
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState
} from "react"

type GameProps = {
  game: Game
  room: Room<MyState>
}
export const GameContext: Context<GameProps> = createContext<GameProps>(
  {} as GameProps
)

export function GameProvider({ children }: PropsWithChildren) {
  const t = useTranslations("")
  const showToast = useContext(ToastContext)

  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  const { lang } = useParams()
  const initData = useInitDataSafe()
  const {
    initResult: { initDataRaw }
  } = useSDKContextSafe()

  const [game, setGame] = useState<Game>({} as Game)
  const [room, setRoom] = useState<Room<MyState>>({} as Room<MyState>)
  const [gameId, setGameId] = useState(searchParams.get("tgWebAppStartParam"))

  useEffect(() => {
    const asyncHack = async () => {
      if (pathname.includes("game")) {
        if (room.roomId !== gameId || !room.connection?.isOpen) {
          const parse = searchParams.get("tgWebAppStartParam")
            ? searchParams.get("tgWebAppStartParam").split("_")
            : []

          const privateGame = searchParams.get("private")
            ? searchParams.get("private") === "true"
            : !!parse[1]
          const doCreate = searchParams.get("create")
            ? searchParams.get("create") === "true"
            : !!parse[2]
          const bet = !isNaN(Number(searchParams.get("bet")))
            ? Number(searchParams.get("bet"))
            : !isNaN(Number(parse[3]))
              ? Number(parse[3])
              : undefined
          const minPlayers = !isNaN(Number(searchParams.get("minPlayers")))
            ? Number(searchParams.get("minPlayers"))
            : !isNaN(Number(parse[4]))
              ? Number(parse[4])
              : undefined
          const maxPlayers = !isNaN(Number(searchParams.get("maxPlayers")))
            ? Number(searchParams.get("maxPlayers"))
            : !isNaN(Number(parse[5]))
              ? Number(parse[5])
              : undefined

          let connect: Room<MyState> | null = null
          
          try {
            connect = await establishConnect(
              initData,
              initDataRaw,
              parse[0],
              privateGame,
              doCreate,
              bet,
              minPlayers,
              maxPlayers,
              setGame
            )

            if (connect === null) {
              console.error("❌ Failed to establish connection - redirecting home")
              if (showToast) showToast("Failed to connect to game server", "error")
              return router.replace(`/${lang}/`)
            }
          } catch (error: any) {
            // Handle connection errors gracefully
            console.error("❌ Game connection error:", error)
            
            // Show user-friendly error message
            if (showToast) {
              const errorMsg = error.message?.includes("connection error") 
                ? "Failed to connect to game server. Check if backend is running."
                : error.message || "Connection error"
              showToast(errorMsg, "error")
            }
            
            // Redirect back to home after a delay
            setTimeout(() => {
              router.replace(`/${lang}/`)
            }, 2000)
            
            return
          }

          // Only proceed if connection was successful
          if (!connect) return

          connect.onMessage("game", (message: MessageInput) => {
            if (!message.ok && showToast)
              showToast(t(`error.${message.type}`), "error")

            // Handle Tien Len specific events
            if (message.ok) {
              switch (message.type) {
                case "autoWinDetected":
                  showToast(
                    t(`info.autoWinDetected`, {
                      player: message.playerFrom
                    }),
                    "info",
                    3000
                  )
                  break
                case "lastCardAnnounced":
                  if (Number(message.playerFrom) === initData.user.id) {
                    showToast(t(`info.lastCardAnnounced`), "info")
                  }
                  break
                case "roundComplete":
                  showToast(
                    t(`info.roundComplete`, {
                      round: message.roundNumber
                    }),
                    "info",
                    2000
                  )
                  break
              }
            }
          })

          connect.onError((code, message) => {
            console.log(code, message, "onError")
          })

          connect.onLeave(async (code) => {
            if (code === 4003) {
              showToast(t(`warning.afk`), "warning", 5000)

              return router.replace(`/${lang}/`)
            }
          })

          localStorage.setItem(
            `${initData.user.id}_lastGameReconnectionToken`,
            connect.reconnectionToken
          )

          setGameId(connect.roomId)
          setRoom(connect)

          router.replace(
            `/${lang}/game?tgWebAppStartParam=${connect.roomId}&private=${privateGame}&create=${doCreate}&bet=${bet}&minPlayers=${minPlayers}&maxPlayers=${maxPlayers}`
          )
        }
      } else {
        if (typeof room.connection?.isOpen !== "undefined") await room.leave()

        setRoom({} as Room<MyState>)
        setGame({} as Game)
        setGameId(null)
      }
    }

    void asyncHack()
  }, [])

  return (
    <GameContext.Provider value={{ game, room }}>
      {children}
    </GameContext.Provider>
  )
}
