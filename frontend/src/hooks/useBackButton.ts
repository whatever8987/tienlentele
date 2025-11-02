import { useBackButton as useBackButtonSdk } from "@tma.js/sdk-react"
import { useSDKContext } from "@tma.js/sdk-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo } from "react"

const useBackButton = (path: string = "/") => {
  const router = useRouter()
  const { initResult } = useSDKContext()
  
  // Dev mode check: if SDK not initialized, use mock backButton
  const isDevMode = typeof window !== "undefined" && 
    window.location.hostname === "localhost" &&
    (!initResult || !initResult.initData)
  
  // Create mock for dev mode, otherwise use real hook
  const mockBackButton = useMemo(() => ({
    show: () => {},
    hide: () => {},
    on: () => {},
    off: () => {},
    isVisible: false
  }), [])
  
  // Always call hook (React rules), but check context before using
  const realBackButton = useBackButtonSdk()
  const backButton = isDevMode ? mockBackButton : realBackButton

  useEffect(() => {
    if (isDevMode) return
    
    backButton.show()
    const back = () => router.replace(path)
    backButton.on("click", back)
    return () => backButton.off("click", back)
  }, [isDevMode, path, router, backButton])

  return backButton
}

export default useBackButton
