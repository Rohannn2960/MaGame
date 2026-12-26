/**
 * BootScene: Loads all pixel-art spritesheets, extracted portraits, full-body previews,
 * and tileset textures, then builds reusable 4-direction animations for every character.
 */
class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    const { width, height } = this.scale;

    // Cozy loading UI
    this.cameras.main.setBackgroundColor("#1f1536");
    this.add
      .text(width / 2, height / 2 - 36, "MAZE BUDDIES", {
        fontFamily: '"Courier New", monospace',
        fontSize: "28px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 12, 320, 22, 0x2f2152).setStrokeStyle(3, 0x8f74d8);
    const barFill = this.add.rectangle(barBg.x - 154, barBg.y, 0, 14, 0x39d353).setOrigin(0, 0.5);

    this.load.on("progress", (v) => {
      barFill.width = Math.round(308 * v);
    });

    // Tileset (32x32 tiles, 8x3 atlas)
    this.load.spritesheet("tileset", "assets/tiles/tileset.png", {
      frameWidth: 32,
      frameHeight: 32
    });

    // All 6 characters: spritesheet, full-body preview, portrait
    for (const ch of window.CHARACTERS) {
      this.load.spritesheet(`sprite-${ch.id}`, `assets/sprites/${ch.id}.png`, {
        frameWidth: 32,
        frameHeight: 40
      });
      this.load.image(`preview-${ch.id}`, `assets/previews/${ch.id}.png`);
      this.load.image(`portrait-${ch.id}`, `assets/portraits/${ch.id}.png`);
    }
  }

  create() {
    // Generate crisp procedural helper textures using exact integer pixel grids (zero blur!)
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Soft pixel contact shadow
    g.clear();
    g.fillStyle(0x140d24, 0.42);
    g.fillEllipse(16, 8, 26, 12);
    g.generateTexture("shadow", 32, 16);

    // Small pixel sparkle particle
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture("pixel", 4, 4);

    // Razor-sharp 20x20 pixel-art Golden Star (1x integer scale = crystal crisp!)
    this._bakePixelArt("star-item", [
      ".........oo.........",
      "........oWWo........",
      "........oWGo........",
      ".......oGWGGo.......",
      ".......oGGYGo.......",
      "......oGGGGYGo......",
      ".oooooGWGGGGGGooooo.",
      "oWWGGGGGGGGGGGGGGYYo",
      ".oWGGGGWWWWGGGGYYYo.",
      "..oGGGGWWWWGGGGYYo..",
      "...oGGGGGGGGGGYYo...",
      "....oGGGGGGGGYYo....",
      "....oGGGGGYYYYYo....",
      "...oGGGGGYYYYYYYo...",
      "...oGGGYoooYYGGGo...",
      "..oGGGoo...ooGGGo...",
      "..oGoo.......ooGo...",
      "..oo...........oo...",
      "....................",
      "....................",
    ], {
      o: "#4d2604",
      G: "#ffcb2e",
      Y: "#e88b12",
      W: "#fff8c4"
    }, 1);

    // Crisp pixel-art grumpy garden slime (2 bounce frames, 20x16)
    const slimePal = {
      o: "#240c24",
      p: "#e11d64",
      d: "#9f1244",
      h: "#ff7ab0",
      w: "#ffffff",
      e: "#1b0d1f"
    };
    this._bakePixelArt("slime-0", [
      "....................",
      "......oooooooo......",
      "....ooppppppppoo....",
      "...opphhppppppppoo..",
      "..opphhpppppppppppo.",
      "..opppppppppppppppo.",
      ".opppoepppppppeoppo.",
      ".opppweepppppeewppo.",
      ".oppppppppppppppppo.",
      ".oppppdppppppdppppo.",
      ".odddddppppppdddddo.",
      "..odddddddddddddd...",
      "...oooooooooooooo...",
      "....................",
      "....................",
      "...................."
    ], slimePal, 1);
    this._bakePixelArt("slime-1", [
      "....................",
      "....................",
      "....................",
      ".....oooooooooo.....",
      "...ooppppppppppoo...",
      "..opphhppppppppppo..",
      ".opphhppppppppppppo.",
      ".opppoepppppppeoppo.",
      ".opppweepppppeewppo.",
      "oppppppppppppppppppo",
      "opppppdppppppdpppppo",
      "odddddddppppdddddddo",
      ".oddddddddddddddddo.",
      "..oooooooooooooooo..",
      "....................",
      "...................."
    ], slimePal, 1);

    // Crisp pixel-art timed bramble vine floor trap (28x28)
    this._bakePixelArt("trap-safe", [
      "............................",
      "...oooooooooooooooooooooo...",
      "..oSSSSSSSSSSSSSSSSSSSSSSo..",
      ".oSSDDDDSSSSSSSSSSSSDDDDSSo.",
      ".oSDssssDDDDDDDDDDDDssssDSo.",
      ".oSssssssDDDDDDDDDDssssssSo.",
      ".oSssgssssssssssssssssgssSo.",
      ".oSssggssssssssssssssggssSo.",
      ".oSsssssssssggggsssssssssSo.",
      ".oSssssssssgssssgssssssssSo.",
      ".oSsssssssssssssgssssssssSo.",
      ".oSssssgsssssssssssssssssSo.",
      ".oSssssggssssssggssssssssSo.",
      ".oSssssssgssssgssssssssssSo.",
      ".oSssssssssssssssssssssssSo.",
      ".oSssgssssssggssssssgssssSo.",
      ".oSssssssssgsssssssssssssSo.",
      ".oSssssssssssssssssssssssSo.",
      ".oSsssssssssggsssssssssssSo.",
      ".oSDssssssssssssssssssssDSo.",
      ".oSSDDDDSSSSSSSSSSSSDDDDSSo.",
      "..oSSSSSSSSSSSSSSSSSSSSSSo..",
      "...oooooooooooooooooooooo...",
      "............................",
    ], {
      o: "#2a1b18",
      S: "#5b4036",
      D: "#422c24",
      s: "#4d362d",
      g: "#3a7d44"
    }, 1);

    this._bakePixelArt("trap-warn", [
      "............................",
      "...WWWWWWWWWWWWWWWWWWWWWW...",
      "..WooooooooooooooooooooooW..",
      ".WoSSDDDDSSSSSSSSSSSSDDDDW..",
      ".WoSDssssDDDDDDDDDDDDssssW..",
      ".WoSssssssDDDDDDDDDDsssssW..",
      ".WoSss!ssssssssssssss!sssW..",
      ".WoSss!!ssssssssssss!!sssW..",
      ".WoSsssssssss!!ssssssssssW..",
      ".WoSssssssss!ss!sssssssssW..",
      ".WoSsssssssssssssssssssssW..",
      ".WoSssss!ssssssssss!sssssW..",
      ".WoSssss!!ssssssss!!sssssW..",
      ".WoSsssssssssssssssssssssW..",
      ".WoSsssssssss!!ssssssssssW..",
      ".WoSss!ssssss!!ssssss!sssW..",
      ".WoSsssssssssssssssssssssW..",
      ".WoSsssssssssssssssssssssW..",
      ".WoSsssssssss!!ssssssssssW..",
      ".WoSDssssssssssssssssssssW..",
      ".WoSSDDDDSSSSSSSSSSSSDDDDW..",
      "..WooooooooooooooooooooooW..",
      "...WWWWWWWWWWWWWWWWWWWWWW...",
      "............................",
    ], {
      o: "#2a1b18",
      W: "#ff7b1c",
      S: "#7a3b22",
      D: "#572617",
      s: "#66301d",
      "!": "#ffd44d"
    }, 1);

    this._bakePixelArt("trap-active", [
      "...o................o.......",
      "..oTo..............oTo......",
      "..oRTo...o....o...oRTo......",
      ".oRRTo..oTo..oTo..oRRTo.....",
      ".oRRTo.oRTo..oRTo.oRRTo.....",
      "..oRTo.oRRTo.oRTo..oRTo.....",
      "..oGGGooGGo..oGGooGGGTo.....",
      ".oGGSSGGSSGGGGSSGGSSGGo.....",
      ".oSDsssssDDooDDsssssDSo.....",
      ".oSssTssgssssssgsssssSo.....",
      ".oSsoRTo..oTo...oTo.sSo.....",
      ".oSsoRTo.oRTo..oRTo.sSo.....",
      ".oSsoRTo.oRRTo.oRTo.sSo.....",
      ".oSssGGooGGoo..oGGooSSo.....",
      ".oSssssssgssssgssssssSo.....",
      ".oSssTsssTssssTsssTssSo.....",
      ".oSsoRTo.oTo..oTo.oRTo......",
      ".oSsoRRTo.oTo.oTo.oRTo......",
      ".oSSDDDDSSGGGGSSDDDDSSo.....",
      "..oSSSSSSSSSSSSSSSSSSo......",
      "...oooooooooooooooooo.......",
      "............................",
    ], {
      o: "#1f0e12",
      T: "#fff2f2",
      R: "#ef4444",
      G: "#2f8545",
      S: "#5b4036",
      D: "#422c24",
      s: "#4d362d",
      g: "#46a856"
    }, 1);

    // Sticky pixel-art mud puddle (28x22)
    this._bakePixelArt("mud-tile", [
      "............................",
      ".........oooooo.............",
      "......ooobbbbbbooo..........",
      "....oobbbblllbbbbboo........",
      "...obbbblbbbbblllbbbo.......",
      "..obbbbbbbbbbbllbbbbboo.....",
      ".obbbddbbbbbbbbbbbbbbbbo....",
      ".obbbddbbbbbbbbddbbbbbbo....",
      "obbbbbbbbbbllbbddbbbbbbbo...",
      "obbbbbbbbblllbbbbbbbbbbbo...",
      "obbbllbbbbbbbbbbbbllbbbbo...",
      "obbbllbbbbbbbbbbbbllbbbbo...",
      ".obbbbbbbbbbbddbbbbbbbbo....",
      ".obbbddbbbbbbddbbbbbbbbo....",
      "..oobbbbbbbbbbbbbbbbboo.....",
      "...oobbbbbbbbbbbbbboo.......",
      ".....oooobbbbbboooo.........",
      ".........oooooo.............",
    ], {
      o: "#331e14",
      b: "#6b422a",
      d: "#4d2e1c",
      l: "#915f40"
    }, 1);

    // Crisp pixel-art HUD Hearts (14x12)
    this._bakePixelArt("heart-full", [
      "..ooo...ooo...",
      ".oRRRo.oRRRo..",
      "oRWWRRoRRRRRo.",
      "oRWWRRRRRRRRo.",
      "oRRRRRRRRRRRo.",
      ".oRRRRRRRRRo..",
      "..oRRRRRRRo...",
      "...oRRRRRo....",
      "....oRRRo.....",
      ".....oRo......",
      "......o.......",
      ".............."
    ], { o: "#2a0912", R: "#f43f5e", W: "#ffc2d1" }, 1);
    this._bakePixelArt("heart-empty", [
      "..ooo...ooo...",
      ".oDDDo.oDDDo..",
      "oDDDDDoDDDDDo.",
      "oDDDDDDDDDDDo.",
      "oDDDDDDDDDDDo.",
      ".oDDDDDDDDDo..",
      "..oDDDDDDDo...",
      "...oDDDDDo....",
      "....oDDDo.....",
      ".....oDo......",
      "......o.......",
      ".............."
    ], { o: "#1a112b", D: "#3b2c59" }, 1);

    // Slime idle-bounce animation
    this.anims.create({
      key: "slime-bounce",
      frames: [{ key: "slime-0" }, { key: "slime-1" }],
      frameRate: 5,
      repeat: -1
    });

    // Register 4-direction animations for all 6 characters
    // Row 0: down (0..3), Row 1: left (4..7), Row 2: right (8..11), Row 3: up (12..15)
    const dirs = [
      { key: "down", start: 0 },
      { key: "left", start: 4 },
      { key: "right", start: 8 },
      { key: "up", start: 12 }
    ];

    for (const ch of window.CHARACTERS) {
      const texKey = `sprite-${ch.id}`;
      for (const d of dirs) {
        this.anims.create({
          key: `${ch.id}-walk-${d.key}`,
          frames: this.anims.generateFrameNumbers(texKey, { start: d.start, end: d.start + 3 }),
          frameRate: 8.5,
          repeat: -1
        });
        this.anims.create({
          key: `${ch.id}-idle-${d.key}`,
          frames: [{ key: texKey, frame: d.start }],
          frameRate: 1
        });
      }
    }

    this.scene.start("SelectScene");
  }

  _bakePixelArt(key, rows, palette, pxSize = 1) {
    const h = rows.length;
    const w = rows[0].length;
    const tex = this.textures.createCanvas(key, w * pxSize, h * pxSize);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== "." && palette[ch]) {
          ctx.fillStyle = palette[ch];
          ctx.fillRect(x * pxSize, y * pxSize, pxSize, pxSize);
        }
      }
    }
    tex.refresh();
  }
}
