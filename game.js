
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const menuScreen = document.getElementById("menuScreen");
const gameScreen = document.getElementById("gameScreen");

const scoreText = document.getElementById("score");
const highText = document.getElementById("highScore");
const menuHighScore = document.getElementById("menuHighScore");

const characters = {
  reimu: {
    name: "REIMU",
    symbol: "博",
    color: "#e94b60",
    accent: "#fff0dc",
    description: "Gensokyo's shrine maiden"
  },
  marisa: {
    name: "MARISA",
    symbol: "魔",
    color: "#e7d45b",
    accent: "#38304f",
    description: "Ordinary magician"
  },
  sakuya: {
    name: "SAKUYA",
    symbol: "咲",
    color: "#a9c8ed",
    accent: "#344b7b",
    description: "Perfect and elegant maid"
  },
  youmu: {
    name: "YOUMU",
    symbol: "魂",
    color: "#9bd8c3",
    accent: "#e9f6ed",
    description: "Half-human half-phantom"
  }
};

const themes = {
  hakurei: {
    name: "HAKUREI SHRINE",
    skyTop: "#4c315d",
    skyBottom: "#e99cae",
    obstacle: "#b94d67",
    obstacleLight: "#f5c4cf",
    ground: "#6d3b55",
    groundTop: "#f1b8c5",
    decoration: "#ffe2e9"
  },
  forest: {
    name: "MAGIC FOREST",
    skyTop: "#102c36",
    skyBottom: "#477d70",
    obstacle: "#28634f",
    obstacleLight: "#a9e2b7",
    ground: "#244c40",
    groundTop: "#8ecb9e",
    decoration: "#d7f4c9"
  },
  scarlet: {
    name: "SCARLET MANSION",
    skyTop: "#260f27",
    skyBottom: "#9d344e",
    obstacle: "#74243d",
    obstacleLight: "#ed9a9e",
    ground: "#42182d",
    groundTop: "#d66c7d",
    decoration: "#ffd1d3"
  }
};

let selectedSkin = localStorage.getItem("touhouSkin") || "reimu";
let selectedTheme = localStorage.getItem("touhouTheme") || "hakurei";

let bird, pipes, score;
let state = "ready";
let lastTime = 0;
let spawnTimer = 0;
let highScore = Number(localStorage.getItem("flappyHigh")) || 0;
let particles = [];

highText.textContent = highScore;
menuHighScore.textContent = highScore;

function updateSelection() {
  document.querySelectorAll("[data-skin]").forEach(button => {
    button.classList.toggle("selected", button.dataset.skin === selectedSkin);
  });

  document.querySelectorAll("[data-theme]").forEach(button => {
    button.classList.toggle("selected", button.dataset.theme === selectedTheme);
  });

  const character = characters[selectedSkin];
  document.getElementById("currentCharacter").textContent = character.name;
  document.getElementById("sideCharacterName").textContent = character.name;
  document.getElementById("sideCharacter").textContent = character.symbol;
  document.getElementById("sideCharacter").style.background =
    `linear-gradient(135deg, ${character.color}, ${character.accent})`;
  document.getElementById("currentWorld").textContent = themes[selectedTheme].name;
}

document.querySelectorAll("[data-skin]").forEach(button => {
  button.addEventListener("click", () => {
    selectedSkin = button.dataset.skin;
    localStorage.setItem("touhouSkin", selectedSkin);
    updateSelection();
  });
});

document.querySelectorAll("[data-theme]").forEach(button => {
  button.addEventListener("click", () => {
    selectedTheme = button.dataset.theme;
    localStorage.setItem("touhouTheme", selectedTheme);
    updateSelection();
  });
});

updateSelection();

let audio;

function sound(freq, duration = 0.1) {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.frequency.value = freq;
    oscillator.type = "sine";
    gain.gain.value = 0.045;

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + duration
    );
    oscillator.stop(audio.currentTime + duration);
  } catch (error) {}
}

function reset() {
  bird = { x: 85, y: 270, velocity: 0 };
  pipes = [];
  particles = [];
  score = 0;
  spawnTimer = 0;
  scoreText.textContent = score;
}

function openGame() {
  menuScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  reset();
  state = "ready";
  lastTime = performance.now();
  updateSelection();
}

function backToMenu() {
  state = "menu";
  gameScreen.classList.add("hidden");
  menuScreen.classList.remove("hidden");
  menuHighScore.textContent = highScore;
}

