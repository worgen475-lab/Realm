# Realm Match — Cultivation Matchmaker

A static browser-based cultivation match simulator. No backend, database, account, or local storage is required.

## Run locally
Open `index.html` in a modern browser.

## Publish with GitHub Pages
1. Create a public GitHub repository.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Wait for the deployment URL shown by GitHub Pages.

## Rules implemented
- Two matches per challenge; each match has three turns.
- Win at least two turns to win a match.
- Opponent element is randomized on every turn.
- Match 2 uses a newly generated opponent, not the Match 1 opponent.
- Lose either match and the challenge ends.
- After winning Match 2, choose Continue Streak or Refresh All.
- Continue Streak keeps player details and starts a new two-match challenge.
- Refresh All returns to setup.
- Player level is informational only; no persistent storage is used.

The matchmaking ranges and faction/element modifiers follow the prototype assumptions and can be adjusted if the game's official rules differ.
