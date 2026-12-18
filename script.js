// ========== Constants ==========
const WIDTH = 800;
const HEIGHT = 450;
const FLOOR = 22;
const GAME_TIME = 60;
const START_LIVES = 3;
const MAX_LIVES = 5;
const SHIELD_TIME = 6;

// speed = pixels per second, spawn = seconds between obstacles
const LEVELS = {
  easy:   { speed: 170, spawn: 1.3,  sharks: false },
  medium: { speed: 240, spawn: 0.95, sharks: true },
  hard:   { speed: 310, spawn: 0.7,  sharks: true }
};

// size ranges, hit box insets [left, top, right, bottom] as fractions, movement
const ITEMS = {
  rock:   { w: [60, 90], h: [70, 140], hit: [0.22, 0.15, 0.22, 0] },
  mine:   { w: [46, 46], h: [46, 46],  hit: [0.2, 0.2, 0.2, 0.2], bob: 14, waveSpeed: 1.5 },
  jelly:  { w: [44, 44], h: [62, 62],  hit: [0.12, 0.05, 0.12, 0.25], bob: 40, waveSpeed: 2.2 },
  shark:  { w: [130, 130], h: [56, 56], hit: [0.08, 0.2, 0.08, 0.2], bob: 8, waveSpeed: 3, speedMul: 1.45, hunt: true },
  pearl:  { w: [30, 30], h: [30, 30],  hit: [0, 0, 0, 0] },
  shield: { w: [38, 38], h: [38, 38],  hit: [0, 0, 0, 0] },
  heart:  { w: [34, 34], h: [34, 34],  hit: [0, 0, 0, 0] }
};

