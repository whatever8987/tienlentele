"use client"

import GamesList from "@components/GamesList"
import Navigation from "@components/Navigation"
import { useEffect } from "react"

export default function Home() {
  // Only hide back button if SDK is available (handled in dev mode by TMAProvider)
  useEffect(() => {
    // Back button handling is done via SDK hooks which are safely wrapped
    // No direct hook calls here to avoid hydration errors
  }, [])

  return (
    <div>
      <GamesList />
      <Navigation />
    </div>
  )
}
