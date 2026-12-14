# Online update
**Read [README-ONLINE.md](README-ONLINE.md) first for the 0.1.3 BOWL-style online setup.** The previous offline documentation below is retained; the new README supersedes any old online instructions.

# ONE — Build 0.1.3
CK My Apps · Free web game

## English (US)

### Play
Extract the ZIP. Open `index.html` in a desktop browser, or serve the folder over HTTP:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. The HTML contains the game engine, UI, CSS and embedded branding/QR images; no CDN, external fonts, account or internet connection is required for the game itself. Some browsers restrict local-file storage; use a web server for reliable saving. PWA installation and offline caching require HTTPS or localhost and a successful initial load.

### GitHub Pages
1. Create a repository named `ONE` under your account.
2. Upload the extracted files (with `index.html` at the publishing root).
3. In repository Settings → Pages, select Deploy from a branch, then `main` / `(root)`.
4. Once published, open the Pages URL. No backend is required for offline/local gameplay. Online Game is implemented; see README-ONLINE.md for server activation and testing.

### Features
- 108-card classic deck; 2–4 players.
- Single Player with Easy, Normal and Hard AI; Local Multiplayer (pass-and-play with hidden hands).
- Single round or 500-point match; draw, skip, reverse, +2, wild, +4 with challenges; ONE call and catch penalty; discard recycling; scoring.
- English (US) and Greek, System/Light/Dark, sound effects, credits.
- One autosave and manual save per browser/origin; match statistics. Starting a new game replaces the previous save.
- Responsive original vector/CSS cards, solid color with white numbers; PWA manifest, icons and service worker.
- No ads, paid features or account. Donations are optional and unlock nothing. Online Game is a clearly labeled information screen, not working online multiplayer; a backend must still be connected. Donate and Credits are in Settings, and How to is separate. Optional PayPal donations use the latest previously supplied link and original QR posters from the CK My Apps library, both decoded and checked against the same URL.

### Rules and art
The implementation follows the classic 108-card rule set, not the newer 112-card variants. References: https://www.unorules.com/ and https://en.wikipedia.org/wiki/Uno_(card_game). Card graphics, symbols and game code are unchanged from 0.1.0. The approved ONE logo is used on the main menu. No official Mattel artwork is included; the approved ONE logo is inspired by retro card-game branding and has not undergone trademark review. ONE is independent and not affiliated with Mattel. Name clearance has not been performed.

### Development and verification
`engine.js` is the standalone rules engine; `app.js` contains the UI and translations; `styles.css` contains the visual design. `index.template.html` plus `python3 build.py` regenerates the self-contained `index.html` after changes. Increment the cache name in `sw.js` when releasing new builds.

Run `node test-engine.js`. The browser tests require Python, Playwright and Chromium; `python3 test-browser.py` runs the full navigation and PWA test suite in an environment permitting local URLs. `python3 test-ui-sandbox.py` is an alternative that renders the actual HTML in Chromium and substitutes an in-memory storage adapter; it does not verify actual localStorage or the service worker. Results are in `test-results.txt` and `browser-results.txt`. The full navigation test was blocked by the test environment's Chromium administrator policy, not by an application exception. Real-device Safari and HTTPS deployment/PWA installation remain to be verified.

## Ελληνικά

### Πώς παίζεις
Αποσυμπίεσε το ZIP και άνοιξε το `index.html` σε πρόγραμμα περιήγησης υπολογιστή. Εναλλακτικά, εκτέλεσε `python3 -m http.server 8000` μέσα στον φάκελο και άνοιξε `http://localhost:8000/`. Αν ο browser περιορίζει την αποθήκευση τοπικών HTML αρχείων, χρησιμοποίησε τον τοπικό διακομιστή. Για εγκατάσταση PWA και παιχνίδι μετά την πρώτη φόρτωση χωρίς δίκτυο απαιτούνται HTTPS ή localhost.

### Δημοσίευση στο GitHub Pages
Δημιούργησε repository `ONE`, ανέβασε τα αποσυμπιεσμένα αρχεία στη ρίζα του, και επίλεξε Settings → Pages → Deploy from a branch → `main` / `(root)`. Για τοπικό παιχνίδι δεν απαιτείται backend.

### Περιεχόμενο
Κλασική τράπουλα 108 καρτών, 2–4 παίκτες, παιχνίδι κατά του υπολογιστή με τρεις δυσκολίες και τοπικό παιχνίδι στην ίδια συσκευή με κρυφές κάρτες κατά την εναλλαγή παικτών. Γρήγορος γύρος ή παιχνίδι 500 βαθμών, ειδικές κάρτες, αμφισβήτηση +4, δήλωση ONE!, ποινή δύο καρτών, ανακάτεμα στοίβας και βαθμολογία. Ελληνικά και αμερικανικά αγγλικά, φωτεινή/σκοτεινή εμφάνιση, ηχητικά εφέ, συντελεστές. Μία τοπική αποθήκευση ανά browser/ιστότοπο και στατιστικά. Η νέα παρτίδα αντικαθιστά την προηγούμενη αποθήκευση.

Η επιλογή Online Game εμφανίζει ενημέρωση: δεν έχει ακόμη συνδεθεί διακομιστής multiplayer. Οι προαιρετικές δωρεές PayPal και οι συντελεστές βρίσκονται στις Ρυθμίσεις, ενώ οι οδηγίες είναι ξεχωριστή επιλογή. Οι δύο αρχικοί κωδικοί QR από τη βιβλιοθήκη ελέγχθηκαν ότι οδηγούν στο ίδιο PayPal URL που είχε δοθεί από τον δημιουργό. Δεν έγινε δημοσίευση στο GitHub. Το παιχνίδι χρησιμοποιεί πρωτότυπο κώδικα και κάρτες σχεδιασμένες με CSS και SVG, χωρίς επίσημα γραφικά της Mattel. Δεν έχει ολοκληρωθεί νομικός έλεγχος του ονόματος.

### Δοκιμές
19 έλεγχοι μηχανισμών, μεταξύ των οποίων 270 πλήρη προσομοιωμένα παιχνίδια AI. Επιπλέον έλεγχοι UI στο Chromium με προσομοιωμένη αποθήκευση, σε διαστάσεις desktop, κινητού portrait/landscape και tablet. Ο πραγματικός έλεγχος τοπικής HTTP/file πλοήγησης μπλοκαρίστηκε από πολιτική του περιβάλλοντος. Εκκρεμούν δοκιμές πραγματικής αποθήκευσης, service worker/PWA και Safari σε πραγματικές συσκευές. Δες τα `test-results.txt` και `browser-results.txt`.

## Build 0.1.2 — changes
- Main menu: NEW GAME, LOAD GAME, ONLINE GAME, STATISTICS, HOW TO, SETTINGS.
- Approved ONE logo and original CK My Apps emblem.
- Donate: https://www.paypal.com/donate/?hosted_button_id=UR3QDVNHJ22GA ; source support page: https://ckmyapps.substack.com/p/support-ck-my-apps . The source page exposed its donation instructions but not the direct link or image; original QR posters were recovered from the developer library and decoded to confirm the URL.
- Existing engine, save keys, translations and game rules preserved.
- No repository or server changes.

Additional test: `python3 test-menu.py` (requires Playwright, Chromium and OpenCV) verifies the exact menu order, both QR payloads, localized settings, logo visibility, separate rules, online status and responsive rendering. See `menu-results.txt`. It does not execute donations or test remote PayPal availability.
