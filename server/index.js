import express from "express";
import cors from "cors";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { isIP } from "node:net";
import { analyzeWithGemini, validateQuery, urgentResult } from "./analysis.js";
import { validUsername, validPassword, hashPassword, verifyPassword } from "./auth.js";
import { getDb, issueSession, currentSession, useQuota } from "./db.js";

const app = express();
app.disable("x-powered-by");
const origins = ["http://localhost:5173", "http://localhost:5174", ...(process.env.FRONTEND_ORIGIN || "").split(",").map(v => v.trim()).filter(Boolean)];
app.use(cors({ origin: origins, methods: ["GET", "POST", "DELETE"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "10kb" }));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Vercel supplies the client IP in its platform-managed header; use the socket locally.
const limiterKey = req => {
  const forwarded = process.env.VERCEL ? req.get("x-vercel-forwarded-for") : undefined;
  return ipKeyGenerator(forwarded && isIP(forwarded) ? forwarded : req.ip || req.socket.remoteAddress || "unknown");
};
const authLimiter = rateLimit({ keyGenerator: limiterKey, windowMs: 15 * 60 * 1000, limit: 15, standardHeaders: true, legacyHeaders: false, message: { error: "Too many account attempts. Try later." } });
const analysisLimiter = rateLimit({ keyGenerator: limiterKey, windowMs: 60 * 1000, limit: 12, standardHeaders: true, legacyHeaders: false, message: { error: "Too many requests. If this is urgent, contact local emergency services now." } });

app.get("/api/health", (req,res) => res.json({ status: "ok" }));

app.post("/api/auth/register", authLimiter, async (req,res) => {
  const { username, password } = req.body || {};
  if (!validUsername(username) || !validPassword(password)) {
    return res.status(400).json({ error: "Use a 3–32 character username (letters, digits, _, ., -) and a 12–128 character password." });
  }
  const db = await getDb();
  const user = { username: username.toLowerCase(), passwordHash: await hashPassword(password), createdAt: new Date() };
  try {
    const inserted = await db.collection("users").insertOne(user);
    return res.status(201).json(await issueSession(db, { ...user, _id: inserted.insertedId }));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: "Username unavailable." });
    throw error;
  }
});

app.post("/api/auth/login", authLimiter, async (req,res) => {
  const { username, password } = req.body || {};
  if (!validUsername(username) || !validPassword(password)) {
    return res.status(401).json({ error: "Invalid credentials." });
  }
  const db = await getDb();
  const user = await db.collection("users").findOne({ username: username.toLowerCase() });
  const dummyHash = "00000000000000000000000000000000:" + "0".repeat(128);
  const valid = await verifyPassword(password, user?.passwordHash || dummyHash);
  if (!user || !valid) return res.status(401).json({ error: "Invalid credentials." });
  return res.json(await issueSession(db,user));
});

app.post("/api/auth/logout", async (req,res) => {
  const db = await getDb();
  const session = await currentSession(req,db);
  if (session) await db.collection("sessions").deleteOne({ _id: session._id });
  return res.json({ ok: true });
});

app.post("/api/analyze", analysisLimiter, async (req,res) => {
  const { symptoms, consent, saveActivity } = req.body || {};
  if (!validateQuery(symptoms)) return res.status(400).json({ error: "Enter a fictional example of 1–800 characters." });
  const urgent = urgentResult(symptoms);
  if (urgent) return res.json(urgent);
  if (consent !== true) return res.status(400).json({ error: "Consent is required for Gemini processing." });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: "Gemini is not configured yet." });
  const db = await getDb();
  const session = await currentSession(req, db);
  if (!session) return res.status(401).json({ error: "Please sign in to use the AI demo." });
  if (!await useQuota(db, session.userId)) return res.status(429).json({ error: "Daily demo limit reached. Do not use this app for urgent health concerns." });
  let answer;
  try {
    answer = await analyzeWithGemini(symptoms.trim(), {
      apiKey: process.env.GEMINI_API_KEY,
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"
    });
  } catch (error) {
    console.warn("Gemini generation failed:", error.name === "TimeoutError" ? "timeout" : "request or response error");
    return res.status(502).json({ error: "AI service unavailable. Seek professional care for real concerns." });
  }
  if (saveActivity === true) {
    // Save metadata only. Never persist health text or AI output.
    try {
      await db.collection("activity").insertOne({
        userId: session.userId, type: "educational_analysis", createdAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      });
      answer.activitySaved = true;
    } catch {
      answer.activitySaved = false;
    }
  }
  return res.json(answer);
});

app.get("/api/history", async (req,res) => {
  const db = await getDb();
  const session = await currentSession(req,db);
  if (!session) return res.status(401).json({ error: "Please sign in." });
  const items = await db.collection("activity").find({ userId: session.userId }, {
    projection: { type: 1, createdAt: 1 }
  }).sort({createdAt:-1}).limit(30).toArray();
  return res.json({ items });
});

app.delete("/api/history", async (req,res) => {
  const db = await getDb();
  const session = await currentSession(req,db);
  if (!session) return res.status(401).json({ error: "Please sign in." });
  await db.collection("activity").deleteMany({userId: session.userId});
  return res.json({ok:true});
});

app.use("/api", (req,res) => res.status(404).json({error:"API endpoint not found."}));
app.use((error,req,res,next) => {
  if (res.headersSent) return next(error);
  // Never expose request bodies, secrets, database URLs or upstream errors.
  const status = [400,413,503].includes(error.status) ? error.status : 500;
  return res.status(status).json({error: status === 503 ? "Backend configuration is incomplete." : status === 400 || status === 413 ? "Invalid request." : "Unable to complete request. Try again later."});
});

if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  const port = Number(process.env.PORT || 5000);
  app.listen(port, () => console.log("API running on port " + port));
}

export default app;
