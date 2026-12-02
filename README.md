# Realm Match — Cultivation Matchmaker

A static, browser-based cultivation opponent and battle simulator. It uses plain HTML, CSS, and JavaScript; there is no backend, database, login, or local save requirement.

## Run locally
1. Extract the ZIP.
2. Open `index.html` in a modern browser.

## Publish with GitHub Pages
1. Create a GitHub repository named `cultivation-realm-matchmaker`.
2. Upload `index.html`, `style.css`, `script.js`, and this README to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch **main** and folder **/(root)**, then save.
6. Wait for GitHub Pages to publish. Your site will be available at:
   `https://YOUR-USERNAME.github.io/cultivation-realm-matchmaker/`

## Current rules implemented
- Player enters cultivation level, base power, and chooses Demonic or Immortal.
- Opponent path is randomized each time a new opponent is generated.
- Opponent base power is randomized within ±5% for same-path matchups and ±10% for different-path matchups.
- Fire beats Wood; Wood beats Water; Water beats Fire.
- Elemental advantage applies a ±5% modifier in same-path matchups or ±10% in different-path matchups. The advantaged fighter receives the increase and the other fighter receives the decrease.
- Each match has 3 turns. The player wins a match by winning at least 2 turns.
- There are exactly 2 matches. Losing Match 1 ends the battle immediately. Winning Match 1 generates a completely new random opponent for Match 2. Your own level, power, and faction remain locked.
- There are no draws; exact effective-power ties are settled randomly.
- Cultivation level is informational only. No Natal bonuses or other enhancements are included.

## Notes
- All calculations happen in the visitor's browser.
- No match history is stored after the page is refreshed or closed.
- The site loads its decorative fonts from Google Fonts; the game itself works without that connection using fallback fonts.
- If the ±5% / ±10% opponent power range or combat modifier interpretation differs from the final game rules, update the constants and explanatory text in `script.js` and `index.html`.

- Random opponent names are selected from a pool of cultivation-themed names.

- After winning against both randomized opponents in a cycle, the player can continue the streak with a fresh opponent or refresh all player settings. Continuing preserves the player's entered level, power, faction, and cumulative opponent-defeat streak.
