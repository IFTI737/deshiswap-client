import 'server-only';

import { MongoClient } from 'mongodb';

const globalForMongo = globalThis as typeof globalThis & { __deshiswapMongo?: MongoClient };

const getMongoUri = (): string => {
  const uri = process.env.DB_URI?.trim();
  if (uri) return uri;
  // "next build" loads this file but never connects, so the build works without the secret.
  if (process.env.NEXT_PHASE === 'phase-production-build') return 'mongodb://localhost:27017/deshiswap';
  throw new Error('DB_URI is missing. Add it to .env.local or to the Vercel project.');
};

/** One client is shared by all requests and survives hot reload in development. */
export const mongoClient = (globalForMongo.__deshiswapMongo ??= new MongoClient(getMongoUri(), {
  serverSelectionTimeoutMS: 10_000,
  maxPoolSize: 5,
}));

export const mongoDb = mongoClient.db();

/**
 * Call before querying. When a first connection fails on a cold start, connect() opens a
 * new one. It returns at once while the connection is healthy.
 */
export const ensureMongoConnected = async (): Promise<void> => {
  await mongoClient.connect();
};
