const socket = io();

// 9 Selectable Vehicles (8 Zootopia Concept Vehicles + DZ POWER)
const CAR_CATALOG = [
  { id: 'gazelle', code: 'GAZELLE BUS', sub: 'حافلة النجوم', speed: 84, grip: 76, armor: 98, maxSpeed: 1.20, accel: 0.028, turn: 0.038, maxHp: 140 },
  { id: 'giraffe', code: 'GIRAFFE VAN', sub: 'فان الزرافة', speed: 80, grip: 82, armor: 90, maxSpeed: 1.14, accel: 0.029, turn: 0.042, maxHp: 120 },
  { id: 'rhino', code: 'RHINOMOBILE', sub: 'مدرعة 4x4', speed: 78, grip: 78, armor: 100, maxSpeed: 1.12, accel: 0.027, turn: 0.040, maxHp: 145 },
  { id: 'limo', code: 'KOSLOV LIMO', sub: 'ليموزين فاخرة', speed: 92, grip: 74, armor: 88, maxSpeed: 1.30, accel: 0.032, turn: 0.036, maxHp: 115 },
  { id: 'meerkat', code: 'MEERKAT CAR', sub: 'سيارة الميركات', speed: 86, grip: 92, armor: 76, maxSpeed: 1.20, accel: 0.034, turn: 0.052, maxHp: 95 },
  { id: 'tiger', code: 'TIGER CAR', sub: 'كوبيه النمر', speed: 94, grip: 88, armor: 78, maxSpeed: 1.32, accel: 0.035, turn: 0.048, maxHp: 95 },
  { id: 'redconv', code: 'RED CONVERTIBLE', sub: 'سيارة الثعلب', speed: 96, grip: 90, armor: 74, maxSpeed: 1.35, accel: 0.036, turn: 0.050, maxHp: 90 },
  { id: 'pinkpod', code: 'KITTY POD', sub: 'السيارة الوردية', speed: 88, grip: 96, armor: 70, maxSpeed: 1.24, accel: 0.037, turn: 0.056, maxHp: 85 },
  { id: 'dzvan', code: 'DZ POWER', sub: 'شاحنة البث', speed: 82, grip: 80, armor: 95, maxSpeed: 1.15, accel: 0.029, turn: 0.042, maxHp: 130 }
];

// Preload All 4 Photorealistic GLB Vehicle Models
const glbTemplates = {};

function normalizeGlbScene(rawScene, targetLength = 4.9, yawOffset = 0) {
  const wrapper = new THREE.Group();
  const model = rawScene;
  model.rotation.y = yawOffset;
  wrapper.add(model);

  model.traverse((obj) => {
    if (obj.isMesh) {
      if (obj.name && obj.name.toLowerCase().includes('shadow')) {
        obj.visible = false;
      } else {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    }
  });

  const box = new THREE.Box3().setFromObject(wrapper);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxHoriz = Math.max(size.x, size.z) || 1;
  const scale = targetLength / maxHoriz;
  model.scale.multiplyScalar(scale);

  // Recompute bounds after scaling and ground to Y=0, centered X/Z
  const box2 = new THREE.Box3().setFromObject(wrapper);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box2.min.y;

  return wrapper;
}

if (typeof THREE.GLTFLoader === 'function') {
  const gltfLoader = new THREE.GLTFLoader();
  if (typeof THREE.DRACOLoader === 'function') {
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('/vendor/draco/');
    gltfLoader.setDRACOLoader(dracoLoader);
  }

  const modelsToLoad = [
    { key: 'ferrari', url: '/assets/models/ferrari.glb', len: 5.0, yaw: Math.PI },
    { key: 'concept', url: '/assets/models/car_concept.glb', len: 5.0, yaw: Math.PI / 2 },
    { key: 'coupe', url: '/assets/models/toy_car.glb', len: 4.8, yaw: Math.PI / 2 },
    { key: 'truck', url: '/assets/models/milk_truck.glb', len: 5.1, yaw: Math.PI / 2 }
  ];

  modelsToLoad.forEach(({ key, url, len, yaw }) => {
    gltfLoader.load(url, (gltf) => {
      glbTemplates[key] = normalizeGlbScene(gltf.scene, len, yaw);
      if (typeof updateGaragePreviewCar === 'function') updateGaragePreviewCar();
    });
  });
}

// UI Elements
const screens = {
  menu: document.getElementById('menu-screen'),
  lobby: document.getElementById('lobby-screen'),
  game: document.getElementById('game-screen'),
  results: document.getElementById('results-screen')
};

const playerNameInput = document.getElementById('player-name');
const roomCodeInput = document.getElementById('room-code-input');
const maxPlayersSelect = document.getElementById('max-players-select');
const menuError = document.getElementById('menu-error');
const displayRoomCode = document.getElementById('display-room-code');
const playersList = document.getElementById('players-list');
const playerCountSpan = document.getElementById('player-count');
const playerMaxSpan = document.getElementById('player-max');
const trackSelect = document.getElementById('track-select');
const lapsSelect = document.getElementById('laps-select');
const lobbyMaxSelect = document.getElementById('lobby-max-select');
const btnReady = document.getElementById('btn-ready');
const btnStartRace = document.getElementById('btn-start-race');
const btnBackLobby = document.getElementById('btn-back-lobby');
const countdownOverlay = document.getElementById('countdown-overlay');
const wreckBanner = document.getElementById('wreck-banner');
const killFeed = document.getElementById('kill-feed');
const guideModal = document.getElementById('guide-modal');

let selectedColor = '#a855f7';
let selectedCarId = 'gazelle';
let myId = null;
let currentRoom = null;
let garageScene = null;
let garageCam = null;
let garageRenderer = null;
let garageCarGroup = null;

// Render Car Selector
const carSelectorEl = document.getElementById('car-selector');
function renderCarSelector() {
  carSelectorEl.innerHTML = '';
  CAR_CATALOG.forEach((car) => {
    const card = document.createElement('div');
    card.className = `car-card ${car.id === selectedCarId ? 'active' : ''}`;
    card.innerHTML = `<div class="car-code">${car.code}</div><div class="car-sub">${car.sub}</div>`;
    card.addEventListener('click', () => {
      selectedCarId = car.id;
      renderCarSelector();
      updateCarStatsUI(car);
      if (currentRoom) socket.emit('updatePlayerProfile', { carId: selectedCarId });
    });
    carSelectorEl.appendChild(card);
  });
}

function updateCarStatsUI(car) {
  document.getElementById('stat-speed').style.width = `${car.speed}%`;
  document.getElementById('stat-speed-val').textContent = car.speed;
  document.getElementById('stat-grip').style.width = `${car.grip}%`;
  document.getElementById('stat-grip-val').textContent = car.grip;
  document.getElementById('stat-armor').style.width = `${car.armor}%`;
  document.getElementById('stat-armor-val').textContent = car.armor;
  document.getElementById('garage-car-name').textContent = car.code;
  document.getElementById('garage-car-badge').textContent = car.sub;
  if (typeof updateGaragePreviewCar === 'function') updateGaragePreviewCar();
}

document.getElementById('btn-prev-car').addEventListener('click', () => {
  const idx = CAR_CATALOG.findIndex((c) => c.id === selectedCarId);
  const nextIdx = (idx - 1 + CAR_CATALOG.length) % CAR_CATALOG.length;
  selectedCarId = CAR_CATALOG[nextIdx].id;
  renderCarSelector();
  updateCarStatsUI(CAR_CATALOG[nextIdx]);
});

document.getElementById('btn-next-car').addEventListener('click', () => {
  const idx = CAR_CATALOG.findIndex((c) => c.id === selectedCarId);
  const nextIdx = (idx + 1) % CAR_CATALOG.length;
  selectedCarId = CAR_CATALOG[nextIdx].id;
  renderCarSelector();
  updateCarStatsUI(CAR_CATALOG[nextIdx]);
});
renderCarSelector();
updateCarStatsUI(CAR_CATALOG[0]);

// Guide Modal Controls
document.getElementById('btn-open-guide').addEventListener('click', () => guideModal.classList.add('open'));
document.getElementById('btn-close-guide').addEventListener('click', () => guideModal.classList.remove('open'));
document.getElementById('btn-confirm-guide').addEventListener('click', () => guideModal.classList.remove('open'));

// Color picker
document.querySelectorAll('.color-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('active'));
    dot.classList.add('active');
    selectedColor = dot.dataset.color;
    if (typeof updateGaragePreviewCar === 'function') updateGaragePreviewCar();
    if (currentRoom) socket.emit('updatePlayerProfile', { color: selectedColor });
  });
});

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove('active'));
  screens[name].classList.add('active');
}

document.getElementById('btn-create-room').addEventListener('click', () => {
  const playerName = playerNameInput.value.trim() || 'KAI-01';
  const maxPlayers = Number(maxPlayersSelect.value);
  socket.emit('createRoom', { playerName, color: selectedColor, carId: selectedCarId, maxPlayers }, (res) => {
    if (res.ok) {
      myId = res.playerId;
      currentRoom = res.room;
      updateLobbyUI(res.room);
      showScreen('lobby');
    } else {
      menuError.textContent = res.error;
    }
  });
});

document.getElementById('btn-join-room').addEventListener('click', () => {
  const playerName = playerNameInput.value.trim() || 'KAI-01';
  const code = roomCodeInput.value.trim();
  if (!code) {
    menuError.textContent = 'الرجاء إدخال كود الغرفة.';
    return;
  }
  socket.emit('joinRoom', { code, playerName, color: selectedColor, carId: selectedCarId }, (res) => {
    if (res.ok) {
      myId = res.playerId;
      currentRoom = res.room;
      updateLobbyUI(res.room);
      showScreen('lobby');
    } else {
      menuError.textContent = res.error;
    }
  });
});

document.getElementById('btn-copy-code').addEventListener('click', () => {
  if (!currentRoom) return;
  navigator.clipboard.writeText(currentRoom.code);
  const btn = document.getElementById('btn-copy-code');
  btn.textContent = 'تم النسخ';
  setTimeout(() => (btn.textContent = 'نسخ'), 1500);
});

