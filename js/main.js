/**
 * Entry point for Maze Buddies (Phaser 3).
 * Uses pixelArt + roundPixels for razor-sharp retro rendering.
 */
window.addEventListener("DOMContentLoaded", () => {
  const config = {
    type: Phaser.AUTO,
    parent: "game-container",
    width: 960,
    height: 600,
    backgroundColor: "#1b132d",
    pixelArt: true,
    roundPixels: true,
    input: {
      activePointers: 3
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { y: 0 },
        debug: false
      }
    },
    scene: [BootScene, SelectScene, GameScene, HudScene, VictoryScene]
  };

  window.__MAZE_GAME__ = new Phaser.Game(config);
});
