/**
 * Hand-crafted colourful top-down maze map (27 cols x 19 rows, 32x32 tiles = 864x608 px).
 *
 * Legend:
 *   '#' = Hedge wall (solid, auto-picks 3D front face vs leafy top!)
 *   'B' = Stone border wall (outer edge, auto-picks 3D front face!)
 *   '.' = Warm cream cobblestone path (walkable)
 *   ',' = Lush sunlit grass (walkable)
 *   'f' = Flower grass (walkable)
 *   'm' = Mushroom grass (walkable)
 *   'P' = Purple checkerboard Spawn Plaza (walkable — nod to reference sheet!)
 *   'W' = Sparkle pond water (solid scenic landmark!)
 *   '=' = Wooden bridge over pond (walkable)
 *   'S' = Player Spawn point (walkable)
 *   'E' = Golden Exit Portal (walkable — goal!)
 *   '*' = Golden Star collectible alcove (walkable)
 *   '1'..'5' = NPC friend spawn slots (all 5 non-selected friends!)
 *   's' = Star floor mosaic (walkable landmark)
 */
window.MAZE_DATA = {
  tileSize: 32,
  layout: [
    "BBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "B*..#.....f...*.....f....*B",
    "B.#.#.###.###.#.###.###.#.B",
    "B.#1..#.....#.#...#...#.#.B",
    "B.#####.###.#.###.###.#.#.B",
    "B...,...#...#...2.....#...B",
    "B.###.#.#.#.###.###.#.###.B",
    "B.f...#...#.*...#...#...#.B",
    "B.#.###.###.###.#.#####.#.B",
    "B.#...#...W=W...#...3.#...B",
    "B.###.#...W=W...###.#.###.B",
    "B...#...#.,.,.#...#.#...#.B",
    "B.#.###.###.###.#.#.###.#.B",
    "B.#4..#...s...#.#.#...#..EB",
    "B.#####.#####.#.#.###.#####",
    "B.PP..#...*...#.....#...*.B",
    "B.PSP.###.###.#####.###.#.B",
    "B.PP..,...m.,...5...,...,.B",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBB"
  ],
  // Decorative props rendered cleanly with Y-sorting (non-blocking unless specified)
  props: [
    // Lanterns framing Spawn Plaza
    { tx: 1, ty: 14, tile: 16, solid: false },
    { tx: 5, ty: 14, tile: 16, solid: false },
    // Signpost pointing east/north from Spawn Plaza (non-blocking so you can glide right out!)
    { tx: 5, ty: 16, tile: 17, solid: false },
    // Scenic lanterns around the central pond bridge
    { tx: 9, ty: 8, tile: 16, solid: false },
    { tx: 13, ty: 8, tile: 16, solid: false },
    // Crates & bushes for cozy detail
    { tx: 3, ty: 5, tile: 14, solid: false },
    { tx: 10, ty: 11, tile: 14, solid: false },
    { tx: 18, ty: 1, tile: 14, solid: false },
    { tx: 12, ty: 17, tile: 14, solid: false },
    { tx: 22, ty: 17, tile: 14, solid: false },
    { tx: 2, ty: 11, tile: 15, solid: false },
    { tx: 24, ty: 5, tile: 15, solid: false },
    // Exit sanctuary lanterns
    { tx: 24, ty: 12, tile: 16, solid: false },
    { tx: 24, ty: 14, tile: 16, solid: false }
  ],
  // Fun, fair obstacles placed on verified open tiles (never blocking spawn, NPCs, stars, or exit!)
  obstacles: {
    // Bouncy grumpy garden slimes patrolling back & forth
    slimes: [
      { tx: 5, ty: 1, endTx: 12, endTy: 1, speed: 68 },   // North corridor
      { tx: 1, ty: 5, endTx: 1, endTy: 9, speed: 62 },     // West express path
      { tx: 25, ty: 3, endTx: 25, endTy: 8, speed: 74 },   // East express path
      { tx: 15, ty: 15, endTx: 19, endTy: 15, speed: 66 }, // South-east shortcut
      { tx: 7, ty: 7, endTx: 9, endTy: 7, speed: 58 }      // West-mid garden lane
    ],
    // Timed pop-up bramble vine traps (safe -> orange warning -> thorny active)
    traps: [
      { tx: 9, ty: 3, phaseOffset: 0 },
      { tx: 19, ty: 5, phaseOffset: 900 },
      { tx: 11, ty: 13, phaseOffset: 1500 },
      { tx: 20, ty: 13, phaseOffset: 400 },
      { tx: 9, ty: 17, phaseOffset: 1100 },
      { tx: 20, ty: 17, phaseOffset: 200 }
    ],
    // Sticky mud puddles (slows player down with splash puffs, zero damage)
    mud: [
      { tx: 4, ty: 5 },
      { tx: 5, ty: 5 },
      { tx: 11, ty: 11 },
      { tx: 12, ty: 11 },
      { tx: 13, ty: 17 }
    ]
  },
  objectiveText: "Find the Golden Exit!"
};
