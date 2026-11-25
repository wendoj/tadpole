// Blob storage behind one interface: Cloudflare R2 in deployed environments,
// the local filesystem in development and tests (BLOB_DRIVER=fs).
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export interface BlobStore {
  put(key: string, body: Uint8Array | string, contentType?: string): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
  ping(): Promise<boolean>;
}

const KEY_RE = /^[a-z0-9][a-z0-9\-_/.]*$/i;

/** Rejects keys that could escape the bucket root or the fs directory. */
export function assertKey(key: string): void {
  if (!KEY_RE.test(key) || key.includes("..") || key.includes("//")) {
    throw new Error(`invalid blob key: ${JSON.stringify(key)}`);
  }
}

export class FsBlobStore implements BlobStore {
  readonly root: string;
  constructor(root: string) {
    this.root = resolve(root);
  }
  private path(key: string) {
    assertKey(key);
    const p = resolve(this.root, key);
    if (!p.startsWith(this.root + sep)) throw new Error(`invalid blob key: ${key}`);
    return p;
  }
  async put(key: string, body: Uint8Array | string) {
    const p = this.path(key);
    await mkdir(dirname(p), { recursive: true });
    await writeFile(p, body);
  }
  async get(key: string) {
    try {
      return new Uint8Array(await readFile(this.path(key)));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw e;
    }
  }
  async delete(key: string) {
    await rm(this.path(key), { force: true });
  }
  async ping() {
    try {
      await mkdir(this.root, { recursive: true });
      return true;
    } catch {
      return false;
    }
  }
}

/** A bucket created in a jurisdiction (EU, FedRAMP) answers only on that jurisdiction's endpoint. */
export function r2Endpoint(accountId: string, jurisdiction = ""): string {
  if (!["", "eu", "fedramp"].includes(jurisdiction)) {
    throw new Error(`unknown R2_JURISDICTION: ${JSON.stringify(jurisdiction)}`);
  }
  return `https://${accountId}${jurisdiction && `.${jurisdiction}`}.r2.cloudflarestorage.com`;
}

export class R2BlobStore implements BlobStore {
  private readonly s3: S3Client;
  private readonly bucket: string;
  constructor(opts: {
    accountId: string;
    jurisdiction?: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucket: string;
  }) {
    this.bucket = opts.bucket;
    this.s3 = new S3Client({
      region: "auto",
      endpoint: r2Endpoint(opts.accountId, opts.jurisdiction),
      credentials: { accessKeyId: opts.accessKeyId, secretAccessKey: opts.secretAccessKey },
    });
  }
  async put(key: string, body: Uint8Array | string, contentType?: string) {
    assertKey(key);
    await this.s3.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType }),
    );
  }
  async get(key: string) {
    assertKey(key);
    try {
      const res = await this.s3.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
      return res.Body ? await res.Body.transformToByteArray() : null;
    } catch (e) {
      if ((e as { name?: string }).name === "NoSuchKey") return null;
      throw e;
    }
  }
  async delete(key: string) {
    assertKey(key);
    await this.s3.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
  async ping() {
    try {
      await this.get("healthcheck/ping");
      return true;
    } catch {
      return false;
    }
  }
}

/** Each app runs with its own cwd, so relative roots resolve from the workspace root to stay shared. */
export function resolveFsRoot(root: string, cwd = process.cwd()): string {
  if (isAbsolute(root)) return root;
  for (let dir = cwd; ; dir = dirname(dir)) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return resolve(dir, root);
    if (dirname(dir) === dir) return resolve(cwd, root);
  }
}

export function blobStoreFromEnv(env: NodeJS.ProcessEnv = process.env): BlobStore {
  const driver = env.BLOB_DRIVER ?? "fs";
  if (driver === "fs") return new FsBlobStore(resolveFsRoot(env.BLOB_FS_ROOT ?? ".blobs"));
  if (driver === "r2") {
    const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = env;
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET) {
      throw new Error(
        "BLOB_DRIVER=r2 needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET",
      );
    }
    return new R2BlobStore({
      accountId: R2_ACCOUNT_ID,
      jurisdiction: env.R2_JURISDICTION,
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
      bucket: R2_BUCKET,
    });
  }
  throw new Error(`unknown BLOB_DRIVER: ${driver}`);
}
