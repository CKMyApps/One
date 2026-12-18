# ONE · Online Game

## Ελληνικά

1. Ο πρώτος παίκτης επιλέγει **Διαδικτυακό παιχνίδι**, ορίζει έναν γύρο ή 500 βαθμούς και πατά **Δημιουργία παρτίδας**.
2. Αντιγράφει τον κωδικό πρόσκλησης και τον στέλνει ιδιωτικά σε έναν φίλο.
3. Ο φίλος ανοίγει το ίδιο παιχνίδι, πατά **Συμμετοχή σε παρτίδα**, επικολλά τον κωδικό και επιλέγει **Δημιουργία απάντησης**. Στέλνει πίσω τον νέο κωδικό.
4. Ο πρώτος παίκτης επικολλά την απάντηση και πατά **Αποδοχή απάντησης**. Επιλέγει **Έναρξη παιχνιδιού** ή **Πρόσκληση άλλου παίκτη** για κάθε επιπλέον φίλο, μέχρι τέσσερις παίκτες συνολικά.

Κράτησε ανοιχτή τη σελίδα του δημιουργού. Αν αποσυνδεθεί επισκέπτης, η παρτίδα μπαίνει σε παύση μόλις ανιχνευτεί η απώλεια. Ο δημιουργός επιλέγει **Νέα πρόσκληση** για τη συγκεκριμένη θέση. Ο επισκέπτης επιλέγει **Συμμετοχή σε παρτίδα** και επαναλαμβάνει την ανταλλαγή κωδικών. Στείλε την πρόσκληση ιδιωτικά και επιβεβαίωσε ποιος απάντησε. Όποιος γίνει δεκτός θα δει το χέρι αυτής της θέσης. Όταν επιστρέψουν όλοι, η παρτίδα συνεχίζεται. Αν ο δημιουργός κλείσει ή ανανεώσει τη σελίδα, χρειάζεται νέα παρτίδα. Οι online παρτίδες δεν αποθηκεύονται.

## English

1. In **Online Game**, the host chooses a single round or 500 points and selects **Create game**.
2. Send the invitation code privately to one friend.
3. The friend selects **Join game**, pastes the invitation and selects **Create reply**. They send their reply code back.
4. The host pastes the reply and selects **Accept reply**. Choose **Start game** or use **Invite another player** with a fresh code for each additional guest, up to four players total.

Keep the host page open. When a guest disconnects, the game pauses once the loss is detected. Use **Invite back** for their seat. The guest selects **Join game** and exchanges fresh codes. Verify the reply privately with the original player before accepting. Whoever is accepted receives that seat's cards. Play resumes when everyone is back. Closing or reloading the host ends the session. Local saves and statistics are independent.

## Technical notes

GitHub Pages serves the static site. The host runs the rules engine and holds the deck and all hands in memory. Guests receive their own hand, card counts, scores and public actions. Play with friends you trust. Direct connections can expose network addresses to peers. Keep codes private.

The browser uses WebRTC data channels and the STUN endpoints listed in `online-config.js`. No room API or account is required. There is no TURN relay, so some networks cannot connect. Older worker files are unused by this build.

Run `python3 build.py` to regenerate `index.html`. Keep the copies of `index.html` and `sw.js` in `public/` in sync. Run `node test-online.mjs` (simulated transport), `node test-engine.js` and `python3 test-webrtc.py` with Python Playwright and Chromium. Set `CHROMIUM` to the browser executable if necessary. A custom STUN endpoint can be supplied for tests using `TEST_STUN`.


### 0.1.6

Use the same build on all devices. ICE gathering waits up to 15 seconds. An unanswered guest reply expires after three minutes. A disconnected ICE connection has a 20-second grace period. Failure or channel closure can trigger a pause sooner. No host migration or persistent online saves. The host can leave via Main Menu to end a paused game.

For installed Google Chrome use `ONE_BROWSER=chrome python3 test-webrtc.py`. For Playwright WebKit use `ONE_BROWSER=webkit python3 test-webrtc.py` where WebRTC data channels are available. Verify Safari separately on Apple devices. Test 2–4 players on Wi-Fi and then across Wi-Fi and mobile data. Check turn, hand, scores and reconnection after guest reload. Avoid sharing SDP codes in logs.
