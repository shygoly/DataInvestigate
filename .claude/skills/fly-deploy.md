# Fly.io Deployment Skill

Deploy DataInvestigate application to Fly.io with PostgreSQL database integration.

## Task

Deploy the Next.js application to Fly.io with the following requirements:

1. **Create Dockerfile** - Multi-stage build optimized for Next.js 14
2. **Create fly.toml** - Fly.io configuration with health checks
3. **Attach PostgreSQL** - Connect to existing `evershop-db` Fly PostgreSQL
4. **Set Secrets** - Configure environment variables as Fly secrets
5. **Initialize Database** - Run Prisma migrations and seed data
6. **Deploy Application** - Launch the app on Fly.io

## Database Configuration

- **Database Name**: `evershop-db` (existing Fly PostgreSQL app)
- **Connection**: Attach as `DATABASE_URL` secret
- **Migrations**: Auto-run on deployment
- **Seeding**: Initialize question bank

## Secrets Required

From `.env` file:
- `DATABASE_URL` - PostgreSQL connection (from evershop-db)
- `ADMIN_PASSWORD` - Admin authentication password
- `NEXT_PUBLIC_APP_URL` - Application URL (https://[app-name].fly.dev)
- `SMTP_*` - Email configuration (optional)

## Steps

### 1. Create Dockerfile

Create a production-optimized multi-stage Dockerfile:

```dockerfile
# Base stage with dependencies
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Dependencies stage
FROM base AS deps
COPY package*.json ./
RUN npm ci

# Builder stage
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Production stage
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
```

**Important**: Update `next.config.mjs` to enable standalone output:

```javascript
const config = {
  output: 'standalone',
  // ... other config
};
```

### 2. Create fly.toml

```toml
app = "datainvestigate"
primary_region = "sin"

[build]

[env]
  NODE_ENV = "production"
  PORT = "3000"

[http_service]
  internal_port = 3000
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 1
  processes = ["app"]

  [[http_service.checks]]
    interval = "30s"
    timeout = "5s"
    grace_period = "10s"
    method = "GET"
    path = "/api/health"

[[vm]]
  memory = "1gb"
  cpu_kind = "shared"
  cpus = 1

[deploy]
  release_command = "npx prisma migrate deploy && npx prisma db seed"
```

### 3. Create Health Check Endpoint

Create `/src/app/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: 'connected',
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
```

### 4. Deployment Commands

```bash
# 1. Install Fly CLI (if not installed)
curl -L https://fly.io/install.sh | sh

# 2. Login to Fly
fly auth login

# 3. Create app (if not exists)
fly apps create datainvestigate --region sin

# 4. Attach to existing PostgreSQL database
fly postgres attach evershop-db --app datainvestigate

# This automatically sets DATABASE_URL secret

# 5. Set other secrets
fly secrets set \
  ADMIN_PASSWORD="your-secure-password" \
  NEXT_PUBLIC_APP_URL="https://datainvestigate.fly.dev" \
  --app datainvestigate

# Optional: Set SMTP secrets if needed
fly secrets set \
  SMTP_HOST="smtp.example.com" \
  SMTP_PORT="587" \
  SMTP_USER="your-email@example.com" \
  SMTP_PASS="your-smtp-password" \
  SALES_EMAIL="sales@example.com" \
  --app datainvestigate

# 6. Deploy
fly deploy --app datainvestigate

# 7. Open the app
fly apps open --app datainvestigate
```

### 5. Database Initialization

The database will be automatically initialized during deployment via the `release_command`:

```bash
npx prisma migrate deploy  # Apply migrations
npx prisma db seed         # Seed question bank
```

### 6. Post-Deployment Verification

```bash
# Check deployment status
fly status --app datainvestigate

# View logs
fly logs --app datainvestigate

# Check health
curl https://datainvestigate.fly.dev/api/health

# SSH into the machine
fly ssh console --app datainvestigate

# Check database connection from within the machine
fly ssh console --app datainvestigate -C "npx prisma db push --preview-feature"
```

## Monitoring & Management

### View Logs
```bash
fly logs --app datainvestigate
```

### Scale Resources
```bash
# Scale to 2 machines
fly scale count 2 --app datainvestigate

# Scale memory
fly scale memory 2048 --app datainvestigate
```

### Restart App
```bash
fly apps restart --app datainvestigate
```

### Update Secrets
```bash
fly secrets set KEY=value --app datainvestigate
```

## Troubleshooting

### Database Connection Issues
```bash
# Check DATABASE_URL is set
fly secrets list --app datainvestigate

# Verify evershop-db is running
fly status --app evershop-db

# Test connection
fly ssh console --app datainvestigate -C "node -e \"require('./prisma/client').default.\$connect().then(() => console.log('Connected')).catch(console.error)\""
```

### Migration Failures
```bash
# Run migrations manually
fly ssh console --app datainvestigate
cd /app
npx prisma migrate deploy
npx prisma db seed
```

### Health Check Failing
```bash
# Check the health endpoint
fly logs --app datainvestigate | grep health

# Manual health check
curl -v https://datainvestigate.fly.dev/api/health
```

## Rollback

If deployment fails:

```bash
# List releases
fly releases --app datainvestigate

# Rollback to previous version
fly releases rollback <version> --app datainvestigate
```

## CI/CD Integration

For automated deployments, add to `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Fly.io

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: superfly/flyctl-actions/setup-flyctl@master
      - run: flyctl deploy --remote-only
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
```

## Notes

- The app uses the existing `evershop-db` PostgreSQL database
- Auto-scaling is configured with min 1 machine
- Health checks run every 30 seconds
- Database migrations run automatically on deployment
- Secrets are encrypted and managed by Fly.io
- The app will be available at `https://datainvestigate.fly.dev`

## Success Criteria

✅ Dockerfile created with multi-stage build
✅ fly.toml configured with health checks
✅ Database attached from evershop-db
✅ All secrets configured
✅ Migrations and seeding completed
✅ Application accessible at Fly.io URL
✅ Health check endpoint responding
✅ Admin login working
✅ Database connectivity verified
