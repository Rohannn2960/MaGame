/**
 * SelectScene: Vibrant pixel-art character selection screen inspired directly
 * by the uploaded friend-group reference sheet.
 */
class SelectScene extends Phaser.Scene {
  constructor() {
    super("SelectScene");
  }

  init(data) {
    this.selectedIndex = typeof data?.lastIndex === "number" ? data.lastIndex : 0;
  }

  create() {
    const { width, height } = this.scale;
    window.DialogueBox.forceClose();

    // Hide touch controls & rotate overlay on character select screen
    const tc = document.getElementById("touch-controls");
    if (tc) tc.classList.add("hidden");
    const rot = document.getElementById("rotate-overlay");
    if (rot) rot.classList.add("hidden");

    // 1. Animated purple checkerboard backdrop (nod to uploaded reference!)
    this.bgTiles = this.add.graphics();
    this._drawCheckerBg(0);
    this.bgScroll = 0;

    // Subtle floating pixel sparkles
    this.sparkles = [];
    for (let i = 0; i < 24; i++) {
      const sx = Phaser.Math.Between(16, width - 16);
      const sy = Phaser.Math.Between(16, height - 16);
      const col = Phaser.Utils.Array.GetRandom([0xffd44d, 0x9f7aea, 0x67e8f9, 0xffffff, 0xf472b6]);
      const sp = this.add.rectangle(sx, sy, 4, 4, col, Phaser.Math.FloatBetween(0.25, 0.75));
      sp._speed = Phaser.Math.FloatBetween(6, 18);
      sp._phase = Math.random() * Math.PI * 2;
      this.sparkles.push(sp);
    }

    // 2. Top Banner Title
    const banner = this.add.rectangle(width / 2, 42, 650, 50, 0x261a44).setStrokeStyle(4, 0x8f74d8);
    banner.setDepth(2);
    this.add
      .text(width / 2, 42, "★  YOUR FRIEND GROUP IN THE MAZE!  ★", {
        fontFamily: '"Courier New", monospace',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffd44d",
        stroke: "#140c24",
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(3);

    this.add
      .text(width / 2, 82, "Pick your hero — the other 5 friends will wait inside the maze!", {
        fontFamily: '"Courier New", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#dfd4ff"
      })
      .setOrigin(0.5);

    // 3. Six Character Cards
    const chars = window.CHARACTERS;
    const cardW = 136;
    const cardH = 266;
    const gap = 14;
    const totalW = chars.length * cardW + (chars.length - 1) * gap;
    const startX = (width - totalW) / 2 + cardW / 2;
    const cardY = 248;

    this.cards = chars.map((ch, idx) => {
      const cx = startX + idx * (cardW + gap);

      const glow = this.add
        .rectangle(cx, cardY, cardW + 10, cardH + 10, ch.colorNum, 0)
        .setDepth(1);

      const box = this.add
        .rectangle(cx, cardY, cardW, cardH, 0x2c1e4c, 0.92)
        .setStrokeStyle(3, 0x5c478f)
        .setInteractive({ useHandCursor: true })
        .setDepth(2);

      // Inner subtle floor spotlight
      const floor = this.add.ellipse(cx, cardY + 98, 86, 22, ch.colorNum, 0.22).setDepth(2);

      // Signature colored name badge pill at top of card
      const pill = this.add
        .rectangle(cx, cardY - cardH / 2 + 24, 114, 30, ch.colorNum)
        .setStrokeStyle(3, 0xffffff)
        .setDepth(4);
      const nameTxt = this.add
        .text(cx, cardY - cardH / 2 + 24, ch.name, {
          fontFamily: '"Courier New", monospace',
          fontSize: "17px",
          fontStyle: "bold",
          color: "#ffffff",
          stroke: "#140d24",
          strokeThickness: 3
        })
        .setOrigin(0.5)
        .setDepth(5);

      // High-fidelity full-body pixel preview extracted from uploaded reference sheet
      const sprite = this.add
        .image(cx, cardY + 14, `preview-${ch.id}`)
        .setDisplaySize(112, 186)
        .setDepth(3);

      // Floating "SELECT" triangle cursor above card
      const pointer = this.add
        .text(cx, cardY - cardH / 2 - 18, "▼", {
          fontFamily: '"Courier New", monospace',
          fontSize: "20px",
          color: "#ffd44d",
          stroke: "#140d24",
          strokeThickness: 4
        })
        .setOrigin(0.5)
        .setDepth(6);

      // Role tag tiny label at bottom of card
      const roleTxt = this.add
        .text(cx, cardY + cardH / 2 - 18, ch.tag, {
          fontFamily: '"Courier New", monospace',
          fontSize: "10px",
          fontStyle: "bold",
          color: "#e2d9fa"
        })
        .setOrigin(0.5)
        .setDepth(4);

      box.on("pointerover", () => {
        if (this.selectedIndex !== idx) {
          this.selectedIndex = idx;
          window.SoundFX.uiMove();
          this._refreshSelection();
        }
      });

      box.on("pointerdown", () => {
        window.SoundFX.unlock();
        if (this.selectedIndex === idx) {
          this._startGame();
        } else {
          this.selectedIndex = idx;
          window.SoundFX.uiMove();
          this._refreshSelection();
        }
      });

      return { ch, cx, cardY, glow, box, floor, pill, nameTxt, sprite, pointer, roleTxt };
    });

    // 4. Bottom Spotlight Panel (portrait + quote + bold PLAY button)
    const panelY = 480;
    this.panelBg = this.add
      .rectangle(width / 2, panelY, 888, 126, 0x22163d, 0.96)
      .setStrokeStyle(4, 0x2b8bff)
      .setDepth(2);

    this.portraitFrame = this.add
      .rectangle(136, panelY, 124, 96, 0x35255e)
      .setStrokeStyle(4, 0x2b8bff)
      .setDepth(3);
    this.portraitImg = this.add
      .image(136, panelY, "portrait-rohan")
      .setDisplaySize(116, 88)
      .setDepth(4);

    this.selBadge = this.add
      .rectangle(290, panelY - 26, 138, 28, 0x2b8bff)
      .setStrokeStyle(2, 0xffffff)
      .setDepth(3);
    this.selName = this.add
      .text(290, panelY - 26, "ROHAN", {
        fontFamily: '"Courier New", monospace',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#140d24",
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(4);

    this.selTag = this.add
      .text(376, panelY - 26, "The Pathfinder", {
        fontFamily: '"Courier New", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#c8bde6"
      })
      .setOrigin(0, 0.5)
      .setDepth(4);

    this.selQuote = this.add
      .text(220, panelY + 14, '"Let\'s find the exit..."', {
        fontFamily: '"Courier New", monospace',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffffff"
      })
      .setOrigin(0, 0.5)
      .setDepth(4);

    // Bold PLAY button
    this.playBtn = this.add
      .rectangle(778, panelY, 184, 62, 0x28b846)
      .setStrokeStyle(4, 0xffffff)
      .setInteractive({ useHandCursor: true })
      .setDepth(4);
    this.playTxt = this.add
      .text(778, panelY, "PLAY  ▶", {
        fontFamily: '"Courier New", monospace',
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#14351d",
        strokeThickness: 4
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.playBtn.on("pointerover", () => {
      this.playBtn.setFillStyle(0x39d353);
      this.playBtn.setScale(1.04);
      this.playTxt.setScale(1.04);
    });
    this.playBtn.on("pointerout", () => {
      this.playBtn.setFillStyle(0x28b846);
      this.playBtn.setScale(1);
      this.playTxt.setScale(1);
    });
    this.playBtn.on("pointerdown", () => {
      window.SoundFX.unlock();
      this._startGame();
    });

    // Bottom hint strip
    this.add
      .text(width / 2, height - 22, "◄ ► / A D to switch   •   ENTER / SPACE / Click PLAY to start   •   M to mute", {
        fontFamily: '"Courier New", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#b7a6e8"
      })
      .setOrigin(0.5);

    // Mute toggle pill top-right
    this._createMuteButton();

    // Keyboard controls
    this.input.keyboard.on("keydown-LEFT", () => this._moveSelection(-1));
    this.input.keyboard.on("keydown-A", () => this._moveSelection(-1));
    this.input.keyboard.on("keydown-RIGHT", () => this._moveSelection(1));
    this.input.keyboard.on("keydown-D", () => this._moveSelection(1));
    this.input.keyboard.on("keydown-ENTER", () => this._startGame());
    this.input.keyboard.on("keydown-SPACE", () => this._startGame());
    this.input.keyboard.on("keydown-M", () => this._toggleMute());

    this._refreshSelection();
  }

  _createMuteButton() {
    const x = this.scale.width - 42;
    const y = 32;
    this.muteBg = this.add
      .rectangle(x, y, 60, 28, 0x2c1e4c, 0.9)
      .setStrokeStyle(2, 0x8f74d8)
      .setInteractive({ useHandCursor: true })
      .setDepth(10);
    this.muteLabel = this.add
      .text(x, y, window.SoundFX.isMuted() ? "MUTE" : "SFX", {
        fontFamily: '"Courier New", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5)
      .setDepth(11);
    this.muteBg.on("pointerdown", () => this._toggleMute());
  }

  _toggleMute() {
    const m = window.SoundFX.toggleMute();
    this.muteLabel.setText(m ? "MUTE" : "SFX");
    this.muteLabel.setColor(m ? "#f87171" : "#ffd44d");
  }

  _moveSelection(delta) {
    window.SoundFX.unlock();
    const len = window.CHARACTERS.length;
    this.selectedIndex = (this.selectedIndex + delta + len) % len;
    window.SoundFX.uiMove();
    this._refreshSelection();
  }

  _refreshSelection() {
    const selected = window.CHARACTERS[this.selectedIndex];

    this.cards.forEach((c, idx) => {
      const active = idx === this.selectedIndex;
      c.box.setStrokeStyle(active ? 5 : 3, active ? c.ch.colorNum : 0x5c478f);
      c.box.setFillStyle(active ? 0x3b2966 : 0x271a44, active ? 1 : 0.85);
      c.glow.setAlpha(active ? 0.34 : 0);
      c.floor.setAlpha(active ? 0.45 : 0.16);
      c.sprite.setAlpha(active ? 1 : 0.72);
      c.sprite.setScale(active ? 1.04 : 0.94);
      // Re-apply target display size ratio cleanly
      c.sprite.setDisplaySize(active ? 116 : 102, active ? 194 : 170);
      c.pointer.setVisible(active);
    });

    this.panelBg.setStrokeStyle(4, selected.colorNum);
    this.portraitFrame.setStrokeStyle(4, selected.colorNum);
    this.portraitImg.setTexture(`portrait-${selected.id}`);
    this.portraitImg.setDisplaySize(116, 88);
    this.selBadge.setFillStyle(selected.colorNum);
    this.selName.setText(selected.name.toUpperCase());
    this.selTag.setText(selected.tag);
    this.selQuote.setText(`"${selected.quote}"`);
  }

  _startGame() {
    if (this._starting) return;
    this._starting = true;
    const selected = window.CHARACTERS[this.selectedIndex];
    window.SoundFX.uiSelect();

    this.cameras.main.fadeOut(260, 22, 14, 42);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start("GameScene", {
        playerId: selected.id,
        selectedIndex: this.selectedIndex
      });
    });
  }

  _drawCheckerBg(offset) {
    const g = this.bgTiles;
    const { width, height } = this.scale;
    const size = 48;
    g.clear();
    g.fillStyle(0x281b47, 1);
    g.fillRect(0, 0, width, height);
    g.fillStyle(0x34245a, 1);
    for (let y = -size; y < height + size; y += size) {
      for (let x = -size; x < width + size; x += size) {
        if (((x / size) + (y / size)) % 2 === 0) {
          g.fillRect(x + (offset % size), y + (offset % size), size, size);
        }
      }
    }
  }

  update(time, delta) {
    const dt = delta / 1000;
    this.bgScroll = (this.bgScroll + dt * 10) % 48;
    this._drawCheckerBg(this.bgScroll);

    // Sparkle drift
    for (const sp of this.sparkles) {
      sp.y -= sp._speed * dt;
      sp.alpha = 0.3 + 0.45 * Math.abs(Math.sin(time * 0.002 + sp._phase));
      if (sp.y < -10) sp.y = this.scale.height + 10;
    }

    // Gentle idle bounce on the selected card
    const active = this.cards[this.selectedIndex];
    if (active) {
      const bob = Math.sin(time * 0.0065) * 4;
      active.sprite.y = active.cardY + 14 + bob;
      active.pointer.y = active.cardY - 150 + Math.sin(time * 0.008) * 5;
      active.glow.alpha = 0.24 + 0.16 * Math.sin(time * 0.006);
    }
  }
}
