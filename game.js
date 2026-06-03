(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const loadingEl = document.getElementById("loading");

  const W = canvas.width;
  const H = canvas.height;
  const TILE = 48;
  const GROUND_H = 56;
  const GROUND_Y = H - GROUND_H;
  const GRAVITY = 0.6;
  const JUMP_VELOCITY = -14.5;
  const RUN_SPEED_BASE = 4;
  const RUN_SPEED_MAX = 13;
  const SPEED_RAMP = 0.004;
  const OBSTACLE_MIN_GAP = 780;
  const OBSTACLE_MAX_GAP = 1150;
  const PIT_MIN_W = 88;
  const PIT_MAX_W = 140;
  const PLAYER_W = 52;
  const PLAYER_H = 52;
  const PLAYER_DUCK_H = 34;

  const SPAWN_TYPES = ["cactus", "bat", "pit"];

  const LOCATIONS = [
    { minScore: 0,    name: "Луга",    terrain: "grass", bg: "hills",       sky: ["#87ceeb","#b8e8f5","#d4e8c2"], ground: "#4a8f65" },
    { minScore: 500,  name: "Пустыня", terrain: "sand",  bg: "desert",      sky: ["#f4b860","#e8c870","#d4b850"], ground: "#c4a050" },
    { minScore: 1000, name: "Снег",    terrain: "snow",  bg: "trees",       sky: ["#b8d0e8","#d0e0f0","#e0eef8"], ground: "#b8cce0" },
    { minScore: 1500, name: "Вулкан",  terrain: "stone", bg: "mushrooms",   sky: ["#2a0808","#4a1515","#1a0505"], ground: "#4a2010" },
    { minScore: 2000, name: "Тьма",    terrain: "purple",bg: "trees",       sky: ["#1a1a2e","#2a2a3e","#0a0a1a"], ground: "#2a2a1a" },
    { minScore: 4000, name: "Кибер",   terrain: "stone", bg: "mushrooms",   sky: ["#0a0a2a","#1a0a3a","#0a0a1a"], ground: "#1a1a3a" },
  ];

  const SKINS = [
    { id: "default",  name: "Обычный",     cost: 0,      cc: "green" },
    { id: "gold",     name: "Золотой",     cost: 1000,   cc: "yellow" },
    { id: "ice",      name: "Ледяной",     cost: 2000,   cc: "beige" },
    { id: "lava",     name: "Лавовый",     cost: 4000,   cc: "pink" },
    { id: "royal",    name: "Королевский", cost: 7000,   cc: "purple" },
    { id: "cyber",    name: "Кибер",       cost: 10000,  cc: "green" },
  ];

  const sounds = {};
  const ui = {};
  const UI_PATH = "assets/kenney/ui_sci_fi/PNG/";
  const RANK_PATH = "assets/kenney/ranks/PNG/Default size/Gold/";
  const PIXEL_BG = "assets/kenney/platformer-art-pixel/Backgrounds/backgrounds.png";

  let bgLayerImg = null;

  const RANK_TITLES = [
    [0, "Новичок"], [3, "Бегун"], [7, "Исследователь"], [12, "Спринтер"],
    [18, "Чемпион"], [25, "Ветеран"], [33, "Легенда"], [42, "Мифический"],
    [52, "Бессмертный"], [62, "Божественный"], [72, "Титан"], [77, "Абсолют"],
  ];

  function getRankIndex(best) {
    return Math.min(77, Math.floor(Math.pow(best / 8, 0.55)));
  }

  function getRankTitle(index) {
    let title = RANK_TITLES[0][1];
    for (const [min, t] of RANK_TITLES) {
      if (index >= min) title = t;
    }
    return title;
  }

  function padRank(i) {
    return String(i).padStart(3, "0");
  }

  const sidebarEl = document.getElementById("sidebar");
  const sidebarBest = document.getElementById("sidebar-best");
  const sidebarCoins = document.getElementById("sidebar-coins");
  const rankImg = document.getElementById("rank-img");
  const rankTitleEl = document.getElementById("rank-title");
  const locationList = document.getElementById("location-list");
  const skinList = document.getElementById("skin-list");

  function buildLocationList() {
    const best = parseInt(localStorage.getItem("dino-best") || "0", 10);
    locationList.innerHTML = LOCATIONS.map(l => {
      const unlocked = best >= l.minScore;
      const isCurrent = false;
      let cls = unlocked ? "unlocked" : "locked";
      let icon = unlocked ? "✓" : "✗";
      return `<li class="${cls}"><span class="loc-icon">${icon}</span>${l.name}</li>`;
    }).join("");
  }

  function buildSkinList() {
    const dotColors = { beige: "#d4a574", green: "#4caf50", pink: "#e91e63", purple: "#9c27b0", yellow: "#ffd700" };
    skinList.innerHTML = SKINS.map((skin, i) => {
      const owned = ownedSkins.includes(skin.id);
      const active = selectedSkin === skin.id;
      const dot = dotColors[skin.cc] || "#888";
      let btnHtml;
      if (active) {
        btnHtml = `<button class="btn-active" disabled>ВЫБРАН</button>`;
      } else if (owned) {
        btnHtml = `<button class="btn-select" data-skin="${skin.id}">ВЫБРАТЬ</button>`;
      } else if (totalCoins >= skin.cost) {
        btnHtml = `<button class="btn-buy" data-skin="${skin.id}">${skin.cost}</button>`;
      } else {
        btnHtml = `<button class="btn-locked" disabled>${skin.cost}</button>`;
      }
      return `<div class="skin-entry">
        <span class="skin-preview" style="background:${dot};border-radius:50%;display:inline-block;width:18px;height:18px;"></span>
        <span class="skin-name">${skin.name}</span>
        ${btnHtml}
      </div>`;
    }).join("");

    skinList.querySelectorAll("[data-skin]").forEach(btn => {
      btn.addEventListener("click", () => {
        shopBuyOrSelect(btn.dataset.skin);
        buildSkinList();
        buildCoinDisplay();
      });
    });
  }

  function buildCoinDisplay() {
    if (sidebarCoins) sidebarCoins.textContent = String(totalCoins);
  }

  function updateSidebar() {
    const b = parseInt(localStorage.getItem("dino-best") || "0", 10);
    const idx = getRankIndex(b);
    if (rankImg) {
      rankImg.src = RANK_PATH + "rank" + padRank(idx) + ".png";
      rankImg.alt = getRankTitle(idx);
    }
    if (rankTitleEl) rankTitleEl.textContent = getRankTitle(idx);
    if (sidebarBest) sidebarBest.textContent = String(b);
    buildCoinDisplay();
    buildLocationList();
    buildSkinList();
  }

  let assetsReady = false;
  let best = parseInt(localStorage.getItem("dino-best") || "0", 10);
  let totalCoins = parseInt(localStorage.getItem("dino-coins") || "0", 10);
  let ownedSkins;
  try { ownedSkins = JSON.parse(localStorage.getItem("dino-skins")); } catch(e) {}
  if (!Array.isArray(ownedSkins)) ownedSkins = ["default"];
  let selectedSkin = localStorage.getItem("dino-selected-skin") || "default";

  const state = {
    playing: false,
    gameOver: false,
    score: 0,
    speed: RUN_SPEED_BASE,
    targetSpeed: RUN_SPEED_BASE,
    groundOffset: 0,
    bgOffset: 0,
    frame: 0,
    obstacles: [],
    nextObstacleIn: 200,
    spawnIndex: 0,
    newRecord: false,
    showShop: false,
    locationName: "Луга",
    locationNotify: "",
    notifyTimer: 0,
    lastCoinScore: 0,
    resetBtn: null,
  };

  const dino = {
    x: 88,
    y: GROUND_Y - PLAYER_H,
    w: PLAYER_W,
    h: PLAYER_H,
    vy: 0,
    onGround: true,
    legFrame: 0,
    ducking: false,
  };

  ctx.imageSmoothingEnabled = false;

  function reset() {
    state.playing = true;
    state.gameOver = false;
    state.score = 0;
    state.speed = RUN_SPEED_BASE;
    state.targetSpeed = RUN_SPEED_BASE;
    state.groundOffset = 0;
    state.bgOffset = 0;
    state.frame = 0;
    state.obstacles = [];
    state.spawnIndex = 0;
    state.locationName = "Луга";
    state.locationNotify = "";
    state.notifyTimer = 0;
    scheduleObstacle();
    dino.y = GROUND_Y - PLAYER_H;
    dino.vy = 0;
    dino.onGround = true;
    dino.ducking = false;
    dino.legFrame = 0;
    state.newRecord = false;
    state.showShop = false;
    state.lastCoinScore = 0;
  }

  function scheduleObstacle() {
    const gap =
      OBSTACLE_MIN_GAP +
      Math.random() * (OBSTACLE_MAX_GAP - OBSTACLE_MIN_GAP);
    state.nextObstacleIn = Math.floor(gap / Math.max(state.speed, 3));
  }

  function dinoHitbox() {
    const h = dino.ducking && dino.onGround ? PLAYER_DUCK_H : PLAYER_H;
    const y = dino.ducking && dino.onGround ? GROUND_Y - h : dino.y;
    return { x: dino.x + 8, y: y + 4, w: dino.w - 16, h: h - 8 };
  }

  function dinoOverlapsPit() {
    const left = dino.x + 14;
    const right = dino.x + dino.w - 14;
    for (const o of state.obstacles) {
      if (o.type !== "pit") continue;
      if (right > o.x + 8 && left < o.x + o.w - 8) return true;
    }
    return false;
  }

  function pitAtScreenX(sx) {
    for (const o of state.obstacles) {
      if (o.type !== "pit") continue;
      if (sx >= o.x && sx < o.x + o.w) return o;
    }
    return null;
  }

  function jump() {
    if (!state.playing || state.gameOver || !assetsReady) return;
    if (dino.onGround && !dino.ducking && !dinoOverlapsPit()) {
      dino.vy = JUMP_VELOCITY;
      dino.onGround = false;
    }
  }

  function getCurrentLocation() {
    const score = Math.floor(state.score / 6);
    let loc = LOCATIONS[0];
    for (const l of LOCATIONS) {
      if (score >= l.minScore) loc = l;
    }
    return loc;
  }

  function getActiveCharColor() {
    const skin = SKINS.find(s => s.id === selectedSkin) || SKINS[0];
    return skin.cc;
  }

  function spawnCactus() {
    const useBush = Math.random() < 0.35;
    state.obstacles.push({
      x: W + 24,
      y: GROUND_Y - (useBush ? 44 : 52),
      w: useBush ? 40 : 44,
      h: useBush ? 44 : 52,
      type: "cactus",
      variant: useBush ? "bush" : "cactus",
    });
  }

  function spawnBat() {
    const low = Math.random() < 0.5;
    state.obstacles.push({
      x: W + 24,
      y: low ? GROUND_Y - 90 : GROUND_Y - 150,
      w: 48,
      h: 48,
      type: "bat",
      wingFrame: 0,
      low,
    });
  }

  function spawnPit() {
    const w = PIT_MIN_W + Math.random() * (PIT_MAX_W - PIT_MIN_W);
    state.obstacles.push({
      x: W + 16,
      y: GROUND_Y,
      w: Math.floor(w),
      h: H - GROUND_Y,
      type: "pit",
    });
  }

  function hasObstacleNearSpawn() {
    for (const o of state.obstacles) {
      if (o.type !== "cactus" && o.type !== "pit") continue;
      if (o.x > W - 300) return true;
    }
    return false;
  }

  function spawnNextObstacle() {
    let kind = SPAWN_TYPES[state.spawnIndex % SPAWN_TYPES.length];
    state.spawnIndex++;
    if (kind === "bat" && hasObstacleNearSpawn()) {
      kind = SPAWN_TYPES[state.spawnIndex % SPAWN_TYPES.length];
      state.spawnIndex++;
    }
    if (kind === "cactus") spawnCactus();
    else if (kind === "bat") spawnBat();
    else spawnPit();
    scheduleObstacle();
  }

  function playSound(name) {
    const audio = sounds[name];
    if (!audio) return;
    const clone = audio.cloneNode();
    clone.volume = 0.4;
    clone.play().catch(() => {});
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function gameOver() {
    state.gameOver = true;
    state.playing = false;
    const displayed = Math.floor(state.score / 6);
    if (displayed > best) {
      best = displayed;
      state.newRecord = true;
      localStorage.setItem("dino-best", String(best));
      playSound("coin");
      updateSidebar();
    } else {
      playSound("hurt");
    }
  }

  function update() {
    if (!state.playing || state.gameOver || !assetsReady) return;

    state.frame++;
    const disp = Math.floor(state.score / 6);
    const curLoc = getCurrentLocation();
    const locIdx = LOCATIONS.indexOf(curLoc);
    const locPct = LOCATIONS.length > 1 ? locIdx / (LOCATIONS.length - 1) : 0;
    const fixedSpeed = RUN_SPEED_BASE + locPct * (RUN_SPEED_MAX - RUN_SPEED_BASE);
    state.targetSpeed = fixedSpeed;
    if (state.speed < state.targetSpeed) {
      state.speed = Math.min(state.targetSpeed, state.speed + SPEED_RAMP);
    }
    state.groundOffset = (state.groundOffset + state.speed) % TILE;
    state.bgOffset += state.speed * 0.25;

    if (state.frame % 7 === 0) dino.legFrame = 1 - dino.legFrame;

    const overPit = dinoOverlapsPit();

    dino.vy += GRAVITY;
    dino.y += dino.vy;

    if (dino.vy >= 0 && dino.y + PLAYER_H >= GROUND_Y && !overPit) {
      dino.y = GROUND_Y - (dino.ducking && dino.onGround ? PLAYER_DUCK_H : PLAYER_H);
      dino.vy = 0;
      dino.onGround = true;
    } else if (overPit || dino.y + PLAYER_H > GROUND_Y) {
      dino.onGround = false;
    }

    if (dino.y > H + 30) gameOver();

    state.nextObstacleIn--;
    if (state.nextObstacleIn <= 0) spawnNextObstacle();

    const hitbox = dinoHitbox();

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
      const o = state.obstacles[i];
      o.x -= state.speed;
      if (o.type === "bat" && state.frame % 8 === 0) {
        o.wingFrame = 1 - (o.wingFrame || 0);
      }
      if (o.x + (o.w || 0) < -80) {
        state.obstacles.splice(i, 1);
        continue;
      }
      if (o.type === "pit") continue;
      if (rectsOverlap(hitbox, o)) gameOver();
    }

    state.score += 1;
    if (state.frame % 6 === 0) {
      const displayed = Math.floor(state.score / 6);
      const loc = getCurrentLocation();
      if (loc.name !== state.locationName) {
        state.locationName = loc.name;
        state.locationNotify = "~ " + loc.name + " ~";
        state.notifyTimer = 120;
        state.speed = RUN_SPEED_BASE;
      }
      if (displayed > best) {
        best = displayed;
        localStorage.setItem("dino-best", String(best));
      }
      if (displayed > state.lastCoinScore) {
        const diff = displayed - state.lastCoinScore;
        const loc = getCurrentLocation();
        const locIdx = LOCATIONS.indexOf(loc);
        const mult = Math.pow(1.1, locIdx);
        totalCoins += Math.round(diff * mult);
        state.lastCoinScore = displayed;
        localStorage.setItem("dino-coins", String(totalCoins));
      }
    }
    if (state.notifyTimer > 0) state.notifyTimer--;
  }

  function mod(a, m) { return ((a % m) + m) % m; }

  function drawTiledLayer(srcY, srcH, speed, dstY, dstH) {
    const bw = bgLayerImg.naturalWidth;
    const scroll = mod(state.bgOffset * speed, bw);
    for (let x = -bw; x < W + bw; x += bw) {
      ctx.drawImage(bgLayerImg, 0, srcY, bw, srcH, x - scroll, dstY, bw, dstH);
    }
  }

  function drawBackground() {
    if (!bgLayerImg) return;
    const bh = bgLayerImg.naturalHeight;
    const stripH = bh / 3;

    ctx.save();
    ctx.globalAlpha = 0.9;
    drawTiledLayer(0, stripH, 0.04, 0, stripH * 3.8);
    ctx.globalAlpha = 0.85;
    drawTiledLayer(stripH, stripH, 0.1, stripH * 2.2, stripH * 2.2);
    ctx.globalAlpha = 0.75;
    drawTiledLayer(stripH * 2, stripH, 0.2, stripH * 3.4, stripH * 1.6);
    ctx.restore();
  }

  function drawGroundTile(sx, suffix) {
    const loc = getCurrentLocation();
    const key = "terrain_" + loc.terrain + "_horizontal_" + suffix;
    window.drawKenneyFrame(ctx, "tiles", key, sx, GROUND_Y, TILE, TILE);
  }

  function drawGround() {
    const loc = getCurrentLocation();
    ctx.fillStyle = loc.ground;
    ctx.fillRect(0, GROUND_Y + TILE, W, H - GROUND_Y - TILE);
    const t = loc.terrain;

    for (let sx = -state.groundOffset; sx < W + TILE; sx += TILE) {
      const cx = sx + TILE * 0.5;
      const pit = pitAtScreenX(cx);
      if (!pit) {
        drawGroundTile(sx, "middle");
        continue;
      }

      const pl = pit.x;
      const pr = pit.x + pit.w;

      if (sx + TILE <= pl || sx >= pr) {
        drawGroundTile(sx, "middle");
      } else if (sx < pl && sx + TILE > pl) {
        drawGroundTile(sx, "overhang_left");
      } else if (sx < pr && sx + TILE > pr) {
        drawGroundTile(sx, "overhang_right");
      } else {
        window.drawKenneyFrame(ctx, "tiles", "water_top", sx, GROUND_Y, TILE, TILE);
        window.drawKenneyFrame(ctx, "tiles", "water", sx, GROUND_Y + 10, TILE, TILE);
      }
    }

    for (const o of state.obstacles) {
      if (o.type !== "pit") continue;
      window.drawKenneyFrame(ctx, "tiles", "terrain_" + t + "_block_top", o.x - TILE + 4, GROUND_Y - 6, TILE, TILE);
      window.drawKenneyFrame(ctx, "tiles", "terrain_" + t + "_block_top", o.x + o.w - 4, GROUND_Y - 6, TILE, TILE);
    }

    if (t !== "grass") {
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = loc.ground;
      ctx.fillRect(0, GROUND_Y, W, TILE);
      ctx.restore();
    }
  }



  function drawPlayer() {
    const duck = dino.ducking && dino.onGround;
    const h = duck ? PLAYER_DUCK_H : PLAYER_H;
    const y = duck ? GROUND_Y - h : dino.y;
    const cc = getActiveCharColor();
    const act = state.gameOver ? "hit" : (!dino.onGround ? "jump" : (duck ? "duck" : (dino.legFrame === 0 ? "walk_a" : "walk_b")));
    const frame = "character_" + cc + "_" + act;

    window.drawKenneyFrame(ctx, "characters", frame, dino.x, y, dino.w, h);
  }

  function drawObstacle(o) {
    if (o.type === "pit") return;

    if (o.type === "bat") {
      window.drawKenneyFrame(ctx, "enemies", o.wingFrame === 0 ? "fly_a" : "fly_b", o.x, o.y, o.w, o.h);
      return;
    }

    window.drawKenneyFrame(ctx, "tiles", o.variant === "bush" ? "bush" : "cactus", o.x, o.y, o.w, o.h);
  }

  function drawCoinIcon(cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd700";
    ctx.fill();
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#b8860b";
    ctx.font = "bold " + Math.round(r * 1.1) + "px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", cx, cy + 1);
    ctx.restore();
  }

  function drawSliceH(keyL, keyM, keyR, dx, dy, dw, dh) {
    const L = ui[keyL], M = ui[keyM], R = ui[keyR];
    if (!L || !M || !R) return;
    const lw = L.naturalWidth, rw = R.naturalWidth;
    ctx.drawImage(L, dx, dy, lw, dh);
    if (dw - lw - rw > 0) {
      ctx.drawImage(M, dx + lw, dy, dw - lw - rw, dh);
    }
    ctx.drawImage(R, dx + dw - rw, dy, rw, dh);
  }

  function loadUIImages() {
    const files = [
      ["bar_l_l","Blue/Default/bar_square_large_l.png"],
      ["bar_l_m","Blue/Default/bar_square_large_m.png"],
      ["bar_l_r","Blue/Default/bar_square_large_r.png"],
      ["bar_s_l","Blue/Default/bar_square_small_l.png"],
      ["bar_s_m","Blue/Default/bar_square_small_m.png"],
      ["bar_s_r","Blue/Default/bar_square_small_r.png"],
      ["panel","Extra/Default/panel_rectangle_screws.png"],
      ["crosshair","Blue/Default/crosshair_color_a.png"],
    ];
    return Promise.all(files.map(([key, path]) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => { ui[key] = img; resolve(); };
        img.onerror = () => resolve();
        img.src = UI_PATH + path;
      });
    }));
  }

  function drawGameHUD() {
    const displayed = Math.floor(state.score / 6);
    ctx.save();
    ctx.textAlign = "left";

    const barH = 22, barY = 6, pad = 8, gap = 6;

    // Score panel
    const scW = 100;
    drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", pad, barY, scW, barH);
    ctx.fillStyle = "#c8e6ff";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(displayed), pad + scW / 2, barY + 16);

    // Best panel
    const bsW = 100;
    const bsX = pad + scW + gap;
    drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", bsX, barY, bsW, barH);
    ctx.fillStyle = "#ffd700";
    ctx.fillText("Рекорд: " + String(best), bsX + bsW / 2, barY + 16);

    // Coin panel
    const coinW = 120;
    const coinX = bsX + bsW + gap;
    drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", coinX, barY, coinW, barH);
    ctx.fillStyle = "#ffd700";
    ctx.fillText("$ " + String(totalCoins), coinX + coinW / 2, barY + 16);

    // Location badge
    const loc = getCurrentLocation();
    const locW = 90;
    const locX = W - pad - locW;
    drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", locX, barY, locW, barH);
    ctx.fillStyle = "#7fc8ff";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.fillText(loc.name, locX + locW / 2, barY + 16);

    ctx.restore();
  }

  function drawOverlay() {
    if (!assetsReady) return;

    if (state.showShop) {
      drawShop();
      return;
    }

    if (state.gameOver) {
      const finalScore = Math.floor(state.score / 6);
      const sx = W / 2 - 170, sy = H / 2 - 64, sw = 340, sh = 168;
      ctx.fillStyle = "rgba(8, 16, 28, 0.93)";
      roundRect(sx, sy, sw, sh, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 140, 220, 0.2)";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (ui.panel) {
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.drawImage(ui.panel, sx + 4, sy + 4, sw - 8, sh - 8);
        ctx.restore();
      }
      drawSliceH("bar_l_l", "bar_l_m", "bar_l_r", sx + 8, sy + 6, sw - 16, 26);
      ctx.fillStyle = "#7fc8ff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      if (state.newRecord) {
        ctx.fillStyle = "#ffd700";
        ctx.fillText("НОВЫЙ РЕКОРД!", W / 2, sy + 24);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 22px Segoe UI, sans-serif";
        ctx.fillText(String(finalScore), W / 2, sy + 58);
      } else {
        ctx.fillText("ИГРА ОКОНЧЕНА", W / 2, sy + 24);
        ctx.font = "18px Segoe UI, sans-serif";
        ctx.fillText("Счёт: " + finalScore, W / 2, sy + 58);
      }
      ctx.font = "12px Segoe UI, sans-serif";
      ctx.fillStyle = "#7fc8ff";
      ctx.fillText("Пробел/R — заново", W / 2, sy + 88);
      if (state.newRecord) {
        ctx.fillStyle = "#ffd700";
      }
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("Монет: " + totalCoins, W / 2, sy + 110);
      drawCoinIcon(W / 2 - 35, sy + 104, 7);

      // Reset button
      const rbx = sx + 8, rby = sy + sh - 24, rbw = sw - 16, rbh = 18;
      state.resetBtn = { x: rbx, y: rby, w: rbw, h: rbh };
      ctx.save();
      ctx.globalAlpha = 0.5;
      drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", rbx, rby, rbw, rbh);
      ctx.restore();
      ctx.fillStyle = "#ff6b6b";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("СБРОСИТЬ РЕКОРД", rbx + rbw / 2, rby + 14);

      return;
    }

    if (!state.playing) {
      const sx = W / 2 - 220, sy = H / 2 - 56, sw = 440, sh = 126;
      ctx.fillStyle = "rgba(8, 16, 28, 0.93)";
      roundRect(sx, sy, sw, sh, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 140, 220, 0.2)";
      ctx.lineWidth = 2;
      ctx.stroke();
      if (ui.panel) {
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.drawImage(ui.panel, sx + 4, sy + 4, sw - 8, sh - 8);
        ctx.restore();
      }
      drawSliceH("bar_l_l", "bar_l_m", "bar_l_r", sx + 8, sy + 6, sw - 16, 26);
      ctx.fillStyle = "#7fc8ff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ДИНОЗАВРИК", W / 2, sy + 24);
      ctx.fillStyle = "#c8e6ff";
      ctx.font = "bold 18px Segoe UI, sans-serif";
      ctx.fillText("Пробел или клик — начать", W / 2, sy + 62);
      ctx.font = "13px Segoe UI, sans-serif";
      ctx.fillText("Прыжок: ↑/Space  •  Пригнуться: ↓", W / 2, sy + 86);
      ctx.fillStyle = "#5a7a8a";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("Монет: " + totalCoins, W / 2, sy + 110);
      drawCoinIcon(W / 2 - 35, sy + 104, 7);
      return;
    }

    drawGameHUD();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawShop() {
    const COL = 180;
    const rows = SKINS.length;
    const rowH = 42;
    const titleH = 32;
    const gap = 4;
    const totalH = titleH + 32 + rows * (rowH + gap) + 10;
    const panelW = COL * 2 + 80;
    const startX = (W - panelW) / 2;
    const startY = (H - totalH) / 2;

    ctx.fillStyle = "rgba(8, 16, 28, 0.93)";
    roundRect(startX, startY, panelW, totalH, 8);
    ctx.fill();
    ctx.strokeStyle = "rgba(60, 140, 220, 0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (ui.panel) {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.drawImage(ui.panel, startX + 6, startY + 6, panelW - 12, totalH - 12);
      ctx.restore();
    }

    drawSliceH("bar_l_l", "bar_l_m", "bar_l_r", startX + 8, startY + 6, panelW - 16, titleH);

    if (ui.crosshair) {
      ctx.drawImage(ui.crosshair, startX + 18, startY + 11, 14, 14);
    }
    ctx.fillStyle = "#7fc8ff";
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("МАГАЗИН СКИНОВ", W / 2, startY + titleH - 10);

    ctx.textAlign = "left";
    ctx.font = "12px Segoe UI, sans-serif";
    ctx.fillStyle = "#7fc8ff";
    ctx.fillText("Монет: " + totalCoins + "  |  Esc — закрыть", startX + 20, startY + titleH + 26);
    drawCoinIcon(startX + 11, startY + titleH + 20, 7);

    for (let i = 0; i < rows; i++) {
      const skin = SKINS[i];
      const ry = startY + titleH + 34 + i * (rowH + gap);
      const owned = ownedSkins.includes(skin.id);
      const active = selectedSkin === skin.id;

      drawSliceH("bar_s_l", "bar_s_m", "bar_s_r", startX + 8, ry, panelW - 16, rowH);

      if (active) {
        ctx.fillStyle = "rgba(60, 140, 220, 0.12)";
        roundRect(startX + 10, ry + 2, panelW - 20, rowH - 4, 4);
        ctx.fill();
        ctx.strokeStyle = "rgba(60, 140, 220, 0.4)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.textAlign = "left";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.fillStyle = active ? "#7fc8ff" : (owned ? "#c8e6ff" : "#5a7a8a");
      ctx.fillText(skin.name, startX + 22, ry + rowH / 2 + 5);

      const previewFrame = "hud_player_" + skin.cc;
      window.drawKenneyFrame(ctx, "tiles", previewFrame, startX + panelW - 46, ry + 8, 24, 24);

      ctx.textAlign = "right";
      ctx.font = "11px Segoe UI, sans-serif";
      const ax = startX + panelW - 52;
      if (active) {
        ctx.fillStyle = "#7fc8ff";
        ctx.fillText("ВЫБРАН", ax, ry + rowH / 2 + 4);
      } else if (owned) {
        ctx.fillStyle = "#8f8";
        ctx.fillText("ВЫБРАТЬ", ax, ry + rowH / 2 + 4);
      } else if (totalCoins >= skin.cost) {
        ctx.fillStyle = "#adf";
        ctx.fillText("КУПИТЬ", ax, ry + rowH / 2 + 4);
      } else {
        ctx.fillStyle = "#5a7a8a";
        ctx.fillText(skin.cost + "m", ax, ry + rowH / 2 + 4);
      }
    }
  }

  function shopBuyOrSelect(skinId) {
    const skin = SKINS.find(s => s.id === skinId);
    if (!skin) return;
    if (ownedSkins.includes(skinId)) {
      selectedSkin = skinId;
      localStorage.setItem("dino-selected-skin", skinId);
      updateSidebar();
      return;
    }
    if (totalCoins >= skin.cost) {
      if (!confirm("Купить скин «" + skin.name + "» за " + skin.cost + " монет?")) return;
      totalCoins -= skin.cost;
      ownedSkins.push(skinId);
      selectedSkin = skinId;
      localStorage.setItem("dino-coins", String(totalCoins));
      localStorage.setItem("dino-skins", JSON.stringify(ownedSkins));
      localStorage.setItem("dino-selected-skin", skinId);
      updateSidebar();
    }
  }

  function draw() {
    const loc = getCurrentLocation();
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, loc.sky[0]);
    skyGrad.addColorStop(0.55, loc.sky[1]);
    skyGrad.addColorStop(1, loc.sky[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    if (assetsReady) {
      drawBackground();
      drawGround();
      state.obstacles.forEach(drawObstacle);
      drawPlayer();
    }
    if (state.notifyTimer > 0) {
      const alpha = Math.min(1, state.notifyTimer / 30);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffd700";
      ctx.font = "bold 24px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 8;
      ctx.fillText(state.locationNotify, W / 2, 80);
      ctx.restore();
    }
    drawOverlay();
    if (state.frame % 6 === 0 || state.frame === 0) updateSidebar();
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  function startOrRestart() {
    if (!assetsReady || state.showShop) return;
    if (state.gameOver || !state.playing) reset();
  }

  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      if (!state.playing || state.gameOver) startOrRestart();
      else jump();
    }
    if (e.code === "ArrowDown" && state.playing && !state.gameOver) {
      e.preventDefault();
      if (dino.onGround && !dinoOverlapsPit()) dino.ducking = true;
    }
    if (e.code === "KeyR" && state.gameOver) startOrRestart();
    if (e.code === "Escape") state.showShop = false;
  });

  document.addEventListener("keyup", (e) => {
    if (e.code === "ArrowDown") dino.ducking = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (state.showShop) {
      const rect = canvas.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width);
      const my = (e.clientY - rect.top) * (H / rect.height);
      const COL = 180;
      const rows = SKINS.length;
      const rowH = 42;
      const titleH = 32;
      const gap = 4;
      const panelW = COL * 2 + 80;
      const startX = (W - panelW) / 2;
      const totalH2 = titleH + 32 + rows * (rowH + gap) + 10;
      const startY = (H - totalH2) / 2;
      if (mx >= startX + 8 && mx <= startX + panelW - 16) {
        for (let i = 0; i < rows; i++) {
          const ry = startY + titleH + 34 + i * (rowH + gap);
          if (my >= ry && my < ry + rowH) {
            shopBuyOrSelect(SKINS[i].id);
            break;
          }
        }
      }
      return;
    }
    if (!state.playing || state.gameOver) {
      if (state.gameOver && state.resetBtn) {
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (W / rect.width);
        const my = (e.clientY - rect.top) * (H / rect.height);
        const b = state.resetBtn;
        if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
          if (confirm("Сбросить рекорд?")) {
            best = 0;
            localStorage.setItem("dino-best", "0");
          }
          return;
        }
      }
      startOrRestart();
    } else jump();
  });

  function loadSounds() {
    const files = {
      hurt: "assets/kenney/Sounds/sfx_hurt.ogg",
      coin: "assets/kenney/Sounds/sfx_coin.ogg",
    };
    return Promise.all(
      Object.entries(files).map(([key, url]) => {
        return new Promise((resolve) => {
          const audio = new Audio(url);
          audio.preload = "auto";
          audio.oncanplaythrough = () => { sounds[key] = audio; resolve(); };
          audio.onerror = () => resolve();
        });
      })
    );
  }

  function loadBgImage() {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { bgLayerImg = img; resolve(); };
      img.onerror = () => resolve();
      img.src = PIXEL_BG;
    });
  }

  window.loadKenneyAtlases()
    .then(() => loadUIImages())
    .then(() => loadBgImage())
    .then(() => loadSounds())
    .then(() => {
      assetsReady = true;
      loadingEl.textContent = "";
      loadingEl.style.display = "none";
      updateSidebar();
      reset();
      state.playing = false;
      state.gameOver = false;
    })
    .catch((err) => {
      loadingEl.textContent =
        "Ошибка загрузки. Запусти через локальный сервер (Live Server) или обнови страницу.";
      console.error(err);
    });

  loop();
})();