[trackSelect, lapsSelect, lobbyMaxSelect].forEach((sel) => {
  sel.addEventListener('change', () => {
    socket.emit('updateSettings', {
      track: trackSelect.value,
      laps: Number(lapsSelect.value),
      maxPlayers: Number(lobbyMaxSelect.value)
    });
  });
});

btnReady.addEventListener('click', () => socket.emit('toggleReady'));
btnStartRace.addEventListener('click', () => socket.emit('startRace'));
btnBackLobby.addEventListener('click', () => socket.emit('returnToLobby'));

function updateLobbyUI(room) {
  currentRoom = room;
  displayRoomCode.textContent = room.code;
  playerCountSpan.textContent = room.players.length;
  playerMaxSpan.textContent = room.maxPlayers;
  trackSelect.value = room.track;
  lapsSelect.value = String(room.laps);
  lobbyMaxSelect.value = String(room.maxPlayers);

  const isHost = room.hostId === myId;
  trackSelect.disabled = !isHost;
  lapsSelect.disabled = !isHost;
  lobbyMaxSelect.disabled = !isHost;
  btnStartRace.style.display = isHost ? 'block' : 'none';
  btnBackLobby.style.display = isHost ? 'block' : 'none';

  playersList.innerHTML = '';
  room.players.forEach((p) => {
    const car = CAR_CATALOG.find((c) => c.id === p.carId) || CAR_CATALOG[0];
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="player-tag">
        <span class="player-color-box" style="background:${p.color}"></span>
        <span>${p.name} <small style="color:#00f0ff;font-family:Orbitron">[${car.code}]</small></span>
      </div>
      <span class="${p.ready ? 'badge-ready' : 'badge-wait'}">${p.isHost ? 'HOST' : p.ready ? 'READY' : 'WAIT'}</span>
    `;
    playersList.appendChild(li);
  });
}

socket.on('roomUpdate', updateLobbyUI);
socket.on('backToLobby', (room) => {
  stopGameLoop();
  updateLobbyUI(room);
  showScreen('lobby');
});

// ========================
// 3D RACING ENGINE + BLUR VFX
// ========================
let scene, camera, renderer, composer = null, animFrameId;
let trackPoints = [];
let trackBankAngles = null;
let trackBoostPads = [];
let trackColliders = [];
let trackCausticsTex = null;
let skidMarks = [];
let myCar = null;
let remoteCars = new Map();
let pickups = [];

// Procedural Web Audio Engine & Racing SFX (Zero external files)
const SoundEngine = (() => {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;

  function unlock() {
    if (muted) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (!engineOsc && ctx) {
      engineOsc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      engineGain = ctx.createGain();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 55;
      filter.type = 'lowpass';
      filter.frequency.value = 280;
      engineGain.gain.value = 0;
      engineOsc.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc.start();
    }
  }

  function updateEngine(speedRatio, active) {
    if (!ctx || !engineOsc || !engineGain) return;
    const now = ctx.currentTime;
    if (!active || muted) {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    const freq = 52 + Math.min(1.6, Math.abs(speedRatio)) * 135;
    const vol = 0.035 + Math.min(1, Math.abs(speedRatio)) * 0.045;
    engineOsc.frequency.setTargetAtTime(freq, now, 0.05);
    engineGain.gain.setTargetAtTime(vol, now, 0.05);
  }

  function playTone(freqStart, freqEnd, dur, type = 'triangle', vol = 0.14) {
    if (muted || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  return {
    unlock,
    updateEngine,
    stopEngine: () => updateEngine(0, false),
    playBoost: () => playTone(160, 520, 0.35, 'sawtooth', 0.12),
    playFire: () => playTone(680, 140, 0.22, 'square', 0.12),
    playRepair: () => playTone(420, 880, 0.28, 'sine', 0.14),
    playCrash: () => playTone(120, 35, 0.22, 'sawtooth', 0.18),
    toggleMute: () => {
      muted = !muted;
      if (muted) updateEngine(0, false);
      return muted;
    }
  };
})();

window.addEventListener('keydown', () => SoundEngine.unlock(), { once: true });
window.addEventListener('pointerdown', () => SoundEngine.unlock(), { once: true });
let projectiles = [];
let mines = [];
let particles = [];
let keys = {};
let raceActive = false;
let raceStartTime = 0;
let totalLaps = 3;
let lastSyncTime = 0;
let cameraShake = 0;

const POWERUP_TYPES = [
  { id: 'shunt', name: 'SHUNT // صاروخ', color: 0xff2a2a },
  { id: 'bolt', name: 'BOLT // طاقة', color: 0x00f0ff },
  { id: 'nitro', name: 'NITRO // نيترو', color: 0x39ff14 },
  { id: 'shield', name: 'SHIELD // درع', color: 0x3b82f6 },
  { id: 'mine', name: 'MINE // لغم', color: 0xff9900 },
  { id: 'repair', name: 'REPAIR // إصلاح', color: 0xff007f }
];

let myPowerups = [null, null, null];
let activeSlot = 0;

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!raceActive) return;
  if (e.code === 'Space') {
    e.preventDefault();
    fireActivePowerup();
  } else if (e.code === 'KeyQ') {
    activeSlot = (activeSlot + 2) % 3;
    updatePowerupHUD();
  } else if (e.code === 'KeyE') {
    activeSlot = (activeSlot + 1) % 3;
    updatePowerupHUD();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Multi-touch controls for Phones & Tablets
function bindTouchHold(btnId, keyCode) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    keys[keyCode] = true;
    btn.classList.add('pressed');
  };
  const release = (e) => {
    e.preventDefault();
    keys[keyCode] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('touchcancel', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
}

bindTouchHold('touch-left', 'KeyA');
bindTouchHold('touch-right', 'KeyD');
bindTouchHold('touch-gas', 'KeyW');
bindTouchHold('touch-brake', 'KeyS');

const touchFireBtn = document.getElementById('touch-fire');
if (touchFireBtn) {
  const triggerFire = (e) => {
    e.preventDefault();
    if (raceActive) fireActivePowerup();
  };
  touchFireBtn.addEventListener('touchstart', triggerFire, { passive: false });
  touchFireBtn.addEventListener('mousedown', triggerFire);
}

const POWERUP_ICONS = {
  shunt: '<svg viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M7 2v11h3v9l7-12h-4l4-8z"/></svg>',
  nitro: '<svg viewBox="0 0 24 24"><path d="M13 3L4 14h6l-1 7 9-11h-6l1-7zM19 14l-3 7 6-7h-3z"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>',
  mine: '<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2v1.07a7 7 0 0 1 3.54 1.47l.76-.76a2 2 0 1 1 2.83 2.83l-.76.76A7 7 0 0 1 21.84 13H23a2 2 0 1 1 0 4h-1.16a7 7 0 0 1-1.47 3.54l.76.76a2 2 0 1 1-2.83 2.83l-.76-.76A7 7 0 0 1 14 24.84V26a2 2 0 1 1-4 0v-1.16a7 7 0 0 1-3.54-1.47l-.76.76a2 2 0 1 1-2.83-2.83l.76-.76A7 7 0 0 1 2.16 17H1a2 2 0 1 1 0-4h1.16a7 7 0 0 1 1.47-3.54l-.76-.76a2 2 0 1 1 2.83-2.83l.76.76A7 7 0 0 1 10 5.07V4a2 2 0 0 1 2-2z"/></svg>',
  repair: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
  empty: '<svg viewBox="0 0 24 24" style="opacity:0.22"><circle cx="12" cy="12" r="5"/></svg>'
};

function switchPowerupSlot() {
  activeSlot = (activeSlot + 1) % 3;
  updatePowerupHUD();
}

const btnSwitchPowerup = document.getElementById('btn-switch-powerup');
if (btnSwitchPowerup) {
  btnSwitchPowerup.addEventListener('touchstart', (e) => { e.preventDefault(); switchPowerupSlot(); }, { passive: false });
  btnSwitchPowerup.addEventListener('click', switchPowerupSlot);
}

const touchSwitchBtn = document.getElementById('touch-switch');
if (touchSwitchBtn) {
  touchSwitchBtn.addEventListener('touchstart', (e) => { e.preventDefault(); switchPowerupSlot(); }, { passive: false });
  touchSwitchBtn.addEventListener('click', switchPowerupSlot);
}

// Tap any powerup slot to select (or fire if already active)
document.querySelectorAll('#powerup-slots .slot').forEach((slotEl) => {
  const onTap = (e) => {
    e.preventDefault();
    const idx = Number(slotEl.dataset.slot);
    if (activeSlot === idx && raceActive) {
      fireActivePowerup();
    } else {
      activeSlot = idx;
      updatePowerupHUD();
    }
  };
  slotEl.addEventListener('touchstart', onTap, { passive: false });
  slotEl.addEventListener('click', onTap);
});

function createSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.45, 'rgba(226,232,240,0.45)');
  g.addColorStop(1, 'rgba(226,232,240,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createSparkTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,190,60,0.9)');
  g.addColorStop(1, 'rgba(255,80,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const SMOKE_TEX = createSmokeTexture();
const SPARK_TEX = createSparkTexture();

function createCarPanelNormalMap() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgb(128,128,255)';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle micro metallic flake + automotive panel seam lines
  for (let i = 0; i < 2500; i++) {
    const nx = 122 + Math.floor(Math.random() * 12);
    const ny = 122 + Math.floor(Math.random() * 12);
    ctx.fillStyle = `rgb(${nx},${ny},255)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
  }
  ctx.strokeStyle = 'rgb(100,128,220)';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 240, 240);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

const CAR_PANEL_NORMAL = createCarPanelNormalMap();

function createDecalTexture(bgHex, drawFn) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);
  drawFn(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function addCartoonDriver(parent, y, z, helmetColor, visorColor = 0x00f0ff, style = 'racer') {
  const driver = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const helmMat = new THREE.MeshStandardMaterial({ color: helmetColor, roughness: 0.3, metalness: 0.25 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.5, 12), suitMat);
  torso.position.y = 0.25;
  driver.add(torso);

  // Steering wheel in front of driver
  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.04, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  wheelRim.position.set(0, 0.42, 0.42);
  wheelRim.rotation.x = -0.5;
  driver.add(wheelRim);

  if (style === 'alien') {
    // Blue 3-eyed alien from UFO image
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 }));
    head.position.y = 0.72;
    driver.add(head);
    [-0.14, 0, 0.14].forEach((ex, i) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      eye.position.set(ex, 0.76 + (i === 1 ? 0.07 : 0), 0.34);
      driver.add(eye);
    });
  } else if (style === 'robot') {
    // White/cyan robot with swept fin from Cyber Pod image
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), helmMat);
    head.position.y = 0.72;
    driver.add(head);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 14), new THREE.MeshBasicMaterial({ color: visorColor }));
    visor.position.set(0, 0.72, 0.1);
    driver.add(visor);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 6), helmMat);
    fin.rotation.x = -0.7;
    fin.position.set(0, 1.05, -0.15);
    driver.add(fin);
  } else {
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), helmMat);
    head.position.y = 0.72;
    head.castShadow = true;
    driver.add(head);
    const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.17, 0.24), new THREE.MeshBasicMaterial({ color: visorColor }));
    goggles.position.set(0, 0.75, 0.27);
    driver.add(goggles);
  }

  driver.position.set(0, y, z);
  parent.add(driver);
  return driver;
}

