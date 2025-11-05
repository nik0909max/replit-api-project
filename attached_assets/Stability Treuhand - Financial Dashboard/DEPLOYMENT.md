# Deployment Guide

## Pre-Deployment Checklist

### ✅ Completed
- [x] Updated all dependencies to latest secure versions
- [x] Fixed critical Hono security vulnerabilities
- [x] No security vulnerabilities in production dependencies
- [x] TypeScript compiler configured correctly
- [x] Environment variables documented in `.env.example`
- [x] CORS configuration updated for production
- [x] Local D1 migrations applied

### ⚠️ TypeScript Errors
The application currently has TypeScript errors that need to be addressed. These are mostly type assertion issues with API responses. The application runs fine in development mode, but for production deployment, you should either:

1. **Option A**: Fix all TypeScript errors (recommended for production)
2. **Option B**: Use `tsc --noEmit --skipLibCheck` temporarily (not recommended)
3. **Option C**: Add `// @ts-ignore` comments to problematic lines (quick fix for demo)

## Deployment Steps

### 1. Set Environment Variables in Cloudflare

```bash
# Set production environment variables
npx wrangler secret put MOCHA_USERS_SERVICE_API_URL
npx wrangler secret put MOCHA_USERS_SERVICE_API_KEY
npx wrangler secret put STABILITY_TREUHAND_API_URL  
npx wrangler secret put STABILITY_TREUHAND_API_KEY
npx wrangler secret put SERPAPI_KEY
npx wrangler secret put TWELVE_DATA_API_KEY
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_PASSWORD
```

### 2. Apply D1 Migrations to Production

```bash
# Apply migrations to remote D1 database
npx wrangler d1 migrations apply 019990d5-fc06-7e5d-a946-7b74d13fa266
```

### 3. Update Production Domain in CORS

Edit `src/worker/index.ts` line 122-130 and add your production domain:

```typescript
if (environment === 'production') {
  allowedOrigins.push('https://yourdomain.com');
  allowedOrigins.push('https://www.yourdomain.com');
  // ... keep existing code
}
```

### 4. Build and Deploy

```bash
# Build for production
npm run build

# Deploy to Cloudflare Workers
npx wrangler deploy
```

### 5. Verify Deployment

After deployment, test:
- [ ] Health check endpoint: `https://your-worker.workers.dev/api/health`
- [ ] Admin login with credentials
- [ ] Database connectivity
- [ ] API endpoints responding correctly

## Post-Deployment

### Update Admin Credentials
For security, immediately create a proper admin account via the database and remove default credentials.

### Monitor Logs
```bash
npx wrangler tail
```

### Environment-Specific Configuration

The app automatically detects environment based on hostname:
- `localhost` = development (bypasses auth)
- Other domains = production (full auth required)

## Troubleshooting

### TypeScript Build Errors
If you encounter TypeScript errors during build:

```bash
# Check specific errors
npm run check

# Build without type checking (temporary)
vite build --mode production
```

### D1 Database Issues
```bash
# Check D1 migrations status
npx wrangler d1 migrations list 019990d5-fc06-7e5d-a946-7b74d13fa266

# Execute SQL directly if needed
npx wrangler d1 execute 019990d5-fc06-7e5d-a946-7b74d13fa266 --command="SELECT * FROM user_accounts LIMIT 5"
```

### CORS Issues
If frontend can't connect to API, verify:
1. Production domain is added to CORS whitelist
2. Credentials: true is set
3. Proper headers are allowed

## Security Checklist for Production

- [ ] Change all default passwords
- [ ] Rotate API keys
- [ ] Enable Cloudflare security features
- [ ] Set up rate limiting (already configured)
- [ ] Review admin access logs regularly
- [ ] Enable 2FA for Cloudflare account
- [ ] Set up monitoring and alerts

## Rollback Procedure

If deployment fails:
```bash
# Rollback to previous version
npx wrangler rollback
```

## Support

For issues, check:
- Cloudflare Workers logs
- Browser console for frontend errors
- Network tab for API request/response details
