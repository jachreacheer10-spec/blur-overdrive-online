const TRACK_CONFIGS = {
  playroom: {
    name: 'TOY PLAYROOM',
    sky: 0xdbeafe,
    floor: 0xe2e8f0,
    road: 0x2b3445,
    railA: 0xfacc15,
    railB: 0xef4444,
    curbA: '#ef4444',
    curbB: '#ffffff',
    propColors: [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6],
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

function createAsphaltTexture(baseHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 512, 512);

  // Fine asphalt grain
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},0.06)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire tracks
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(140, 0, 38, 512);
  ctx.fillRect(334, 0, 38, 512);

  // Outer white edge lines
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(14, 0, 10, 512);
  ctx.fillRect(488, 0, 10, 512);

  // Center dashed line
  ctx.fillStyle = 'rgba(250, 204, 21, 0.8)';
  for (let y = 0; y < 512; y += 96) {
    ctx.fillRect(250, y, 12, 52);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 60);
  tex.anisotropy = 8;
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

function createFloorTexture(cfg) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#' + cfg.floor.toString(16).padStart(6, '0');
  ctx.fillRect(0, 0, 512, 512);

  if (cfg.propType === 'kitchen' || cfg.propType === 'bathroom') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }
  } else if (cfg.propType === 'furniture' || cfg.propType === 'study' || cfg.propType === 'boxes') {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  } else if (cfg.propType === 'arcade') {
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 512; i += 64) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  return tex;
}

function buildRibbonMesh(points, halfWidth, yOffset, material, doubleSide = false) {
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

    const leftPt = p.clone().addScaledVector(right, -halfWidth);
    const rightPt = p.clone().addScaledVector(right, halfWidth);

    positions.push(leftPt.x, leftPt.y + yOffset, leftPt.z);
    positions.push(rightPt.x, rightPt.y + yOffset, rightPt.z);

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
  geo.setIndex(indices);
  geo.computeVertexNormals();

  if (doubleSide) material.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  return mesh;
}

function buildThemedTrack(scene, trackId, powerupTypes) {
  const cfg = TRACK_CONFIGS[trackId] || TRACK_CONFIGS.playroom;
  scene.background = new THREE.Color(cfg.sky);
  scene.fog = new THREE.Fog(cfg.sky, 600, 1800);

  const TRACK_SCALE = 2.6;
  const controlPoints = cfg.points.map(([x, y, z]) => new THREE.Vector3(x * TRACK_SCALE, y * 1.4, z * TRACK_SCALE));
  const curve = new THREE.CatmullRomCurve3(controlPoints, true);
  const points = curve.getSpacedPoints(800);

  // Textured Floor
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(3600, 3600),
    new THREE.MeshStandardMaterial({ map: createFloorTexture(cfg), roughness: 0.85 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.35;
  ground.receiveShadow = true;
  scene.add(ground);

  const roadWidth = 48;
  const halfRoad = roadWidth / 2;

  // Smooth continuous 3D Asphalt Road
  const roadMat = new THREE.MeshStandardMaterial({
    map: createAsphaltTexture(cfg.road),
    roughness: 0.55,
    metalness: 0.15
  });
  scene.add(buildRibbonMesh(points, halfRoad, 0.05, roadMat, true));

  // Continuous Striped Racing Curbs (Left & Right)
  const curbTex = createCurbTexture(cfg.curbA, cfg.curbB);
  const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.5 });
  const leftCurbPts = [];
  const rightCurbPts = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const next = points[(i + 1) % points.length];
    const fwd = next.clone().sub(p).normalize();
    const right = new THREE.Vector3(fwd.z, 0, -fwd.x).normalize();
    leftCurbPts.push(p.clone().addScaledVector(right, -(halfRoad + 1.4)));
    rightCurbPts.push(p.clone().addScaledVector(right, halfRoad + 1.4));
  }
  scene.add(buildRibbonMesh(leftCurbPts, 1.4, 0.08, curbMat, true));
  scene.add(buildRibbonMesh(rightCurbPts, 1.4, 0.08, curbMat, true));

  // Guardrail posts & elevated track supports
  for (let i = 0; i < points.length - 1; i += 6) {
    const p = points[i];
    const next = points[(i + 1) % points.length];
    const angle = Math.atan2(next.x - p.x, next.z - p.z);
    const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));

    const railMat = new THREE.MeshStandardMaterial({
      color: i % 12 === 0 ? cfg.railA : cfg.railB,
      emissive: cfg.propType === 'arcade' ? (i % 12 === 0 ? cfg.railA : cfg.railB) : 0x000000,
      emissiveIntensity: cfg.propType === 'arcade' ? 0.55 : 0,
      roughness: 0.35
    });

    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 11.5), railMat);
      rail.position.copy(p).addScaledVector(right, side * (halfRoad + 2.8));
      rail.position.y = p.y + 0.75;
      rail.rotation.y = angle;
      rail.castShadow = true;
      scene.add(rail);
    });

    // Bridge pillars when track is elevated
    if (p.y > 4 && i % 18 === 0) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.8, p.y, 10),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
      );
      pillar.position.set(p.x, p.y / 2 - 0.3, p.z);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      scene.add(pillar);
    }
  }

  // Checkered Start/Finish Line + Arch
  const startP = points[0];
  const nextP = points[1];
  const startAngle = Math.atan2(nextP.x - startP.x, nextP.z - startP.z);

  const finishLine = new THREE.Mesh(
    new THREE.PlaneGeometry(roadWidth, 6),
    new THREE.MeshStandardMaterial({ map: createCheckeredTexture(), roughness: 0.4 })
  );
  finishLine.rotation.x = -Math.PI / 2;
  finishLine.rotation.z = -startAngle;
  finishLine.position.set(startP.x, startP.y + 0.12, startP.z);
  finishLine.receiveShadow = true;
  scene.add(finishLine);

  const arch = new THREE.Mesh(
    new THREE.BoxGeometry(roadWidth + 4, 2.4, 2.6),
    new THREE.MeshStandardMaterial({ color: cfg.railA, roughness: 0.3, metalness: 0.4 })
  );
  arch.position.set(startP.x, startP.y + 9.5, startP.z);
  arch.rotation.y = startAngle;
  arch.castShadow = true;
  scene.add(arch);

  // Room-themed giant props with shadows
  const propSpots = [
    [150, -100], [-180, -80], [120, 160], [-150, 140],
    [680, -240], [-680, 240], [620, 360], [-620, -320],
    [0, 660], [0, -660], [320, 600], [-320, -600],
    [400, -450], [-420, 440], [720, 40], [-720, -40]
  ];
  propSpots.forEach(([px, pz], idx) => {
    const col = cfg.propColors[idx % cfg.propColors.length];
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 });
    let mesh;
    if (cfg.propType === 'kitchen' || cfg.propType === 'garage') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 48, 18), mat);
      mesh.position.set(px, 24, pz);
    } else if (cfg.propType === 'garden') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(22, 54, 8), mat);
      mesh.position.set(px, 27, pz);
    } else if (cfg.propType === 'arcade') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(26, 62, 26), new THREE.MeshBasicMaterial({ color: col, wireframe: true }));
      mesh.position.set(px, 31, pz);
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(32, 28 + (idx % 3) * 12, 32), mat);
      mesh.position.set(px, 14 + (idx % 3) * 6, pz);
      mesh.rotation.y = idx * 0.4;
    }
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  });

