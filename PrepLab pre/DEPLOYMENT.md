# Deployment Guide

## Cloudflare Workers Deployment

1. **Install Wrangler CLI** (if not already installed):
```bash
npm install -g wrangler
```

2. **Login to Cloudflare**:
```bash
wrangler login
```

3. **Create R2 Bucket**:
```bash
wrangler r2 bucket create interview-prep-storage
```

4. **Create KV Namespace**:
```bash
wrangler kv:namespace create "KV_STORE"
```

5. **Update `wrangler.toml`** with your KV namespace ID and bucket name.

6. **Set Secrets**:
```bash
cd server
wrangler secret put ELEVENLABS_KEY
wrangler secret put GEMINI_KEY
wrangler secret put SENDGRID_KEY
```

7. **Deploy Worker**:
```bash
npm run worker:deploy
```

## Frontend Deployment

### Option 1: Cloudflare Pages

1. Connect your repository to Cloudflare Pages
2. Set build command: `npm run build`
3. Set build output directory: `dist`
4. Set environment variables if needed

### Option 2: Vercel

1. Import your repository to Vercel
2. Set framework preset to Vite
3. Build command: `npm run build`
4. Output directory: `dist`

### Option 3: Netlify

1. Connect repository to Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`

## Environment Variables

Make sure to set these in your deployment platform:

- `VITE_API_URL` - Your Cloudflare Worker URL (e.g., `https://your-worker.your-subdomain.workers.dev`)

## CORS Configuration

Update CORS headers in `server/workers/worker.js` to match your frontend domain:

```javascript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://your-frontend-domain.com',
  // ...
}
```

## Testing Deployment

1. Verify Worker is accessible: `curl https://your-worker.workers.dev/api/session/start`
2. Test frontend can connect to Worker
3. Verify camera/mic permissions work (requires HTTPS)