// ========== SVG sprites (gradients are defined in index.html) ==========
const SPRITES = {
  sub: `<svg viewBox="0 0 110 60">
    <path d="M16 33 L5 14 L26 28Z" fill="#c98200"/>
    <path d="M16 43 L5 58 L28 46Z" fill="#c98200"/>
    <rect x="9" y="36" width="9" height="4" rx="2" fill="#8a6000"/>
    <g class="prop"><ellipse cx="8" cy="38" rx="3" ry="13" fill="#d7dee2"/></g>
    <rect x="62" y="3" width="4" height="10" fill="#b57500"/>
    <rect x="62" y="3" width="13" height="4" rx="2" fill="#b57500"/>
    <path d="M44 26 Q46 11 60 11 Q73 11 76 26Z" fill="url(#hullG)" stroke="#a36a00" stroke-width="1.5"/>
    <ellipse cx="58" cy="39" rx="47" ry="17" fill="url(#hullG)" stroke="#a36a00" stroke-width="1.5"/>
    <path d="M14 42 Q58 66 104 42 Q100 56 58 56 Q18 56 14 42Z" fill="rgba(120,60,0,.28)"/>
    <path d="M22 31 Q58 21 96 33" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#bdeaff" stroke="#8a5a00" stroke-width="2.2">
      <circle cx="40" cy="38" r="5.5"/><circle cx="58" cy="38" r="5.5"/><circle cx="76" cy="38" r="5.5"/>
    </g>
    <g fill="#fff" opacity=".85">
      <circle cx="38.5" cy="36.5" r="1.6"/><circle cx="56.5" cy="36.5" r="1.6"/><circle cx="74.5" cy="36.5" r="1.6"/>
    </g>
    <circle cx="102" cy="38" r="3" fill="#fffbd0"/>
  </svg>`,

  rock: `<svg viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d="M0 100 L8 55 L22 30 L35 38 L48 6 L62 28 L74 22 L88 52 L100 100Z" fill="url(#rockG)" stroke="#2b3036" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <path d="M48 6 L62 28 L56 62 L44 40Z" fill="rgba(255,255,255,.14)"/>
    <path d="M0 100 L8 55 L22 30 L30 62 L18 100Z" fill="rgba(0,0,0,.28)"/>
    <path d="M0 100 L100 100 L98 88 Q50 80 2 88Z" fill="#2f8a4f" opacity=".7"/>
  </svg>`,

  mine: `<svg viewBox="0 0 60 60">
    <path d="M30 30L57 30M30 30L49 49M30 30L30 57M30 30L11 49M30 30L3 30M30 30L11 11M30 30L30 3M30 30L49 11" stroke="#4d5258" stroke-width="5" stroke-linecap="round"/>
    <circle cx="30" cy="30" r="18" fill="url(#mineG)" stroke="#0b0d0f" stroke-width="2"/>
    <circle class="mineLight" cx="30" cy="30" r="5" fill="#ff3b3b"/>
    <circle cx="23" cy="22" r="3" fill="#fff" opacity=".3"/>
  </svg>`,

  jelly: `<svg viewBox="0 0 50 70">
    <g class="tent" stroke="#ff9be8" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M12 34Q8 46 13 56T12 68"/><path d="M21 36Q17 48 22 58T21 69"/>
      <path d="M30 36Q34 48 29 58T30 69"/><path d="M39 34Q43 46 38 56T39 68"/>
    </g>
    <path class="bell" d="M3 34Q3 4 25 4Q47 4 47 34Q25 41 3 34Z" fill="url(#jellyG)"/>
    <circle cx="18" cy="18" r="3.5" fill="#fff" opacity=".55"/>
  </svg>`,

  shark: `<svg viewBox="0 0 140 60">
    <path d="M2 32Q30 12 78 16L92 2L98 18Q120 22 138 6Q128 30 138 54Q116 40 96 40L100 56L82 42Q36 52 2 32Z" fill="url(#sharkG)" stroke="#27363f" stroke-width="1.5"/>
    <path d="M2 32Q36 52 82 42L96 40Q60 40 2 32Z" fill="#dfeaf0"/>
    <path d="M44 26L48 36M50 25L54 35M56 24L60 34" stroke="#2a3a45" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="20" cy="27" r="3" fill="#fff"/><circle cx="19" cy="27.5" r="1.6" fill="#111"/>
    <path d="M13 22L27 25" stroke="#27363f" stroke-width="2" stroke-linecap="round"/>
  </svg>`,

  pearl: `<svg viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="11" fill="url(#pearlG)"/>
    <path class="sparkle" d="M30 6L32 12L38 14L32 16L30 22L28 16L22 14L28 12Z" fill="#fff"/>
  </svg>`,

  shield: `<svg viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="18" fill="rgba(80,220,255,.28)" stroke="#5ee0ff" stroke-width="2"/>
    <path d="M20 8L31 12V21Q31 30 20 34Q9 30 9 21V12Z" fill="#5ee0ff" stroke="#fff" stroke-width="1.5"/>
  </svg>`,

  heart: `<svg viewBox="0 0 40 40">
    <path d="M20 35C3 23 6 7 14 7C18 7 20 10 20 12C20 10 22 7 26 7C34 7 37 23 20 35Z" fill="#ff4d6d" stroke="#fff" stroke-width="1.5"/>
    <ellipse cx="14" cy="14" rx="3" ry="2" fill="#fff" opacity=".6"/>
  </svg>`,

  fish: `<svg viewBox="0 0 30 16" width="30" height="16">
    <path d="M0 8Q10 0 20 8Q10 16 0 8ZM18 8L29 2L29 14Z" fill="#8fd3ff"/>
  </svg>`
};

// legend shown under the game: [sprite, name, note]
const LEGEND = [
  ["rock", "Rock", "Avoid"], ["mine", "Mine", "Avoid"], ["jelly", "Jellyfish", "Avoid"],
  ["shark", "Shark", "Avoid, it hunts you"], ["pearl", "Pearl", "+50, chain for combos"],
  ["shield", "Shield", "6 s protection"], ["heart", "Heart", "+1 life"]
];

// ========== DOM elements ==========
const $ = (id) => document.getElementById(id);
const gameWrapper = $("gameWrapper");
const gameArea = $("gameArea");
const submarine = $("submarine");
const subBody = $("subBody");
const message = $("message");
const startBtn = $("startBtn");
const pauseBtn = $("pauseBtn");
const difficulty = $("difficulty");
const soundBtn = $("soundBtn");

// ========== Game variables ==========
let state = "ready";            // ready, countdown, playing, paused, over
let sub = { x: 60, y: 200, w: 110, h: 60, vx: 0, vy: 0, speed: 300 };
let items = [];                 // obstacles and pickups
let keys = {};
let score, lives, pearls, combo, comboTimer, timeLeft;
let spawnTimer, pearlTimer, powerTimer, ambientTimer, trailTimer;
let safeTimer, shieldTimer, countdownTime, lastCount, flags;
let lastFrame = 0;
let bobClock = 0;
let soundOn = true;
let audio;
let highScore = loadHighScore();

