/**
 * Modular Dialogue & Group Inside-Joke System for Maze Buddies.
 *
 * Easy to expand:
 *  - Add new group puns to `SHARED_INSIDE_JOKES` (automatically distributed across ALL NPCs).
 *  - Add new character lines to `CHARACTER_DIALOGUES[id]`.
 *  - Pavan and Bhaggi are intentionally kept flexible/open-ended so you can customize them anytime.
 */
window.SHARED_INSIDE_JOKES = [
  {
    topic: "pointer-leshindi",
    text: "Arey yaar, code debug chestunte sudden ga... pointer leshindi bro! Null lo pedite crash aipotadi!",
    expr: "cheeky",
    anim: "joke-pop",
    fxLabel: "?!",
    tag: "Group Joke"
  },
  {
    topic: "pointer-leshindi",
    text: "Sir asked 'Memory leak enduku ayyindi?' — mememo 'Sir, pointer leshindi, address marchipoyindi' annam.",
    expr: "shock",
    anim: "joke-pop",
    fxLabel: "!!",
    tag: "Group Joke"
  },
  {
    topic: "bubble-sort",
    text: "Life lo emi lekapoina okay, kaani exam hall lo pakkodi paper chusi bubble sort chestunte ah kick-e veru!",
    expr: "cheeky",
    anim: "joke-pop",
    fxLabel: "oO",
    tag: "Group Joke"
  },
  {
    topic: "bubble-sort",
    text: "O(n^2) ani thelusu... ayina mellaga rub chesi adjust chestam. Full bubble sort vibes only.",
    expr: "laugh",
    anim: "joke-pop",
    fxLabel: "O(n²)",
    tag: "Group Joke"
  },
  {
    topic: "recursion",
    text: "Maze lo exit kosam vethukutunnava? First ah thought ni ardam cheskodaniki recursion vadali — base case lekapothe infinite loop-e!",
    expr: "deadpan",
    anim: "joke-pop",
    fxLabel: "∞",
    tag: "Group Joke"
  },
  {
    topic: "recursion",
    text: "Naaku ardham kaaledu ante nenu malli chepta: 'Recursion ardham kavalante first recursion ardham kaavali.' Simple!",
    expr: "cheeky",
    anim: "joke-pop",
    fxLabel: "↺",
    tag: "Group Joke"
  },
  {
    topic: "overriding",
    text: "Bro plan vesadu, kaani last minute lo vachi overriding chesadu. Parent class ki respect-e ledu ikkada!",
    expr: "laugh",
    anim: "joke-pop",
    fxLabel: "⚡",
    tag: "Group Joke"
  },
  {
    topic: "overriding",
    text: "Same function name, kaani mood batti behaviour totally change — pure overriding energy bro.",
    expr: "cheeky",
    anim: "joke-pop",
    fxLabel: "?!",
    tag: "Group Joke"
  },
  {
    topic: "overloading",
    text: "Oke saari assignment, viva, movie, canteen... brain overloading ayyi stack overflow aipotundi ra!",
    expr: "shock",
    anim: "joke-pop",
    fxLabel: "MAX",
    tag: "Group Joke"
  },
  {
    topic: "overloading",
    text: "Same person, different parameters! Intlo okala, friends mundu okala — textbook overloading anna.",
    expr: "laugh",
    anim: "joke-pop",
    fxLabel: "++",
    tag: "Group Joke"
  }
];

