import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "stationary";

const options = { serverSelectionTimeoutMS: 30000 };

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

let clientPromise: Promise<MongoClient> | undefined;

function connectClient(): Promise<MongoClient> {
  const promise = new MongoClient(uri!, options).connect();
  promise.catch(() => {
    if (clientPromise === promise) clientPromise = undefined;
    if (globalThis._mongoClientPromise === promise) {
      globalThis._mongoClientPromise = undefined;
    }
  });
  return promise;
}

function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error(
      "Please define the MONGODB_URI environment variable in .env.local"
    );
  }

  if (!clientPromise) {
    if (process.env.NODE_ENV === "development") {
      if (!globalThis._mongoClientPromise) {
        globalThis._mongoClientPromise = connectClient();
      }
      clientPromise = globalThis._mongoClientPromise;
    } else {
      clientPromise = connectClient();
    }
  }

  return clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(dbName);
}

export default getClientPromise;
