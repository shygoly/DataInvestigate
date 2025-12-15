# Deployment Guide

## 🚀 Quick Deploy to Fly.io

### Prerequisites

1. **Fly.io Account**: Sign up at [fly.io](https://fly.io)
2. **Fly CLI**: Install via script or package manager
3. **Database**: Existing `evershop-db` PostgreSQL on Fly.io

### Option 1: Automated Deployment (Recommended)

Run the deployment script:

```bash
./deploy-fly.sh
```

This script will:
- ✅ Check and install Fly CLI if needed
- ✅ Authenticate with Fly.io
- ✅ Create app if doesn't exist
- ✅ Attach to evershop-db PostgreSQL
- ✅ Configure secrets from .env
- ✅ Deploy the application
- ✅ Run database migrations
- ✅ Seed initial data
- ✅ Verify health check

### Option 2: Manual Deployment

#### 1. Install Fly CLI

```bash
curl -L https://fly.io/install.sh | sh
```

#### 2. Login

```bash
fly auth login
```

#### 3. Create App

```bash
fly apps create datainvestigate --region sin
```

#### 4. Attach Database

```bash
fly postgres attach evershop-db --app datainvestigate
```

This sets the `DATABASE_URL` secret automatically.

#### 5. Set Secrets

```bash
fly secrets set \
  ADMIN_PASSWORD="your-secure-password" \
  NEXT_PUBLIC_APP_URL="https://datainvestigate.fly.dev" \
  --app datainvestigate
```

Optional SMTP configuration:

```bash
fly secrets set \
  SMTP_HOST="smtp.example.com" \
  SMTP_PORT="587" \
  SMTP_USER="your-email@example.com" \
  SMTP_PASS="your-smtp-password" \
  SALES_EMAIL="sales@example.com" \
  --app datainvestigate
```

#### 6. Deploy

```bash
fly deploy --app datainvestigate
```

#### 7. Verify

```bash
# Check status
fly status --app datainvestigate

# View logs
fly logs --app datainvestigate

# Test health endpoint
curl https://datainvestigate.fly.dev/api/health

# Open in browser
fly apps open --app datainvestigate
```

## 📋 Configuration Files

### Dockerfile

Multi-stage build optimized for Next.js:
- **Base**: Node 20 Alpine with dependencies
- **Builder**: Builds Next.js and generates Prisma client
- **Runner**: Minimal production image

### fly.toml

Fly.io configuration:
- **Region**: Singapore (sin)
- **Resources**: 1GB RAM, 1 shared CPU
- **Health Check**: GET /api/health every 30s
- **Release Command**: Runs migrations and seeding

### .dockerignore

Excludes unnecessary files from Docker build:
- node_modules
- .next
- .env files
- Development files

## 🗄️ Database

### Connection

The app connects to `evershop-db` PostgreSQL via `DATABASE_URL` secret:

```
postgres://user:pass@evershop-db.internal:5432/database_name
```

### Migrations

Automatically run on deployment via `release_command`:

```bash
npx prisma migrate deploy
```

### Seeding

Question bank is seeded automatically:

```bash
npx prisma db seed
```

### Manual Database Operations

```bash
# SSH into the machine
fly ssh console --app datainvestigate

# Run migrations
npx prisma migrate deploy

# Seed database
npx prisma db seed

# Open Prisma Studio (requires port forwarding)
fly proxy 5555:5555 --app datainvestigate
npx prisma studio
```

## 🔐 Secrets Management

### View Secrets

```bash
fly secrets list --app datainvestigate
```

### Update Secret

```bash
fly secrets set KEY=value --app datainvestigate
```

### Remove Secret

```bash
fly secrets unset KEY --app datainvestigate
```

## 📊 Monitoring

### View Logs

```bash
# Real-time logs
fly logs --app datainvestigate

# Last 100 lines
fly logs --app datainvestigate -n 100
```

### Check Health

```bash
curl https://datainvestigate.fly.dev/api/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-12-14T12:00:00.000Z",
  "database": "connected",
  "version": "0.1.0"
}
```

### Application Metrics

```bash
fly dashboard --app datainvestigate
```

## 🔄 Scaling

### Horizontal Scaling

```bash
# Scale to 2 machines
fly scale count 2 --app datainvestigate

# Scale to specific regions
fly regions add nrt --app datainvestigate  # Tokyo
fly scale count 2 --app datainvestigate
```

### Vertical Scaling

```bash
# Increase memory
fly scale memory 2048 --app datainvestigate

# Add more CPU
fly scale vm dedicated-cpu-1x --app datainvestigate
```

## 🔧 Troubleshooting

### Deployment Failed

```bash
# Check build logs
fly logs --app datainvestigate | grep -i error

# SSH into machine
fly ssh console --app datainvestigate

# Check running processes
ps aux
```

### Database Connection Issues

```bash
# Verify DATABASE_URL is set
fly secrets list --app datainvestigate | grep DATABASE

# Check evershop-db status
fly status --app evershop-db

# Test connection from app machine
fly ssh console --app datainvestigate
node -e "require('@prisma/client').PrismaClient().then(p => p.\$connect()).then(() => console.log('OK'))"
```

### Health Check Failing

```bash
# Check health endpoint logs
fly logs --app datainvestigate | grep health

# Manual health check
curl -v https://datainvestigate.fly.dev/api/health

# Check if app is listening
fly ssh console --app datainvestigate
netstat -tlnp | grep 3000
```

### Migration Issues

```bash
# SSH into machine
fly ssh console --app datainvestigate

# Check migration status
npx prisma migrate status

# Apply migrations manually
npx prisma migrate deploy

# Reset database (⚠️ WARNING: Deletes all data)
npx prisma migrate reset --force
```

## 🔄 Rollback

If a deployment fails or causes issues:

```bash
# List releases
fly releases --app datainvestigate

# Rollback to previous version
fly releases rollback <version> --app datainvestigate
```

## 🔄 CI/CD with GitHub Actions

### Setup

1. Get Fly.io API token:
   ```bash
   fly tokens create deploy
   ```

2. Add to GitHub Secrets:
   - Go to repository Settings → Secrets → Actions
   - Add secret: `FLY_API_TOKEN=<your-token>`

3. Push to main branch to trigger deployment

### Workflow File

Located at `.github/workflows/deploy.yml`

## 🌍 Custom Domain

### Add Domain

```bash
fly certs create datainvestigate.com --app datainvestigate
```

### Configure DNS

Add these records to your DNS:

```
Type  Name               Value
A     datainvestigate.com    66.241.125.XXX
AAAA  datainvestigate.com    2a09:8280:1::XXXX
```

Get the IPs from:

```bash
fly ips list --app datainvestigate
```

### Verify Certificate

```bash
fly certs show datainvestigate.com --app datainvestigate
```

## 📝 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ Yes | PostgreSQL connection (auto-set by attach) |
| `ADMIN_PASSWORD` | ✅ Yes | Admin panel password |
| `NEXT_PUBLIC_APP_URL` | ✅ Yes | Application public URL |
| `SMTP_HOST` | ❌ No | SMTP server host |
| `SMTP_PORT` | ❌ No | SMTP server port |
| `SMTP_USER` | ❌ No | SMTP username |
| `SMTP_PASS` | ❌ No | SMTP password |
| `SALES_EMAIL` | ❌ No | Sales team email |

## ✅ Post-Deployment Checklist

- [ ] App is accessible at https://datainvestigate.fly.dev
- [ ] Health check endpoint responds with 200
- [ ] Database connection is working
- [ ] Migrations have been applied
- [ ] Question bank is seeded (13 questions)
- [ ] Admin login works (guoliang@szchada.com)
- [ ] Can create new questionnaire session
- [ ] Can complete questionnaire
- [ ] Profile generation works
- [ ] Contact form submission works
- [ ] Admin panel displays data correctly

## 🆘 Support

- **Fly.io Docs**: https://fly.io/docs
- **Fly.io Community**: https://community.fly.io
- **Project Issues**: https://github.com/your-org/datainvestigate/issues
