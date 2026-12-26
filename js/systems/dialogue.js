/**
 * Retro pixel-art RPG dialogue overlay controller.
 * Displays the friend's portrait, colored name badge, animated facial-expression badge,
 * floating music notes for dance lines, and typewriter text.
 */
window.DialogueBox = (function () {
  const elBox = document.getElementById("dialogue-box");
  const elPortraitWrap = document.getElementById("dialogue-portrait-wrap");
  const elPortrait = document.getElementById("dialogue-portrait");
  const elExpr = document.getElementById("dialogue-expr");
  const elNotes = document.getElementById("dialogue-notes");
  const elBadge = document.getElementById("dialogue-name-badge");
  const elTag = document.getElementById("dialogue-tag");
  const elText = document.getElementById("dialogue-text");
  const elHint = document.getElementById("dialogue-hint");

  const EXPR_EMOJI = {
    default: "",
    cheeky: "😏",
    dance: "💃",
    laugh: "😂",
    deadpan: "🤨",
    shock: "🤯",
    surprise: "👀",
    chill: "😎"
  };

  let isOpen = false;
  let typingTimer = null;
  let fullText = "";
  let charIndex = 0;
  let currentPitch = 300;
  let currentChar = null;
  let onCloseCallback = null;
  let onLineCallback = null;
  let lineQueue = [];
  let lineIdx = 0;

  function clearTyping() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }

  function normalizeLine(entry) {
    if (typeof entry === "string") {
      return { text: entry, expr: "default", anim: "bounce" };
    }
    return {
      text: entry.text || "",
      expr: entry.expr || "default",
      anim: entry.anim || "bounce",
      fxLabel: entry.fxLabel || "",
      tag: entry.tag || "",
      isJoke: Boolean(entry.isJoke),
      isSurprise: Boolean(entry.isSurprise)
    };
  }

  function applyExpression(line) {
    const expr = line.expr || "default";
    elPortraitWrap.className = "";
    elBox.classList.remove(
      "expr-default",
      "expr-cheeky",
      "expr-dance",
      "expr-laugh",
      "expr-deadpan",
      "expr-shock",
      "expr-surprise",
      "expr-chill"
    );
    // Restart animation cleanly
    void elPortraitWrap.offsetWidth;
    elBox.classList.add(`expr-${expr}`);
    elPortraitWrap.classList.add(`anim-${expr}`);

    const icon = EXPR_EMOJI[expr] || "";
    if (icon) {
      elExpr.textContent = icon;
      elExpr.classList.remove("hidden");
    } else {
      elExpr.classList.add("hidden");
    }

    if (expr === "dance") {
      elNotes.classList.remove("hidden");
    } else {
      elNotes.classList.add("hidden");
    }

    // Tag priority: Inside-Joke badge -> Surprise badge -> character default tag
    if (line.isJoke) {
      elTag.textContent = "★ Inside Joke";
      elTag.classList.add("tag-highlight");
    } else if (line.isSurprise) {
      elTag.textContent = "⚡ Surprise Revisit!";
      elTag.classList.add("tag-highlight");
    } else {
      elTag.textContent = line.tag || (currentChar?.tag ?? "");
      elTag.classList.remove("tag-highlight");
    }
  }

  function showLine(entry) {
    clearTyping();
    const line = normalizeLine(entry);
    fullText = line.text;
    charIndex = 0;
    elText.textContent = "";

    applyExpression(line);

    // Stop any previous dance audio before starting the next line
    window.SoundFX.stopClip();

    // Line-specific playful SFX / audio clips
    if (line.anim === "saami-dance") {
      window.SoundFX.playDanceClip("assets/audio/teja-dance.mp3", "saami", 0.65);
    } else if (line.anim === "thillana-dance") {
      window.SoundFX.playDanceClip("assets/audio/deeks-dance.mp3", "thillana", 0.65);
    } else if (line.anim === "rhyme-wiggle") {
      window.SoundFX.rhymeWiggle();
    } else if (line.isSurprise) {
      window.SoundFX.surprisePing();
    } else if (line.isJoke) {
      window.SoundFX.jokeRimshot();
    } else if (lineIdx > 0) {
      window.SoundFX.talkBlip(currentPitch * 1.12);
    }

    if (onLineCallback) {
      onLineCallback(line, lineIdx);
    }

    const hasMore = lineIdx < lineQueue.length - 1;
    elHint.innerHTML = hasMore
      ? "Press <strong>E</strong> / <strong>SPACE</strong> for next &rsaquo;"
      : "Press <strong>E</strong> / <strong>SPACE</strong> or click to close";

    typingTimer = setInterval(() => {
      charIndex += 1;
      elText.textContent = fullText.slice(0, charIndex);
      if (charIndex % 3 === 1 && !window.SoundFX.isClipPlaying()) {
        window.SoundFX.talkBlip(currentPitch);
      }
      if (charIndex >= fullText.length) {
        clearTyping();
      }
    }, 21);
  }

  function close() {
    clearTyping();
    window.SoundFX.stopClip();
    isOpen = false;
    elBox.classList.add("hidden");
    const cb = onCloseCallback;
    onCloseCallback = null;
    onLineCallback = null;
    if (cb) cb();
  }

  function advance() {
    if (!isOpen) return;
    if (charIndex < fullText.length) {
      clearTyping();
      charIndex = fullText.length;
      elText.textContent = fullText;
      return;
    }
    if (lineIdx < lineQueue.length - 1) {
      lineIdx += 1;
      showLine(lineQueue[lineIdx]);
      return;
    }
    close();
  }

  elBox.addEventListener("click", (e) => {
    e.stopPropagation();
    advance();
  });

  return {
    isOpen() {
      return isOpen;
    },
    open(character, lines, onClose, onLine) {
      lineQueue = Array.isArray(lines) && lines.length ? lines : [character.quote];
      lineIdx = 0;
      currentChar = character;
      currentPitch = character.voicePitch || 300;
      onCloseCallback = typeof onClose === "function" ? onClose : null;
      onLineCallback = typeof onLine === "function" ? onLine : null;

      elBox.style.setProperty("--dlg-accent", character.color);
      elPortrait.src = `assets/portraits/${character.id}.png`;
      elPortrait.alt = character.name;
      elBadge.textContent = character.name;
      elTag.textContent = character.tag || "";

      isOpen = true;
      elBox.classList.remove("hidden");
      window.SoundFX.npcOpen(currentPitch);
      showLine(lineQueue[0]);
    },
    advance,
    forceClose() {
      if (isOpen) {
        onCloseCallback = null;
        onLineCallback = null;
        close();
      }
    }
  };
})();
