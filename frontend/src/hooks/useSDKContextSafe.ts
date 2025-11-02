import { useSDKContext } from "@tma.js/sdk-react"
import { useMemo } from "react"

/**
 * Safe wrapper for useSDKContext that returns a mock in dev mode
 * when SDK is not initialized
 */
export function useSDKContextSafe() {
  // Always call hook (React rules), but check if result is valid
  let context
  try {
    context = useSDKContext()
    // Check if context has valid initResult
    if (!context || !context.initResult) {
      context = null
    }
  } catch (e) {
    // Hook may throw if SDK not initialized
    context = null
  }
  
  // Dev mode check
  const isDevMode = typeof window !== "undefined" && 
    window.location.hostname === "localhost" &&
    process.env.NODE_ENV === "development"
  
  // Return mock context in dev mode if SDK not initialized
  const mockContext = useMemo(() => ({
    initResult: {
      initDataRaw: "",
      initData: {
        user: {
          id: 123456789,
          firstName: "Dev",
          lastName: "User",
          username: "dev_user",
          languageCode: "en",
          isPremium: false,
          photoUrl: ""
        },
        authDate: new Date().getTime(),
        hash: "",
        queryId: "",
        startParam: ""
      }
    },
    error: null,
    loading: false,
    state: {}
  }), [])
  
  if (isDevMode && (!context || !context.initResult)) {
    return mockContext
  }
  
  return context || mockContext
}