// ========== Local Storage ==========
function loadHighScore() {
  try {
    return Number(localStorage.getItem("subHighScore")) || 0;
  } catch (error) {
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem("subHighScore", value);
  } catch (error) {
    // storage is blocked: the game still works
  }
}

// ========== Sound (generated with Web Audio, no files needed) ==========
function tone(freq, duration, type, slideTo, volume, delay) {
  if (!soundOn || !window.AudioContext) return;
  if (!audio) audio = new AudioContext();
  if (audio.state === "suspended") audio.resume();
  const t = audio.currentTime + (delay || 0);
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  gain.gain.setValueAtTime(volume || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration);
}

const SOUNDS = {
  count:     () => tone(520, 0.12, "square", 0, 0.06),
  go:        () => tone(780, 0.3, "square", 1040, 0.07),
  pearl:     () => { tone(880, 0.1, "sine", 0, 0.12); tone(1320, 0.18, "sine", 0, 0.12, 0.08); },
  power:     () => [500, 750, 1000].forEach((f, i) => tone(f, 0.15, "triangle", 0, 0.12, i * 0.09)),
  hit:       () => tone(220, 0.4, "sawtooth", 50, 0.16),
  shieldHit: () => tone(900, 0.15, "triangle", 300, 0.1),
  win:       () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, "triangle", 0, 0.12, i * 0.15)),
  lose:      () => [400, 330, 260, 180].forEach((f, i) => tone(f, 0.3, "sawtooth", 0, 0.09, i * 0.18))
};

function play(name) {
  SOUNDS[name]();
}

// ========== Small helpers ==========
function random(min, max) {
  return Math.random() * (max - min) + min;
}

function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;            // forces the browser to restart the animation
  element.classList.add(className);
}

// ========== Scenery (built once with loops) ==========
function buildScenery() {
  // light rays
  [60, 230, 420, 610].forEach((x, i) => {
    const ray = document.createElement("div");
    ray.className = "ray";
    ray.style.left = x + "px";
    ray.style.transform = "rotate(" + (12 + i * 3) + "deg)";
    ray.style.animationDelay = -i * 1.5 + "s";
    $("rays").appendChild(ray);
  });

  // kelp: two identical copies side by side so the strip scrolls without a gap
  for (let i = 0; i < 22; i++) {
    const x = i * 36 + random(0, 20);
    const height = random(35, 110);
    const delay = -random(0, 2);
    [0, WIDTH].forEach((offset) => {
      const blade = document.createElement("div");
      blade.className = "kelp";
      blade.style.cssText = "left:" + (x + offset) + "px;height:" + height + "px;animation-delay:" + delay + "s";
      $("kelp").appendChild(blade);
    });
  }

  // drifting plankton
  for (let i = 0; i < 36; i++) {
    const dot = document.createElement("div");
    const duration = random(10, 26);
    const size = random(1.5, 3.5);
    dot.className = "plank";
    dot.style.cssText = "top:" + random(0, HEIGHT) + "px;width:" + size + "px;height:" + size +
      "px;animation-duration:" + duration + "s;animation-delay:" + -random(0, duration) + "s";
    $("plankton").appendChild(dot);
  }

  // background fish
  for (let i = 0; i < 6; i++) {
    const fish = document.createElement("div");
    const duration = random(18, 36);
    fish.className = "fish";
    fish.innerHTML = SPRITES.fish;
    fish.style.cssText = "top:" + random(30, 300) + "px;animation-duration:" + duration +
      "s;animation-delay:" + -random(0, duration) + "s";
    $("fishes").appendChild(fish);
  }

  subBody.innerHTML = SPRITES.sub;

  // legend
  LEGEND.forEach(([type, name, note]) => {
    const entry = document.createElement("div");
    entry.className = "legend-item";
    const icon = document.createElement("span");
    icon.className = "icon " + type;
    icon.innerHTML = SPRITES[type];
    const text = document.createElement("span");
    text.innerHTML = "<b></b><small></small>";
    text.querySelector("b").textContent = name;
    text.querySelector("small").textContent = note;
    entry.append(icon, text);
    $("legend").appendChild(entry);
  });
}

