/**
 * GameScene: Top-down colourful pixel-art maze adventure.
 * Handles map rendering, tight foot-hitbox collisions, smooth WASD/Arrow movement,
 * 5 interactive friend NPCs (press E), collectible golden stars, and the Golden Exit.
 */
class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  init(data) {
    this.playerId = data?.playerId || "rohan";
    this.selectedIndex = typeof data?.selectedIndex === "number" ? data.selectedIndex : 0;
    this.playerChar = window.CHARACTER_MAP[this.playerId] || window.CHARACTERS[0];
  }

  create() {
    const maze = window.MAZE_DATA;
    const TS = maze.tileSize;
    const rows = maze.layout;
    this.mapH = rows.length;
    this.mapW = rows[0].length;
    this.worldW = this.mapW * TS;
    this.worldH = this.mapH * TS;
    this.tileSize = TS;

    this.facing = "down";
    this.stepTimer = 0;
    this.mudTimer = 0;
    this.elapsedSec = 0;
    this.finished = false;
    this.starsCollected = 0;
    this.maxHearts = 3;
    this.hearts = 3;
    this.invulnUntil = 0;
    this.knockVx = 0;
    this.knockVy = 0;
    this.knockTimer = 0;
    this.bonks = 0;
    this.friendsTalked = new Set();
    this.activeNpc = null;
    this.touchDir = { up: false, down: false, left: false, right: false };

    // Physics bounds
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);

    // Groups
    this.walls = this.physics.add.staticGroup();
    this.npcGroup = this.physics.add.staticGroup();
    this.starGroup = this.physics.add.group({ allowGravity: false });
    this.slimeGroup = this.physics.add.group({ allowGravity: false });
    this.npcs = [];
    this.npcSlots = [];
    this.stars = [];
    this.slimes = [];
    this.traps = [];
    this.mudTiles = [];
    this.spawnPos = { x: 3 * TS + TS / 2, y: 16 * TS + TS / 2 };
    this.exitPos = { x: 25 * TS + TS / 2, y: 13 * TS + TS / 2 };

    // 1. Render Maze Ground, 3D Walls & Special Landmarks
    this._buildMaze(rows, TS);

    // 2. Obstacles: sticky mud puddles, timed bramble traps, patrolling slimes
    this._buildObstacles(maze.obstacles || {}, TS);

    // 3. Decorative Y-sorted props (lanterns, bushes, crates, signpost)
    this._buildProps(maze.props || [], TS);

    // 4. Animated Golden Exit Portal
    this._buildExitPortal(this.exitPos.x, this.exitPos.y);

    // 5. Spawn Player Character
    this.playerShadow = this.add.image(this.spawnPos.x, this.spawnPos.y, "shadow").setDepth(this.spawnPos.y - 1);
    this.player = this.physics.add.sprite(this.spawnPos.x, this.spawnPos.y, `sprite-${this.playerId}`, 0);
    this.player.setOrigin(0.5, 0.88);
    this.player.setCollideWorldBounds(true);
    // Tight symmetric foot-level hitbox so player glides effortlessly through every corridor
    this.player.body.setSize(16, 12);
    this.player.body.setOffset(8, 25);
    this.player.setDepth(this.player.y);
    this.player.play(`${this.playerId}-idle-down`);

    // 6. Spawn the other 5 friends as interactive NPCs!
    this._buildNPCs();

    // 7. Collisions & Overlaps
    this.physics.add.collider(this.player, this.walls);
    this.physics.add.collider(this.player, this.npcGroup);
    this.physics.add.overlap(this.player, this.starGroup, this._collectStar, null, this);
    this.physics.add.overlap(this.player, this.slimeGroup, (p, slime) => {
      this._damagePlayer(slime.x, slime.y, "Bonked by a hedge slime!");
    });

    // 7. World-space interaction prompt floating above nearest NPC
    this.promptContainer = this.add.container(0, 0).setDepth(5000).setVisible(false);
    const pBg = this.add.rectangle(0, 0, 108, 24, 0x1b1230, 0.94).setStrokeStyle(2, 0xffd44d);
    const pTxt = this.add
      .text(0, 0, "[E] Talk", {
        fontFamily: '"Courier New", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5);
    this.promptContainer.add([pBg, pTxt]);

    // 8. Camera setup — crisp zoomed pixel-art adventure feel!
    this.cameras.main.setBackgroundColor("#1c3836");
    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.setZoom(1.45);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.fadeIn(260, 22, 14, 42);

    // 9. Ambient floating sunlit fireflies/sparkles across the maze garden
    this._spawnAmbientFireflies();

    // 10. Controls (WASD + Arrow Keys + E/Space/Enter + Esc + M)
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      E: Phaser.Input.Keyboard.KeyCodes.E,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
      ENTER: Phaser.Input.Keyboard.KeyCodes.ENTER,
      ESC: Phaser.Input.Keyboard.KeyCodes.ESC,
      M: Phaser.Input.Keyboard.KeyCodes.M
    });

    this.keys.E.on("down", () => this._handleInteract());
    this.keys.SPACE.on("down", () => {
      if (window.DialogueBox.isOpen()) window.DialogueBox.advance();
    });
    this.keys.ENTER.on("down", () => {
      if (window.DialogueBox.isOpen()) window.DialogueBox.advance();
    });
    this.keys.ESC.on("down", () => {
      if (window.DialogueBox.isOpen()) {
        window.DialogueBox.advance();
      } else {
        this._goToSelect();
      }
    });
    this.keys.M.on("down", () => {
      window.SoundFX.toggleMute();
      this.events.emit("hud-update", this._hudState());
    });

    // Prevent browser scrolling/hijacking of gameplay keys
    this.input.keyboard.addCapture([
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
      Phaser.Input.Keyboard.KeyCodes.W,
      Phaser.Input.Keyboard.KeyCodes.A,
      Phaser.Input.Keyboard.KeyCodes.S,
      Phaser.Input.Keyboard.KeyCodes.D,
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.E
    ]);

    // Clear stuck keyboard & touch inputs if window loses focus or tab hides
    this._onResetInputs = () => {
      this._clearTouchInputs();
      if (this.input?.keyboard) this.input.keyboard.resetKeys();
      if (this.player?.body) this.player.setVelocity(0, 0);
    };
    this._onVisibility = () => {
      if (document.hidden) this._onResetInputs();
    };
    window.addEventListener("blur", this._onResetInputs);
    document.addEventListener("visibilitychange", this._onVisibility);
    this.events.once("shutdown", () => {
      window.removeEventListener("blur", this._onResetInputs);
      document.removeEventListener("visibilitychange", this._onVisibility);
      if (this._cleanupTouch) this._cleanupTouch();
      const rot = document.getElementById("rotate-overlay");
      if (rot) rot.classList.add("hidden");
    });

    // Wire mobile/touch controls + portrait orientation hint
    this._bindTouchControls();

    // 11. Launch crisp non-zoomed HUD overlay scene
    this.scene.launch("HudScene", {
      playerChar: this.playerChar,
      mazeRows: rows,
      totalStars: this.stars.length,
      totalFriends: this.npcs.length,
      onSwitchChar: () => this._goToSelect(),
      onTogglePad: () => {
        if (this._toggleTouchPad) this._toggleTouchPad();
      }
    });
    this.events.emit("hud-update", this._hudState());

    // Gentle start welcome toast on HUD
    this.time.delayedCall(250, () => {
      this.events.emit("hud-toast", `Welcome ${this.playerChar.name}! Press E near friends & find the Exit!`);
    });
  }

  _buildMaze(rows, TS) {
    const H = rows.length;
    const W = rows[0].length;
    const isWall = (x, y) => {
      if (x < 0 || y < 0 || x >= W || y >= H) return true;
      const ch = rows[y][x];
      return ch === "#" || ch === "B";
    };

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = rows[y][x];
        const px = x * TS + TS / 2;
        const py = y * TS + TS / 2;

        // Ground layer beneath walkable or wall tiles
        if (ch === "P" || ch === "S") {
          this.add.image(px, py, "tileset", 6).setDepth(0);
        } else if (ch === "E") {
          this.add.image(px, py, "tileset", 7).setDepth(0);
          this.exitPos = { x: px, y: py };
        } else if (ch === "s") {
          this.add.image(px, py, "tileset", 19).setDepth(0);
        } else if (ch === "W") {
          this.add.image(px, py, "tileset", 21).setDepth(0);
          const waterWall = this.walls.create(px, py, "tileset", 21);
          waterWall.setVisible(false);
          waterWall.body.setSize(TS, TS);
          waterWall.refreshBody();
        } else if (ch === "=") {
          this.add.image(px, py, "tileset", 22).setDepth(1);
        } else if (ch === ",") {
          this.add.image(px, py, "tileset", (x + y) % 2 === 0 ? 0 : 1).setDepth(0);
        } else if (ch === "f") {
          this.add.image(px, py, "tileset", (x + y) % 2 === 0 ? 2 : 3).setDepth(0);
        } else if (ch === "m") {
          this.add.image(px, py, "tileset", 18).setDepth(0);
        } else {
          // Cobblestone path
          this.add.image(px, py, "tileset", (x * 3 + y) % 3 === 0 ? 5 : 4).setDepth(0);
        }

        // Solid 3D Walls (leafy hedge or indigo-slate outer stone wall)
        if (ch === "#" || ch === "B") {
          const showFront = y + 1 < H && !isWall(x, y + 1);
          let tileIdx;
          if (ch === "B") {
            tileIdx = showFront ? 12 : 11;
          } else {
            tileIdx = showFront ? 9 : ((x * 7 + y * 5) % 5 === 0 ? 10 : 8);
          }
          const w = this.walls.create(px, py, "tileset", tileIdx);
          w.setDepth(showFront ? py + 4 : py - 10);
          w.body.setSize(TS, TS);
          w.refreshBody();
        }

        // Special Markers
        if (ch === "S") {
          this.spawnPos = { x: px, y: py + 6 };
        } else if (ch === "*") {
          const star = this.starGroup.create(px, py, "star-item");
          // Exact integer scale = 1 on our 20x20 pixel-art star -> ZERO blur!
          star.setScale(1);
          star.setDepth(py + 6);
          star._baseY = Math.round(py);
          star._phase = Math.random() * Math.PI * 2;
          star.body.setSize(18, 18);
          star.body.setOffset(1, 1);
          this.stars.push(star);
        } else if (ch >= "1" && ch <= "5") {
          this.npcSlots.push({ slot: Number(ch), x: px, y: py + 6 });
        }
      }
    }
  }

  _buildObstacles(obs, TS) {
    // 1. Sticky Mud Puddles (slows movement slightly with splash puffs, zero damage)
    for (const m of obs.mud || []) {
      const px = m.tx * TS + TS / 2;
      const py = m.ty * TS + TS / 2;
      this.add.image(px, py, "mud-tile").setDepth(1);
      this.mudTiles.push({ x: px, y: py, r: 15 });
    }

    // 2. Timed Pop-Up Bramble Vine Traps (safe -> orange warn -> active spikes)
    for (const t of obs.traps || []) {
      const px = t.tx * TS + TS / 2;
      const py = t.ty * TS + TS / 2;
      const sprite = this.add.image(px, py, "trap-safe").setDepth(2);
      this.traps.push({
        x: px,
        y: py,
        sprite,
        phaseOffset: t.phaseOffset || 0,
        state: "safe"
      });
    }

    // 3. Patrolling Grumpy Garden Slimes
    for (const s of obs.slimes || []) {
      const sx = s.tx * TS + TS / 2;
      const sy = s.ty * TS + TS / 2;
      const ex = s.endTx * TS + TS / 2;
      const ey = s.endTy * TS + TS / 2;

      const shadow = this.add.image(sx, sy + 5, "shadow").setScale(0.75).setDepth(sy - 1);
      const sprite = this.slimeGroup.create(sx, sy, "slime-0");
      sprite.setDepth(sy + 2);
      sprite.body.setSize(14, 10);
      sprite.body.setOffset(3, 5);
      sprite.play("slime-bounce");

      this.slimes.push({
        sprite,
        shadow,
        sx,
        sy,
        ex,
        ey,
        speed: s.speed || 65,
        dir: 1
      });
    }
  }

  _damagePlayer(fromX, fromY, message) {
    const now = this.time.now;
    if (this.finished || window.DialogueBox.isOpen() || now < this.invulnUntil) return;

    this.invulnUntil = now + 1350;
    this.hearts = Math.max(0, this.hearts - 1);
    this.bonks += 1;
    window.SoundFX.bonk();

    this.cameras.main.shake(180, 0.009);
    this.cameras.main.flash(140, 255, 100, 120, false);

    // Quick bonk particles
    const emitter = this.add.particles(this.player.x, this.player.y - 12, "pixel", {
      tint: [0xff7ab0, 0xffd44d, 0xffffff],
      speed: { min: 40, max: 110 },
      lifespan: 360,
      quantity: 10,
      emitting: false
    });
    emitter.setDepth(5100);
    emitter.explode(10);
    this.time.delayedCall(400, () => emitter.destroy());

    // Push player cleanly back away from hazard
    const ang = Phaser.Math.Angle.Between(fromX, fromY, this.player.x, this.player.y);
    this.knockVx = Math.cos(ang) * 190;
    this.knockVy = Math.sin(ang) * 190;
    this.knockTimer = 0.16;

    if (this.hearts <= 0) {
      // Friendly respawn at Spawn Plaza (keep collected stars & friends!)
      this.events.emit("hud-toast", "Bonked 3x! Respawning at Spawn Plaza with full hearts!");
      this.events.emit("hud-update", this._hudState());
      this.time.delayedCall(260, () => {
        if (this.finished) return;
        this.hearts = this.maxHearts;
        this.player.setPosition(this.spawnPos.x, this.spawnPos.y);
        this.player.setVelocity(0, 0);
        this.knockTimer = 0;
        window.SoundFX.respawn();
        this.cameras.main.flash(200, 180, 160, 255);
        this.events.emit("hud-update", this._hudState());
      });
    } else {
      this.events.emit("hud-toast", `${message} (${this.hearts}/${this.maxHearts} hearts left)`);
      this.events.emit("hud-update", this._hudState());
    }
  }

  _buildProps(props, TS) {
    for (const p of props) {
      const px = p.tx * TS + TS / 2;
      const py = p.ty * TS + TS / 2;
      const img = this.add.image(px, py, "tileset", p.tile);
      img.setDepth(py + 8);

      // Warm flickering glow halo around lanterns!
      if (p.tile === 16) {
        const glow = this.add.circle(px, py - 4, 24, 0xffd66b, 0.22).setDepth(py - 2);
        this.tweens.add({
          targets: glow,
          alpha: { from: 0.14, to: 0.28 },
          scale: { from: 0.94, to: 1.1 },
          duration: 1300 + Math.random() * 500,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      }

      if (p.solid) {
        // Call refreshBody() FIRST, then shrink static body so Phaser does not reset it to 32x32!
        const col = this.walls.create(px, py, "tileset", p.tile);
        col.setVisible(false);
        col.refreshBody();
        col.body.setSize(16, 12, false);
        col.body.position.set(px - 8, py + 2);
      }
    }
  }

  _buildExitPortal(ex, ey) {
    // Cozy flanking pillars
    this.add.image(ex - 20, ey - 10, "tileset", 20).setScale(0.75, 1.05).setDepth(ey - 2);
    this.add.image(ex + 20, ey - 10, "tileset", 20).setScale(0.75, 1.05).setDepth(ey - 2);

    // Pulsing golden aura ring
    this.exitGlow = this.add.circle(ex, ey, 28, 0xffd44d, 0.34).setDepth(2);
    this.exitInner = this.add.circle(ex, ey, 16, 0x67e8f9, 0.45).setDepth(3);
    this.tweens.add({
      targets: [this.exitGlow, this.exitInner],
      scale: { from: 0.92, to: 1.26 },
      alpha: { from: 0.25, to: 0.6 },
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });

    // Floating "EXIT" badge above portal
    const badgeBg = this.add.rectangle(ex, ey - 32, 54, 18, 0x1b1230, 0.92).setStrokeStyle(2, 0xffd44d).setDepth(ey + 200);
    const badgeTxt = this.add
      .text(ex, ey - 32, "EXIT", {
        fontFamily: '"Courier New", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd44d"
      })
      .setOrigin(0.5)
      .setDepth(ey + 201);
    this.tweens.add({
      targets: [badgeBg, badgeTxt],
      y: "-=4",
      duration: 850,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });

    // Rising golden sparkle particles
    this.add.particles(ex, ey, "pixel", {
      tint: [0xffd44d, 0x67e8f9, 0xffffff],
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.9, end: 0 },
      speedY: { min: -42, max: -16 },
      speedX: { min: -16, max: 16 },
      lifespan: 950,
      frequency: 110,
      quantity: 1
    }).setDepth(ey + 180);
  }

  _buildNPCs() {
    this.npcSlots.sort((a, b) => a.slot - b.slot);
    const friends = window.CHARACTERS.filter((c) => c.id !== this.playerId);

    friends.forEach((ch, idx) => {
      const slot = this.npcSlots[idx];
      if (!slot) return;

      const shadow = this.add.image(slot.x, slot.y, "shadow").setDepth(slot.y - 1);
      const sprite = this.npcGroup.create(slot.x, slot.y, `sprite-${ch.id}`, 0);
      sprite.setOrigin(0.5, 0.88);
      // Call refreshBody() FIRST, then shrink static hitbox — calling refreshBody() afterwards
      // resets it to the full 32x40 sprite and blocks single-tile corridors!
      sprite.refreshBody();
      sprite.body.setSize(16, 10, false);
      sprite.body.position.set(slot.x - 8, slot.y - 8);
      sprite.setDepth(slot.y);
      sprite.play(`${ch.id}-idle-down`);

      // Subtle idle bobbing
      const idleTween = this.tweens.add({
        targets: sprite,
        scaleY: { from: 1, to: 1.035 },
        duration: 1100 + idx * 180,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });

      // Tiny colored name pill above friend
      const labelBg = this.add
        .rectangle(slot.x, slot.y - 44, ch.name.length * 7 + 16, 16, 0x1b1230, 0.88)
        .setStrokeStyle(2, ch.colorNum)
        .setDepth(slot.y + 40);
      const labelTxt = this.add
        .text(slot.x, slot.y - 44, ch.name, {
          fontFamily: '"Courier New", monospace',
          fontSize: "10px",
          fontStyle: "bold",
          color: "#ffffff"
        })
        .setOrigin(0.5)
        .setDepth(slot.y + 41);

      // Floating "!" indicator until chatted once (turns into "✓" after)
      const mark = this.add
        .text(slot.x + (ch.name.length * 3.5 + 14), slot.y - 45, "!", {
          fontFamily: '"Courier New", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd44d",
          stroke: "#140c24",
          strokeThickness: 3
        })
        .setOrigin(0.5)
        .setDepth(slot.y + 42);
      this.tweens.add({
        targets: mark,
        y: "-=4",
        duration: 550,
        yoyo: true,
        repeat: -1
      });

      this.npcs.push({
        char: ch,
        sprite,
        shadow,
        labelBg,
        labelTxt,
        mark,
        idleTween,
        reactionTween: null,
        reactionTimer: null,
        baseX: slot.x,
        baseY: slot.y,
        x: slot.x,
        y: slot.y,
        talkCount: 0
      });
    });
  }

  _spawnAmbientFireflies() {
    for (let i = 0; i < 18; i++) {
      const fx = Phaser.Math.Between(36, this.worldW - 36);
      const fy = Phaser.Math.Between(36, this.worldH - 36);
      const dot = this.add
        .circle(fx, fy, 2.5, Phaser.Utils.Array.GetRandom([0xfff1a8, 0xa5f3fc, 0xfbcfe8]), 0.65)
        .setDepth(4500);
      this.tweens.add({
        targets: dot,
        x: fx + Phaser.Math.Between(-24, 24),
        y: fy + Phaser.Math.Between(-18, 18),
        alpha: { from: 0.2, to: 0.85 },
        duration: Phaser.Math.Between(2200, 4200),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
  }

  _clearTouchInputs() {
    this.touchDir.up = false;
    this.touchDir.down = false;
    this.touchDir.left = false;
    this.touchDir.right = false;
    if (this._activePointers) this._activePointers.clear();
    document.querySelectorAll(".dpad-btn.active, #touch-action-btn.active").forEach((el) => {
      el.classList.remove("active");
    });
  }

  _bindTouchControls() {
    // Only auto-show touch D-pad on actual phones/tablets (NOT desktops/laptops with a mouse or narrow split window!)
    const isMobileTouch = () => {
      const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
      const coarseOnly =
        window.matchMedia("(pointer: coarse)").matches &&
        !window.matchMedia("(any-pointer: fine)").matches;
      return mobileUA || coarseOnly;
    };

    const tc = document.getElementById("touch-controls");
    const dpad = document.getElementById("touch-dpad");
    const actBtn = document.getElementById("touch-action-btn");
    const rotOverlay = document.getElementById("rotate-overlay");
    const rotDismiss = document.getElementById("rotate-dismiss-btn");
    if (!tc || !dpad) return;

    this._activePointers = new Map();
    let rotateDismissed = false;
    let manualPadOverride = null; // null = auto, true = force on, false = force off

    const syncControlsVisibility = () => {
      const autoShow = isMobileTouch();
      const showTouch = manualPadOverride !== null ? manualPadOverride : autoShow;
      const isPortrait = window.innerHeight > window.innerWidth;

      tc.classList.toggle("hidden", !showTouch);
      // Dock cleanly BELOW the game canvas in portrait; compact translucent corner overlay in landscape
      tc.classList.toggle("overlay-mode", showTouch && !isPortrait);

      if (rotOverlay) {
        const isPortraitPhone = autoShow && isPortrait && window.innerWidth <= 760;
        rotOverlay.classList.toggle("hidden", !isPortraitPhone || rotateDismissed);
      }
      if (!showTouch) this._clearTouchInputs();
    };

    this._toggleTouchPad = () => {
      const currentlyVisible = !tc.classList.contains("hidden");
      manualPadOverride = !currentlyVisible;
      syncControlsVisibility();
      return manualPadOverride;
    };

    const syncDirFromPointers = () => {
      this.touchDir.up = false;
      this.touchDir.down = false;
      this.touchDir.left = false;
      this.touchDir.right = false;
      for (const dir of this._activePointers.values()) {
        if (dir) this.touchDir[dir] = true;
      }
      dpad.querySelectorAll(".dpad-btn").forEach((btn) => {
        btn.classList.toggle("active", Boolean(this.touchDir[btn.dataset.dir]));
      });
    };

    const getDirAtPoint = (clientX, clientY) => {
      const el = document.elementFromPoint(clientX, clientY);
      const btn = el?.closest?.(".dpad-btn");
      return btn ? btn.dataset.dir : null;
    };

    // Multi-touch D-pad with seamless thumb sliding + zero stuck-button risk
    const onDpadStart = (e) => {
      e.preventDefault();
      window.SoundFX.unlock();
      if (e.changedTouches) {
        for (const t of e.changedTouches) {
          const dir = getDirAtPoint(t.clientX, t.clientY);
          if (dir) this._activePointers.set(`t-${t.identifier}`, dir);
        }
      } else {
        const dir = getDirAtPoint(e.clientX, e.clientY);
        if (dir) this._activePointers.set(`p-${e.pointerId}`, dir);
      }
      syncDirFromPointers();
    };

    const onDpadMove = (e) => {
      if (this._activePointers.size === 0) return;
      if (e.changedTouches) {
        let changed = false;
        for (const t of e.changedTouches) {
          const key = `t-${t.identifier}`;
          if (this._activePointers.has(key)) {
            const dir = getDirAtPoint(t.clientX, t.clientY);
            if (dir) this._activePointers.set(key, dir);
            else this._activePointers.delete(key);
            changed = true;
          }
        }
        if (changed) {
          e.preventDefault();
          syncDirFromPointers();
        }
      } else {
        const key = `p-${e.pointerId}`;
        if (this._activePointers.has(key)) {
          e.preventDefault();
          const dir = getDirAtPoint(e.clientX, e.clientY);
          if (dir) this._activePointers.set(key, dir);
          else this._activePointers.delete(key);
          syncDirFromPointers();
        }
      }
    };

    const onDpadEnd = (e) => {
      let changed = false;
      if (e.changedTouches) {
        for (const t of e.changedTouches) {
          if (this._activePointers.delete(`t-${t.identifier}`)) changed = true;
        }
      } else {
        if (this._activePointers.delete(`p-${e.pointerId}`)) changed = true;
      }
      if (changed) syncDirFromPointers();
    };

    // Action button (works simultaneously while holding D-pad with the other thumb!)
    const onActionDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      window.SoundFX.unlock();
      actBtn.classList.add("active");
      this._handleInteract();
    };
    const onActionUp = () => {
      actBtn?.classList.remove("active");
    };

    const onDismissRotate = () => {
      rotateDismissed = true;
      syncControlsVisibility();
    };

    // Attach listeners cleanly (use touch events on touch devices, pointer events otherwise)
    const useTouchEvents = "ontouchstart" in window;
    if (useTouchEvents) {
      dpad.addEventListener("touchstart", onDpadStart, { passive: false });
      window.addEventListener("touchmove", onDpadMove, { passive: false });
      window.addEventListener("touchend", onDpadEnd, { passive: true });
      window.addEventListener("touchcancel", onDpadEnd, { passive: true });
      if (actBtn) {
        actBtn.addEventListener("touchstart", onActionDown, { passive: false });
        actBtn.addEventListener("touchend", onActionUp, { passive: true });
        actBtn.addEventListener("touchcancel", onActionUp, { passive: true });
      }
    } else {
      dpad.addEventListener("pointerdown", onDpadStart);
      window.addEventListener("pointermove", onDpadMove);
      window.addEventListener("pointerup", onDpadEnd);
      window.addEventListener("pointercancel", onDpadEnd);
      if (actBtn) {
        actBtn.addEventListener("pointerdown", onActionDown);
        actBtn.addEventListener("pointerup", onActionUp);
        actBtn.addEventListener("pointercancel", onActionUp);
      }
    }

    if (rotDismiss) rotDismiss.addEventListener("click", onDismissRotate);
    window.addEventListener("resize", syncControlsVisibility);
    window.addEventListener("orientationchange", syncControlsVisibility);

    syncControlsVisibility();

    this._cleanupTouch = () => {
      this._clearTouchInputs();
      dpad.removeEventListener("touchstart", onDpadStart);
      window.removeEventListener("touchmove", onDpadMove);
      window.removeEventListener("touchend", onDpadEnd);
      window.removeEventListener("touchcancel", onDpadEnd);
      dpad.removeEventListener("pointerdown", onDpadStart);
      window.removeEventListener("pointermove", onDpadMove);
      window.removeEventListener("pointerup", onDpadEnd);
      window.removeEventListener("pointercancel", onDpadEnd);
      if (actBtn) {
        actBtn.removeEventListener("touchstart", onActionDown);
        actBtn.removeEventListener("touchend", onActionUp);
        actBtn.removeEventListener("touchcancel", onActionUp);
        actBtn.removeEventListener("pointerdown", onActionDown);
        actBtn.removeEventListener("pointerup", onActionUp);
        actBtn.removeEventListener("pointercancel", onActionUp);
      }
      if (rotDismiss) rotDismiss.removeEventListener("click", onDismissRotate);
      window.removeEventListener("resize", syncControlsVisibility);
      window.removeEventListener("orientationchange", syncControlsVisibility);
    };
  }

  _collectStar(player, star) {
    if (!star.active) return;
    star.disableBody(true, true);
    this.starsCollected += 1;
    window.SoundFX.star();

    // Sparkle burst!
    const emitter = this.add.particles(star.x, star.y, "pixel", {
      tint: [0xffd44d, 0xffffff, 0x39d353],
      speed: { min: 45, max: 120 },
      scale: { start: 1.1, end: 0 },
      lifespan: 450,
      quantity: 12,
      emitting: false
    });
    emitter.setDepth(5100);
    emitter.explode(12);
    this.time.delayedCall(500, () => emitter.destroy());

    this.events.emit("hud-update", this._hudState());
    this.events.emit("hud-toast", `★ Golden Star collected! (${this.starsCollected}/${this.stars.length})`);
  }

  _handleInteract() {
    if (this.finished) return;
    window.SoundFX.unlock();

    if (window.DialogueBox.isOpen()) {
      window.DialogueBox.advance();
      return;
    }

    if (!this.activeNpc) return;

    const npc = this.activeNpc;
    this._clearTouchInputs();
    this.player.setVelocity(0, 0);
    this.player.play(`${this.playerId}-idle-${this.facing}`, true);

    // Turn friend to face the player!
    const dx = this.player.x - npc.x;
    const dy = this.player.y - npc.y;
    const npcFace = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
    npc.sprite.play(`${npc.char.id}-idle-${npcFace}`, true);

    // Pull personalized, non-repeating dialogue (+ occasional inside jokes, dances, & surprise revisits)
    const lines = window.DialogueManager
      ? window.DialogueManager.pickConversation(npc.char.id, npc.talkCount)
      : [npc.char.dialogues[npc.talkCount % npc.char.dialogues.length]];
    npc.talkCount += 1;

    if (!this.friendsTalked.has(npc.char.id)) {
      this.friendsTalked.add(npc.char.id);
      npc.mark.setText("✓");
      npc.mark.setColor("#39d353");
      this.events.emit("hud-update", this._hudState());
    }

    window.DialogueBox.open(
      npc.char,
      lines,
      () => {
        this._stopNpcReaction(npc);
        npc.sprite.play(`${npc.char.id}-idle-down`, true);
      },
      (line) => {
        this._playNpcReaction(npc, line.anim, line.fxLabel, npcFace);
      }
    );
  }

  _stopNpcReaction(npc) {
    if (!npc) return;
    if (npc.reactionTween) {
      npc.reactionTween.stop();
      npc.reactionTween = null;
    }
    if (npc.reactionTimer) {
      npc.reactionTimer.remove(false);
      npc.reactionTimer = null;
    }
    npc.sprite.setPosition(npc.baseX, npc.baseY);
    npc.sprite.setAngle(0);
    npc.sprite.setScale(1, 1);
    if (npc.idleTween && npc.idleTween.isPaused()) {
      npc.idleTween.resume();
    }
  }

  _spawnFloatingFx(x, y, text, color = "#ffd44d") {
    const fx = this.add
      .text(x, y, text, {
        fontFamily: '"Courier New", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color,
        stroke: "#140c24",
        strokeThickness: 3
      })
      .setOrigin(0.5)
      .setDepth(5200);
    this.tweens.add({
      targets: fx,
      y: y - 30,
      x: x + Phaser.Math.Between(-10, 10),
      alpha: { from: 1, to: 0 },
      scale: { from: 0.9, to: 1.25 },
      duration: 1050,
      ease: "Cubic.easeOut",
      onComplete: () => fx.destroy()
    });
  }

  _playNpcReaction(npc, anim = "bounce", fxLabel = "", defaultFace = "down") {
    this._stopNpcReaction(npc);
    if (npc.idleTween) npc.idleTween.pause();

    const sp = npc.sprite;
    const id = npc.char.id;

    if (fxLabel) {
      this._spawnFloatingFx(npc.baseX, npc.baseY - 56, fxLabel, npc.char.color || "#ffd44d");
    }

    if (anim === "saami-dance") {
      // Original playful energetic shoulder-step dance for Teja's Saami Saami reference!
      const dirs = ["left", "down", "right", "down"];
      let step = 0;
      npc.reactionTimer = this.time.addEvent({
        delay: 220,
        loop: true,
        callback: () => {
          sp.play(`${id}-idle-${dirs[step % dirs.length]}`, true);
          if (step % 2 === 0) {
            this._spawnFloatingFx(
              npc.baseX + Phaser.Math.Between(-16, 16),
              npc.baseY - 46,
              step % 4 === 0 ? "♪" : "♫",
              step % 4 === 0 ? "#ffd44d" : "#c084fc"
            );
          }
          step += 1;
        }
      });
      npc.reactionTween = this.tweens.add({
        targets: sp,
        y: { from: npc.baseY, to: npc.baseY - 9 },
        angle: { from: -9, to: 9 },
        scaleX: { from: 1.07, to: 0.95 },
        scaleY: { from: 0.93, to: 1.08 },
        duration: 210,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    } else if (anim === "thillana-dance") {
      // Original smooth classy glide/spin dance for Deeks's Thillana Thillana reference!
      const dirs = ["down", "right", "up", "left"];
      let step = 0;
      npc.reactionTimer = this.time.addEvent({
        delay: 250,
        loop: true,
        callback: () => {
          sp.play(`${id}-idle-${dirs[step % dirs.length]}`, true);
          if (step % 2 === 0) {
            this._spawnFloatingFx(
              npc.baseX + Phaser.Math.Between(-16, 16),
              npc.baseY - 46,
              step % 4 === 0 ? "♫" : "✦",
              step % 4 === 0 ? "#2dd4bf" : "#ffd44d"
            );
          }
          step += 1;
        }
      });
      npc.reactionTween = this.tweens.add({
        targets: sp,
        x: { from: npc.baseX - 6, to: npc.baseX + 6 },
        y: { from: npc.baseY, to: npc.baseY - 6 },
        angle: { from: -6, to: 6 },
        duration: 260,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    } else if (anim === "rhyme-wiggle") {
      // Cheeky rhythmic hop-wiggle for Sriki's recurring rhyme!
      sp.play(`${id}-idle-${defaultFace}`, true);
      npc.reactionTween = this.tweens.add({
        targets: sp,
        y: { from: npc.baseY, to: npc.baseY - 6 },
        angle: { from: -7, to: 7 },
        duration: 180,
        yoyo: true,
        repeat: 4,
        ease: "Sine.easeInOut",
        onComplete: () => {
          sp.setAngle(0);
          sp.setPosition(npc.baseX, npc.baseY);
        }
      });
    } else if (anim === "joke-pop") {
      // Playful comic pop for engineering double-meaning jokes!
      sp.play(`${id}-idle-${defaultFace}`, true);
      npc.reactionTween = this.tweens.add({
        targets: sp,
        y: npc.baseY - 10,
        scaleX: 1.08,
        scaleY: 0.94,
        duration: 140,
        yoyo: true,
        repeat: 1,
        ease: "Back.easeOut"
      });
    } else if (anim === "surprise-jump") {
      sp.play(`${id}-idle-${defaultFace}`, true);
      npc.reactionTween = this.tweens.add({
        targets: sp,
        y: npc.baseY - 14,
        duration: 130,
        yoyo: true,
        repeat: 1,
        ease: "Quad.easeOut"
      });
    } else if (anim === "shake") {
      sp.play(`${id}-idle-${defaultFace}`, true);
      npc.reactionTween = this.tweens.add({
        targets: sp,
        x: { from: npc.baseX - 3, to: npc.baseX + 3 },
        duration: 70,
        yoyo: true,
        repeat: 3,
        onComplete: () => sp.setPosition(npc.baseX, npc.baseY)
      });
    } else {
      // Friendly light bounce
      sp.play(`${id}-idle-${defaultFace}`, true);
      npc.reactionTween = this.tweens.add({
        targets: sp,
        y: npc.baseY - 5,
        duration: 150,
        yoyo: true,
        ease: "Sine.easeOut"
      });
    }
  }

  _goToSelect() {
    window.DialogueBox.forceClose();
    this.scene.stop("HudScene");
    this.cameras.main.fadeOut(220, 22, 14, 42);
    this.cameras.main.once("camerafadeoutcomplete", () => {
      this.scene.start("SelectScene", { lastIndex: this.selectedIndex });
    });
  }

  _triggerExitVictory() {
    if (this.finished) return;
    this.finished = true;
    window.DialogueBox.forceClose();
    this.player.setVelocity(0, 0);
    this.player.play(`${this.playerId}-idle-down`, true);
    window.SoundFX.exitFanfare();

    // Big golden flash + celebration burst
    this.cameras.main.flash(320, 255, 232, 128);
    const emitter = this.add.particles(this.exitPos.x, this.exitPos.y, "pixel", {
      tint: [0x2b8bff, 0x39d353, 0xa855f7, 0xf97316, 0xec4899, 0x14b8a6, 0xffd44d],
      speed: { min: 60, max: 180 },
      scale: { start: 1.4, end: 0 },
      lifespan: 900,
      quantity: 32,
      emitting: false
    });
    emitter.setDepth(5200);
    emitter.explode(32);

    this.time.delayedCall(650, () => {
      this.scene.stop("HudScene");
      this.scene.start("VictoryScene", {
        playerId: this.playerId,
        selectedIndex: this.selectedIndex,
        timeSec: Math.round(this.elapsedSec),
        friendsMet: this.friendsTalked.size,
        totalFriends: this.npcs.length,
        starsCollected: this.starsCollected,
        totalStars: this.stars.length
      });
    });
  }

  _hudState() {
    return {
      timeSec: this.elapsedSec,
      friendsMet: this.friendsTalked.size,
      totalFriends: this.npcs.length,
      starsCollected: this.starsCollected,
      totalStars: this.stars.length,
      hearts: this.hearts,
      maxHearts: this.maxHearts,
      playerX: this.player?.x || this.spawnPos.x,
      playerY: this.player?.y || this.spawnPos.y,
      worldW: this.worldW,
      worldH: this.worldH,
      exitX: this.exitPos.x,
      exitY: this.exitPos.y,
      muted: window.SoundFX.isMuted(),
      npcs: this.npcs.map((n) => ({
        x: n.x,
        y: n.y,
        color: n.char.colorNum,
        met: this.friendsTalked.has(n.char.id)
      })),
      slimes: this.slimes.map((s) => ({ x: s.sprite.x, y: s.sprite.y })),
      stars: this.stars.filter((s) => s.active).map((s) => ({ x: s.x, y: s.y }))
    };
  }

  update(time, delta) {
    if (this.finished) return;

    const dt = delta / 1000;
    const talking = window.DialogueBox.isOpen();

    if (!talking) {
      this.elapsedSec += dt;
    }

    // Float collectibles snapped to integer pixels so the star stays razor-sharp!
    for (const s of this.stars) {
      if (s.active) {
        s.y = Math.round(s._baseY + Math.sin(time * 0.005 + s._phase) * 3);
        s.body.y = s.y - 9;
      }
    }

    // Update patrolling slimes (pause softly during dialogue so they don't cheap-shot while reading!)
    for (const sl of this.slimes) {
      if (!talking) {
        const tx = sl.dir === 1 ? sl.ex : sl.sx;
        const ty = sl.dir === 1 ? sl.ey : sl.sy;
        const dx = tx - sl.sprite.x;
        const dy = ty - sl.sprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 3) {
          sl.dir *= -1;
        } else {
          sl.sprite.x += (dx / dist) * sl.speed * dt;
          sl.sprite.y += (dy / dist) * sl.speed * dt;
          if (Math.abs(dx) > 1) sl.sprite.setFlipX(dx < 0);
        }
      }
      sl.sprite.setDepth(sl.sprite.y + 2);
      sl.shadow.setPosition(sl.sprite.x, sl.sprite.y + 5);
      sl.shadow.setDepth(sl.sprite.y - 1);
    }

    // Update timed bramble vine traps (cycle = 4.2s: 2.2s safe, 0.85s warn, 1.15s active)
    const cycleMs = 4200;
    for (const t of this.traps) {
      const phase = (time + t.phaseOffset) % cycleMs;
      const nextState = phase < 2200 ? "safe" : phase < 3050 ? "warn" : "active";
      if (nextState !== t.state) {
        t.state = nextState;
        t.sprite.setTexture(`trap-${nextState}`);
      }
      if (nextState === "warn") {
        t.sprite.x = Math.round(t.x + (Math.sin(time * 0.06) > 0 ? 1 : -1));
      } else {
        t.sprite.x = t.x;
      }
      if (!talking && nextState === "active") {
        const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y - 4, t.x, t.y);
        if (dist < 17) {
          this._damagePlayer(t.x, t.y, "Ouch! Bramble vines!");
        }
      }
    }

    // Invincibility blink visual
    if (time < this.invulnUntil) {
      this.player.setAlpha(Math.floor(time / 85) % 2 === 0 ? 0.45 : 1);
    } else if (this.player.alpha !== 1) {
      this.player.setAlpha(1);
    }

    // Check sticky mud puddle slowdown
    let inMud = false;
    for (const m of this.mudTiles) {
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y - 4, m.x, m.y) < m.r) {
        inMud = true;
        break;
      }
    }

    // Player Movement (knockback takes brief priority; otherwise smooth normalized diagonals)
    let vx = 0;
    let vy = 0;
    if (this.knockTimer > 0) {
      this.knockTimer -= dt;
      this.player.setVelocity(this.knockVx, this.knockVy);
    } else {
      if (!talking) {
        if (this.cursors.left.isDown || this.keys.A.isDown || this.touchDir.left) vx -= 1;
        if (this.cursors.right.isDown || this.keys.D.isDown || this.touchDir.right) vx += 1;
        if (this.cursors.up.isDown || this.keys.W.isDown || this.touchDir.up) vy -= 1;
        if (this.cursors.down.isDown || this.keys.S.isDown || this.touchDir.down) vy += 1;
      }

      const speed = inMud ? 84 : 152;
      if (vx !== 0 || vy !== 0) {
        const len = Math.hypot(vx, vy);
        vx = (vx / len) * speed;
        vy = (vy / len) * speed;
        this.player.setVelocity(vx, vy);

        // Update facing direction (prefer horizontal on exact diagonal ties so Right/Left feel snappy!)
        if (Math.abs(vx) >= Math.abs(vy)) {
          this.facing = vx < 0 ? "left" : "right";
        } else {
          this.facing = vy < 0 ? "up" : "down";
        }
        this.player.play(`${this.playerId}-walk-${this.facing}`, true);

        if (inMud) {
          this.mudTimer += dt;
          if (this.mudTimer >= 0.34) {
            this.mudTimer = 0;
            window.SoundFX.mudSquish();
            this._spawnFloatingFx(this.player.x, this.player.y - 8, "•", "#915f40");
          }
        } else {
          this.stepTimer += dt;
          if (this.stepTimer >= 0.28) {
            this.stepTimer = 0;
            window.SoundFX.step();
          }
        }
      } else {
        this.player.setVelocity(0, 0);
        this.player.play(`${this.playerId}-idle-${this.facing}`, true);
        this.stepTimer = 0.18;
      }
    }

    // Y-sort player & keep shadow grounded
    this.player.setDepth(this.player.y);
    this.playerShadow.setPosition(this.player.x, this.player.y - 2);
    this.playerShadow.setDepth(this.player.y - 2);

    // Find nearest friend within interaction radius
    let nearest = null;
    let minDist = 60;
    if (!talking) {
      for (const npc of this.npcs) {
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y);
        if (d < minDist) {
          minDist = d;
          nearest = npc;
        }
      }
    }
    this.activeNpc = nearest;
    if (nearest) {
      this.promptContainer.setVisible(true);
      this.promptContainer.setPosition(nearest.x, nearest.y - 68 + Math.sin(time * 0.008) * 3);
    } else {
      this.promptContainer.setVisible(false);
    }

    // Check Exit Portal arrival!
    const distExit = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.exitPos.x, this.exitPos.y);
    if (distExit < 24) {
      this._triggerExitVictory();
      return;
    }

    // Sync HUD & Mini-Map cleanly
    this.events.emit("hud-update", this._hudState());
  }
}