window.CHARACTER_DIALOGUES = {
  sriki: {
    intro: [
      {
        text: "Navy mama navy mama dengamaku. ...Bro, aa rhyme gurthunda? Maze lo kuda mind lo ade tirugutundi!",
        expr: "cheeky",
        anim: "rhyme-wiggle",
        fxLabel: "♪"
      },
      {
        text: "Anyway, ee maze easy bro 😎 Wooden bridge daati east side vellipo — exit akkade!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "★"
      }
    ],
    rhyme: [
      {
        text: "Navy mama navy mama dengamaku! Classic never dies bro.",
        expr: "cheeky",
        anim: "rhyme-wiggle",
        fxLabel: "♪"
      },
      {
        text: "Wait wait... *clears throat* Navy mama navy mama dengamaku! Okay ipudu veldam.",
        expr: "laugh",
        anim: "rhyme-wiggle",
        fxLabel: "♫"
      },
      {
        text: "Shhh, golden rule of this maze: Navy mama navy mama dengamaku.",
        expr: "deadpan",
        anim: "rhyme-wiggle",
        fxLabel: "!"
      },
      {
        text: "Oka chinna reminder matrame — Navy mama navy mama dengamaku!",
        expr: "cheeky",
        anim: "rhyme-wiggle",
        fxLabel: "♪"
      }
    ],
    regular: [
      {
        text: "Bro this maze is easy... annadi nene, kaani ipudu ee bush malli chusinattu undi!",
        expr: "laugh",
        anim: "bounce",
        fxLabel: "?"
      },
      {
        text: "1986 tee veskunna, speed ga potha anukunna... hedge wall ki guddheskunna.",
        expr: "deadpan",
        anim: "shake",
        fxLabel: "oops"
      },
      {
        text: "Aa golden stars anni collect cheyyi ra, lekapothe victory screen lo flexing thaggipotadi!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "★"
      },
      {
        text: "Left-u right-u kaadu, east direction lo pothu undu — exit akkada glow avutundi.",
        expr: "default",
        anim: "bounce",
        fxLabel: "→"
      }
    ],
    surprise: [
      {
        text: "OHH malli vachava?! Sarle, one more time chorus: Navy mama navy mama dengamaku!!",
        expr: "surprise",
        anim: "rhyme-wiggle",
        fxLabel: "!!"
      },
      {
        text: "Plot twist: Nuvvu exit kosam kaadu, naa rhymes vinadanike tirugutunnav kadha?!",
        expr: "cheeky",
        anim: "surprise-jump",
        fxLabel: "👀"
      }
    ]
  },

  teja: {
    intro: [
      {
        text: "Just another day in the maze... kani mood vachindi bro — cue 'Saami Saami' from Pushpa!",
        expr: "dance",
        anim: "saami-dance",
        fxLabel: "♪ Saami!"
      },
      {
        text: "Hook step vesthu vellipo, aa glowing golden exit east lo wait chestundi!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "★"
      }
    ],
    dance: [
      {
        text: "'Saami Saami' vibes on! Shades teeyanu, step aapanu — full Pushpa energy!",
        expr: "dance",
        anim: "saami-dance",
        fxLabel: "♫"
      },
      {
        text: "Bore kodithe em undi bro, oka chinna 'Saami Saami' step vesi refresh avvu!",
        expr: "dance",
        anim: "saami-dance",
        fxLabel: "♪"
      },
      {
        text: "Hedge walls anni mass background dancer la unnayi — 'Saami Saami' mode ON!",
        expr: "dance",
        anim: "saami-dance",
        fxLabel: "♫"
      }
    ],
    regular: [
      {
        text: "Ee sunglasses maze lo kuda style kosame bro. Aesthetics first, exit second.",
        expr: "chill",
        anim: "bounce",
        fxLabel: "✦"
      },
      {
        text: "Arey yaar, nuvvu sprint cheyyadam chusi naa knees tired ayyayi. Relax ga veldam.",
        expr: "laugh",
        anim: "bounce",
        fxLabel: "~"
      },
      {
        text: "Top-right mini-map chudu ra, golden ring pulse avthundi — direct ticket to victory.",
        expr: "default",
        anim: "bounce",
        fxLabel: "→"
      }
    ],
    surprise: [
      {
        text: "WAIT — encore kavala?! *strikes pose* 'Saami Saami' second round start!!",
        expr: "surprise",
        anim: "saami-dance",
        fxLabel: "!! ♪"
      },
      {
        text: "Bro nuvvu naa fan club president aipoyava enti, enni sarlu vastav?! Respect.",
        expr: "laugh",
        anim: "surprise-jump",
        fxLabel: "★"
      }
    ]
  },

  deeks: {
    intro: [
      {
        text: "Practically... ee maze antha tension padadaniki em ledu bro. Chill maar, we got this!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "✦"
      },
      {
        text: "Practically, bore kodithe oka round 'Thillana Thillana' step vesi chudu — instant vibe!",
        expr: "dance",
        anim: "thillana-dance",
        fxLabel: "♪"
      }
    ],
    dance: [
      {
        text: "Practically... life lo konchem 'Thillana Thillana' groove undali bro! Watch this glide!",
        expr: "dance",
        anim: "thillana-dance",
        fxLabel: "♫"
      },
      {
        text: "Ok, practically speaker off lo undi, kaani mind lo 'Thillana Thillana' full blast nadustundi!",
        expr: "dance",
        anim: "thillana-dance",
        fxLabel: "♪"
      },
      {
        text: "Arey smooth ga step veyyi — 'Thillana Thillana' beats tho maze kuda dance chestundi.",
        expr: "dance",
        anim: "thillana-dance",
        fxLabel: "♫"
      }
    ],
    regular: [
      {
        text: "Practically, shortcuts kante friends tho matladadam-e best part ee game lo.",
        expr: "chill",
        anim: "bounce",
        fxLabel: "~"
      },
      {
        text: "Practically cheppalante... east corner lo oka golden arch undi. Walk in, confetti free!",
        expr: "deadpan",
        anim: "bounce",
        fxLabel: "→"
      },
      {
        text: "Practically nenu lost avvaledu bro, just scenic route explore chestunna.",
        expr: "cheeky",
        anim: "bounce",
        fxLabel: "?"
      },
      {
        text: "Practically... aa pond daggarlo kasepu kurchovali anipistundi, kaani nuvvu exit vellu!",
        expr: "default",
        anim: "bounce",
        fxLabel: "✦"
      }
    ],
    surprise: [
      {
        text: "Practically... nuvvu malli vastavani naaku mundhe telusu! Free 'Thillana Thillana' bonus step!",
        expr: "surprise",
        anim: "thillana-dance",
        fxLabel: "!! ♪"
      },
      {
        text: "Hold on... practically idi mana 3rd meeting today. Attendance mark cheyyala?",
        expr: "deadpan",
        anim: "surprise-jump",
        fxLabel: "👀"
      }
    ]
  },

  // Intentionally flexible / open-ended lines for Pavan (easy to customize later!)
  pavan: {
    intro: [
      {
        text: "Areee yaar, again?! Sare sare, maze lo kalisam — exit kanipisthe cheppu bro!",
        expr: "laugh",
        anim: "bounce",
        fxLabel: "!"
      },
      {
        text: "Andaritho oka hi cheppukoni vellipo, super chill untadi.",
        expr: "default",
        anim: "bounce",
        fxLabel: "✦"
      }
    ],
    regular: [
      {
        text: "Maze lo walk chestunte evening college canteen stroll la anipistundi ra!",
        expr: "default",
        anim: "bounce",
        fxLabel: "~"
      },
      {
        text: "Koncham right side try cheyyi, akkada paths open ga unnayi.",
        expr: "default",
        anim: "bounce",
        fxLabel: "→"
      },
      {
        text: "Golden stars kanipisthunnaya? Collect chesthe score card baaguntadi!",
        expr: "laugh",
        anim: "bounce",
        fxLabel: "★"
      },
      {
        text: "Wait a second... mana gang lo okkadu kuda map chudakunda direct pothada?",
        expr: "cheeky",
        anim: "bounce",
        fxLabel: "?"
      }
    ],
    surprise: [
      {
        text: "Ey malli vachava! Break teeskuntunnava leda daari marchipoyava?",
        expr: "surprise",
        anim: "surprise-jump",
        fxLabel: "!!"
      },
      {
        text: "Heh, inka ikkade tirugutunnam ante tea order cheyyalsinde bro!",
        expr: "laugh",
        anim: "surprise-jump",
        fxLabel: "☕"
      }
    ]
  },

  // Intentionally flexible / open-ended lines for Bhaggi (easy to customize later!)
  bhaggi: {
    intro: [
      {
        text: "Plan banate hain? (again) First exit vethukudama leda andarni kaludama?",
        expr: "default",
        anim: "bounce",
        fxLabel: "!"
      },
      {
        text: "Mini-map lo golden ring undi chudu — easy ga vellipovachu.",
        expr: "chill",
        anim: "bounce",
        fxLabel: "→"
      }
    ],
    regular: [
      {
        text: "Sare oka chinna update: east corridor side path clearly exit ki pothundi.",
        expr: "default",
        anim: "bounce",
        fxLabel: "→"
      },
      {
        text: "Intha colorful garden maze chustunte photos teeskovaali anipistundi bro!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "✦"
      },
      {
        text: "Friends andaru spread out ayyi unnaru — E press chesi everyone ki hi cheppu.",
        expr: "default",
        anim: "bounce",
        fxLabel: "★"
      },
      {
        text: "Ee plan pakka workout avtundi... hopefully ee sari confuse avvakunda!",
        expr: "cheeky",
        anim: "bounce",
        fxLabel: "?"
      }
    ],
    surprise: [
      {
        text: "Oho revisit aa? Plan v2.0: ee sari straight ga exit ki veldam!",
        expr: "surprise",
        anim: "surprise-jump",
        fxLabel: "!!"
      },
      {
        text: "Wait... same spot lo second time! Deja vu kaadu, maze game energy bro.",
        expr: "laugh",
        anim: "surprise-jump",
        fxLabel: "👀"
      }
    ]
  },

  // Rohan when appearing as an NPC (when player chooses one of the other 5!)
  rohan: {
    intro: [
      {
        text: "Let's find the exit... bro lanterns ni follow aithe easy ga golden gate dorukutundi!",
        expr: "default",
        anim: "bounce",
        fxLabel: "!"
      },
      {
        text: "Kaani velladaniki mundu gang lo andaritho okasari maatladithe full mazaa!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "★"
      }
    ],
    regular: [
      {
        text: "Wooden bridge cross ayyava? Akkadnundi east turn teesukunte super close.",
        expr: "default",
        anim: "bounce",
        fxLabel: "→"
      },
      {
        text: "Aa stars ani corner alcoves lo pettaru — collect chesthe top rank vastadi!",
        expr: "chill",
        anim: "bounce",
        fxLabel: "★"
      },
      {
        text: "Ee hedges konchem confusing unnayi kaani top-right mini-map save chestadi bro.",
        expr: "laugh",
        anim: "bounce",
        fxLabel: "~"
      }
    ],
    surprise: [
      {
        text: "Ey malli hello! Maze escape chestama leda ikkade gossip start cheddama?",
        expr: "surprise",
        anim: "surprise-jump",
        fxLabel: "!!"
      },
      {
        text: "Wait a second... naa daggariki inko round vachava? Golden exit ni miss avvaku bro!",
        expr: "cheeky",
        anim: "surprise-jump",
        fxLabel: "👀"
      }
    ]
  }
};