// ========== Screen updates ==========
function updateLives() {
  const full = Math.min(lives, MAX_LIVES);
  $("lives").innerHTML = "<span>" + "&#9829;".repeat(full) + "</span><span class='off'>" +
    "&#9829;".repeat(Math.max(0, MAX_LIVES - full)) + "</span>";
}

function updateBoard() {
  $("score").textContent = Math.floor(score);
  $("highScore").textContent = highScore;
  $("pearls").textContent = pearls;
  $("time").textContent = Math.ceil(timeLeft);
  const bar = $("timeBar");
  bar.style.width = (timeLeft / GAME_TIME) * 100 + "%";
  bar.classList.toggle("low", timeLeft <= 10);

  const chip = $("powerup");
  if (shieldTimer > 0) {
    chip.textContent = "Shield " + Math.ceil(shieldTimer) + "s";
    chip.classList.remove("hidden");
  } else {
    chip.classList.add("hidden");
  }
}

function drawSubmarine() {
  const tilt = Math.max(-14, Math.min(14, sub.vy * 0.035));
  const bob = Math.sin(bobClock * 3) * 2;
  submarine.style.transform = "translate(" + sub.x + "px," + sub.y + "px)";
  subBody.style.transform = "translateY(" + bob + "px) rotate(" + tilt + "deg)";
}

function showMessage(title, text, hint, stars) {
  $("messageTitle").textContent = title;
  $("messageText").textContent = text;
  $("messageHint").textContent = hint || "";
  $("stars").textContent = stars || "";
  message.classList.remove("hidden");
}

function showBanner(text) {
  $("banner").textContent = text;
  restartAnimation($("banner"), "show");
}

function showCount(text) {
  $("countdown").textContent = text;
  restartAnimation($("countdown"), "show");
}

// ========== Particles and floating text ==========
function spawnParticle(x, y, size, dx, dy, time, color, extraClass) {
  const p = document.createElement("div");
  p.className = "particle" + (extraClass ? " " + extraClass : "");
  p.style.cssText = "left:" + (x - size / 2) + "px;top:" + (y - size / 2) + "px;width:" + size +
    "px;height:" + size + "px;--dx:" + dx + "px;--dy:" + dy + "px;animation-duration:" + time + "s;" +
    (color ? "background:" + color : "");
  p.addEventListener("animationend", () => p.remove());
  gameArea.appendChild(p);
}

function burst(x, y, colors, count) {
  for (let i = 0; i < count; i++) {
    const angle = random(0, Math.PI * 2);
    const distance = random(30, 95);
    spawnParticle(x, y, random(4, 9), Math.cos(angle) * distance, Math.sin(angle) * distance,
      random(0.5, 0.9), colors[i % colors.length]);
  }
}

function popText(x, y, text, color) {
  const pop = document.createElement("div");
  pop.className = "pop";
  pop.textContent = text;
  pop.style.left = x + "px";
  pop.style.top = y + "px";
  pop.style.color = color;
  pop.addEventListener("animationend", () => pop.remove());
  gameArea.appendChild(pop);
}

function clearEffects() {
  gameArea.querySelectorAll(".particle, .pop").forEach((el) => el.remove());
}

// ========== Game control ==========
function setUpGame() {
  items.forEach((item) => item.element.remove());
  items = [];
  clearEffects();
  keys = {};
  score = 0;
  lives = START_LIVES;
  pearls = 0;
  combo = 0;
  comboTimer = 0;
  timeLeft = GAME_TIME;
  spawnTimer = 0.8;
  pearlTimer = 2.5;
  powerTimer = 9;
  ambientTimer = 0;
  trailTimer = 0;
  safeTimer = 0;
  shieldTimer = 0;
  flags = { half: false, shark: false };
  sub.x = 60;
  sub.y = 200;
  sub.vx = 0;
  sub.vy = 0;
  submarine.classList.remove("safe", "shielded");
  gameArea.classList.remove("frozen");
  $("countdown").classList.remove("show");
  pauseBtn.textContent = "Pause";
  drawSubmarine();
  updateLives();
  updateBoard();
}

