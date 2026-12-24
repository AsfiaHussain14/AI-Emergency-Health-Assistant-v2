import { MongoClient } from "mongodb";
import { newToken, hashToken } from "./auth.js";

let connection;
export async function getDb() {
  if (!process.env.MONGODB_URI) {
    const error = new Error("Database is not configured");
    error.status = 503;
    throw error;
  }
  if (!connection) {
    connection = (async () => {
      const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
      try {
        await client.connect();
        const db = client.db(process.env.MONGODB_DB || "emergency_health_demo");
        await Promise.all([
          db.collection("users").createIndex({ username: 1 }, { unique: true }),
          db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true }),
          db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
          db.collection("activity").createIndex({ userId: 1, createdAt: -1 }),
          db.collection("activity").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
          db.collection("quotas").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
        ]);
        return db;
      } catch (error) {
        await client.close();
        throw error;
      }
    })().catch(error => { connection = undefined; throw error; });
  }
  return connection;
}

export async function issueSession(db, user) {
  const token = newToken();
  await db.collection("sessions").insertOne({
    tokenHash: hashToken(token), userId: user._id,
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000)
  });
  return { token, username: user.username };
}

export async function currentSession(req, db) {
  const token = (req.get("Authorization") || "").match(/^Bearer ([0-9a-f]{64})$/i)?.[1];
  if (!token) return null;
  return db.collection("sessions").findOne({
    tokenHash: hashToken(token), expiresAt: { $gt: new Date() }
  });
}

export async function useQuota(db, userId) {
  const day = new Date().toISOString().slice(0,10);
  const usage = await db.collection("quotas").findOneAndUpdate(
    { _id: String(userId) + ":" + day },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000) } },
    { upsert: true, returnDocument: "after", includeResultMetadata: false }
  );
  return usage.count <= 10;
}
