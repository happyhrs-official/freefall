# Freefall Mobile (iPhone-first web app)

A separate experimental browser-based interface in this fork. It does not replace or modify the original desktop clients.

## Current prototype
- Responsive iPhone-first interface.
- Optional speech input using the browser Speech Recognition API, where supported.
- Spoken replies using browser speech synthesis, where supported.
- Basic on-device date/time responses.
- Opening a website requires explicit confirmation.
- Installable PWA manifest and service-worker shell cache.

## Important limitations
This prototype is **not yet connected to the Freefall brain or desktop executor**. It cannot inspect or control other iPhone apps, capture the iPhone screen continuously, or perform arbitrary device actions. Safari speech recognition support varies by iOS version. The service worker caches only the app shell; AI does not work offline.

The next stage is a secure remote agent API with authentication, explicit per-action approval, and server-side integration. Never put provider API keys in browser code or commit secrets to this repository.

## Run
Serve the `docs` directory over HTTPS and open `/iphone/`. GitHub Pages can serve this directory if Pages is configured to publish the `main` branch `/docs` folder.

On iPhone Safari, open the deployed `/iphone/` page, tap Share, then **Add to Home Screen**.

## License
The upstream Freefall project is MIT-licensed. See the repository root `LICENSE` file and retain its notices.