function startGame() {
  setUpGame();
  state = "countdown";
  countdownTime = 3;
  lastCount = 0;
  message.classList.add("hidden");
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  difficulty.disabled = true;
}

// Reset: back to the start screen and clear the high score
function resetGame() {
  setUpGame();
  state = "ready";
  highScore = 0;
  saveHighScore(0);
  updateBoard();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  difficulty.disabled = false;
  showMessage("Ready to dive?", "Press Start to begin your mission.", "Arrow keys or WASD to steer  |  P to pause", "");
}

function togglePause() {
  if (state === "playing") {
    state = "paused";
    keys = {};
    pauseBtn.textContent = "Resume";
    gameArea.classList.add("frozen");
    showMessage("Paused", "Take a breath.", "Press Resume or P to continue", "");
  } else if (state === "paused") {
    state = "playing";
    pauseBtn.textContent = "Pause";
    gameArea.classList.remove("frozen");
    message.classList.add("hidden");
  }
}

function endGame(won) {
  state = "over";
  keys = {};
  shieldTimer = 0;
  submarine.classList.remove("safe", "shielded");
  if (won) score += lives * 100;     // bonus for remaining lives

  const finalScore = Math.floor(score);
  const isRecord = finalScore > highScore;
  if (isRecord) {
    highScore = finalScore;
    saveHighScore(highScore);
  }

  updateBoard();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  difficulty.disabled = false;

  const starCount = won ? Math.min(3, Math.max(1, lives)) : 0;
  const stars = "\u2605".repeat(starCount) + "\u2606".repeat(3 - starCount);
  const text = "Score " + finalScore + "  |  Pearls " + pearls + (isRecord ? "  |  New high score!" : "");
  showMessage(won ? "You Win!" : "Game Over", text,
    won ? "Mission complete. Press Restart to beat your score." : "The sea won this time. Press Restart to try again.", stars);
  play(won ? "win" : "lose");
}

// ========== Creating objects ==========
function createItem(type, x, y) {
  const def = ITEMS[type];
  const w = random(def.w[0], def.w[1]);
  const h = random(def.h[0], def.h[1]);
  const bob = def.bob || 0;
  const free = HEIGHT - FLOOR - h;

  let baseY = y;
  if (baseY === undefined) {
    if (type === "rock") baseY = free + 4;                          // rocks stand on the sea floor
    else if (bob > 0) baseY = random(bob + 6, Math.max(bob + 7, free - bob - 6));
    else baseY = random(24, Math.max(25, free - 24));
  }

  const item = {
    type: type,
    x: x === undefined ? WIDTH : x,
    baseY: baseY,
    y: baseY,
    w: w,
    h: h,
    hit: def.hit,
    wave: random(0, 6),
    element: document.createElement("div")
  };

  item.element.className = "item " + type;
  item.element.innerHTML = SPRITES[type];
  item.element.style.width = w + "px";
  item.element.style.height = h + "px";
  placeItem(item);
  gameArea.appendChild(item.element);
  items.push(item);
}

function placeItem(item) {
  item.element.style.transform = "translate(" + item.x + "px," + item.y + "px)";
}

function spawnObstacle(level, elapsed) {
  const choices = ["rock", "rock", "mine", "mine", "jelly", "jelly"];
  if (level.sharks && elapsed > 10) choices.push("shark", "shark");
  const type = choices[Math.floor(Math.random() * choices.length)];
  if (type === "shark" && !flags.shark) {
    flags.shark = true;
    showBanner("WARNING: SHARK!");
  }
  createItem(type);
}

// a row of 3 pearls in a gentle arc: collect them quickly for a combo
function spawnPearls() {
  const baseY = random(60, HEIGHT - FLOOR - 90);
  for (let i = 0; i < 3; i++) {
    createItem("pearl", WIDTH + i * 46, baseY - Math.sin((i / 2) * Math.PI) * 22);
  }
}

function spawnPowerUp() {
  const type = (lives < MAX_LIVES && Math.random() < 0.5) ? "heart" : "shield";
  createItem(type);
}

