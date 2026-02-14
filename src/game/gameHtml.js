/**
 * TapGo — Game HTML bundle
 *
 * Self-contained HTML string with the complete LittleJS game
 * that runs inside a WebView. Communicates with React Native
 * via postMessage / window.ReactNativeWebView.postMessage.
 *
 * Protocol:
 *   RN → Game:  { type: 'TAP' }
 *   Game → RN:  { type: 'SCORE', value: n }
 *   Game → RN:  { type: 'GAME_OVER', score: n, distance: n }
 */

const gameHtml = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 100%; height: 100%; overflow: hidden; background: #87CEEB; }
canvas { display: block; width: 100%; height: 100%; touch-action: none; }
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
'use strict';

// ═══════════════════════════════════════════════════════════
// MINI GAME ENGINE (inspired by LittleJS, self-contained)
// ═══════════════════════════════════════════════════════════

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

// ── Resize ─────────────────────────────────────────────
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const W = () => canvas.width;
const H = () => canvas.height;

// ── zzfx Sound ─────────────────────────────────────────
let audioCtx;
function initAudio() {
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  }
}

function zzfx(volume, freq, attack, sustain, release) {
  if (!audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = freq;
    const t = audioCtx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.linearRampToValueAtTime(volume * 0.6, t + attack + sustain);
    gain.gain.linearRampToValueAtTime(0, t + attack + sustain + release);
    osc.start(t);
    osc.stop(t + attack + sustain + release + 0.01);
  } catch {}
}

function playTap()       { zzfx(0.3, 600, 0.01, 0.05, 0.1); }
function playScore()     { zzfx(0.2, 800, 0.01, 0.03, 0.08); }
function playCollision() { zzfx(0.5, 150, 0.01, 0.15, 0.3); }
function playGameOver()  { zzfx(0.4, 200, 0.02, 0.3, 0.5); }

// ── Colors ─────────────────────────────────────────────
const PASTEL = {
  sky1: '#87CEEB',
  sky2: '#E0F0FF',
  ground: '#C8E6C9',
  groundDark: '#A5D6A7',
  player: '#FFB5A0',
  playerDark: '#FF9A7B',
  playerEye: '#2A2A3E',
  obstBlock: '#B5D8FF',
  obstBlockDark: '#7AA8D8',
  obstSpike: '#E0D5F5',
  obstSpikeDark: '#C5B5E0',
  obstSaw: '#90A4AE',
  obstSawDark: '#607D8B',
  cloud: 'rgba(255,255,255,0.7)',
  sun: '#FFE5A0',
  sunGlow: 'rgba(255,229,160,0.3)',
  text: '#2A2A3E',
  scoreText: '#FF9A7B',
};

// ── Game State ─────────────────────────────────────────
let gameState = 'waiting'; // waiting | playing | dead
let score = 0;
let distance = 0;
let speed = 4;
let groundY;
let frameCount = 0;
let lastScoreSent = 0;

// Player
const player = {
  x: 0, y: 0, vy: 0, w: 40, h: 40,
  grounded: true, jumping: false,
  jumpForce: -13,
  gravity: 0.55,
  squash: 1,
  stretch: 1,
};

// Obstacles
let obstacles = [];
let nextObstacleIn = 90; // frames

// Clouds (parallax decoration)
let clouds = [];
for (let i = 0; i < 6; i++) {
  clouds.push({
    x: Math.random() * 800,
    y: 30 + Math.random() * 120,
    w: 60 + Math.random() * 80,
    speed: 0.3 + Math.random() * 0.5,
  });
}

// Stars/particles
let particles = [];

// ── Communication with React Native ───────────────────
function sendToRN(msg) {
  if (window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify(msg));
  }
}

// Listen for TAP from RN
document.addEventListener('message', function(e) {
  try {
    const data = JSON.parse(e.data);
    if (data.type === 'TAP') handleTap();
  } catch {}
});
window.addEventListener('message', function(e) {
  try {
    const data = JSON.parse(e.data);
    if (data.type === 'TAP') handleTap();
  } catch {}
});

