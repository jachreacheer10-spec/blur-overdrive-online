const TRACK_CONFIGS = {
  playroom: {
    name: "ANDY'S ROOM // TOY STORY",
    sky: 0x60a5fa,
    floor: 0xb97a45,
    road: 0xff6a00,
    railA: 0x2563eb,
    railB: 0xfacc15,
    curbA: '#2563eb',
    curbB: '#facc15',
    propColors: [0xef4444, 0x3b82f6, 0x22c55e, 0xfacc15, 0xa855f7],
    propType: 'toys',
    points: [
      [0, 0, -160], [160, 12, -130], [190, 22, 20], [130, 8, 160], [-130, 0, 160], [-190, 16, 20], [-160, 6, -130]
    ]
  },
  kitchen: {
    name: 'THE KITCHEN',
    sky: 0xfef9c3,
    floor: 0xf1f5f9,
    road: 0x334155,
    railA: 0xef4444,
    railB: 0xffffff,
    curbA: '#ef4444',
    curbB: '#f8fafc',
    propColors: [0xf97316, 0xef4444, 0x22c55e, 0x3b82f6],
    propType: 'kitchen',
    points: [
      [0, 0, -180], [170, 10, -160], [210, 24, -30], [100, 14, 60], [180, 0, 160], [0, 16, 190], [-160, 8, 150], [-200, 0, -10], [-140, 6, -150]
    ]
  },
  garage: {
    name: 'THE GARAGE',
    sky: 0x334155,
    floor: 0x475569,
    road: 0x1e293b,
    railA: 0xf59e0b,
    railB: 0x0f172a,
    curbA: '#f59e0b',
    curbB: '#1e293b',
    propColors: [0xdc2626, 0xeab308, 0x2563eb, 0x16a34a],
    propType: 'garage',
    points: [
      [0, 0, -190], [190, 18, -140], [220, 28, 40], [140, 10, 180], [-40, 0, 130], [-170, 14, 190], [-220, 20, 20], [-150, 4, -160]
    ]
  },
  living: {
    name: 'LIVING ROOM',
    sky: 0xffedd5,
    floor: 0x92400e,
    road: 0x3f2e26,
    railA: 0xfde047,
    railB: 0xfb923c,
    curbA: '#dc2626',
    curbB: '#fef3c7',
    propColors: [0x78350f, 0xb45309, 0x1e3a8a, 0xbe123c],
    propType: 'furniture',
    points: [
      [0, 0, -170], [150, 14, -150], [180, 20, 0], [150, 8, 150], [0, 0, 170], [-150, 12, 150], [-180, 18, 0], [-150, 6, -150]
    ]
  },
  bedroom: {
    name: 'THE BEDROOM',
    sky: 0x1e1b4b,
    floor: 0x312e81,
    road: 0x1e2547,
    railA: 0x38bdf8,
    railB: 0xc084fc,
    curbA: '#38bdf8',
    curbB: '#c084fc',
    propColors: [0x6366f1, 0xec4899, 0x38bdf8, 0xa855f7],
    propType: 'bedroom',
    points: [
      [0, 0, -180], [140, 15, -140], [200, 26, -20], [120, 10, 140], [20, 4, 80], [-110, 18, 160], [-200, 10, 40], [-160, 0, -130]
    ]
  },
  garden: {
    name: 'BACKYARD GARDEN',
    sky: 0xbae6fd,
    floor: 0x15803d,
    road: 0x44403c,
    railA: 0x84cc16,
    railB: 0xfef08a,
    curbA: '#84cc16',
    curbB: '#ffffff',
    propColors: [0x166534, 0xd97706, 0xef4444, 0xfacc15],
    propType: 'garden',
    points: [
      [0, 0, -200], [180, 20, -160], [230, 30, 0], [160, 12, 170], [0, 0, 200], [-160, 14, 170], [-230, 24, 0], [-180, 8, -160]
    ]
  },
  study: {
    name: 'STUDY DESK',
    sky: 0xecfeff,
    floor: 0xd97706,
    road: 0x1e293b,
    railA: 0x22d3ee,
    railB: 0xf43f5e,
    curbA: '#22d3ee',
    curbB: '#f43f5e',
    propColors: [0xfacc15, 0xef4444, 0x3b82f6, 0x10b981],
    propType: 'study',
    points: [
      [0, 0, -160], [180, 16, -160], [180, 24, 160], [0, 8, 160], [-60, 0, 40], [-180, 18, 150], [-180, 10, -150]
    ]
  },
  bathroom: {
    name: 'THE BATHROOM',
    sky: 0xe0f2fe,
    floor: 0x67e8f9,
    road: 0x334155,
    railA: 0x0284c7,
    railB: 0x2dd4bf,
    curbA: '#0284c7',
    curbB: '#ffffff',
    propColors: [0xfacc15, 0xf472b6, 0x38bdf8, 0xa78bfa],
    propType: 'bathroom',
    points: [
      [0, 0, -170], [140, 12, -170], [190, 22, -50], [140, 10, 140], [0, 0, 170], [-140, 14, 140], [-190, 20, -50], [-140, 8, -170]
    ]
  },
  attic: {
    name: 'THE ATTIC',
    sky: 0x292524,
    floor: 0x44403c,
    road: 0x292524,
    railA: 0xf59e0b,
    railB: 0xd97706,
    curbA: '#f59e0b',
    curbB: '#fef3c7',
    propColors: [0xa16207, 0x92400e, 0x78350f, 0xd97706],
    propType: 'boxes',
    points: [
      [0, 0, -180], [160, 14, -140], [210, 26, 10], [130, 10, 150], [-20, 0, 180], [-160, 16, 130], [-210, 22, -20], [-130, 6, -160]
    ]
  },
  arcade: {
    name: 'ARCADE BASEMENT',
    sky: 0x05050a,
    floor: 0x090d1a,
    road: 0x111827,
    railA: 0x00f0ff,
    railB: 0xff0055,
    curbA: '#00f0ff',
    curbB: '#ff0055',
    propColors: [0x00f0ff, 0xff0055, 0x39ff14, 0xa855f7],
    propType: 'arcade',
    points: [
      [0, 0, -190], [170, 16, -150], [220, 28, 0], [150, 12, 170], [0, 0, 120], [-150, 18, 170], [-220, 24, 0], [-170, 8, -150]
    ]
  }
};

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function createRoadPBRMaps(baseHex) {
  const size = 256;
  const heightField = new Float32Array(size * size);

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dCtx = diffCanvas.getContext('2d');
  dCtx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
  dCtx.fillRect(0, 0, size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = size;
  aoCanvas.height = size;
  const aCtx = aoCanvas.getContext('2d');

  const dImg = dCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.createImageData(size, size);
  const aImg = aCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      // Multi-octave procedural noise
      const n =
        smoothNoise(x * 0.12, y * 0.12) * 0.55 +
        smoothNoise(x * 0.35, y * 0.35) * 0.30 +
        hash2D(x, y) * 0.15;
      heightField[idx] = n;

      const p = idx * 4;
      const shade = (n - 0.5) * 26;
      dImg.data[p] = Math.max(0, Math.min(255, dImg.data[p] + shade));
      dImg.data[p + 1] = Math.max(0, Math.min(255, dImg.data[p + 1] + shade));
      dImg.data[p + 2] = Math.max(0, Math.min(255, dImg.data[p + 2] + shade));

      // Roughness map: smoother tire tracks, rougher aggregate
      const inTireTrack = (x > 65 && x < 90) || (x > 165 && x < 190);
      const roughVal = inTireTrack ? 85 + n * 40 : 145 + n * 75;
      rImg.data[p] = rImg.data[p + 1] = rImg.data[p + 2] = roughVal;
      rImg.data[p + 3] = 255;

      // Ambient Occlusion map: darker near road edges
      const edgeDist = Math.min(x, size - 1 - x) / (size * 0.5);
      const aoVal = Math.min(255, Math.floor(135 + edgeDist * 120));
      aImg.data[p] = aImg.data[p + 1] = aImg.data[p + 2] = aoVal;
      aImg.data[p + 3] = 255;
    }
  }

  dCtx.putImageData(dImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aCtx.putImageData(aImg, 0, 0);

  // Road markings on Diffuse
  dCtx.fillStyle = 'rgba(255,255,255,0.8)';
  dCtx.fillRect(8, 0, 6, size);
  dCtx.fillRect(size - 14, 0, 6, size);
  dCtx.fillStyle = 'rgba(250, 204, 21, 0.85)';
  for (let y = 0; y < size; y += 64) {
    dCtx.fillRect(size / 2 - 3, y, 6, 34);
  }

  // Normal Map from heightField (Sobel)
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');
  const nImg = nCtx.createImageData(size, size);
  const strength = 2.4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      const dx = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dy = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;
      const nz = 1.0;
      const len = Math.hypot(dx, dy, nz);
      const p = (y * size + x) * 4;
      nImg.data[p] = Math.floor(((-dx / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 1] = Math.floor(((-dy / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 2] = Math.floor(((nz / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const setupTex = (canvas, repY = 65) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, repY);
    tex.anisotropy = 8;
    return tex;
  };

  return {
    map: setupTex(diffCanvas),
    normalMap: setupTex(normCanvas),
    roughnessMap: setupTex(roughCanvas),
    aoMap: setupTex(aoCanvas)
  };
}

function createCausticsTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const cx = hash2D(i, 1) * 256;
    const cy = hash2D(i, 2) * 256;
    const r = 18 + hash2D(i, 3) * 34;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

function createCurbTexture(colorA, colorB) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 64, 128);
  ctx.fillStyle = colorB;
  ctx.fillRect(0, 128, 64, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 140);
  return tex;
}

function createCheckeredTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const size = 32;
  for (let y = 0; y < 64; y += size) {
    for (let x = 0; x < 256; x += size) {
      ctx.fillStyle = ((x / size + y / size) % 2 === 0) ? '#ffffff' : '#0f172a';
      ctx.fillRect(x, y, size, size);
    }
  }
  return new THREE.CanvasTexture(canvas);
}

function createFloorPBRMaps(cfg) {
  const size = 256;
  const heightField = new Float32Array(size * size);
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const ctx = diffCanvas.getContext('2d');
  ctx.fillStyle = '#' + cfg.floor.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, size, size);

  if (cfg.propType === 'toys') {
    ctx.strokeStyle = 'rgba(92, 51, 23, 0.42)';
    ctx.lineWidth = 3;
    for (let y = 0; y < size; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
      const off = (y / 32) % 2 === 0 ? 0 : 64;
      for (let x = off; x < size; x += 128) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
      }
    }
  } else if (cfg.propType === 'kitchen' || cfg.propType === 'bathroom') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let y = 0; y < size; y += 32) {
      for (let x = 0; x < size; x += 32) {
        if (((x + y) / 32) % 2 === 0) ctx.fillRect(x, y, 32, 32);
      }
    }
  } else if (cfg.propType === 'furniture' || cfg.propType === 'study' || cfg.propType === 'boxes') {
    ctx.strokeStyle = 'rgba(0,0,0,0.24)';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 24) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
  } else if (cfg.propType === 'arcade') {
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < size; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
    }
  }

  const dImg = ctx.getImageData(0, 0, size, size);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const n = smoothNoise(x * 0.14, y * 0.14) * 0.7 + hash2D(x, y) * 0.3;
      const seam = (x % 32 < 2 || y % 32 < 2) ? 0.0 : 1.0;
      heightField[idx] = n * 0.5 + seam * 0.5;
      const p = idx * 4;
      const rv = Math.floor(60 + (1 - seam) * 140 + n * 50);
      rImg.data[p] = rImg.data[p + 1] = rImg.data[p + 2] = rv;
      rImg.data[p + 3] = 255;
      dImg.data[p] = Math.min(255, Math.max(0, dImg.data[p] + (n - 0.5) * 16));
      dImg.data[p + 1] = Math.min(255, Math.max(0, dImg.data[p + 1] + (n - 0.5) * 16));
      dImg.data[p + 2] = Math.min(255, Math.max(0, dImg.data[p + 2] + (n - 0.5) * 16));
    }
  }
  ctx.putImageData(dImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d');
  const nImg = nCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (heightField[y * size + ((x + 1) % size)] - heightField[y * size + ((x - 1 + size) % size)]) * 2.0;
      const dy = (heightField[((y + 1) % size) * size + x] - heightField[((y - 1 + size) % size) * size + x]) * 2.0;
      const len = Math.hypot(dx, dy, 1.0);
      const p = (y * size + x) * 4;
      nImg.data[p] = Math.floor(((-dx / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 1] = Math.floor(((-dy / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 2] = Math.floor(((1.0 / len) * 0.5 + 0.5) * 255);
      nImg.data[p + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const wrap = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(32, 32);
    t.anisotropy = 4;
    return t;
  };
  return { map: wrap(diffCanvas), normalMap: wrap(normCanvas), roughnessMap: wrap(roughCanvas) };
}

function createVolumetricRayTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 128, 4, 64, 128, 64);
  grad.addColorStop(0, 'rgba(255, 250, 230, 0.24)');
  grad.addColorStop(0.5, 'rgba(255, 250, 230, 0.08)');
  grad.addColorStop(1, 'rgba(255, 250, 230, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  return new THREE.CanvasTexture(c);
}

function createSkyDomeTexture(cfg) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const isNight = cfg.propType === 'arcade' || cfg.propType === 'bedroom' || cfg.propType === 'attic' || cfg.propType === 'garage';

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (isNight) {
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.55, '#0f172a');
    grad.addColorStop(1, '#' + cfg.sky.toString(16).padStart(6, '0'));
  } else {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.55, '#bae6fd');
    grad.addColorStop(1, '#' + cfg.sky.toString(16).padStart(6, '0'));
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  if (isNight) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 140; i++) {
      ctx.fillRect(hash2D(i, 1) * 512, hash2D(i, 2) * 160, 1.5, 1.5);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    for (let i = 0; i < 24; i++) {
      const cx = hash2D(i, 3) * 512;
      const cy = 35 + hash2D(i, 4) * 95;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34 + hash2D(i, 5) * 35, 12 + hash2D(i, 6) * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return new THREE.CanvasTexture(c);
}

function createBoostPadTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#042f2e';
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 14;
  [70, 145, 220].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(64, y - 42);
    ctx.lineTo(108, y);
    ctx.stroke();
  });
  return new THREE.CanvasTexture(c);
}

function createToyStoryWallpaperTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a90e2';
  ctx.fillRect(0, 0, 512, 512);

  // Iconic Toy Story fluffy white clouds
  ctx.fillStyle = '#ffffff';
  const clouds = [
    [90, 110, 48], [260, 85, 52], [430, 130, 44],
    [160, 260, 55], [350, 245, 48], [70, 390, 46],
    [265, 405, 52], [440, 370, 45]
  ];
  clouds.forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.5, cy + r * 0.15, r * 0.48, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.5, cy + r * 0.15, r * 0.48, 0, Math.PI * 2);
    ctx.arc(cx, cy - r * 0.25, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // White baseboard trim at bottom
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 482, 512, 30);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

function createPixarBallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(0, 102, 256, 52);
  // Red star in the middle
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 34 : 14;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const px = 128 + Math.cos(ang) * rad;
    const py = 128 + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

function createAlphabetBlockTexture(letter, borderHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 114, 114);
  ctx.fillStyle = borderHex;
  ctx.font = '900 74px Georgia';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);
  return new THREE.CanvasTexture(c);
}

function buildDetailedProp(cfg, idx) {
  const col = cfg.propColors[idx % cfg.propColors.length];
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
  const g = new THREE.Group();

  if (cfg.propType === 'toys') {
    const letters = ['A', 'B', 'C', 'T', 'S', '1', '2', '3'];
    const borderCols = ['#ef4444', '#2563eb', '#16a34a', '#ea580c'];
    if (idx % 4 === 0) {
      // Giant Wooden Alphabet Block (A, B, C...)
      const tex = createAlphabetBlockTexture(letters[idx % letters.length], borderCols[idx % borderCols.length]);
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(36, 36, 36),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 })
      );
      block.position.y = 18;
      block.castShadow = true;
      g.add(block);
    } else if (idx % 4 === 1) {
      // Iconic Pixar Yellow/Blue/Red-Star Ball!
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(22, 24, 20),
        new THREE.MeshStandardMaterial({ map: createPixarBallTexture(), roughness: 0.35 })
      );
      ball.position.y = 22;
      ball.castShadow = true;
      g.add(ball);
    } else if (idx % 4 === 2) {
      // Giant Stacked LEGO Tower
      const block = new THREE.Mesh(new THREE.BoxGeometry(34, 24, 34), mat);
      block.position.y = 12;
      block.castShadow = true;
      g.add(block);
      [[-8, -8], [8, -8], [-8, 8], [8, 8]].forEach(([sx, sz]) => {
        const stud = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 5, 14), mat);
        stud.position.set(sx, 26, sz);
        g.add(stud);
      });
    } else {
      // Toy Rocket Ship (Pizza Planet / Buzz Lightyear style!)
      const body = new THREE.Mesh(new THREE.CylinderGeometry(10, 14, 48, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }));
      body.position.y = 24;
      body.castShadow = true;
      g.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(10, 20, 16), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 }));
      nose.position.y = 58;
      g.add(nose);
      [0, 1, 2].forEach((f) => {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(2, 16, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
        const a = (f * Math.PI * 2) / 3;
        fin.position.set(Math.cos(a) * 14, 10, Math.sin(a) * 14);
        fin.rotation.y = -a + Math.PI / 2;
        g.add(fin);
      });
    }
  } else if (cfg.propType === 'kitchen') {
    if (idx % 2 === 0) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(14, 12, 32, 20), mat);
      cup.position.y = 16;
      cup.castShadow = true;
      g.add(cup);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(8, 2.2, 8, 16, Math.PI), mat);
      handle.rotation.z = -Math.PI / 2;
      handle.position.set(13, 16, 0);
      g.add(handle);
    } else {
      const top = new THREE.Mesh(new THREE.BoxGeometry(44, 4, 32), woodMat);
      top.position.y = 32;
      top.castShadow = true;
      g.add(top);
      [[-18, -12], [18, -12], [-18, 12], [18, 12]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(3.5, 32, 3.5), woodMat);
        leg.position.set(lx, 16, lz);
        g.add(leg);
      });
    }
  } else if (cfg.propType === 'garden') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(4, 5.5, 22, 10), woodMat);
    trunk.position.y = 11;
    trunk.castShadow = true;
    g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
    [26, 38, 49].forEach((ly, i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(22 - i * 5, 22, 10), leafMat);
      cone.position.y = ly;
      cone.castShadow = true;
      g.add(cone);
    });
  } else if (cfg.propType === 'arcade') {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(22, 54, 24), darkMat);
    cab.position.y = 27;
    cab.castShadow = true;
    g.add(cab);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshBasicMaterial({ color: col }));
    scr.position.set(0, 36, 12.2);
    g.add(scr);
    const marquee = new THREE.Mesh(new THREE.BoxGeometry(20, 6, 3), new THREE.MeshBasicMaterial({ color: 0xff0055 }));
    marquee.position.set(0, 50, 12);
    g.add(marquee);
  } else if (cfg.propType === 'study') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 46, 6), mat);
    shaft.position.y = 23;
    shaft.castShadow = true;
    g.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(6, 14, 6), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
    tip.position.y = 53;
    g.add(tip);
  } else if (cfg.propType === 'garage') {
    for (let t = 0; t < 3; t++) {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(11, 4.5, 10, 20), darkMat);
      tire.rotation.x = Math.PI / 2;
      tire.position.y = 4.5 + t * 9;
      tire.castShadow = true;
      g.add(tire);
    }
  } else {
    const base = new THREE.Mesh(new THREE.BoxGeometry(36, 18, 24), mat);
    base.position.y = 9;
    base.castShadow = true;
    g.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(36, 22, 6), mat);
    back.position.set(0, 19, -9);
    g.add(back);
  }
  return g;
}

