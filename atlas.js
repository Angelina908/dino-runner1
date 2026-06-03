window.KENNEY_ATLAS = {
  base: "assets/kenney/Spritesheets/",
  sheets: {
    characters: {
      src: "spritesheet-characters-default.png",
      frames: {
        character_beige_duck: { x: 258, y: 0, w: 128, h: 128 },
        character_beige_hit: { x: 516, y: 0, w: 128, h: 128 },
        character_beige_jump: { x: 774, y: 0, w: 128, h: 128 },
        character_beige_walk_a: { x: 0, y: 129, w: 128, h: 128 },
        character_beige_walk_b: { x: 129, y: 129, w: 128, h: 128 },
        character_green_duck: { x: 516, y: 129, w: 128, h: 128 },
        character_green_hit: { x: 774, y: 129, w: 128, h: 128 },
        character_green_jump: { x: 129, y: 258, w: 128, h: 128 },
        character_green_walk_a: { x: 258, y: 258, w: 128, h: 128 },
        character_green_walk_b: { x: 387, y: 258, w: 128, h: 128 },
        character_pink_duck: { x: 774, y: 258, w: 128, h: 128 },
        character_pink_hit: { x: 129, y: 387, w: 128, h: 128 },
        character_pink_jump: { x: 387, y: 387, w: 128, h: 128 },
        character_pink_walk_a: { x: 516, y: 387, w: 128, h: 128 },
        character_pink_walk_b: { x: 645, y: 387, w: 128, h: 128 },
        character_purple_duck: { x: 129, y: 516, w: 128, h: 128 },
        character_purple_hit: { x: 387, y: 516, w: 128, h: 128 },
        character_purple_jump: { x: 645, y: 516, w: 128, h: 128 },
        character_purple_walk_a: { x: 774, y: 516, w: 128, h: 128 },
        character_purple_walk_b: { x: 0, y: 645, w: 128, h: 128 },
        character_yellow_duck: { x: 387, y: 645, w: 128, h: 128 },
        character_yellow_hit: { x: 645, y: 645, w: 128, h: 128 },
        character_yellow_jump: { x: 0, y: 774, w: 128, h: 128 },
        character_yellow_walk_a: { x: 129, y: 774, w: 128, h: 128 },
        character_yellow_walk_b: { x: 258, y: 774, w: 128, h: 128 },
      },
    },
    enemies: {
      src: "spritesheet-enemies-default.png",
      frames: {
        fly_a: { x: 130, y: 130, w: 64, h: 64 },
        fly_b: { x: 195, y: 130, w: 64, h: 64 },
        bee_a: { x: 195, y: 0, w: 64, h: 64 },
        bee_b: { x: 260, y: 0, w: 64, h: 64 },
      },
    },
    tiles: {
      src: "spritesheet-tiles-default.png",
      frames: {
        bush: { x: 845, y: 65, w: 64, h: 64 },
        cactus: { x: 910, y: 65, w: 64, h: 64 },
        water: { x: 195, y: 1105, w: 64, h: 64 },
        water_top: { x: 260, y: 1105, w: 64, h: 64 },
        terrain_grass_horizontal_middle: { x: 130, y: 650, w: 64, h: 64 },
        terrain_grass_horizontal_overhang_left: { x: 195, y: 650, w: 64, h: 64 },
        terrain_grass_horizontal_overhang_right: { x: 260, y: 650, w: 64, h: 64 },
        terrain_grass_block_top: { x: 715, y: 585, w: 64, h: 64 },
        terrain_sand_horizontal_middle: { x: 260, y: 845, w: 64, h: 64 },
        terrain_sand_horizontal_overhang_left: { x: 325, y: 845, w: 64, h: 64 },
        terrain_sand_horizontal_overhang_right: { x: 390, y: 845, w: 64, h: 64 },
        terrain_sand_block_top: { x: 845, y: 780, w: 64, h: 64 },
        terrain_snow_horizontal_middle: { x: 910, y: 910, w: 64, h: 64 },
        terrain_snow_horizontal_overhang_left: { x: 975, y: 910, w: 64, h: 64 },
        terrain_snow_horizontal_overhang_right: { x: 1040, y: 910, w: 64, h: 64 },
        terrain_snow_block_top: { x: 325, y: 910, w: 64, h: 64 },
        terrain_stone_horizontal_middle: { x: 390, y: 1040, w: 64, h: 64 },
        terrain_stone_horizontal_overhang_left: { x: 455, y: 1040, w: 64, h: 64 },
        terrain_stone_horizontal_overhang_right: { x: 520, y: 1040, w: 64, h: 64 },
        terrain_stone_block_top: { x: 975, y: 975, w: 64, h: 64 },
        terrain_purple_horizontal_middle: { x: 780, y: 715, w: 64, h: 64 },
        terrain_purple_horizontal_overhang_left: { x: 845, y: 715, w: 64, h: 64 },
        terrain_purple_horizontal_overhang_right: { x: 910, y: 715, w: 64, h: 64 },
        terrain_purple_block_top: { x: 195, y: 715, w: 64, h: 64 },
        hud_player_beige: { x: 975, y: 260, w: 64, h: 64 },
        hud_player_green: { x: 1040, y: 260, w: 64, h: 64 },
        hud_player_pink: { x: 260, y: 325, w: 64, h: 64 },
        hud_player_purple: { x: 325, y: 325, w: 64, h: 64 },
        hud_player_yellow: { x: 390, y: 325, w: 64, h: 64 },
      },
    },
    backgrounds: {
      src: "spritesheet-backgrounds-default.png",
      frames: {
        background_clouds: { x: 0, y: 0, w: 256, h: 256 },
        background_color_desert: { x: 257, y: 0, w: 256, h: 256 },
        background_color_hills: { x: 514, y: 0, w: 256, h: 256 },
        background_color_mushrooms: { x: 771, y: 0, w: 256, h: 256 },
        background_color_trees: { x: 0, y: 257, w: 256, h: 256 },
      },
    },
  },
};

window.loadKenneyAtlases = function loadKenneyAtlases() {
  const atlas = window.KENNEY_ATLAS;
  const loads = Object.entries(atlas.sheets).map(([key, sheet]) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        sheet.image = img;
        resolve();
      };
      img.onerror = () =>
        reject(new Error("Failed to load: " + sheet.src));
      img.src = atlas.base + sheet.src;
    });
  });
  return Promise.all(loads);
};

window.drawKenneyFrame = function drawKenneyFrame(
  ctx,
  sheetKey,
  frameKey,
  dx,
  dy,
  dw,
  dh,
  flipX
) {
  const sheet = window.KENNEY_ATLAS.sheets[sheetKey];
  const frame = sheet.frames[frameKey];
  if (!sheet.image || !frame) return;
  ctx.save();
  if (flipX) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet.image, frame.x, frame.y, frame.w, frame.h, 0, 0, dw, dh);
  } else {
    ctx.drawImage(sheet.image, frame.x, frame.y, frame.w, frame.h, dx, dy, dw, dh);
  }
  ctx.restore();
};