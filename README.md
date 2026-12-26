# Maze Buddies — Pixel-Art Maze Adventure

A single-player 2D top-down pixel-art maze adventure built with **Phaser 3**, **HTML**, **CSS**, and **JavaScript**.

Pick any of the six friends (**Rohan**, **Sriki**, **Teja**, **Pavan**, **Bhaggi**, or **Deeks**) on the character selection screen — your chosen hero becomes playable while the other five hang out inside the colourful hedge maze waiting to chat!

## Features

- **Character Selection Screen** inspired by the reference sheet, with full-body pixel previews, portraits, signature colors, quotes, and keyboard/mouse selection.
- **6 Distinct Animated Sprites** (`32×40`, 4 directions × 4 frames each) matching each friend's hair, glasses/shades, outfits, beard/mustache, and accessories (like Bhaggi's backpack, Teja's white-framed shades & sleeve stripes, Rohan's blue plaid flannel, Sriki's `1986` retro car tee, Pavan's cream polo & laughing smile, and Deeks's dark hoodie & shades).
- **Smooth Top-Down Exploration** with normalized diagonal movement, tight foot-hitbox corner gliding, Y-depth sorting, glowing lanterns, a central pond with wooden bridge, ambient fireflies, and a live **mini-map**.
- **Interactive Friend NPCs** — press **E** near any friend to open a pixel-styled RPG dialogue box with their portrait, signature color badge, voice-pitch blip SFX, and multiple lines of banter & hints.
- **Collectible Golden Stars** tucked around the maze for extra bragging rights (6 total).
- **Guaranteed Reachable Golden Exit** with animated portal particles and a celebratory victory screen featuring all 6 friends cheering with confetti and rank stats.
- **Retro 8-Bit Web Audio SFX** (zero external audio files needed) + mute toggle (`M`).
- **Offline-Ready** — Phaser 3 is bundled locally in `vendor/phaser.min.js`.

## How to Run

Because Phaser loads image assets (`assets/sprites`, `assets/portraits`, `assets/previews`, `assets/tiles`), run the game through a simple local web server (opening `index.html` directly via `file://` may be blocked by browser CORS rules).

### Option 1: Python (recommended)
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 2: Node (`npx serve`)
```bash
npx serve .
```
Open the URL printed in your terminal.

### Option 3: VS Code Live Server
Open the project folder in VS Code, right-click `index.html`, and click **Open with Live Server**.

## Controls

| Action | Keys |
| --- | --- |
| Select character | `←` / `→` or `A` / `D` (or click) |
| Start game | `Enter` / `Space` / click **PLAY** |
| Move | `WASD` or `Arrow Keys` (or touch D-pad on mobile) |
| Talk to friend / Advance dialogue | `E` (`Space` / `Enter` / click to advance) |
| Switch hero / Back to select | `Esc` or click **Heroes** |
| Mute / Unmute SFX | `M` or click **SFX** |

## Project Structure

```text
MaGame/
├── index.html                 # Entry page & dialogue/touch overlays
├── css/style.css              # Pixel-art styling & responsive frame
├── vendor/phaser.min.js       # Bundled Phaser 3.80.1
├── assets/
│   ├── portraits/             # Extracted reference portraits
│   ├── previews/              # Extracted full-body selection previews
│   ├── sprites/               # 4-dir × 4-frame animated spritesheets
│   └── tiles/                 # Colourful 32×32 top-down maze tileset
├── js/
│   ├── data/
│   │   ├── characters.js      # Character names, colors, quotes & tags
│   │   ├── dialogues.js       # Personalised dialogues, shared inside jokes & picker
│   │   └── mazeData.js        # Maze layout, spawn, NPCs, stars, exit & props
│   ├── systems/
│   │   ├── sound.js           # Web Audio 8-bit SFX manager
│   │   └── dialogue.js        # Portrait RPG dialogue box controller
│   ├── scenes/
│   │   ├── BootScene.js       # Preloads assets & registers animations
│   │   ├── SelectScene.js     # Character selection screen
│   │   ├── GameScene.js       # Maze world, movement, NPCs & exit
│   │   ├── HudScene.js        # Non-zoomed HUD, timer & mini-map
│   │   └── VictoryScene.js    # Celebration & replay screen
│   └── main.js                # Phaser configuration & bootstrap
└── tools/
    └── build_assets.py        # Script to regenerate sprites, tiles & portraits
```

## How to Expand

- **Add more dialogue:** edit `dialogues` arrays in `js/data/characters.js`.
- **Redesign or add levels:** edit the ASCII `layout` grid and `props` list in `js/data/mazeData.js`.
- **Customize sprites or tiles:** edit `tools/build_assets.py` and re-run `python tools/build_assets.py`.
