# ONE – Build 0.1.3: BOWL-style hosted multiplayer

**Status: deployment-ready code, not a deployed online service.** The site URL remains empty until the ONE server and its separate D1 database are actually provisioned. Never use the BOWL endpoint or an invented URL.

## Ελληνικά — ίδια υποδομή με το BOWL

Το `python3 worker/build.py` παράγει το αυτοτελές `dist/server/index.js`, με ενσωματωμένα τα αρχεία του παιχνιδιού και το API δωματίων. Χρειάζεται ξεχωριστό site/Worker με βάση D1 (binding `DB`, σχήμα `worker/schema.sql`). Όταν δημοσιευτεί και δοκιμαστεί πραγματικά το site του ONE, βάλε το επιβεβαιωμένο HTTPS URL του στο `ONE_ONLINE_SITE` στο `online-config.js`, άφησε το `ONE_API_ORIGIN` κενό, εκτέλεσε `python3 prepare-public.py` και δημοσίευσε το νέο HTML και service worker στο Pages. Το ONLINE GAME μεταφέρει τον παίκτη εκεί, διατηρεί τη γλώσσα του και μεταφέρει έγκυρο κωδικό πρόσκλησης χωρίς να μεταφέρει προσωπικά tokens. Οι τοπικές αποθηκεύσεις στο GitHub Pages παραμένουν εκεί. Όσο η διεύθυνση είναι κενή, εμφανίζεται το μήνυμα μη ενεργοποιημένου backend.

## English (US) — BOWL-style site handoff

Run `python3 worker/build.py` to generate `dist/server/index.js`. This bundle serves static assets and the existing authoritative room API on the same origin; it needs a separately provisioned D1 database bound as `DB` with `worker/schema.sql`. After provisioning and verifying the real ONE site, set `ONE_ONLINE_SITE` to its HTTPS URL (leave `ONE_API_ORIGIN` empty), regenerate the Pages files using `python3 prepare-public.py` and publish the updated HTML and service worker. GitHub Pages then hands off online play to the separate site, with language and valid invitation code preserved; private tokens are never included in the redirect. The local saves remain on the Pages origin. Direct API configuration is still available as an alternative below.

Local verification: `node test-engine.js`, `node worker/test-online.mjs`, `python3 worker/build.py`, `node worker/test-site.mjs`. The site test uses an in-memory SQLite D1 adapter, not a live hosted service.

---

## Previous 0.1.2 direct Worker/API setup

# ONE – Build 0.1.2: Online Game
CK My Apps · Free Web Game · HTML / CSS / JavaScript / PWA

## Ελληνικά

### Τι περιλαμβάνει
Το ONLINE GAME έχει πλέον κώδικα για ιδιωτικά δωμάτια 2–4 παικτών, κωδικό 12 χαρακτήρων, σύνδεσμο πρόσκλησης, επανασύνδεση με προσωπικό token, host start, συγχρονισμό ανά 1,5 δευτερόλεπτο και server-side έλεγχο κανόνων. Μόνο οι κάρτες του συνδεδεμένου παίκτη αποστέλλονται στον browser. Κάθε κίνηση ελέγχεται με revision και αποθηκεύεται στη βάση. Τα δωμάτια λήγουν μετά από 24 ώρες χωρίς αλλαγή. Τα τοπικά saves (`one.save.v1`), στατιστικά (`one.stats.v1`) και ρυθμίσεις (`one.settings.v1`) διατηρούνται και δεν χρησιμοποιούνται για την αποθήκευση online παιχνιδιών. Κάθε παίκτης κρατά τη γλώσσα του. Το online χρησιμοποιεί ξεχωριστά tokens. Δεν υπάρχουν bots σε online δωμάτια ή μόνιμα accounts. Η επιλογή Load Game παραμένει για τοπικές παρτίδες· η συνέχεια online γίνεται από Online Game → Resume last room. Το κλείσιμο της προβολής δεν αφαιρεί τη θέση.

### Τοπική δοκιμή (χωρίς Cloudflare)
Απαιτεί Node.js 22.16+ (με `node:sqlite`). Από τον φάκελο του build:

```sh
node worker/dev-server.mjs
```

Άνοιξε `http://127.0.0.1:8787/` σε δύο ξεχωριστούς browsers ή κανονικό και ιδιωτικό παράθυρο. Online Game → Create room, μοιράσου την πρόσκληση, Join room και ο host πατά Start game. Για διατήρηση δωματίων μετά από επανεκκίνηση του τοπικού server, χρησιμοποίησε `ONE_DB=./one-dev.sqlite node worker/dev-server.mjs` (macOS/Linux). Η βάση χωρίς αυτή τη ρύθμιση είναι προσωρινή στη μνήμη. Οι διαφορετικοί παίκτες χρειάζονται διαφορετικά browser profiles ώστε να μη μοιράζονται token.

### Δημοσίευση (Worker + D1, όπως η αρχιτεκτονική του BOWL)
Ο Worker και η βάση ONE είναι ξεχωριστοί από το BOWL. Δεν έχει δημιουργηθεί live deployment ή database. Απαιτείται πρόσβαση στον λογαριασμό Cloudflare. Μην τοποθετήσεις credentials στο repo.