function addChunkyWheel(group, wx, wy, wz, radius, width, tireColor, rimColor) {
  const steerGroup = new THREE.Group();
  const spinGroup = new THREE.Group();

  // Realistic rubber tire with chamfered sidewall
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 24),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.1 })
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  spinGroup.add(tire);

  // Brake disc + red caliper
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width * 0.4, 18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.25 })
  );
  disc.rotation.z = Math.PI / 2;
  spinGroup.add(disc);

  // 5-Spoke Alloy Rim
  const alloyMat = new THREE.MeshStandardMaterial({ color: rimColor, metalness: 0.88, roughness: 0.18 });
  const rimBarrel = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.62, radius * 0.07, 8, 20),
    alloyMat
  );
  rimBarrel.rotation.y = Math.PI / 2;
  rimBarrel.position.x = wx > 0 ? width * 0.46 : -width * 0.46;
  spinGroup.add(rimBarrel);

  for (let s = 0; s < 5; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.05, radius * 1.12, 0.08), alloyMat);
    spoke.rotation.x = (s * Math.PI) / 5;
    spoke.position.x = wx > 0 ? width * 0.46 : -width * 0.46;
    spinGroup.add(spoke);
  }

  steerGroup.add(spinGroup);
  steerGroup.position.set(wx, wy, wz);
  group.add(steerGroup);
  return { steerGroup, spinGroup };
}

function enhanceWithFresnelAndSSS(material, rimColorHex = 0x00f0ff, sssColorHex = 0xff7b54) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: new THREE.Color(rimColorHex) };
    shader.uniforms.uSssColor = { value: new THREE.Color(sssColorHex) };
    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform vec3 uSssColor;\n` +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        // Fresnel Rim Light + Subsurface Scattering approximation
        vec3 viewDirN = normalize(vViewPosition);
        float fresnel = pow(1.0 - clamp(dot(normal, viewDirN), 0.0, 1.0), 3.0);
        gl_FragColor.rgb += uRimColor * fresnel * 0.35;
        float sssWrap = clamp(0.45 - dot(normal, vec3(0.3, 0.8, 0.4)), 0.0, 1.0);
        gl_FragColor.rgb += uSssColor * sssWrap * 0.12;
        #include <dithering_fragment>
        `
      );
  };
  return material;
}

