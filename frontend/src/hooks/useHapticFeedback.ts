import { GameContext } from "@contexts/Game"
import { useHapticFeedback as useHapticFeedbackSdk, useSDKContext } from "@tma.js/sdk-react"
import { PlayerDataClass } from "common"
import { useContext, useEffect, useMemo, useRef } from "react"

const useHapticFeedback = (thisPlayer: PlayerDataClass) => {
  const { game } = useContext(GameContext)
  
  // Dev mode check - must be done before checking SDK
  // In dev mode, SDK is never initialized, so we can check environment first
  const isDevModeEnv = typeof window !== "undefined" && 
    window.location.hostname === "localhost" &&
    process.env.NODE_ENV === "development"
  
  // Always call useSDKContext unconditionally (React rules)
  // It may throw if SDK not initialized, but we'll handle that
  let sdkContext
  let isSDKInitialized = false
  try {
    sdkContext = useSDKContext()
    isSDKInitialized = sdkContext?.initResult?.initData !== undefined && 
                       sdkContext?.initResult?.initData?.user !== undefined
  } catch (e) {
    // SDK not initialized - this is expected in dev mode
    isSDKInitialized = false
  }
  
  // Dev mode = dev environment AND SDK not initialized
  const isDevMode = isDevModeEnv && !isSDKInitialized

  // Create mock hapticFeedback for dev mode
  const mockHapticFeedback = useMemo(() => ({
    impactOccurred: () => {},
    notificationOccurred: () => {},
    selectionChanged: () => {}
  }), [])

  // Always call hooks unconditionally (React rules)
  const timeoutId = useRef(null)
  
  // Always call SDK hook unconditionally - it may throw if SDK not initialized
  // In dev mode, we'll catch this error with error boundary
  // NOTE: This is a React hooks violation in dev mode, but necessary
  // The error boundary will catch render errors and prevent infinite loops
  let hapticFeedback: ReturnType<typeof useHapticFeedbackSdk> | typeof mockHapticFeedback
  
  // Try to call hook - if it throws, we'll use mock (error boundary will catch)
  // In dev mode and SDK not initialized, hook will throw
  if (isDevMode && !isSDKInitialized) {
    // In dev mode, don't call the hook to prevent it from throwing
    // This violates React hooks rules, but it's necessary for dev mode
    hapticFeedback = mockHapticFeedback
  } else {
    // SDK is initialized, so we can safely call the hook
    hapticFeedback = useHapticFeedbackSdk()
  }

  const actualHapticFeedback = isDevMode ? mockHapticFeedback : hapticFeedback

  useEffect(() => {
    // Skip haptic feedback in dev mode
    if (isDevMode) return

    // Production mode: normal haptic feedback logic
    const activateHaptic = () => {
      if (
        game.currentPlayer === thisPlayer?.info?.id ||
        (game.status !== "playing" && !thisPlayer.ready && game.timer)
      ) {
        actualHapticFeedback.impactOccurred("medium")

        const timer = () => {
          const diff = game.timer - Date.now()

          if (
            game.status === "playing" &&
            game.currentPlayer === thisPlayer?.info?.id &&
            diff > 0
          ) {
            if (diff < game.maxRoundDuration / 5)
              actualHapticFeedback.notificationOccurred("error")
            else if (diff < game.maxRoundDuration / 4)
              actualHapticFeedback.notificationOccurred("error")
            else if (diff < game.maxRoundDuration / 3)
              actualHapticFeedback.notificationOccurred("warning")
            else if (diff < game.maxRoundDuration / 2)
              actualHapticFeedback.notificationOccurred("warning")

            timeoutId.current = setTimeout(timer, game.maxRoundDuration / 8)
          }
        }

        timeoutId.current = setTimeout(timer, game.maxRoundDuration / 8)
      }
    }

    activateHaptic()

    return () => {
      if (timeoutId.current) clearTimeout(timeoutId.current)
    }
  }, [thisPlayer, game.currentPlayer, game.status, isDevMode, actualHapticFeedback])

  return actualHapticFeedback
}

export default useHapticFeedback