1. Από τον φάκελο build, `python3 prepare-public.py` (δημιουργεί `public/`).
2. `cd worker` και `npx wrangler@latest login`.
3. `npx wrangler@latest d1 create one-rooms`.
4. Αντέγραψε `wrangler.example.toml` σε `wrangler.toml`. Βάλε το πραγματικό UUID της βάσης στη θέση `REPLACE_WITH_YOUR_D1_DATABASE_ID`. Το binding πρέπει να είναι `DB`.
5. `npx wrangler@latest d1 execute one-rooms --remote --file=schema.sql --config wrangler.toml`.
6. `npx wrangler@latest deploy --config wrangler.toml`.
7. Άνοιξε το πραγματικό HTTPS URL που επιστρέφει η δημοσίευση. Δοκίμασε από δύο συσκευές. Αυτή η έκδοση λειτουργεί και απευθείας στο Worker origin.

### Σύνδεση GitHub Pages
Όταν έχεις το πραγματικό HTTPS origin του ONE Worker, βάλε το στο `ONE_API_ORIGIN` στο `online-config.js` (χωρίς τελικό slash), π.χ. `https://<your-worker>.<your-subdomain>.workers.dev` (ενδεικτικό, όχι ενεργό URL). Εκτέλεσε `python3 prepare-public.py` ξανά στον βασικό φάκελο. Ανέβασε τα περιεχόμενα του `public/` στη ρίζα του GitHub Pages repository ONE. Κάνε δοκιμή από το Pages URL και βεβαιώσου ότι ο κωδικός και η πρόσκληση λειτουργούν από δεύτερη συσκευή. Το API επιτρέπει CORS από `https://ckmyapps.github.io` και το δικό του origin. Η απευθείας διασύνδεση με το API αντί για redirect κρατά τις τοπικές ρυθμίσεις και τις αποθηκεύσεις στο ίδιο Pages origin. Μην χρησιμοποιήσεις το URL του BOWL ως API του ONE: δεν είναι συμβατό.

### Δοκιμές / όρια
`node test-engine.js` · `node worker/test-online.mjs` · `python3 worker/test-browser-online.py` (απαιτεί Playwright, Chromium στο `/usr/bin/chromium`). Τα tests του backend εκτελούν τον ίδιο Worker handler σε τοπική SQLite με D1-compatible adapter. Δεν είναι δοκιμή live D1. Η browser δοκιμή περιλαμβάνει γέφυρα HTTP λόγω περιορισμού απευθείας πλοήγησης στο localhost. Η εγκατάσταση PWA και το πραγματικό HTTPS/CORS deployment δεν έχουν δοκιμαστεί. Τα API GET δεν μπαίνουν σε service-worker cache. Για δημόσια διάθεση παρακολούθησε όρια D1/Workers και πρόσθεσε rate limiting/anti-abuse σύμφωνα με το σχέδιο φιλοξενίας. Δεν υπάρχει εγγύηση απεριόριστης δωρεάν χρήσης.

## English (US)

### Online functionality
Private 2–4-player rooms, 12-character invitation code, invitation links, per-seat reconnect token, host start, 1.5-second polling, server-side game rules, private hands, optimistic revision checks, 24-hour expiry after last mutation. Local saves, stats and language preferences are kept intact. Online Game → Resume last room restores the last room in the same browser. No accounts, public matchmaking, online bots, or permanent online stats. A player leaving the view keeps their seat until expiration.

### Run locally
Node 22.16+ with built-in SQLite: run `node worker/dev-server.mjs`, then visit `http://127.0.0.1:8787/` in two independent browser profiles. Create a room, share the invite link, join and start. Set `ONE_DB=./one-dev.sqlite` for persistent local rooms (macOS/Linux).

### Deploy
From the project root run `python3 prepare-public.py`. In `worker/`, run `npx wrangler@latest login`, then `npx wrangler@latest d1 create one-rooms`. Copy `wrangler.example.toml` to `wrangler.toml`, replace the database ID placeholder with the real ID, then `npx wrangler@latest d1 execute one-rooms --remote --file=schema.sql --config wrangler.toml`, followed by `npx wrangler@latest deploy --config wrangler.toml`. Verify the actual HTTPS URL from two devices. The static files and API can run on the same Worker origin. For GitHub Pages, set the actual Worker HTTPS origin in `online-config.js`, regenerate `public/`, publish its contents, and verify the Pages origin. The API explicitly allows `https://ckmyapps.github.io`. Do not reuse BOWL's incompatible endpoint. No live deployment, credentials, or GitHub updates were performed.

### Tests and limitations
Run `node test-engine.js` and `node worker/test-online.mjs`. The latter uses the actual Worker handler against a D1-compatible local SQLite adapter. A separate browser test uses a network bridge to the real local server because direct Chromium navigation is blocked in the test environment. Production HTTPS, Cloudflare D1, real cross-origin browser behavior, and PWA install remain unverified. Monitor free-tier limits and add abuse protection before broad public release.

References: https://github.com/CKMyApps/BOWL/blob/main/online.js · https://github.com/CKMyApps/BOWL/blob/main/worker/room.js · https://developers.cloudflare.com/workers/wrangler/configuration/ · https://developers.cloudflare.com/d1/get-started/
