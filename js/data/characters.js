/**
 * Character definitions for all 6 friends based directly on the uploaded reference image.
 * Easy to expand: add new lines to `dialogues` or adjust colors/voice pitch here.
 */
window.CHARACTERS = [
  {
    id: "rohan",
    name: "Rohan",
    tag: "The Pathfinder",
    color: "#2b8bff",
    colorNum: 0x2b8bff,
    badgeBg: "#1e78e8",
    voicePitch: 290,
    quote: "Let's find the exit...",
    dialogues: [
      "Let's find the exit...",
      "Check the cobblestone paths and follow the lanterns — the golden gate is northeast!",
      "Don't forget to say hi to everyone before we escape."
    ]
  },
  {
    id: "sriki",
    name: "Sriki",
    tag: "The Speedrunner",
    color: "#39d353",
    colorNum: 0x39d353,
    badgeBg: "#28b846",
    voicePitch: 360,
    quote: "Bro this maze is easy. 😎",
    dialogues: [
      "Bro this maze is easy. 😎",
      "Wait... did we pass this exact bush two minutes ago?",
      "If you spot a wooden bridge over the pond, keep heading east for the exit!"
    ]
  },
  {
    id: "teja",
    name: "Teja",
    tag: "The Cool One",
    color: "#a855f7",
    colorNum: 0xa855f7,
    badgeBg: "#9333ea",
    voicePitch: 225,
    quote: "Just another day... 😌",
    dialogues: [
      "Just another day... 😌",
      "Shades stay on even in a hedge maze. Priorities.",
      "Grab those glowing golden stars if you want bragging rights at the exit!"
    ]
  },
  {
    id: "pavan",
    name: "Pavan",
    tag: "Squad Member",
    color: "#f97316",
    colorNum: 0xf97316,
    badgeBg: "#ea6a0f",
    voicePitch: 330,
    quote: "Areee yaar, again?!",
    dialogues: [
      "Areee yaar, again?!",
      "Haha whoever designed these hedges really wanted us to get our steps in!",
      "Almost there bro — the golden exit arch glows bright up on the right!"
    ]
  },
  {
    id: "bhaggi",
    name: "Bhaggi",
    tag: "Squad Member",
    color: "#ec4899",
    colorNum: 0xec4899,
    badgeBg: "#db2777",
    voicePitch: 270,
    quote: "Plan banate hain? (again)",
    dialogues: [
      "Plan banate hain? (again)",
      "Step 1: Enter maze. Step 2: Lose track of time. Step 3: Celebrate at the exit!",
      "Let's check the mini-map and head for the golden exit!"
    ]
  },
  {
    id: "deeks",
    name: "Deeks",
    tag: "The Chill Vibe",
    color: "#14b8a6",
    colorNum: 0x14b8a6,
    badgeBg: "#0d9488",
    voicePitch: 250,
    quote: "Chill maar, we got this.",
    dialogues: [
      "Chill maar, we got this.",
      "No rush, enjoy the flowers, check the mini-map, and glide straight to the exit.",
      "We'll all meet up at the golden portal once you walk through!"
    ]
  }
];

window.CHARACTER_MAP = Object.fromEntries(
  window.CHARACTERS.map((ch) => [ch.id, ch])
);