function createCarMesh(colorHex, carId) {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const paintMat = enhanceWithFresnelAndSSS(
    new THREE.MeshPhysicalMaterial({
      color: colorHex,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      normalMap: CAR_PANEL_NORMAL,
      normalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 1.75
    }),
    colorHex,
    colorHex
  );
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.14 });
  const whiteMat = enhanceWithFresnelAndSSS(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      metalness: 0.35,
      roughness: 0.2,
      clearcoat: 0.9,
      normalMap: CAR_PANEL_NORMAL,
      normalScale: new THREE.Vector2(0.15, 0.15),
      envMapIntensity: 1.5
    }),
    0x38bdf8,
    0xfff1f2
  );
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1220, metalness: 0.92, roughness: 0.05, clearcoat: 1.0, transparent: true, opacity: 0.72, envMapIntensity: 2.0 });

  const wheels = [];
  const taillights = [];

  if (carId === 'gazelle') {
    // GAZELLE TOUR BUS — Purple/blue articulated tour bus with black waves, stars, "Gazelle" script & panoramic glass!
    const busTex = createDecalTexture('#7e22ce', (ctx) => {
      const grad = ctx.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#9333ea');
      grad.addColorStop(0.55, '#4f46e5');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Black wavy hair stripes on upper edge
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(256, 0);
      ctx.lineTo(256, 75);
      ctx.bezierCurveTo(180, 105, 90, 45, 0, 82);
      ctx.closePath();
      ctx.fill();

      // Pink/cyan swooshes & white stars
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(0, 195);
      ctx.quadraticCurveTo(128, 130, 256, 175);
      ctx.lineTo(256, 230);
      ctx.lineTo(0, 235);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      [[35, 115], [75, 95], [210, 110], [185, 200], [50, 210]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Bold orange "Gazelle" logo
      ctx.font = 'italic 900 54px Georgia';
      ctx.fillStyle = '#fb923c';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.strokeText('Gazelle', 26, 162);
      ctx.fillText('Gazelle', 26, 162);
    });
    const busMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ map: busTex, metalness: 0.55, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.2, 0.2), envMapIntensity: 1.7 }), 0xc084fc, 0xf472b6);

    const busShape = new THREE.Shape();
    busShape.moveTo(-2.7, 0.35);
    busShape.lineTo(2.6, 0.35);
    busShape.quadraticCurveTo(2.95, 0.9, 2.5, 1.85);
    busShape.quadraticCurveTo(1.8, 2.35, 0.6, 2.38);
    busShape.lineTo(-2.55, 2.35);
    busShape.quadraticCurveTo(-2.85, 1.8, -2.7, 0.35);

    const busGeo = new THREE.ExtrudeGeometry(busShape, { depth: 2.25, bevelEnabled: true, bevelSegments: 4, bevelSize: 0.2, bevelThickness: 0.2 });
    busGeo.rotateY(Math.PI / 2);
    busGeo.translate(-1.125, 0, 0);
    const busMesh = new THREE.Mesh(busGeo, busMat);
    busMesh.castShadow = true;
    bodyGroup.add(busMesh);

    // Dark curved panoramic front windshield
    const frontGlass = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 20, 14, 0, Math.PI, 0, Math.PI * 0.55),
      new THREE.MeshPhysicalMaterial({ color: 0x090d16, metalness: 0.9, roughness: 0.06, clearcoat: 1.0 })
    );
    frontGlass.scale.set(0.95, 1.15, 0.95);
    frontGlass.rotation.x = -0.35;
    frontGlass.position.set(0, 1.25, 1.85);
    bodyGroup.add(frontGlass);

    // Articulated accordion joint near rear
    const joint = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.0, 0.38), darkMat);
    joint.position.set(0, 1.35, -1.65);
    bodyGroup.add(joint);

    [[-1.25, 0.46, 1.75], [1.25, 0.46, 1.75], [-1.25, 0.46, -1.05], [1.25, 0.46, -1.05], [-1.25, 0.46, -2.25], [1.25, 0.46, -2.25]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.46, 0.38, 0x111827, 0xc084fc));
    });
  } else if (carId === 'giraffe') {
    // GIRAFFE VAN — Extra-tall vertical cream & spotted camper van with giraffe head poking out!
    const giraffeTex = createDecalTexture('#fef3c7', (ctx) => {
      ctx.fillStyle = '#d97706';
      [[38, 45, 24], [115, 35, 28], [200, 60, 26], [65, 130, 30], [160, 145, 25], [220, 180, 28], [45, 215, 26], [135, 225, 30]].forEach(([gx, gy, gr]) => {
        ctx.beginPath();
        ctx.ellipse(gx, gy, gr, gr * 0.78, 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    const spotMat = new THREE.MeshPhysicalMaterial({ map: giraffeTex, metalness: 0.35, roughness: 0.22, clearcoat: 0.9, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.18, 0.18), envMapIntensity: 1.5 });
    const creamMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, metalness: 0.35, roughness: 0.2, clearcoat: 0.9, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.15, 0.15), envMapIntensity: 1.5 });

    const vanLower = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.25, 2.0, 20), spotMat);
    vanLower.scale.set(1.0, 1.0, 1.55);
    vanLower.position.set(0, 1.35, 0);
    vanLower.castShadow = true;
    bodyGroup.add(vanLower);

    const vanTop = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.18, 1.45, 20), creamMat);
    vanTop.scale.set(1.0, 1.0, 1.5);
    vanTop.position.set(0, 2.95, 0);
    vanTop.castShadow = true;
    bodyGroup.add(vanTop);

    // Tall vertical panoramic windshield
    const tallGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.14, 2.4, 16, 1, false, -0.7, 1.4), glassMat);
    tallGlass.position.set(0, 2.25, 0.85);
    bodyGroup.add(tallGlass);

    // Giraffe neck & cute head sticking out upper side window!
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.1, 10), spotMat);
    neck.position.set(0.95, 3.35, -0.35);
    neck.rotation.z = -0.55;
    bodyGroup.add(neck);
    const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), spotMat);
    gHead.scale.set(1.3, 0.9, 0.9);
    gHead.position.set(1.35, 3.82, -0.35);
    bodyGroup.add(gHead);
    // Tiny ossicones (horns)
    [-0.08, 0.08].forEach((hz) => {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.22, 6), darkMat);
      horn.position.set(1.3, 4.08, -0.35 + hz);
      bodyGroup.add(horn);
    });

    [[-1.18, 0.48, 1.1], [1.18, 0.48, 1.1], [-1.18, 0.48, -1.1], [1.18, 0.48, -1.1]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.48, 0.38, 0x111827, 0xfef3c7));
    });
  } else if (carId === 'rhino') {
    // RHINOMOBILE — Olive-green rounded armored 4x4 with roof cage, silver grille & curved rhino horn on hood!
    const oliveMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ color: 0x4d6b43, roughness: 0.28, metalness: 0.45, clearcoat: 0.85, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 1.6 }), 0x84cc16, 0x4d6b43);
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.15 });

    const domeBody = new THREE.Mesh(new THREE.SphereGeometry(1.55, 22, 16), oliveMat);
    domeBody.scale.set(0.92, 0.95, 1.45);
    domeBody.position.set(0, 1.35, -0.1);
    domeBody.castShadow = true;
    bodyGroup.add(domeBody);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 1.55), oliveMat);
    hood.position.set(0, 0.95, 1.45);
    hood.castShadow = true;
    bodyGroup.add(hood);

    // Chrome front grille + silver rhino horn on hood!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.45, 0.16), chromeMat);
    grille.position.set(0, 0.85, 2.25);
    bodyGroup.add(grille);

    const rhinoHorn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.75, 10), chromeMat);
    rhinoHorn.position.set(0, 1.55, 1.95);
    rhinoHorn.rotation.x = 0.42;
    bodyGroup.add(rhinoHorn);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.6, 0.15), glassMat);
    windshield.position.set(0, 1.68, 1.05);
    windshield.rotation.x = -0.35;
    bodyGroup.add(windshield);

    // Roof luggage cage
    const roofRack = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 8, 20), darkMat);
    roofRack.rotation.x = Math.PI / 2;
    roofRack.position.set(0, 2.75, -0.2);
    bodyGroup.add(roofRack);

    [[-1.38, 0.64, 1.45], [1.38, 0.64, 1.45], [-1.38, 0.64, -1.45], [1.38, 0.64, -1.45]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.64, 0.5, 0x111827, 0x94a3b8));
    });
  } else if (carId === 'limo') {
    // KOSLOV'S LIMO — Long sleek icy-white/blue stretched Cadillac limousine with glowing cyan underglow!
    const iceMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, metalness: 0.72, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.15, 0.15), envMapIntensity: 1.8 }), 0x38bdf8, 0xe0f2fe);
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.95, roughness: 0.1 });

    const limoLower = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.68, 6.6), iceMat);
    limoLower.position.set(0, 0.72, 0);
    limoLower.castShadow = true;
    bodyGroup.add(limoLower);

    const limoRoof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 3.9), iceMat);
    limoRoof.position.set(0, 1.3, -0.35);
    limoRoof.castShadow = true;
    bodyGroup.add(limoRoof);

    // Tinted limousine side windows & windshield
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.44, 3.4), new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.85 }));
    sideGlass.position.set(0, 1.28, -0.35);
    bodyGroup.add(sideGlass);

    // Chrome Cadillac grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 0.15), chromeMat);
    grille.position.set(0, 0.72, 3.32);
    bodyGroup.add(grille);

    // Extra bright cyan neon underglow strip
    const neonStrip = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 6.4), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    neonStrip.position.set(0, 0.25, 0);
    group.add(neonStrip);

    [[-1.12, 0.44, 2.2], [1.12, 0.44, 2.2], [-1.12, 0.44, -2.2], [1.12, 0.44, -2.2]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.44, 0.32, 0x111827, 0xe2e8f0));
    });
  } else if (carId === 'meerkat') {
    // MEERKAT CAR — Rounded yellow & red Swiss-cheese bubble van with meerkat heads poking out the top!
    const cheeseTex = createDecalTexture('#facc15', (ctx) => {
      ctx.fillStyle = '#92400e';
      [[55, 65, 22], [175, 55, 26], [120, 140, 28], [205, 175, 20], [50, 205, 24]].forEach(([hx, hy, hr]) => {
        ctx.beginPath();
        ctx.arc(hx, hy, hr, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    const cheeseMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ map: cheeseTex, metalness: 0.42, roughness: 0.18, clearcoat: 0.95, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.18, 0.18), envMapIntensity: 1.6 }), 0xfacc15, 0xfef08a);
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 });

    const pod = new THREE.Mesh(new THREE.SphereGeometry(1.48, 24, 18), cheeseMat);
    pod.scale.set(0.95, 0.92, 1.48);
    pod.position.set(0, 1.32, 0);
    pod.castShadow = true;
    bodyGroup.add(pod);

    const redSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.42, 0.48, 22), redMat);
    redSkirt.scale.set(0.96, 1, 1.45);
    redSkirt.position.set(0, 0.65, 0);
    bodyGroup.add(redSkirt);

    const bubbleWindshield = new THREE.Mesh(new THREE.SphereGeometry(1.18, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), glassMat);
    bubbleWindshield.rotation.x = Math.PI * 0.38;
    bubbleWindshield.position.set(0, 1.42, 0.95);
    bodyGroup.add(bubbleWindshield);

    // 4 cute meerkat heads poking out of the roof!
    [[-0.45, 2.55, 0.25], [0.45, 2.55, 0.25], [-0.4, 2.5, -0.55], [0.4, 2.5, -0.55]].forEach(([mx, my, mz]) => {
      const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }));
      mHead.position.set(mx, my, mz);
      bodyGroup.add(mHead);
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
      snout.position.set(mx, my - 0.04, mz + 0.2);
      bodyGroup.add(snout);
    });

    [[-1.25, 0.44, 1.2], [1.25, 0.44, 1.2], [-1.25, 0.44, -1.2], [1.25, 0.44, -1.2]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.44, 0.36, 0x111827, 0xf8fafc));
    });
  } else if (carId === 'tiger') {
    // TIGER CAR — Smooth rounded orange sports coupe with bold black tiger stripes!
    const tigerTex = createDecalTexture('#f97316', (ctx) => {
      ctx.fillStyle = '#0f172a';
      for (let y = 10; y < 256; y += 38) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(128, y + 18, 256, y - 5);
        ctx.lineTo(256, y + 14);
        ctx.quadraticCurveTo(128, y + 32, 0, y + 16);
        ctx.closePath();
        ctx.fill();
      }
    });
    const tigerMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ map: tigerTex, metalness: 0.55, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.05, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.18, 0.18), envMapIntensity: 1.7 }), 0xf97316, 0xfb923c);

    const body = new THREE.Mesh(new THREE.SphereGeometry(1.38, 24, 18), tigerMat);
    body.scale.set(0.95, 0.62, 1.78);
    body.position.set(0, 0.85, 0);
    body.castShadow = true;
    bodyGroup.add(body);

    const cabin = new THREE.Mesh(new THREE.SphereGeometry(1.05, 20, 14), glassMat);
    cabin.scale.set(0.92, 0.68, 1.2);
    cabin.position.set(0, 1.35, -0.2);
    bodyGroup.add(cabin);

    const roofCap = new THREE.Mesh(new THREE.SphereGeometry(0.96, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.4), tigerMat);
    roofCap.scale.set(0.95, 0.55, 1.15);
    roofCap.position.set(0, 1.52, -0.25);
    bodyGroup.add(roofCap);

    [[-1.22, 0.46, 1.4], [1.22, 0.46, 1.4], [-1.22, 0.46, -1.4], [1.22, 0.46, -1.4]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.46, 0.36, 0x111827, 0xfacc15));
    });
  } else if (carId === 'pinkpod') {
    // KITTY POD — Cute rounded pink micro-car with cat/mouse ears on top!
    const pinkMat = enhanceWithFresnelAndSSS(new THREE.MeshPhysicalMaterial({ color: 0xf472b6, metalness: 0.58, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.05, normalMap: CAR_PANEL_NORMAL, normalScale: new THREE.Vector2(0.18, 0.18), envMapIntensity: 1.7 }), 0xf9a8d4, 0xec4899);

    const pod = new THREE.Mesh(new THREE.SphereGeometry(1.28, 22, 16), pinkMat);
    pod.scale.set(0.95, 0.82, 1.35);
    pod.position.set(0, 1.05, 0);
    pod.castShadow = true;
    bodyGroup.add(pod);

    const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 14), glassMat);
    cabin.scale.set(0.95, 0.85, 1.05);
    cabin.position.set(0, 1.52, -0.1);
    bodyGroup.add(cabin);

    // Cute cat ears on roof!
    [-0.52, 0.52].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 12), pinkMat);
      ear.position.set(ex, 2.28, -0.1);
      ear.rotation.z = ex > 0 ? -0.25 : 0.25;
      bodyGroup.add(ear);
    });

    [[-1.15, 0.44, 1.15], [1.15, 0.44, 1.15], [-1.15, 0.44, -1.15], [1.15, 0.44, -1.15]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.44, 0.34, 0x111827, 0xf472b6));
    });
  } else {
    // RED CONVERTIBLE (uses photorealistic ferrari.glb) + DZ POWER (uses milk_truck.glb)
    const templateKey = carId === 'dzvan' ? 'truck' : 'ferrari';
    const tpl = glbTemplates[templateKey] || glbTemplates.ferrari;

    if (tpl) {
      const model = tpl.clone();
      const bodyColor = carId === 'redconv' ? 0xef4444 : colorHex;
      const customBodyMat = enhanceWithFresnelAndSSS(
        new THREE.MeshPhysicalMaterial({
          color: bodyColor,
          metalness: 0.72,
          roughness: 0.14,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06
        }),
        bodyColor,
        bodyColor
      );
      const customRimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.18 });

      const glbWheels = [];
      model.traverse((child) => {
        if (child.isMesh) {
          if (child.name === 'body' || (templateKey === 'truck' && child.name === 'Cesium_Milk_Truck')) {
            child.material = customBodyMat;
          } else if (child.name && child.name.startsWith('rim_')) {
            child.material = customRimMat;
          }
        }
        if (child.name && (child.name.startsWith('wheel_') || child.name.includes('Wheels'))) {
          glbWheels.push(child);
        }
      });
      bodyGroup.add(model);

      if (carId === 'redconv') {
        // Fox & Wolf characters inside the red convertible!
        addCartoonDriver(bodyGroup, 0.55, -0.1, 0xf97316, 0x0f172a);
      }

      if (carId === 'dzvan') {
        const dishGroup = new THREE.Group();
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 10), darkMat);
        mast.position.y = 0.25;
        dishGroup.add(mast);
        const bowl = new THREE.Mesh(
          new THREE.SphereGeometry(0.82, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, side: THREE.DoubleSide })
        );
        bowl.position.set(0, 0.85, 0);
        bowl.rotation.x = Math.PI * 0.65;
        dishGroup.add(bowl);
        dishGroup.position.set(0, 2.35, -0.6);
        dishGroup.rotation.y = 0.4;
        bodyGroup.add(dishGroup);
      }

      glbWheels.forEach((gw) => {
        wheels.push({ steerGroup: new THREE.Group(), spinGroup: gw });
      });
    } else {
      const gtMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 4.6), paintMat);
      gtMesh.position.y = 0.6;
      bodyGroup.add(gtMesh);
    }
  }

  // Headlights & Dynamic Taillights
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
  [-0.72, 0.72].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), headMat);
    hl.position.set(x, carId === 'titan' ? 1.65 : 0.8, 2.25);
    bodyGroup.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.12), tailMat);
    tl.position.set(x, carId === 'titan' ? 1.65 : 0.9, -2.25);
    bodyGroup.add(tl);
    taillights.push(tl);
  });

  // Neon Underglow
  const underglow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 4.2),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  underglow.rotation.x = Math.PI / 2;
  underglow.position.y = 0.08;
  group.add(underglow);

  // Nitro Exhaust Flames
  const flameGroup = new THREE.Group();
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.9 });
  [-0.45, 0.45].forEach((x) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.9, 8), flameMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(x, 0.5, -3.1);
    flameGroup.add(cone);
  });
  flameGroup.visible = false;
  bodyGroup.add(flameGroup);

  // Shield dome
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3.4, 18, 18),
    new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.32, wireframe: true })
  );
  shieldMesh.visible = false;
  group.add(shieldMesh);

  // Repair aura ring
  const repairRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.14, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x39ff14, transparent: true, opacity: 0.85 })
  );
  repairRing.rotation.x = Math.PI / 2;
  repairRing.position.y = 0.8;
  repairRing.visible = false;
  group.add(repairRing);

  return { group, bodyGroup, shieldMesh, flameGroup, repairRing, taillights, wheels };
}