// ========== Collision detection ==========
// The submarine box is smaller than its picture, and each item has its own insets, so hits feel fair
function isColliding(item) {
  const a = { l: sub.x + 14, t: sub.y + 16, r: sub.x + sub.w - 10, b: sub.y + sub.h - 8 };
  const h = item.hit;
  const l = item.x + item.w * h[0];
  const t = item.y + item.h * h[1];
  const r = item.x + item.w * (1 - h[2]);
  const b = item.y + item.h * (1 - h[3]);
  return a.l < r && a.r > l && a.t < b && a.b > t;
}

function loseLife(x, y) {
  lives--;
  combo = 0;
  safeTimer = 1.6;                   // short protection after a hit
  submarine.classList.add("safe");
  updateLives();
  burst(x, y, ["#ff9a3c", "#ff5252", "#ffd54a"], 18);
  spawnParticle(x, y, 30, 0, 0, 0.6, "", "ring");
  gameArea.classList.add("hit");
  setTimeout(() => gameArea.classList.remove("hit"), 400);
  play("hit");
}

// returns true when the item should be removed
function handleCollision(item) {
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2;

  if (item.type === "pearl") {
    combo++;
    comboTimer = 3;
    const points = 50 * Math.min(combo, 4);
    score += points;
    pearls++;
    burst(cx, cy, ["#ffffff", "#f3c9ff", "#ffe27a"], 10);
    popText(cx, cy - 10, "+" + points + (combo > 1 ? " x" + combo : ""), "#ffe27a");
    play("pearl");
    return true;
  }
  if (item.type === "shield") {
    shieldTimer = SHIELD_TIME;
    submarine.classList.add("shielded");
    burst(cx, cy, ["#5ee0ff", "#ffffff"], 12);
    popText(cx, cy - 10, "Shield!", "#5ee0ff");
    play("power");
    return true;
  }
  if (item.type === "heart") {
    if (lives < MAX_LIVES) lives++;
    updateLives();
    burst(cx, cy, ["#ff4d6d", "#ffb3c1"], 12);
    popText(cx, cy - 10, "+1 Life", "#ff8fa3");
    play("power");
    return true;
  }

  // obstacles
  if (safeTimer > 0) return false;   // blinking: passes straight through
  if (shieldTimer > 0) {
    score += 20;
    burst(cx, cy, ["#5ee0ff", "#ffffff"], 12);
    popText(cx, cy - 10, "+20", "#5ee0ff");
    play("shieldHit");
    return true;
  }
  loseLife(cx, cy);
  return true;
}

// ========== Main game logic ==========
function moveSubmarine(dt) {
  const targetX = ((keys.ArrowRight || keys.d) ? 1 : 0) - ((keys.ArrowLeft || keys.a) ? 1 : 0);
  const targetY = ((keys.ArrowDown || keys.s) ? 1 : 0) - ((keys.ArrowUp || keys.w) ? 1 : 0);

  // ease towards the wanted speed so the submarine feels heavy and smooth
  const ease = Math.min(1, 8 * dt);
  sub.vx += (targetX * sub.speed - sub.vx) * ease;
  sub.vy += (targetY * sub.speed - sub.vy) * ease;
  sub.x += sub.vx * dt;
  sub.y += sub.vy * dt;

  // keep the submarine inside the sea
  sub.x = Math.max(0, Math.min(WIDTH - sub.w, sub.x));
  sub.y = Math.max(0, Math.min(HEIGHT - FLOOR - sub.h + 6, sub.y));

  // bubble trail from the propeller
  trailTimer -= dt;
  if (trailTimer <= 0) {
    spawnParticle(sub.x + 4, sub.y + 36 + random(-5, 5), random(4, 9), random(-60, -25), random(-30, 0), 0.9, "", "bubble");
    trailTimer = 0.07;
  }
}

