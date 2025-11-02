import { useInitData, useSDKContext } from "@tma.js/sdk-react"
import { useMemo } from "react"

/**
 * Safe wrapper for useInitData that returns a mock in dev mode
 * when SDK is not initialized
 */
export function useInitDataSafe() {
  // Check SDK context first (it shouldn't throw, just return empty context)
  let context
  try {
    context = useSDKContext()
  } catch (e) {
    context = { initResult: null, error: null, loading: false }
  }
  
  // Check if SDK is initialized
  const isSDKInitialized = context?.initResult?.initData !== undefined
  
  // Dev mode check
  const isDevMode = typeof window !== "undefined" && 
    window.location.hostname === "localhost" &&
    process.env.NODE_ENV === "development"
  
  // Mock initData for dev mode
  const mockInitData = useMemo(() => ({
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
  }), [])
  
  // Always call hook (React rules) - but it may throw if SDK not initialized
  // We need to handle the error at a higher level (error boundary)
  let realInitData = null
  try {
    const hookResult = useInitData()
    // Check if initData is actually valid (has user property)
    if (hookResult && hookResult.user) {
      realInitData = hookResult
    }
  } catch (e: any) {
    // Hook throws "Unable to get init result key" if SDK not initialized
    // In dev mode, return mock instead
    if (isDevMode) {
      realInitData = null
    } else {
      // Re-throw in production (should be handled by error boundary)
      throw e
    }
  }
  
  // In dev mode, if SDK not initialized or hook failed, return mock
  if (isDevMode && (!isSDKInitialized || !realInitData)) {
    return mockInitData
  }
  
  // Return real data if available, otherwise mock (for dev mode fallback)
  return realInitData || (isDevMode ? mockInitData : null)
}
