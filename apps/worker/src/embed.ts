import { env, type FeatureExtractionPipeline, pipeline } from "@huggingface/transformers";

if (process.env.MODEL_CACHE_DIR) env.cacheDir = process.env.MODEL_CACHE_DIR;
if (process.env.MODEL_OFFLINE === "1") env.allowRemoteModels = false;

export const EMBEDDING_MODEL = "Xenova/bge-small-en-v1.5";
export const EMBEDDING_DIMENSIONS = 384;

// bge-small reads at most 512 tokens; ~2,000 characters of English stays under that.
const MAX_INPUT_CHARS = 2_000;

// bge v1.5 retrieves better when queries, but not passages, carry this instruction.
const QUERY_INSTRUCTION = "Represent this sentence for searching relevant passages: ";

export interface Embedder {
  model: string;
  embedPassages(texts: string[]): Promise<number[][]>;
  embedQuery(text: string): Promise<number[]>;
}

let extractor: Promise<FeatureExtractionPipeline> | undefined;

/** Runs bge-small-en-v1.5 on the worker's CPU, so CV text never leaves the server for embedding. */
export function localEmbedder(): Embedder {
  extractor ??= pipeline("feature-extraction", EMBEDDING_MODEL, { dtype: "q8" });
  const ready = extractor;
  const run = async (texts: string[]) => {
    const out = await (await ready)(
      texts.map((t) => t.slice(0, MAX_INPUT_CHARS)),
      { pooling: "cls", normalize: true },
    );
    return out.tolist() as number[][];
  };
  return {
    model: EMBEDDING_MODEL,
    embedPassages: run,
    async embedQuery(text) {
      const [v] = await run([QUERY_INSTRUCTION + text]);
      if (!v) throw new Error("embedding returned no vector");
      return v;
    },
  };
}

export const toPgVector = (v: number[]) => `[${v.join(",")}]`;
