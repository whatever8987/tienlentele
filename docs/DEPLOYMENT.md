# Tien Len Game - Production Deployment Guide

This guide covers deploying the Tien Len game to a production server using Docker Compose with SSL certificates.

## Prerequisites

- **Server**: Linux-based server (Ubuntu 20.04+ recommended)
- **SSH Access**: Access to the server with sudo privileges
- **Domain**: At least one domain name pointing to your server
- **Docker**: Docker and Docker Compose installed on the server
- **SSL Certificates**: Either Let's Encrypt (recommended) or custom certificates

## Server Setup

### 1. Install Docker and Docker Compose

```bash
# Update system
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg lsb-release

# Add Docker's official GPG key
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg

# Set up Docker repository
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Verify installation
docker --version
docker compose version

# Add your user to docker group (optional, to run without sudo)
sudo usermod -aG docker $USER
```

### 2. Configure Domain DNS

1. **Point your domain to your server IP:**
   - Create an A record: `@` → Your server IP
   - Create a CNAME record: `backend` → `@` (for backend subdomain)

2. **Wait for DNS propagation** (can take up to 48 hours, usually much faster)

3. **Verify DNS:**
   ```bash
   nslookup yourdomain.com
   nslookup backend.yourdomain.com
   ```

## SSL Certificate Setup

### Option 1: Let's Encrypt (Recommended - Free)

Let's Encrypt provides free SSL certificates with automatic renewal.

#### Method A: Using Certbot on the Host

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install -y certbot

# Stop any existing web server on ports 80/443
sudo systemctl stop nginx
sudo systemctl stop apache2

# Obtain certificates for both domains
sudo certbot certonly --standalone \
  -d yourdomain.com \
  -d backend.yourdomain.com \
  --email your-email@example.com \
  --agree-tos \
  --non-interactive

# Certificates are stored in:
# /etc/letsencrypt/live/yourdomain.com/fullchain.pem
# /etc/letsencrypt/live/yourdomain.com/privkey.pem

# Create ssl directory in project
mkdir -p /opt/tienlen/ssl

# Copy certificates (adjust paths as needed)
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem /opt/tienlen/ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem /opt/tienlen/ssl/
sudo chown -R $USER:$USER /opt/tienlen/ssl
```

#### Method B: Using Certbot in Docker (Recommended for Docker-only setup)

```bash
# Run certbot container
docker run -it --rm \
  -v "/opt/tienlen/ssl:/etc/letsencrypt" \
  -v "/opt/tienlen/ssl:/var/lib/letsencrypt" \
  -p 80:80 \
  certbot/certbot certonly --standalone \
  -d yourdomain.com \
  -d backend.yourdomain.com \
  --email your-email@example.com \
  --agree-tos

# Certificates will be in /opt/tienlen/ssl/live/yourdomain.com/
# Copy them to the expected location
mkdir -p /opt/tienlen/ssl
cp /opt/tienlen/ssl/live/yourdomain.com/fullchain.pem /opt/tienlen/ssl/
cp /opt/tienlen/ssl/live/yourdomain.com/privkey.pem /opt/tienlen/ssl/
```

#### Auto-Renewal with Let's Encrypt

```bash
# Create renewal script
cat > /opt/tienlen/renew-ssl.sh << 'EOF'
#!/bin/bash
docker run --rm \
  -v "/opt/tienlen/ssl:/etc/letsencrypt" \
  -v "/opt/tienlen/ssl:/var/lib/letsencrypt" \
  certbot/certbot renew --standalone --quiet

# Copy renewed certificates
cp /opt/tienlen/ssl/live/yourdomain.com/fullchain.pem /opt/tienlen/ssl/
cp /opt/tienlen/ssl/live/yourdomain.com/privkey.pem /opt/tienlen/ssl/

# Reload Nginx container
cd /opt/tienlen
docker-compose -f docker-compose.yml -f docker-compose.prod.yml restart nginx
EOF

chmod +x /opt/tienlen/renew-ssl.sh

# Add to crontab (runs twice daily)
(crontab -l 2>/dev/null; echo "0 0,12 * * * /opt/tienlen/renew-ssl.sh") | crontab -
```

### Option 2: Custom SSL Certificates

If you have custom SSL certificates (e.g., from a commercial CA):

```bash
# Create ssl directory
mkdir -p /opt/tienlen/ssl

# Copy your certificates
cp fullchain.pem /opt/tienlen/ssl/
cp privkey.pem /opt/tienlen/ssl/

# Set correct permissions
chmod 644 /opt/tienlen/ssl/fullchain.pem
chmod 600 /opt/tienlen/ssl/privkey.pem
```

## Environment Configuration

1. **Copy the production template:**
   ```bash
   cp .env.docker.production.example .env.docker
   ```

2. **Edit `.env.docker` with your values:**
   ```bash
   nano .env.docker
   ```

3. **Required values to update:**
   - `BOT_TOKEN`: Your Telegram bot token from @BotFather
   - `BOT_USERNAME`: Your bot username
   - `BACKEND_DOMAIN`: Your backend domain (https://backend.yourdomain.com)
   - `WEB_DOMAIN`: Your frontend domain (https://yourdomain.com)
   - `SECRET_KEY`: Generate with `openssl rand -base64 32`
   - `REDIS_PASS`: Generate with `openssl rand -base64 24`
   - `ADMINS`: Your Telegram User ID (get from @userinfobot)
   - `WALLET_PAY_KEY`: Your Wallet Pay API key (if using payments)

## Deployment

### Automated Deployment (Recommended)

```bash
# From your local machine, run the deployment script
./deploy.sh
```

The script will:
1. Test SSH connection
2. Transfer project files
3. Transfer SSL certificates
4. Configure Nginx with your domains
5. Build Docker images
6. Start all containers
7. Verify deployment

### Manual Deployment

```bash
# 1. Connect to server
ssh al3x@172.234.254.166

