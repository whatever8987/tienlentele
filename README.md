

# Tien Len Card Game in Telegram Mini App

Welcome to the **Tien Len (Dem La) Card Game Telegram Mini App!** Dive into a vibrant and interactive Vietnamese card game experience, now
conveniently accessible via Telegram.



## About Tien Len

Tien Len (also known as Thirteen or Dem La) is a classic Vietnamese card game that combines elements of skill, strategy, and luck. Players compete to be the first to play all their cards by forming valid combinations such as singles, pairs, three-of-a-kind, straights, and four-of-a-kind. The game features progressive scoring with penalty points, auto-win conditions, and strategic gameplay that rewards both tactical thinking and risk management.

## Project Overview

This project delivers an engaging, multi-player Tien Len (Dem La variant) experience, allowing you to enjoy this classic Vietnamese card game with friends or
fellow players worldwide.

### Key Features:

- **Multi-Player Gaming:** Engage in spirited rounds of Tien Len with 2-4 players.
- **Combination Play:** Play singles, pairs, three-of-a-kind, straights, and four-of-a-kind.
- **Auto-Win Detection:** Special hand configurations (6 pairs, 4 triplets, 13 different cards) trigger automatic wins.
- **Progressive Scoring:** Dem La variant with penalty-based scoring and multipliers.
- **Speed & Timers:** Enjoy a fast-paced gaming experience with responsive controls and 15-second turn timers.
- **Powerful Design:** A visually stunning interface that combines aesthetics with intuitive functionality.
- **Convenient Use:** User-friendly design ensures an effortless and enjoyable gaming experience for players of all
  levels.
- **Wallet Pay:** Recharge your balance with ease for uninterrupted play.
- **Leaderboards & Statistics:** Monitor your progress, achievements, and gaming statistics.
- **Admin Panel:** A simple yet powerful admin panel for effective game management.
- **Regular Updates:** We're committed to enhancing your gaming experience with upcoming features and improvements.



## Technology Stack

### Backend

- **Language:** TypeScript
- **Game Server:** Colyseus for efficient game state and room management.
- **Networking:** uWebSockets for high-performance, scalable WebSocket server & client library.

### Frontend

- **Language & Framework:** TypeScript and React, built on the Next.js framework.
- **Game Client:** Colyseus.js for smooth and responsive communication with the game server.

### Bot

- **Language:** TypeScript
- **Framework:** grammY, offering flexibility and efficiency in bot management.
- **Database:** MongoDB for swift and secure data handling.

## Installation

1. **Clone the Repository:**
    ```bash
    git clone https://github.com/nmime/uno.git
    cd uno
    ```

