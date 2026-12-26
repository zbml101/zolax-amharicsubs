// Cloudflare Worker with a cron trigger: pings the speech server every 20 minutes (free plan).
export default {
  async scheduled(_event, env, ctx) { ctx.waitUntil(fetch(env.ASR_URL + "/health").catch(() => {})); },
  async fetch() { return new Response("keep-alive worker is running"); },
};
