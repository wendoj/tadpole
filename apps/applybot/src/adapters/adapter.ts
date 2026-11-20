import type { ApplyRequest, ApplyResponse, InspectResponse } from "@tadpole/schema";
import type { z } from "zod";

export interface Adapter {
  name: string;
  matches(url: URL): boolean;
  inspect(applyUrl: string): Promise<z.infer<typeof InspectResponse>>;
  apply(req: ApplyRequest): Promise<ApplyResponse>;
}