2. **Environment Setup:**
    - Ensure Node.js and Yarn are installed. Download them [here](https://nodejs.org/en/download/)
      and [here](https://yarnpkg.com/getting-started/install) if needed.
    - Fill the .env file with your specific values, using .env.example as a guide.

3. **Install Dependencies:**
    ```bash
    yarn install
    ```

## Running the Project

In dev mode I use test server of Telegram to test on localhost.

- **Development Mode:**
    ```bash
    yarn dev
    ```

- **Production Mode:**
    ```bash
    yarn build
    yarn start
    ```

## Deployment Guide

This guide covers deploying the Tien Len Card Game to a production environment.

### Quick Start with Docker

The easiest way to deploy is using Docker Compose. This includes all services: MongoDB, Redis, Backend, Bot, and Frontend.

#### Prerequisites for Docker

- **Docker**: Version 20.10 or higher
- **Docker Compose**: Version 2.0 or higher
- **Domain**: For Telegram Mini App (HTTPS required)

#### 1. Clone and Setup

```bash
# Clone repository
git clone <your-repository-url>
cd tele-app

# Copy environment file template
cp env.docker.example .env.docker

# Edit .env.docker with your values
# Important: Docker Compose will load this file automatically
nano .env.docker
```

#### 2. Configure Environment Variables

Edit `.env.docker` and fill in:

```bash
# Required values
BOT_TOKEN=your_telegram_bot_token
BOT_USERNAME=your_bot_username
SECRET_KEY=your_secret_key
WALLET_PAY_KEY=your_wallet_pay_key
REDIS_PASS=your_redis_password
BACKEND_DOMAIN=https://backend.yourdomain.com
WEB_DOMAIN=https://yourdomain.com
ADMINS=123456789,987654321  # Telegram user IDs
```

#### 3. Build and Start

```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check service status
docker-compose ps
```

#### 4. Docker Commands

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f bot
docker-compose logs -f frontend

# Restart services
docker-compose restart backend
docker-compose restart bot
docker-compose restart frontend

# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes data)
docker-compose down -v

# Update and rebuild
git pull
docker-compose build --no-cache
docker-compose up -d
```

#### 5. Production Docker Setup

For production with Nginx and SSL:

```bash
# Use production compose override
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Or create nginx.prod.conf with SSL configuration
# Then mount it in docker-compose.prod.yml
```

#### 6. Nginx Configuration for Docker

Create `nginx.prod.conf` with SSL settings:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:3000;
    }

    upstream backend {
        server backend:2567;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        server_name yourdomain.com backend.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    # Frontend with SSL
    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        location / {
            proxy_pass http://frontend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
    }

    # Backend with SSL
    server {
        listen 443 ssl http2;
        server_name backend.yourdomain.com;

        ssl_certificate /etc/nginx/ssl/fullchain.pem;
        ssl_certificate_key /etc/nginx/ssl/privkey.pem;

        location / {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_read_timeout 86400;
            proxy_send_timeout 86400;
        }
    }
}
```

#### 7. SSL Certificates

Obtain SSL certificates and mount them:

```bash
# Create SSL directory
mkdir -p ssl

# Copy your SSL certificates
cp fullchain.pem privkey.pem ssl/

# Update docker-compose.prod.yml to mount SSL directory
```

Or use Certbot inside Docker:

```bash
# Run certbot container
docker run -it --rm \
  -v ./ssl:/etc/letsencrypt \
  certbot/certbot certonly \
  --standalone \
  -d yourdomain.com \
  -d backend.yourdomain.com
```

#### 8. Database Backup (Docker)

```bash
# Backup MongoDB
docker exec tienlen-mongodb mongodump --out=/data/backup/$(date +%Y%m%d_%H%M%S)

# Backup Redis
docker exec tienlen-redis redis-cli --rdb /data/backup/redis-$(date +%Y%m%d_%H%M%S).rdb

# Restore MongoDB
docker exec -i tienlen-mongodb mongorestore --archive < backup.tar.gz
```

#### 9. Docker Health Checks

```bash
# Check all services
docker-compose ps

# Check specific service logs
docker-compose logs --tail=100 backend

# Execute commands in containers
docker-compose exec backend sh
docker-compose exec mongodb mongosh
docker-compose exec redis redis-cli
```

#### 10. Docker Troubleshooting

```bash
# Rebuild specific service
docker-compose build --no-cache backend
docker-compose up -d backend

# View container logs
docker logs tienlen-backend
docker logs tienlen-bot
docker logs tienlen-frontend

# Access container shell
docker exec -it tienlen-backend sh
docker exec -it tienlen-mongodb mongosh

# Clean up unused images/containers
docker system prune -a
```

#### Docker Advantages

- ✅ **Isolated Environment**: Each service runs in its own container
- ✅ **Easy Scaling**: Scale services independently
- ✅ **Simple Updates**: Rebuild and restart containers
- ✅ **Database Included**: MongoDB and Redis included
- ✅ **Consistent Setup**: Same environment across dev/staging/prod
- ✅ **Easy Backup**: Container volumes for data persistence

### Manual Deployment (Without Docker)

### Prerequisites

- **Node.js**: Version 16.13.0 or higher
- **Yarn**: Version 3.6.4 (managed via corepack)
- **MongoDB**: Database for user and game data
- **Redis**: For Colyseus driver and presence (game state management)
- **Server**: Linux-based server (Ubuntu recommended)
- **Domain**: For Telegram Mini App (HTTPS required)
- **SSL Certificate**: For secure WebSocket connections

### 1. Server Setup

#### Install Node.js and Dependencies

```bash
# Install Node.js (via nvm recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18

# Enable corepack for Yarn
corepack enable

# Install PM2 for process management
npm install -g pm2
```

#### Install MongoDB

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y mongodb

# Or use MongoDB official repository
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### Install Redis

```bash
# Ubuntu/Debian
sudo apt-get install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Configure Redis (optional)
sudo nano /etc/redis/redis.conf
# Set: requirepass YOUR_REDIS_PASSWORD
# Set: bind 127.0.0.1 (or your server IP)
sudo systemctl restart redis-server
```

### 2. Environment Variables

Create `.env` files for each package in the project root and each package directory.

#### Root `.env` (if needed for monorepo scripts)

```bash
NODE_ENV=production
```

#### Backend Environment (`backend/.env`)

```bash
# Server Configuration
NODE_ENV=production
PORT=2567

# MongoDB
MONGO_URI=mongodb://localhost:27017/tienlen

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASS=your_redis_password_here

# Telegram Bot
BOT_TOKEN=your_telegram_bot_token
BOT_USERNAME=your_bot_username

# Security
SECRET_KEY=your_secret_key_here

# Payment (Wallet Pay)
WALLET_PAY_KEY=your_wallet_pay_api_key

# Game Configuration
AD_PER_DAY=3
AD_REWARD=100
REFERRAL_BONUS=50
```

#### Bot Environment (`bot/.env`)

```bash
# Server Configuration
NODE_ENV=production

# MongoDB
MONGO_URI=mongodb://localhost:27017/tienlen

# Telegram Bot
BOT_TOKEN=your_telegram_bot_token

# Backend & Frontend URLs
BACKEND_DOMAIN=https://backend.yourdomain.com
WEB_DOMAIN=https://yourdomain.com

# Security
SECRET_KEY=your_secret_key_here

# Admin Configuration
ADMINS=123456789,987654321  # Telegram user IDs, comma-separated
```

#### Frontend Environment

Create `frontend/.env.local`:

```bash
NEXT_PUBLIC_BACKEND=https://backend.yourdomain.com
NEXT_PUBLIC_BOT_USERNAME=your_bot_username
```

**Note**: Replace all placeholder values with your actual credentials.

### 3. Database Setup

#### Initialize MongoDB

```bash
# Connect to MongoDB
mongosh

# Create database (automatically created on first use)
use tienlen

# Create indexes (optional, for performance)
db.users.createIndex({ id: 1 }, { unique: true })
db.games.createIndex({ createdAt: -1 })
db.games.createIndex({ "players.id": 1 })
```

### 4. Build the Project

```bash
# Install all dependencies
yarn install

# Build all packages
yarn build
```

This will build:
- `common` package (TypeScript compilation)
- `backend` package (TypeScript compilation)
- `frontend` package (Next.js production build)
- `bot` package (TypeScript compilation)

### 5. Deploy with PM2

PM2 is recommended for process management, auto-restart, and monitoring.

#### Start Backend

```bash
cd backend
pm2 start src/index.ts --name "tienlen-backend" --interpreter ts-node --interpreter-args "-r tsconfig-paths/register"
# Or if using built files:
pm2 start dist/index.js --name "tienlen-backend"
```

#### Start Bot

```bash
cd bot
pm2 start src/index.ts --name "tienlen-bot" --interpreter ts-node --interpreter-args "-r tsconfig-paths/register"
# Or if using built files:
pm2 start dist/index.js --name "tienlen-bot"
```

#### Start Frontend

```bash
cd frontend
pm2 start npm --name "tienlen-frontend" -- start
```

#### PM2 Commands

```bash
# List all processes
pm2 list

# View logs
pm2 logs tienlen-backend
pm2 logs tienlen-bot
pm2 logs tienlen-frontend

# Restart services
pm2 restart all
pm2 restart tienlen-backend

# Stop services
pm2 stop all
pm2 delete all

# Save PM2 configuration
pm2 save
pm2 startup  # Auto-start on server reboot
```

### 6. Nginx Configuration

Set up Nginx as a reverse proxy for the frontend and backend.

#### Frontend (Next.js)

```nginx
# /etc/nginx/sites-available/tienlen-frontend
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Backend (Colyseus WebSocket)

```nginx
# /etc/nginx/sites-available/tienlen-backend
server {
    listen 80;
    server_name backend.yourdomain.com;

    location / {
        proxy_pass http://localhost:2567;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Enable SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d backend.yourdomain.com

# Auto-renewal is set up automatically
```

#### Enable Sites

```bash
sudo ln -s /etc/nginx/sites-available/tienlen-frontend /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/tienlen-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. Bot Setup

#### Update Bot Commands

After deployment, connect to your bot in Telegram and run:

```
/updateCommands
/updateDescriptions
```

This updates the bot's command menu and descriptions for all supported languages.

#### Bot Webhook (Optional)

If using webhooks instead of polling:

```bash
curl -X POST "https://api.telegram.org/bot<BOT_TOKEN>/setWebhook" \
  -d "url=https://yourdomain.com/bot/webhook"
```

**Note**: This project uses polling (grammY runner), so webhook setup is optional.

### 8. Telegram Mini App Configuration

1. **Set Web App URL**:
   - Go to [@BotFather](https://t.me/BotFather)
   - Send `/newapp` or edit existing bot
   - Set Web App URL: `https://yourdomain.com`
   - Add Short Name and Description

2. **Verify HTTPS**:
   - Ensure SSL certificate is valid
   - Telegram requires HTTPS for Mini Apps
   - Test the URL in a browser first

### 9. Monitoring and Maintenance

#### Health Checks

```bash
# Check backend status
curl http://localhost:2567/health  # Add health endpoint if needed

# Check frontend
curl http://localhost:3000

# Check Redis
redis-cli ping

# Check MongoDB
mongosh --eval "db.adminCommand('ping')"
```

#### Logs

```bash
# PM2 logs
pm2 logs --lines 100

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# System logs
sudo journalctl -u mongod -f
sudo journalctl -u redis-server -f
```

#### Backup Database

```bash
# MongoDB backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db=tienlen --out=/backup/mongodb/tienlen_$DATE
tar -czf /backup/mongodb/tienlen_$DATE.tar.gz /backup/mongodb/tienlen_$DATE
# Keep only last 7 days
find /backup/mongodb -name "*.tar.gz" -mtime +7 -delete
```

#### Update Deployment

```bash
# Pull latest changes
git pull origin main

# Install dependencies
yarn install

# Rebuild
yarn build

# Restart services
pm2 restart all
```

### 10. Production Checklist

Before going live, verify:

- [ ] All environment variables set correctly
- [ ] MongoDB is running and accessible
- [ ] Redis is running and accessible
- [ ] SSL certificates installed and valid
- [ ] Backend is accessible at `https://backend.yourdomain.com`
- [ ] Frontend is accessible at `https://yourdomain.com`
- [ ] Bot commands updated (`/updateCommands`)
- [ ] Bot descriptions updated (`/updateDescriptions`)
- [ ] Telegram Mini App URL configured in BotFather
- [ ] PM2 processes are running
- [ ] Nginx is configured and running
- [ ] Firewall allows necessary ports (80, 443, 2567, 3000)
- [ ] Database backups configured
- [ ] Monitoring/logging set up

### 11. Troubleshooting

#### Port Already in Use

```bash
# Find process using port
sudo lsof -i :2567
sudo lsof -i :3000

# Kill process
sudo kill -9 <PID>
```

#### PM2 Process Issues

```bash
# Clear PM2 logs
pm2 flush

# Reset PM2
pm2 kill
pm2 resurrect
```

#### Redis Connection Issues

```bash
# Test Redis connection
redis-cli -a your_password ping

# Check Redis config
redis-cli CONFIG GET requirepass
```

#### MongoDB Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# View MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log
```

### 12. Security Considerations

- **Firewall**: Only expose ports 80 and 443 to public
- **Environment Variables**: Never commit `.env` files
- **SSL**: Always use HTTPS in production
- **Rate Limiting**: Consider adding rate limiting for API endpoints
- **Database**: Use strong passwords and limit network access
- **Redis**: Set a strong password and bind to localhost
- **Updates**: Keep dependencies and system packages updated

### 13. Scaling

For high-traffic deployments:

- **Load Balancing**: Use Nginx load balancer with multiple backend instances
- **Redis Cluster**: Set up Redis cluster for distributed game state
- **MongoDB Replica Set**: Use MongoDB replica set for high availability
- **CDN**: Serve static assets via CDN
- **Monitoring**: Set up monitoring tools (e.g., Datadog, New Relic)

## Contribute

We welcome your contributions and feedback to enhance the Tien Len Card Game on Telegram. Together, let's elevate the gaming
experience for players globally!

**Happy Gaming!**
