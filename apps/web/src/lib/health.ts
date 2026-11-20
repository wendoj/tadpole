export type HealthDeps = { db: () => Promise<boolean>; blob: () => Promise<boolean> };

export async function checkHealth(deps: HealthDeps) {
  const [db, blob] = await Promise.all([deps.db().catch(() => false), deps.blob().catch(() => false)]);
  return { ok: db && blob, db, blob };
}
