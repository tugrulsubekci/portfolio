import { join } from 'node:path';

/** The embedding model: small (34 MB quantized), English, 384 dimensions, run in-process (no API, no key). */
export const EMBED_MODEL = 'Xenova/bge-small-en-v1.5';
export const EMBED_DIMENSIONS = 384;

/** bge models embed questions with this instruction in front; passages go in as they are. */
export const QUERY_PREFIX = 'Represent this sentence for searching relevant passages: ';

/** Where the model files live: fetched by `scripts/fetch-model.mjs` before the build, and traced into /api/agent. */
export const MODEL_CACHE_DIR = join(process.cwd(), '.cache', 'models');

/** Turns texts into unit vectors. Tests use a fake one, so they never load the model. */
export interface Embedder {
  model: string;
  embed(texts: string[], options?: { query?: boolean }): Promise<number[][]>;
}

type Extractor = (texts: string[], options: { pooling: 'cls'; normalize: true }) => Promise<{ tolist(): number[][] }>;

let extractor: Promise<Extractor> | undefined;

/** Loads the model once per process. On Vercel it reads only the bundled files; locally it downloads them once. */
function loadExtractor(): Promise<Extractor> {
  const started = performance.now();
  extractor ??= import('@huggingface/transformers').then(async ({ env, pipeline }) => {
    const imported = performance.now();
    env.cacheDir = MODEL_CACHE_DIR;
    env.allowRemoteModels = !process.env.VERCEL;
    const extract = (await pipeline('feature-extraction', EMBED_MODEL, { dtype: 'q8' })) as unknown as Extractor;
    // Once per function instance: how much of a cold start the model costs.
    console.info(`embed: model ready in ${Math.round(performance.now() - started)} ms (import ${Math.round(imported - started)} ms)`);
    return extract;
  });
  return extractor;
}

/** The site's embedder: bge-small with CLS pooling, normalized, so cosine distance is a dot product. */
export const localEmbedder: Embedder = {
  model: EMBED_MODEL,
  async embed(texts, { query = false } = {}) {
    if (!texts.length) return [];
    const extract = await loadExtractor();
    const output = await extract(query ? texts.map((t) => QUERY_PREFIX + t) : texts, { pooling: 'cls', normalize: true });
    return output.tolist();
  },
};