function spawnSmoke(pos, count = 2, scale = 1.2, tint = 0xdbeafe, speed = 0.08) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: SMOKE_TEX,
      color: tint,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.15, (Math.random() - 0.5) * 0.5));
    sprite.scale.set(scale, scale, 1);
    scene.add(sprite);
    particles.push({
      mesh: sprite,
      vel: new THREE.Vector3((Math.random() - 0.5) * speed, 0.035 + Math.random() * 0.04, (Math.random() - 0.5) * speed),
      isSmoke: true,
      grow: 0.045,
      life: 34
    });
  }
}

function spawnParticles(pos, colorHex, count = 16, speedScale = 0.55) {
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: SPARK_TEX,
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    const sz = 0.32 + Math.random() * 0.28;
    sprite.scale.set(sz, sz, 1);
    scene.add(sprite);
    particles.push({
      mesh: sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * speedScale,
        0.15 + Math.random() * speedScale * 0.7,
        (Math.random() - 0.5) * speedScale
      ),
      isSmoke: false,
      life: 24 + Math.floor(Math.random() * 12)
    });
  }
}

function triggerScreenVFX(id, ms = 450) {
  const el = document.getElementById(id);
  el.classList.add('active');
  setTimeout(() => el.classList.remove('active'), ms);
}

