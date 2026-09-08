# 🚀 VPS Deployment Guide - Lux Furniture (Docker + PostgreSQL)

This guide walks you through deploying the full-stack **Lux Furniture** application (Frontend React + Backend Node.js Express + PostgreSQL + Nginx) on any VPS (Ubuntu, Debian, etc.) with Docker.

---

## 📋 Prerequisites on VPS

1. **A VPS server** (e.g. Hetzner, DigitalOcean, AWS EC2, Linode, Vultr) with Ubuntu 22.04 or 24.04.
2. **Docker & Docker Compose** installed:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y curl git
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   # Log out and log back in or run:
   newgrp docker
   ```

---

## 📦 Quick Deployment (Single Command)

### Step 1: Clone Repository
```bash
git clone <YOUR_GIT_REPOSITORY_URL> lux-furniture
cd lux-furniture
```

### Step 2: Configure Environment Variables
Copy the example docker environment file:
```bash
cp .env.docker.example .env
```
Open `.env` and set your secure passwords:
```bash
nano .env
```
Key settings to customize:
- `POSTGRES_PASSWORD`: Choose a strong database password.
- `JWT_SECRET`: Random 32+ character string.
- `ADMIN_REGISTRATION_KEY`: Your secret key to create admin accounts.
- `API_URL` & `FRONTEND_URL`: Your VPS IP or domain name.

### Step 3: Start the Full Stack
```bash
docker compose up --build -d
```
Docker will automatically:
1. Start the PostgreSQL 16 container with persistent storage.
2. Run database migrations / schema push (`npx prisma db push`).
3. Start the Backend API on port `5001`.
4. Build the Vite React Frontend and serve it via Nginx on port `80`.

---

## 🌱 Seeding Initial Data

Run the turnkey master seed script inside the running backend container:
```bash
docker compose exec backend npm run seed
```
This will automatically populate:
- Default Admin User: `admin@lux-furniture.com` (password: `admin123456`)
- Living Room, Bedroom, Dining, Office, and Premium Collections
- Luxury Sample Products with variants & images
- Initial Spring Discounts
- News articles

---

## 🛠️ Useful Management Commands

### View Logs
```bash
# All services
docker compose logs -f

# Backend only
docker compose logs -f backend

# PostgreSQL only
docker compose logs -f postgres
```

### Restart Services
```bash
docker compose restart
```

### Stop All Services
```bash
docker compose down
```

### Update Code & Redeploy
```bash
git pull origin main
docker compose up --build -d
```

### Create Custom Admin User
```bash
docker compose exec backend npm run seed:admin
```

### Database Backup & Restore
```bash
# Backup database
docker compose exec -t postgres pg_dump -U lux_user lux_furniture > backup_$(date +%F).sql

# Restore database
cat backup_2026-09-08.sql | docker compose exec -T postgres psql -U lux_user -d lux_furniture
```

---

## 🔒 Adding SSL (HTTPS) with Let's Encrypt / Certbot

If you have a domain pointing to your VPS:

1. Install Certbot on the host:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   ```
2. Or use Nginx Reverse Proxy / Cloudflare Flexible SSL.
