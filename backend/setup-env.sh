#!/bin/bash

# MCP Server Environment Setup Script
echo "🚀 Setting up MCP Server environment configuration..."

# Check if .env already exists
if [ -f ".env" ]; then
    echo "⚠️  .env file already exists. Backing up to .env.backup"
    cp .env .env.backup
fi

# Create .env file with template
cat > .env << 'EOF'
# ========================================
# MCP Server Environment Configuration
# ========================================
# Update these values with your actual configuration

# ========================================
# Server Configuration
# ========================================
NODE_ENV=development
PORT=3001
MCP_PORT=3002

# ========================================
# MongoDB Configuration
# ========================================
MONGODB_URI=mongodb://localhost:27017/mcp_server
MONGODB_USER=
MONGODB_PASSWORD=

# ========================================
# JWT Configuration
# ========================================
# Generate a strong secret: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=your-super-secret-jwt-key-change-in-production-minimum-32-characters-long
JWT_EXPIRES_IN=24h

# ========================================
# GitHub API Configuration
# ========================================
# 1. Go to https://github.com/settings/developers
# 2. Click "New OAuth App"
# 3. Set Homepage URL: http://localhost:3000
# 4. Set Authorization callback URL: http://localhost:3001/auth/github/callback
# 5. Copy Client ID and Client Secret below
GITHUB_CLIENT_ID=your_github_oauth_client_id_here
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret_here
GITHUB_CALLBACK_URL=http://localhost:3001/auth/github/callback
GITHUB_SCOPE=repo user

# ========================================
# Jira API Configuration
# ========================================
# 1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
# 2. Click "Create API token"
# 3. Copy the token below
JIRA_DOMAIN=your-domain.atlassian.net
JIRA_EMAIL=your-email@domain.com
JIRA_API_TOKEN=your_jira_api_token_here

# ========================================
# Rate Limiting Configuration
# ========================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ========================================
# Logging Configuration
# ========================================
LOG_LEVEL=info
LOG_FILE=logs/app.log

# ========================================
# CORS Configuration
# ========================================
CORS_ORIGIN=http://localhost:3000

# ========================================
# Security Configuration
# ========================================
BCRYPT_ROUNDS=12
SESSION_SECRET=your-session-secret-key-change-in-production-minimum-32-characters-long

# ========================================
# Development Configuration
# ========================================
DEBUG=true
EOF

echo "✅ .env file created successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Edit .env file with your actual values"
echo "2. Set up GitHub OAuth app: https://github.com/settings/developers"
echo "3. Set up Jira API token: https://id.atlassian.com/manage-profile/security/api-tokens"
echo "4. Update MongoDB connection string if needed"
echo ""
echo "🔐 To generate strong secrets, run:"
echo "   node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
echo ""
echo "📚 For detailed setup instructions, see the README.md file"
