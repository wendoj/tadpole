// Downloads the embedding model into MODEL_CACHE_DIR at image build time.
import { localEmbedder } from "./embed.ts";

const [v] = await localEmbedder().embedPassages(["warm up"]);
console.log(`embedding model ready (${v?.length} dims)`);
