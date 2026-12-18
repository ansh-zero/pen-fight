# Pen Fight Championship

A fast, funny browser game. Flick your pen across a notebook page and knock your opponent's pen off the bench. First to 3 rounds wins.

Plays on phone, tablet and PC. No installs, no sign-up. Works offline once loaded, and can be installed like an app.

**Developed by Ansh**

---

## Features

- **Two modes:** play against the computer (Easy, Medium, Hard) or with a friend on the same device
- **Real pen physics:** weight, bounce, spin and knock-back are different for every pen
- **7 pens to unlock:** Blue Ballpoint, Jet Gel, Heavy Marker, Twirl Fountain, Neon Highlighter, Golden Premium and the Star Wand Pencil with its sparkle trail and BOOM shockwave
- **4 arenas:** Notebook Desk, Graph Paper, Wooden Bench and Chalkboard
- **Coins and shop:** win matches against the computer, claim your coins, and spend them on pens and arenas
- **Scoreboard:** a pop-up after every match with Claim, Replay and Back
- **Pause and How to play** screens
- **Original sound and music:** every effect and the background tune are generated live with the Web Audio API. No audio files and no third-party samples
- **Progress is saved** in the player's browser, with a save code to move progress to another device
- **Installable and offline** (PWA)
- **Responsive:** works in portrait and landscape

## How to play

1. Press on your pen, drag backwards and let go to flick it forward. A longer drag is a stronger flick.
2. Grab the pen near its end for extra spin.
3. Push the other pen off the edge of the bench to win the round.
4. First to 3 rounds wins the match.
5. Beat the computer to earn coins. Tap **Claim**, then visit the **Shop**.
6. Press `P` or `Esc` (or tap **Pause**) to pause.

## Run it on your computer

Browsers block some features (offline mode, install) when a page is opened by double-clicking the file, so run a tiny local server instead.

```bash
cd pen-fight
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

**On your phone (same WiFi):** find your computer's IP address (`ipconfig` on Windows, `ipconfig getifaddr en0` on Mac) and open `http://YOUR-IP:8000` in the phone's browser.

## Publish with GitHub Pages

1. Create a **public** repository and upload all the files in this folder to its root (`index.html` must be at the top level).
2. Go to **Settings, then Pages**.
3. Under **Source**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute or two your game is live at:
   `https://YOUR-USERNAME.github.io/REPO-NAME/`

Share that link, not the link to the repository.

When you update the game, also change the `CACHE` version at the top of `sw.js` (for example `penfight-v6` to `penfight-v7`) so players receive the new version.

## Project files

| File | What it does |
|---|---|
| `index.html` | Page structure: menu, shop, pause, help and scoreboard screens |
| `style.css` | All styling, including phone and landscape layouts |
| `script.js` | The whole game: physics, AI, sound, music, shop and saving |
| `manifest.json` | Lets the game be installed like an app |
| `sw.js` | Service worker for offline play |
| `icon.svg`, `icon-192.png`, `icon-512.png` | App icons |

## Customising

Everything lives at the top of `script.js`:

- **Pens:** the `PENS` array holds each pen's price, weight, bounce, power, spin and look
- **Arenas:** the `THEMES` array
- **Coin rewards:** `BASE_REWARD` (Easy 30, Medium 50, Hard 90, plus 10 per round won)
- **Computer difficulty:** the `AI` object
- **Rounds to win:** `WIN_SCORE`

## Saving and privacy

Coins, unlocked items and settings are stored in the player's own browser (`localStorage`). Nothing is sent to any server. Because of this, each player sees only their own coins, and clearing browser data or using private mode resets progress. Use **Shop, then Copy save code** to back up or move progress to another device.

## Credits

- Game design and development: **Ansh**
- Fonts: Caveat and Patrick Hand (Google Fonts)
- Sound effects and music: original, generated in code
