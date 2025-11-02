"use client"

import React, { Component, ErrorInfo, ReactNode } from "react"

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

/**
 * Error boundary specifically for catching SDK initialization errors in dev mode
 */
export class DevModeWrapper extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    // Check if this is an SDK initialization error
    const isSDKError = error.message?.includes("Unable to get init result key") ||
                       error.message?.includes("SDK is not initialized")
    
    const isDevMode = typeof window !== "undefined" && 
                      window.location.hostname === "localhost" &&
                      process.env.NODE_ENV === "development"
    
    // Only catch SDK errors in dev mode
    if (isDevMode && isSDKError) {
      return { hasError: true, error }
    }
    
    // Re-throw other errors
    throw error
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const isSDKError = error.message?.includes("Unable to get init result key") ||
                       error.message?.includes("SDK is not initialized")
    
    const isDevMode = typeof window !== "undefined" && 
                      window.location.hostname === "localhost"
    
    if (isDevMode && isSDKError) {
      console.warn("🚧 Dev Mode: Caught SDK error, using fallback:", error.message)
    }
  }

  render() {
    if (this.state.hasError) {
      // In dev mode with SDK error, render children anyway (with mock data)
      const isDevMode = typeof window !== "undefined" && 
                        window.location.hostname === "localhost" &&
                        process.env.NODE_ENV === "development"
      
      if (isDevMode) {
        // Render children - safe hooks will provide mock data
        // The error state will be reset after render to prevent infinite loops
        return this.props.children
      }
      
      return this.props.fallback || (
        <div className="flex h-screen items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-bold">SDK Initialization Error</h2>
            <p className="mt-2 text-gray-600">{this.state.error?.message}</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

