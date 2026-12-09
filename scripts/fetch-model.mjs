// Downloads the embedding model into .cache/models before the build, so /api/agent ships it and never fetches it.
// Skips the download when the files are already there.
import { env, pipeline } from '@huggingface/transformers';

env.cacheDir = '.cache/models';
const started = performance.now();
await pipeline('feature-extraction', 'Xenova/bge-small-en-v1.5', { dtype: 'q8' });
console.log(`Embedding model ready in ${Math.round(performance.now() - started)} ms.`);