function buildRibbonMesh(points, halfWidth, yOffset, material, doubleSide = false, bankAngles = null) {
  const positions = [];
  const uvs = [];
  const indices = [];
  const count = points.length;

  for (let i = 0; i < count; i++) {
    const p = points[i];
    const next = points[(i + 1) % count];
    const prev = points[(i - 1 + count) % count];
    const tangent = next.clone().sub(prev).normalize();
    const right = new THREE.Vector3(tangent.z, 0, -tangent.x).normalize();
    const bank = bankAngles ? bankAngles[i] : 0;
    const bankY = Math.sin(bank) * halfWidth;

    const leftPt = p.clone().addScaledVector(right, -halfWidth);
    const rightPt = p.clone().addScaledVector(right, halfWidth);

    positions.push(leftPt.x, leftPt.y + yOffset - bankY, leftPt.z);
    positions.push(rightPt.x, rightPt.y + yOffset + bankY, rightPt.z);

    const v = i / count;
    uvs.push(0, v, 1, v);

    if (i < count - 1) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  // Close loop
  const last = (count - 1) * 2;
  indices.push(last, 0, last + 1, last + 1, 0, 1);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('uv2', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  if (doubleSide) material.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function createPickupMesh(type) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: type.color });
  const wireMat = new THREE.MeshBasicMaterial({ color: type.color, wireframe: true });

  if (type.id === 'shunt') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.4, 8), mat);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 8, 20), wireMat));
  } else if (type.id === 'bolt') {
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 4), mat);
    top.position.set(0.25, 0.5, 0);
    top.rotation.z = -0.35;
    g.add(top);
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 4), mat);
    bot.position.set(-0.25, -0.5, 0);
    bot.rotation.z = Math.PI - 0.35;
    g.add(bot);
  } else if (type.id === 'nitro') {
    [-0.45, 0.45].forEach((zOff) => {
      const chev = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.2, 3), mat);
      chev.rotation.x = Math.PI / 2;
      chev.position.z = zOff;
      g.add(chev);
    });
  } else if (type.id === 'shield') {
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 0), wireMat));
    g.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat));
  } else if (type.id === 'mine') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 12), mat));
    [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(([dx, dy, dz]) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 6), mat);
      spike.position.set(dx * 1.15, dy * 1.15, dz * 1.15);
      spike.lookAt(dx * 3, dy * 3, dz * 3);
      spike.rotateX(Math.PI / 2);
      g.add(spike);
    });
  } else {
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.65), mat));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.65), mat));
  }
  return g;
}

