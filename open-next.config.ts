import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache override (R2/KV) for now: ISR pages simply re-fetch
// from the backend. Add r2IncrementalCache here if caching is ever needed.
const config = defineCloudflareConfig({});

export default {
  ...config,
  // `npm run build` runs the OpenNext build (so Cloudflare Workers Builds'
  // default "npm run build" + "npx wrangler deploy" just work). OpenNext
  // must therefore call Next directly here, not `npm run build`, or it loops.
  buildCommand: "npx next build",
};
