# Testing with Telegram - Complete Guide

## Overview

To test your Telegram Mini App, you need to:
1. Create a Telegram bot (via BotFather)
2. Configure the bot with your web app URL
3. Expose your local server to the internet (using ngrok or similar)
4. Access the app through Telegram

---

## Method 1: Local Testing with ngrok (Recommended for Development)

### Step 1: Create a Telegram Bot

1. Open Telegram and search for [@BotFather](https://t.me/BotFather)
2. Send `/newbot` command
3. Follow the prompts to name your bot
4. Copy the **Bot Token** you receive

### Step 2: Configure Bot Environment

Update your `bot/.env` file:

```bash
BOT_TOKEN=your_bot_token_here
BACKEND_DOMAIN=http://localhost:2567
WEB_DOMAIN=http://localhost:3000
```

### Step 3: Install ngrok

```bash
# macOS
brew install ngrok

# Or download from https://ngrok.com/download
```

### Step 4: Expose Local Server with ngrok

**Terminal 1 - Start ngrok for Frontend (port 3000):**
```bash
ngrok http 3000
```

**Terminal 2 - Start ngrok for Backend (port 2567):**
```bash
ngrok http 2567
```

**Terminal 3 - Start ngrok for Bot (optional, if using webhooks):**
```bash
ngrok http 3001
```

You'll get HTTPS URLs like:
- Frontend: `https://abc123.ngrok.io`
- Backend: `https://def456.ngrok.io`

### Step 5: Update Environment Variables

**Update `bot/.env`:**
```bash
BACKEND_DOMAIN=https://def456.ngrok.io
WEB_DOMAIN=https://abc123.ngrok.io
```

**Update `frontend/.env.local`:**
```bash
NEXT_PUBLIC_BACKEND=https://def456.ngrok.io
NEXT_PUBLIC_WEB_SOCKETS=wss://def456.ngrok.io
```

**Update `backend/.env`:**
```bash
BACKEND_DOMAIN=https://def456.ngrok.io
WEB_DOMAIN=https://abc123.ngrok.io
```

### Step 6: Configure Bot with Web App URL

1. Open Telegram and go to [@BotFather](https://t.me/BotFather)
2. Send `/mybots`
3. Select your bot
4. Choose **"Bot Settings"** → **"Menu Button"**
5. Choose **"Configure Menu Button"**
6. Enter your Web App URL: `https://abc123.ngrok.io`
7. Or set it via command:
   ```bash
   curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setMenuButton" \
     -H "Content-Type: application/json" \
     -d '{
       "menu_button": {
         "type": "web_app",
         "text": "Open Game",
         "web_app": {
           "url": "https://abc123.ngrok.io"
         }
       }
     }'
   ```

### Step 7: Start Your Services

```bash
# Start MongoDB
mongod

# Start Redis
redis-server

# Start Backend (Terminal 1)
cd backend
yarn dev

# Start Bot (Terminal 2)
cd bot
yarn dev

# Start Frontend (Terminal 3)
cd frontend
yarn dev
```

### Step 8: Test in Telegram

1. Open Telegram and find your bot
2. Send `/start` command
3. Click the **"Open Game"** or **"Open Web App"** button
4. The Mini App should open!

---

## Method 2: Using Telegram Test Server (Alternative)

For testing, you can use Telegram's test server:

### Step 1: Get Test Bot Token

1. Go to [@BotFather](https://t.me/BotFather)
2. Send `/newbot` (normal bot, not test bot)
3. Copy the token

### Step 2: Use Test Server API

The bot code should use production API (already configured):
```typescript
// bot/src/index.ts - Already configured
const bot = new Bot<Context>(config.BOT_TOKEN)
// No buildUrl needed - uses production API
```

### Step 3: Test with Your Bot

Same as Method 1, but note that test server bots only work in test mode.

---

## Method 3: Deploy to Public Domain (Production Testing)

### Step 1: Deploy to Server

Follow the deployment guide in `docs/DEPLOYMENT.md`

### Step 2: Configure Bot

Update `bot/.env`:
```bash
BACKEND_DOMAIN=https://backend.tienlen.pussco.com
WEB_DOMAIN=https://tienlen.pussco.com
```

### Step 3: Set Web App URL

1. Go to [@BotFather](https://t.me/BotFather)
2. Send `/mybots` → Select your bot → **"Bot Settings"** → **"Menu Button"**
3. Set Web App URL: `https://tienlen.pussco.com`

### Step 4: Test

Access the bot in Telegram and click the menu button.

---

## Troubleshooting

### Issue: "This site can't be reached"

**Solution:**
- Check if ngrok is running
- Verify the ngrok URL is correct in bot configuration
- Make sure your local services are running

### Issue: "SSL Certificate Error"

**Solution:**
- ngrok provides HTTPS automatically - no action needed
- For production, ensure SSL certificates are valid

### Issue: "Web App not opening in Telegram"

**Solution:**
1. Verify Web App URL is set correctly in BotFather
2. Check that the URL is accessible (open in browser)
3. Ensure the URL uses HTTPS (required for Telegram Mini Apps)
4. Clear Telegram cache and restart the app

### Issue: "SDK initialization errors"

**Solution:**
- In production/Telegram, SDK should initialize automatically
- Dev mode errors are normal when testing locally without Telegram
- Use ngrok URL to test with actual Telegram SDK

### Issue: "Bot not responding"

**Solution:**
1. Check if bot service is running: `ps aux | grep node`
2. Check bot logs: `cd bot && yarn dev`
3. Verify `BOT_TOKEN` is correct in `bot/.env`
4. Test bot token: 
   ```bash
   curl https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getMe
   ```

### Issue: "Connection refused" or "WebSocket errors"

**Solution:**
1. Verify backend is accessible via ngrok URL
2. Check `NEXT_PUBLIC_WEB_SOCKETS` points to ngrok backend URL (wss://)
3. Test WebSocket connection:
   ```bash
   curl https://your-backend-ngrok-url.ngrok.io
   ```

---

## Quick Testing Checklist

- [ ] Bot token configured in `bot/.env`
- [ ] ngrok running for frontend (port 3000)
- [ ] ngrok running for backend (port 2567)
- [ ] Environment variables updated with ngrok URLs
- [ ] Web App URL set in BotFather
- [ ] All services running (MongoDB, Redis, Backend, Bot, Frontend)
- [ ] Bot responds to `/start` command
- [ ] Web App button appears in bot menu
- [ ] Clicking button opens Mini App
- [ ] No console errors in browser DevTools

---

## Testing Different Features

### Test Game Creation
1. Open Mini App
2. Click "Create" button
3. Set bet amount
4. Start game

### Test Game Joining
1. Create a game
2. Share game link (inline share)
3. Open shared link from another account
4. Join the game

### Test Payments
1. Go to Deposit page
2. Enter amount
3. Test payment flow (requires Wallet Pay setup)

### Test Profile
1. Click Profile button
2. Check balance and statistics
3. View top players

---

## Environment Variables Summary

### For Local Testing with ngrok:

**bot/.env:**
```bash
BOT_TOKEN=your_bot_token
BACKEND_DOMAIN=https://your-backend-ngrok-url.ngrok.io
WEB_DOMAIN=https://your-frontend-ngrok-url.ngrok.io
```

**frontend/.env.local:**
```bash
NEXT_PUBLIC_BACKEND=https://your-backend-ngrok-url.ngrok.io
NEXT_PUBLIC_WEB_SOCKETS=wss://your-backend-ngrok-url.ngrok.io
```

**backend/.env:**
```bash
BACKEND_DOMAIN=https://your-backend-ngrok-url.ngrok.io
WEB_DOMAIN=https://your-frontend-ngrok-url.ngrok.io
```

---

## Next Steps

Once testing locally works:
1. Deploy to production server
2. Configure domain with SSL
3. Update bot with production URL
4. Test in production environment

---

**Happy Testing! 🎮**