function buildThemedTrack(scene, trackId, powerupTypes) {
  const cfg = TRACK_CONFIGS[trackId] || TRACK_CONFIGS.playroom;
  scene.background = new THREE.Color(cfg.sky);
  scene.fog = new THREE.FogExp2(cfg.sky, 0.00072);

  // 360° Skybox Dome + Andy's Toy Story Bedroom Walls & Furniture when on 'toys'
  if (cfg.propType === 'toys') {
    const wallTex = createToyStoryWallpaperTexture();
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 });
    const roomSize = 1800;
    const wallH = 520;
    [
      [0, wallH / 2, -roomSize / 2, 0],
      [0, wallH / 2, roomSize / 2, Math.PI],
      [-roomSize / 2, wallH / 2, 0, Math.PI / 2],
      [roomSize / 2, wallH / 2, 0, -Math.PI / 2]
    ].forEach(([wx, wy, wz, ry]) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(roomSize, wallH), wallMat);
      wall.position.set(wx, wy, wz);
      wall.rotation.y = ry;
      scene.add(wall);
    });

    // Ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(roomSize, roomSize),
      new THREE.MeshBasicMaterial({ color: 0xfffbeb, side: THREE.DoubleSide })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallH;
    scene.add(ceiling);

    // Giant Andy's Bed against the back-left corner
    const bedGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(360, 75, 520), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 }));
    frame.position.y = 38;
    bedGroup.add(frame);
    const quilt = new THREE.Mesh(new THREE.BoxGeometry(345, 36, 420), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.7 }));
    quilt.position.set(0, 88, 35);
    bedGroup.add(quilt);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(365, 160, 28), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 }));
    headboard.position.set(0, 95, -245);
    bedGroup.add(headboard);
    [-90, 90].forEach((px) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(120, 28, 75), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
      pillow.position.set(px, 102, -195);
      bedGroup.add(pillow);
    });
    bedGroup.position.set(-640, 0, -560);
    scene.add(bedGroup);

    // Colorful Kids Rug in the center of the bedroom
    const rug = new THREE.Mesh(
      new THREE.PlaneGeometry(760, 560),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.95 })
    );
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, -0.25, 0);
    rug.receiveShadow = true;
    scene.add(rug);
  } else {
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(1850, 32, 20),
      new THREE.MeshBasicMaterial({ map: createSkyDomeTexture(cfg), side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);
  }

  const TRACK_SCALE = 2.6;
  const controlPoints = cfg.points.map(([x, y, z]) => new THREE.Vector3(x * TRACK_SCALE, y * 1.4, z * TRACK_SCALE));
  const curve = new THREE.CatmullRomCurve3(controlPoints, true);
  const points = curve.getSpacedPoints(800);

  // Compute smooth Banked Curve angles from track curvature
  const bankAngles = new Float32Array(points.length);
  for (let i = 0; i < points.length; i++) {
    const pPrev = points[(i - 4 + points.length) % points.length];
    const pCur = points[i];
    const pNext = points[(i + 4) % points.length];
    const v1 = pCur.clone().sub(pPrev).setY(0).normalize();
    const v2 = pNext.clone().sub(pCur).setY(0).normalize();
    const crossY = v1.x * v2.z - v1.z * v2.x;
    bankAngles[i] = Math.max(-0.18, Math.min(0.18, crossY * 1.4));
  }
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < points.length; i++) {
      const prev = bankAngles[(i - 1 + points.length) % points.length];
      const next = bankAngles[(i + 1) % points.length];
      bankAngles[i] = (prev + bankAngles[i] * 2 + next) * 0.25;
    }
  }

  // Real Planar Reflection Mirror beneath semi-transparent PBR floor (with safe fallback)
  let hasReflector = false;
  if (typeof THREE.Reflector === 'function') {
    try {
      const mirror = new THREE.Reflector(new THREE.PlaneGeometry(2400, 2400), {
        clipBias: 0.003,
        textureWidth: 512,
        textureHeight: 512,
        color: 0x64748b
      });
      mirror.rotation.x = -Math.PI / 2;
      mirror.position.y = -0.38;
      scene.add(mirror);
      hasReflector = true;
    } catch (e) {
      hasReflector = false;
    }
  }

  const floorPbr = createFloorPBRMaps(cfg);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(3600, 3600),
    new THREE.MeshPhysicalMaterial({
      map: floorPbr.map,
      normalMap: floorPbr.normalMap,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: floorPbr.roughnessMap,
      roughness: 0.45,
      metalness: 0.1,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      transparent: hasReflector,
      opacity: hasReflector ? 0.78 : 1.0
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.34;
  ground.receiveShadow = true;
  scene.add(ground);

  // Soft Volumetric Light Shafts (zero hard polygon edges!)
  const rayTex = createVolumetricRayTexture();
  const rayMat = new THREE.MeshBasicMaterial({
    map: rayTex,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  [[-260, -240], [280, -160], [-180, 260], [260, 280]].forEach(([rx, rz]) => {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(240, 420), rayMat);
    ray.position.set(rx, 170, rz);
    ray.rotation.z = 0.22;
    ray.rotation.y = Math.atan2(rx, rz);
    scene.add(ray);
  });

  // Animated Water Caustics only on wet/water rooms (Bathroom, Kitchen, Garden)
  let causticsTex = null;
  if (cfg.propType === 'bathroom' || cfg.propType === 'kitchen' || cfg.propType === 'garden') {
    causticsTex = createCausticsTexture();
    const causticsPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3600, 3600),
      new THREE.MeshBasicMaterial({
        map: causticsTex,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    causticsPlane.rotation.x = -Math.PI / 2;
    causticsPlane.position.y = -0.30;
    scene.add(causticsPlane);
  }

  const roadWidth = 48;
  const halfRoad = roadWidth / 2;

  // Smooth continuous 3D Asphalt Road with Procedural Noise + Normal + Roughness + AO
  const pbr = createRoadPBRMaps(cfg.road);
  const roadMat = new THREE.MeshStandardMaterial({
    map: pbr.map,
    normalMap: pbr.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: pbr.roughnessMap,
    roughness: 0.85,
    aoMap: pbr.aoMap,
    aoMapIntensity: 0.8,
    metalness: 0.15
  });
  scene.add(buildRibbonMesh(points, halfRoad, 0.05, roadMat, true, bankAngles));

  // Continuous Striped Racing Curbs (Left & Right) matching banked edges
  const curbTex = createCurbTexture(cfg.curbA, cfg.curbB);
  const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.5 });
  const leftCurbPts = [];
  const rightCurbPts = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = points[(i + 1) % points.length];
    const fwd = next.clone().sub(p).normalize();
    const right = new THREE.Vector3(fwd.z, 0, -fwd.x).normalize();
    const bankY = Math.sin(bankAngles[i]) * (halfRoad + 1.4);
    const lp = p.clone().addScaledVector(right, -(halfRoad + 1.4));
    lp.y -= bankY;
    const rp = p.clone().addScaledVector(right, halfRoad + 1.4);
    rp.y += bankY;
    leftCurbPts.push(lp);
    rightCurbPts.push(rp);
  }
  scene.add(buildRibbonMesh(leftCurbPts, 1.4, 0.08, curbMat, true, bankAngles));
  scene.add(buildRibbonMesh(rightCurbPts, 1.4, 0.08, curbMat, true, bankAngles));

  // Procedural Instancing (THREE.InstancedMesh) for Guardrails, Bridge Pillars & Scattered Room Details!
  const colliders = [];
  const railGeo = new THREE.BoxGeometry(0.9, 1.8, 11.5);
  const railMatA = new THREE.MeshStandardMaterial({
    color: cfg.railA,
    emissive: cfg.propType === 'arcade' ? cfg.railA : 0x000000,
    emissiveIntensity: cfg.propType === 'arcade' ? 0.65 : 0,
    roughness: 0.32
  });
  const railMatB = new THREE.MeshStandardMaterial({
    color: cfg.railB,
    emissive: cfg.propType === 'arcade' ? cfg.railB : 0x000000,
    emissiveIntensity: cfg.propType === 'arcade' ? 0.65 : 0,
    roughness: 0.32
  });

  const matricesA = [];
  const matricesB = [];
  const pillarMatrices = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < points.length - 1; i += 6) {
    const p = points[i];
    const next = points[(i + 1) % points.length];
    const angle = Math.atan2(next.x - p.x, next.z - p.z);
    const right = new THREE.Vector3(next.z - p.z, 0, -(next.x - p.x)).normalize();
    const bankY = Math.sin(bankAngles[i]) * (halfRoad + 2.8);

    [-1, 1].forEach((side) => {
      dummy.position.copy(p).addScaledVector(right, side * (halfRoad + 2.8));
      dummy.position.y = p.y + side * bankY + 0.9;
      dummy.rotation.set(0, angle, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      if (i % 12 === 0) matricesA.push(dummy.matrix.clone());
      else matricesB.push(dummy.matrix.clone());
    });

    if (p.y > 4 && i % 18 === 0) {
      dummy.position.set(p.x, p.y / 2 - 0.3, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, p.y, 1);
      dummy.updateMatrix();
      pillarMatrices.push(dummy.matrix.clone());
    }
  }

  if (matricesA.length > 0) {
    const instA = new THREE.InstancedMesh(railGeo, railMatA, matricesA.length);
    instA.castShadow = true;
    matricesA.forEach((m, idx) => instA.setMatrixAt(idx, m));
    scene.add(instA);
  }
  if (matricesB.length > 0) {
    const instB = new THREE.InstancedMesh(railGeo, railMatB, matricesB.length);
    instB.castShadow = true;
    matricesB.forEach((m, idx) => instB.setMatrixAt(idx, m));
    scene.add(instB);
  }
  if (pillarMatrices.length > 0) {
    const pGeo = new THREE.CylinderGeometry(2.2, 2.8, 1, 10);
    const pMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const instP = new THREE.InstancedMesh(pGeo, pMat, pillarMatrices.length);
    instP.castShadow = true;
    instP.receiveShadow = true;
    pillarMatrices.forEach((m, idx) => instP.setMatrixAt(idx, m));
    scene.add(instP);
  }

  // Instanced scattered miniature details around the room floor (140 instances in 1 draw call!)
  const scatterCount = 140;
  const scatterGeo = new THREE.BoxGeometry(4.5, 2.5, 4.5);
  const scatterMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const scatterInst = new THREE.InstancedMesh(scatterGeo, scatterMat, scatterCount);
  scatterInst.castShadow = true;
  const cTmp = new THREE.Color();
  for (let s = 0; s < scatterCount; s++) {
    const sx = (hash2D(s, 11) - 0.5) * 1450;
    const sz = (hash2D(s, 12) - 0.5) * 1450;
    let onRoad = false;
    for (let k = 0; k < points.length; k += 8) {
      const dx = sx - points[k].x;
      const dz = sz - points[k].z;
      if (dx * dx + dz * dz < 1600) { onRoad = true; break; }
    }
    const sc = onRoad ? 0 : 0.6 + hash2D(s, 13) * 1.4;
    dummy.position.set(sx, 1.2 * sc - 0.3, sz);
    dummy.rotation.set(0, hash2D(s, 14) * Math.PI, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    scatterInst.setMatrixAt(s, dummy.matrix);
    cTmp.setHex(cfg.propColors[s % cfg.propColors.length]);
    scatterInst.setColorAt(s, cTmp);
  }
  scene.add(scatterInst);

  // Checkered Start/Finish Line + Arch with physical side pillars
  const startP = points[0];
  const nextP = points[1];
  const startAngle = Math.atan2(nextP.x - startP.x, nextP.z - startP.z);
  const startRight = new THREE.Vector3(nextP.z - startP.z, 0, -(nextP.x - startP.x)).normalize();

  const finishLine = new THREE.Mesh(
    new THREE.PlaneGeometry(roadWidth, 6),
    new THREE.MeshStandardMaterial({ map: createCheckeredTexture(), roughness: 0.4 })
  );
  finishLine.rotation.x = -Math.PI / 2;
  finishLine.rotation.z = -startAngle;
  finishLine.position.set(startP.x, startP.y + 0.14, startP.z);
  finishLine.receiveShadow = true;
  scene.add(finishLine);

  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(roadWidth + 6, 2.4, 2.6),
    new THREE.MeshStandardMaterial({ color: cfg.railA, roughness: 0.3, metalness: 0.4 })
  );
  arch.position.set(startP.x, startP.y + 10.5, startP.z);
  arch.rotation.y = startAngle;
  arch.castShadow = true;
  scene.add(arch);

  [-1, 1].forEach((side) => {
    const pPos = startP.clone().addScaledVector(startRight, side * (halfRoad + 1.8));
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.4, 11, 12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    pillar.position.set(pPos.x, startP.y + 5.5, pPos.z);
    pillar.castShadow = true;
    scene.add(pillar);
    colliders.push({ x: pPos.x, y: startP.y, z: pPos.z, radius: 1.5, label: 'برج البداية' });
  });

  // Detailed multi-part room props with shadows
  const propSpots = [
    [150, -100], [-180, -80], [120, 160], [-150, 140],
    [680, -240], [-680, 240], [620, 360], [-620, -320],
    [0, 660], [0, -660], [320, 600], [-320, -600],
    [400, -450], [-420, 440], [720, 40], [-720, -40]
  ];
  propSpots.forEach(([px, pz], idx) => {
    const propGroup = buildDetailedProp(cfg, idx);
    propGroup.position.set(px, -0.35, pz);
    propGroup.rotation.y = idx * 0.6;
    scene.add(propGroup);
  });

  // Glowing Neon Tunnels along track (properly oriented perpendicular across the road + solid pillar colliders!)
  [Math.floor(points.length * 0.28), Math.floor(points.length * 0.68)].forEach((startT) => {
    for (let k = 0; k < 28; k += 4) {
      const idx = (startT + k) % points.length;
      const p = points[idx];
      const np = points[(idx + 1) % points.length];
      const angle = Math.atan2(np.x - p.x, np.z - p.z);
      const right = new THREE.Vector3(np.z - p.z, 0, -(np.x - p.x)).normalize();

      // TorusGeometry lies in XY plane, so rotation.y = angle makes it span cleanly across the road!
      const archRing = new THREE.Mesh(
        new THREE.TorusGeometry(halfRoad + 1.5, 1.05, 10, 24, Math.PI),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: k % 8 === 0 ? cfg.railA : cfg.railB,
          emissiveIntensity: 0.7,
          roughness: 0.3
        })
      );
      archRing.position.set(p.x, p.y - 0.5, p.z);
      archRing.rotation.y = angle;
      archRing.castShadow = true;
      scene.add(archRing);

      // Physical Tunnel Edge Pillars (cars collide with them if they veer into the tunnel wall!)
      [-1, 1].forEach((side) => {
        const pilPos = p.clone().addScaledVector(right, side * (halfRoad + 0.5));
        const bankY = Math.sin(bankAngles[idx]) * (halfRoad + 0.5);
        colliders.push({ x: pilPos.x, y: p.y + side * bankY, z: pilPos.z, radius: 1.4, label: 'جدار النفق' });
      });
    }
  });

  // Track Chicane / Traffic Cones & Tire Barriers (physical collidable obstacles on select straightaways!)
  [140, 340, 500, 640].forEach((oIdx, n) => {
    const idx = oIdx % points.length;
    const p = points[idx];
    const np = points[(idx + 1) % points.length];
    const right = new THREE.Vector3(np.z - p.z, 0, -(np.x - p.x)).normalize();
    const laneOffset = (n % 2 === 0 ? 1 : -1) * 11;
    const bankY = Math.sin(bankAngles[idx]) * laneOffset;
    const obsPos = p.clone().addScaledVector(right, laneOffset);
    obsPos.y = p.y + bankY;

    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.45, 2.6, 14),
      new THREE.MeshStandardMaterial({ color: n % 2 === 0 ? 0xf97316 : 0xef4444, roughness: 0.4 })
    );
    barrel.position.set(obsPos.x, obsPos.y + 1.3, obsPos.z);
    barrel.castShadow = true;
    scene.add(barrel);
    colliders.push({ x: obsPos.x, y: obsPos.y, z: obsPos.z, radius: 1.6, label: 'حاجز الطريق' });
  });

  // Glowing Boost Pads on track (matching banked height!)
  const boostPads = [];
  const boostTex = createBoostPadTexture();
  const boostMat = new THREE.MeshBasicMaterial({ map: boostTex, transparent: true, opacity: 0.95 });
  [90, 240, 410, 580, 710].forEach((bIdx) => {
    const idx = bIdx % points.length;
    const p = points[idx];
    const np = points[(idx + 1) % points.length];
    const angle = Math.atan2(np.x - p.x, np.z - p.z);
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(10, 18), boostMat);
    pad.rotation.order = 'YXZ';
    pad.rotation.y = angle;
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = bankAngles[idx];
    pad.position.set(p.x, p.y + 0.18, p.z);
    scene.add(pad);
    boostPads.push({ pos: p.clone(), radius: 9.5 });
  });

  // Pickups at exact 3D banked track elevation
  const pickups = [];
  for (let i = 25; i < points.length - 15; i += 32) {
    const p = points[i];
    const np = points[(i + 1) % points.length];
    const fwd = np.clone().sub(p).normalize();
    const right = new THREE.Vector3(fwd.z, 0, -fwd.x).normalize();
    const laneOffset = ((pickups.length % 3) - 1) * 10;
    const bankY = Math.sin(bankAngles[i]) * laneOffset;
    const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
    const mesh = createPickupMesh(type);
    mesh.position.copy(p).addScaledVector(right, laneOffset);
    mesh.position.y = p.y + bankY + 1.9;
    scene.add(mesh);
    pickups.push({ mesh, type, active: true, index: pickups.length, respawnAt: 0 });
  }

  return { points, bankAngles, boostPads, colliders, pickups, causticsTex, trackName: cfg.name };
}
