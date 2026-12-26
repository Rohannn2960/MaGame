/**
 * HudScene: Dedicated non-zoomed UI overlay running on top of GameScene.
 * Shows player portrait, objective, friends talked to, golden stars, timer,
 * live mini-map with exit beacon, mute button, and Change Hero button.
 */
class HudScene extends Phaser.Scene {
  constructor() {
    super("HudScene");
  }

  init(data) {
    this.playerChar = data.playerChar;
    this.mazeRows = data.mazeRows;
    this.totalStars = data.totalStars;
    this.totalFriends = data.totalFriends;
    this.onSwitchChar = data.onSwitchChar;
    this.onTogglePad = data.onTogglePad;
  }

  create() {
    const { width, height } = this.scale;

    // --- Top-Left Player & Stats Card ---
    this.add.rectangle(160, 42, 296, 64, 0x1b1230, 0.88).setStrokeStyle(3, this.playerChar.colorNum);
    this.add.rectangle(46, 42, 54, 46, 0x2f2152).setStrokeStyle(2, this.playerChar.colorNum);
    this.add.image(46, 42, `portrait-${this.playerChar.id}`).setDisplaySize(50, 42);

    this.add
      .text(82, 24, this.playerChar.name.toUpperCase(), {
        fontFamily: '"Courier New", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: this.playerChar.color
      })
      .setOrigin(0, 0.5);

    this.timerTxt = this.add
      .text(294, 24, "00:00", {
        fontFamily: '"Courier New", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(1, 0.5);

    this.friendsTxt = this.add
      .text(82, 46, `FRIENDS: 0/${this.totalFriends}`, {
        fontFamily: '"Courier New", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e9dfff"
      })
      .setOrigin(0, 0.5);

    this.starsTxt = this.add
      .text(294, 46, `★ 0/${this.totalStars}`, {
        fontFamily: '"Courier New", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(1, 0.5);

    this.add
      .text(82, 62, "GOAL: Exit!", {
        fontFamily: '"Courier New", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#67e8f9"
      })
      .setOrigin(0, 0.5);

    // Crisp pixel-art Hearts row (bottom-right of player card)
    this.heartIcons = [];
    for (let i = 0; i < 3; i++) {
      const h = this.add.image(258 + i * 18, 62, "heart-full").setOrigin(0.5);
      this.heartIcons.push(h);
    }

    // --- Top-Center Quick Controls Pill ---
    this.add.rectangle(width / 2 - 14, 24, 260, 26, 0x1b1230, 0.8).setStrokeStyle(2, 0x6f5aa8);
    this.add
      .text(width / 2 - 14, 24, "WASD / Arrows Move  •  E Talk", {
        fontFamily: '"Courier New", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#dfd4ff"
      })
      .setOrigin(0.5);

    // --- Top-Right Mini-Map ---
    const mapScale = 5;
    this.mmW = this.mazeRows[0].length * mapScale;
    this.mmH = this.mazeRows.length * mapScale;
    this.mmX = width - this.mmW - 16;
    this.mmY = 14;
    this.mmScale = mapScale;

    this.add
      .rectangle(this.mmX + this.mmW / 2, this.mmY + this.mmH / 2, this.mmW + 8, this.mmH + 8, 0x140d24, 0.9)
      .setStrokeStyle(3, 0x8f74d8);

    // Static maze minimap layer (baked once!)
    const mg = this.add.graphics();
    for (let y = 0; y < this.mazeRows.length; y++) {
      const row = this.mazeRows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "#" || ch === "B") {
          mg.fillStyle(ch === "B" ? 0x5c478f : 0x3b8c60, 1);
        } else if (ch === "W") {
          mg.fillStyle(0x38bdf8, 1);
        } else if (ch === "=") {
          mg.fillStyle(0xd99b52, 1);
        } else if (ch === "P" || ch === "S") {
          mg.fillStyle(0x6e4fc2, 1);
        } else if (ch === "E") {
          mg.fillStyle(0xffd44d, 1);
        } else {
          mg.fillStyle(0xe5cfa1, 0.72);
        }
        mg.fillRect(this.mmX + x * mapScale, this.mmY + y * mapScale, mapScale, mapScale);
      }
    }

    this.mmDynamic = this.add.graphics();

    // Mini-map utility buttons right underneath
    const btnY = this.mmY + this.mmH + 22;
    this.heroBtn = this.add
      .rectangle(this.mmX + 44, btnY, 84, 24, 0x2c1e4c, 0.92)
      .setStrokeStyle(2, 0x8f74d8)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(this.mmX + 44, btnY, "Heroes", {
        fontFamily: '"Courier New", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffffff"
      })
      .setOrigin(0.5);
    this.heroBtn.on("pointerdown", () => {
      if (this.onSwitchChar) this.onSwitchChar();
    });

    this.muteBtn = this.add
      .rectangle(this.mmX + this.mmW - 22, btnY, 46, 24, 0x2c1e4c, 0.92)
      .setStrokeStyle(2, 0x8f74d8)
      .setInteractive({ useHandCursor: true });
    this.muteTxt = this.add
      .text(this.mmX + this.mmW - 22, btnY, window.SoundFX.isMuted() ? "OFF" : "SFX", {
        fontFamily: '"Courier New", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5);
    this.muteBtn.on("pointerdown", () => {
      const m = window.SoundFX.toggleMute();
      this.muteTxt.setText(m ? "OFF" : "SFX");
      this.muteTxt.setColor(m ? "#f87171" : "#ffd44d");
    });

    // Optional compact D-pad toggle right below Heroes/SFX (for touch laptops or preference!)
    const padY = btnY + 28;
    this.padBtn = this.add
      .rectangle(this.mmX + this.mmW - 30, padY, 60, 20, 0x2c1e4c, 0.86)
      .setStrokeStyle(2, 0x6f5aa8)
      .setInteractive({ useHandCursor: true });
    this.padTxt = this.add
      .text(this.mmX + this.mmW - 30, padY, "D-PAD", {
        fontFamily: '"Courier New", monospace',
        fontSize: "10px",
        fontStyle: "bold",
        color: "#c8bde6"
      })
      .setOrigin(0.5);
    this.padBtn.on("pointerdown", () => {
      if (this.onTogglePad) this.onTogglePad();
    });

    // --- Toast Notification Banner ---
    this.toastBg = this.add
      .rectangle(width / 2, height - 34, 460, 32, 0x1b1230, 0.92)
      .setStrokeStyle(2, 0xffd44d)
      .setAlpha(0);
    this.toastTxt = this.add
      .text(width / 2, height - 34, "", {
        fontFamily: '"Courier New", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5)
      .setAlpha(0);

    // Subscribe to GameScene updates
    this._lastMmDraw = 0;
    const gameScene = this.scene.get("GameScene");
    gameScene.events.on("hud-update", this._onHudUpdate, this);
    gameScene.events.on("hud-toast", this._showToast, this);
    this.events.once("shutdown", () => {
      gameScene.events.off("hud-update", this._onHudUpdate, this);
      gameScene.events.off("hud-toast", this._showToast, this);
    });
  }

  _onHudUpdate(state) {
    const mins = String(Math.floor(state.timeSec / 60)).padStart(2, "0");
    const secs = String(Math.floor(state.timeSec % 60)).padStart(2, "0");
    this.timerTxt.setText(`${mins}:${secs}`);
    this.friendsTxt.setText(`FRIENDS: ${state.friendsMet}/${state.totalFriends}`);
    this.starsTxt.setText(`★ ${state.starsCollected}/${state.totalStars}`);
    this.muteTxt.setText(state.muted ? "OFF" : "SFX");
    this.muteTxt.setColor(state.muted ? "#f87171" : "#ffd44d");

    // Update pixel-art Hearts
    if (this.heartIcons && typeof state.hearts === "number") {
      this.heartIcons.forEach((icon, i) => {
        icon.setTexture(i < state.hearts ? "heart-full" : "heart-empty");
      });
    }

    // Throttle minimap graphics redraw (~20 Hz) for smooth mobile performance
    const now = this.time.now;
    if (now - this._lastMmDraw < 50) return;
    this._lastMmDraw = now;

    // Draw dynamic minimap dots
    const g = this.mmDynamic;
    g.clear();
    const toMmX = (wx) => this.mmX + (wx / state.worldW) * this.mmW;
    const toMmY = (wy) => this.mmY + (wy / state.worldH) * this.mmH;

    // Stars (crisp integer pixel squares)
    for (const st of state.stars) {
      g.fillStyle(0xffd44d, 1);
      g.fillRect(Math.round(toMmX(st.x)) - 2, Math.round(toMmY(st.y)) - 2, 3, 3);
    }

    // Patrolling slimes (tiny magenta dots)
    for (const sl of state.slimes || []) {
      g.fillStyle(0xf43f5e, 1);
      g.fillRect(Math.round(toMmX(sl.x)) - 1, Math.round(toMmY(sl.y)) - 1, 3, 3);
    }

    // Friends (colored dots)
    for (const n of state.npcs) {
      g.fillStyle(n.color, 1);
      g.fillCircle(toMmX(n.x), toMmY(n.y), n.met ? 2.2 : 2.8);
      if (!n.met) {
        g.lineStyle(1, 0xffffff, 0.9);
        g.strokeCircle(toMmX(n.x), toMmY(n.y), 3.4);
      }
    }

    // Pulsing Exit beacon
    const pulse = 3 + Math.sin(this.time.now * 0.008) * 1.4;
    g.lineStyle(1.5, 0xffd44d, 0.95);
    g.strokeCircle(toMmX(state.exitX), toMmY(state.exitY), pulse);

    // Player dot (white ring + hero color)
    const px = toMmX(state.playerX);
    const py = toMmY(state.playerY);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(px, py, 3.8);
    g.fillStyle(this.playerChar.colorNum, 1);
    g.fillCircle(px, py, 2.5);
  }

  _showToast(message) {
    this.tweens.killTweensOf([this.toastBg, this.toastTxt]);
    this.toastTxt.setText(message);
    this.toastBg.width = Math.min(820, Math.max(280, message.length * 8 + 38));
    this.toastBg.setAlpha(1);
    this.toastTxt.setAlpha(1);
    this.tweens.add({
      targets: [this.toastBg, this.toastTxt],
      alpha: 0,
      delay: 2400,
      duration: 500
    });
  }
}
