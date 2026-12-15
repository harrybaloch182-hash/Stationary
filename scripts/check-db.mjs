import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) process.env[match[1].trim()] ??= match[2].trim();
}

if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes("<db_password>")) {
  console.error("Set your real password in .env.local (replace <db_password>), without <> brackets.");
  process.exit(1);
}

let lastError;
for (let attempt = 1; attempt <= 6; attempt++) {
  const client = new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
  });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB ?? "stationary");
    await db.command({ ping: 1 });
    console.log(`Connected to MongoDB Atlas database: ${db.databaseName}`);
    process.exit(0);
  } catch (error) {
    lastError = error;
    console.error(`Attempt ${attempt} failed: ${error.message}`);
  } finally {
    await client.close().catch(() => {});
  }
}

console.error("MongoDB connection failed after retries:", lastError?.message);
console.error("Check: password (no <> brackets), and Atlas > Network Access > IP allowlist (add 0.0.0.0/0 for dev).");
process.exit(1);
