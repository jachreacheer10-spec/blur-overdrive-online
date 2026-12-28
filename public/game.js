const socket = io();

// 6 Realistic Vehicles (Speed, Grip, Armor)
const CAR_CATALOG = [
  { id: 'apex', code: 'FERRARI GT', sub: 'سوبركار', speed: 88, grip: 86, armor: 80, maxSpeed: 1.22, accel: 0.031, turn: 0.044, maxHp: 100 },
  { id: 'viper', code: 'VIPER GT3', sub: 'سرعة قصوى', speed: 98, grip: 74, armor: 72, maxSpeed: 1.38, accel: 0.035, turn: 0.036, maxHp: 90 },
  { id: 'touge', code: 'TOUGE SPEC', sub: 'ثبات عالي', speed: 82, grip: 98, armor: 76, maxSpeed: 1.15, accel: 0.033, turn: 0.056, maxHp: 95 },
  { id: 'titan', code: 'TITAN 4X4', sub: 'دفع رباعي', speed: 76, grip: 76, armor: 100, maxSpeed: 1.08, accel: 0.026, turn: 0.038, maxHp: 145 },
  { id: 'phantom', code: 'APEX LM', sub: 'نموذج سباق', speed: 95, grip: 92, armor: 65, maxSpeed: 1.32, accel: 0.038, turn: 0.050, maxHp: 80 },
  { id: 'dzvan', code: 'DZ POWER', sub: 'شاحنة البث', speed: 82, grip: 80, armor: 95, maxSpeed: 1.15, accel: 0.029, turn: 0.042, maxHp: 130 }
];