function update(dt) {
  const level = LEVELS[difficulty.value];
  const elapsed = GAME_TIME - timeLeft;
  const progress = elapsed / GAME_TIME;          // 0 at the start, 1 at the end

  moveSubmarine(dt);
  timeLeft -= dt;
  score += 10 * dt;                              // 10 points per second survived

  if (comboTimer > 0) {
    comboTimer -= dt;
    if (comboTimer <= 0) combo = 0;
  }
  if (shieldTimer > 0) {
    shieldTimer -= dt;
    if (shieldTimer <= 0) submarine.classList.remove("shielded");
  }
  if (safeTimer > 0) {
    safeTimer -= dt;
    if (safeTimer <= 0) submarine.classList.remove("safe");
  }

  // spawning: everything gets a little faster as time passes
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnObstacle(level, elapsed);
    spawnTimer = level.spawn * (1 - 0.35 * progress) * random(0.8, 1.2);
  }
  pearlTimer -= dt;
  if (pearlTimer <= 0) {
    spawnPearls();
    pearlTimer = random(3.5, 5.5);
  }
  powerTimer -= dt;
  if (powerTimer <= 0) {
    spawnPowerUp();
    powerTimer = random(10, 15);
  }
  ambientTimer -= dt;
  if (ambientTimer <= 0) {
    const size = random(5, 14);
    spawnParticle(random(0, WIDTH), HEIGHT, size, random(-20, 20), -(HEIGHT + 20), random(3, 5), "", "bubble");
    ambientTimer = 0.5;
  }
  if (!flags.half && timeLeft <= GAME_TIME / 2) {
    flags.half = true;
    showBanner("Halfway there! Speeding up...");
  }

  // loop backwards because items are removed from the array
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    const def = ITEMS[item.type];

    item.x -= level.speed * (1 + 0.35 * progress) * (def.speedMul || 1) * dt;
    item.wave += (def.waveSpeed || 0) * dt;
    if (def.hunt) {                              // sharks slowly swim towards the submarine
      const gap = sub.y - item.baseY;
      item.baseY += Math.sign(gap) * Math.min(Math.abs(gap), 35 * dt);
    }
    item.y = item.baseY + Math.sin(item.wave) * (def.bob || 0);
    placeItem(item);

    let remove = item.x + item.w < -20;
    if (!remove && isColliding(item) && handleCollision(item)) remove = true;

    if (remove) {
      item.element.remove();
      items.splice(i, 1);
    }
  }

  updateBoard();

  if (lives <= 0) {
    endGame(false);
  } else if (timeLeft <= 0) {
    timeLeft = 0;
    endGame(true);
  }
}

function updateCountdown(dt) {
  moveSubmarine(dt);                             // the player can line up before the dive
  countdownTime -= dt;
  const number = Math.ceil(countdownTime);
  if (number > 0 && number !== lastCount) {
    lastCount = number;
    showCount(number);
    play("count");
  }
  if (countdownTime <= 0) {
    state = "playing";
    showCount("GO!");
    play("go");
  }
}

function gameLoop(now) {
  // limit dt so that nothing jumps after switching tabs
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  if (state !== "paused") bobClock += dt;
  if (state === "playing") update(dt);
  else if (state === "countdown") updateCountdown(dt);
  if (state !== "paused") drawSubmarine();

  requestAnimationFrame(gameLoop);
}

// ========== Responsive scaling ==========
function resizeGame() {
  gameArea.style.transform = "scale(" + gameWrapper.clientWidth / WIDTH + ")";
}

// ========== Event listeners ==========
function keyName(event) {
  return event.key.length === 1 ? event.key.toLowerCase() : event.key;
}

document.addEventListener("keydown", (event) => {
  const key = keyName(event);
  if (key === "p") togglePause();
  if (state === "playing" || state === "countdown") {
    if (key.startsWith("Arrow") || key === " ") event.preventDefault();
    keys[key] = true;
  }
});

document.addEventListener("keyup", (event) => {
  keys[keyName(event)] = false;
});

// pause automatically if the player leaves the window
window.addEventListener("blur", () => {
  if (state === "playing") togglePause();
});

// on-screen buttons for touch devices
document.querySelectorAll(".touch-controls button").forEach((button) => {
  const key = button.dataset.key;
  button.addEventListener("pointerdown", () => { keys[key] = true; });
  ["pointerup", "pointerleave", "pointercancel"].forEach((type) => {
    button.addEventListener(type, () => { keys[key] = false; });
  });
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", startGame);
$("resetBtn").addEventListener("click", resetGame);

soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "Sound: On" : "Sound: Off";
});

// remove focus so that keys control the submarine, not the buttons
document.querySelectorAll(".controls button").forEach((button) => {
  button.addEventListener("click", () => button.blur());
});
difficulty.addEventListener("change", () => difficulty.blur());

window.addEventListener("resize", resizeGame);

// ========== First load ==========
buildScenery();
resizeGame();
setUpGame();
requestAnimationFrame(gameLoop);
