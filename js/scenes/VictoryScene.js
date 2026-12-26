/**
 * VictoryScene: Celebratory end screen when the player reaches the Golden Exit!
 * All 6 friends cheer together with confetti, summary stats, and instant replay buttons.
 */
class VictoryScene extends Phaser.Scene {
  constructor() {
    super("VictoryScene");
  }

  init(data) {
    this.playerId = data?.playerId || "rohan";
    this.selectedIndex = typeof data?.selectedIndex === "number" ? data.selectedIndex : 0;
    this.timeSec = data?.timeSec ?? 0;
    this.friendsMet = data?.friendsMet ?? 0;
    this.totalFriends = data?.totalFriends ?? 5;
    this.starsCollected = data?.starsCollected ?? 0;
    this.totalStars = data?.totalStars ?? 6;
  }

  create() {
    const { width, height } = this.scale;
    const hero = window.CHARACTER_MAP[this.playerId] || window.CHARACTERS[0];

    const tc = document.getElementById("touch-controls");
    if (tc) tc.classList.add("hidden");
    const rot = document.getElementById("rotate-overlay");
    if (rot) rot.classList.add("hidden");

    // Purple checkerboard backdrop
    const g = this.add.graphics();
    g.fillStyle(0x23173e, 1);
    g.fillRect(0, 0, width, height);
    g.fillStyle(0x312156, 1);
    for (let y = 0; y < height; y += 48) {
      for (let x = 0; x < width; x += 48) {
        if ((x / 48 + y / 48) % 2 === 0) g.fillRect(x, y, 48, 48);
      }
    }

    // Falling celebratory pixel confetti in all 6 friends' signature colors!
    this.add.particles(width / 2, -10, "pixel", {
      x: { min: -width / 2, max: width / 2 },
      speedY: { min: 70, max: 170 },
      speedX: { min: -35, max: 35 },
      rotate: { min: 0, max: 360 },
      tint: [0x2b8bff, 0x39d353, 0xa855f7, 0xf97316, 0xec4899, 0x14b8a6, 0xffd44d],
      scale: { min: 0.9, max: 1.8 },
      lifespan: 4500,
      frequency: 55
    }).setDepth(1);

    // Header Title
    this.add
      .text(width / 2, 62, "★  YOU ESCAPED THE MAZE!  ★", {
        fontFamily: '"Courier New", monospace',
        fontSize: "34px",
        fontStyle: "bold",
        color: "#ffd44d",
        stroke: "#140c24",
        strokeThickness: 6
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.add
      .text(width / 2, 102, `${hero.name} led the friend group to victory!`, {
        fontFamily: '"Courier New", monospace',
        fontSize: "17px",
        fontStyle: "bold",
        color: "#e9dfff"
      })
      .setOrigin(0.5)
      .setDepth(5);

    // All 6 friends celebrating together in a line!
    const chars = window.CHARACTERS;
    const spacing = 128;
    const startX = width / 2 - ((chars.length - 1) * spacing) / 2;
    chars.forEach((ch, idx) => {
      const cx = startX + idx * spacing;
      const isHero = ch.id === this.playerId;
      const cy = isHero ? 236 : 248;

      this.add.ellipse(cx, cy + 72, 76, 18, ch.colorNum, isHero ? 0.55 : 0.28).setDepth(3);
      const sp = this.add
        .image(cx, cy, `preview-${ch.id}`)
        .setDisplaySize(isHero ? 104 : 88, isHero ? 172 : 146)
        .setDepth(isHero ? 5 : 4);

      this.tweens.add({
        targets: sp,
        y: cy - (isHero ? 14 : 9),
        duration: 420 + idx * 55,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });

      this.add
        .text(cx, cy + 86, isHero ? `★ ${ch.name}` : ch.name, {
          fontFamily: '"Courier New", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: ch.color,
          stroke: "#140c24",
          strokeThickness: 3
        })
        .setOrigin(0.5)
        .setDepth(5);
    });

    // Stats card
    const mins = String(Math.floor(this.timeSec / 60)).padStart(2, "0");
    const secs = String(this.timeSec % 60).padStart(2, "0");
    const perfect = this.friendsMet === this.totalFriends && this.starsCollected === this.totalStars;
    const rank = perfect
      ? "LEGENDARY SQUAD LEADER"
      : this.friendsMet === this.totalFriends
      ? "ULTIMATE BESTIE"
      : this.starsCollected >= Math.ceil(this.totalStars / 2)
      ? "STAR EXPLORER"
      : "MAZE ESCAPEE";

    this.add
      .rectangle(width / 2, 412, 660, 108, 0x22163d, 0.94)
      .setStrokeStyle(4, hero.colorNum)
      .setDepth(4);

    this.add
      .text(width / 2, 382, `TIME: ${mins}:${secs}    •    FRIENDS MET: ${this.friendsMet}/${this.totalFriends}    •    STARS: ${this.starsCollected}/${this.totalStars}`, {
        fontFamily: '"Courier New", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff"
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.add
      .text(width / 2, 424, `RANK: ${rank}`, {
        fontFamily: '"Courier New", monospace',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffd44d",
        stroke: "#140c24",
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Action Buttons
    this._makeButton(width / 2 - 135, 520, 224, 56, 0x28b846, 0x39d353, "PLAY AGAIN", () => {
      window.SoundFX.uiSelect();
      this.scene.start("GameScene", {
        playerId: this.playerId,
        selectedIndex: this.selectedIndex
      });
    });

    this._makeButton(width / 2 + 135, 520, 224, 56, 0x7c3aed, 0x9333ea, "CHANGE HERO", () => {
      window.SoundFX.uiMove();
      this.scene.start("SelectScene", { lastIndex: this.selectedIndex });
    });

    this.input.keyboard.on("keydown-ENTER", () => {
      window.SoundFX.uiSelect();
      this.scene.start("GameScene", {
        playerId: this.playerId,
        selectedIndex: this.selectedIndex
      });
    });
    this.input.keyboard.on("keydown-SPACE", () => {
      window.SoundFX.uiMove();
      this.scene.start("SelectScene", { lastIndex: this.selectedIndex });
    });
  }

  _makeButton(x, y, w, h, fill, hoverFill, label, onClick) {
    const bg = this.add.rectangle(x, y, w, h, fill).setStrokeStyle(4, 0xffffff).setInteractive({ useHandCursor: true }).setDepth(5);
    const txt = this.add
      .text(x, y, label, {
        fontFamily: '"Courier New", monospace',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#140c24",
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(6);

    bg.on("pointerover", () => {
      bg.setFillStyle(hoverFill);
      bg.setScale(1.04);
      txt.setScale(1.04);
    });
    bg.on("pointerout", () => {
      bg.setFillStyle(fill);
      bg.setScale(1);
      txt.setScale(1);
    });
    bg.on("pointerdown", onClick);
  }
}