// Preload Photorealistic GLB Supercar Model
let ferrariTemplate = null;
if (typeof THREE.GLTFLoader === 'function') {
  const gltfLoader = new THREE.GLTFLoader();
  if (typeof THREE.DRACOLoader === 'function') {
    const dracoLoader = new THREE.DRACOLoader();
    dracoLoader.setDecoderPath('/vendor/draco/');
    gltfLoader.setDRACOLoader(dracoLoader);
  }
  gltfLoader.load('/assets/models/ferrari.glb', (gltf) => {
    ferrariTemplate = gltf.scene;
    ferrariTemplate.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    if (typeof updateGaragePreviewCar === 'function') updateGaragePreviewCar();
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

let selectedColor = '#00f0ff';
let selectedCarId = 'apex';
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
let trackCausticsTex = null;
let myCar = null;
let remoteCars = new Map();
let pickups = [];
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
      metalness: 0.48,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    }),
    colorHex,
    colorHex
  );
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.18 });
  const whiteMat = enhanceWithFresnelAndSSS(
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.28, clearcoat: 0.8 }),
    0x38bdf8,
    0xfff1f2
  );
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, metalness: 0.15, roughness: 0.08, transparent: true, opacity: 0.52 });

  const wheels = [];
  const taillights = [];

  if (carId === 'dzvan') {
    // DZ POWER — NEWS LIVE SATELLITE VAN
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf5f2e9, roughness: 0.35 });
    const greyBumperMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 });

    // Sprinter van sculpted profile
    const vanShape = new THREE.Shape();
    vanShape.moveTo(-2.35, 0.42);
    vanShape.lineTo(2.4, 0.42);
    vanShape.lineTo(2.45, 0.92);
    vanShape.lineTo(1.75, 1.15);
    vanShape.lineTo(0.95, 2.15);
    vanShape.lineTo(-2.25, 2.15);
    vanShape.lineTo(-2.35, 1.1);
    vanShape.closePath();

    const vanGeo = new THREE.ExtrudeGeometry(vanShape, { depth: 2.0, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.12, bevelThickness: 0.12 });
    vanGeo.rotateY(Math.PI / 2);
    vanGeo.translate(-1.0, 0, 0);
    const vanBody = new THREE.Mesh(vanGeo, creamMat);
    vanBody.castShadow = true;
    bodyGroup.add(vanBody);

    // Side mirrors on stalks + recessed cab windows
    [-1.12, 1.12].forEach((mx) => {
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), darkMat);
      stalk.position.set(mx, 1.48, 1.25);
      bodyGroup.add(stalk);
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.16), darkMat);
      mirror.position.set(mx + (mx > 0 ? 0.08 : -0.08), 1.52, 1.25);
      bodyGroup.add(mirror);
    });

    // Front & rear grey bumpers + slatted grille + license plate
    const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.34, 0.28), greyBumperMat);
    fBumper.position.set(0, 0.52, 2.45);
    bodyGroup.add(fBumper);
    const rBumper = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.3, 0.25), greyBumperMat);
    rBumper.position.set(0, 0.5, -2.4);
    bodyGroup.add(rBumper);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.12), darkMat);
    grille.position.set(0, 0.84, 2.42);
    bodyGroup.add(grille);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.05), creamMat);
    plate.position.set(0, 0.52, 2.6);
    bodyGroup.add(plate);

    // Sloped front windshield + A-pillars + driver
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.8, 0.12), glassMat);
    windshield.position.set(0, 1.62, 1.42);
    windshield.rotation.x = -0.62;
    bodyGroup.add(windshield);
    [-0.95, 0.95].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.84, 0.14), creamMat);
      pillar.position.set(px, 1.62, 1.42);
      pillar.rotation.x = -0.62;
      bodyGroup.add(pillar);
    });
    addCartoonDriver(bodyGroup, 1.05, 0.75, 0x1e3a8a, 0xfef08a);

    // Side DZ POWER graphic panel + blue/red stripes
    const dzTex = createDecalTexture('#f5f2e9', (ctx) => {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(0, 185, 256, 71);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, 185);
      ctx.lineTo(130, 145);
      ctx.lineTo(256, 145);
      ctx.lineTo(256, 175);
      ctx.lineTo(135, 175);
      ctx.lineTo(0, 215);
      ctx.closePath();
      ctx.fill();
      ctx.font = '900 84px Arial';
      ctx.fillStyle = '#1e293b';
      ctx.fillText('D', 24, 115);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('Z', 94, 115);
      ctx.font = '900 32px Arial';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('POWER', 26, 152);
    });
    const dzMat = new THREE.MeshStandardMaterial({ map: dzTex, roughness: 0.35 });
    [-1.13, 1.13].forEach((sx) => {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.45), dzMat);
      panel.position.set(sx, 1.25, -1.1);
      panel.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      bodyGroup.add(panel);
    });

    // Open Broadcast Studio Bay (recessed desk, dual glowing monitors & rack)
    const studioBay = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 1.22), darkMat);
    studioBay.position.set(1.06, 1.25, 0.35);
    bodyGroup.add(studioBay);
    const monitor1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.45), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    monitor1.position.set(1.14, 1.48, 0.55);
    bodyGroup.add(monitor1);
    const monitor2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.45), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    monitor2.position.set(1.14, 1.48, 0.05);
    bodyGroup.add(monitor2);

    // Roof rails, comms pod & Satellite Dish!
    [-0.78, 0.78].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 3.0), darkMat);
      rail.position.set(rx, 2.32, -0.5);
      bodyGroup.add(rail);
    });
    const acPod = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.95), creamMat);
    acPod.position.set(0, 2.35, 0.35);
    bodyGroup.add(acPod);

    // Satellite Dish Assembly
    const dishGroup = new THREE.Group();
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 10), greyBumperMat);
    mast.position.y = 0.25;
    dishGroup.add(mast);
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, side: THREE.DoubleSide })
    );
    bowl.position.set(0, 0.85, 0);
    bowl.rotation.x = Math.PI * 0.65;
    dishGroup.add(bowl);
    const feedArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), greyBumperMat);
    feedArm.position.set(0, 0.95, 0.45);
    feedArm.rotation.x = 0.8;
    dishGroup.add(feedArm);
    dishGroup.position.set(0, 2.25, -1.05);
    dishGroup.rotation.y = 0.4;
    bodyGroup.add(dishGroup);

    [[-1.12, 0.48, 1.55], [1.12, 0.48, 1.55], [-1.12, 0.48, -1.45], [1.12, 0.48, -1.45]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.48, 0.36, 0x111827, 0x94a3b8));
    });
  } else if (carId === 'titan') {
    // TITAN 4X4 — Realistic Off-Road SUV / Tactical Truck with A/B/C pillars, spare tire, side steps & rally lights
    const suvShape = new THREE.Shape();
    suvShape.moveTo(-2.3, 0.55);
    suvShape.lineTo(2.35, 0.55);
    suvShape.lineTo(2.4, 1.15);
    suvShape.lineTo(1.2, 1.25);
    suvShape.lineTo(0.7, 1.98);
    suvShape.lineTo(-1.85, 1.98);
    suvShape.lineTo(-2.3, 1.32);
    suvShape.closePath();

    const suvGeo = new THREE.ExtrudeGeometry(suvShape, { depth: 2.05, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.14, bevelThickness: 0.14 });
    suvGeo.rotateY(Math.PI / 2);
    suvGeo.translate(-1.025, 0, 0);
    const suvBody = new THREE.Mesh(suvGeo, paintMat);
    suvBody.castShadow = true;
    bodyGroup.add(suvBody);

    // Flared wheel arches + side step bars + mirrors
    [-1.18, 1.18].forEach((sx) => {
      const stepBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.2), darkMat);
      stepBar.position.set(sx, 0.55, 0);
      bodyGroup.add(stepBar);

      [1.55, -1.55].forEach((az) => {
        const fender = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.35, 1.15), darkMat);
        fender.position.set(sx, 1.05, az);
        bodyGroup.add(fender);
      });

      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), darkMat);
      mirror.position.set(sx + (sx > 0 ? 0.06 : -0.06), 1.48, 0.85);
      bodyGroup.add(mirror);
    });

    const glassCabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.56, 2.35), glassMat);
    glassCabin.position.set(0, 1.62, -0.35);
    bodyGroup.add(glassCabin);

    // Front grille, bull bar & tow hooks
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 0.14), darkMat);
    grille.position.set(0, 1.02, 2.48);
    bodyGroup.add(grille);
    const bullBar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.38, 0.25), darkMat);
    bullBar.position.set(0, 0.78, 2.52);
    bodyGroup.add(bullBar);

    // Roof rack + 4 LED rally spotlights
    const roofRack = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 2.0), darkMat);
    roofRack.position.set(0, 2.15, -0.5);
    bodyGroup.add(roofRack);
    [-0.55, -0.18, 0.18, 0.55].forEach((lx) => {
      const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 12), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      spot.rotation.x = Math.PI / 2;
      spot.position.set(lx, 2.26, 0.45);
      bodyGroup.add(spot);
    });

    // Spare wheel mounted on rear tailgate
    const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.32, 20), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
    spareTire.rotation.x = Math.PI / 2;
    spareTire.position.set(0, 1.25, -2.52);
    bodyGroup.add(spareTire);

    [[-1.32, 0.64, 1.55], [1.32, 0.64, 1.55], [-1.32, 0.64, -1.55], [1.32, 0.64, -1.55]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.64, 0.48, 0x111827, 0xcbd5e1));
    });
  } else if (ferrariTemplate) {
    // PHOTOREALISTIC FERRARI 458 GTB (.GLB) customized per class (apex, viper, touge, phantom)!
    const model = ferrariTemplate.clone();
    model.rotation.y = Math.PI;
    model.scale.set(1.14, 1.14, 1.14);

    const customBodyMat = enhanceWithFresnelAndSSS(
      new THREE.MeshPhysicalMaterial({
        color: colorHex,
        metalness: 0.72,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      }),
      colorHex,
      colorHex
    );
    const rimColor = carId === 'touge' ? 0xfacc15 : carId === 'viper' ? 0x1e293b : carId === 'phantom' ? 0x00f0ff : 0xe2e8f0;
    const customRimMat = new THREE.MeshStandardMaterial({ color: rimColor, metalness: 0.9, roughness: 0.18 });

    const glbWheels = [];
    model.traverse((child) => {
      if (child.isMesh) {
        if (child.name === 'body') {
          child.material = customBodyMat;
        } else if (child.name && child.name.startsWith('rim_')) {
          child.material = customRimMat;
        }
      }
      if (child.name && child.name.startsWith('wheel_')) {
        glbWheels.push(child);
      }
    });
    bodyGroup.add(model);

    // Class-specific Carbon GT Aero Kits!
    if (carId === 'viper' || carId === 'touge' || carId === 'phantom') {
      const wingHeight = carId === 'touge' ? 1.52 : 1.38;
      const wing = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.06, 0.44), darkMat);
      wing.position.set(0, wingHeight, -2.28);
      wing.rotation.x = -0.1;
      wing.castShadow = true;
      bodyGroup.add(wing);

      // Wing endplates
      [-1.22, 1.22].forEach((ex) => {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.52), paintMat);
        plate.position.set(ex, wingHeight - 0.02, -2.28);
        bodyGroup.add(plate);
      });

      [-0.68, 0.68].forEach((sx) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.06, wingHeight - 0.9, 0.18), darkMat);
        strut.position.set(sx, (wingHeight + 0.9) / 2, -2.22);
        bodyGroup.add(strut);
      });

      const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.06, 0.48), darkMat);
      splitter.position.set(0, 0.2, 2.48);
      bodyGroup.add(splitter);
    }

    if (carId === 'viper') {
      // GT3 Front Canards (dive planes)
      [-1.12, 1.12].forEach((cx) => {
        const canard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.42), darkMat);
        canard.position.set(cx, 0.42, 2.15);
        canard.rotation.z = cx > 0 ? -0.25 : 0.25;
        bodyGroup.add(canard);
      });
    }

    if (carId === 'phantom') {
      // Le Mans Roof Scoop + Dorsal Shark Fin
      const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.95), darkMat);
      roofScoop.position.set(0, 1.38, -0.35);
      bodyGroup.add(roofScoop);
      const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 1.15), paintMat);
      sharkFin.position.set(0, 1.36, -1.35);
      bodyGroup.add(sharkFin);
    }

    // Bind GLB wheel meshes to spinGroup so they rotate smoothly while driving
    glbWheels.forEach((gw) => {
      wheels.push({ steerGroup: new THREE.Group(), spinGroup: gw });
    });
  } else {
    // Fallback realistic GT coupe while ferrari.glb loads
    const gtShape = new THREE.Shape();
    gtShape.moveTo(-2.35, 0.25);
    gtShape.lineTo(2.45, 0.25);
    gtShape.lineTo(2.4, 0.62);
    gtShape.lineTo(0.85, 0.85);
    gtShape.lineTo(0.15, 1.25);
    gtShape.lineTo(-1.1, 1.24);
    gtShape.lineTo(-2.35, 0.82);
    gtShape.closePath();
    const gtGeo = new THREE.ExtrudeGeometry(gtShape, { depth: 2.0, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.14, bevelThickness: 0.14 });
    gtGeo.rotateY(Math.PI / 2);
    gtGeo.translate(-1.0, 0, 0);
    bodyGroup.add(new THREE.Mesh(gtGeo, paintMat));
    [[-1.15, 0.44, 1.5], [1.15, 0.44, 1.5], [-1.15, 0.44, -1.5], [1.15, 0.44, -1.5]].forEach(([wx, wy, wz]) => {
      wheels.push(addChunkyWheel(group, wx, wy, wz, 0.44, 0.34, 0x111827, 0xe2e8f0));
    });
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

function spawnParticles(pos, colorHex, count = 18, speedScale = 0.6) {
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.45),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    mesh.position.copy(pos);
    scene.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3((Math.random() - 0.5) * speedScale, Math.random() * speedScale, (Math.random() - 0.5) * speedScale),
      life: 32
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
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // Hemisphere + Shadow-casting Sun Light
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 0.75));
  const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.25);
  dirLight.position.set(220, 380, 180);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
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
  pickups = built.pickups;
  trackCausticsTex = built.causticsTex || null;
  document.getElementById('hud-stage').textContent = built.trackName;

  // Emissive Bloom Post-Processing (UnrealBloomPass) + ACES Filmic
  composer = null;
  if (typeof THREE.EffectComposer === 'function' && typeof THREE.UnrealBloomPass === 'function') {
    composer = new THREE.EffectComposer(renderer);
    composer.addPass(new THREE.RenderPass(scene, camera));
    const bloomPass = new THREE.UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.42, // subtle realistic emissive bloom strength
      0.55, // radius
      0.78  // threshold so only bright headlights/neon/flames bloom
    );
    composer.addPass(bloomPass);
  }

  // Generate metallic environment reflections from sky & floor
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = scene.background;
  envScene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.5));
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();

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
  } else if (p.id === 'shield') {
    myCar.shieldUntil = now + 6500;
  } else if (p.id === 'repair') {
    myCar.health = Math.min(myCar.maxHp, myCar.health + Math.round(myCar.maxHp * 0.45));
    myCar.repairUntil = now + 1200;
    triggerScreenVFX('vfx-repair', 650);
  } else if (p.id === 'bolt' || p.id === 'shunt') {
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

      // Drift tire smoke when turning fast
      if (steerInput !== 0 && Math.abs(myCar.speed) > 0.85 && Math.random() < 0.35) {
        const rearPos = myCar.mesh.position.clone().add(
          new THREE.Vector3(-Math.sin(myCar.mesh.rotation.y) * 2.0, 0.3, -Math.cos(myCar.mesh.rotation.y) * 2.0)
        );
        spawnParticles(rearPos, 0xcbd5e1, 1, 0.18);
      }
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
    myCar.mesh.position.y += (curPt.y - myCar.mesh.position.y) * 0.35;

    // Subtle pitch on ramps/slopes
    const slope = Math.atan2(nextPt.y - curPt.y, Math.hypot(nextPt.x - curPt.x, nextPt.z - curPt.z) || 1);
    myCar.mesh.rotation.x += (-slope - myCar.mesh.rotation.x) * 0.2;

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

    // Strict track boundary clamping: car NEVER leaves the 48-wide track
    const maxLateral = 21.5;
    const distFromCenter = Math.sqrt(bestDist);
    if (distFromCenter > maxLateral) {
      const centerPt = trackPoints[bestIdx];
      const toCar = myCar.mesh.position.clone().sub(centerPt);
      toCar.y = 0;
      if (toCar.lengthSq() > 0.0001) {
        toCar.normalize().multiplyScalar(maxLateral);
        myCar.mesh.position.x = centerPt.x + toCar.x;
        myCar.mesh.position.z = centerPt.z + toCar.z;
      }
      myCar.speed *= 0.86;
      if (Math.abs(myCar.speed) > 0.3 && Math.random() < 0.35) {
        spawnParticles(myCar.mesh.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xfacc15, 3, 0.3);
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

  // Particles update
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.mesh.position.add(pt.vel);
    pt.vel.y -= 0.025;
    pt.life--;
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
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
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

function stopGameLoop() {
  raceActive = false;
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
  if (!canvas) return;
  garageScene = new THREE.Scene();
  const initW = canvas.parentElement.clientWidth || 500;
  const initH = canvas.parentElement.clientHeight || 225;
  garageCam = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
  garageCam.position.set(5.4, 2.8, 6.0);
  garageCam.lookAt(0, 0.9, 0);

  garageRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  garageRenderer.setSize(initW, initH, false);
  garageRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  garageScene.add(new THREE.AmbientLight(0xffffff, 0.85));
  garageScene.add(new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.9));
  const keyLight = new THREE.DirectionalLight(0x00f0ff, 1.1);
  keyLight.position.set(6, 10, 6);
  garageScene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xff0055, 0.8);
  rimLight.position.set(-6, 5, -6);
  garageScene.add(rimLight);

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
      const w = canvas.parentElement.clientWidth;
      const h = canvas.parentElement.clientHeight;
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
