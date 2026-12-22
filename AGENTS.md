# Environment Variables Documentation

This project uses two environment variables to configure the backend API URL. Understanding the difference is critical for avoiding CORS issues.

## Variables

### `BACKEND_URL`
- **Used by**: Next.js `rewrites` in `frontend/next.config.ts`
- **Purpose**: Server-side proxy base URL. When set, all `/api/*` requests from the browser are proxied via Next.js to this URL (server-to-server, no CORS).
- **Current value** (Vercel Production): `https://investment-simulation-website-production.up.railway.app`
- **Where to set**: Vercel Dashboard → Settings → Environment Variables → `BACKEND_URL`
- **If missing**: `frontend/next.config.ts` falls back to `"https://investment-simulation-website-z5aj.vercel.app"`

### `NEXT_PUBLIC_API_URL`
- **Used by**: `frontend/src/lib/api.ts` as `BASE` for direct `fetch()` calls
- **Purpose**: Previously used to construct absolute URLs (`${BASE}${path}`) for direct browser-to-backend requests.
- **Current status**: **Deprecated for primary use**. The frontend has been migrated to use relative paths (`BASE = ""`) so that all API calls go through Next.js rewrites.
- **Where to set**: Vercel Dashboard → Environment Variables (kept for reference/backward compatibility)
- **If set to empty string `""`**: `BASE` becomes `""`, and all API calls use relative paths `/api/*` (current setup).
- **If set to an absolute URL**: Direct browser-to-backend fetch occurs → CORS may block requests unless `CORS_ORIGINS` is also set on the backend.

### `CORS_ORIGINS`
- **Used by**: `backend/main.py` CORS middleware
- **Purpose**: Comma-separated list of allowed Origins for browser-based API access. If unset, only `localhost` origins are allowed.
- **Current value** (Railway): `https://investment-simulation-website.vercel.app`
- **Where to set**: Railway Dashboard → Service → Variables → `CORS_ORIGINS`, **or** `.railway/railway.ts` `env` block (IaC)
- **If missing**: Only `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:8000`, `http://127.0.0.1:8000` are allowed.

## Current Configuration Summary

| Variable | Frontend (api.ts) | Frontend (next.config.ts) | Backend (main.py) | Where set |
|---|---|---|---|---|
| `BACKEND_URL` | Not used (BASE="") | Used as rewrite target | Not used | Vercel |
| `NEXT_PUBLIC_API_URL` | Not used (BASE="") | Not used (BACKEND_URL takes precedence) | Not used | — (deprecated) |
| `CORS_ORIGINS` | Not used | Not used | Used for CORS allowlist | Railway |

## Recommended Workflow

### 1. Frontend change (already done)
- `frontend/src/lib/api.ts`: `BASE = process.env.NEXT_PUBLIC_API_URL || ""` → `BASE = ""`
- Result: All API calls use relative paths `/api/*` → proxied by Next.js rewrites → no CORS.

### 2. Vercel side
- Set `BACKEND_URL=https://investment-simulation-website-production.up.railway.app` in Production env vars.
- Optionally remove `NEXT_PUBLIC_API_URL` (not required if `BACKEND_URL` is set, but keep for clarity).
- Trigger redeploy.

### 3. Railway side (insurance)
- Set `CORS_ORIGINS=https://investment-simulation-website.vercel.app` via `.railway/railway.ts` (IaC) or Railway Dashboard Variables.
- This ensures that if anyone ever uses direct absolute URLs again, CORS will still allow the Vercel origin.
- Deploy via `railway up` or IaC apply.

### 4. If you need to revert to absolute URLs
- Set `BASE = process.env.NEXT_PUBLIC_API_URL` in `api.ts`.
- Set `NEXT_PUBLIC_API_URL` on Vercel.
- **Also** set `CORS_ORIGINS` on Railway, otherwise CORS will block the requests.

## Troubleshooting Checklist

Symptom: Graphs not loading, console shows CORS errors.

1. ✅ `BASE` in `api.ts` is `""` (not an absolute URL)?
2. ✅ `BACKEND_URL` is set on Vercel Production?
3. ✅ `CORS_ORIGINS` is set on Railway (optional but recommended)?
4. ✅ Vercel redeploy executed after env var changes?
5. ❓ Browser console: any remaining `Access-Control-Allow-Origin` errors?

If all check items are OK, the issue should be resolved.