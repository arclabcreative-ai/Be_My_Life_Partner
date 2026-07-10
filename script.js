const acceptButton = document.querySelector("#acceptButton");
const rejectButton = document.querySelector("#rejectButton");
const proposalCard = document.querySelector("#proposalCard");
const celebration = document.querySelector("#celebration");
const replayButton = document.querySelector("#replayButton");
const tinyNote = document.querySelector("#tinyNote");
const motionCanvas = document.querySelector("#motionCanvas");
const motionContext = motionCanvas.getContext("2d");

const notes = [
  "อ้าว ลองคิดอีกทีได้นะ",
  "คำตอบสุดท้ายจริงเหรอ",
  "เหมือนนิ้วจะลื่นนิดนึง",
  "ปุ่มสีเขียวดูจริงใจกว่านะ",
  "ฉันยังรอฟังคำตอบอยู่นะ",
  "โอเค หายใจเข้า แล้วลองใหม่",
  "ใจฉันแอบเชียร์คำตอบอีกฝั่งอยู่",
];

let rejectCount = 0;
let animationFrame = 0;
let particles = [];
let width = 0;
let height = 0;
let dpr = 1;
let lastRejectMove = { x: 0, y: 0 };

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function updateButtonDrama() {
  rejectCount += 1;

  const acceptScale = 1 + rejectCount * 0.26;
  const rejectScale = Math.pow(0.82, rejectCount);
  const move = getRejectMove();

  acceptButton.style.setProperty("--scale", acceptScale.toFixed(3));
  rejectButton.style.setProperty("--scale", rejectScale.toFixed(4));
  rejectButton.style.setProperty("--move-x", `${move.x}px`);
  rejectButton.style.setProperty("--move-y", `${move.y}px`);
  tinyNote.textContent = notes[(rejectCount - 1) % notes.length];
}

function getRejectMove() {
  const isNarrow = window.innerWidth < 620;
  const limitX = isNarrow ? 76 : 150;
  const limitY = isNarrow ? 92 : 105;
  let x = 0;
  let y = 0;

  do {
    x = Math.round(randomBetween(-limitX, limitX));
    y = Math.round(randomBetween(-limitY, limitY));
  } while (Math.abs(x - lastRejectMove.x) < 34 && Math.abs(y - lastRejectMove.y) < 28);

  lastRejectMove = { x, y };
  return lastRejectMove;
}

function makeHeart(x, y, index) {
  const heart = document.createElement("span");
  heart.className = "burst-heart";
  heart.textContent = index % 4 === 0 ? "♡" : "♥";
  heart.style.setProperty("--x", `${x}px`);
  heart.style.setProperty("--y", `${y}px`);
  heart.style.setProperty("--size", `${18 + Math.random() * 30}px`);
  heart.style.marginLeft = `${(Math.random() - 0.5) * 180}px`;
  heart.style.animationDelay = `${Math.random() * 180}ms`;
  document.body.appendChild(heart);
  heart.addEventListener("animationend", () => heart.remove(), { once: true });
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createParticle(index = 0) {
  const kind = Math.random() > 0.42 ? "heart" : Math.random() > 0.45 ? "petal" : "spark";
  return {
    kind,
    x: randomBetween(-width * 0.08, width * 1.08),
    y: randomBetween(height * 0.08, height * 1.08) + index * 8,
    size: kind === "heart" ? randomBetween(11, 24) : randomBetween(3, 9),
    speed: randomBetween(0.16, 0.58),
    drift: randomBetween(-0.22, 0.22),
    phase: randomBetween(0, Math.PI * 2),
    spin: randomBetween(-0.025, 0.025),
    alpha: randomBetween(0.42, 0.9),
    hue: Math.random() > 0.5 ? "green" : "magenta",
  };
}

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  motionCanvas.width = Math.floor(width * dpr);
  motionCanvas.height = Math.floor(height * dpr);
  motionCanvas.style.width = `${width}px`;
  motionCanvas.style.height = `${height}px`;
  motionContext.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.max(30, Math.min(70, Math.round((width * height) / 19000)));
  particles = Array.from({ length: reducedMotion.matches ? Math.ceil(count / 3) : count }, (_, index) =>
    createParticle(index)
  );
}

function drawHeart(ctx, x, y, size, color, alpha, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(size / 32, size / 32);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-22, -8, -11, -25, 0, -12);
  ctx.bezierCurveTo(11, -25, 22, -8, 0, 10);
  ctx.fill();
  ctx.restore();
}

function drawPetal(ctx, x, y, size, alpha, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#ff4bd8";
  ctx.shadowColor = "#ff3bd2";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 1.6, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpark(ctx, x, y, size, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.restore();
}

function drawMotion(time = 0) {
  motionContext.clearRect(0, 0, width, height);

  for (const particle of particles) {
    const color = particle.hue === "green" ? "#b8ff18" : "#ff36cf";
    const x = particle.x + Math.sin(time * 0.001 + particle.phase) * 20;
    const y = particle.y;
    const rotation = Math.sin(time * 0.0012 + particle.phase) * 0.7 + particle.spin * time * 0.05;

    if (particle.kind === "heart") {
      drawHeart(motionContext, x, y, particle.size, color, particle.alpha, rotation);
    } else if (particle.kind === "petal") {
      drawPetal(motionContext, x, y, particle.size, particle.alpha, rotation);
    } else {
      drawSpark(motionContext, x, y, particle.size, color, particle.alpha);
    }

    if (!reducedMotion.matches) {
      particle.y -= particle.speed;
      particle.x += particle.drift;
      if (particle.y < -40 || particle.x < -80 || particle.x > width + 80) {
        Object.assign(particle, createParticle());
        particle.y = height + randomBetween(10, 80);
      }
    }
  }

  animationFrame = requestAnimationFrame(drawMotion);
}

function celebrate(event) {
  const rect = acceptButton.getBoundingClientRect();
  const originX = event?.clientX || rect.left + rect.width / 2;
  const originY = event?.clientY || rect.top + rect.height / 2;

  document.body.classList.add("is-accepted");
  celebration.hidden = false;
  celebration.focus?.();

  for (let index = 0; index < 34; index += 1) {
    makeHeart(originX, originY, index);
  }
}

function resetCard() {
  rejectCount = 0;
  lastRejectMove = { x: 0, y: 0 };
  acceptButton.style.setProperty("--scale", "1");
  rejectButton.style.setProperty("--scale", "1");
  rejectButton.style.setProperty("--move-x", "0px");
  rejectButton.style.setProperty("--move-y", "0px");
  tinyNote.textContent = "ถ้าเธอยิ้มอยู่ตอนอ่าน แปลว่าเรามีลุ้นแล้วนะ";
  document.body.classList.remove("is-accepted");
  celebration.hidden = true;
  proposalCard.hidden = false;
  acceptButton.focus();
}

rejectButton.addEventListener("click", updateButtonDrama);
acceptButton.addEventListener("click", celebrate);
replayButton.addEventListener("click", resetCard);
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawMotion();