document.getElementById("startBtn").addEventListener("click", openGame);
document.getElementById("backMenuBtn").addEventListener("click", backToMenu);


function start() {
  if (state === "gameover") {
    reset();
    state = "ready";
  }

  if (state === "ready" || state === "paused") {
    state = "playing";
    lastTime = performance.now();
  }
}


function flap() {
  if (state === "ready" || state === "gameover") start();

  if (state === "playing") {
    bird.velocity = -330;
    sound(620, 0.07);
    createParticles(bird.x, bird.y, 5);
  }
}

function pause() {
  if (state === "playing") {
    state = "paused";
  } else if (state === "paused") {
    state = "playing";
    lastTime = performance.now();
  }
}

document.getElementById("pauseBtn").addEventListener("click", pause);

document.getElementById("
document.getElementById("restartBtn").addEventListener("click", () => {
  reset();
  state = "ready";
});
").addEventListener("click", () => {
  reset();
  state = "ready";
});

document.addEventListener("keydown", event => {
  if (event.code === "Space" && !gameScreen.classList.contains("hidden")) {
    event.preventDefault();
    flap();
  }

  if (event.code === "Escape" && !gameScreen.classList.contains("hidden")) {
    pause();
  }
});

canvas.addEventListener("pointerdown", flap);

function createParticles(x, y, amount) {
  for (let i = 0; i < amount; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 100,
      vy: (Math.random() - 0.5) * 100,
      life: 0.5 + Math.random() * 0.3
    });
  }
}

function updateParticles(dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  particles = particles.filter(p => p.life > 0);
}

function endGame() {
  if (state === "gameover") return;

  state = "gameover";
  sound(180, 0.3);

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("flappyHigh", highScore);
    highText.textContent = highScore;
    menuHighScore.textContent = highScore;
  }
}

function update(dt) {
  if (state !== "playing") return;

  bird.velocity += 1050 * dt;
  bird.y += bird.velocity * dt;

  if (bird.y - 13 < 0 || bird.y + 13 > 560) {
    endGame();
    return;
  }

  spawnTimer += dt;

  if (spawnTimer >= 1.5) {
    spawnTimer = 0;
    const top = 65 + Math.random() * 210;

    pipes.push({
      x: 410,
      top,
      bottom: top + 160,
      passed: false
    });
  }

  for (const p of pipes) {
    p.x -= 160 * dt;

    const hitX = bird.x + 12 > p.x && bird.x - 12 < p.x + 55;
    const hitY = bird.y - 12 < p.top || bird.y + 12 > p.bottom;

    if (hitX && hitY) {
      endGame();
      return;
    }

    if (!p.passed && p.x + 55 < bird.x) {
      p.passed = true;
      score++;
      scoreText.textContent = score;
      sound(850, 0.1);
      createParticles(bird.x, bird.y, 12);
    }
  }

  pipes = pipes.filter(p => p.x > -60);
  updateParticles(dt);
}

