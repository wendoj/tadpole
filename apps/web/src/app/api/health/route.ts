import { pingDb } from "@tadpole/db";
import { checkHealth } from "@/lib/health";
import { getBlobs, getDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await checkHealth({ db: () => pingDb(getDb()), blob: () => getBlobs().ping() });
  return Response.json(result, { status: result.ok ? 200 : 503 });
}
