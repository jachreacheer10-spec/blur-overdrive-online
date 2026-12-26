const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function getPublicRoomState(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    state: room.state,
    laps: room.laps,
    track: room.track,
    maxPlayers: room.maxPlayers,
    players: Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      carId: p.carId,
      ready: p.ready,
      isHost: p.id === room.hostId,
      lap: p.lap,
      progress: p.progress,
      finished: p.finished,
      finishTime: p.finishTime,
      health: p.health
    }))
  };
}

io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('createRoom', ({ playerName, color, carId, maxPlayers }, cb) => {
    const code = generateRoomCode();
    const limit = Math.min(12, Math.max(2, Number(maxPlayers) || 12));
    const room = {
      code,
      hostId: socket.id,
      state: 'lobby',
      laps: 3,
      track: 'playroom',
      maxPlayers: limit,
      startTime: 0,
      players: new Map(),
      finishOrder: []
    };

    const player = {
      id: socket.id,
      name: (playerName || 'Racer').slice(0, 16),
      color: color || '#00f0ff',
      carId: carId || 'apex',
      ready: true,
      x: 0, y: 0, z: 0, rotY: 0, speed: 0,
      health: 100, shield: false, nitro: false,
      lap: 1, progress: 0, finished: false, finishTime: null
    };

    room.players.set(socket.id, player);
    rooms.set(code, room);
    currentRoomCode = code;
    socket.join(code);

    cb({ ok: true, room: getPublicRoomState(room), playerId: socket.id });
  });

  socket.on('joinRoom', ({ code, playerName, color, carId }, cb) => {
    const cleanCode = (code || '').trim().toUpperCase();
    const room = rooms.get(cleanCode);
    if (!room) {
      return cb({ ok: false, error: 'الغرفة غير موجودة! تأكد من الكود.' });
    }
    if (room.players.size >= room.maxPlayers) {
      return cb({ ok: false, error: `الغرفة ممتلئة (الحد الأقصى ${room.maxPlayers} لاعب).` });
    }
    if (room.state !== 'lobby') {
      return cb({ ok: false, error: 'السباق قد بدأ بالفعل في هذه الغرفة.' });
    }

    const player = {
      id: socket.id,
      name: (playerName || 'Racer').slice(0, 16),
      color: color || '#ff007f',
      carId: carId || 'apex',
      ready: false,
      x: 0, y: 0, z: 0, rotY: 0, speed: 0,
      health: 100, shield: false, nitro: false,
      lap: 1, progress: 0, finished: false, finishTime: null
    };

    room.players.set(socket.id, player);
    currentRoomCode = cleanCode;
    socket.join(cleanCode);

    io.to(cleanCode).emit('roomUpdate', getPublicRoomState(room));
    cb({ ok: true, room: getPublicRoomState(room), playerId: socket.id });
  });

  socket.on('updateSettings', ({ laps, track, maxPlayers }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;
    if (laps >= 1 && laps <= 5) room.laps = Number(laps);
    if (track) room.track = track;
    if (maxPlayers) {
      room.maxPlayers = Math.min(12, Math.max(room.players.size, Number(maxPlayers)));
    }
    io.to(currentRoomCode).emit('roomUpdate', getPublicRoomState(room));
  });

  socket.on('updatePlayerProfile', ({ color, carId }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.state !== 'lobby') return;
    const player = room.players.get(socket.id);
    if (!player) return;
    if (color) player.color = color;
    if (carId) player.carId = carId;
    io.to(currentRoomCode).emit('roomUpdate', getPublicRoomState(room));
  });

  socket.on('toggleReady', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.state !== 'lobby') return;
    const player = room.players.get(socket.id);
    if (!player) return;
    player.ready = !player.ready;
    io.to(currentRoomCode).emit('roomUpdate', getPublicRoomState(room));
  });

  socket.on('startRace', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;

    room.state = 'countdown';
    room.finishOrder = [];
    let index = 0;
    for (const p of room.players.values()) {
      p.health = 100;
      p.shield = false;
      p.nitro = false;
      p.lap = 1;
      p.progress = 0;
      p.finished = false;
      p.finishTime = null;
      p.gridIndex = index++;
    }

    io.to(currentRoomCode).emit('raceStarting', {
      room: getPublicRoomState(room),
      grid: Array.from(room.players.values()).map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        carId: p.carId,
        gridIndex: p.gridIndex
      }))
    });

    setTimeout(() => {
      const r = rooms.get(currentRoomCode);
      if (!r || r.state !== 'countdown') return;
      r.state = 'racing';
      r.startTime = Date.now();
      io.to(currentRoomCode).emit('raceGo', { startTime: r.startTime });
    }, 3500);
  });

  socket.on('playerState', (state) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.state !== 'racing') return;
    const player = room.players.get(socket.id);
    if (!player) return;

    Object.assign(player, state);
    socket.to(currentRoomCode).emit('playerUpdate', { id: socket.id, ...state });
  });

  socket.on('usePowerup', (data) => {
    if (!currentRoomCode) return;
    socket.to(currentRoomCode).emit('powerupFired', { fromId: socket.id, ...data });
  });

  socket.on('hitPlayer', ({ targetId, damage, type }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const attacker = room.players.get(socket.id);
    const target = room.players.get(targetId);
    if (!target) return;

    io.to(currentRoomCode).emit('playerHit', {
      fromId: socket.id,
      fromName: attacker ? attacker.name : 'Unknown',
      targetId,
      targetName: target.name,
      damage,
      type
    });
  });

  socket.on('playerWrecked', ({ attackerName }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const victim = room.players.get(socket.id);
    io.to(currentRoomCode).emit('wreckEvent', {
      victimId: socket.id,
      victimName: victim ? victim.name : 'Racer',
      attackerName: attackerName || null
    });
  });

  socket.on('pickupCollected', ({ pickupIndex }) => {
    if (!currentRoomCode) return;
    socket.to(currentRoomCode).emit('pickupTaken', { pickupIndex });
  });

  socket.on('playerFinished', ({ finishTime }) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.state !== 'racing') return;
    const player = room.players.get(socket.id);
    if (!player || player.finished) return;

    player.finished = true;
    player.finishTime = finishTime;
    room.finishOrder.push({
      id: player.id,
      name: player.name,
      color: player.color,
      carId: player.carId,
      finishTime
    });

    io.to(currentRoomCode).emit('roomUpdate', getPublicRoomState(room));

    const allDone = Array.from(room.players.values()).every((p) => p.finished);
    if (allDone) {
      room.state = 'finished';
      io.to(currentRoomCode).emit('raceEnded', { results: room.finishOrder });
    }
  });

  socket.on('returnToLobby', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.hostId !== socket.id) return;
    room.state = 'lobby';
    for (const p of room.players.values()) {
      p.ready = p.id === room.hostId;
      p.finished = false;
      p.lap = 1;
      p.progress = 0;
    }
    io.to(currentRoomCode).emit('backToLobby', getPublicRoomState(room));
  });

  socket.on('disconnect', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    room.players.delete(socket.id);
    if (room.players.size === 0) {
      rooms.delete(currentRoomCode);
    } else {
      if (room.hostId === socket.id) {
        room.hostId = room.players.keys().next().value;
      }
      io.to(currentRoomCode).emit('roomUpdate', getPublicRoomState(room));
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Blur Racing Online server running on http://localhost:${PORT}`);
});