function drawBackground() {
  const theme = themes[selectedTheme];
  const gradient = ctx.createLinearGradient(0, 0, 0, 600);
  gradient.addColorStop(0, theme.skyTop);
  gradient.addColorStop(1, theme.skyBottom);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 400, 600);

  // Mặt trăng
  ctx.fillStyle = theme.decoration;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(310, 100, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Các đốm sáng
  for (let i = 0; i < 24; i++) {
    const x = (i * 83 + 23) % 400;
    const y = (i * 137 + 41) % 530;

    ctx.globalAlpha = 0.35 + Math.sin(performance.now() / 500 + i) * 0.2;
    ctx.fillStyle = theme.decoration;
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.globalAlpha = 1;

  // Cánh hoa / ánh sáng trôi
  for (let i = 0; i < 9; i++) {
    const x = (i * 61 + performance.now() * 0.015) % 420;
    const y = (i * 79 + performance.now() * 0.025) % 530;
    ctx.fillStyle = theme.decoration;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 6, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawObstacle(p) {
  const theme = themes[selectedTheme];

  ctx.fillStyle = theme.obstacle;
  ctx.strokeStyle = theme.obstacleLight;
  ctx.lineWidth = 3;

  // Cột phía trên
  ctx.fillRect(p.x, 0, 55, p.top);
  ctx.strokeRect(p.x, 0, 55, p.top);

  // Viền trang trí
  ctx.fillStyle = theme.obstacleLight;
  ctx.fillRect(p.x - 5, p.top - 18, 65, 18);

  // Cột phía dưới
  ctx.fillStyle = theme.obstacle;
  ctx.fillRect(p.x, p.bottom, 55, 560 - p.bottom);
  ctx.strokeRect(p.x, p.bottom, 55, 560 - p.bottom);

  ctx.fillStyle = theme.obstacleLight;
  ctx.fillRect(p.x - 5, p.bottom, 65, 18);

  // Hoa văn ma pháp
  ctx.fillStyle = "#ffffff88";
  ctx.font = "17px serif";
  ctx.textAlign = "center";
  ctx.fillText("✧", p.x + 27, Math.max(25, p.top - 35));
  ctx.fillText("✧", p.x + 27, Math.min(545, p.bottom + 42));
  ctx.textAlign = "left";
}

function drawBird() {
  const character = characters[selectedSkin];

  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(Math.max(-0.35, Math.min(0.5, bird.velocity / 700)));

  // Vầng sáng
  ctx.shadowColor = character.color;
  ctx.shadowBlur = 14;

  // Thân nhân vật
  ctx.fillStyle = character.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = character.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Phụ kiện theo nhân vật
  ctx.fillStyle = character.accent;

  if (selectedSkin === "reimu") {
    // Nơ đỏ
    ctx.fillStyle = "#b92545";
    ctx.beginPath();
    ctx.moveTo(-9, -12);
    ctx.lineTo(-23, -20);
    ctx.lineTo(-19, -5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -12);
    ctx.lineTo(3, -22);
    ctx.lineTo(0, -7);
    ctx.fill();
  } else if (selectedSkin === "marisa") {
    // Mũ phù thủy
    ctx.fillStyle = "#29233c";
    ctx.beginPath();
    ctx.moveTo(-15, -11);
    ctx.lineTo(-4, -31);
    ctx.lineTo(8, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-18, -12, 32, 5);
  } else if (selectedSkin === "sakuya") {
    // Mũ phụ kiện xanh
    ctx.fillStyle = "#e9f2ff";
    ctx.fillRect(-12, -18, 24, 5);
    ctx.fillStyle = "#5e83b6";
    ctx.fillRect(-5, -22, 10, 7);
  } else {
    // Tóc và phụ kiện xanh
    ctx.fillStyle = "#e4fff3";
    ctx.beginPath();
    ctx.arc(-8, -13, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mắt
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(8, -5, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#251b2a";
  ctx.beginPath();
  ctx.arc(10, -5, 2, 0, Math.PI * 2);
  ctx.fill();

  // Mũi
  ctx.fillStyle = "#ffceaa";
  ctx.beginPath();
  ctx.moveTo(15, 1);
  ctx.lineTo(27, 5);
  ctx.lineTo(15, 8);
  ctx.fill();

  ctx.restore();
}

function drawParticles() {
  ctx.fillStyle = themes[selectedTheme].decoration;
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMessage(title, subtitle) {
  ctx.fillStyle = "rgba(15, 8, 23, 0.72)";
  ctx.fillRect(35, 220, 330, 125);

  ctx.strokeStyle = themes[selectedTheme].decoration;
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 227, 316, 111);

  ctx.textAlign = "center";
  ctx.fillStyle = "#fff1f5";
  ctx.font = "bold 25px Cinzel, serif";
  ctx.fillText(title, 200, 270);

  ctx.fillStyle = themes[selectedTheme].decoration;
  ctx.font = "13px sans-serif";
  ctx.fillText(subtitle, 200, 305);
  ctx.textAlign = "left";
}

function draw() {
  drawBackground();

  for (const p of pipes) drawObstacle(p);

  // Mặt đất
  ctx.fillStyle = themes[selectedTheme].ground;
  ctx.fillRect(0, 560, 400, 40);

  ctx.fillStyle = themes[selectedTheme].groundTop;
  ctx.fillRect(0, 560, 400, 7);

  drawParticles();
  drawBird();

  if (state === "ready") {
    drawMessage("FANTASY FLIGHT", "Nhấn START hoặc SPACE để bắt đầu");
  } else if (state === "paused") {
    drawMessage("PAUSED", "Nhấn nút PAUSE để tiếp tục");
  } else if (state === "gameover") {
    drawMessage("GAME OVER", "Nhấn RESTART để thử lại");
  }
}

function loop(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.03);
  lastTime = time;

  update(dt);
  if (!gameScreen.classList.contains("hidden")) draw();

  requestAnimationFrame(loop);
}

reset();
lastTime = performance.now();
requestAnimationFrame(loop);