/**
 * Smart dialogue picker with:
 * - Per-character shuffle bags (never repeats the exact same line back-to-back)
 * - Global shared inside-joke shuffle bag (randomly distributed across all NPCs)
 * - Recurring rhyme support for Sriki
 * - Occasional surprise dialogues on revisits
 */
window.DialogueManager = (function () {
  const npcBags = {};
  const lastPicked = {};
  let jokeBag = [];
  let lastJokeText = null;
  let surpriseSeen = {};

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function drawFromBag(bagKey, pool, avoidText = null) {
    if (!pool || pool.length === 0) return null;
    if (!npcBags[bagKey] || npcBags[bagKey].length === 0) {
      npcBags[bagKey] = shuffle(pool);
      // Avoid immediate back-to-back repeat across reshuffle
      if (
        npcBags[bagKey].length > 1 &&
        (npcBags[bagKey][npcBags[bagKey].length - 1].text === lastPicked[bagKey] ||
          npcBags[bagKey][npcBags[bagKey].length - 1].text === avoidText)
      ) {
        const swap = npcBags[bagKey].pop();
        npcBags[bagKey].unshift(swap);
      }
    }
    if (
      npcBags[bagKey].length > 1 &&
      avoidText &&
      npcBags[bagKey][npcBags[bagKey].length - 1].text === avoidText
    ) {
      const swap = npcBags[bagKey].pop();
      npcBags[bagKey].unshift(swap);
    }
    const item = npcBags[bagKey].pop();
    lastPicked[bagKey] = item.text;
    return { ...item };
  }

  function drawSharedJoke(avoidText = null) {
    const pool = window.SHARED_INSIDE_JOKES;
    if (!pool || pool.length === 0) return null;
    if (jokeBag.length === 0) {
      jokeBag = shuffle(pool);
      if (
        jokeBag.length > 1 &&
        (jokeBag[jokeBag.length - 1].text === lastJokeText ||
          jokeBag[jokeBag.length - 1].text === avoidText)
      ) {
        const swap = jokeBag.pop();
        jokeBag.unshift(swap);
      }
    }
    if (jokeBag.length > 1 && avoidText && jokeBag[jokeBag.length - 1].text === avoidText) {
      const swap = jokeBag.pop();
      jokeBag.unshift(swap);
    }
    const joke = jokeBag.pop();
    lastJokeText = joke.text;
    return { ...joke, isJoke: true };
  }

  const lastLeadByChar = {};

  function remember(charId, lines) {
    if (lines && lines.length && lines[0]) {
      lastLeadByChar[charId] = lines[0].text;
    }
    return lines;
  }

  return {
    reset() {
      for (const k of Object.keys(npcBags)) delete npcBags[k];
      for (const k of Object.keys(lastPicked)) delete lastPicked[k];
      for (const k of Object.keys(lastLeadByChar)) delete lastLeadByChar[k];
      jokeBag = [];
      lastJokeText = null;
      surpriseSeen = {};
    },

    /**
     * Picks a lively 1-2 line conversation array for the given NPC and visit count (0-based).
     */
    pickConversation(charId, visitCount) {
      const data = window.CHARACTER_DIALOGUES[charId];
      if (!data) {
        return [{ text: "Hey bro!", expr: "default", anim: "bounce", fxLabel: "!" }];
      }

      const prevLead = lastLeadByChar[charId] || null;

      // First visit: showcase character's signature intro
      if (visitCount === 0 && data.intro && data.intro.length) {
        return remember(charId, data.intro.map((l) => ({ ...l })));
      }

      // Revisit: occasional surprise dialogue (guaranteed once by visit 3 if not seen yet, else ~28% chance)
      if (data.surprise && data.surprise.length && visitCount >= 2) {
        const forceSurprise = !surpriseSeen[charId] && visitCount === 3;
        if (forceSurprise || Math.random() < 0.28) {
          surpriseSeen[charId] = true;
          const sLine = drawFromBag(`${charId}:surprise`, data.surprise, prevLead);
          if (sLine) {
            sLine.isSurprise = true;
            if (Math.random() < 0.35) {
              return remember(charId, [sLine, drawSharedJoke(sLine.text)].filter(Boolean));
            }
            return remember(charId, [sLine]);
          }
        }
      }

      // Sriki recurring rhyme check (~36% chance on any revisit!)
      if (charId === "sriki" && data.rhyme && data.rhyme.length && Math.random() < 0.36) {
        const rhymeLine = drawFromBag("sriki:rhyme", data.rhyme, prevLead);
        if (Math.random() < 0.4) {
          return remember(charId, [rhymeLine, drawSharedJoke(rhymeLine.text)].filter(Boolean));
        }
        return remember(charId, [rhymeLine]);
      }

      // Teja / Deeks playful song dance check (~38% chance on revisits!)
      if (data.dance && data.dance.length && Math.random() < 0.38) {
        const danceLine = drawFromBag(`${charId}:dance`, data.dance, prevLead);
        return remember(charId, [danceLine]);
      }

      // Random shared engineering inside joke (~42% chance on revisits across ALL NPCs!)
      if (Math.random() < 0.42) {
        const joke = drawSharedJoke(prevLead);
        if (joke) return remember(charId, [joke]);
      }

      // Standard varied line from character's shuffle bag
      const reg = drawFromBag(`${charId}:regular`, data.regular, prevLead);
      if (reg) {
        if (Math.random() < 0.22) {
          return remember(charId, [reg, drawSharedJoke(reg.text)].filter(Boolean));
        }
        return remember(charId, [reg]);
      }

      return [{ text: "Keep exploring — exit is waiting!", expr: "default", anim: "bounce" }];
    }
  };
})();
