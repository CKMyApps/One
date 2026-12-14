# ONE · Online Game

## Ελληνικά

1. Ο πρώτος παίκτης επιλέγει **Διαδικτυακό παιχνίδι**, ορίζει έναν γύρο ή 500 βαθμούς και πατά **Δημιουργία παρτίδας**.
2. Αντιγράφει τον κωδικό πρόσκλησης και τον στέλνει ιδιωτικά σε έναν φίλο.
3. Ο φίλος ανοίγει το ίδιο παιχνίδι, πατά **Συμμετοχή σε παρτίδα**, επικολλά τον κωδικό και επιλέγει **Δημιουργία απάντησης**. Στέλνει πίσω τον νέο κωδικό.
4. Ο πρώτος παίκτης επικολλά την απάντηση και πατά **Αποδοχή απάντησης**. Επιλέγει **Έναρξη παιχνιδιού** ή **Πρόσκληση άλλου παίκτη** για κάθε επιπλέον φίλο, μέχρι τέσσερις παίκτες συνολικά.

Κρατήστε τη σελίδα ανοιχτή. Η αποχώρηση ή η μόνιμη αποσύνδεση παίκτη διακόπτει την παρτίδα. Οι διαδικτυακές παρτίδες δεν αποθηκεύονται. Οι τοπικές αποθηκεύσεις και τα στατιστικά παραμένουν ανεξάρτητα. Αν δεν συνδεθείτε, δοκιμάστε νέα πρόσκληση ή διαφορετικό δίκτυο.

## English

1. In **Online Game**, the host chooses a single round or 500 points and selects **Create game**.
2. Send the invitation code privately to one friend.
3. The friend selects **Join game**, pastes the invitation and selects **Create reply**. They send their reply code back.
4. The host pastes the reply and selects **Accept reply**. Choose **Start game** or use **Invite another player** with a fresh code for each additional guest, up to four players total.

Keep all tabs open. Leaving, reloading or losing a connection permanently ends an active match. Online play is separate from local saves and statistics. Try a fresh invitation or a different network if connection fails.

## Technical notes

GitHub Pages serves the static site. The host runs the rules engine and holds the deck and all hands in memory. Guests receive their own hand, card counts, scores and public actions. Play with friends you trust. Direct connections can expose network addresses to peers. Keep codes private.

The browser uses WebRTC data channels and the STUN service listed in `online-config.js`. No room API or account is required. There is no TURN relay, so some networks cannot connect. Older worker files are unused by this build.

Run `python3 build.py` to regenerate `index.html`. Keep the copies of `index.html` and `sw.js` in `public/` in sync. Run `node test-engine.js` and `python3 test-webrtc.py` with Python Playwright and Chromium. Set `CHROMIUM` to the browser executable if necessary. A custom STUN endpoint can be supplied for tests using `TEST_STUN`.
