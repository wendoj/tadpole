import "server-only";
import { createDb, type Db } from "@tadpole/db";
import { type BlobStore, blobStoreFromEnv } from "@tadpole/storage";

// One pool and one blob client per server process, reused across hot reloads in dev.
const g = globalThis as unknown as { __tadpoleDb?: Db; __tadpoleBlobs?: BlobStore };

export const getDb = () => {
  g.__tadpoleDb ??= createDb();
  return g.__tadpoleDb;
};

export const getBlobs = () => {
  g.__tadpoleBlobs ??= blobStoreFromEnv();
  return g.__tadpoleBlobs;
};