function init3DScene(room, grid) {
  const canvas = document.getElementById('game-canvas');
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.5, 2200);
  if (renderer) {
    renderer.dispose();
  }
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // Hemisphere + Shadow-casting Sun Light
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.75));
  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
  dirLight.position.set(220, 380, 180);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 20;
  dirLight.shadow.camera.far = 1400;
  const d = 650;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  scene.add(dirLight);

  const built = buildThemedTrack(scene, room.track, POWERUP_TYPES);
  trackPoints = built.points;
  trackBankAngles = built.bankAngles || null;
  trackBoostPads = built.boostPads || [];
  trackColliders = built.colliders || [];
  pickups = built.pickups;
  skidMarks = [];
  trackCausticsTex = built.causticsTex || null;
  document.getElementById('hud-stage').textContent = built.trackName;

  // Emissive Bloom + Cinematic Color Grading Post-Processing (with safe fallback)
  composer = null;
  try {
    if (typeof THREE.EffectComposer === 'function' && typeof THREE.UnrealBloomPass === 'function') {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      const bloomPass = new THREE.UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.46,
        0.58,
        0.76
      );
      composer.addPass(bloomPass);

      if (typeof THREE.ShaderPass === 'function') {
        const ColorGradingShader = {
          uniforms: { tDiffuse: { value: null } },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D tDiffuse;
            varying vec2 vUv;
            void main() {
              vec4 tex = texture2D(tDiffuse, vUv);
              vec3 c = tex.rgb;
              c = clamp((c - 0.5) * 1.07 + 0.5, 0.0, 1.0);
              float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
              c = mix(vec3(lum), c, 1.14);
              vec3 shadowTint = vec3(0.95, 0.99, 1.06);
              vec3 highlightTint = vec3(1.04, 1.01, 0.96);
              c *= mix(shadowTint, highlightTint, smoothstep(0.15, 0.85, lum));
              float dist = distance(vUv, vec2(0.5));
              c *= 1.0 - smoothstep(0.42, 0.92, dist) * 0.16;
              gl_FragColor = vec4(c, tex.a);
            }
          `
        };
        const gradePass = new THREE.ShaderPass(ColorGradingShader);
        gradePass.renderToScreen = true;
        composer.addPass(gradePass);
      }
    }
  } catch (e) {
    composer = null;
  }

  // Generate metallic environment reflections from sky & floor
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = scene.background;
    envScene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.5));
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  } catch (e) {}

  remoteCars.clear();
  projectiles = [];
  mines = [];
  particles = [];
  myPowerups = [null, null, null];
  activeSlot = 0;
  updatePowerupHUD();

  const startP = trackPoints[0];
  const nextP = trackPoints[1];
  const startAngle = Math.atan2(nextP.x - startP.x, nextP.z - startP.z);

  grid.forEach((p) => {
    const { group, bodyGroup, shieldMesh, flameGroup, repairRing, taillights, wheels } = createCarMesh(p.color, p.carId);
    const row = Math.floor(p.gridIndex / 3);
    const col = ((p.gridIndex % 3) - 1) * 7.5;
    const backOffset = new THREE.Vector3(Math.sin(startAngle), 0, Math.cos(startAngle)).multiplyScalar(-row * 8);
    const sideOffset = new THREE.Vector3(Math.cos(startAngle), 0, -Math.sin(startAngle)).multiplyScalar(col);

    group.position.copy(startP).add(backOffset).add(sideOffset);
    group.rotation.y = startAngle;
    scene.add(group);

    if (p.id === myId) {
      const stats = CAR_CATALOG.find((c) => c.id === p.carId) || CAR_CATALOG[0];

      // Real SpotLight Headlights illuminating the road ahead!
      const headLight = new THREE.SpotLight(0xfffbeb, 2.2, 85, Math.PI / 4.5, 0.5, 1.3);
      headLight.position.set(0, 1.15, 2.2);
      const lightTarget = new THREE.Object3D();
      lightTarget.position.set(0, 0.2, 26);
      group.add(lightTarget);
      headLight.target = lightTarget;
      group.add(headLight);

      myCar = {
        mesh: group,
        bodyGroup,
        shieldMesh,
        flameGroup,
        repairRing,
        taillights,
        wheels,
        stats,
        speed: 0,
        lastBoostAt: 0,
        health: stats.maxHp,
        maxHp: stats.maxHp,
        shieldUntil: 0,
        nitroUntil: 0,
        repairUntil: 0,
        wreckedUntil: 0,
        lap: 1,
        progress: 0,
        closestIdx: 0,
        finished: false
      };
    } else {
      remoteCars.set(p.id, {
        id: p.id,
        name: p.name,
        mesh: group,
        shieldMesh,
        flameGroup,
        repairRing,
        targetPos: group.position.clone(),
        targetRotY: startAngle,
        lap: 1,
        progress: 0
      });
    }
  });

  totalLaps = room.laps;
  document.getElementById('hud-lap').textContent = `1/${totalLaps}`;
  document.getElementById('hud-hp-text').textContent = '100%';
  document.getElementById('hud-hp-bar').style.width = '100%';
}

function updatePowerupHUD() {
  const slots = document.querySelectorAll('#powerup-slots .slot');
  slots.forEach((el, idx) => {
    el.classList.toggle('active', idx === activeSlot);
    const p = myPowerups[idx];
    if (p) {
      const hex = '#' + p.color.toString(16).padStart(6, '0');
      el.innerHTML = POWERUP_ICONS[p.id] || POWERUP_ICONS.empty;
      el.style.color = hex;
      el.style.borderColor = idx === activeSlot ? '#00f0ff' : hex;
    } else {
      el.innerHTML = POWERUP_ICONS.empty;
      el.style.color = '#64748b';
      el.style.borderColor = idx === activeSlot ? '#00f0ff' : 'rgba(255,255,255,0.18)';
    }
  });

  if (touchFireBtn) {
    const activeP = myPowerups[activeSlot];
    if (activeP) {
      const hex = '#' + activeP.color.toString(16).padStart(6, '0');
      touchFireBtn.innerHTML = POWERUP_ICONS[activeP.id];
      touchFireBtn.style.color = hex;
      touchFireBtn.style.borderColor = hex;
    } else {
      touchFireBtn.innerHTML = POWERUP_ICONS.empty;
      touchFireBtn.style.color = '#64748b';
      touchFireBtn.style.borderColor = 'rgba(255,255,255,0.2)';
    }
  }
}

function fireActivePowerup() {
  const p = myPowerups[activeSlot];
  if (!p || !myCar || performance.now() < myCar.wreckedUntil) return;
  myPowerups[activeSlot] = null;
  updatePowerupHUD();

  const now = performance.now();
  if (p.id === 'nitro') {
    myCar.nitroUntil = now + 3000;
    SoundEngine.playBoost();
  } else if (p.id === 'shield') {
    myCar.shieldUntil = now + 6500;
  } else if (p.id === 'repair') {
    myCar.health = Math.min(myCar.maxHp, myCar.health + Math.round(myCar.maxHp * 0.45));
    myCar.repairUntil = now + 1200;
    triggerScreenVFX('vfx-repair', 650);
    SoundEngine.playRepair();
  } else if (p.id === 'bolt' || p.id === 'shunt') {
    SoundEngine.playFire();
    const dir = new THREE.Vector3(Math.sin(myCar.mesh.rotation.y), 0, Math.cos(myCar.mesh.rotation.y));
    let targetId = null;
    if (p.id === 'shunt') {
      let bestDist = Infinity;
      remoteCars.forEach((rc) => {
        const d = rc.mesh.position.distanceTo(myCar.mesh.position);
        if (d < bestDist) {
          bestDist = d;
          targetId = rc.id;
        }
      });
    }
    spawnProjectile(myId, myCar.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), dir, p.id, targetId);
    socket.emit('usePowerup', {
      type: p.id,
      targetId,
      x: myCar.mesh.position.x,
      y: myCar.mesh.position.y + 1,
      z: myCar.mesh.position.z,
      dx: dir.x,
      dz: dir.z
    });
  } else if (p.id === 'mine') {
    const pos = myCar.mesh.position.clone();
    spawnMine(myId, pos);
    socket.emit('usePowerup', { type: 'mine', x: pos.x, y: pos.y, z: pos.z });
  }
}

function getNearestTrackIndex(pos) {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < trackPoints.length; i++) {
    const d = pos.distanceToSquared(trackPoints[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function spawnProjectile(ownerId, pos, dir, type, targetId = null) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(type === 'shunt' ? 0.95 : 0.6, 10, 10),
    new THREE.MeshBasicMaterial({ color: type === 'shunt' ? 0xff2a2a : 0x00f0ff })
  );
  mesh.position.copy(pos);
  scene.add(mesh);
  const trackIdx = getNearestTrackIndex(pos);
  projectiles.push({
    ownerId,
    targetId,
    mesh,
    dir: dir.clone().normalize(),
    type,
    trackIdx,
    lateral: 0,
    stepsTravelled: 0,
    life: type === 'shunt' ? 120 : 65
  });
}

function spawnMine(ownerId, pos) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.25, 0.5, 12),
    new THREE.MeshBasicMaterial({ color: 0xff9900 })
  );
  mesh.position.set(pos.x, pos.y + 0.3, pos.z);
  scene.add(mesh);
  mines.push({ ownerId, mesh, life: 650 });
}

const SKID_GEO = new THREE.PlaneGeometry(0.42, 1.3);
const SKID_MAT = new THREE.MeshBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.42, depthWrite: false });

function spawnSkidMark(pos, yaw) {
  const m = new THREE.Mesh(SKID_GEO, SKID_MAT);
  m.position.set(pos.x, pos.y + 0.09, pos.z);
  m.rotation.order = 'YXZ';
  m.rotation.y = yaw;
  m.rotation.x = -Math.PI / 2;
  scene.add(m);
  skidMarks.push(m);
  if (skidMarks.length > 180) {
    const old = skidMarks.shift();
    scene.remove(old);
  }
}

function addKillFeed(text) {
  const div = document.createElement('div');
  div.className = 'kill-item';
  div.textContent = text;
  killFeed.prepend(div);
  setTimeout(() => div.remove(), 4500);
}

function applyDamage(amount, attackerName) {
  if (!myCar || performance.now() < myCar.shieldUntil || performance.now() < myCar.wreckedUntil) return;
  myCar.health -= amount;
  myCar.speed *= 0.55;
  cameraShake = 0.8;
  triggerScreenVFX('vfx-damage', 380);
  spawnParticles(myCar.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff0055, 18, 0.7);

  if (myCar.health <= 0) {
    myCar.health = 0;
    myCar.wreckedUntil = performance.now() + 2200;
    myCar.speed = 0;
    cameraShake = 1.6;
    spawnParticles(myCar.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff7b00, 38, 1.1);
    wreckBanner.style.display = 'block';
    socket.emit('playerWrecked', { attackerName });
    setTimeout(() => {
      if (myCar) {
        myCar.health = myCar.maxHp;
        wreckBanner.style.display = 'none';
      }
    }, 2200);
  }
}

function gameLoop() {
  animFrameId = requestAnimationFrame(gameLoop);
  const now = performance.now();

  if (myCar && raceActive) {
    const isNitro = now < myCar.nitroUntil;
    const isShield = now < myCar.shieldUntil;
    const isRepair = now < myCar.repairUntil;
    const isWrecked = now < myCar.wreckedUntil;

    myCar.shieldMesh.visible = isShield;
    myCar.shieldMesh.rotation.y += 0.04;
    myCar.flameGroup.visible = isNitro && !isWrecked;
    if (myCar.flameGroup.visible) {
      myCar.flameGroup.scale.z = 0.8 + Math.random() * 0.6;
    }
    myCar.repairRing.visible = isRepair;
    if (isRepair) {
      myCar.repairRing.position.y = 0.4 + ((now % 600) / 600) * 1.6;
      myCar.repairRing.scale.setScalar(0.9 + Math.sin(now * 0.02) * 0.15);
    }
    if (isWrecked && Math.random() < 0.45) {
      spawnParticles(myCar.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 0xff5500, 3, 0.35);
    }
    document.getElementById('vfx-nitro').classList.toggle('active', isNitro && !isWrecked);

    // Dynamic FOV for Blur Speed sensation
    const targetFov = isNitro ? 92 : 70 + Math.abs(myCar.speed) * 8;
    camera.fov += (targetFov - camera.fov) * 0.12;
    camera.updateProjectionMatrix();

    if (!isWrecked) {
      const maxSpeed = isNitro ? myCar.stats.maxSpeed * 1.55 : myCar.stats.maxSpeed;
      const accel = isNitro ? myCar.stats.accel * 1.85 : myCar.stats.accel;

      if (keys['KeyW'] || keys['ArrowUp']) {
        myCar.speed = Math.min(maxSpeed, myCar.speed + accel);
      } else if (keys['KeyS'] || keys['ArrowDown']) {
        myCar.speed = Math.max(-0.4, myCar.speed - 0.038);
      } else {
        myCar.speed *= 0.975;
      }

      const turnSpeed = myCar.stats.turn * (myCar.speed >= 0 ? 1 : -1);
      let steerInput = 0;
      if (Math.abs(myCar.speed) > 0.02) {
        if (keys['KeyA'] || keys['ArrowLeft']) {
          myCar.mesh.rotation.y += turnSpeed;
          steerInput = 1;
        }
        if (keys['KeyD'] || keys['ArrowRight']) {
          myCar.mesh.rotation.y -= turnSpeed;
          steerInput = -1;
        }
      }

      myCar.mesh.position.x += Math.sin(myCar.mesh.rotation.y) * myCar.speed;
      myCar.mesh.position.z += Math.cos(myCar.mesh.rotation.y) * myCar.speed;

      // Realistic front wheel steering & spinning
      myCar.wheels.forEach((w, idx) => {
        w.spinGroup.rotation.x += myCar.speed * 0.65;
        if (idx < 2) {
          w.steerGroup.rotation.y += (steerInput * 0.38 - w.steerGroup.rotation.y) * 0.25;
        }
      });

      // Body roll in corners & pitch on throttle/brake
      const isBraking = !!(keys['KeyS'] || keys['ArrowDown']);
      const isAccel = !!(keys['KeyW'] || keys['ArrowUp']);
      const targetRoll = steerInput * Math.min(0.09, Math.abs(myCar.speed) * 0.07);
      const targetPitch = isBraking ? 0.045 : isAccel ? -0.025 : 0;
      myCar.bodyGroup.rotation.z += (targetRoll - myCar.bodyGroup.rotation.z) * 0.18;
      myCar.bodyGroup.rotation.x += (targetPitch - myCar.bodyGroup.rotation.x) * 0.18;

      // Brake lights glow
      myCar.taillights.forEach((tl) => {
        tl.scale.setScalar(isBraking ? 1.35 : 1.0);
      });

      // Realistic billowing tire smoke + Skid Marks on asphalt when drifting or braking hard!
      const isDrifting = steerInput !== 0 && Math.abs(myCar.speed) > 0.72;
      const isHardBraking = isBraking && Math.abs(myCar.speed) > 0.55;
      if ((isDrifting || isHardBraking) && Math.random() < 0.7) {
        const sinY = Math.sin(myCar.mesh.rotation.y);
        const cosY = Math.cos(myCar.mesh.rotation.y);
        const rightX = cosY;
        const rightZ = -sinY;
        [-0.95, 0.95].forEach((sideOffset) => {
          const tirePos = new THREE.Vector3(
            myCar.mesh.position.x - sinY * 1.65 + rightX * sideOffset,
            myCar.mesh.position.y,
            myCar.mesh.position.z - cosY * 1.65 + rightZ * sideOffset
          );
          spawnSkidMark(tirePos, myCar.mesh.rotation.y);
        });
        const rearCenter = myCar.mesh.position.clone().add(new THREE.Vector3(-sinY * 2.1, 0.25, -cosY * 2.1));
        spawnSmoke(rearCenter, 1, 1.05, 0xe2e8f0, 0.06);
      } else if (isAccel && Math.abs(myCar.speed) < 0.45 && Math.random() < 0.35) {
        const rearCenter = myCar.mesh.position.clone().add(
          new THREE.Vector3(-Math.sin(myCar.mesh.rotation.y) * 2.1, 0.25, -Math.cos(myCar.mesh.rotation.y) * 2.1)
        );
        spawnSmoke(rearCenter, 1, 0.9, 0xe2e8f0, 0.05);
      }
      // Subtle exhaust smoke at idle/cruise
      if (Math.random() < 0.18 && !isNitro) {
        const exPos = myCar.mesh.position.clone().add(
          new THREE.Vector3(-Math.sin(myCar.mesh.rotation.y) * 2.35, 0.38, -Math.cos(myCar.mesh.rotation.y) * 2.35)
        );
        spawnSmoke(exPos, 1, 0.55, 0x94a3b8, 0.03);
      }

      SoundEngine.updateEngine(myCar.speed / myCar.stats.maxSpeed, true);
    } else {
      SoundEngine.updateEngine(0, false);
    }

    // Track progress & 3D elevation + wall clamping
    let bestIdx = myCar.closestIdx;
    let bestDist = Infinity;
    for (let i = 0; i < trackPoints.length; i++) {
      const dx = myCar.mesh.position.x - trackPoints[i].x;
      const dz = myCar.mesh.position.z - trackPoints[i].z;
      const d = dx * dx + dz * dz;
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    const curPt = trackPoints[bestIdx];
    const nextPt = trackPoints[(bestIdx + 2) % trackPoints.length];
    const trackTangent = new THREE.Vector3(nextPt.x - curPt.x, 0, nextPt.z - curPt.z).normalize();
    const trackRight = new THREE.Vector3(trackTangent.z, 0, -trackTangent.x).normalize();
    const bankAngle = trackBankAngles ? trackBankAngles[bestIdx] : 0;

    // Exact banked road surface Y at car's lateral offset so tires sit 100% flush on the asphalt!
    const toCarHoriz = new THREE.Vector3(myCar.mesh.position.x - curPt.x, 0, myCar.mesh.position.z - curPt.z);
    const signedLat = toCarHoriz.dot(trackRight);
    const targetSurfaceY = curPt.y + signedLat * Math.sin(bankAngle) + 0.14;
    myCar.mesh.position.y += (targetSurfaceY - myCar.mesh.position.y) * 0.65;

    // Subtle pitch on ramps/slopes + Banked Curve roll
    const slope = Math.atan2(nextPt.y - curPt.y, Math.hypot(nextPt.x - curPt.x, nextPt.z - curPt.z) || 1);
    myCar.mesh.rotation.x += (-slope - myCar.mesh.rotation.x) * 0.2;
    myCar.mesh.rotation.z += (bankAngle - myCar.mesh.rotation.z) * 0.2;

    // Physical Collisions with Tunnels, Pillars, and Track Obstacles!
    for (let c = 0; c < trackColliders.length; c++) {
      const col = trackColliders[c];
      const dx = myCar.mesh.position.x - col.x;
      const dz = myCar.mesh.position.z - col.z;
      const dist = Math.hypot(dx, dz);
      const minSep = col.radius + 1.65;
      if (dist > 0.001 && dist < minSep) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minSep - dist;
        myCar.mesh.position.x += nx * (overlap + 0.25);
        myCar.mesh.position.z += nz * (overlap + 0.25);

        const impactSpeed = Math.abs(myCar.speed);
        if (impactSpeed > 0.35) {
          myCar.speed *= -0.38;
          cameraShake = Math.max(cameraShake, 0.9);
          SoundEngine.playCrash();
          triggerScreenVFX('vfx-damage', 220);
          spawnParticles(
            new THREE.Vector3(col.x + nx * col.radius, myCar.mesh.position.y + 0.8, col.z + nz * col.radius),
            0xffaa00,
            16,
            0.7
          );
          if (!myCar.lastObstacleHit || now - myCar.lastObstacleHit > 600) {
            myCar.lastObstacleHit = now;
            applyDamage(6, col.label || 'عائق');
          }
        } else {
          myCar.speed *= -0.2;
        }
      }
    }

    // Boost Pads check
    if (now - myCar.lastBoostAt > 1200) {
      for (let b = 0; b < trackBoostPads.length; b++) {
        if (myCar.mesh.position.distanceTo(trackBoostPads[b].pos) < trackBoostPads[b].radius) {
          myCar.nitroUntil = Math.max(myCar.nitroUntil, now + 1800);
          myCar.lastBoostAt = now;
          SoundEngine.playBoost();
          break;
        }
      }
    }

    if (myCar.closestIdx > trackPoints.length * 0.8 && bestIdx < trackPoints.length * 0.2) {
      myCar.lap++;
      if (myCar.lap > totalLaps && !myCar.finished) {
        myCar.finished = true;
        raceActive = false;
        socket.emit('playerFinished', { finishTime: Date.now() - raceStartTime });
      }
    }
    myCar.closestIdx = bestIdx;
    myCar.progress = bestIdx / trackPoints.length;

    // Realistic Track Barrier Collision Physics (aligned with visible curb/guardrail at 23.2)
    const maxLateral = 23.2;
    const distFromCenter = Math.hypot(myCar.mesh.position.x - curPt.x, myCar.mesh.position.z - curPt.z);
    if (distFromCenter > maxLateral) {
      const toCar = new THREE.Vector3(myCar.mesh.position.x - curPt.x, 0, myCar.mesh.position.z - curPt.z);
      if (toCar.lengthSq() > 0.0001) {
        const outwardNormal = toCar.clone().normalize();
        const wallNormal = outwardNormal.clone().negate();

        // Clamp cleanly inside guardrail
        myCar.mesh.position.x = curPt.x + outwardNormal.x * maxLateral;
        myCar.mesh.position.z = curPt.z + outwardNormal.z * maxLateral;

        // Compute impact angle against the barrier
        const carFwd = new THREE.Vector3(Math.sin(myCar.mesh.rotation.y), 0, Math.cos(myCar.mesh.rotation.y));
        const impact = Math.max(0, carFwd.dot(outwardNormal)); // 0 = parallel scrape, 1 = head-on hit

        // Deflect car heading smoothly along barrier tangent (realistic wall-slide / bounce)
        const trackTangent = new THREE.Vector3(nextPt.x - curPt.x, 0, nextPt.z - curPt.z).normalize();
        const tangentDir = carFwd.dot(trackTangent) >= 0 ? trackTangent : trackTangent.clone().negate();
        const targetYaw = Math.atan2(tangentDir.x, tangentDir.z);
        let yawDiff = targetYaw - myCar.mesh.rotation.y;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        myCar.mesh.rotation.y += yawDiff * (0.28 + impact * 0.35);

        // Push inward slightly based on impact force
        myCar.mesh.position.addScaledVector(wallNormal, 0.25 + impact * 0.6);

        if (impact > 0.55 && Math.abs(myCar.speed) > 0.55) {
          // Hard slam into barrier
          myCar.speed *= -0.32;
          cameraShake = Math.max(cameraShake, 0.85);
          SoundEngine.playCrash();
          triggerScreenVFX('vfx-damage', 180);
          spawnParticles(myCar.mesh.position.clone().addScaledVector(outwardNormal, 1.1).add(new THREE.Vector3(0, 0.7, 0)), 0xffaa00, 14, 0.65);
        } else {
          // Wall-scrape friction & continuous sparks
          myCar.speed *= 0.94 - impact * 0.18;
          if (Math.abs(myCar.speed) > 0.3) {
            cameraShake = Math.max(cameraShake, 0.22);
            if (Math.random() < 0.65) {
              const contactPt = myCar.mesh.position.clone().addScaledVector(outwardNormal, 1.15);
              contactPt.y = myCar.mesh.position.y + 0.6;
              spawnParticles(contactPt, 0xffcc33, 3, 0.38);
            }
          }
        }
      }
    }

    // Blur-style Car-to-Car Collisions & Ramming
    remoteCars.forEach((rc) => {
      const diff = myCar.mesh.position.clone().sub(rc.mesh.position);
      diff.y = 0;
      const dist = diff.length();
      const minSep = 3.6;
      if (dist > 0.001 && dist < minSep) {
        const pushDir = diff.normalize();
        const overlap = minSep - dist;
        myCar.mesh.position.addScaledVector(pushDir, overlap * 0.7);
        myCar.speed *= 0.88;
        cameraShake = Math.max(cameraShake, 0.45);

        const sparkPos = myCar.mesh.position.clone().lerp(rc.mesh.position, 0.5);
        sparkPos.y = 0.8;
        spawnParticles(sparkPos, 0xfacc15, 6, 0.45);

        if (!myCar.lastRamAt || now - myCar.lastRamAt > 450) {
          myCar.lastRamAt = now;
          const ramPower = isNitro || myCar.stats.id === 'titan' ? 18 : 8;
          if (Math.abs(myCar.speed) > 0.55) {
            socket.emit('hitPlayer', { targetId: rc.id, damage: ramPower, type: 'ram' });
          }
        }
      }
    });

    // Pickups
    pickups.forEach((pk) => {
      if (!pk.active && now > pk.respawnAt) {
        pk.active = true;
        pk.mesh.visible = true;
      }
      if (pk.active) {
        pk.mesh.rotation.y += 0.05;
        if (myCar.mesh.position.distanceTo(pk.mesh.position) < 3.3) {
          const emptyIdx = myPowerups.indexOf(null);
          if (emptyIdx !== -1) {
            myPowerups[emptyIdx] = pk.type;
            updatePowerupHUD();
          }
          pk.active = false;
          pk.mesh.visible = false;
          pk.respawnAt = now + 7000;
          socket.emit('pickupCollected', { pickupIndex: pk.index });
        }
      }
    });

    // HUD Telemetry
    const hpPct = Math.max(0, Math.round((myCar.health / myCar.maxHp) * 100));
    document.getElementById('hud-speed').textContent = Math.round(Math.abs(myCar.speed) * 195);
    document.getElementById('hud-lap').textContent = `${Math.min(myCar.lap, totalLaps)}/${totalLaps}`;
    document.getElementById('hud-hp-text').textContent = `${hpPct}%`;
    document.getElementById('hud-hp-bar').style.width = `${hpPct}%`;

    const allScores = [{ id: myId, score: myCar.lap + myCar.progress }];
    remoteCars.forEach((rc) => allScores.push({ id: rc.id, score: rc.lap + rc.progress }));
    allScores.sort((a, b) => b.score - a.score);
    const myPos = allScores.findIndex((s) => s.id === myId) + 1;
    document.getElementById('hud-pos').textContent = `${myPos}/${allScores.length}`;

    if (now - lastSyncTime > 50) {
      lastSyncTime = now;
      socket.emit('playerState', {
        x: myCar.mesh.position.x,
        y: myCar.mesh.position.y,
        z: myCar.mesh.position.z,
        rotY: myCar.mesh.rotation.y,
        speed: myCar.speed,
        health: hpPct,
        shield: isShield,
        nitro: isNitro,
        lap: myCar.lap,
        progress: myCar.progress
      });
    }
  }

  // Remote cars interpolation
  remoteCars.forEach((rc) => {
    rc.mesh.position.lerp(rc.targetPos, 0.25);
    rc.mesh.rotation.y += (rc.targetRotY - rc.mesh.rotation.y) * 0.25;
  });

  // Projectiles (Shunt follows track curves AND homes in on target car!)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];

    if (pr.type === 'shunt' && trackPoints.length > 0) {
      // Advance forward along track ONCE (never loop a full lap)
      pr.trackIdx = (pr.trackIdx + 2) % trackPoints.length;
      pr.stepsTravelled += 2;
      if (pr.stepsTravelled >= Math.floor(trackPoints.length * 0.4)) {
        pr.life = 0;
      }
      const centerPt = trackPoints[pr.trackIdx];
      const nextPt = trackPoints[(pr.trackIdx + 1) % trackPoints.length];
      const forward = nextPt.clone().sub(centerPt).normalize();
      const right = new THREE.Vector3(forward.z, 0, -forward.x);

      let targetPos = null;
      if (pr.targetId === myId && myCar) {
        targetPos = myCar.mesh.position;
      } else if (pr.targetId) {
        const rc = remoteCars.get(pr.targetId);
        if (rc) targetPos = rc.mesh.position;
      }

      if (targetPos) {
        const toTarget = targetPos.clone().sub(centerPt);
        const desiredLat = Math.max(-20.5, Math.min(20.5, toTarget.dot(right)));
        pr.lateral += (desiredLat - pr.lateral) * 0.22;
      }

      const nextPos = centerPt.clone().addScaledVector(right, pr.lateral);
      nextPos.y = centerPt.y + 1.1;
      pr.mesh.position.lerp(nextPos, 0.65);
    } else {
      pr.mesh.position.addScaledVector(pr.dir, 3.0);
    }
    pr.life--;

    if (Math.random() < 0.5) {
      spawnParticles(pr.mesh.position.clone(), pr.type === 'shunt' ? 0xff2a2a : 0x00f0ff, 1, 0.12);
    }

    if (pr.ownerId === myId) {
      remoteCars.forEach((rc) => {
        if (pr.mesh.position.distanceTo(rc.mesh.position) < 3.2) {
          socket.emit('hitPlayer', { targetId: rc.id, damage: pr.type === 'shunt' ? 35 : 22, type: pr.type });
          spawnParticles(rc.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff2a2a, 18, 0.75);
          pr.life = 0;
        }
      });
    }

    if (pr.life <= 0) {
      scene.remove(pr.mesh);
      projectiles.splice(i, 1);
    }
  }

  // Mines
  for (let i = mines.length - 1; i >= 0; i--) {
    const m = mines[i];
    m.life--;
    if (myCar && m.ownerId !== myId && myCar.mesh.position.distanceTo(m.mesh.position) < 3.1) {
      applyDamage(35, 'MINE');
      addKillFeed('انفجر لغم في سيارتك!');
      m.life = 0;
    }
    if (m.life <= 0) {
      scene.remove(m.mesh);
      mines.splice(i, 1);
    }
  }

  // Realistic Smoke & Spark Particles update
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.mesh.position.add(pt.vel);
    if (pt.isSmoke) {
      pt.mesh.scale.x += pt.grow;
      pt.mesh.scale.y += pt.grow;
      pt.mesh.material.opacity *= 0.93;
      pt.vel.multiplyScalar(0.96);
    } else {
      pt.vel.y -= 0.028;
      pt.mesh.material.opacity *= 0.92;
    }
    pt.life--;
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
      if (pt.mesh.material) pt.mesh.material.dispose();
      particles.splice(i, 1);
    }
  }

  // Camera follow + shake
  if (myCar) {
    const camOffset = new THREE.Vector3(-Math.sin(myCar.mesh.rotation.y) * 11, 5.0, -Math.cos(myCar.mesh.rotation.y) * 11);
    const desired = myCar.mesh.position.clone().add(camOffset);
    if (cameraShake > 0.05) {
      desired.x += (Math.random() - 0.5) * cameraShake;
      desired.y += (Math.random() - 0.5) * cameraShake;
      cameraShake *= 0.85;
    }
    camera.position.lerp(desired, 0.18);
    camera.lookAt(myCar.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)));
  }

  if (trackCausticsTex) {
    trackCausticsTex.offset.x = (trackCausticsTex.offset.x + 0.0012) % 1;
    trackCausticsTex.offset.y = (trackCausticsTex.offset.y + 0.0008) % 1;
  }

  if (composer) {
    try {
      composer.render();
    } catch (e) {
      composer = null;
      renderer.render(scene, camera);
    }
  } else {
    renderer.render(scene, camera);
  }
}

function stopGameLoop() {
  raceActive = false;
  SoundEngine.stopEngine();
  if (animFrameId) cancelAnimationFrame(animFrameId);
  document.getElementById('vfx-nitro').classList.remove('active');
}

// Socket events
socket.on('raceStarting', ({ room, grid }) => {
  showScreen('game');
  init3DScene(room, grid);
  raceActive = false;
  gameLoop();

  let count = 3;
  countdownOverlay.style.display = 'block';
  countdownOverlay.textContent = count;
  const iv = setInterval(() => {
    count--;
    if (count > 0) countdownOverlay.textContent = count;
    else if (count === 0) countdownOverlay.textContent = 'GO!';
    else {
      countdownOverlay.style.display = 'none';
      clearInterval(iv);
    }
  }, 1000);
});

socket.on('raceGo', ({ startTime }) => {
  raceActive = true;
  raceStartTime = startTime;
});

socket.on('playerUpdate', (data) => {
  const rc = remoteCars.get(data.id);
  if (!rc) return;
  rc.targetPos.set(data.x, data.y, data.z);
  rc.targetRotY = data.rotY;
  rc.shieldMesh.visible = !!data.shield;
  rc.flameGroup.visible = !!data.nitro;
  rc.lap = data.lap;
  rc.progress = data.progress;
});

socket.on('powerupFired', (data) => {
  if (data.type === 'bolt' || data.type === 'shunt') {
    spawnProjectile(data.fromId, new THREE.Vector3(data.x, data.y, data.z), new THREE.Vector3(data.dx, 0, data.dz), data.type, data.targetId || null);
  } else if (data.type === 'mine') {
    spawnMine(data.fromId, new THREE.Vector3(data.x, data.y, data.z));
  }
});

socket.on('playerHit', ({ fromName, targetId, targetName, damage }) => {
  addKillFeed(`${fromName} أصاب ${targetName}`);
  if (targetId === myId) applyDamage(damage, fromName);
});

socket.on('wreckEvent', ({ victimId, victimName, attackerName }) => {
  addKillFeed(attackerName ? `${attackerName} دمّر ${victimName}!` : `تحطمت سيارة ${victimName}!`);
  const rc = remoteCars.get(victimId);
  if (rc) spawnParticles(rc.mesh.position.clone().add(new THREE.Vector3(0, 1, 0)), 0xff7b00, 32, 1.0);
});

socket.on('pickupTaken', ({ pickupIndex }) => {
  const pk = pickups[pickupIndex];
  if (pk) {
    pk.active = false;
    pk.mesh.visible = false;
    pk.respawnAt = performance.now() + 7000;
  }
});

socket.on('raceEnded', ({ results }) => {
  stopGameLoop();
  const list = document.getElementById('results-list');
  list.innerHTML = '';
  results.forEach((r, idx) => {
    const li = document.createElement('li');
    const sec = (r.finishTime / 1000).toFixed(2);
    li.innerHTML = `
      <div class="player-tag">
        <strong style="font-family:Orbitron;color:#00f0ff">#${idx + 1}</strong>
        <span class="player-color-box" style="background:${r.color}"></span>
        <span>${r.name}</span>
      </div>
      <span style="font-family:Orbitron">${sec}s</span>
    `;
    list.appendChild(li);
  });
  showScreen('results');
});

window.addEventListener('resize', () => {
  if (camera && renderer) {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  }
});

// ========================
// LIVE 3D GARAGE SHOWCASE
// ========================

function initGaragePreview() {
  const canvas = document.getElementById('garage-canvas');
  if (!canvas || typeof THREE === 'undefined') return;
  try {
    garageScene = new THREE.Scene();
    const initW = (canvas.parentElement && canvas.parentElement.clientWidth) || 500;
    const initH = (canvas.parentElement && canvas.parentElement.clientHeight) || 225;
    garageCam = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
    garageCam.position.set(6.4, 3.3, 7.0);
    garageCam.lookAt(0, 1.2, 0);

    try {
      garageRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) {
      garageRenderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
    }
    garageRenderer.setSize(initW, initH, false);
    garageRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    garageScene.add(new THREE.AmbientLight(0xffffff, 1.0));
    garageScene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.95));
    const keyLight = new THREE.DirectionalLight(0x00f0ff, 1.15);
    keyLight.position.set(6, 10, 6);
    garageScene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xff0055, 0.85);
    rimLight.position.set(-6, 5, -6);
    garageScene.add(rimLight);
    const frontFill = new THREE.DirectionalLight(0xffffff, 0.7);
    frontFill.position.set(0, 4, 8);
    garageScene.add(frontFill);

    // Glowing turntable podium
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.5, 0.25, 36),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.2 })
    );
    podium.position.y = -0.15;
    garageScene.add(podium);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.25, 0.06, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    ring.rotation.x = Math.PI / 2;
    garageScene.add(ring);

    updateGaragePreviewCar();

    let lastW = 0;
    let lastH = 0;
    function animateGarage() {
      requestAnimationFrame(animateGarage);
      if (screens.menu.classList.contains('active')) {
        const w = (canvas.parentElement && canvas.parentElement.clientWidth) || 0;
        const h = (canvas.parentElement && canvas.parentElement.clientHeight) || 0;
        if (w > 0 && h > 0 && (w !== lastW || h !== lastH)) {
          lastW = w;
          lastH = h;
          garageCam.aspect = w / h;
          garageCam.updateProjectionMatrix();
          garageRenderer.setSize(w, h, false);
        }
        if (garageCarGroup) garageCarGroup.rotation.y += 0.012;
        garageRenderer.render(garageScene, garageCam);
      }
    }
    animateGarage();
  } catch (err) {
    console.error('Garage preview error:', err);
  }
}

function updateGaragePreviewCar() {
  if (!garageScene) return;
  if (garageCarGroup) garageScene.remove(garageCarGroup);
  const built = createCarMesh(selectedColor, selectedCarId);
  garageCarGroup = built.group;
  garageCarGroup.rotation.y = 0.6;
  garageScene.add(garageCarGroup);
}

initGaragePreview();
