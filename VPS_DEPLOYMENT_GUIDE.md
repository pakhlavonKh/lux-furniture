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
Open `.env` and fill it in:
```bash
nano .env
```
Two values are required, the containers do not start without them. Generate each with `openssl rand -hex 32`:
- `POSTGRES_PASSWORD`: the database password.
- `JWT_SECRET`: signs the sessions of customers and administrators.

Then set `VITE_SITE_URL`, `FRONTEND_URL` and `API_URL` to the address of your site, and the Telegram settings.
Every setting is explained in the file itself.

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

Run the seed script inside the running backend container:
```bash
docker compose exec backend npm run seed
```
It adds what is missing and never deletes or overwrites anything, so it is safe to run again:
- the furniture catalogue (products and series from `src/data` and `src/locales`);
- the first administrator, if there is none: `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`. Without
  `ADMIN_PASSWORD` a random password is made up and shown **once**, write it down.

There is no default password.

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
The database schema is updated by itself when the backend starts. Make a backup first (see below).

Names and sizes of the products live in the database. When an update corrects them in the catalogue, load them
once more. Prices, stock and photos stay; names and descriptions changed by hand in the admin panel are
replaced by those of the catalogue:
```bash
docker compose exec backend npm run seed:products:sync
```

`.env` is no longer a part of the repository. If `git pull` complains about local changes in it, move the
file aside for the first update:
```bash
mv .env .env.server && git checkout -- .env && git pull origin main && mv .env.server .env
```

### Create an Administrator or Change the Password
```bash
docker compose exec backend npm run seed:admin
```
Enter the e-mail of an existing administrator to give the account a new password.

### Database Backup & Restore
```bash
# Backup database
docker compose exec -t postgres pg_dump -U lux_user lux_furniture > backup_$(date +%F).sql

# Restore database
cat backup_2026-09-08.sql | docker compose exec -T postgres psql -U lux_user -d lux_furniture
```

---

## 🔑 Changing the Secrets

Earlier versions of this repository contained example values of `JWT_SECRET`, the database password and the
administrator's password. They are public: with them anyone can sign in as an administrator. If your server was
started with them, replace all three.

1. Put new values of `JWT_SECRET` and `POSTGRES_PASSWORD` into `.env` (`openssl rand -hex 32` for each).
   With a new `JWT_SECRET` everybody has to sign in again.
2. Give the same new password to the existing database, it keeps the old one otherwise:
   ```bash
   docker compose exec postgres psql -U lux_user -d lux_furniture -c "ALTER USER lux_user PASSWORD 'NEW_PASSWORD'"
   ```
3. Restart with the new settings:
   ```bash
   docker compose up --build -d
   ```
4. Change the administrator's password with `npm run seed:admin` (above).

The database port is open only on the server itself. To look into the database from your own computer use a
tunnel: `ssh -L 5432:localhost:5432 user@server`.

---

## 🔒 Adding SSL (HTTPS) with Let's Encrypt / Certbot

If you have a domain pointing to your VPS:

1. Install Certbot on the host:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   ```
2. Or use Nginx Reverse Proxy / Cloudflare Flexible SSL.
