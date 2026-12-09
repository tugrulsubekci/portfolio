import { config } from 'zod';

// zod (inside the AI SDK) otherwise probes `new Function` to speed up parsing, the first time a schema parses, which
// can be while the AI SDK loads. The site's CSP blocks it and reports a violation; jitless parsing never tries.
// Imported first by the Ask panel, so it runs before the AI SDK's modules.
config({ jitless: true });
