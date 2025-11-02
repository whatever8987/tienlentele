"use client"

import * as Colyseus from "colyseus.js"

// Use backend URL for WebSocket connection (fallback to localhost in dev)
// Only create client on client-side (browser)
let client: Colyseus.Client | null = null

if (typeof window !== "undefined") {
  // Get WebSocket URL from environment or construct from backend URL
  let wsUrl = process.env.NEXT_PUBLIC_WEB_SOCKETS
  
  // If no WebSocket URL, try to construct from backend URL
  if (!wsUrl && process.env.NEXT_PUBLIC_BACKEND) {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND
    // Convert HTTP to WS, HTTPS to WSS
    wsUrl = backendUrl.replace(/^http:/, "ws:").replace(/^https:/, "wss:")
  }
  
  // Fallback to localhost in dev
  if (!wsUrl) {
    wsUrl = window.location.hostname === "localhost" 
      ? "ws://localhost:2567" 
      : ""
  }

  const finalWsUrl = wsUrl || "ws://localhost:2567"
  
  console.log("🔌 Connecting to Colyseus at:", finalWsUrl)
  
  try {
    client = new Colyseus.Client(finalWsUrl)
    
    // Test connection by getting available rooms
    // This will fail if WebSocket connection can't be established
    client.getAvailableRooms("game")
      .then(() => {
        console.log("✅ Colyseus connection successful!")
      })
      .catch((e) => {
        console.error("⚠️  Colyseus connection test failed:", e)
        console.error("💡 This might be because:")
        console.error("   1. Backend is not running")
        console.error("   2. WebSocket URL is incorrect")
        console.error("   3. Localtunnel doesn't support WebSocket")
      })
  } catch (e) {
    console.error("❌ Failed to create Colyseus client:", e)
    client = null
  }
}

// Export client (null on server, valid on client)
export { client }
