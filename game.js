(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const fuelBar = document.getElementById("fuelBar");
  const oxygenBar = document.getElementById("oxygenBar");
  const speedText = document.getElementById("speedText");
  const splash = document.getElementById("splash");
  const menu = document.getElementById("menu");
  const message = document.getElementById("message");
  const levelName = document.getElementById("levelName");
  const levelTheme = document.getElementById("levelTheme");
  const messageTitle = document.getElementById("messageTitle");
  const messageBody = document.getElementById("messageBody");
  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (error) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (error) {
        return false;
      }
      return true;
    },
  };

  const LANES = 5;
  const VISIBLE_ROWS = 24;
  const MAX_FUEL = 100;
  const MAX_OXYGEN = 100;
  const GRAVITY = 22;
  const JUMP_POWER = 10.2;

  const TILE = {
    road: "R",
    boost: "B",
    slow: "S",
    fuel: "F",
    oxygen: "O",
    hazard: "H",
    finish: "E",
    gap: ".",
  };

  const levels = [
    {
      name: "Circle I: Limbo",
      theme: "Unbaptized souls and virtuous pagans at the silent gate.",
      sky: ["#04070c", "#101721", "#23313d"],
      road: "#8ad7ff",
      accent: "#c5ffe8",
      startSpeed: 7.1,
      rows: [
        "RRRRR", "RRRRR", "RRRRR", "RFOFR", "RRRRR", ".RRR.",
        ".RRR.", "RR.RR", "RRBRR", "RR.RR", "RRRRR", "ROFOR",
        "R.R.R", "RRRRR", ".RRR.", ".RBR.", ".RRR.", "RRRRR",
        "RR.RR", "R...R", "RR.RR", "RRSRR", "RRRRR", "RFOFR",
        "R.RRR", "RR.RR", "RRR.R", "RRBRR", "RRRRR", ".RRR.",
        ".R.R.", ".RRR.", "RRRRR", "ROFHR", "RRRRR", "RR.RR",
        "R...R", "RRRRR", "RRBRR", "R.R.R", "RRRRR", "RFOFR",
        ".RRR.", "R.R.R", "RR.RR", "RRRRR", "RRBRR", "RRRRR",
        "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle II: Lust",
      theme: "A violet storm lane for those controlled by desire.",
      sky: ["#0b0610", "#2b0b35", "#571146"],
      road: "#ff55bd",
      accent: "#8ff6ff",
      startSpeed: 7.8,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRBRR", "RR.RR", "R..RR",
        "RR.RR", ".RRR.", ".R.R.", ".RRR.", "RBR.R", "RR..R",
        "RRR.R", "ROFRR", "R.RRR", "R..RR", "RR.RR", "RRBRR",
        ".RRR.", "RR.RR", "R.R.R", "RRRRR", "RHSRR", "RRRRR",
        "RFOFR", "RR.RR", ".R.R.", "RR.RR", "R.RRR", "R.BRR",
        "R.RRR", "RR.RR", "R...R", "RR.RR", "RRRRR", "ROFOR",
        ".RRR.", ".R.R.", "RRRRR", "RRHRR", "RRRRR", "RRBRR",
        "RR.RR", "R.R.R", "RRRRR", "RFOFR", "R.R.R", "RR.RR",
        "RRBRR", "RRRRR",
        "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle III: Gluttony",
      theme: "Overindulgent circuits packed with tempting pickups.",
      sky: ["#060a08", "#123226", "#4b3f1d"],
      road: "#b7ff5c",
      accent: "#ffdd57",
      startSpeed: 8.0,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRRRR", "RFOFR", "RRBRR",
        "RR.RR", "R...R", "RR.RR", "RHRRR", "RRRRR", "ROFOR",
        ".RRR.", ".RBR.", ".RRR.", "RR.RR", "R.R.R", "RRRRR",
        "ROFOR", "RRHRR", "RRRRR", "R.B.R", "RR.RR", "R...R",
        "RR.RR", "RRRRR", "RFOFR", "RR.RR", ".R.R.", ".R.R.",
        "RR.RR", "RRBRR", "RRRRR", "RRR.R", "RR..R", "R.RRR",
        "RHRRR", "RFOFR", "RRRRR", ".RRR.", ".R.R.", ".RRR.",
        "RRBRR", "RR.RR", "R...R", "RR.RR", "RRRRR", "ROFOR",
        "RRSRR", "RRRRR", "RRBRR", "RRRRR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle IV: Greed",
      theme: "Hoarders and wasters run a gilded vault road.",
      sky: ["#090706", "#261b11", "#4c3512"],
      road: "#ffd34d",
      accent: "#35f5ff",
      startSpeed: 8.4,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRRRR", "RRBRR", "RR.RR",
        "R.R.R", "RR.RR", "R...R", "RRRRR", "FHSOH", "RRRRR",
        ".RRR.", ".R.R.", ".RRR.", "RRBRR", "RR.RR", "RFOFR",
        "R.RRR", "R..RR", "RR.RR", "RHR.R", "RRRRR", "RRBRR",
        "R...R", "RR.RR", "R.R.R", "RRRRR", "ROFOR", "RRHRR",
        "RRRRR", ".RRR.", ".RBR.", ".RRR.", "RR.RR", "R.R.R",
        "RRRRR", "RFOFR", "R...R", "RR.RR", "RRBRR", "R.RRR",
        "RR.RR", "RRR.R", "RRRRR", "RHSHR", "RRRRR", "RRBRR",
        "RR.RR", "R.R.R", "RRRRR", "ROFOR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle V: Anger",
      theme: "Wrathful neon pressure lines over a sullen black canal.",
      sky: ["#070506", "#270b12", "#4a1421"],
      road: "#ff365f",
      accent: "#70ffdf",
      startSpeed: 8.9,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRBRR", "RR.RR", "R...R",
        "RR.RR", "RHSHR", "RRRRR", ".RRR.", ".R.R.", ".RRR.",
        "RRBRR", "RR.RR", "R.RRR", "R..RR", "RR.RR", "RHR.R",
        "RRRRR", "ROFOR", "RR.RR", "R...R", "RR.RR", "RRBRR",
        "R.R.R", "RRRRR", "RHSHR", "RRRRR", ".RRR.", ".RBR.",
        ".RRR.", "RR.RR", "R.R.R", "RRRRR", "RFOFR", "R...R",
        "RR.RR", "RRBRR", "R.RRR", "RR.RR", "RRR.R", "RRRRR",
        "RHSHR", "RRRRR", "RRBRR", "RR.RR", "R.R.R", "RRRRR",
        "ROFOR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle VI: Heresy",
      theme: "A burning cathedral grid for denial and locked belief.",
      sky: ["#070309", "#281024", "#5c2215"],
      road: "#ff7a2f",
      accent: "#b388ff",
      startSpeed: 9.2,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", ".RRR.", ".RBR.", ".RRR.",
        "RR.RR", "R.R.R", "RRRRR", "RHSHR", "RRRRR", "RRBRR",
        "R.RRR", "R..RR", "RR.RR", "RHR.R", "RRRRR", "ROFOR",
        ".RRR.", ".R.R.", ".RRR.", "RRBRR", "RR.RR", "R...R",
        "RR.RR", "RFOFR", "R.R.R", "RRRRR", "RHSHR", "RRRRR",
        ".RRR.", ".RBR.", ".RRR.", "RR.RR", "R.RRR", "RR.RR",
        "RRR.R", "RRBRR", "R...R", "RR.RR", "RRRRR", "ROFOR",
        "RRHRR", "RRRRR", ".RRR.", ".R.R.", ".RRR.", "RRBRR",
        "RRRRR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle VII: Violence",
      theme: "Three harsh rings: against others, self, and the divine.",
      sky: ["#080305", "#341011", "#5d0f0f"],
      road: "#d92027",
      accent: "#f7d154",
      startSpeed: 9.7,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRBRR", "RR.RR", "R...R",
        "RR.RR", "RHRRR", "RRRRR", "RRHRR", "RRRRR", ".RRR.",
        ".R.R.", ".RRR.", "RRBRR", "R.RRR", "R..RR", "RR.RR",
        "RHSHR", "RRRRR", "ROFOR", "RR.RR", "R...R", "RR.RR",
        "RRBRR", "R.R.R", "RRRRR", "RHRHR", "RRRRR", ".RRR.",
        ".RBR.", ".RRR.", "RR.RR", "R.RRR", "RR.RR", "RRR.R",
        "RRBRR", "R...R", "RR.RR", "RFOFR", "RRHRR", "RRRRR",
        ".RRR.", ".R.R.", ".RRR.", "RRBRR", "RHSHR", "RRRRR",
        "ROFOR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle VIII: Fraud",
      theme: "Ten-bolge deception lanes with false-safe paths.",
      sky: ["#040710", "#171033", "#122e3f"],
      road: "#30f0ff",
      accent: "#ffef5a",
      startSpeed: 10.1,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRBRR", "RR.RR", "R...R",
        "RR.RR", "RHSRR", "RRRRR", ".RRR.", ".R.R.", ".RRR.",
        "RRBRR", "R.RRR", "R..RR", "RR.RR", "RHR.R", "RRRRR",
        "ROFOR", "RR.RR", "R...R", "RR.RR", "RRBRR", "R.R.R",
        "RRRRR", "RHSHR", "RRRRR", ".RRR.", ".RBR.", ".RRR.",
        "RR.RR", "R.RRR", "RR.RR", "RRR.R", "RRBRR", "R...R",
        "RR.RR", "RFOFR", "RRHRR", "RRRRR", ".RRR.", ".R.R.",
        ".RRR.", "RRBRR", "R.RRR", "R..RR", "RR.RR", "RHSHR",
        "RRRRR", "ROFOR", "R...R", "RR.RR", "RRBRR", "RRRRR",
        "EEEEE", "EEEEE", "EEEEE",
      ],
    },
    {
      name: "Circle IX: Treachery",
      theme: "Cocytus as a frozen cyber-gothic wasteland for traitors.",
      sky: ["#020712", "#071d31", "#c7f2ff"],
      road: "#d9fbff",
      accent: "#5a8cff",
      startSpeed: 10.6,
      rows: [
        "RRRRR", "RRRRR", "RFOFR", "RRBRR", "RR.RR", "R...R",
        "RR.RR", "RHSHR", "RRRRR", ".RRR.", ".R.R.", ".RRR.",
        "RBR.R", "RR..R", "RRR.R", "RHRRR", "RRRRR", "ROFOR",
        "RR.RR", "R...R", "RR.RR", "RRBRR", "R.R.R", "RRRRR",
        "RHRHR", "RRRRR", ".RRR.", ".RBR.", ".RRR.", "RR.RR",
        "R.RRR", "RR.RR", "RRR.R", "RRBRR", "R...R", "RR.RR",
        "RFOFR", "RRHRR", "RRRRR", ".RRR.", ".R.R.", ".RRR.",
        "RRBRR", "R.RRR", "R..RR", "RR.RR", "RHSHR", "RRRRR",
        "ROFOR", "R...R", "RR.RR", "RRBRR", "RR.RR", "R.R.R",
        "RRRRR", "RHSHR", "RRRRR", "EEEEE", "EEEEE", "EEEEE",
      ],
    },
  ];

  const keys = new Set();
  const stars = Array.from({ length: 120 }, (_, index) => ({
    x: (index * 67 % 997) / 997,
    y: (index * 131 % 887) / 887,
    size: 0.7 + (index % 5) * 0.32,
    drift: 0.06 + (index % 7) * 0.016,
  }));

  const state = {
    mode: "splash",
    levelIndex: 0,
    level: levels[0],
    lane: 2,
    targetLane: 2,
    height: 0,
    velocityY: 0,
    progress: 0,
    speed: 0,
    fuel: MAX_FUEL,
    oxygen: MAX_OXYGEN,
    score: 0,
    lastRow: -1,
    shake: 0,
    flash: 0,
    levelComplete: false,
  };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.floor(window.innerWidth * ratio);
    const height = Math.floor(window.innerHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function resetRun() {
    const level = levels[state.levelIndex];
    Object.assign(state, {
      mode: "play",
      level,
      lane: 2,
      targetLane: 2,
      height: 0,
      velocityY: 0,
      progress: 0,
      speed: level.startSpeed,
      fuel: MAX_FUEL,
      oxygen: MAX_OXYGEN,
      score: 0,
      lastRow: -1,
      shake: 0,
      flash: 0,
      levelComplete: false,
    });
    splash.classList.add("hidden");
    menu.classList.add("hidden");
    message.classList.add("hidden");
  }

  function showMenu() {
    state.mode = "menu";
    splash.classList.add("hidden");
    message.classList.add("hidden");
    menu.classList.remove("hidden");
  }

  function setLevel(index) {
    state.levelIndex = (index + levels.length) % levels.length;
    state.level = levels[state.levelIndex];
    levelName.textContent = state.level.name;
    levelTheme.textContent = state.level.theme;
  }

  function tileAt(row, lane) {
    if (row < 0) {
      return TILE.road;
    }
    const levelRows = state.level.rows;
    if (row >= levelRows.length) {
      return TILE.finish;
    }
    return levelRows[row][lane] || TILE.gap;
  }

  function isSolid(tile) {
    return tile !== TILE.gap;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function triggerEnd(title, body, completed) {
    state.mode = "ended";
    state.levelComplete = completed;
    messageTitle.textContent = title;
    messageBody.textContent = body;
    message.classList.remove("hidden");
    if (completed) {
      const bestKey = "saz-skyroads-best-" + state.levelIndex;
      const best = Number(storage.get(bestKey) || 0);
      if (state.score > best) {
        storage.set(bestKey, String(Math.floor(state.score)));
      }
    }
  }

  function crash(reason) {
    state.shake = 0.75;
    state.flash = 0.42;
    triggerEnd("Run Lost", reason, false);
  }

  function completeLevel() {
    const score = Math.floor(state.score + state.fuel * 8 + state.oxygen * 8);
    state.score = score;
    triggerEnd("Run Complete", "Score " + score + " through " + state.level.name + ".", true);
  }

  function moveLeft() {
    if (state.mode === "play") {
      state.targetLane = Math.max(0, state.targetLane - 1);
    }
  }

  function moveRight() {
    if (state.mode === "play") {
      state.targetLane = Math.min(LANES - 1, state.targetLane + 1);
    }
  }

  function jump() {
    if (state.mode === "play" && state.height <= 0.02) {
      state.velocityY = JUMP_POWER;
      state.height = 0.02;
    }
  }

  function handleInput(dt) {
    if (keys.has("ArrowLeft") || keys.has("KeyA")) {
      if (!handleInput.leftHeld) {
        moveLeft();
      }
      handleInput.leftHeld = true;
    } else {
      handleInput.leftHeld = false;
    }

    if (keys.has("ArrowRight") || keys.has("KeyD")) {
      if (!handleInput.rightHeld) {
        moveRight();
      }
      handleInput.rightHeld = true;
    } else {
      handleInput.rightHeld = false;
    }

    if (keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW")) {
      jump();
    }

    const brake = keys.has("ArrowDown") || keys.has("KeyS");
    const targetSpeed = state.level.startSpeed + Math.min(4.1, state.progress * 0.025);
    state.speed += (targetSpeed - state.speed) * dt * (brake ? 1.6 : 0.7);
    if (brake) {
      state.speed -= dt * 3.4;
    }
    state.speed = clamp(state.speed, 5.2, 13.2);
  }

  function applyTile(tile) {
    if (tile === TILE.boost) {
      state.speed = clamp(state.speed + 2.3, 5.2, 14.4);
      state.flash = 0.12;
    } else if (tile === TILE.slow) {
      state.speed = clamp(state.speed - 2.6, 4.8, 13.2);
    } else if (tile === TILE.fuel) {
      state.fuel = clamp(state.fuel + 26, 0, MAX_FUEL);
      state.flash = 0.12;
    } else if (tile === TILE.oxygen) {
      state.oxygen = clamp(state.oxygen + 24, 0, MAX_OXYGEN);
      state.flash = 0.12;
    } else if (tile === TILE.finish) {
      completeLevel();
    }
  }

  function simulate(dt) {
    if (state.mode !== "play") {
      state.shake = Math.max(0, state.shake - dt * 2);
      state.flash = Math.max(0, state.flash - dt * 2.6);
      return;
    }

    handleInput(dt);

    const laneDelta = state.targetLane - state.lane;
    state.lane += clamp(laneDelta, -dt * 8.5, dt * 8.5);

    if (state.height > 0 || state.velocityY > 0) {
      state.height += state.velocityY * dt;
      state.velocityY -= GRAVITY * dt;
      if (state.height <= 0) {
        state.height = 0;
        state.velocityY = 0;
      }
    }

    state.progress += state.speed * dt;
    state.score += state.speed * dt * 10;
    state.fuel -= (0.78 + state.speed * 0.055) * dt;
    state.oxygen -= (0.62 + state.speed * 0.035) * dt;
    state.shake = Math.max(0, state.shake - dt * 3);
    state.flash = Math.max(0, state.flash - dt * 2.5);

    if (state.fuel <= 0) {
      crash("Fuel empty on " + state.level.name + ".");
      return;
    }

    if (state.oxygen <= 0) {
      crash("Oxygen depleted on " + state.level.name + ".");
      return;
    }

    const row = Math.floor(state.progress);
    const lane = Math.round(state.targetLane);
    const tile = tileAt(row, lane);

    if (state.height <= 0.01) {
      if (!isSolid(tile)) {
        crash("The road vanished under the ship.");
        return;
      }
      if (tile === TILE.hazard) {
        crash("The hull hit an unstable tile.");
        return;
      }
      if (row !== state.lastRow) {
        applyTile(tile);
      }
    }

    state.lastRow = row;
  }

  function createGradient(w, h) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    const colors = state.level.sky;
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.48, colors[1]);
    grad.addColorStop(1, colors[2]);
    return grad;
  }

  function laneBounds(lane, z, w) {
    const t = clamp(z / VISIBLE_ROWS, 0, 1);
    const roadWidth = w * (0.96 - t * 0.76);
    const center = w / 2;
    const laneWidth = roadWidth / LANES;
    const left = center - roadWidth / 2 + lane * laneWidth;
    return [left, left + laneWidth];
  }

  function yAt(z, h) {
    const t = clamp(z / VISIBLE_ROWS, 0, 1);
    const horizon = h * 0.2;
    const near = h * 0.84;
    return horizon + Math.pow(1 - t, 2.28) * (near - horizon);
  }

  function drawTile(tile, lane, z, w, h) {
    const zNear = z;
    const zFar = z + 0.92;
    if (zNear < -0.7 || zFar > VISIBLE_ROWS + 2) {
      return;
    }

    const y1 = yAt(zNear, h);
    const y2 = yAt(zFar, h);
    const [x1a, x1b] = laneBounds(lane, zNear, w);
    const [x2a, x2b] = laneBounds(lane, zFar, w);
    const pad1 = Math.max(1.5, (x1b - x1a) * 0.045);
    const pad2 = Math.max(0.5, (x2b - x2a) * 0.045);
    const depth = clamp(1 - z / VISIBLE_ROWS, 0, 1);

    let fill = state.level.road;
    let glow = state.level.road;
    if (tile === TILE.boost) {
      fill = "#ffed5c";
      glow = "#ffe352";
    } else if (tile === TILE.slow) {
      fill = "#7c91a7";
      glow = "#d9ebff";
    } else if (tile === TILE.fuel) {
      fill = "#55ef98";
      glow = "#5effb6";
    } else if (tile === TILE.oxygen) {
      fill = "#e9fbff";
      glow = "#91ecff";
    } else if (tile === TILE.hazard) {
      fill = "#ff477b";
      glow = "#ff477b";
    } else if (tile === TILE.finish) {
      fill = "#ffffff";
      glow = "#53f3b7";
    }

    ctx.save();
    ctx.globalAlpha = 0.45 + depth * 0.5;
    ctx.shadowColor = glow;
    ctx.shadowBlur = 8 + depth * 14;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x1a + pad1, y1);
    ctx.lineTo(x1b - pad1, y1);
    ctx.lineTo(x2b - pad2, y2);
    ctx.lineTo(x2a + pad2, y2);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.18 + depth * 0.18;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x1a + pad1 * 2, y1 + 2);
    ctx.lineTo(x1b - pad1 * 2, y1 + 2);
    ctx.lineTo(x2b - pad2 * 2, y2 + 1);
    ctx.lineTo(x2a + pad2 * 2, y2 + 1);
    ctx.closePath();
    ctx.fill();

    if (tile === TILE.hazard || tile === TILE.finish) {
      ctx.globalAlpha = 0.5 + depth * 0.4;
      ctx.strokeStyle = tile === TILE.hazard ? "#1b0410" : "#102026";
      ctx.lineWidth = Math.max(1, depth * 5);
      const bands = tile === TILE.hazard ? 3 : 4;
      for (let i = 1; i <= bands; i += 1) {
        const f = i / (bands + 1);
        const xa = x1a + (x1b - x1a) * f;
        const xb = x2a + (x2b - x2a) * f;
        ctx.beginPath();
        ctx.moveTo(xa, y1);
        ctx.lineTo(xb, y2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawRoad(w, h) {
    const baseRow = Math.floor(state.progress);
    const frac = state.progress - baseRow;
    for (let i = VISIBLE_ROWS; i >= -1; i -= 1) {
      const row = baseRow + i;
      const z = i - frac;
      for (let lane = 0; lane < LANES; lane += 1) {
        const tile = tileAt(row, lane);
        if (tile !== TILE.gap) {
          drawTile(tile, lane, z, w, h);
        }
      }
    }
  }

  function drawStars(w, h, time) {
    ctx.save();
    for (const star of stars) {
      const y = (star.y * h + time * star.drift * 24) % h;
      const twinkle = 0.45 + Math.sin(time * 1.8 + star.x * 20) * 0.28;
      ctx.globalAlpha = clamp(twinkle, 0.12, 0.85);
      ctx.fillStyle = "#ffffff";
      const size = Math.max(1, Math.round(star.size));
      ctx.fillRect(Math.round(star.x * w), Math.round(y), size, size);
    }
    ctx.restore();
  }

  function drawGothicSkyline(w, h, time) {
    const horizon = h * 0.2;
    const floor = h * 0.48;
    const block = Math.max(8, Math.round(w / 96));
    const towers = 18;

    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = "#03050a";
    ctx.shadowColor = state.level.accent;
    ctx.shadowBlur = 10;

    for (let i = 0; i < towers; i += 1) {
      const width = block * (3 + (i % 3));
      const x = Math.round((i / (towers - 1)) * (w + width) - width);
      const height = block * (6 + ((i * 5 + state.levelIndex) % 8));
      const y = Math.round(floor - height + Math.sin(time * 0.7 + i) * block);

      ctx.fillRect(x, y, width, height);
      ctx.fillRect(x + block, y - block * 2, width - block * 2, block * 2);
      ctx.fillRect(x + Math.floor(width / 2) - block / 2, y - block * 4, block, block * 4);

      ctx.clearRect(x + block, y + block * 2, block, block * 3);
      ctx.clearRect(x + width - block * 2, y + block * 3, block, block * 3);
      if (i % 2 === 0) {
        ctx.clearRect(x + Math.floor(width / 2) - block / 2, y + block * 5, block, block * 4);
      }
    }

    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = state.level.accent;
    ctx.lineWidth = 1;
    for (let y = horizon; y < floor; y += block * 2) {
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y));
      ctx.lineTo(w, Math.round(y + Math.sin(time + y) * 2));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawShip(w, h, time) {
    const z = -0.4;
    const [left, right] = laneBounds(state.lane, z, w);
    const x = (left + right) / 2;
    const ground = h * 0.78;
    const lift = state.height * 18;
    const y = ground - lift;
    const size = clamp(w / 28, 24, 46);
    const bob = Math.sin(time * 12) * 1.4;

    ctx.save();
    ctx.translate(x, y + bob);

    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(0, size * 0.88 + lift * 0.12, size * 0.86, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.shadowColor = state.level.accent;
    ctx.shadowBlur = 24;
    ctx.fillStyle = state.level.accent;
    ctx.beginPath();
    ctx.moveTo(0, -size * 1.15);
    ctx.lineTo(size * 0.78, size * 0.64);
    ctx.lineTo(size * 0.22, size * 0.38);
    ctx.lineTo(0, size * 0.86);
    ctx.lineTo(-size * 0.22, size * 0.38);
    ctx.lineTo(-size * 0.78, size * 0.64);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#06111c";
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.74);
    ctx.lineTo(size * 0.25, size * 0.18);
    ctx.lineTo(0, size * 0.42);
    ctx.lineTo(-size * 0.25, size * 0.18);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -size * 1.02);
    ctx.lineTo(0, size * 0.68);
    ctx.stroke();
    ctx.restore();
  }

  function drawVignette(w, h) {
    const grad = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.1, w / 2, h * 0.55, h * 0.78);
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.56)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function drawScanlines(w, h, time) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#000000";
    for (let y = Math.round(time * 18) % 6; y < h; y += 6) {
      ctx.fillRect(0, y, w, 2);
    }
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = state.level.accent;
    for (let x = -32; x < w; x += 64) {
      ctx.fillRect(Math.round(x + (time * 18) % 64), 0, 1, h);
    }
    ctx.restore();
  }

  function render(time) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const shakeX = state.shake ? (Math.sin(time * 70) * state.shake * 9) : 0;
    const shakeY = state.shake ? (Math.cos(time * 58) * state.shake * 6) : 0;

    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.fillStyle = createGradient(w, h);
    ctx.fillRect(-20, -20, w + 40, h + 40);
    drawStars(w, h, time);
    drawGothicSkyline(w, h, time);

    ctx.save();
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = state.level.accent;
    ctx.lineWidth = 1;
    const horizon = h * 0.2;
    for (let i = -8; i <= 8; i += 1) {
      const x = w / 2 + i * w * 0.085;
      ctx.beginPath();
      ctx.moveTo(w / 2, horizon);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    ctx.restore();

    drawRoad(w, h);
    drawShip(w, h, time);
    drawVignette(w, h);
    drawScanlines(w, h, time);

    if (state.flash > 0) {
      ctx.globalAlpha = clamp(state.flash, 0, 0.32);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-20, -20, w + 40, h + 40);
    }

    ctx.restore();
  }

  function updateHud() {
    fuelBar.style.width = clamp(state.fuel, 0, MAX_FUEL) + "%";
    oxygenBar.style.width = clamp(state.oxygen, 0, MAX_OXYGEN) + "%";
    speedText.textContent = String(Math.round(state.speed * 10));
  }

  let lastTime = performance.now();
  function tick(now) {
    resize();
    const dt = Math.min(0.033, (now - lastTime) / 1000 || 0);
    lastTime = now;
    simulate(dt);
    render(now / 1000);
    updateHud();
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
      event.preventDefault();
    }
    if (event.code === "Enter" && state.mode === "splash") {
      showMenu();
      return;
    }
    if (event.code === "Enter" && state.mode !== "play") {
      resetRun();
      return;
    }
    if (event.code === "Escape" && state.mode === "play") {
      state.mode = "menu";
      splash.classList.add("hidden");
      menu.classList.remove("hidden");
      return;
    }
    keys.add(event.code);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.code));

  document.getElementById("enterSplash").addEventListener("click", showMenu);
  document.getElementById("startGame").addEventListener("click", resetRun);
  document.getElementById("retryGame").addEventListener("click", resetRun);
  document.getElementById("backToMenu").addEventListener("click", () => {
    showMenu();
  });
  document.getElementById("prevLevel").addEventListener("click", () => setLevel(state.levelIndex - 1));
  document.getElementById("nextLevel").addEventListener("click", () => setLevel(state.levelIndex + 1));

  const touchMap = [
    ["leftTouch", moveLeft],
    ["rightTouch", moveRight],
    ["jumpTouch", jump],
  ];
  for (const [id, handler] of touchMap) {
    const button = document.getElementById(id);
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      handler();
    });
  }

  setLevel(0);
  resize();
  requestAnimationFrame(tick);
})();
