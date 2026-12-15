import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache override (R2/KV) for now: ISR pages simply re-fetch
// from the backend. Add r2IncrementalCache here if caching is ever needed.
export default defineCloudflareConfig({});
