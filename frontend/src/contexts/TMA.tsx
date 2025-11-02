"use client"

import Loading from "@components/Loading"
import { TMALoader } from "@contexts/Loader"
import { SDKProvider, useSDKContext } from "@tma.js/sdk-react"
import { redirect } from "next/navigation"
import React, { PropsWithChildren, ReactNode } from "react"

export interface ContextProps {
  children: ReactNode
  headers: { [key: string]: string }
}

function DisplayGate({ children, isDevMode }: PropsWithChildren & { isDevMode: boolean }) {
  // In dev mode, skip all SDK checks and render children immediately
  // Never redirect in dev mode
  if (isDevMode) {
    return <>{children}</>
  }

  // Production mode: always call hooks (React rules)
  // useSDKContext is safe to call even if SDKProvider wraps it conditionally
  // because in dev mode, this component won't be rendered at all
  const { error, initResult, loading } = useSDKContext()

  // Production mode: normal flow
  if (!loading && !error && !initResult) return <Loading />

  if (error) {
    // Check if we're in dev mode before doing anything
    const isDev = typeof window !== "undefined" && 
                  window.location.hostname === "localhost" &&
                  process.env.NODE_ENV === "development"
    
    if (isDev) {
      // In dev mode, don't log errors or redirect - just render children silently
      // SDK errors are expected in dev mode
      return <>{children}</>
    }

    // Production mode: log error and redirect
    console.error("Error while initialization Mini App", error)

    // Production mode: redirect to home page (not external domain)
    // Don't redirect in a loop - just render children if already on home
    return error.toString() ===
      "Error: Unable to retrieve any launch parameters."
      ? redirect(`/`)
      : redirect("/")
  }

  if (loading) return <Loading />

  return <>{children}</>
}

export function TMAProvider({ children, headers }: ContextProps) {
  // Use useState to avoid hydration mismatch
  // Start with false (matches SSR), then update on client
  const [isDevMode, setIsDevMode] = React.useState(false)
  const [isMounted, setIsMounted] = React.useState(false)
  
  React.useEffect(() => {
    // Check dev mode on client only (after hydration)
    setIsMounted(true)
    const isDev = process.env.NODE_ENV === "development" && 
                  typeof window !== "undefined" &&
                  window.location.hostname === "localhost"
    
    if (isDev) {
      setIsDevMode(true)
      console.warn("🚧 Dev Mode: Running without Telegram SDK")
    }
  }, [])

  // Before hydration, render the same structure as server (with SDKProvider)
  // After hydration, skip SDKProvider in dev mode
  if (!isMounted || !isDevMode) {
    // Production mode or before hydration: render SDKProvider structure
    return (
      <SDKProvider 
        options={{ 
          async: true, 
          acceptCustomStyles: true
        }}
      >
        <DisplayGate isDevMode={isDevMode}>
          <TMALoader headers={headers}>{children}</TMALoader>
        </DisplayGate>
      </SDKProvider>
    )
  }

  // Dev mode after hydration: skip SDKProvider entirely
  return <>{children}</>
}
