# Decisions
| Decision | Reason | How to change |
|---|---|---|
| Admin stays at repo root (not /admin folder) | Existing Vercel project keeps working | Move and set Vercel Root Directory |
| Admin = admin@gmail.com OR claim role=admin | Existing account; claim added in Phase 3 | Edit both rules files and VITE_ADMIN_EMAIL |
| RTDB stays primary until Phase 2 | Existing data and UI depend on it | Phase 2 migration |
| Missing nodes are created on admin login | No server yet | Replaced by /api/bootstrap in Phase 3 |
| No counters/stats node yet | Nothing updates it; a stale counter misleads | Phase 3 |
| No Firebase Storage | Owner choice; Cloudinary | - |
