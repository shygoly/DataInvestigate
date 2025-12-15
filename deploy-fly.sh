#!/bin/bash

# DataInvestigate Fly.io Deployment Script
# This script automates the deployment process to Fly.io

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 DataInvestigate Fly.io Deployment${NC}"
echo "=========================================="

# Configuration
APP_NAME="datainvestigate"
DB_APP="evershop-db"
REGION="sin"

# Check if fly CLI is installed
if ! command -v fly &> /dev/null; then
    echo -e "${RED}❌ Fly CLI not found${NC}"
    echo "Installing Fly CLI..."
    curl -L https://fly.io/install.sh | sh
    export FLYCTL_INSTALL="/home/$USER/.fly"
    export PATH="$FLYCTL_INSTALL/bin:$PATH"
fi

# Check if logged in
echo -e "${YELLOW}📝 Checking Fly.io authentication...${NC}"
if ! fly auth whoami &> /dev/null; then
    echo -e "${YELLOW}Please login to Fly.io:${NC}"
    fly auth login
fi

# Check if app exists
echo -e "${YELLOW}🔍 Checking if app exists...${NC}"
if ! fly apps list | grep -q "$APP_NAME"; then
    echo -e "${YELLOW}📦 Creating new app: $APP_NAME${NC}"
    fly apps create $APP_NAME --region $REGION
else
    echo -e "${GREEN}✅ App $APP_NAME already exists${NC}"
fi

# Check if database is attached
echo -e "${YELLOW}🗄️  Checking database attachment...${NC}"
if ! fly postgres attach $DB_APP --app $APP_NAME 2>&1 | grep -q "already attached"; then
    echo -e "${GREEN}✅ Database $DB_APP attached to $APP_NAME${NC}"
else
    echo -e "${GREEN}✅ Database already attached${NC}"
fi

# Set secrets
echo -e "${YELLOW}🔐 Setting secrets...${NC}"

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ .env file not found${NC}"
    echo "Please create .env file with required secrets"
    exit 1
fi

# Read secrets from .env
source .env

# Set secrets (only if they have values)
SECRETS=""

if [ ! -z "$ADMIN_PASSWORD" ]; then
    SECRETS="$SECRETS ADMIN_PASSWORD=\"$ADMIN_PASSWORD\""
fi

if [ ! -z "$NEXT_PUBLIC_APP_URL" ]; then
    SECRETS="$SECRETS NEXT_PUBLIC_APP_URL=\"$NEXT_PUBLIC_APP_URL\""
else
    # Set default app URL
    SECRETS="$SECRETS NEXT_PUBLIC_APP_URL=\"https://$APP_NAME.fly.dev\""
fi

# Optional SMTP secrets
if [ ! -z "$SMTP_HOST" ]; then
    SECRETS="$SECRETS SMTP_HOST=\"$SMTP_HOST\""
fi

if [ ! -z "$SMTP_PORT" ]; then
    SECRETS="$SECRETS SMTP_PORT=\"$SMTP_PORT\""
fi

if [ ! -z "$SMTP_USER" ]; then
    SECRETS="$SECRETS SMTP_USER=\"$SMTP_USER\""
fi

if [ ! -z "$SMTP_PASS" ]; then
    SECRETS="$SECRETS SMTP_PASS=\"$SMTP_PASS\""
fi

if [ ! -z "$SALES_EMAIL" ]; then
    SECRETS="$SECRETS SALES_EMAIL=\"$SALES_EMAIL\""
fi

# Set all secrets at once
if [ ! -z "$SECRETS" ]; then
    echo -e "${YELLOW}Setting secrets...${NC}"
    eval "fly secrets set $SECRETS --app $APP_NAME"
    echo -e "${GREEN}✅ Secrets configured${NC}"
else
    echo -e "${YELLOW}⚠️  No secrets to set${NC}"
fi

# Deploy
echo -e "${YELLOW}🚢 Deploying application...${NC}"
fly deploy --app $APP_NAME --ha=false

# Check deployment status
echo -e "${YELLOW}🔍 Checking deployment status...${NC}"
fly status --app $APP_NAME

# Check health
echo -e "${YELLOW}🏥 Checking health endpoint...${NC}"
sleep 10  # Wait for app to start
HEALTH_URL="https://$APP_NAME.fly.dev/api/health"
if curl -f -s $HEALTH_URL > /dev/null; then
    echo -e "${GREEN}✅ Health check passed${NC}"
    curl -s $HEALTH_URL | python3 -m json.tool || curl -s $HEALTH_URL
else
    echo -e "${YELLOW}⚠️  Health check failed, checking logs...${NC}"
    fly logs --app $APP_NAME | tail -20
fi

echo ""
echo -e "${GREEN}=========================================="
echo "✅ Deployment Complete!"
echo "==========================================${NC}"
echo ""
echo "🌐 Application URL: https://$APP_NAME.fly.dev"
echo "🏥 Health Check: $HEALTH_URL"
echo "📊 Admin Panel: https://$APP_NAME.fly.dev/admin"
echo ""
echo "Useful commands:"
echo "  fly logs --app $APP_NAME          - View logs"
echo "  fly ssh console --app $APP_NAME   - SSH into machine"
echo "  fly status --app $APP_NAME        - Check status"
echo "  fly apps open --app $APP_NAME     - Open in browser"
echo ""