function createPickupMesh(type) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: type.color });
  const wireMat = new THREE.MeshBasicMaterial({ color: type.color, wireframe: true });

  if (type.id === 'shunt') {
    // 3D Rocket / Homing Bomb
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.4, 8), mat);
    body.rotation.x = Math.PI / 2;
    g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 8, 20), wireMat);
    g.add(ring);
  } else if (type.id === 'bolt') {
    // 3D Lightning / Energy Bolt
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 4), mat);
    top.position.set(0.25, 0.5, 0);
    top.rotation.z = -0.35;
    g.add(top);
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.5, 4), mat);
    bot.position.set(-0.25, -0.5, 0);
    bot.rotation.z = Math.PI - 0.35;
    g.add(bot);
  } else if (type.id === 'nitro') {
    // 3D Double Speed Chevron / Turbo
    [-0.45, 0.45].forEach((zOff) => {
      const chev = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.2, 3), mat);
      chev.rotation.x = Math.PI / 2;
      chev.position.z = zOff;
      g.add(chev);
    });
  } else if (type.id === 'shield') {
    // 3D Hexagonal Shield Dome
    const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 0), wireMat);
    g.add(dome);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
    g.add(core);
  } else if (type.id === 'mine') {
    // 3D Spiked Mine
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 12), mat);
    g.add(sphere);
    [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(([dx, dy, dz]) => {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 6), mat);
      spike.position.set(dx * 1.15, dy * 1.15, dz * 1.15);
      spike.lookAt(dx * 3, dy * 3, dz * 3);
      spike.rotateX(Math.PI / 2);
      g.add(spike);
    });
  } else {
    // REPAIR: 3D Medical Cross (+)
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.65), mat);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.65), mat);
    g.add(vBar, hBar);
  }

  return g;
}

  // Pickups at exact 3D track elevation
  const pickups = [];
  for (let i = 25; i < points.length - 15; i += 32) {
    const p = points[i];
    const np = points[(i + 1) % points.length];
    const fwd = np.clone().sub(p).normalize();
    const right = new THREE.Vector3(fwd.z, 0, -fwd.x).normalize();
    const laneOffset = ((pickups.length % 3) - 1) * 10;
    const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
    const mesh = createPickupMesh(type);
    mesh.position.copy(p).addScaledVector(right, laneOffset);
    mesh.position.y = p.y + 1.9;
    scene.add(mesh);
    pickups.push({ mesh, type, active: true, index: pickups.length, respawnAt: 0 });
  }

  return { points, pickups, trackName: cfg.name };
}