# 2. Create project directory
sudo mkdir -p /opt/tienlen
sudo chown -R $USER:$USER /opt/tienlen
cd /opt/tienlen

# 3. Transfer files (from local machine)
rsync -avz --exclude 'node_modules' --exclude '.git' ./ al3x@172.234.254.166:/opt/tienlen/

# 4. Ensure SSL certificates are in place
ls -la ssl/fullchain.pem ssl/privkey.pem

# 5. Update nginx.prod.conf with your domains
nano nginx.prod.conf
# Replace "yourdomain.com" with your actual domain

# 6. Create .env.docker file
cp .env.docker.production.example .env.docker
nano .env.docker

# 7. Build and start containers
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# 8. Verify deployment
docker-compose -f docker-compose.yml -f docker-compose.prod.yml ps
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f
```

## Post-Deployment Verification

### 1. Check Container Status

```bash
cd /opt/tienlen
docker-compose -f docker-compose.yml -f docker-compose.prod.yml ps
```

All containers should be in "Up" state.

### 2. Test SSL Certificates

```bash
# Check certificate validity
openssl x509 -in ssl/fullchain.pem -text -noout

# Test HTTPS connection
curl -I https://yourdomain.com
curl -I https://backend.yourdomain.com
```

### 3. Test Frontend

```bash
# Should return HTTP 200
curl -I https://yourdomain.com

# Test in browser
# Open https://yourdomain.com
```

### 4. Test Backend

```bash
# Should return HTTP 200
curl -I https://backend.yourdomain.com

# Test WebSocket connection (use browser dev tools or wscat)
```

### 5. Verify Bot Connection

1. Open your bot in Telegram
2. Send `/start`
3. Check bot logs:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f bot
   ```

### 6. Update Bot Commands

After deployment, update the bot commands:

```
/updateCommands
/updateDescriptions
```

## Monitoring and Maintenance

### View Logs

```bash
# All services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f bot
docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs -f nginx
```

### Restart Services

```bash
# Restart all services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml restart

# Restart specific service
docker-compose -f docker-compose.yml -f docker-compose.prod.yml restart backend
```

### Update Application

```bash
# Pull latest changes
cd /opt/tienlen
git pull  # if using git

# Or transfer new files via rsync
# From local machine:
rsync -avz --exclude 'node_modules' --exclude '.git' ./ al3x@172.234.254.166:/opt/tienlen/

# Rebuild and restart
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Backup Database

```bash
# Backup MongoDB
docker exec tienlen-mongodb mongodump --out /data/backup

# Backup Redis (if needed)
docker exec tienlen-redis redis-cli --rdb /data/dump.rdb
```

## Troubleshooting

### Containers Won't Start

1. Check logs:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs
   ```

2. Verify environment variables:
   ```bash
   cat .env.docker
   ```

3. Check port conflicts:
   ```bash
   sudo netstat -tlnp | grep -E ':(80|443)'
   ```

### SSL Certificate Issues

1. Verify certificates exist:
   ```bash
   ls -la ssl/
   ```

2. Check certificate validity:
   ```bash
   openssl x509 -in ssl/fullchain.pem -text -noout
   ```

3. Verify Nginx config:
   ```bash
   docker exec tienlen-nginx nginx -t
   ```

### WebSocket Connection Issues

1. Check Nginx logs:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs nginx
   ```

2. Verify WebSocket upgrade headers in nginx.prod.conf

3. Check backend logs:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs backend
   ```

### Database Connection Issues

1. Check MongoDB container:
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml logs mongodb
   ```

2. Verify connection string in .env.docker

3. Test connection:
   ```bash
   docker exec -it tienlen-mongodb mongosh
   ```

## Security Considerations

1. **Firewall**: Ensure only ports 80/443 are exposed
2. **SSL**: Use strong SSL protocols (TLS 1.2+)
3. **Secrets**: Never commit .env.docker to version control
4. **Updates**: Regularly update Docker images and certificates
5. **Backups**: Regular database backups
6. **Monitoring**: Set up monitoring and alerting

## Production Checklist

- [ ] Domain DNS configured and propagated
- [ ] SSL certificates obtained and placed in `ssl/` directory
- [ ] `.env.docker` configured with all required values
- [ ] `nginx.prod.conf` updated with actual domain names
- [ ] Docker and Docker Compose installed on server
- [ ] All containers running successfully
- [ ] SSL certificates valid and working
- [ ] Frontend accessible via HTTPS
- [ ] Backend accessible via HTTPS
- [ ] WebSocket connections working
- [ ] Bot connected and responding
- [ ] Bot commands updated
- [ ] SSL certificate renewal configured (if using Let's Encrypt)
- [ ] Monitoring and logging set up
- [ ] Backup strategy in place