// Also handle direct touch on canvas
canvas.addEventListener('touchstart', function(e) {
  e.preventDefault();
  handleTap();
}, {passive: false});
canvas.addEventListener('mousedown', function() { handleTap(); });

function handleTap() {
  initAudio();

  if (gameState === 'waiting') {
    gameState = 'playing';
    score = 0;
    distance = 0;
    speed = 4;
    obstacles = [];
    nextObstacleIn = 60;
    particles = [];
    player.y = groundY - player.h;
    player.vy = 0;
    player.grounded = true;
  }

  if (gameState === 'playing' && player.grounded) {
    player.vy = player.jumpForce;
    player.grounded = false;
    player.jumping = true;
    player.squash = 0.7;
    player.stretch = 1.3;
    playTap();
  }

  if (gameState === 'dead') {
    // Reset
    gameState = 'waiting';
    player.y = groundY - player.h;
    player.vy = 0;
    player.grounded = true;
    obstacles = [];
    score = 0;
    distance = 0;
    speed = 4;
  }
}

// ── Obstacle Factories ────────────────────────────────
function spawnObstacle() {
  const types = ['block', 'spike', 'saw'];
  const type = types[Math.floor(Math.random() * types.length)];
  const x = W() + 50;

  switch (type) {
    case 'block':
      obstacles.push({
        type: 'block', x, y: groundY - 50, w: 40, h: 50, passed: false,
      });
      break;
    case 'spike':
      obstacles.push({
        type: 'spike', x, y: groundY - 40, w: 36, h: 40, passed: false,
      });
      break;
    case 'saw': {
      // Floating saw — either ground or air
      const airY = groundY - 80 - Math.random() * 60;
      obstacles.push({
        type: 'saw', x, y: airY, w: 40, h: 40, passed: false, angle: 0,
      });
      break;
    }
  }
}

// ── Collision ──────────────────────────────────────────
function collides(a, b) {
  // Shrink hitbox slightly for fairness
  const pad = 6;
  return (
    a.x + pad < b.x + b.w - pad &&
    a.x + a.w - pad > b.x + pad &&
    a.y + pad < b.y + b.h - pad &&
    a.y + a.h - pad > b.y + pad
  );
}

// ── Particles ──────────────────────────────────────────
function spawnDeathParticles() {
  for (let i = 0; i < 20; i++) {
    particles.push({
      x: player.x + player.w / 2,
      y: player.y + player.h / 2,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8 - 3,
      life: 40 + Math.random() * 30,
      maxLife: 40 + Math.random() * 30,
      size: 3 + Math.random() * 5,
      color: Math.random() > 0.5 ? PASTEL.player : PASTEL.playerDark,
    });
  }
}

function spawnScoreParticles(x, y) {
  for (let i = 0; i < 5; i++) {
    particles.push({
      x: x,
      y: y - 10,
      vx: (Math.random() - 0.5) * 3,
      vy: -2 - Math.random() * 2,
      life: 25,
      maxLife: 25,
      size: 2 + Math.random() * 3,
      color: PASTEL.sun,
    });
  }
}

