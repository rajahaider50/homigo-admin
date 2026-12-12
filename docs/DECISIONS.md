# Decisions
| Decision | Reason | How to change |
|---|---|---|
| Admin stays at repo root (not /admin folder) | Existing Vercel project keeps working | Move and set Vercel Root Directory |
| Admin = admin@gmail.com OR claim role=admin | Existing account; `role=admin` claim is now set live by Phase 3 | Edit both rules files and VITE_ADMIN_EMAIL |
| Admin reads RTDB; Firestore is provisioned for the apps | Existing admin UI and data path depend on RTDB; Phase 3 created the Firestore contracts | Controlled Phase 2 data migration |
| Missing nodes are created on admin login and by Phase 3 | Login fallback keeps the admin usable; the server initializer is authoritative | Re-run Setup → Run Phase 3 setup |
| `counters/stats` is recomputed by Phase 3 | Dashboard counters must reflect live records | Re-run Setup → Run Phase 3 setup |
| No Firebase Storage | Owner choice; Cloudinary | - |
