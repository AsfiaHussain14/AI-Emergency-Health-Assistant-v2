# Express backend

The previous frontend returned hard-coded examples. This implementation moves processing to a real server-side Gemini request.

## Local setup (Node.js 22+)

1. In the repository root, run `npm install`.
2. In another terminal, run `cd server` then `npm install`.
3. Copy `.env.example` to `.env` in the server folder. Enter your own Gemini key and MongoDB URI locally; never commit secrets. The model name is configurable.
4. Start MongoDB locally or configure MongoDB Atlas. Use a restricted database account and network rules.
5. Start the backend in the server folder: `npm run dev`.
6. In the repo root, start Vite: `npm run dev`. Vite proxies /api to port 5000.
7. Visit http://localhost:5000/api/health for the backend health endpoint. Create a demo account, then test with fictional examples only.
8. Run `npm test` in server for mocked Gemini and auth-helper tests. Test account creation, sign-in, rate limits, optional activity history and logout against your own MongoDB before deployment.

## Deployment

Keep the existing Vite project on Vercel; create a separate Express Vercel project from this repository with root directory `server`. Set `GEMINI_API_KEY`, `GEMINI_MODEL`, `MONGODB_URI`, `MONGODB_DB`, and `FRONTEND_ORIGIN` to the exact frontend origin. Set `VITE_API_BASE_URL` on the frontend project to your backend URL (no trailing slash) and redeploy. Do not place an API key in VITE-prefixed variables.

Do not publish a publicly accessible health product without clinical review and a security/privacy review. This is a student portfolio demo, not an emergency response service. Registration is for demonstration; there is no email verification, account recovery, or clinical validation. The process-local request limiter is not distributed; configure provider-side quotas and a distributed rate limiter before public deployment.

The app does not save health text or model output in MongoDB. Users may optionally save timestamps of demo activity (30-day retention and deletion). Sessions are randomized bearer tokens; only token hashes are stored in MongoDB, and the UI keeps tokens in memory. There is a daily account-level AI call limit. Gemini is requested with store=false, but provider terms and processing still apply. Never submit real patient data.

Documentation:
- Gemini API: https://aistudio.google.com/docs/get-started
- Gemini stateless requests: https://aistudio.google.com/docs/interactions-overview#data-storage-retention
- Express on Vercel: https://vercel.com/docs/frameworks/backend/express
- MongoDB Node.js driver: https://www.mongodb.com/docs/drivers/node/current/connect/mongoclient/
- Examples of emergency warning signs: https://medlineplus.gov/ency/article/001927.htm