// ── UPDATE ─────────────────────────────────────────────
function update() {
  groundY = H() - 80;
  frameCount++;

  if (gameState !== 'playing') {
    // Animate player idle bounce
    if (gameState === 'waiting') {
      player.x = W() * 0.2;
      player.y = groundY - player.h + Math.sin(frameCount * 0.05) * 4;
    }
    updateParticles();
    updateClouds();
    return;
  }

  // Speed ramp
  distance += speed;
  if (frameCount % 300 === 0 && speed < 12) {
    speed += 0.3;
  }

  // Score
  const newScore = Math.floor(distance / 20);
  if (newScore !== score) {
    score = newScore;
    // Send score every 10 points
    if (score - lastScoreSent >= 10) {
      sendToRN({type: 'SCORE', value: score});
      lastScoreSent = score;
    }
  }

  // Player physics
  player.x = W() * 0.2;
  player.vy += player.gravity;
  player.y += player.vy;

  if (player.y >= groundY - player.h) {
    player.y = groundY - player.h;
    player.vy = 0;
    if (!player.grounded) {
      player.squash = 1.2;
      player.stretch = 0.8;
    }
    player.grounded = true;
    player.jumping = false;
  }

  // Squash-stretch lerp
  player.squash += (1 - player.squash) * 0.15;
  player.stretch += (1 - player.stretch) * 0.15;

  // Obstacles
  nextObstacleIn--;
  if (nextObstacleIn <= 0) {
    spawnObstacle();
    const minInterval = Math.max(30, 80 - speed * 3);
    nextObstacleIn = minInterval + Math.random() * 40;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const ob = obstacles[i];
    ob.x -= speed;
    if (ob.type === 'saw') ob.angle = (ob.angle || 0) + 0.15;

    // Collision
    if (collides(player, ob)) {
      gameState = 'dead';
      playCollision();
      playGameOver();
      spawnDeathParticles();
      sendToRN({type: 'GAME_OVER', score, distance: Math.floor(distance)});
      return;
    }

    // Score if passed
    if (!ob.passed && ob.x + ob.w < player.x) {
      ob.passed = true;
      playScore();
      spawnScoreParticles(ob.x + ob.w / 2, ob.y);
    }

    // Remove off-screen
    if (ob.x + ob.w < -50) {
      obstacles.splice(i, 1);
    }
  }

  updateParticles();
  updateClouds();
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.1;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function updateClouds() {
  for (const c of clouds) {
    c.x -= c.speed * (gameState === 'playing' ? speed * 0.15 : 0.5);
    if (c.x + c.w < -20) {
      c.x = W() + 20;
      c.y = 30 + Math.random() * 120;
    }
  }
}

// ── RENDER ─────────────────────────────────────────────
function render() {
  const w = W();
  const h = H();
  groundY = h - 80;

  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, PASTEL.sky1);
  grad.addColorStop(1, PASTEL.sky2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Sun
  ctx.save();
  ctx.fillStyle = PASTEL.sunGlow;
  ctx.beginPath();
  ctx.arc(w - 80, 70, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PASTEL.sun;
  ctx.beginPath();
  ctx.arc(w - 80, 70, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Clouds
  for (const c of clouds) {
    drawCloud(c.x, c.y, c.w);
  }

  // Hills (parallax background)
  drawHills(h, w);

  // Ground
  ctx.fillStyle = PASTEL.ground;
  ctx.fillRect(0, groundY, w, h - groundY);
  // Ground line
  ctx.fillStyle = PASTEL.groundDark;
  ctx.fillRect(0, groundY, w, 3);
  // Ground detail — dashed lane
  ctx.strokeStyle = PASTEL.groundDark;
  ctx.lineWidth = 1;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.moveTo(0, groundY + 30);
  ctx.lineTo(w, groundY + 30);
  ctx.stroke();
  ctx.setLineDash([]);

  // Obstacles
  for (const ob of obstacles) {
    drawObstacle(ob);
  }

  // Player
  drawPlayer();

  // Particles
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // UI text
  if (gameState === 'playing') {
    // Score at top
    ctx.fillStyle = PASTEL.text;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(score, w / 2, 40);
  }

  if (gameState === 'waiting') {
    ctx.fillStyle = PASTEL.text;
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Toca para jugar', w / 2, h / 2 - 40);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText('Tap to jump!', w / 2, h / 2 - 10);
  }

  if (gameState === 'dead') {
    // Dim overlay (game over handled by RN overlay too)
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, 0, w, h);
  }
}

function drawCloud(x, y, w) {
  ctx.fillStyle = PASTEL.cloud;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.5, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - w * 0.2, y + 5, w * 0.3, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + w * 0.25, y + 3, w * 0.35, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(h, w) {
  ctx.fillStyle = '#B5E6B5';
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= w; x += 60) {
    ctx.lineTo(x, groundY - 15 - Math.sin((x + frameCount * 0.3) * 0.02) * 20);
  }
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
}

function drawPlayer() {
  const px = player.x;
  const py = player.y;
  const pw = player.w * player.squash;
  const ph = player.h * player.stretch;
  const cx = px + player.w / 2;
  const cy = py + player.h - ph / 2;

  ctx.save();
  ctx.translate(cx, cy);

  // Body (rounded rect = ellipse)
  ctx.fillStyle = PASTEL.player;
  ctx.beginPath();
  ctx.ellipse(0, 0, pw / 2, ph / 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shading — darker half
  ctx.fillStyle = PASTEL.playerDark;
  ctx.beginPath();
  ctx.ellipse(4, 4, pw / 2 - 3, ph / 2 - 3, 0, 0.3, Math.PI);
  ctx.fill();

  // Eyes
  const eyeY = -ph * 0.12;
  ctx.fillStyle = PASTEL.playerEye;
  ctx.beginPath();
  ctx.ellipse(-6, eyeY, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, eyeY, 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pupils (white dot)
  ctx.fillStyle = '#FFF';
  ctx.beginPath();
  ctx.arc(-5, eyeY - 1, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(7, eyeY - 1, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  if (gameState === 'dead') {
    // X eyes
    ctx.strokeStyle = PASTEL.playerEye;
    ctx.lineWidth = 2;
    [-6, 6].forEach(ex => {
      ctx.beginPath();
      ctx.moveTo(ex - 3, eyeY - 3);
      ctx.lineTo(ex + 3, eyeY + 3);
      ctx.moveTo(ex + 3, eyeY - 3);
      ctx.lineTo(ex - 3, eyeY + 3);
      ctx.stroke();
    });
  } else if (player.jumping) {
    // Open mouth
    ctx.fillStyle = PASTEL.playerEye;
    ctx.beginPath();
    ctx.ellipse(0, eyeY + 14, 4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Smile
    ctx.strokeStyle = PASTEL.playerEye;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, eyeY + 10, 5, 0.1, Math.PI - 0.1);
    ctx.stroke();
  }

  ctx.restore();

  // Shadow on ground
  if (gameState !== 'dead') {
    const shadowY = groundY + 2;
    const shadowScale = Math.max(0.3, 1 - (groundY - (py + player.h)) / 150);
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.beginPath();
    ctx.ellipse(cx, shadowY, player.w * 0.4 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObstacle(ob) {
  ctx.save();

  switch (ob.type) {
    case 'block':
      // 3D block
      ctx.fillStyle = PASTEL.obstBlock;
      ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
      // Top face
      ctx.fillStyle = '#C5E4FF';
      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y);
      ctx.lineTo(ob.x + 8, ob.y - 8);
      ctx.lineTo(ob.x + ob.w + 8, ob.y - 8);
      ctx.lineTo(ob.x + ob.w, ob.y);
      ctx.fill();
      // Right face
      ctx.fillStyle = PASTEL.obstBlockDark;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w, ob.y);
      ctx.lineTo(ob.x + ob.w + 8, ob.y - 8);
      ctx.lineTo(ob.x + ob.w + 8, ob.y + ob.h - 8);
      ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
      ctx.fill();
      break;

    case 'spike':
      // Triangle
      ctx.fillStyle = PASTEL.obstSpike;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2, ob.y);
      ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
      ctx.lineTo(ob.x, ob.y + ob.h);
      ctx.closePath();
      ctx.fill();
      // Darker edge
      ctx.fillStyle = PASTEL.obstSpikeDark;
      ctx.beginPath();
      ctx.moveTo(ob.x + ob.w / 2, ob.y);
      ctx.lineTo(ob.x + ob.w, ob.y + ob.h);
      ctx.lineTo(ob.x + ob.w / 2, ob.y + ob.h * 0.6);
      ctx.closePath();
      ctx.fill();
      break;

    case 'saw':
      // Spinning saw blade
      ctx.translate(ob.x + ob.w / 2, ob.y + ob.h / 2);
      ctx.rotate(ob.angle || 0);
      const r = ob.w / 2;
      // Teeth
      ctx.fillStyle = PASTEL.obstSaw;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2);
        ctx.lineTo(Math.cos(a + 0.25) * r * 0.7, Math.sin(a + 0.25) * r * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      // Center circle
      ctx.fillStyle = PASTEL.obstSawDark;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PASTEL.obstSaw;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
  }

  ctx.restore();
}

// ── GAME LOOP ──────────────────────────────────────────
function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

gameLoop();

</script>
</body>
</html>
`;

export default gameHtml;
