
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const highText = document.getElementById("highScore");

let bird, pipes, score;
let state = "ready";
let skin = "yellow";
let lastTime = 0;
let spawnTimer = 0;

let highScore = Number(localStorage.getItem("flappyHigh")) || 0;
highText.textContent = highScore;

const colors = {
    yellow: "#ffdf35",
    blue: "#36aaff",
    red: "#ff5252",
    pink: "#ff80c0"
};

// Âm thanh tạo bằng Web Audio API
let audio;

function sound(freq, duration = 0.1) {
    try {
        audio ||= new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === "suspended") audio.resume();

        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.frequency.value = freq;
        oscillator.type = "square";
        gain.gain.value = 0.07;

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.start();
        gain.gain.exponentialRampToValueAtTime(
            0.001, audio.currentTime + duration
        );
        oscillator.stop(audio.currentTime + duration);
    } catch (e) {}
}

function reset() {
    bird = { x: 85, y: 270, velocity: 0 };
    pipes = [];
    score = 0;
    spawnTimer = 0;
    scoreText.textContent = score;
}

function start() {
    if (state === "gameover") reset();
    if (state !== "playing") {
        state = "playing";
        lastTime = performance.now();
    }
}

function flap() {
    if (state === "ready" || state === "gameover") {
        start();
    }

    if (state === "playing") {
        bird.velocity = -330;
        sound(550, 0.08);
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

document.getElementById("startBtn").onclick = start;
document.getElementById("pauseBtn").onclick = pause;

document.getElementById("restartBtn").onclick = () => {
    reset();
    state = "ready";
};

document.querySelectorAll("[data-skin]").forEach(button => {
    button.onclick = () => {
        skin = button.dataset.skin;
    };
});

document.addEventListener("keydown", event => {
    if (event.code === "Space") {
        event.preventDefault();
        flap();
    }

    if (event.code === "Escape") pause();
});

canvas.addEventListener("pointerdown", flap);

function endGame() {
    state = "gameover";
    sound(140, 0.3);

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("flappyHigh", highScore);
        highText.textContent = highScore;
    }
}

function update(dt) {
    if (state !== "playing") return;

    bird.velocity += 1050 * dt;
    bird.y += bird.velocity * dt;

    if (bird.y - 12 < 0 || bird.y + 12 > 560) {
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

        const hitX = bird.x + 12 > p.x &&
                     bird.x - 12 < p.x + 55;

        const hitY = bird.y - 12 < p.top ||
                     bird.y + 12 > p.bottom;

        if (hitX && hitY) {
            endGame();
            return;
        }

        if (!p.passed && p.x + 55 < bird.x) {
            p.passed = true;
            score++;
            scoreText.textContent = score;
            sound(800, 0.12);
        }
    }

    pipes = pipes.filter(p => p.x > -60);
}

function drawBird() {
    ctx.save();
    ctx.translate(bird.x, bird.y);

    ctx.fillStyle = colors[skin];
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9a641d";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(8, -6, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(10, -6, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "orange";
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(27, 4);
    ctx.lineTo(15, 7);
    ctx.fill();

    ctx.restore();
}

function draw() {
    ctx.clearRect(0, 0, 400, 600);

    // Bầu trời và mây
    ctx.fillStyle = "#70d5f5";
    ctx.fillRect(0, 0, 400, 600);

    ctx.fillStyle = "white";
    for (const x of [40, 220, 330]) {
        ctx.beginPath();
        ctx.arc(x, 100, 18, 0, Math.PI * 2);
        ctx.arc(x + 20, 100, 23, 0, Math.PI * 2);
        ctx.arc(x + 40, 100, 16, 0, Math.PI * 2);
        ctx.fill();
    }

    // Ống nước
    for (const p of pipes) {
        ctx.fillStyle = "#55bb38";
        ctx.fillRect(p.x, 0, 55, p.top);
        ctx.fillRect(p.x - 5, p.top - 20, 65, 20);

        ctx.fillRect(p.x, p.bottom, 55, 560 - p.bottom);
        ctx.fillRect(p.x - 5, p.bottom, 65, 20);

        ctx.strokeStyle = "#247b24";
        ctx.strokeRect(p.x, 0, 55, p.top);
        ctx.strokeRect(p.x, p.bottom, 55, 560 - p.bottom);
    }

    // Mặt đất
    ctx.fillStyle = "#dfb45c";
    ctx.fillRect(0, 560, 400, 40);

    ctx.fillStyle = "#71c93c";
    ctx.fillRect(0, 560, 400, 8);

    drawBird();

    if (state !== "playing") {
        ctx.fillStyle = "rgba(0,0,0,0.5)";
        ctx.fillRect(35, 220, 330, 120);

        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.font = "bold 27px Arial";

        const messages = {
            ready: "FLAPPY BIRD",
            paused: "PAUSED",
            gameover: "GAME OVER"
        };

        ctx.fillText(messages[state], 200, 265);

        ctx.font = "16px Arial";
        const subtitles = {
            ready: "Nhấn Bắt đầu để chơi",
            paused: "Nhấn Tiếp tục để chơi",
            gameover: "Nhấn Chơi lại để thử sức!"
        };

        ctx.fillText(subtitles[state], 200, 300);
        ctx.textAlign = "left";
    }
}

function loop(time) {
    const dt = Math.min((time - lastTime) / 1000, 0.03);
    lastTime = time;

    update(dt);
    draw();

    requestAnimationFrame(loop);
}

reset();
requestAnimationFrame(loop);
