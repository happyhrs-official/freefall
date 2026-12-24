# Freefall Mobile Gateway

This Worker is an optional, server-side **text-chat gateway** for the iPhone PWA. It keeps the provider API key out of browser JavaScript and out of Git.

It is not the original Freefall Python brain, and it does not provide screen capture, app automation, or arbitrary iPhone control. The upstream Freefall brain expects a desktop client, screen frames, and an OS-specific executor. The mobile PWA cannot provide those iOS capabilities.

## Deploy from a phone
1. Create a new Cloudflare Worker named `freefall-mobile-gateway`.
2. Paste the contents of `worker.js` into its editor and deploy.
3. In Worker Settings > Variables and Secrets, add:
   - Secret `APP_PASSWORD`: choose a long random password used by the PWA.
   - Secret `AI_API_KEY`: your chosen provider's API key.
   - Variable `AI_BASE_URL`: provider's OpenAI-compatible API base URL, e.g. `https://api.openai.com/v1`.
   - Variable `AI_MODEL`: exact model identifier accepted by that provider.
4. Keep the Worker URL private. Configure the PWA with that URL and the same app password.

The browser origin is restricted to `https://happyhrs-official.github.io`. If you publish the PWA on another domain, change `ALLOWED_ORIGINS` in `worker.js` to that exact origin and redeploy.

## API
- `GET /health` with `Authorization: Bearer APP_PASSWORD`
- `POST /v1/chat` with `{"messages":[{"role":"user","content":"Hello"}]}`

The gateway accepts only user/assistant text messages, caps history and message size, requires HTTPS upstream, and never returns provider credentials. Do not disable authentication or add wildcard CORS.
