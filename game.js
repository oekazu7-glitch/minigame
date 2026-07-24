const TILE = 44;
const COLS = 15;
const ROWS = 13;
const HUD_HEIGHT = 56;
const WIDTH = COLS * TILE;
const HEIGHT = ROWS * TILE + HUD_HEIGHT;

const OPENING_SLIDES = [
  { key: "op-01", file: "01.png" },
  { key: "op-02", file: "02.png" },
  { key: "op-03", file: "03.png" },
  { key: "op-04", file: "04.png" },
  { key: "op-05", file: "05.png" },
  { key: "op-06", file: "06.png" },
  { key: "op-07", file: "07.png" },
  { key: "op-08", file: "08.png" },
  { key: "op-09", file: "09.png" },
  { key: "op-10", file: "10.png" },
  { key: "op-11", file: "11.png" },
  { key: "op-12", file: "12.png" },
  { key: "op-13", file: "13.png" },
];
const OPENING_IMAGE_FOLDERS = ["OPimage", "Opimage", "opimage"];
const OPENING_BGM_SRC = "BGM/OP_BGM.mp3";
const OPENING_SLIDE_DURATION = 4800;
const OPENING_SLIDE_DURATIONS = [7000, 7000];
const OPENING_DESCEND_MOTION_DURATION = 7500;
const OPENING_DESCEND_HOLD_DURATION = 10000;
const OPENING_DESCEND_BLACKOUT_DURATION = 3000;
const OPENING_FADE_IN_DURATION = 1500;
const OPENING_SKIP_HOLD_DURATION = 900;
const TITLE_BGM_SRC = "BGM/Title BGM.mp3";
const STAGE_START_BGM_SRC = "BGM/Stage Start.mp3";
const AREA_BGM_SRCS = [
  "BGM/Area BGM/Area01.mp3",
  "BGM/Area BGM/Area02.mp3",
  "BGM/Area BGM/Area03.mp3",
  "BGM/Area BGM/Area04.mp3",
  "BGM/Area BGM/Area05.mp3",
];
const EXPLOSION_SOUND_SRC = "BGM/効果音/Explosion.mp3";
const BOMB_FUSE_DURATION = 3000;
const ENEMY_BOMB_FUSE_DURATION = 1500;
const JKTANK_FIRE_DELAY = 500;
const JKTANK_FIRE_COOLDOWN = 2200;
const JKTANK_SHELL_SPEED = 210;
const JKTANK_TURN_WAIT = 200;
const JK_SOLDIER_FIRE_DELAY = 100;
const JK_SOLDIER_FIRE_RECOVER = 500;
const JK_SOLDIER_FIRE_COOLDOWN = 1500;
const JK_SOLDIER_BULLET_SPEED = 260;
const JK_FIRE_BREATH_COOLDOWN = 5000;
const JK_FIRE_BREATH_DURATION = 3000;
const JK_FIRE_BREATH_INTERVAL = 120;
const JK_FIRE_BREATH_RANGE = 3;
const WATCHTOWER_ALERT_RADIUS = TILE * 5;
const CASTLE_SUMMON_INTERVAL = 3000;
const CASTLE_MAX_KARAMBITS = 6;
const TEUTONIC_BREAK_WAIT = 200;
const PIKACHU_SPARK_WINDUP = 360;
const PIKACHU_SPARK_DURATION = 2000;
const PIKACHU_SPARK_COOLDOWN = 4700;
const SHELL_WAKE_DURATION = 1000;
const DRONE_AIR_DURATION = 5200;
const DRONE_LANDED_DURATION = 13000;
const DRONE_FIRE_COOLDOWN = 1500;
const DRONE_BULLET_SPEED = 260;
const GUARD_BOT_FIRE_DELAY = 250;
const GUARD_BOT_FIRE_COOLDOWN = 1800;
const GUARD_BOT_BULLET_SPEED = 240;
const CHANGE_BOT_SIGHT_RANGE = 6;
const CHANGE_BOT_TRANSFORM_DELAY = 450;
const ESCAPE_BOT_CHILD_COOLDOWN = 700;
const ESCAPE_SHOOTER_FIRE_COOLDOWN = 1600;
const ESCAPE_SHOOTER_BULLET_SPEED = 230;
const HQ_SUMMON_INTERVAL = 5000;
const HQ_MAX_JK_SOLDIERS = 4;
const ENEMY_HIT_COOLDOWN = 900;
const BUBBLE_SPLIT_SPAWN_COOLDOWN = 700;

const touchState = {
  up: false,
  down: false,
  left: false,
  right: false,
  bombQueued: false,
};

const audioState = {
  context: null,
  musicGain: null,
  stageAudio: null,
  stageAudioSrc: null,
  stageStartAudio: null,
  explosionAudio: null,
  stageIndex: 0,
  stageMusicToken: 0,
  active: false,
};

function audioContext() {
  if (audioState.context) return audioState.context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  const context = new AudioContext();
  const musicGain = context.createGain();
  musicGain.gain.value = 0.055;
  musicGain.connect(context.destination);
  audioState.context = context;
  audioState.musicGain = musicGain;
  return context;
}

function playTone(context, destination, frequency, duration, volume, type = "square", slideTo = null) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function startStageMusic(stageIndex) {
  audioState.stageIndex = stageIndex;
  audioState.active = true;
  audioState.stageMusicToken += 1;
  const token = audioState.stageMusicToken;
  const startAudio = stageStartAudio();
  const bgmAudio = stageBgmAudio(stageIndex);
  startAudio.pause();
  bgmAudio.pause();
  startAudio.currentTime = 0;
  bgmAudio.currentTime = 0;

  startAudio.onended = () => {
    if (!audioState.active || token !== audioState.stageMusicToken) return;
    bgmAudio.currentTime = 0;
    bgmAudio.play().catch(() => {});
  };
  startAudio.play().catch(() => {
    if (!audioState.active || token !== audioState.stageMusicToken) return;
    bgmAudio.play().catch(() => {});
  });
}

function resumeStageAreaMusic(stageIndex = audioState.stageIndex) {
  audioState.stageIndex = stageIndex;
  audioState.active = true;
  const startAudio = audioState.stageStartAudio;
  const bgmAudio = stageBgmAudio(stageIndex);
  if (startAudio && !startAudio.ended && startAudio.currentTime > 0) {
    startAudio.play().catch(() => {});
    return;
  }
  bgmAudio.play().catch(() => {});
}

function setStageMusicActive(active) {
  audioState.active = active;
  const stageStart = audioState.stageStartAudio;
  const stageAudio = audioState.stageAudio;
  if (active) {
    if (stageStart && !stageStart.ended && stageStart.currentTime > 0) {
      stageStart.play().catch(() => {});
    } else if (stageAudio) {
      stageAudio.play().catch(() => {});
    }
  } else {
    stageStart?.pause();
    stageAudio?.pause();
  }
}

function stageStartAudio() {
  if (audioState.stageStartAudio) return audioState.stageStartAudio;
  const audio = new Audio(STAGE_START_BGM_SRC);
  audio.loop = false;
  audio.volume = 0.7;
  audio.preload = "auto";
  audioState.stageStartAudio = audio;
  return audio;
}

function stageBgmAudio(stageIndex = audioState.stageIndex) {
  const src = AREA_BGM_SRCS[Math.min(AREA_BGM_SRCS.length - 1, Math.floor(stageIndex / 4))];
  if (audioState.stageAudio && audioState.stageAudioSrc === src) return audioState.stageAudio;
  audioState.stageAudio?.pause();
  const audio = new Audio(src);
  audio.loop = true;
  audio.volume = 0.5;
  audio.preload = "auto";
  audioState.stageAudio = audio;
  audioState.stageAudioSrc = src;
  return audio;
}

function playExplosionSound() {
  const audio = explosionSoundAudio().cloneNode();
  audio.volume = 0.78;
  audio.play().catch(() => {});
}

function explosionSoundAudio() {
  if (audioState.explosionAudio) return audioState.explosionAudio;
  const audio = new Audio(EXPLOSION_SOUND_SRC);
  audio.preload = "auto";
  audioState.explosionAudio = audio;
  return audio;
}

const ENEMY_TYPES = [
  "wander",
  "chaser",
  "ghost",
  "pakunman",
  "chevalier",
  "bakudaso",
  "kedama",
  "tepodon",
  "jksoldier",
  "jktank",
  "crab",
  "pikachu",
  "bubble",
  "shell",
  "drone",
  "jkfire",
  "karambit",
  "watchtower",
  "castle",
  "teutonic",
  "guardbot",
  "sparkrover",
  "changebot",
  "escapebot",
  "hq",
];

const JK_SOLDIER_DISPLAY = { width: 43, height: 58 };
const JK_SOLDIER_FIRE_DISPLAY = {
  front: { width: 43, height: 58 },
  back: { width: 43, height: 58 },
  side: { width: 87, height: 58 },
};
const JK_SOLDIER_BODY = { width: 18, height: 18, offsetX: 39, offsetY: 88 };
const JK_SOLDIER_FIRE_SIDE_BODY = { width: 18, height: 18, offsetX: 87, offsetY: 88 };
const JK_TANK_DISPLAY = {
  front: { width: 58, height: 68 },
  back: { width: 58, height: 65 },
  side: { width: 72, height: 72 },
};
const JK_TANK_BODY = { width: 12, height: 12 };
const JK_FIRE_DISPLAY = { width: 48, height: 64 };
const JK_FIRE_BODY = { width: 18, height: 18, offsetX: 39, offsetY: 104 };
const WATCHTOWER_BODY = { width: 28, height: 24 };
const CASTLE_BODY = { width: TILE * 3, height: TILE * 3 };

const AREAS = [
  { id: "standard", name: "STANDARD", floor: 0x15284b, floor2: 0x192f57, line: 0x24416d, solid: 0x3e5d8c, solid2: 0x5879a8, brick: 0xc16b3e, brickDark: 0x6c3428 },
  { id: "coast", name: "COAST", floor: 0x176b86, floor2: 0x1c8aa0, line: 0x7fe7ff, solid: 0xd7c38a, solid2: 0xffe3a1, brick: 0xd89b59, brickDark: 0x8b5b36 },
  { id: "steel", name: "STEEL CITY", floor: 0x303743, floor2: 0x424b58, line: 0x8791a1, solid: 0x68717e, solid2: 0xa5afbd, brick: 0x8f4a3d, brickDark: 0x462c28 },
  { id: "forest", name: "FOREST", floor: 0x21482f, floor2: 0x2f623c, line: 0x82d66f, solid: 0x6b6f57, solid2: 0xa4a17c, brick: 0x8a552b, brickDark: 0x4a2f1c },
  { id: "spaceship", name: "SPACESHIP", floor: 0x101626, floor2: 0x18233c, line: 0x35d9ff, solid: 0x24314f, solid2: 0x6ee7ff, brick: 0x4b7a54, brickDark: 0x173524 },
];

const STAGES = [
  { name: "FIRST SPARK", walls: 0.46, enemies: [3, 0, 0, 0, 0, 0, 0, 0], speed: 72, fuse: 1800 },
  { name: "CROSS FIRE", walls: 0.49, enemies: [2, 1, 0, 0, 0, 0, 0, 0], speed: 75, fuse: 1760 },
  { name: "RED PURSUIT", walls: 0.51, enemies: [0, 0, 0, 0, 0, 3, 0, 0], speed: 78, fuse: 1720 },
  { name: "STANDARD EXIT", walls: 0.53, enemies: [0, 2, 0, 2, 0, 0, 0, 0], speed: 81, fuse: 1680 },
  { name: "BEACH PATROL", walls: 0.54, enemies: [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 2], speed: 84, fuse: 1640 },
  { name: "TIDE HUNTER", walls: 0.55, enemies: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2], speed: 87, fuse: 1600 },
  { name: "ROCKET SHORE", walls: 0.56, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2], speed: 90, fuse: 1560 },
  { name: "COAST STORM", walls: 0.57, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 0], speed: 93, fuse: 1520 },
  { name: "HOUSE BLOCK", walls: 0.58, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 4, 0], speed: 96, fuse: 1480 },
  { name: "TOWER FUSE", walls: 0.59, enemies: [0, 0, 2, 0, 0, 0, 0, 0, 0, 3], speed: 99, fuse: 1440 },
  { name: "SKYLINE BLAST", walls: 0.60, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 2], speed: 102, fuse: 1400 },
  { name: "STEEL CORE", walls: 0.61, enemies: [0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1], speed: 105, fuse: 1360 },
  { name: "FOREST LINE", walls: 0.62, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1, 0, 1], speed: 108, fuse: 1320 },
  { name: "MOSS PRESS", walls: 0.63, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1, 0, 2], speed: 111, fuse: 1280 },
  { name: "FOREST ALARM", walls: 0.64, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1, 1], speed: 114, fuse: 1240 },
  { name: "ROOT HEART", walls: 0.65, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 1, 2], speed: 117, fuse: 1200 },
  { name: "HULL GATE", walls: 0.66, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 1, 1, 1], speed: 120, fuse: 1180 },
  { name: "AIRLOCK", walls: 0.67, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 2, 1], speed: 123, fuse: 1160 },
  { name: "SHIP REACTOR", walls: 0.68, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 2, 1, 1, 1], speed: 126, fuse: 1140 },
  { name: "FINAL BRIDGE", walls: 0.69, enemies: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 2, 1], speed: 130, fuse: 1120 },
];

const UPGRADE_RARITIES = {
  common: { label: "COMMON", color: 0x35d9ff },
  rare: { label: "RARE", color: 0xa879ff },
  epic: { label: "EPIC", color: 0xffb341 },
};

const SINGLE_UPGRADE_COST = {
  punch: 2200,
  glove: 2400,
  wallPass: 2600,
  pierceBomb: 2800,
  remoteBomb: 3000,
};

const POWER_MAX = {
  bombLimit: 8,
  blastRadius: 8,
  speedLevel: 8,
};

function mulberry32(seed) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cellKey(col, row) {
  return `${col},${row}`;
}

class BlastGame extends Phaser.Scene {
  constructor() {
    super("BlastGame");
    this.stageIndex = 0;
    this.lives = 3;
    this.score = 0;
  }

  init(data = {}) {
    this.stageIndex = data.stageIndex ?? 0;
    this.lives = data.lives ?? 3;
    this.score = data.score ?? 0;
    this.bombLevel = data.bombLevel ?? 0;
    this.fireLevel = data.fireLevel ?? 0;
    this.speedLevel = data.speedLevel ?? 0;
    this.bombLevel = Math.min(this.bombLevel, POWER_MAX.bombLimit - 1);
    this.fireLevel = Math.min(this.fireLevel, POWER_MAX.blastRadius - 2);
    this.speedLevel = Math.min(this.speedLevel, POWER_MAX.speedLevel);
    this.punch = data.punch ?? false;
    this.glove = data.glove ?? false;
    this.wallPass = data.wallPass ?? false;
    this.pierceBomb = data.pierceBomb ?? false;
    this.remoteBomb = data.remoteBomb ?? false;
    this.heartCharges = data.heartCharges ?? 0;
    this.bootShowIntro = data.showIntro ?? data.stageIndex === undefined;
    this.bootStartImmediately = data.startImmediately ?? false;
  }

  preload() {
    const jkSoldierSource =
      window.JK_SOLDIER_SPRITESHEET_SRC || "assets/jksolder/jksoldier-walk.png";
    this.load.spritesheet("enemy-jksoldier", jkSoldierSource, {
      frameWidth: 96,
      frameHeight: 128,
    });
    this.load.image(
      "enemy-jksoldier-fire-front",
      window.JK_SOLDIER_FIRE_FRONT_SRC || "assets/jksolder/fire-front-frame.png",
    );
    this.load.image(
      "enemy-jksoldier-fire-back",
      window.JK_SOLDIER_FIRE_BACK_SRC || "assets/jksolder/fire-back-frame.png",
    );
    this.load.image(
      "enemy-jksoldier-fire-side",
      window.JK_SOLDIER_FIRE_SIDE_SRC || "assets/jksolder/fire-side-frame.png",
    );
    this.load.image("enemy-jktank-front", window.JKTANK_FRONT_SRC || "assets/jktank/正面.png");
    this.load.image("enemy-jktank-back", window.JKTANK_BACK_SRC || "assets/jktank/後.png");
    this.load.image("enemy-jktank-side", window.JKTANK_SIDE_SRC || "assets/jktank/横.png");
    this.load.image("enemy-jkfire-front-1", window.JK_FIRE_FRONT_1_SRC || "assets/jkfire-normalized/front-1.png");
    this.load.image("enemy-jkfire-front-2", window.JK_FIRE_FRONT_2_SRC || "assets/jkfire-normalized/front-2.png");
    this.load.image("enemy-jkfire-back-1", window.JK_FIRE_BACK_1_SRC || "assets/jkfire-normalized/back-1.png");
    this.load.image("enemy-jkfire-back-2", window.JK_FIRE_BACK_2_SRC || "assets/jkfire-normalized/back-2.png");
    this.load.image("enemy-jkfire-side-1", window.JK_FIRE_SIDE_1_SRC || "assets/jkfire-normalized/side-1.png");
    this.load.image("enemy-jkfire-side-2", window.JK_FIRE_SIDE_2_SRC || "assets/jkfire-normalized/side-2.png");
  }

  create() {
    window.__superKomatsuScene = this;
    document.querySelector("#loading-message")?.remove();
    this.createTextures();
    this.createSpriteAnimations();
    this.createInput();
    this.createHud();
    this.startStage(this.stageIndex, this.bootShowIntro, this.bootStartImmediately);
    this.createJkSoldierAnimationPreview();
  }

  createTextures() {
    const make = (key, draw) => {
      if (this.textures.exists(key)) return;
      const graphics = this.make.graphics({ x: 0, y: 0, add: false });
      draw(graphics);
      graphics.generateTexture(key, TILE, TILE);
      graphics.destroy();
    };
    const makeSized = (key, width, height, draw) => {
      if (this.textures.exists(key)) return;
      const graphics = this.make.graphics({ x: 0, y: 0, add: false });
      draw(graphics);
      graphics.generateTexture(key, width, height);
      graphics.destroy();
    };

    make("floor", (g) => {
      g.fillStyle(0x15284b).fillRect(0, 0, TILE, TILE);
      g.fillStyle(0x192f57).fillRect(2, 2, TILE - 4, TILE - 4);
      g.lineStyle(1, 0x24416d, 0.55).strokeRect(4, 4, TILE - 8, TILE - 8);
      g.fillStyle(0x2e5384, 0.35).fillCircle(8, 8, 2);
      g.fillCircle(36, 34, 2);
    });

    make("solid", (g) => {
      g.fillStyle(0x26395f).fillRoundedRect(1, 1, 42, 42, 5);
      g.fillStyle(0x3e5d8c).fillRoundedRect(4, 4, 36, 33, 4);
      g.fillStyle(0x5879a8).fillRect(7, 7, 30, 5);
      g.fillStyle(0x1a2948).fillRect(5, 35, 34, 5);
      g.lineStyle(2, 0x17233d).strokeRoundedRect(2, 2, 40, 40, 5);
    });

    make("breakable", (g) => {
      g.fillStyle(0x7b3f2b).fillRect(1, 1, 42, 42);
      g.fillStyle(0xc16b3e).fillRect(3, 3, 38, 36);
      g.lineStyle(3, 0x6c3428);
      g.strokeLineShape(new Phaser.Geom.Line(3, 14, 41, 14));
      g.strokeLineShape(new Phaser.Geom.Line(3, 28, 41, 28));
      g.strokeLineShape(new Phaser.Geom.Line(14, 3, 14, 14));
      g.strokeLineShape(new Phaser.Geom.Line(31, 14, 31, 28));
      g.strokeLineShape(new Phaser.Geom.Line(17, 28, 17, 41));
      g.fillStyle(0xe48b55, 0.7).fillRect(5, 5, 7, 4);
    });

    make("breakable-burning", (g) => {
      g.fillStyle(0x5e1720).fillRect(1, 1, 42, 42);
      g.fillStyle(0xd9402d).fillRect(3, 3, 38, 36);
      g.lineStyle(3, 0x6f1920);
      g.strokeLineShape(new Phaser.Geom.Line(3, 14, 41, 14));
      g.strokeLineShape(new Phaser.Geom.Line(3, 28, 41, 28));
      g.strokeLineShape(new Phaser.Geom.Line(14, 3, 14, 14));
      g.strokeLineShape(new Phaser.Geom.Line(31, 14, 31, 28));
      g.strokeLineShape(new Phaser.Geom.Line(17, 28, 17, 41));
      g.fillStyle(0xffd35a, 0.9).fillRect(5, 5, 7, 4).fillRect(24, 18, 8, 4);
    });

    AREAS.forEach((theme) => {
      make(`${theme.id}-floor`, (g) => {
        g.fillStyle(theme.floor).fillRect(0, 0, TILE, TILE);
        g.fillStyle(theme.floor2).fillRect(2, 2, TILE - 4, TILE - 4);
        g.lineStyle(1, theme.line, 0.5).strokeRect(4, 4, TILE - 8, TILE - 8);
        g.fillStyle(theme.line, 0.22).fillCircle(8, 8, 2).fillCircle(36, 34, 2);
        if (theme.id === "coast") g.fillStyle(0xffffff, 0.28).fillRect(6, 17, 32, 3);
        if (theme.id === "steel") g.fillStyle(0x10151d, 0.35).fillRect(8, 8, 28, 2).fillRect(8, 34, 28, 2);
        if (theme.id === "forest") g.fillStyle(0x17351f, 0.35).fillCircle(12, 13, 4).fillCircle(32, 28, 5);
        if (theme.id === "spaceship") g.fillStyle(0xffffff, 0.55).fillCircle(12, 13, 1).fillCircle(32, 27, 1);
      });

      make(`${theme.id}-solid`, (g) => {
        if (theme.id === "coast") {
          g.fillStyle(0xc99a55).fillRect(5, 13, 34, 26);
          g.fillStyle(0xf0cf82).fillRect(8, 10, 28, 27);
          g.fillStyle(0xf7e0a4).fillRect(10, 22, 24, 4);
          g.fillStyle(0x8b5b36).fillRect(18, 27, 8, 10);
          g.fillStyle(0xf0cf82).fillTriangle(8, 10, 14, 3, 20, 10);
          g.fillTriangle(24, 10, 30, 3, 36, 10);
          g.lineStyle(2, 0x8b5b36).strokeRect(8, 10, 28, 27);
          return;
        }
        if (theme.id === "steel") {
          g.fillStyle(0x1e2630).fillRect(6, 6, 32, 34);
          g.fillStyle(0x6f7d8f).fillRect(9, 3, 26, 37);
          g.fillStyle(0xb5c2d1).fillRect(13, 8, 5, 5).fillRect(25, 8, 5, 5);
          g.fillRect(13, 18, 5, 5).fillRect(25, 18, 5, 5).fillRect(13, 28, 5, 5).fillRect(25, 28, 5, 5);
          g.lineStyle(2, 0x26313f).strokeRect(9, 3, 26, 37);
          return;
        }
        if (theme.id === "forest") {
          g.fillStyle(0x3b3f35).fillCircle(22, 23, 17);
          g.fillStyle(0x777a65).fillCircle(22, 22, 15);
          g.fillStyle(0x9a9a83).fillCircle(16, 18, 5).fillCircle(27, 27, 4);
          g.lineStyle(3, 0x2f352b).strokeCircle(22, 22, 16);
          return;
        }
        if (theme.id === "spaceship") {
          g.fillStyle(0x111827).fillRoundedRect(4, 5, 36, 34, 4);
          g.fillStyle(0x56657a).fillRoundedRect(7, 8, 30, 28, 3);
          g.fillStyle(0xa9bacf).fillRect(10, 11, 24, 5).fillRect(10, 27, 24, 5);
          g.lineStyle(2, 0x1d2a44).strokeRoundedRect(6, 7, 32, 30, 3);
          return;
        }
        g.fillStyle(0x10172a).fillRoundedRect(1, 1, 42, 42, 5);
        g.fillStyle(theme.solid).fillRoundedRect(4, 4, 36, 33, 4);
        g.fillStyle(theme.solid2).fillRect(7, 7, 30, 5);
        g.fillStyle(0x0b1326, 0.45).fillRect(5, 35, 34, 5);
        g.lineStyle(2, theme.line, 0.6).strokeRoundedRect(2, 2, 40, 40, 5);
      });

      make(`${theme.id}-breakable`, (g) => {
        if (theme.id === "coast") {
          g.fillStyle(0x0b1326, 0.18).fillEllipse(22, 33, 32, 10);
          g.fillStyle(0xf6d7b0).fillEllipse(22, 24, 30, 25);
          g.fillStyle(0xffe8cb).fillEllipse(22, 21, 24, 18);
          g.lineStyle(2, 0xc7906a);
          [9, 15, 22, 29, 35].forEach((x) => g.strokeLineShape(new Phaser.Geom.Line(22, 12, x, 32)));
          g.fillStyle(0xe8b186).fillCircle(22, 26, 4);
          return;
        }
        if (theme.id === "steel") {
          g.fillStyle(0x3b2520).fillRect(6, 14, 32, 24);
          g.fillStyle(0xa24d34).fillRect(9, 16, 26, 22);
          g.fillStyle(0x6f2f24).fillTriangle(5, 14, 22, 4, 39, 14);
          g.fillStyle(0xffd36b).fillRect(14, 22, 6, 6).fillRect(25, 22, 6, 6);
          g.fillStyle(0x3b2520).fillRect(19, 29, 7, 9);
          return;
        }
        if (theme.id === "forest") {
          g.fillStyle(0x3c2415).fillEllipse(22, 31, 28, 12);
          g.fillStyle(0x8a552b).fillRect(10, 15, 24, 18);
          g.fillStyle(0xb8793c).fillEllipse(22, 15, 25, 12);
          g.lineStyle(2, 0x5a351f).strokeEllipse(22, 15, 24, 11);
          g.lineStyle(2, 0x6a3f24).strokeCircle(22, 15, 5).strokeCircle(22, 15, 10);
          return;
        }
        if (theme.id === "spaceship") {
          g.fillStyle(0x123322).fillRect(4, 4, 36, 36);
          g.fillStyle(0x2d8f4f).fillRect(7, 7, 30, 30);
          g.lineStyle(2, 0x9effb4);
          g.strokeLineShape(new Phaser.Geom.Line(12, 8, 12, 36));
          g.strokeLineShape(new Phaser.Geom.Line(8, 18, 36, 18));
          g.strokeLineShape(new Phaser.Geom.Line(22, 8, 34, 30));
          g.fillStyle(0xffd35a).fillCircle(12, 18, 3).fillCircle(30, 29, 3);
          return;
        }
        g.fillStyle(theme.brickDark).fillRect(1, 1, 42, 42);
        g.fillStyle(theme.brick).fillRect(3, 3, 38, 36);
        g.lineStyle(3, theme.brickDark);
        g.strokeLineShape(new Phaser.Geom.Line(3, 14, 41, 14));
        g.strokeLineShape(new Phaser.Geom.Line(3, 28, 41, 28));
        g.strokeLineShape(new Phaser.Geom.Line(14, 3, 14, 14));
        g.strokeLineShape(new Phaser.Geom.Line(31, 14, 31, 28));
        g.strokeLineShape(new Phaser.Geom.Line(17, 28, 17, 41));
        g.fillStyle(theme.solid2, 0.55).fillRect(5, 5, 7, 4);
      });

      make(`${theme.id}-breakable-burning`, (g) => {
        g.fillStyle(0x5e1720).fillRect(1, 1, 42, 42);
        g.fillStyle(0xd9402d).fillRect(3, 3, 38, 36);
        g.lineStyle(3, 0x6f1920);
        g.strokeLineShape(new Phaser.Geom.Line(3, 14, 41, 14));
        g.strokeLineShape(new Phaser.Geom.Line(3, 28, 41, 28));
        g.strokeLineShape(new Phaser.Geom.Line(14, 3, 14, 14));
        g.strokeLineShape(new Phaser.Geom.Line(31, 14, 31, 28));
        g.strokeLineShape(new Phaser.Geom.Line(17, 28, 17, 41));
        g.fillStyle(0xffd35a, 0.9).fillRect(5, 5, 7, 4).fillRect(24, 18, 8, 4);
      });
    });

    make("player", (g) => {
      g.fillStyle(0x0b1326).fillEllipse(22, 28, 31, 27);
      g.fillStyle(0xf4f7ff).fillRoundedRect(8, 9, 28, 25, 10);
      g.fillStyle(0x35d9ff).fillRoundedRect(12, 13, 20, 11, 5);
      g.fillStyle(0x13213c).fillRect(15, 16, 5, 6).fillRect(25, 16, 5, 6);
      g.fillStyle(0xff9b3d).fillRect(5, 28, 7, 9).fillRect(32, 28, 7, 9);
      g.fillStyle(0xf4f7ff).fillRect(12, 32, 8, 8).fillRect(24, 32, 8, 8);
    });

    const enemyTexture = (key, body, eye, detail) =>
      make(key, (g) => {
        g.fillStyle(0x0b1326, 0.8).fillEllipse(22, 35, 32, 9);
        g.fillStyle(body).fillRoundedRect(6, 8, 32, 29, 12);
        g.fillTriangle(7, 29, 7, 41, 15, 34);
        g.fillTriangle(29, 34, 37, 41, 37, 29);
        g.fillStyle(0xffffff).fillCircle(16, 21, 6).fillCircle(28, 21, 6);
        g.fillStyle(eye).fillCircle(17, 22, 3).fillCircle(27, 22, 3);
        g.fillStyle(detail).fillRect(15, 31, 14, 3);
      });

    enemyTexture("enemy-wander", 0xffba3d, 0x1a2440, 0xd9712d);
    enemyTexture("enemy-chaser", 0xff4d6d, 0x35101b, 0x9e1837);
    enemyTexture("enemy-ghost", 0xa879ff, 0x1b1234, 0x683cad);

    make("enemy-crab", (g) => {
      g.fillStyle(0x0b1326, 0.78).fillEllipse(22, 36, 34, 8);
      g.fillStyle(0xe5503f).fillEllipse(22, 24, 28, 23);
      g.fillStyle(0xff7a5b).fillEllipse(16, 21, 9, 10).fillEllipse(28, 21, 9, 10);
      g.fillStyle(0xffffff).fillCircle(17, 16, 5).fillCircle(27, 16, 5);
      g.fillStyle(0x1a1020).fillCircle(17, 17, 2).fillCircle(27, 17, 2);
      g.lineStyle(3, 0x9e2c27);
      g.strokeLineShape(new Phaser.Geom.Line(8, 24, 1, 18));
      g.strokeLineShape(new Phaser.Geom.Line(36, 24, 43, 18));
      g.fillStyle(0xff7a5b).fillCircle(1, 17, 5).fillCircle(43, 17, 5);
      g.lineStyle(3, 0x8b2a24);
      g.strokeLineShape(new Phaser.Geom.Line(10, 31, 2, 36));
      g.strokeLineShape(new Phaser.Geom.Line(16, 34, 10, 40));
      g.strokeLineShape(new Phaser.Geom.Line(28, 34, 34, 40));
      g.strokeLineShape(new Phaser.Geom.Line(34, 31, 42, 36));
    });

    make("enemy-pikachu", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 36, 32, 8);
      g.fillStyle(0xf4c431).fillRoundedRect(8, 12, 28, 25, 11);
      g.fillStyle(0xf7d84a).fillCircle(15, 15, 8).fillCircle(29, 15, 8);
      g.fillStyle(0x2b1e10).fillTriangle(11, 10, 8, 2, 17, 9);
      g.fillTriangle(27, 9, 36, 2, 33, 10);
      g.fillStyle(0xffffff).fillCircle(16, 22, 5).fillCircle(28, 22, 5);
      g.fillStyle(0x211912).fillCircle(16, 23, 2).fillCircle(28, 23, 2);
      g.fillStyle(0xff5a4c).fillCircle(12, 29, 4).fillCircle(32, 29, 4);
      g.fillStyle(0x211912).fillRect(20, 29, 4, 2);
      g.lineStyle(4, 0xf4c431);
      g.strokeLineShape(new Phaser.Geom.Line(34, 27, 42, 22));
      g.strokeLineShape(new Phaser.Geom.Line(42, 22, 37, 17));
    });

    make("enemy-bubble", (g) => {
      g.fillStyle(0x0b1326, 0.6).fillEllipse(22, 37, 30, 7);
      g.fillStyle(0x93f5ff, 0.72).fillCircle(22, 23, 16);
      g.lineStyle(3, 0xd9ffff, 0.9).strokeCircle(22, 23, 16);
      g.fillStyle(0xffffff, 0.95).fillCircle(16, 16, 4);
      g.fillStyle(0xc9fbff, 0.75).fillCircle(29, 28, 5);
    });

    make("enemy-bubble-small", (g) => {
      g.fillStyle(0x0b1326, 0.5).fillEllipse(22, 35, 23, 6);
      g.fillStyle(0x93f5ff, 0.68).fillCircle(22, 23, 12);
      g.lineStyle(3, 0xd9ffff, 0.9).strokeCircle(22, 23, 12);
      g.fillStyle(0xffffff, 0.95).fillCircle(18, 18, 3);
    });

    make("enemy-shell-awake", (g) => {
      g.fillStyle(0x0b1326, 0.55).fillEllipse(22, 36, 32, 8);
      g.fillStyle(0xf6d7b0).fillEllipse(22, 24, 30, 25);
      g.fillStyle(0xffe8cb).fillEllipse(22, 21, 24, 18);
      g.lineStyle(2, 0xc7906a);
      [9, 15, 22, 29, 35].forEach((x) => g.strokeLineShape(new Phaser.Geom.Line(22, 12, x, 32)));
      g.fillStyle(0xffffff).fillCircle(17, 21, 5).fillCircle(27, 21, 5);
      g.fillStyle(0x1a2440).fillCircle(17, 22, 2).fillCircle(27, 22, 2);
      g.lineStyle(3, 0x8b5b36);
      g.strokeLineShape(new Phaser.Geom.Line(13, 33, 7, 40));
      g.strokeLineShape(new Phaser.Geom.Line(31, 33, 37, 40));
      g.fillStyle(0xe8b186).fillCircle(22, 28, 4);
    });

    const droneAirTexture = (key, phase) =>
      make(key, (g) => {
        g.fillStyle(0x0b1326, 0.45).fillEllipse(22, 36, 30, 7);
        g.fillStyle(0x2c3448).fillRoundedRect(10, 14, 24, 17, 7);
        g.fillStyle(0x7d8ba4).fillRoundedRect(13, 11, 18, 20, 6);
        g.fillStyle(0x35d9ff).fillRect(17, 17, 10, 5);
        g.fillStyle(0x101626).fillRect(20, 31, 4, 5);
        g.fillStyle(0xffd36b).fillRect(18, 35, 8, 3);
        g.lineStyle(2, 0xa9bacf);
        g.strokeLineShape(new Phaser.Geom.Line(12, 18, 3, 10));
        g.strokeLineShape(new Phaser.Geom.Line(32, 18, 41, 10));
        g.strokeLineShape(new Phaser.Geom.Line(12, 26, 3, 34));
        g.strokeLineShape(new Phaser.Geom.Line(32, 26, 41, 34));
        const blades = phase === 0
          ? [
              [3, 10, 13, 10],
              [41, 10, 31, 10],
              [3, 34, 13, 34],
              [41, 34, 31, 34],
            ]
          : [
              [8, 5, 8, 15],
              [36, 5, 36, 15],
              [8, 29, 8, 39],
              [36, 29, 36, 39],
            ];
        g.lineStyle(4, 0xcfe8ff, 0.82);
        blades.forEach(([x1, y1, x2, y2]) => g.strokeLineShape(new Phaser.Geom.Line(x1, y1, x2, y2)));
        g.fillStyle(0xf4f7ff).fillCircle(8, 10, 3).fillCircle(36, 10, 3).fillCircle(8, 34, 3).fillCircle(36, 34, 3);
      });

    droneAirTexture("enemy-drone-air-1", 0);
    droneAirTexture("enemy-drone-air-2", 1);

    make("enemy-drone-landed", (g) => {
      g.fillStyle(0x0b1326, 0.55).fillEllipse(22, 36, 30, 7);
      g.fillStyle(0x273044).fillRoundedRect(9, 15, 26, 18, 7);
      g.fillStyle(0x8d9bb8).fillRoundedRect(12, 12, 20, 20, 6);
      g.fillStyle(0x35d9ff).fillRect(16, 18, 12, 5);
      g.fillStyle(0x101626).fillRect(19, 31, 6, 5);
      g.fillStyle(0xffd36b).fillRect(17, 35, 10, 3);
      g.lineStyle(3, 0x5a6478);
      g.strokeCircle(8, 12, 4).strokeCircle(36, 12, 4);
      g.strokeCircle(8, 32, 4).strokeCircle(36, 32, 4);
      g.fillStyle(0x5a6478).fillRect(4, 11, 8, 2).fillRect(32, 11, 8, 2);
      g.fillRect(4, 31, 8, 2).fillRect(32, 31, 8, 2);
      g.fillStyle(0xff4d6d).fillCircle(22, 24, 3);
    });

    make("enemy-guardbot", (g) => {
      g.fillStyle(0x0b1326, 0.72).fillEllipse(22, 37, 34, 8);
      g.fillStyle(0x1d2a44).fillRoundedRect(9, 9, 26, 28, 7);
      g.fillStyle(0x5d6f88).fillRoundedRect(12, 7, 20, 28, 5);
      g.fillStyle(0x35d9ff).fillRect(16, 15, 12, 6);
      g.fillStyle(0x0b1427).fillRect(17, 17, 4, 3).fillRect(24, 17, 4, 3);
      g.fillStyle(0xf4f7ff).fillRect(14, 25, 16, 4);
      g.fillStyle(0x2f3b52).fillRect(7, 18, 6, 15).fillRect(32, 18, 6, 15);
      g.fillStyle(0xff4d6d).fillRect(19, 2, 6, 6);
      g.fillStyle(0x101626).fillRect(13, 35, 7, 6).fillRect(25, 35, 7, 6);
    });

    make("enemy-hq", (g) => {
      g.fillStyle(0x0b1326, 0.72).fillEllipse(22, 37, 38, 8);
      g.fillStyle(0x2e3d2d).fillRoundedRect(5, 14, 34, 20, 5);
      g.fillStyle(0x526c3f).fillRoundedRect(8, 10, 28, 22, 4);
      g.fillStyle(0x8aa36a).fillRect(12, 14, 7, 6).fillRect(25, 14, 7, 6);
      g.fillStyle(0x1b241d).fillRect(20, 23, 7, 9);
      g.fillStyle(0xf4f7ff).fillRect(10, 24, 4, 3);
      g.fillStyle(0xffd36b).fillRect(32, 23, 8, 3);
      g.fillStyle(0x101626).fillCircle(12, 34, 5).fillCircle(32, 34, 5);
      g.fillStyle(0x6f7d65).fillCircle(12, 34, 2).fillCircle(32, 34, 2);
      g.fillStyle(0xff4d6d).fillRect(20, 6, 5, 5);
    });

    make("enemy-sparkrover", (g) => {
      g.fillStyle(0x0b1326, 0.72).fillEllipse(22, 37, 34, 8);
      g.fillStyle(0x2b3245).fillRoundedRect(8, 16, 28, 18, 8);
      g.fillStyle(0x68758b).fillRoundedRect(11, 12, 22, 18, 7);
      g.fillStyle(0xffd36b).fillCircle(22, 20, 7);
      g.fillStyle(0xfff4a3).fillCircle(22, 20, 3);
      g.lineStyle(3, 0xffe15c);
      g.strokeLineShape(new Phaser.Geom.Line(22, 3, 17, 13));
      g.strokeLineShape(new Phaser.Geom.Line(22, 3, 28, 13));
      g.fillStyle(0x101626).fillCircle(12, 33, 5).fillCircle(32, 33, 5);
      g.fillStyle(0x8f9aad).fillCircle(12, 33, 2).fillCircle(32, 33, 2);
      g.fillStyle(0x35d9ff).fillRect(15, 24, 14, 3);
    });

    make("enemy-changebot", (g) => {
      g.fillStyle(0x0b1326, 0.7).fillEllipse(22, 37, 32, 8);
      g.fillStyle(0x26324a).fillRoundedRect(10, 10, 24, 27, 7);
      g.fillStyle(0x6d7d94).fillRoundedRect(13, 8, 18, 26, 5);
      g.fillStyle(0x35d9ff).fillRect(16, 15, 12, 5);
      g.fillStyle(0x0b1427).fillRect(18, 16, 3, 3).fillRect(25, 16, 3, 3);
      g.fillStyle(0x8f9aad).fillRect(7, 20, 6, 12).fillRect(32, 20, 6, 12);
      g.fillStyle(0x101626).fillRect(14, 35, 6, 6).fillRect(25, 35, 6, 6);
      g.fillStyle(0xffd36b).fillRect(19, 25, 6, 4);
    });

    make("enemy-changebot-fast", (g) => {
      g.fillStyle(0x0b1326, 0.7).fillEllipse(22, 37, 36, 8);
      g.fillStyle(0x151b2c).fillRoundedRect(8, 16, 28, 18, 7);
      g.fillStyle(0xff4d6d).fillRoundedRect(12, 10, 20, 18, 5);
      g.fillStyle(0xfff4a3).fillRect(16, 16, 12, 5);
      g.fillStyle(0x101626).fillRect(18, 17, 3, 3).fillRect(25, 17, 3, 3);
      g.fillStyle(0x6ee7ff).fillTriangle(8, 24, 0, 18, 8, 30);
      g.fillTriangle(36, 24, 44, 18, 36, 30);
      g.fillStyle(0x101626).fillCircle(13, 35, 5).fillCircle(31, 35, 5);
      g.fillStyle(0xffd36b).fillCircle(13, 35, 2).fillCircle(31, 35, 2);
    });

    make("enemy-escapebot", (g) => {
      g.fillStyle(0x0b1326, 0.7).fillEllipse(22, 37, 34, 8);
      g.fillStyle(0x20334a).fillCircle(22, 23, 16);
      g.fillStyle(0x6ee7ff).fillCircle(22, 23, 11);
      g.fillStyle(0x0b1427).fillCircle(18, 21, 3).fillCircle(26, 21, 3);
      g.fillStyle(0xffd36b).fillRect(18, 28, 8, 3);
      g.lineStyle(3, 0x8f9aad);
      g.strokeLineShape(new Phaser.Geom.Line(9, 22, 2, 15));
      g.strokeLineShape(new Phaser.Geom.Line(35, 22, 42, 15));
      g.fillStyle(0x101626).fillRect(13, 35, 6, 5).fillRect(25, 35, 6, 5);
    });

    make("enemy-escapebot-small", (g) => {
      g.fillStyle(0x0b1326, 0.62).fillEllipse(22, 36, 27, 7);
      g.fillStyle(0x20334a).fillCircle(22, 24, 12);
      g.fillStyle(0x6ee7ff).fillCircle(22, 24, 7);
      g.fillStyle(0x0b1427).fillCircle(19, 23, 2).fillCircle(25, 23, 2);
      g.lineStyle(3, 0x8f9aad);
      g.strokeLineShape(new Phaser.Geom.Line(13, 31, 8, 38));
      g.strokeLineShape(new Phaser.Geom.Line(31, 31, 36, 38));
    });

    make("enemy-escape-shooter", (g) => {
      g.fillStyle(0x0b1326, 0.62).fillEllipse(22, 36, 28, 7);
      g.fillStyle(0x28364d).fillRoundedRect(10, 15, 24, 19, 7);
      g.fillStyle(0x6ee7ff).fillRoundedRect(13, 12, 18, 17, 6);
      g.fillStyle(0x0b1427).fillCircle(18, 20, 2).fillCircle(26, 20, 2);
      g.fillStyle(0xffd36b).fillRect(30, 23, 11, 4);
      g.fillStyle(0x101626).fillCircle(14, 34, 4).fillCircle(30, 34, 4);
      g.fillStyle(0x8f9aad).fillCircle(14, 34, 2).fillCircle(30, 34, 2);
    });

    make("enemy-escape-hunter", (g) => {
      g.fillStyle(0x0b1326, 0.62).fillEllipse(22, 36, 28, 7);
      g.fillStyle(0x3a2430).fillRoundedRect(9, 17, 26, 17, 8);
      g.fillStyle(0xff4d6d).fillCircle(22, 21, 9);
      g.fillStyle(0xffffff).fillCircle(18, 20, 3).fillCircle(26, 20, 3);
      g.fillStyle(0x101626).fillCircle(18, 21, 1).fillCircle(26, 21, 1);
      g.fillStyle(0xffd36b).fillTriangle(9, 24, 1, 19, 9, 30);
      g.fillTriangle(35, 24, 43, 19, 35, 30);
      g.fillStyle(0x101626).fillCircle(14, 34, 4).fillCircle(30, 34, 4);
    });

    make("enemy-karambit", (g) => {
      g.fillStyle(0x0b1326, 0.72).fillEllipse(22, 36, 32, 8);
      g.fillStyle(0x8b4c24).fillRoundedRect(10, 11, 24, 26, 8);
      g.fillStyle(0xd0a06a).fillCircle(22, 14, 8);
      g.fillStyle(0x151515).fillRect(12, 19, 20, 8);
      g.fillStyle(0xffffff).fillRect(16, 21, 4, 3).fillRect(25, 21, 4, 3);
      g.fillStyle(0xc7332d).fillRect(13, 27, 18, 7);
      g.fillStyle(0x2c1b10).fillRect(15, 34, 5, 7).fillRect(25, 34, 5, 7);
      g.lineStyle(3, 0xd9d2bd);
      g.strokeLineShape(new Phaser.Geom.Line(8, 23, 2, 15));
      g.strokeLineShape(new Phaser.Geom.Line(36, 23, 42, 15));
    });

    make("enemy-teutonic", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 36, 34, 8);
      g.fillStyle(0xc8d2df).fillRoundedRect(10, 7, 24, 31, 7);
      g.fillStyle(0x244c9a).fillRect(8, 17, 28, 20);
      g.fillStyle(0xffffff).fillRect(18, 18, 8, 17);
      g.fillStyle(0x0e1e3d).fillRect(11, 13, 22, 6);
      g.fillStyle(0x101010).fillRect(17, 15, 10, 3);
      g.fillStyle(0x6a442a).fillRect(15, 37, 5, 5).fillRect(26, 37, 5, 5);
      g.lineStyle(4, 0xb8c7d9).strokeLineShape(new Phaser.Geom.Line(38, 12, 38, 39));
    });

    makeSized("enemy-watchtower", TILE, TILE * 2, (g) => {
      g.fillStyle(0x0b1326, 0.42).fillEllipse(22, 82, 34, 10);
      g.fillStyle(0x5a351f).fillRect(13, 29, 6, 54).fillRect(26, 29, 6, 54);
      g.lineStyle(3, 0x8a552b);
      g.strokeLineShape(new Phaser.Geom.Line(12, 45, 33, 72));
      g.strokeLineShape(new Phaser.Geom.Line(32, 45, 11, 72));
      g.fillStyle(0x6b3f24).fillRect(5, 20, 34, 14);
      g.fillStyle(0x9b6a3a).fillRect(8, 16, 28, 13);
      g.fillStyle(0x3b2415).fillTriangle(3, 16, 22, 3, 41, 16);
      g.fillStyle(0xffde6b, 0.15).fillCircle(22, 13, 10);
    });

    makeSized("enemy-watchtower-alert", TILE, TILE * 2, (g) => {
      g.fillStyle(0x0b1326, 0.42).fillEllipse(22, 82, 34, 10);
      g.fillStyle(0x5a351f).fillRect(13, 29, 6, 54).fillRect(26, 29, 6, 54);
      g.lineStyle(3, 0x8a552b);
      g.strokeLineShape(new Phaser.Geom.Line(12, 45, 33, 72));
      g.strokeLineShape(new Phaser.Geom.Line(32, 45, 11, 72));
      g.fillStyle(0x6b3f24).fillRect(5, 20, 34, 14);
      g.fillStyle(0x9b6a3a).fillRect(8, 16, 28, 13);
      g.fillStyle(0x3b2415).fillTriangle(3, 16, 22, 3, 41, 16);
      g.fillStyle(0xfff06b, 0.55).fillCircle(22, 13, 14);
      g.fillStyle(0xffffff, 0.9).fillCircle(22, 13, 5);
    });

    makeSized("enemy-castle", TILE * 3, TILE * 3, (g) => {
      g.fillStyle(0x0b1326, 0.38).fillEllipse(66, 121, 104, 14);
      g.fillStyle(0x4f5665).fillRect(18, 45, 96, 75);
      g.fillStyle(0x717b8b).fillRect(24, 39, 84, 76);
      g.fillStyle(0x343b48).fillRect(19, 22, 22, 34).fillRect(55, 15, 22, 41).fillRect(91, 22, 22, 34);
      g.fillStyle(0x8793a5).fillRect(22, 18, 16, 28).fillRect(58, 11, 16, 35).fillRect(94, 18, 16, 28);
      g.fillStyle(0x202631).fillRect(53, 84, 26, 36);
      g.fillStyle(0xffd36b).fillRect(34, 59, 10, 10).fillRect(88, 59, 10, 10).fillRect(61, 54, 10, 10);
      g.lineStyle(4, 0x232936).strokeRect(24, 39, 84, 76);
    });

    makeSized("castle-rubble", TILE * 3, TILE * 3, (g) => {
      g.fillStyle(0x273044).fillRect(8, 76, 116, 44);
      g.fillStyle(0x4f5665).fillRect(13, 88, 25, 24).fillRect(45, 72, 30, 38).fillRect(83, 83, 35, 29);
      g.fillStyle(0x717b8b).fillRect(25, 66, 18, 14).fillRect(72, 61, 22, 16).fillRect(96, 70, 16, 12);
      g.lineStyle(3, 0x1d2430);
      g.strokeLineShape(new Phaser.Geom.Line(13, 88, 39, 112));
      g.strokeLineShape(new Phaser.Geom.Line(45, 72, 75, 110));
      g.strokeLineShape(new Phaser.Geom.Line(83, 83, 118, 112));
    });

    make("enemy-pakunman", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 35, 33, 9);
      g.fillStyle(0x35d9ff).slice(22, 22, 17, Phaser.Math.DegToRad(32), Phaser.Math.DegToRad(328), false).fillPath();
      g.fillStyle(0x7de9ff).slice(22, 22, 13, Phaser.Math.DegToRad(42), Phaser.Math.DegToRad(318), false).fillPath();
      g.fillStyle(0x07101f).fillCircle(21, 13, 3);
      g.fillStyle(0xffffff).fillCircle(22, 12, 1);
    });

    make("enemy-chevalier", (g) => {
      g.fillStyle(0x0b1326, 0.8).fillEllipse(22, 35, 32, 9);
      g.fillStyle(0xb7c7e4).fillRoundedRect(8, 9, 28, 28, 8);
      g.fillStyle(0x50638c).fillRect(11, 15, 22, 8);
      g.fillStyle(0xff4d6d).fillRect(18, 5, 8, 8);
      g.fillStyle(0x10172a).fillCircle(17, 23, 3).fillCircle(27, 23, 3);
      g.fillStyle(0xffd36b).fillRect(30, 21, 12, 4);
    });

    make("enemy-bakudaso", (g) => {
      g.fillStyle(0x0b1326, 0.8).fillEllipse(22, 35, 32, 9);
      g.fillStyle(0x262b3f).fillCircle(22, 24, 16);
      g.fillStyle(0xff4d6d).fillCircle(17, 21, 4).fillCircle(27, 21, 4);
      g.fillStyle(0xffb341).fillRect(19, 6, 8, 7);
      g.lineStyle(3, 0xffe15c).strokeCircle(31, 7, 5);
      g.fillStyle(0xffe15c).fillCircle(34, 4, 3);
    });

    make("enemy-kedama", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 36, 34, 9);
      g.fillStyle(0x45b8ff).fillCircle(22, 24, 16);
      g.fillStyle(0x7bdcff).fillCircle(14, 15, 8).fillCircle(31, 17, 7);
      g.fillCircle(10, 27, 7).fillCircle(33, 29, 8);
      g.fillCircle(21, 9, 6).fillCircle(23, 38, 5);
      g.fillStyle(0xffffff).fillCircle(17, 22, 8).fillCircle(29, 22, 8);
      g.fillStyle(0x10224a).fillCircle(18, 23, 4).fillCircle(28, 23, 4);
      g.fillStyle(0xffffff).fillCircle(20, 20, 2).fillCircle(30, 20, 2);
    });

    make("enemy-kedama-burning", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 36, 34, 9);
      g.fillStyle(0xff5a2f).fillCircle(22, 25, 16);
      g.fillStyle(0xffa62b).fillCircle(13, 17, 8).fillCircle(31, 18, 7);
      g.fillCircle(9, 28, 7).fillCircle(34, 30, 8);
      g.fillStyle(0xffe15c).fillCircle(21, 10, 6).fillCircle(23, 38, 5);
      g.fillStyle(0xffe15c).fillTriangle(8, 22, 16, 4, 21, 23);
      g.fillTriangle(24, 23, 31, 4, 38, 24);
      g.fillStyle(0xffffff).fillCircle(17, 23, 8).fillCircle(29, 23, 8);
      g.fillStyle(0x461015).fillCircle(19, 24, 4).fillCircle(27, 24, 4);
    });

    make("enemy-tepodon", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 36, 36, 8);
      g.fillStyle(0xcfd8e8).fillRoundedRect(9, 13, 27, 17, 8);
      g.fillStyle(0xff4d38).fillTriangle(36, 13, 43, 22, 36, 30);
      g.fillStyle(0x50638c).fillTriangle(9, 13, 2, 18, 9, 22);
      g.fillTriangle(9, 30, 2, 26, 9, 22);
      g.fillStyle(0x35d9ff).fillCircle(26, 21, 4);
      g.fillStyle(0x10172a).fillRect(16, 30, 5, 8).fillRect(28, 30, 5, 8);
      g.fillStyle(0xffb341).fillRect(14, 37, 8, 4).fillRect(27, 37, 8, 4);
    });

    make("enemy-tepodon-rocket", (g) => {
      g.fillStyle(0x0b1326, 0.75).fillEllipse(22, 35, 36, 8);
      g.fillStyle(0xf6f7fb).fillRoundedRect(8, 14, 28, 16, 8);
      g.fillStyle(0xff4d38).fillTriangle(36, 14, 43, 22, 36, 30);
      g.fillStyle(0x50638c).fillTriangle(8, 14, 1, 18, 8, 22);
      g.fillTriangle(8, 30, 1, 26, 8, 22);
      g.fillStyle(0x35d9ff).fillCircle(26, 22, 4);
      g.fillStyle(0xffa62b).fillTriangle(3, 18, 3, 26, -1, 22);
      g.fillStyle(0xffe15c).fillTriangle(0, 19, 0, 25, -5, 22);
    });

    make("spear", (g) => {
      g.fillStyle(0xffd36b).fillRect(2, 18, 34, 8);
      g.fillStyle(0xf6f7fb).fillTriangle(34, 10, 43, 22, 34, 34);
      g.fillStyle(0xa56c2c).fillRect(0, 20, 8, 4);
    });

    make("bomb", (g) => {
      g.fillStyle(0x080b13).fillCircle(22, 25, 15);
      g.fillStyle(0x2b3650).fillCircle(17, 19, 6);
      g.fillStyle(0xb7c7e4).fillRect(20, 6, 8, 7);
      g.lineStyle(3, 0xffb341).strokeCircle(30, 7, 5);
      g.fillStyle(0xffe15c).fillCircle(33, 4, 3);
    });

    make("jktank-shell", (g) => {
      g.fillStyle(0x0b1326, 0.85).fillEllipse(22, 26, 22, 8);
      g.fillStyle(0x303848).fillCircle(22, 22, 8);
      g.fillStyle(0x8f9aad).fillCircle(19, 19, 3);
      g.lineStyle(2, 0x101622).strokeCircle(22, 22, 8);
    });

    make("drone-bullet", (g) => {
      g.fillStyle(0xfff4a3, 0.3).fillEllipse(22, 22, 26, 10);
      g.fillStyle(0xffd36b).fillRoundedRect(9, 18, 26, 8, 4);
      g.fillStyle(0xffffff).fillCircle(33, 22, 3);
      g.fillStyle(0xff7a3d).fillTriangle(8, 18, 2, 22, 8, 26);
    });

    make("robot-bullet", (g) => {
      g.fillStyle(0x35d9ff, 0.22).fillEllipse(22, 22, 30, 12);
      g.fillStyle(0x6ee7ff).fillRoundedRect(8, 18, 28, 8, 4);
      g.fillStyle(0xffffff).fillCircle(33, 22, 3);
      g.fillStyle(0x1d7dff).fillTriangle(8, 18, 2, 22, 8, 26);
    });

    make("jksoldier-bullet", (g) => {
      g.fillStyle(0xfff2a0, 0.35).fillEllipse(22, 22, 24, 8);
      g.fillStyle(0xf6d16b).fillRoundedRect(10, 19, 24, 6, 3);
      g.fillStyle(0xffffff).fillCircle(33, 22, 2);
      g.fillStyle(0xa66b2f).fillTriangle(10, 19, 5, 22, 10, 25);
    });

    make("electric-spark", (g) => {
      g.fillStyle(0xffef6b, 0.25).fillCircle(22, 22, 19);
      g.lineStyle(4, 0xfff36b, 0.95);
      g.beginPath();
      g.moveTo(22, 3);
      g.lineTo(14, 20);
      g.lineTo(23, 20);
      g.lineTo(17, 40);
      g.lineTo(32, 18);
      g.lineTo(23, 18);
      g.closePath();
      g.strokePath();
      g.fillStyle(0xffffff, 0.9).fillCircle(28, 11, 3);
    });

    make("flame", (g) => {
      g.fillStyle(0xff4d38, 0.8).fillCircle(22, 22, 20);
      g.fillStyle(0xffa62b).fillCircle(22, 22, 14);
      g.fillStyle(0xfff07a).fillCircle(22, 22, 7);
      g.fillStyle(0xffd03b).fillTriangle(4, 22, 18, 14, 18, 30);
      g.fillTriangle(40, 22, 26, 14, 26, 30);
      g.fillTriangle(22, 4, 14, 18, 30, 18);
      g.fillTriangle(22, 40, 14, 26, 30, 26);
    });

    make("exit-hidden", (g) => {
      g.fillStyle(0x0b1326).fillCircle(22, 22, 17);
      g.lineStyle(4, 0x35d9ff).strokeCircle(22, 22, 14);
      g.fillStyle(0x35d9ff, 0.5).fillCircle(22, 22, 8);
      g.fillStyle(0xffffff).fillCircle(22, 22, 3);
    });

    make("exit-clear", (g) => {
      g.fillStyle(0x221904).fillCircle(22, 22, 17);
      g.lineStyle(4, 0xffdc45).strokeCircle(22, 22, 14);
      g.fillStyle(0xffdc45, 0.62).fillCircle(22, 22, 8);
      g.fillStyle(0xffffff).fillCircle(22, 22, 3);
    });
  }

  createSpriteAnimations() {
    if (!this.textures.exists("enemy-jksoldier") || this.anims.exists("jksoldier-down")) {
      return;
    }
    const makeWalk = (key, row) => {
      const first = row * 5;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers("enemy-jksoldier", {
          frames: [first, first + 1, first + 2, first + 3, first + 4],
        }),
        frameRate: 8,
        repeat: -1,
      });
    };
    makeWalk("jksoldier-down", 0);
    makeWalk("jksoldier-up", 1);
    makeWalk("jksoldier-left", 2);
    makeWalk("jksoldier-right", 3);

    if (this.textures.exists("enemy-jkfire-front-1") && !this.anims.exists("jkfire-down")) {
      const makeJkFireWalk = (key, frames) => {
        this.anims.create({
          key,
          frames: frames.map((frameKey) => ({ key: frameKey })),
          frameRate: 5,
          repeat: -1,
        });
      };
      makeJkFireWalk("jkfire-down", ["enemy-jkfire-front-1", "enemy-jkfire-front-2"]);
      makeJkFireWalk("jkfire-up", ["enemy-jkfire-back-1", "enemy-jkfire-back-2"]);
      makeJkFireWalk("jkfire-side", ["enemy-jkfire-side-1", "enemy-jkfire-side-2"]);
    }
  }

  createJkSoldierAnimationPreview() {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("jkPreview") || !this.textures.exists("enemy-jksoldier")) return;

    const states = [
      { key: "jksoldier-down", x: WIDTH / 2, y: HUD_HEIGHT + TILE * 3.2 },
      { key: "jksoldier-left", x: WIDTH / 2 - TILE * 1.5, y: HUD_HEIGHT + TILE * 3.2 },
      { key: "jksoldier-up", x: WIDTH / 2, y: HUD_HEIGHT + TILE * 2.2 },
      { key: "jksoldier-right", x: WIDTH / 2 + TILE * 1.5, y: HUD_HEIGHT + TILE * 3.2 },
    ];
    let index = 0;

    this.jkPreviewSprite = this.add
      .sprite(states[0].x, states[0].y, "enemy-jksoldier")
      .setDisplaySize(JK_SOLDIER_DISPLAY.width, JK_SOLDIER_DISPLAY.height)
      .setDepth(70);
    this.jkPreviewLabel = this.add
      .text(WIDTH / 2, HUD_HEIGHT + 18, "JKsoldier animation preview", this.hudStyle(14))
      .setOrigin(0.5)
      .setDepth(70);

    const applyState = () => {
      const state = states[index];
      this.jkPreviewSprite.setPosition(state.x, state.y);
      if (this.anims.exists(state.key)) this.jkPreviewSprite.play(state.key, true);
    };
    applyState();
    this.time.addEvent({
      delay: 900,
      loop: true,
      callback: () => {
        index = (index + 1) % states.length;
        applyState();
      },
    });
  }

  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D,SPACE,R,P,E,ENTER");
    this.keys.SPACE.on("down", () => this.placeBomb());
    this.keys.E.on("down", () => this.useActionPower());
    this.keys.R.on("down", () => this.restartStage());
    this.keys.P.on("down", () => this.togglePause());
    this.keys.ENTER.on("down", () => {
      if (this.overlayMode === "start") this.dismissOverlay();
      if (this.overlayMode === "gameover" || this.overlayMode === "victory") this.newGame();
    });
    this.shopKeys = this.input.keyboard.addKeys({
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
    });
    this.shopKeys.one.on("down", () => this.buyUpgrade(0));
    this.shopKeys.two.on("down", () => this.buyUpgrade(1));
    this.shopKeys.three.on("down", () => this.buyUpgrade(2));
    this.shopKeys.esc.on("down", () => this.advanceToNextStage());
    this.input.keyboard.on("keydown", (event) => this.handleDebugConsoleKey(event));

    document.querySelectorAll("[data-control]").forEach((button) => {
      if (button.dataset.inputBound === "true") return;
      button.dataset.inputBound = "true";
      const control = button.dataset.control;
      const press = (event) => {
        event.preventDefault();
        button.classList.add("active");
        if (control === "bomb") {
          touchState.bombQueued = true;
        } else {
          touchState[control] = true;
        }
      };
      const release = (event) => {
        event.preventDefault();
        button.classList.remove("active");
        if (control !== "bomb") touchState[control] = false;
      };
      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("pointerleave", release);
    });
  }

  createHud() {
    this.add.rectangle(WIDTH / 2, HUD_HEIGHT / 2, WIDTH, HUD_HEIGHT, 0x0c1428);
    this.add.rectangle(WIDTH / 2, HUD_HEIGHT - 2, WIDTH, 4, 0x35d9ff, 0.4);
    this.stageText = this.add.text(18, 15, "", this.hudStyle(18));
    this.enemyText = this.add.text(WIDTH / 2, 15, "", this.hudStyle(16)).setOrigin(0.5, 0);
    this.infoText = this.add.text(WIDTH - 18, 15, "", this.hudStyle(16)).setOrigin(1, 0);
  }

  hudStyle(size) {
    return {
      fontFamily: '"Trebuchet MS", Arial, sans-serif',
      fontSize: `${size}px`,
      fontStyle: "bold",
      color: "#eff6ff",
      stroke: "#0a1020",
      strokeThickness: 4,
    };
  }

  areaForStage(index = this.stageIndex) {
    return AREAS[Math.min(AREAS.length - 1, Math.floor(index / 4))];
  }

  tileTexture(type) {
    return `${this.areaForStage().id}-${type}`;
  }

  startStage(index, showIntro = false, startImmediately = false) {
    this.stageRunId = (this.stageRunId ?? 0) + 1;
    this.stageIndex = index;
    this.stageConfig = STAGES[index];
    setStageMusicActive(false);
    this.gameActive = false;
    this.playerDeathPending = false;
    this.deathRestartAt = 0;
    this.playerInvincibleUntil = 0;
    this.nextStageAt = 0;
    this.isPaused = false;
    this.physics.world.isPaused = false;
    this.overlayMode = null;
    this.activeBombs = 0;
    this.bombLimit = 1 + this.bombLevel;
    this.blastRadius = 2 + this.fireLevel;
    this.killCombo = null;
    this.exitOpen = false;
    this.exitCell = null;
    this.lastBombAt = 0;
    this.lastBombPunchAt = 0;
    this.playerFacing = { x: 1, y: 0 };
    this.playerTurnIntent = null;
    this.clearStageObjects();
    this.buildStage();
    this.updateHud();

    if (showIntro) {
      this.physics.world.isPaused = true;
      this.showOverlay(
        "SUPER KOMATSU MAN",
        "敵をすべて倒して\n隠された出口を探せ",
        "ENTER / TAP TO START",
        "start",
      );
    } else if (startImmediately) {
      this.physics.world.isPaused = false;
      this.gameActive = true;
    } else {
      this.showStageCard();
    }
  }

  clearStageObjects() {
    this.time.removeAllEvents();
    const names = [
      "floorGroup",
      "solidWalls",
      "breakableWalls",
      "bombs",
      "shells",
      "droneBullets",
      "jksoldierBullets",
      "sparks",
      "flames",
      "enemies",
      "rubbles",
      "watchtowerAlertGraphics",
      "exitSprite",
      "player",
      "jkPreviewSprite",
      "jkPreviewLabel",
    ];
    names.forEach((name) => {
      const object = this[name];
      if (object?.destroy) object.destroy(true);
      this[name] = null;
    });
    this.overlay?.destroy();
    this.overlay = null;
    this.pauseLabel?.destroy();
    this.pauseLabel = null;
    this.tweens.killAll();
  }

  buildStage() {
    this.floorGroup = this.add.group();
    this.solidWalls = this.physics.add.staticGroup();
    this.breakableWalls = this.physics.add.staticGroup();
    this.bombs = this.physics.add.staticGroup();
    this.shells = this.physics.add.group({ allowGravity: false });
    this.droneBullets = this.physics.add.group({ allowGravity: false });
    this.jksoldierBullets = this.physics.add.group({ allowGravity: false });
    this.sparks = this.physics.add.group({ allowGravity: false, immovable: true });
    this.flames = this.physics.add.group({ allowGravity: false, immovable: true });
    this.enemies = this.physics.add.group({ allowGravity: false });
    this.rubbles = this.add.group();
    this.solidCells = new Set();
    this.enemyBlockCells = new Map();
    this.breakableByCell = new Map();
    this.bombByCell = new Map();
    this.watchtowers = [];
    this.castles = [];
    this.watchtowerAlertActive = false;
    this.nextEnemyId = 1;
    this.random = mulberry32(9271 + this.stageIndex * 7919);

    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const x = col * TILE + TILE / 2;
        const y = HUD_HEIGHT + row * TILE + TILE / 2;
        this.floorGroup.add(this.add.image(x, y, this.tileTexture("floor")));
        const solid =
          row === 0 ||
          row === ROWS - 1 ||
          col === 0 ||
          col === COLS - 1 ||
          (row % 2 === 0 && col % 2 === 0);
        if (solid) {
          this.solidWalls.create(x, y, this.tileTexture("solid"));
          this.solidCells.add(cellKey(col, row));
        }
      }
    }

    const spawnSafe = new Set([
      cellKey(1, 1),
      cellKey(2, 1),
      cellKey(1, 2),
      cellKey(3, 1),
      cellKey(1, 3),
    ]);
    const openCells = [];

    for (let row = 1; row < ROWS - 1; row += 1) {
      for (let col = 1; col < COLS - 1; col += 1) {
        const key = cellKey(col, row);
        if (this.solidCells.has(key) || spawnSafe.has(key)) continue;
        if (this.random() < this.stageConfig.walls) {
          const wall = this.breakableWalls.create(
            col * TILE + TILE / 2,
            HUD_HEIGHT + row * TILE + TILE / 2,
            this.tileTexture("breakable"),
          );
          wall.gridCol = col;
          wall.gridRow = row;
          this.breakableByCell.set(key, wall);
        } else {
          openCells.push({ col, row });
        }
      }
    }

    const wallCells = [...this.breakableByCell.values()].filter(
      (wall) => wall.gridCol > 4 || wall.gridRow > 4,
    );
    let exitWall = wallCells[Math.floor(this.random() * wallCells.length)];
    if (!exitWall) {
      exitWall = this.breakableWalls.create(TILE * 5.5, HUD_HEIGHT + TILE * 1.5, this.tileTexture("breakable"));
      exitWall.gridCol = 5;
      exitWall.gridRow = 1;
      this.breakableByCell.set(cellKey(5, 1), exitWall);
    }
    this.exitCell = { col: exitWall.gridCol, row: exitWall.gridRow };
    this.exitSprite = this.add
      .image(
        this.exitCell.col * TILE + TILE / 2,
        HUD_HEIGHT + this.exitCell.row * TILE + TILE / 2,
        "exit-hidden",
      )
      .setDepth(1)
      .setVisible(false);

    this.player = this.physics.add
      .sprite(TILE * 1.5, HUD_HEIGHT + TILE * 1.5, "player")
      .setDepth(6);
    this.player.body.setCircle(12, 10, 10);
    this.player.setCollideWorldBounds(true);
    this.player.body.setBoundsRectangle(
      new Phaser.Geom.Rectangle(0, HUD_HEIGHT, WIDTH, ROWS * TILE),
    );

    this.physics.add.collider(this.player, this.solidWalls);
    this.physics.add.collider(
      this.player,
      this.breakableWalls,
      undefined,
      (_player, wall) => !this.wallPass || wall.burning,
    );
    this.physics.add.overlap(this.player, this.flames, () => this.queuePlayerDeath());
    this.physics.add.overlap(
      this.player,
      this.sparks,
      () => this.queuePlayerDeath(),
      (_player, spark) => !spark?.visualOnly,
    );
    this.physics.add.collider(
      this.player,
      this.enemies,
      undefined,
      (_player, enemy) =>
        (enemy?.enemyType === "shell" && !enemy.shellAwake) ||
        enemy?.enemyType === "watchtower" ||
        enemy?.enemyType === "castle",
    );
    this.physics.add.overlap(
      this.player,
      this.enemies,
      () => this.queuePlayerDeath(),
      (_player, enemy) =>
        (enemy?.enemyType !== "shell" || enemy.shellAwake) &&
        enemy?.enemyType !== "watchtower" &&
        enemy?.enemyType !== "castle",
    );
    this.physics.add.overlap(this.player, this.shells, (_player, shell) =>
      this.explodeJkTankShell(shell),
    );
    this.physics.add.overlap(this.player, this.droneBullets, (_player, bullet) => {
      bullet?.destroy();
      this.queuePlayerDeath();
    });
    this.physics.add.overlap(this.player, this.jksoldierBullets, (_player, bullet) => {
      bullet?.destroy();
      this.queuePlayerDeath();
    });

    this.spawnEnemies(openCells);
    this.physics.add.collider(
      this.enemies,
      this.solidWalls,
      (enemy) => this.turnEnemy(enemy),
      (enemy) => !enemy.staticObstacle && (enemy.enemyType !== "drone" || enemy.droneMode !== "air"),
    );
    this.physics.add.collider(
      this.enemies,
      this.breakableWalls,
      (enemy, wall) => this.enemyTouchBreakableWall(enemy, wall),
      (enemy) => !enemy.staticObstacle && enemy.enemyType !== "ghost" && (enemy.enemyType !== "drone" || enemy.droneMode !== "air"),
    );
    this.physics.add.collider(
      this.enemies,
      this.bombs,
      (enemy) => this.turnEnemy(enemy),
      (enemy) => !enemy.staticObstacle && enemy.enemyType !== "pakunman" && (enemy.enemyType !== "drone" || enemy.droneMode !== "air"),
    );
    this.physics.add.overlap(this.enemies, this.bombs, (enemy, bomb) =>
      this.enemyTouchBomb(enemy, bomb),
    );
    this.physics.add.overlap(this.enemies, this.flames, (enemy, flame) =>
      this.enemyTouchFlame(enemy, flame),
    );
    this.physics.add.collider(this.shells, this.solidWalls, (shell) =>
      this.explodeJkTankShell(shell),
    );
    this.physics.add.collider(this.shells, this.breakableWalls, (shell) =>
      this.explodeJkTankShell(shell),
    );
    this.physics.add.overlap(this.shells, this.bombs, (shell, bomb) =>
      this.jkTankShellTouchBomb(shell, bomb),
    );
    this.physics.add.collider(this.droneBullets, this.solidWalls, (bullet) =>
      this.destroyDroneBullet(bullet),
    );
    this.physics.add.collider(this.droneBullets, this.breakableWalls, (bullet) =>
      this.destroyDroneBullet(bullet),
    );
    this.physics.add.overlap(this.droneBullets, this.bombs, (bullet, bomb) =>
      this.droneBulletTouchBomb(bullet, bomb),
    );
    this.physics.add.collider(this.jksoldierBullets, this.solidWalls, (bullet) =>
      this.destroyJkSoldierBullet(bullet),
    );
    this.physics.add.collider(this.jksoldierBullets, this.breakableWalls, (bullet) =>
      this.destroyJkSoldierBullet(bullet),
    );
  }

  spawnEnemies(openCells) {
    const cells = openCells.filter(
      ({ col, row }) => Math.abs(col - 1) + Math.abs(row - 1) >= 7,
    );
    for (let i = cells.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.random() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }

    this.stageConfig.enemies.forEach((count, typeIndex) => {
      const type = ENEMY_TYPES[typeIndex];
      for (let i = 0; i < count && cells.length > 0; i += 1) {
        const candidateIndex = this.findEnemySpawnCellIndex(cells, type);
        if (candidateIndex < 0) break;
        const [cell] = cells.splice(candidateIndex, 1);
        const enemy = this.enemies.create(
          cell.col * TILE + TILE / 2,
          HUD_HEIGHT + cell.row * TILE + TILE / 2,
          this.enemyTextureKey(type),
        );
        enemy.enemyId = this.nextEnemyId;
        this.nextEnemyId += 1;
        enemy.enemyType = type;
        enemy.maxHealth =
          type === "castle"
            ? 5
            : type === "teutonic"
              ? 3
              : type === "pakunman" || type === "chevalier" || type === "jktank" || type === "guardbot" || type === "hq"
                ? 2
                : 1;
        enemy.health = enemy.maxHealth;
        enemy.moveSpeed =
          type === "jksoldier" || type === "jkfire"
            ? Math.max(36, Math.round((this.stageConfig.speed + 10) * 0.5))
            : type === "jktank"
              ? Math.max(72, this.stageConfig.speed + 10)
            : type === "hq"
              ? Math.max(64, Math.round(this.stageConfig.speed * 0.72))
              : type === "karambit"
                ? Math.max(70, this.stageConfig.speed + 4)
              : type === "teutonic"
                ? Math.max(42, Math.round(this.stageConfig.speed * 0.48))
              : type === "guardbot"
                ? Math.max(58, Math.round(this.stageConfig.speed * 0.62))
              : type === "sparkrover"
                ? Math.max(120, this.stageConfig.speed + 18)
              : type === "changebot"
                ? Math.max(42, Math.round(this.stageConfig.speed * 0.46))
              : type === "escapebot"
                ? Math.max(66, Math.round(this.stageConfig.speed * 0.72))
              : type === "crab"
                ? this.stageConfig.speed
              : type === "pikachu"
                ? Math.max(42, Math.round(this.stageConfig.speed * 0.62))
                : type === "bubble"
                  ? Math.max(52, Math.round(this.stageConfig.speed * 0.82))
                  : type === "shell"
                    ? Math.max(60, Math.round(this.stageConfig.speed * 0.78))
                    : type === "drone"
                      ? Math.max(72, Math.round(this.stageConfig.speed * 0.72))
                  : this.stageConfig.speed + Math.min(typeIndex, 3) * 7;
        enemy.baseMoveSpeed = enemy.moveSpeed;
        enemy.moveDirection = { x: 0, y: 0 };
        enemy.lastCenterKey = cellKey(cell.col, cell.row);
        enemy.lastMoveX = enemy.x;
        enemy.lastMoveY = enemy.y;
        enemy.stuckSince = this.time.now;
        enemy.pakunmanTurnsUntilChange = type === "pakunman" || type === "jksoldier" || type === "jktank" || type === "jkfire" || type === "hq" ? 2 + Math.floor(this.random() * 2) : 0;
        enemy.pakunmanBaseScale = 1;
        enemy.pendingTurn = false;
        enemy.nextRetryAt = 0;
        enemy.nextBakudasoAt = type === "bakudaso" ? this.time.now + 6500 + this.random() * 1000 : 0;
        enemy.bakudasoBombMode = false;
        enemy.bakudasoExploding = false;
        enemy.chargingUntil = 0;
        enemy.hitCooldownUntil = 0;
        enemy.kedamaBurning = false;
        enemy.kedamaExploding = false;
        enemy.tepodonMode = null;
        enemy.tepodonTurned = false;
        enemy.tepodonExploding = false;
        enemy.jktankMode = null;
        enemy.jktankNextFireAt = 0;
        enemy.jktankFireEvent = null;
        enemy.jktankTurnEvent = null;
        enemy.hqNextSummonAt = type === "hq" ? this.time.now + 1800 : 0;
        enemy.ghostTurnsUntilRandom = type === "ghost" ? 2 + Math.floor(this.random() * 2) : 0;
        enemy.jksoldierFootstepEvent = null;
        enemy.jksoldierFireMode = null;
        enemy.jksoldierFireEvent = null;
        enemy.jksoldierResumeEvent = null;
        enemy.jksoldierNextFireAt = 0;
        enemy.jkfireBreathing = false;
        enemy.jkfireBreathUntil = 0;
        enemy.jkfireNextBreathAt = type === "jkfire" ? this.time.now + 1800 + this.random() * 1600 : 0;
        enemy.jkfireNextFlameAt = 0;
        enemy.jkfireFlames = [];
        enemy.pikachuMode = null;
        enemy.pikachuSparkEvent = null;
        enemy.pikachuNextSparkAt = type === "pikachu" ? this.time.now + 2400 + this.random() * 1800 : 0;
        enemy.bubbleSplit = false;
        enemy.shellAwake = type !== "shell";
        enemy.shellWaking = false;
        enemy.shellWakeEvent = null;
        enemy.droneMode = type === "drone" ? "air" : null;
        enemy.droneNextModeAt = type === "drone" ? this.time.now + DRONE_AIR_DURATION + this.random() * 1800 : 0;
        enemy.droneNextFireAt = 0;
        enemy.droneAnimFrame = 0;
        enemy.guardBotMode = null;
        enemy.guardBotFireEvent = null;
        enemy.guardBotResumeEvent = null;
        enemy.guardBotNextFireAt = type === "guardbot" ? this.time.now + 1200 + this.random() * 900 : 0;
        enemy.changeBotMode = "slow";
        enemy.changeBotTransformEvent = null;
        enemy.changeBotFastSpeed = Math.max(135, this.stageConfig.speed + 42);
        enemy.escapeBotSplitUsed = false;
        enemy.nonDefeatable = type === "watchtower";
        enemy.staticObstacle = type === "watchtower" || type === "castle";
        enemy.castleSummonEvent = null;
        enemy.castleSummonedCount = 0;
        enemy.teutonicBreakEvent = null;
        if (type === "jksoldier") {
          enemy.setDisplaySize(JK_SOLDIER_DISPLAY.width, JK_SOLDIER_DISPLAY.height);
          enemy.body.setSize(JK_SOLDIER_BODY.width, JK_SOLDIER_BODY.height, false);
          enemy.body.setOffset(JK_SOLDIER_BODY.offsetX, JK_SOLDIER_BODY.offsetY);
        } else if (type === "jkfire") {
          this.playJkFireWalk(enemy, { x: 0, y: 1 });
        } else if (type === "jktank") {
          this.applyJkTankFacing(enemy, { x: 0, y: 1 });
        } else if (type === "hq") {
          enemy.body.setSize(28, 24, true);
        } else if (type === "bubble") {
          enemy.body.setCircle(11, 11, 11);
          enemy.setAlpha(0.86);
        } else if (type === "shell") {
          enemy.body.setSize(34, 34, true);
          enemy.setDepth(3);
        } else if (type === "drone") {
          enemy.setTexture("enemy-drone-air-1");
          enemy.body.setCircle(11, 11, 11);
          enemy.setDepth(6);
        } else if (type === "watchtower") {
          this.setupWatchtower(enemy, cell.col, cell.row);
        } else if (type === "castle") {
          this.setupCastle(enemy, cell.col, cell.row);
        } else if (type === "teutonic") {
          enemy.body.setCircle(12, 10, 11);
        } else if (type === "karambit") {
          enemy.body.setCircle(11, 11, 13);
        } else if (type === "guardbot") {
          enemy.body.setSize(24, 26, true);
        } else if (type === "sparkrover") {
          enemy.body.setCircle(10, 12, 14);
        } else if (type === "changebot") {
          enemy.body.setSize(22, 24, true);
        } else if (type === "escapebot") {
          enemy.body.setCircle(11, 11, 12);
        } else {
          enemy.body.setCircle(12, 10, 11);
        }
        enemy.setDepth(type === "watchtower" ? 4 : type === "castle" ? 4 : type === "shell" && !enemy.shellAwake ? 3 : type === "ghost" ? 4 : 5);
        if (type === "ghost") enemy.setAlpha(0.82);
        if (type === "shell" || type === "watchtower" || type === "castle") {
          enemy.setVelocity(0, 0);
        } else {
          this.chooseEnemyDirection(enemy, cell.col, cell.row);
        }
      }
    });
  }

  enemyTextureKey(type) {
    if (type === "jksoldier") return "enemy-jksoldier";
    if (type === "jktank") return "enemy-jktank-front";
    if (type === "jkfire") return "enemy-jkfire-front-1";
    if (type === "shell") return this.tileTexture("breakable");
    if (type === "castle") return "enemy-castle";
    if (type === "watchtower") return "enemy-watchtower";
    return `enemy-${type}`;
  }

  setupWatchtower(enemy, col, row) {
    const footprint = this.enemyFootprintCells("watchtower", col, row);
    this.clearBreakablesForEnemyFootprint(footprint);
    enemy.setTexture("enemy-watchtower");
    enemy.setDisplaySize(TILE, TILE * 2);
    enemy.body.setSize(WATCHTOWER_BODY.width, WATCHTOWER_BODY.height, false);
    enemy.body.setOffset((TILE - WATCHTOWER_BODY.width) / 2, TILE * 2 - WATCHTOWER_BODY.height - 2);
    enemy.body.immovable = true;
    enemy.watchCol = col;
    enemy.watchRow = row;
    this.watchtowers.push(enemy);
    this.registerEnemyBlockCells(enemy, [{ col, row }]);
  }

  setupCastle(enemy, col, row) {
    const footprint = this.enemyFootprintCells("castle", col, row);
    this.clearBreakablesForEnemyFootprint(footprint);
    enemy.setTexture("enemy-castle");
    enemy.setDisplaySize(TILE * 3, TILE * 3);
    enemy.body.setSize(CASTLE_BODY.width, CASTLE_BODY.height, false);
    enemy.body.setOffset(0, 0);
    enemy.body.immovable = true;
    enemy.castleCol = col;
    enemy.castleRow = row;
    this.castles.push(enemy);
    this.registerEnemyBlockCells(enemy, footprint);
    enemy.castleSummonEvent = this.time.addEvent({
      delay: CASTLE_SUMMON_INTERVAL,
      loop: true,
      callback: () => this.summonKarambitFromCastle(enemy),
    });
  }

  summonKarambitFromCastle(castle) {
    if (!castle?.active || castle.dying) return;
    const activeSummons = this.enemies
      .getChildren()
      .filter((enemy) => enemy?.active && enemy.summonedByCastleId === castle.enemyId).length;
    if (activeSummons >= CASTLE_MAX_KARAMBITS) return;

    const origins = [
      { col: castle.castleCol, row: castle.castleRow + 2 },
      { col: castle.castleCol - 2, row: castle.castleRow },
      { col: castle.castleCol + 2, row: castle.castleRow },
      { col: castle.castleCol, row: castle.castleRow - 2 },
    ];
    const candidates = origins
      .flatMap((origin) => [
        origin,
        { col: origin.col + 1, row: origin.row },
        { col: origin.col - 1, row: origin.row },
        { col: origin.col, row: origin.row + 1 },
        { col: origin.col, row: origin.row - 1 },
      ])
      .filter(({ col, row }) => this.isEnemySpawnCellUsable("karambit", col, row));
    if (candidates.length === 0) return;
    const cell = candidates[Math.floor(this.random() * candidates.length)];
    const karambit = this.enemies.create(
      cell.col * TILE + TILE / 2,
      HUD_HEIGHT + cell.row * TILE + TILE / 2,
      "enemy-karambit",
    );
    this.initializeSummonedKarambit(karambit, cell, castle.enemyId);
  }

  initializeSummonedKarambit(enemy, cell, castleId) {
    enemy.enemyId = this.nextEnemyId;
    this.nextEnemyId += 1;
    enemy.enemyType = "karambit";
    enemy.summonedByCastleId = castleId;
    enemy.maxHealth = 1;
    enemy.health = 1;
    enemy.moveSpeed = Math.max(70, this.stageConfig.speed + 4);
    enemy.baseMoveSpeed = enemy.moveSpeed;
    enemy.moveDirection = { x: 0, y: 0 };
    enemy.lastCenterKey = cellKey(cell.col, cell.row);
    enemy.lastMoveX = enemy.x;
    enemy.lastMoveY = enemy.y;
    enemy.stuckSince = this.time.now;
    enemy.pendingTurn = false;
    enemy.nextRetryAt = 0;
    enemy.hitCooldownUntil = this.time.now + ENEMY_HIT_COOLDOWN;
    enemy.body.setCircle(11, 11, 13);
    enemy.setDepth(5);
    this.chooseEnemyDirection(enemy, cell.col, cell.row, true);
    this.updateHud();
  }

  updateHq(enemy, time) {
    if (!enemy?.active || enemy.dying || enemy.jktankTurnEvent) return;
    if (time < (enemy.hqNextSummonAt ?? 0)) return;
    enemy.hqNextSummonAt = time + HQ_SUMMON_INTERVAL;
    this.summonJkSoldierFromHq(enemy);
  }

  summonJkSoldierFromHq(hq) {
    if (!hq?.active || hq.dying) return;
    const activeJkSoldiers = this.enemies
      .getChildren()
      .filter((enemy) => enemy?.active && !enemy.dying && enemy.enemyType === "jksoldier").length;
    if (activeJkSoldiers >= HQ_MAX_JK_SOLDIERS) return;

    const hqCol = Phaser.Math.Clamp(Math.round((hq.x - TILE / 2) / TILE), 1, COLS - 2);
    const hqRow = Phaser.Math.Clamp(Math.round((hq.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const candidates = [
      { col: hqCol + 1, row: hqRow },
      { col: hqCol - 1, row: hqRow },
      { col: hqCol, row: hqRow + 1 },
      { col: hqCol, row: hqRow - 1 },
      { col: hqCol + 1, row: hqRow + 1 },
      { col: hqCol - 1, row: hqRow + 1 },
      { col: hqCol + 1, row: hqRow - 1 },
      { col: hqCol - 1, row: hqRow - 1 },
    ].filter(({ col, row }) => this.isEnemySpawnCellUsable("jksoldier", col, row));
    if (candidates.length === 0) return;
    const cell = candidates[Math.floor(this.random() * candidates.length)];
    const soldier = this.enemies.create(
      cell.col * TILE + TILE / 2,
      HUD_HEIGHT + cell.row * TILE + TILE / 2,
      "enemy-jksoldier",
    );
    this.initializeSummonedJkSoldier(soldier, cell, hq.enemyId);
    hq.setTint(0xbfd99a);
    this.time.delayedCall(160, () => {
      if (hq?.active) hq.clearTint();
    });
  }

  initializeSummonedJkSoldier(enemy, cell, hqId) {
    enemy.enemyId = this.nextEnemyId;
    this.nextEnemyId += 1;
    enemy.enemyType = "jksoldier";
    enemy.summonedByHqId = hqId;
    enemy.maxHealth = 1;
    enemy.health = 1;
    enemy.moveSpeed = Math.max(36, Math.round((this.stageConfig.speed + 10) * 0.5));
    enemy.baseMoveSpeed = enemy.moveSpeed;
    enemy.moveDirection = { x: 0, y: 0 };
    enemy.lastCenterKey = cellKey(cell.col, cell.row);
    enemy.lastMoveX = enemy.x;
    enemy.lastMoveY = enemy.y;
    enemy.stuckSince = this.time.now;
    enemy.pakunmanTurnsUntilChange = 2 + Math.floor(this.random() * 2);
    enemy.pakunmanBaseScale = 1;
    enemy.pendingTurn = false;
    enemy.nextRetryAt = 0;
    enemy.hitCooldownUntil = this.time.now + ENEMY_HIT_COOLDOWN;
    enemy.jksoldierFootstepEvent = null;
    enemy.jksoldierFireMode = null;
    enemy.jksoldierFireEvent = null;
    enemy.jksoldierResumeEvent = null;
    enemy.jksoldierNextFireAt = 0;
    enemy.setDisplaySize(JK_SOLDIER_DISPLAY.width, JK_SOLDIER_DISPLAY.height);
    enemy.body.setSize(JK_SOLDIER_BODY.width, JK_SOLDIER_BODY.height, false);
    enemy.body.setOffset(JK_SOLDIER_BODY.offsetX, JK_SOLDIER_BODY.offsetY);
    enemy.setDepth(5);
    this.chooseEnemyDirection(enemy, cell.col, cell.row, true);
    this.updateHud();
  }

  findEnemySpawnCellIndex(cells, type) {
    const candidates = cells
      .map((cell, index) => ({ ...cell, index }))
      .filter(
        ({ col, row }) =>
          this.isEnemySpawnCellUsable(type, col, row) &&
          (type === "castle" ||
            type === "watchtower" ||
            this.availableEnemyDirections({ enemyType: type }, col, row).length > 0),
      );
    if (candidates.length === 0) return -1;
    if (this.stageIndex === 8 && type === "jksoldier") {
      const spawnedJkSoldiers = this.enemies
        .getChildren()
        .filter((enemy) => enemy?.active && enemy.enemyType === "jksoldier").length;
      const targets = [
        { col: 4, row: 3 },
        { col: 11, row: 3 },
        { col: 4, row: 9 },
        { col: 11, row: 9 },
      ];
      const target = targets[Math.min(spawnedJkSoldiers, targets.length - 1)];
      return candidates.sort(
        (a, b) =>
          Math.abs(a.col - target.col) + Math.abs(a.row - target.row) -
            (Math.abs(b.col - target.col) + Math.abs(b.row - target.row)),
      )[0].index;
    }
    if (type !== "jksoldier" && type !== "jktank" && type !== "jkfire") return candidates[0].index;
    const crowding = (cell) => {
      let score = 0;
      for (let row = cell.row - 1; row <= cell.row + 1; row += 1) {
        for (let col = cell.col - 1; col <= cell.col + 1; col += 1) {
          if (col === cell.col && row === cell.row) continue;
          const key = cellKey(col, row);
          if (this.solidCells.has(key)) score += 2;
          if (this.breakableByCell.has(key)) score += 1;
        }
      }
      return score;
    };
    return candidates.sort(
      (a, b) =>
        crowding(a) - crowding(b) ||
        Math.abs(a.col - COLS / 2) + Math.abs(a.row - ROWS / 2) -
          (Math.abs(b.col - COLS / 2) + Math.abs(b.row - ROWS / 2)),
    )[0].index;
  }

  isEnemySpawnCellUsable(type, col, row) {
    const footprint = this.enemyFootprintCells(type, col, row);
    return footprint.every(({ col: cellCol, row: cellRow }) => {
      const key = cellKey(cellCol, cellRow);
      const inBounds =
        cellCol > 0 &&
        cellCol < COLS - 1 &&
        cellRow > 0 &&
        cellRow < ROWS - 1;
      if (!inBounds || this.bombByCell.has(key) || this.enemyBlockCells.has(key)) return false;
      if ((type === "castle" || type === "watchtower") && this.exitCell && key === cellKey(this.exitCell.col, this.exitCell.row)) {
        return false;
      }
      if (type === "castle" || type === "watchtower") return true;
      return !this.solidCells.has(key) && !this.breakableByCell.has(key);
    });
  }

  enemyFootprintCells(type, col, row) {
    if (type === "castle") {
      return [
        { col: col - 1, row: row - 1 },
        { col, row: row - 1 },
        { col: col + 1, row: row - 1 },
        { col: col - 1, row },
        { col, row },
        { col: col + 1, row },
        { col: col - 1, row: row + 1 },
        { col, row: row + 1 },
        { col: col + 1, row: row + 1 },
      ];
    }
    if (type === "watchtower") {
      return [
        { col, row: row - 1 },
        { col, row },
      ];
    }
    return [{ col, row }];
  }

  registerEnemyBlockCells(owner, cells) {
    owner.blockCells = cells;
    cells.forEach(({ col, row }) => {
      this.enemyBlockCells.set(cellKey(col, row), owner);
    });
  }

  clearBreakablesForEnemyFootprint(cells) {
    cells.forEach(({ col, row }) => {
      const key = cellKey(col, row);
      const wall = this.breakableByCell.get(key);
      if (!wall || (this.exitCell && col === this.exitCell.col && row === this.exitCell.row)) return;
      this.breakableByCell.delete(key);
      wall.destroy();
    });
  }

  unregisterEnemyBlockCells(owner) {
    owner.blockCells?.forEach(({ col, row }) => {
      const key = cellKey(col, row);
      if (this.enemyBlockCells.get(key) === owner) this.enemyBlockCells.delete(key);
    });
    owner.blockCells = [];
  }

  showStageCard() {
    this.gameActive = false;
    this.physics.world.isPaused = true;
    const title = `STAGE ${String(this.stageIndex + 1).padStart(2, "0")}`;
    this.showOverlay(title, `${this.areaForStage().name}\n${this.stageConfig.name}`, "READY", "stage");
    startStageMusic(this.stageIndex);
    this.time.delayedCall(1350, () => this.dismissOverlay());
  }

  showOverlay(title, subtitle, prompt, mode) {
    this.overlay?.destroy();
    this.overlayMode = mode;
    const shade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x07101f, 0.84);
    shade.setInteractive().on("pointerdown", () => {
      if (mode === "start") this.dismissOverlay();
      if (mode === "gameover" || mode === "victory") this.newGame();
    });
    const titleText = this.add
      .text(WIDTH / 2, HEIGHT / 2 - 76, title, {
        ...this.hudStyle(42),
        color: mode === "gameover" ? "#ff4d6d" : "#35d9ff",
        align: "center",
      })
      .setOrigin(0.5);
    const subtitleText = this.add
      .text(WIDTH / 2, HEIGHT / 2, subtitle, {
        ...this.hudStyle(21),
        color: "#ffffff",
        align: "center",
        lineSpacing: 8,
      })
      .setOrigin(0.5);
    const promptText = this.add
      .text(WIDTH / 2, HEIGHT / 2 + 78, prompt, {
        ...this.hudStyle(14),
        color: "#ffb341",
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: promptText,
      alpha: 0.25,
      duration: 560,
      yoyo: true,
      repeat: -1,
    });
    this.overlay = this.add.container(0, 0, [shade, titleText, subtitleText, promptText]).setDepth(50);
  }

  dismissOverlay() {
    if (this.overlay) {
      this.tweens.killTweensOf(this.overlay.list);
      this.overlay.destroy();
      this.overlay = null;
    }
    this.overlayMode = null;
    this.physics.world.isPaused = false;
    this.gameActive = true;
    resumeStageAreaMusic(this.stageIndex);
  }

  update(time, delta) {
    if (this.playerDeathPending) {
      this.resolvePlayerDeath(time);
      return;
    }
    if (this.deathRestartAt) {
      if (time >= this.deathRestartAt) this.finishPlayerDeath();
      return;
    }
    if (this.nextStageAt) {
      if (time >= this.nextStageAt) this.showUpgradeShop();
      return;
    }
    if (touchState.bombQueued) {
      touchState.bombQueued = false;
      this.placeBomb();
    }
    if (!this.gameActive || this.isPaused || !this.player?.active) return;
    this.updatePlayer();
    this.updateEnemies(time, delta);
    this.updateBombCollision();
    this.checkExit();
  }

  updatePlayer() {
    const left = this.cursors.left.isDown || this.keys.A.isDown || touchState.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || touchState.right;
    const up = this.cursors.up.isDown || this.keys.W.isDown || touchState.up;
    const down = this.cursors.down.isDown || this.keys.S.isDown || touchState.down;
    const speed = 132 + this.speedLevel * 12;
    let vx = 0;
    let vy = 0;

    if (left) vx = -speed;
    else if (right) vx = speed;
    if (up) vy = -speed;
    else if (down) vy = speed;
    if (vx === 0 && vy === 0) {
      this.playerTurnIntent = null;
      this.player.setVelocity(0, 0);
      return;
    }
    this.updatePlayerTurnIntent(vx, vy);
    const turn = this.consumePlayerTurnIntent(vx, vy, speed);
    if (turn) {
      vx = turn.vx;
      vy = turn.vy;
    }
    if (vx && vy) {
      vx *= 0.707;
      vy *= 0.707;
    } else if (vx !== 0) {
      const row = Phaser.Math.Clamp(
        Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE),
        1,
        ROWS - 2,
      );
      const centerY = HUD_HEIGHT + row * TILE + TILE / 2;
      const offsetY = centerY - this.player.y;
      if (Math.abs(offsetY) <= 13) vy = Phaser.Math.Clamp(offsetY * 10, -96, 96);
    } else if (vy !== 0) {
      const col = Phaser.Math.Clamp(
        Math.round((this.player.x - TILE / 2) / TILE),
        1,
        COLS - 2,
      );
      const centerX = col * TILE + TILE / 2;
      const offsetX = centerX - this.player.x;
      if (Math.abs(offsetX) <= 13) vx = Phaser.Math.Clamp(offsetX * 10, -96, 96);
    }
    if (vx !== 0 || vy !== 0) {
      this.playerFacing = Math.abs(vx) >= Math.abs(vy)
        ? { x: Math.sign(vx), y: 0 }
        : { x: 0, y: Math.sign(vy) };
      this.tryPunchBomb(this.playerFacing);
    }
    this.player.setVelocity(vx, vy);
    if (vx !== 0) this.player.setFlipX(vx < 0);
  }

  updatePlayerTurnIntent(vx, vy) {
    if (vx === 0 && vy === 0) return;
    const axis =
      Math.abs(vx) > Math.abs(vy)
        ? { x: Math.sign(vx), y: 0 }
        : { x: 0, y: Math.sign(vy) };
    this.playerTurnIntent = {
      ...axis,
      until: this.time.now + 180,
    };
  }

  consumePlayerTurnIntent(vx, vy, speed) {
    const intent = this.playerTurnIntent;
    if (!intent || this.time.now > intent.until) return null;

    const col = Phaser.Math.Clamp(
      Math.round((this.player.x - TILE / 2) / TILE),
      1,
      COLS - 2,
    );
    const row = Phaser.Math.Clamp(
      Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE),
      1,
      ROWS - 2,
    );
    const centerX = col * TILE + TILE / 2;
    const centerY = HUD_HEIGHT + row * TILE + TILE / 2;
    const offsetX = centerX - this.player.x;
    const offsetY = centerY - this.player.y;
    const nextKey = cellKey(col + intent.x, row + intent.y);
    const blocked =
      this.solidCells.has(nextKey) ||
      this.enemyBlockCells.has(nextKey) ||
      (this.breakableByCell.has(nextKey) && (!this.wallPass || this.breakableByCell.get(nextKey)?.burning)) ||
      this.bombByCell.get(nextKey)?.ownerClear;
    if (blocked) return null;

    if (intent.x !== 0 && Math.abs(offsetY) <= 8) {
      this.player.y = centerY;
      return { vx: intent.x * speed, vy: 0 };
    }
    if (intent.y !== 0 && Math.abs(offsetX) <= 8) {
      this.player.x = centerX;
      return { vx: 0, vy: intent.y * speed };
    }
    return null;
  }

  updateEnemies(time, delta) {
    this.updateWatchtowerAlert();
    const centerTolerance = Math.max(2, (this.stageConfig.speed * delta) / 1000 + 0.8);
    this.enemies.children.iterate((enemy) => {
      if (!enemy?.active || enemy.dying) return;
      if (enemy.staticObstacle) {
        enemy.setVelocity(0, 0);
        return;
      }
      if (enemy.enemyType === "teutonic" && enemy.teutonicBreakEvent) return;
      if (enemy.enemyType === "shell" && this.updateShell(enemy, time)) return;
      if (enemy.enemyType === "drone" && this.updateDrone(enemy, time)) return;
      if (enemy.enemyType === "guardbot" && this.updateGuardBot(enemy, time)) return;
      if (enemy.enemyType === "changebot" && this.updateChangeBot(enemy, time)) return;
      if (enemy.enemyType === "escapeShooter" && this.updateEscapeShooter(enemy, time)) return;
      if (enemy.enemyType === "jkfire") this.updateJkFireBreath(enemy, time);
      if (enemy.enemyType === "jksoldier" && this.updateJkSoldierFire(enemy, time)) return;
      if (enemy.enemyType === "bakudaso") this.updateBakudaso(enemy, time);
      if (enemy.bakudasoBombMode) return;
      if (enemy.enemyType === "pikachu" && this.updatePikachu(enemy, time)) return;
      if (enemy.enemyType === "tepodon" && this.updateTepodon(enemy, time)) return;
      if (enemy.enemyType === "jktank" && this.updateJkTank(enemy, time)) return;
      if (enemy.enemyType === "hq") this.updateHq(enemy, time);
      if (enemy.enemyType === "chevalier") this.updateChevalier(enemy, time);
      if (enemy.enemyType === "pakunman") this.pakunmanEatNearbyBomb(enemy);
      if (enemy.enemyType === "pakunman") this.animatePakunman(enemy, time);

      const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
      const row = Phaser.Math.Clamp(
        Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE),
        1,
        ROWS - 2,
      );
      const centerX = col * TILE + TILE / 2;
      const centerY = HUD_HEIGHT + row * TILE + TILE / 2;
      const key = cellKey(col, row);

      if (enemy.enemyType === "ghost" && this.recoverStuckGhost(enemy, time, col, row, centerX, centerY)) {
        return;
      }

      if (enemy.pendingTurn) {
        const turnCol = enemy.turnCol ?? col;
        const turnRow = enemy.turnRow ?? row;
        enemy.setPosition(
          turnCol * TILE + TILE / 2,
          HUD_HEIGHT + turnRow * TILE + TILE / 2,
        );
        enemy.pendingTurn = false;
        enemy.turnCol = null;
        enemy.turnRow = null;
        enemy.lastCenterKey = cellKey(turnCol, turnRow);
        this.chooseEnemyDirection(enemy, turnCol, turnRow);
        return;
      }

      if ((enemy.enemyType === "jksoldier" || enemy.enemyType === "jkfire") && enemy.jksoldierFootstepEvent) return;
      if ((enemy.enemyType === "jktank" || enemy.enemyType === "hq") && enemy.jktankTurnEvent) return;

      if (
        enemy.moveDirection.x === 0 &&
        enemy.moveDirection.y === 0 &&
        time >= enemy.nextRetryAt
      ) {
        enemy.setPosition(centerX, centerY);
        this.chooseEnemyDirection(enemy, col, row);
        return;
      }

      const nearCenter =
        Math.abs(enemy.x - centerX) <= centerTolerance &&
        Math.abs(enemy.y - centerY) <= centerTolerance;
      if (nearCenter && enemy.lastCenterKey !== key) {
        enemy.setPosition(centerX, centerY);
        enemy.lastCenterKey = key;
        this.chooseEnemyDirection(enemy, col, row);
      }
    });
  }

  recoverStuckGhost(enemy, time, col, row, centerX, centerY) {
    const moved = Phaser.Math.Distance.Between(
      enemy.x,
      enemy.y,
      enemy.lastMoveX ?? enemy.x,
      enemy.lastMoveY ?? enemy.y,
    );
    if (moved > 1.4) {
      enemy.lastMoveX = enemy.x;
      enemy.lastMoveY = enemy.y;
      enemy.stuckSince = time;
      return false;
    }
    if (time - (enemy.stuckSince ?? time) < 520) return false;

    enemy.setPosition(centerX, centerY);
    enemy.pendingTurn = false;
    enemy.turnCol = null;
    enemy.turnRow = null;
    enemy.lastCenterKey = cellKey(col, row);
    enemy.lastMoveX = enemy.x;
    enemy.lastMoveY = enemy.y;
    enemy.stuckSince = time;
    this.chooseEnemyDirection(enemy, col, row, true);
    return true;
  }

  availableEnemyDirections(enemy, col, row) {
    return [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ].filter(({ x, y }) => {
      const nextCol = col + x;
      const nextRow = row + y;
      const key = cellKey(nextCol, nextRow);
      if (enemy.enemyType === "drone" && enemy.droneMode === "air") {
        return nextCol > 0 && nextCol < COLS - 1 && nextRow > 0 && nextRow < ROWS - 1;
      }
      if (this.solidCells.has(key)) return false;
      if (this.enemyBlockCells.has(key)) return false;
      if (this.bombByCell.has(key) && enemy.enemyType !== "pakunman") return false;
      const wall = this.breakableByCell.get(key);
      if (wall?.burning && enemy.enemyType !== "ghost") return false;
      if (enemy.enemyType === "teutonic") return true;
      return enemy.enemyType === "ghost" || !wall;
    });
  }

  updateWatchtowerAlert() {
    if (!this.watchtowers?.length || !this.player?.active) {
      this.watchtowerAlertActive = false;
      return;
    }
    const activeTowers = this.watchtowers.filter((tower) => tower?.active);
    const alerted = activeTowers.some(
      (tower) => Phaser.Math.Distance.Between(tower.x, tower.y - TILE * 0.5, this.player.x, this.player.y) <= WATCHTOWER_ALERT_RADIUS,
    );
    this.watchtowerAlertActive = alerted;
    activeTowers.forEach((tower) => {
      tower.setTexture(alerted ? "enemy-watchtower-alert" : "enemy-watchtower");
    });
    if (!this.watchtowerAlertGraphics) {
      this.watchtowerAlertGraphics = this.add.graphics().setDepth(3);
    }
    this.watchtowerAlertGraphics.clear();
    activeTowers.forEach((tower) => {
      const cx = tower.x;
      const cy = tower.y - TILE * 0.5;
      const segments = 40;
      this.watchtowerAlertGraphics.lineStyle(2, alerted ? 0xff4d4d : 0xaa2a2a, alerted ? 0.72 : 0.38);
      for (let i = 0; i < segments; i += 2) {
        const a0 = (Math.PI * 2 * i) / segments;
        const a1 = (Math.PI * 2 * (i + 1)) / segments;
        this.watchtowerAlertGraphics.beginPath();
        this.watchtowerAlertGraphics.arc(cx, cy, WATCHTOWER_ALERT_RADIUS, a0, a1);
        this.watchtowerAlertGraphics.strokePath();
      }
    });
  }

  chooseEnemyDirection(enemy, col, row, forceTurn = false) {
    const available = this.availableEnemyDirections(enemy, col, row);
    if (available.length === 0) {
      enemy.moveDirection = { x: 0, y: 0 };
      enemy.setVelocity(0, 0);
      enemy.nextRetryAt = this.time.now + 300;
      return;
    }

    const canContinueForward = available.some(
      (direction) =>
        direction.x === enemy.moveDirection.x && direction.y === enemy.moveDirection.y,
    );
    if ((enemy.enemyType === "wander" || enemy.enemyType === "crab" || enemy.enemyType === "pikachu" || enemy.enemyType === "bubble" || enemy.enemyType === "shell" || enemy.enemyType === "sparkrover" || (enemy.enemyType === "drone" && enemy.droneMode === "air")) && canContinueForward) {
      enemy.nextRetryAt = 0;
      enemy.setVelocity(
        enemy.moveDirection.x * enemy.moveSpeed,
        enemy.moveDirection.y * enemy.moveSpeed,
      );
      return;
    }

    let ghostForceRandomTurn = false;
    if (enemy.enemyType === "ghost" && canContinueForward && !forceTurn) {
      enemy.ghostTurnsUntilRandom = Math.max(0, (enemy.ghostTurnsUntilRandom ?? 2) - 1);
      if (enemy.ghostTurnsUntilRandom > 0) {
        enemy.nextRetryAt = 0;
        enemy.setVelocity(
          enemy.moveDirection.x * enemy.moveSpeed,
          enemy.moveDirection.y * enemy.moveSpeed,
        );
        return;
      }
      enemy.ghostTurnsUntilRandom = 3 + Math.floor(this.random() * 2);
      ghostForceRandomTurn = true;
    }

    const reverse = {
      x: -enemy.moveDirection.x,
      y: -enemy.moveDirection.y,
    };
    const forwardChoices = available.filter(
      (direction) => direction.x !== reverse.x || direction.y !== reverse.y,
    );
    const choices = forwardChoices.length > 0 ? forwardChoices : available;
    const bombTarget = enemy.enemyType === "pakunman" ? this.nearestBombCell(col, row) : null;
    const shouldChase =
      this.watchtowerAlertActive ||
      enemy.enemyType === "chaser" ||
      enemy.enemyType === "teutonic" ||
      enemy.enemyType === "guardbot" ||
      (enemy.enemyType === "changebot" && enemy.changeBotMode === "fast") ||
      enemy.enemyType === "escapeHunter" ||
      Boolean(bombTarget) ||
      (enemy.enemyType === "kedama" && enemy.kedamaBurning);

    let direction;
    if (shouldChase) {
      const playerCol = bombTarget?.col ?? Math.floor(this.player.x / TILE);
      const playerRow = bombTarget?.row ?? Math.floor((this.player.y - HUD_HEIGHT) / TILE);
      const bestDistance = Math.min(
        ...choices.map(
          (candidate) =>
            Math.abs(playerCol - (col + candidate.x)) +
            Math.abs(playerRow - (row + candidate.y)),
        ),
      );
      const bestChoices = choices.filter(
        (candidate) =>
          Math.abs(playerCol - (col + candidate.x)) +
            Math.abs(playerRow - (row + candidate.y)) ===
          bestDistance,
      );
      direction = bestChoices[Math.floor(this.random() * bestChoices.length)];
    } else if ((enemy.enemyType === "pakunman" || enemy.enemyType === "jksoldier" || enemy.enemyType === "jktank" || enemy.enemyType === "jkfire" || enemy.enemyType === "hq") && canContinueForward && !forceTurn) {
      enemy.pakunmanTurnsUntilChange = Math.max(0, (enemy.pakunmanTurnsUntilChange ?? 2) - 1);
      if (enemy.pakunmanTurnsUntilChange > 0) {
        direction = enemy.moveDirection;
      } else {
        const turnChoices = choices.filter(
          (candidate) =>
            candidate.x !== enemy.moveDirection.x || candidate.y !== enemy.moveDirection.y,
        );
        const pakunmanChoices = turnChoices.length > 0 ? turnChoices : choices;
        direction = pakunmanChoices[Math.floor(this.random() * pakunmanChoices.length)];
        enemy.pakunmanTurnsUntilChange = 2 + Math.floor(this.random() * 2);
      }
    } else {
      const ghostChoices =
        ghostForceRandomTurn
          ? choices.filter(
              (candidate) =>
                candidate.x !== enemy.moveDirection.x || candidate.y !== enemy.moveDirection.y,
            )
          : choices;
      const randomChoices = ghostChoices.length > 0 ? ghostChoices : choices;
      direction = randomChoices[Math.floor(this.random() * randomChoices.length)];
    }

    const previousDirection = enemy.moveDirection ?? { x: 0, y: 0 };
    const directionChanged =
      previousDirection.x !== 0 || previousDirection.y !== 0
        ? previousDirection.x !== direction.x || previousDirection.y !== direction.y
        : false;
    enemy.moveDirection = direction;
    enemy.nextRetryAt = 0;
    if ((enemy.enemyType === "jksoldier" || enemy.enemyType === "jkfire") && directionChanged) {
      this.pauseJkSoldierBeforeTurn(enemy, direction);
      return;
    }
    if ((enemy.enemyType === "jktank" || enemy.enemyType === "hq") && directionChanged) {
      this.pauseJkTankBeforeTurn(enemy, direction);
      return;
    }
    enemy.setVelocity(direction.x * enemy.moveSpeed, direction.y * enemy.moveSpeed);
    if (enemy.enemyType === "tepodon") this.rotateTepodon(enemy, direction);
    if (enemy.enemyType === "pakunman") this.rotatePakunman(enemy, direction);
    if (enemy.enemyType === "jksoldier") this.playJkSoldierWalk(enemy, direction);
    if (enemy.enemyType === "jkfire") this.playJkFireWalk(enemy, direction);
    if (enemy.enemyType === "jktank") this.applyJkTankFacing(enemy, direction);
  }

  pauseJkSoldierBeforeTurn(enemy, direction) {
    enemy.setVelocity(0, 0);
    if (enemy.enemyType === "jkfire") this.playJkFireWalk(enemy, direction);
    else this.playJkSoldierWalk(enemy, direction);
    enemy.jksoldierFootstepEvent?.remove(false);
    enemy.jksoldierFootstepEvent = this.time.delayedCall(500, () => {
      if (!enemy?.active || enemy.dying) return;
      enemy.jksoldierFootstepEvent = null;
      const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
      const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
      const canMove = this.availableEnemyDirections(enemy, col, row).some(
        (candidate) => candidate.x === direction.x && candidate.y === direction.y,
      );
      if (!canMove) {
        this.chooseEnemyDirection(enemy, col, row, true);
        return;
      }
      enemy.setVelocity(direction.x * enemy.moveSpeed, direction.y * enemy.moveSpeed);
      if (enemy.enemyType === "jkfire") this.playJkFireWalk(enemy, direction);
      else this.playJkSoldierWalk(enemy, direction);
    });
  }

  playJkSoldierWalk(enemy, direction) {
    if (!direction) return;
    let key = "jksoldier-down";
    if (direction.x < 0) key = "jksoldier-left";
    else if (direction.x > 0) key = "jksoldier-right";
    else if (direction.y < 0) key = "jksoldier-up";
    enemy.setFlipX(false);
    if (this.anims.exists(key)) enemy.play(key, true);
    else enemy.setTexture("enemy-jksoldier");
    enemy.setScale(1);
    enemy.setDisplaySize(JK_SOLDIER_DISPLAY.width, JK_SOLDIER_DISPLAY.height);
    enemy.body?.setSize(JK_SOLDIER_BODY.width, JK_SOLDIER_BODY.height, false);
    enemy.body?.setOffset(JK_SOLDIER_BODY.offsetX, JK_SOLDIER_BODY.offsetY);
  }

  playJkFireWalk(enemy, direction) {
    if (!direction) return;
    let key = "jkfire-down";
    if (direction.x !== 0) key = "jkfire-side";
    else if (direction.y < 0) key = "jkfire-up";
    enemy.setFlipX(direction.x < 0);
    if (this.anims.exists(key)) enemy.play(key, true);
    else enemy.setTexture(direction.y < 0 ? "enemy-jkfire-back-1" : direction.x !== 0 ? "enemy-jkfire-side-1" : "enemy-jkfire-front-1");
    enemy.setScale(1);
    enemy.setDisplaySize(JK_FIRE_DISPLAY.width, JK_FIRE_DISPLAY.height);
    enemy.body?.setSize(JK_FIRE_BODY.width, JK_FIRE_BODY.height, false);
    enemy.body?.setOffset(JK_FIRE_BODY.offsetX, JK_FIRE_BODY.offsetY);
  }

  pauseJkTankBeforeTurn(enemy, direction) {
    enemy.setVelocity(0, 0);
    enemy.jktankMode = "turning";
    this.applyJkTankFacing(enemy, direction);
    enemy.jktankTurnEvent?.remove(false);
    enemy.jktankTurnEvent = this.time.delayedCall(JKTANK_TURN_WAIT, () => {
      if (!enemy?.active || enemy.dying) return;
      enemy.jktankTurnEvent = null;
      enemy.jktankMode = null;
      const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
      const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
      const canMove = this.availableEnemyDirections(enemy, col, row).some(
        (candidate) => candidate.x === direction.x && candidate.y === direction.y,
      );
      if (!canMove) {
        this.chooseEnemyDirection(enemy, col, row, true);
        return;
      }
      enemy.setVelocity(direction.x * enemy.moveSpeed, direction.y * enemy.moveSpeed);
      this.applyJkTankFacing(enemy, direction);
    });
  }

  updateJkSoldierFire(enemy, time) {
    if (enemy.jksoldierFireMode === "firing") return true;
    if (enemy.jksoldierFootstepEvent) return false;
    if (time < (enemy.jksoldierNextFireAt ?? 0)) return false;
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    if (!this.jkSoldierSeesPlayer(enemy, direction)) return false;
    this.armJkSoldierShot(enemy, direction);
    return true;
  }

  jkSoldierSeesPlayer(enemy, direction) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    if (direction.x !== 0) {
      if (playerRow !== enemyRow || Math.sign(playerCol - enemyCol) !== direction.x) return false;
    } else if (direction.y !== 0) {
      if (playerCol !== enemyCol || Math.sign(playerRow - enemyRow) !== direction.y) return false;
    } else {
      return false;
    }

    let col = enemyCol + direction.x;
    let row = enemyRow + direction.y;
    while (col > 0 && col < COLS - 1 && row > 0 && row < ROWS - 1) {
      const key = cellKey(col, row);
      if (
        this.solidCells.has(key) ||
        this.breakableByCell.has(key) ||
        this.bombByCell.has(key) ||
        this.enemyBlockCells.has(key)
      ) return false;
      if (col === playerCol && row === playerRow) return true;
      col += direction.x;
      row += direction.y;
    }
    return false;
  }

  armJkSoldierShot(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.jksoldierFireMode === "firing") return;
    enemy.jksoldierFireMode = "firing";
    enemy.setVelocity(0, 0);
    enemy.anims?.stop();
    enemy.jksoldierFootstepEvent?.remove(false);
    enemy.jksoldierFootstepEvent = null;
    enemy.moveDirection = { x: direction.x, y: direction.y };
    this.showJkSoldierFirePose(enemy, direction);
    enemy.jksoldierFireEvent?.remove(false);
    enemy.jksoldierResumeEvent?.remove(false);
    enemy.jksoldierFireEvent = this.time.delayedCall(JK_SOLDIER_FIRE_DELAY, () =>
      this.fireJkSoldierBullet(enemy, direction),
    );
    enemy.jksoldierResumeEvent = this.time.delayedCall(
      JK_SOLDIER_FIRE_DELAY + JK_SOLDIER_FIRE_RECOVER,
      () => this.finishJkSoldierShot(enemy),
    );
  }

  showJkSoldierFirePose(enemy, direction) {
    let body = JK_SOLDIER_BODY;
    if (direction.x !== 0) {
      enemy.setTexture(
        this.textures.exists("enemy-jksoldier-fire-side") ? "enemy-jksoldier-fire-side" : "enemy-jksoldier",
      );
      enemy.setFlipX(direction.x < 0);
      enemy.setDisplaySize(JK_SOLDIER_FIRE_DISPLAY.side.width, JK_SOLDIER_FIRE_DISPLAY.side.height);
      body = JK_SOLDIER_FIRE_SIDE_BODY;
    } else if (direction.y < 0) {
      enemy.setTexture(
        this.textures.exists("enemy-jksoldier-fire-back") ? "enemy-jksoldier-fire-back" : "enemy-jksoldier",
      );
      enemy.setFlipX(false);
      enemy.setDisplaySize(JK_SOLDIER_FIRE_DISPLAY.back.width, JK_SOLDIER_FIRE_DISPLAY.back.height);
    } else {
      enemy.setTexture(
        this.textures.exists("enemy-jksoldier-fire-front") ? "enemy-jksoldier-fire-front" : "enemy-jksoldier",
      );
      enemy.setFlipX(false);
      enemy.setDisplaySize(JK_SOLDIER_FIRE_DISPLAY.front.width, JK_SOLDIER_FIRE_DISPLAY.front.height);
    }
    enemy.body?.setSize(body.width, body.height, false);
    enemy.body?.setOffset(body.offsetX, body.offsetY);
  }

  fireJkSoldierBullet(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "jksoldier") return;
    enemy.jksoldierFireEvent = null;
    const bullet = this.jksoldierBullets.create(
      enemy.x + direction.x * 22,
      enemy.y + direction.y * 22,
      "jksoldier-bullet",
    );
    bullet.body.setCircle(5, 17, 17);
    bullet.setDepth(7);
    bullet.setVelocity(direction.x * JK_SOLDIER_BULLET_SPEED, direction.y * JK_SOLDIER_BULLET_SPEED);
    bullet.setAngle(direction.x > 0 ? 0 : direction.x < 0 ? 180 : direction.y > 0 ? 90 : -90);
  }

  finishJkSoldierShot(enemy) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "jksoldier") return;
    enemy.jksoldierFireMode = null;
    enemy.jksoldierResumeEvent = null;
    enemy.jksoldierNextFireAt = this.time.now + JK_SOLDIER_FIRE_COOLDOWN;
    const direction = enemy.moveDirection ?? { x: 0, y: 1 };
    this.playJkSoldierWalk(enemy, direction);
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const canMove = this.availableEnemyDirections(enemy, col, row).some(
      (candidate) => candidate.x === direction.x && candidate.y === direction.y,
    );
    if (canMove) {
      enemy.setVelocity(direction.x * enemy.moveSpeed, direction.y * enemy.moveSpeed);
    } else {
      this.chooseEnemyDirection(enemy, col, row, true);
    }
  }

  updateJkFireBreath(enemy, time) {
    if (!enemy?.active || enemy.dying) return false;
    if (!enemy.jkfireBreathing && time >= (enemy.jkfireNextBreathAt ?? 0)) {
      enemy.jkfireBreathing = true;
      enemy.jkfireBreathUntil = time + JK_FIRE_BREATH_DURATION;
      enemy.jkfireNextFlameAt = 0;
    }
    if (!enemy.jkfireBreathing) return false;

    if (time >= (enemy.jkfireBreathUntil ?? 0)) {
      enemy.jkfireBreathing = false;
      enemy.jkfireNextBreathAt = time + JK_FIRE_BREATH_COOLDOWN;
      return false;
    }
    if (time < (enemy.jkfireNextFlameAt ?? 0)) return false;

    enemy.jkfireNextFlameAt = time + JK_FIRE_BREATH_INTERVAL;
    this.createJkFireBreath(enemy);
    return false;
  }

  createJkFireBreath(enemy) {
    const direction = enemy.moveDirection ?? { x: 0, y: 1 };
    if (direction.x === 0 && direction.y === 0) return;
    const originCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const originRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    for (let distance = 1; distance <= JK_FIRE_BREATH_RANGE; distance += 1) {
      const col = originCol + direction.x * distance;
      const row = originRow + direction.y * distance;
      const key = cellKey(col, row);
      const enemyBlocker = this.enemyBlockCells.get(key);
      if (enemyBlocker?.enemyType === "castle") {
        const flame = this.createFlame(col, row, enemy, 180);
        enemy.jkfireFlames?.push(flame);
        break;
      }
      if (enemyBlocker?.isCastleRubble || enemyBlocker?.enemyType === "watchtower") break;
      if (this.solidCells.has(key)) break;
      const flame = this.createFlame(col, row, enemy, 180);
      enemy.jkfireFlames?.push(flame);

      const chainedBomb = this.bombByCell.get(key);
      if (chainedBomb) this.time.delayedCall(30, () => this.explodeBomb(chainedBomb));

      const wall = this.breakableByCell.get(key);
      if (wall) {
        this.destroyWall(wall);
        break;
      }
    }
  }

  applyJkTankFacing(enemy, direction) {
    if (!direction) return;
    if (direction.x !== 0) {
      enemy.setTexture("enemy-jktank-side");
      enemy.setFlipX(direction.x > 0);
      enemy.setDisplaySize(JK_TANK_DISPLAY.side.width, JK_TANK_DISPLAY.side.height);
    } else if (direction.y < 0) {
      enemy.setTexture("enemy-jktank-back");
      enemy.setFlipX(false);
      enemy.setDisplaySize(JK_TANK_DISPLAY.back.width, JK_TANK_DISPLAY.back.height);
    } else {
      enemy.setTexture("enemy-jktank-front");
      enemy.setFlipX(false);
      enemy.setDisplaySize(JK_TANK_DISPLAY.front.width, JK_TANK_DISPLAY.front.height);
    }
    enemy.body?.setSize(JK_TANK_BODY.width, JK_TANK_BODY.height, true);
  }

  rotatePakunman(enemy, direction) {
    if (!direction) return;
    if (direction.x > 0) enemy.setAngle(0);
    else if (direction.x < 0) enemy.setAngle(180);
    else if (direction.y > 0) enemy.setAngle(90);
    else if (direction.y < 0) enemy.setAngle(-90);
  }

  animatePakunman(enemy, time) {
    const moving = Math.abs(enemy.body.velocity.x) + Math.abs(enemy.body.velocity.y) > 2;
    if (!moving) {
      enemy.setScale(1);
      return;
    }
    const open = (Math.sin(time * 0.022) + 1) / 2;
    enemy.setScale(0.88 + open * 0.18, 1.08 - open * 0.1);
  }

  updateShell(enemy) {
    if (enemy.shellAwake) return false;
    enemy.setVelocity(0, 0);
    if (!enemy.shellWaking && this.playerWithinShellWakeRange(enemy)) {
      this.awakenShell(enemy);
    }
    return true;
  }

  playerWithinShellWakeRange(enemy) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    return Math.abs(playerCol - enemyCol) + Math.abs(playerRow - enemyRow) <= 3;
  }

  awakenShell(enemy) {
    if (!enemy?.active || enemy.dying || enemy.shellAwake || enemy.shellWaking) return;
    enemy.shellWaking = true;
    enemy.setVelocity(0, 0);
    enemy.setDepth(5);
    enemy.setTexture("enemy-shell-awake");
    enemy.body.setSize(30, 28, true);
    enemy.setScale(0.82, 0.62);
    this.tweens.add({
      targets: enemy,
      scaleX: 1,
      scaleY: 1,
      duration: SHELL_WAKE_DURATION,
      ease: "Back.Out",
      onComplete: () => this.finishShellWake(enemy),
    });
  }

  finishShellWake(enemy) {
    if (!enemy?.active || enemy.dying || enemy.shellAwake) return;
    enemy.shellWaking = false;
    enemy.shellAwake = true;
    enemy.setScale(1);
    enemy.setTexture("enemy-shell-awake");
    enemy.body.setCircle(12, 10, 11);
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    enemy.lastCenterKey = cellKey(col, row);
    this.chooseEnemyDirection(enemy, col, row, true);
  }

  updatePikachu(enemy, time) {
    if (enemy.pikachuMode === "sparking") return true;
    if (time < (enemy.pikachuNextSparkAt ?? 0)) return false;

    enemy.pikachuMode = "sparking";
    enemy.setVelocity(0, 0);
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    enemy.setPosition(col * TILE + TILE / 2, HUD_HEIGHT + row * TILE + TILE / 2);
    enemy.body.updateFromGameObject();
    enemy.lastCenterKey = cellKey(col, row);
    enemy.lastMoveX = enemy.x;
    enemy.lastMoveY = enemy.y;
    enemy.stuckSince = time;
    this.tweens.add({
      targets: enemy,
      scale: 1.16,
      duration: 90,
      yoyo: true,
      repeat: 4,
    });
    enemy.pikachuSparkEvent?.remove(false);
    enemy.pikachuSparkEvent = this.time.delayedCall(PIKACHU_SPARK_WINDUP, () =>
      this.firePikachuSpark(enemy, col, row),
    );
    return true;
  }

  firePikachuSpark(enemy, originCol, originRow) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "pikachu") return;
    const sparks = [];
    this.currentSparkSourceEnemyId = enemy.enemyId;
    for (let row = originRow - 2; row <= originRow + 2; row += 1) {
      for (let col = originCol - 2; col <= originCol + 2; col += 1) {
        if (col < 1 || col > COLS - 2 || row < 1 || row > ROWS - 2) continue;
        const offsetCol = col - originCol;
        const offsetRow = row - originRow;
        const isCorner = Math.abs(offsetCol) === 2 && Math.abs(offsetRow) === 2;
        const isCenter = offsetCol === 0 && offsetRow === 0;
        if (isCorner || isCenter) continue;
        const key = cellKey(col, row);
        const visualOnly =
          this.solidCells.has(key) || this.breakableByCell.has(key) || this.enemyBlockCells.has(key);
        sparks.push(this.createPikachuSpark(col, row, visualOnly));
      }
    }
    this.currentSparkSourceEnemyId = null;
    this.time.delayedCall(PIKACHU_SPARK_DURATION, () => {
      sparks.forEach((spark) => {
        if (!spark?.active) return;
        this.tweens.killTweensOf(spark);
        spark.destroy();
      });
      if (!enemy?.active || enemy.dying) return;
      enemy.pikachuMode = null;
      enemy.pikachuSparkEvent = null;
      enemy.pikachuNextSparkAt = this.time.now + PIKACHU_SPARK_COOLDOWN + this.random() * 1400;
      this.tweens.killTweensOf(enemy);
      enemy.setScale(1);
      enemy.setPosition(
        originCol * TILE + TILE / 2,
        HUD_HEIGHT + originRow * TILE + TILE / 2,
      );
      enemy.body?.setCircle(12, 10, 11);
      enemy.body?.updateFromGameObject();
      enemy.lastCenterKey = cellKey(originCol, originRow);
      enemy.lastMoveX = enemy.x;
      enemy.lastMoveY = enemy.y;
      enemy.stuckSince = this.time.now;
      this.chooseEnemyDirection(enemy, originCol, originRow, true);
    });
  }

  createPikachuSpark(col, row, visualOnly = false) {
    const spark = this.sparks.create(
      col * TILE + TILE / 2,
      HUD_HEIGHT + row * TILE + TILE / 2,
      "electric-spark",
    );
    spark.body.setSize(34, 34).setOffset(5, 5);
    spark.visualOnly = visualOnly;
    if (visualOnly) spark.body.enable = false;
    spark.setDepth(visualOnly ? 4 : 8).setAlpha(visualOnly ? 0.55 : 0.94).setScale(0.72);
    spark.sourceEnemyId = this.currentSparkSourceEnemyId ?? null;
    this.tweens.add({
      targets: spark,
      alpha: 0.38,
      scale: 1.05,
      duration: 120,
      yoyo: true,
      repeat: -1,
    });
    return spark;
  }

  updateDrone(enemy, time) {
    if (enemy.droneMode === "air") {
      this.animateDroneAir(enemy, time);
      if (time >= (enemy.droneNextModeAt ?? 0)) {
        this.startDroneLanding(enemy);
        return true;
      }
      return false;
    }
    if (enemy.droneMode === "landing" || enemy.droneMode === "takingoff") {
      return true;
    }
    if (enemy.droneMode === "landed") {
      enemy.setVelocity(0, 0);
      this.updateDroneTurret(enemy, time);
      if (time >= (enemy.droneNextModeAt ?? 0)) this.startDroneTakeoff(enemy);
      return true;
    }
    return false;
  }

  animateDroneAir(enemy, time) {
    const frame = Math.floor(time / 120) % 2;
    if (enemy.droneAnimFrame === frame) return;
    enemy.droneAnimFrame = frame;
    enemy.setTexture(frame === 0 ? "enemy-drone-air-1" : "enemy-drone-air-2");
  }

  startDroneLanding(enemy) {
    if (!enemy?.active || enemy.dying || enemy.droneMode !== "air") return;
    const cell = this.findDroneLandingCell();
    enemy.droneMode = "landing";
    enemy.setVelocity(0, 0);
    enemy.setDepth(6);
    this.tweens.add({
      targets: enemy,
      x: cell.col * TILE + TILE / 2,
      y: HUD_HEIGHT + cell.row * TILE + TILE / 2,
      scale: 0.92,
      duration: 720,
      ease: "Sine.InOut",
      onUpdate: () => enemy.body?.updateFromGameObject(),
      onComplete: () => this.finishDroneLanding(enemy, cell),
    });
  }

  findDroneLandingCell() {
    const candidates = [];
    const fallback = [];
    for (let row = 1; row < ROWS - 1; row += 1) {
      for (let col = 1; col < COLS - 1; col += 1) {
        const key = cellKey(col, row);
        if (
          this.solidCells.has(key) ||
          this.breakableByCell.has(key) ||
          this.bombByCell.has(key) ||
          this.enemyBlockCells.has(key)
        ) continue;
        fallback.push({ col, row });
        const crossOpen = [
          cellKey(col + 1, row),
          cellKey(col - 1, row),
          cellKey(col, row + 1),
          cellKey(col, row - 1),
        ].every(
          (nextKey) =>
            !this.solidCells.has(nextKey) &&
            !this.breakableByCell.has(nextKey) &&
            !this.bombByCell.has(nextKey) &&
            !this.enemyBlockCells.has(nextKey),
        );
        if (crossOpen) candidates.push({ col, row });
      }
    }
    const pool = candidates.length > 0 ? candidates : fallback;
    if (pool.length === 0) return { col: Math.floor(COLS / 2), row: Math.floor(ROWS / 2) };
    return pool[Math.floor(this.random() * pool.length)];
  }

  finishDroneLanding(enemy, cell) {
    if (!enemy?.active || enemy.dying) return;
    enemy.droneMode = "landed";
    enemy.droneNextModeAt = this.time.now + DRONE_LANDED_DURATION + this.random() * 4500;
    enemy.droneNextFireAt = this.time.now + 450;
    enemy.moveDirection = { x: 0, y: 0 };
    enemy.lastCenterKey = cellKey(cell.col, cell.row);
    enemy.setScale(1);
    enemy.setTexture("enemy-drone-landed");
    enemy.body.setCircle(12, 10, 11);
    enemy.body.updateFromGameObject();
  }

  updateDroneTurret(enemy, time) {
    if (time < (enemy.droneNextFireAt ?? 0)) return;
    const direction = this.droneLineOfSightDirection(enemy);
    if (!direction) return;
    enemy.droneNextFireAt = time + DRONE_FIRE_COOLDOWN;
    this.fireDroneBullet(enemy, direction);
  }

  droneLineOfSightDirection(enemy) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    let direction = null;
    if (playerRow === enemyRow && playerCol !== enemyCol) {
      direction = { x: Math.sign(playerCol - enemyCol), y: 0 };
    } else if (playerCol === enemyCol && playerRow !== enemyRow) {
      direction = { x: 0, y: Math.sign(playerRow - enemyRow) };
    } else {
      return null;
    }
    let col = enemyCol + direction.x;
    let row = enemyRow + direction.y;
    while (col > 0 && col < COLS - 1 && row > 0 && row < ROWS - 1) {
      const key = cellKey(col, row);
      if (this.solidCells.has(key) || this.breakableByCell.has(key) || this.enemyBlockCells.has(key)) return null;
      if (col === playerCol && row === playerRow) return direction;
      col += direction.x;
      row += direction.y;
    }
    return null;
  }

  fireDroneBullet(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.droneMode !== "landed") return;
    const bullet = this.droneBullets.create(
      enemy.x + direction.x * 18,
      enemy.y + direction.y * 18,
      "drone-bullet",
    );
    bullet.induceBomb = true;
    bullet.body.setCircle(5, 17, 17);
    bullet.setDepth(7);
    bullet.setVelocity(direction.x * DRONE_BULLET_SPEED, direction.y * DRONE_BULLET_SPEED);
    bullet.setAngle(direction.x > 0 ? 0 : direction.x < 0 ? 180 : direction.y > 0 ? 90 : -90);
    this.tweens.add({
      targets: enemy,
      scaleX: 1.08,
      scaleY: 0.92,
      duration: 70,
      yoyo: true,
    });
  }

  updateGuardBot(enemy, time) {
    if (enemy.guardBotMode === "firing") return true;
    if (time < (enemy.guardBotNextFireAt ?? 0)) return false;
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    if (!this.guardBotSeesPlayer(enemy, direction)) return false;

    enemy.guardBotMode = "firing";
    enemy.setVelocity(0, 0);
    enemy.setTint(0x8be9ff);
    enemy.guardBotFireEvent?.remove(false);
    enemy.guardBotResumeEvent?.remove(false);
    enemy.guardBotFireEvent = this.time.delayedCall(GUARD_BOT_FIRE_DELAY, () =>
      this.fireGuardBotBullet(enemy, direction),
    );
    enemy.guardBotResumeEvent = this.time.delayedCall(GUARD_BOT_FIRE_DELAY + 420, () =>
      this.finishGuardBotShot(enemy),
    );
    return true;
  }

  guardBotSeesPlayer(enemy, direction) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    if (direction.x !== 0) {
      if (playerRow !== enemyRow || Math.sign(playerCol - enemyCol) !== direction.x) return false;
    } else if (direction.y !== 0) {
      if (playerCol !== enemyCol || Math.sign(playerRow - enemyRow) !== direction.y) return false;
    } else {
      return false;
    }

    let col = enemyCol + direction.x;
    let row = enemyRow + direction.y;
    while (col > 0 && col < COLS - 1 && row > 0 && row < ROWS - 1) {
      const key = cellKey(col, row);
      if (
        this.solidCells.has(key) ||
        this.breakableByCell.has(key) ||
        this.bombByCell.has(key) ||
        this.enemyBlockCells.has(key)
      ) return false;
      if (col === playerCol && row === playerRow) return true;
      col += direction.x;
      row += direction.y;
    }
    return false;
  }

  fireGuardBotBullet(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "guardbot") return;
    enemy.guardBotFireEvent = null;
    const bullet = this.droneBullets.create(
      enemy.x + direction.x * 20,
      enemy.y + direction.y * 20,
      "robot-bullet",
    );
    bullet.induceBomb = false;
    bullet.body.setCircle(5, 17, 17);
    bullet.setDepth(7);
    bullet.setVelocity(direction.x * GUARD_BOT_BULLET_SPEED, direction.y * GUARD_BOT_BULLET_SPEED);
    bullet.setAngle(direction.x > 0 ? 0 : direction.x < 0 ? 180 : direction.y > 0 ? 90 : -90);
  }

  finishGuardBotShot(enemy) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "guardbot") return;
    enemy.guardBotMode = null;
    enemy.guardBotResumeEvent = null;
    enemy.clearTint();
    enemy.guardBotNextFireAt = this.time.now + GUARD_BOT_FIRE_COOLDOWN;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    this.chooseEnemyDirection(enemy, col, row, true);
  }

  updateChangeBot(enemy, time) {
    if (enemy.changeBotMode === "transforming") return true;
    if (enemy.changeBotMode === "fast") {
      enemy.setTexture("enemy-changebot-fast");
      return false;
    }
    if (!this.changeBotSeesPlayer(enemy)) return false;

    enemy.changeBotMode = "transforming";
    enemy.setVelocity(0, 0);
    enemy.setTint(0xff8fa3);
    this.tweens.add({
      targets: enemy,
      scaleX: 1.18,
      scaleY: 0.82,
      duration: 90,
      yoyo: true,
      repeat: 3,
    });
    enemy.changeBotTransformEvent?.remove(false);
    enemy.changeBotTransformEvent = this.time.delayedCall(CHANGE_BOT_TRANSFORM_DELAY, () =>
      this.finishChangeBotTransform(enemy),
    );
    return true;
  }

  changeBotSeesPlayer(enemy) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const sameRow = playerRow === enemyRow;
    const sameCol = playerCol === enemyCol;
    if (!sameRow && !sameCol) return false;
    const distance = sameRow ? Math.abs(playerCol - enemyCol) : Math.abs(playerRow - enemyRow);
    if (distance > CHANGE_BOT_SIGHT_RANGE) return false;
    const direction = sameRow
      ? { x: Math.sign(playerCol - enemyCol), y: 0 }
      : { x: 0, y: Math.sign(playerRow - enemyRow) };
    for (let step = 1; step < distance; step += 1) {
      const key = cellKey(enemyCol + direction.x * step, enemyRow + direction.y * step);
      if (
        this.solidCells.has(key) ||
        this.breakableByCell.has(key) ||
        this.bombByCell.has(key) ||
        this.enemyBlockCells.has(key)
      ) return false;
    }
    return true;
  }

  finishChangeBotTransform(enemy) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "changebot") return;
    enemy.changeBotMode = "fast";
    enemy.changeBotTransformEvent = null;
    enemy.clearTint();
    this.tweens.killTweensOf(enemy);
    enemy.setScale(1);
    enemy.setTexture("enemy-changebot-fast");
    enemy.moveSpeed = enemy.changeBotFastSpeed;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    this.chooseEnemyDirection(enemy, col, row, true);
  }

  updateEscapeShooter(enemy, time) {
    enemy.setVelocity(0, 0);
    if (time < (enemy.escapeShooterNextFireAt ?? 0)) return true;
    const direction = this.escapeShooterLineOfSightDirection(enemy);
    if (!direction) return true;
    enemy.escapeShooterNextFireAt = time + ESCAPE_SHOOTER_FIRE_COOLDOWN;
    this.fireEscapeShooterBullet(enemy, direction);
    this.tweens.add({
      targets: enemy,
      scaleX: 1.12,
      scaleY: 0.88,
      duration: 70,
      yoyo: true,
    });
    return true;
  }

  escapeShooterLineOfSightDirection(enemy) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    let direction = null;
    if (playerRow === enemyRow && playerCol !== enemyCol) {
      direction = { x: Math.sign(playerCol - enemyCol), y: 0 };
    } else if (playerCol === enemyCol && playerRow !== enemyRow) {
      direction = { x: 0, y: Math.sign(playerRow - enemyRow) };
    } else {
      return null;
    }
    let col = enemyCol + direction.x;
    let row = enemyRow + direction.y;
    while (col > 0 && col < COLS - 1 && row > 0 && row < ROWS - 1) {
      const key = cellKey(col, row);
      if (this.solidCells.has(key) || this.breakableByCell.has(key) || this.enemyBlockCells.has(key)) return null;
      if (col === playerCol && row === playerRow) return direction;
      col += direction.x;
      row += direction.y;
    }
    return null;
  }

  fireEscapeShooterBullet(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "escapeShooter") return;
    const bullet = this.droneBullets.create(
      enemy.x + direction.x * 18,
      enemy.y + direction.y * 18,
      "robot-bullet",
    );
    bullet.induceBomb = false;
    bullet.body.setCircle(5, 17, 17);
    bullet.setDepth(7);
    bullet.setVelocity(direction.x * ESCAPE_SHOOTER_BULLET_SPEED, direction.y * ESCAPE_SHOOTER_BULLET_SPEED);
    bullet.setAngle(direction.x > 0 ? 0 : direction.x < 0 ? 180 : direction.y > 0 ? 90 : -90);
  }

  startDroneTakeoff(enemy) {
    if (!enemy?.active || enemy.dying || enemy.droneMode !== "landed") return;
    enemy.droneMode = "takingoff";
    enemy.setTexture("enemy-drone-air-1");
    enemy.setScale(0.92);
    this.tweens.add({
      targets: enemy,
      scale: 1,
      duration: 460,
      ease: "Back.Out",
      onUpdate: () => enemy.body?.updateFromGameObject(),
      onComplete: () => {
        if (!enemy?.active || enemy.dying) return;
        enemy.droneMode = "air";
        enemy.droneNextModeAt = this.time.now + DRONE_AIR_DURATION + this.random() * 1800;
        const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
        const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
        this.chooseEnemyDirection(enemy, col, row, true);
      },
    });
  }

  updateJkTank(enemy, time) {
    if (enemy.jktankMode === "turning") return true;
    if (enemy.jktankMode === "arming") return true;
    if (time < (enemy.jktankNextFireAt ?? 0)) return false;
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    if (!this.jkTankSeesPlayer(enemy, direction)) return false;

    enemy.jktankMode = "arming";
    enemy.setVelocity(0, 0);
    enemy.jktankFireEvent?.remove(false);
    enemy.jktankFireEvent = this.time.delayedCall(JKTANK_FIRE_DELAY, () =>
      this.fireJkTankShell(enemy, direction),
    );
    return true;
  }

  jkTankSeesPlayer(enemy, direction) {
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const playerCol = Phaser.Math.Clamp(Math.round((this.player.x - TILE / 2) / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.round((this.player.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    if (direction.x !== 0) {
      if (playerRow !== enemyRow || Math.sign(playerCol - enemyCol) !== direction.x) return false;
    } else if (direction.y !== 0) {
      if (playerCol !== enemyCol || Math.sign(playerRow - enemyRow) !== direction.y) return false;
    } else {
      return false;
    }

    let col = enemyCol + direction.x;
    let row = enemyRow + direction.y;
    while (col > 0 && col < COLS - 1 && row > 0 && row < ROWS - 1) {
      const key = cellKey(col, row);
      if (
        this.solidCells.has(key) ||
        this.breakableByCell.has(key) ||
        this.bombByCell.has(key) ||
        this.enemyBlockCells.has(key)
      ) return false;
      if (col === playerCol && row === playerRow) return true;
      col += direction.x;
      row += direction.y;
    }
    return false;
  }

  fireJkTankShell(enemy, direction) {
    if (!enemy?.active || enemy.dying || enemy.enemyType !== "jktank") return;
    enemy.jktankMode = null;
    enemy.jktankNextFireAt = this.time.now + JKTANK_FIRE_COOLDOWN;
    enemy.jktankFireEvent = null;

    const shell = this.shells.create(
      enemy.x + direction.x * 22,
      enemy.y + direction.y * 22,
      "jktank-shell",
    );
    shell.sourceEnemyId = enemy.enemyId;
    shell.body.setCircle(6, 16, 16);
    shell.setDepth(7);
    shell.setVelocity(direction.x * JKTANK_SHELL_SPEED, direction.y * JKTANK_SHELL_SPEED);
    shell.setAngle(direction.x > 0 ? 0 : direction.x < 0 ? 180 : direction.y > 0 ? 90 : -90);
    this.chooseEnemyDirection(
      enemy,
      Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2),
      Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2),
      true,
    );
  }

  explodeJkTankShell(shell) {
    if (!shell?.active || shell.exploded) return;
    shell.exploded = true;
    const col = Phaser.Math.Clamp(Math.round((shell.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((shell.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const sourceEnemy = shell.sourceEnemyId ? { enemyId: shell.sourceEnemyId } : null;
    shell.destroy();
    const wall = this.breakableByCell.get(cellKey(col, row));
    if (wall) this.destroyWall(wall);
    this.createExplosionPattern(col, row, 2, sourceEnemy);
    this.cameras.main.shake(80, 0.004);
  }

  jkTankShellTouchBomb(shell, bomb) {
    if (!shell?.active || !bomb?.active || bomb.exploded) return;
    this.explodeJkTankShell(shell);
    this.time.delayedCall(20, () => this.explodeBomb(bomb));
  }

  destroyDroneBullet(bullet) {
    if (!bullet?.active) return;
    bullet.destroy();
  }

  destroyJkSoldierBullet(bullet) {
    if (!bullet?.active) return;
    bullet.destroy();
  }

  droneBulletTouchBomb(bullet, bomb) {
    if (!bullet?.active || !bomb?.active || bomb.exploded) return;
    bullet.destroy();
    if (!bullet.induceBomb) return;
    this.time.delayedCall(20, () => this.explodeBomb(bomb));
  }

  nearestBombCell(col, row) {
    let nearest = null;
    this.bombs.children.iterate((bomb) => {
      if (!bomb?.active || bomb.exploded) return;
      const distance = Math.abs(col - bomb.gridCol) + Math.abs(row - bomb.gridRow);
      if (!nearest || distance < nearest.distance) {
        nearest = { col: bomb.gridCol, row: bomb.gridRow, distance };
      }
    });
    return nearest;
  }

  pakunmanEatNearbyBomb(enemy) {
    this.bombs.children.iterate((bomb) => {
      if (!bomb?.active || bomb.exploded) return;
      const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, bomb.x, bomb.y);
      if (distance <= 24) this.enemyTouchBomb(enemy, bomb);
    });
  }

  updateChevalier(enemy, time) {
    if (time < enemy.chargingUntil) return;
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return;

    const enemyCol = Math.round((enemy.x - TILE / 2) / TILE);
    const enemyRow = Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE);
    const playerCol = Math.floor(this.player.x / TILE);
    const playerRow = Math.floor((this.player.y - HUD_HEIGHT) / TILE);
    const ahead =
      direction.x !== 0
        ? playerRow === enemyRow && playerCol - enemyCol === direction.x
        : playerCol === enemyCol && playerRow - enemyRow === direction.y;
    const spearAhead =
      direction.x !== 0
        ? playerRow === enemyRow && playerCol - enemyCol === direction.x * 2
        : playerCol === enemyCol && playerRow - enemyRow === direction.y * 2;

    if (ahead || spearAhead) {
      enemy.chargingUntil = time + 520;
      enemy.setVelocity(direction.x * enemy.moveSpeed * 2, direction.y * enemy.moveSpeed * 2);
      this.showChevalierSpear(enemy, direction);
      this.queuePlayerDeath();
    }
  }

  showChevalierSpear(enemy, direction) {
    const horizontal = direction.x !== 0;
    const spear = this.add
      .image(
        enemy.x + direction.x * TILE,
        enemy.y + direction.y * TILE,
        "spear",
      )
      .setDepth(7)
      .setAlpha(0.9)
      .setScale(2, 1);
    spear.setAngle(horizontal ? (direction.x < 0 ? 180 : 0) : direction.y > 0 ? 90 : -90);
    this.tweens.add({
      targets: spear,
      alpha: 0,
      duration: 260,
      onComplete: () => spear.destroy(),
    });
  }

  updateTepodon(enemy, time) {
    if (enemy.tepodonMode === "arming") return true;
    if (enemy.tepodonMode === "charging") {
      this.updateTepodonCharge(enemy);
      return true;
    }
    if (this.tepodonSeesPlayer(enemy)) {
      this.armTepodon(enemy);
      return true;
    }
    return false;
  }

  tepodonSeesPlayer(enemy) {
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    const enemyCol = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const enemyRow = Phaser.Math.Clamp(
      Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE),
      1,
      ROWS - 2,
    );
    const playerCol = Phaser.Math.Clamp(Math.floor(this.player.x / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(
      Math.floor((this.player.y - HUD_HEIGHT) / TILE),
      1,
      ROWS - 2,
    );
    const sameLine =
      direction.x !== 0
        ? enemyRow === playerRow && (playerCol - enemyCol) * direction.x > 0
        : enemyCol === playerCol && (playerRow - enemyRow) * direction.y > 0;
    if (!sameLine) return false;

    const distance = direction.x !== 0
      ? Math.abs(playerCol - enemyCol)
      : Math.abs(playerRow - enemyRow);
    for (let step = 1; step < distance; step += 1) {
      const key = cellKey(enemyCol + direction.x * step, enemyRow + direction.y * step);
      if (
        this.solidCells.has(key) ||
        this.breakableByCell.has(key) ||
        this.bombByCell.has(key) ||
        this.enemyBlockCells.has(key)
      ) {
        return false;
      }
    }
    return true;
  }

  armTepodon(enemy) {
    enemy.tepodonMode = "arming";
    enemy.tepodonTurned = false;
    enemy.setTexture("enemy-tepodon-rocket");
    enemy.setVelocity(0, 0);
    enemy.setScale(1.08);
    this.rotateTepodon(enemy, enemy.moveDirection);
    this.tweens.add({
      targets: enemy,
      scale: 0.92,
      duration: 80,
      yoyo: true,
      repeat: 2,
    });
    enemy.tepodonArmEvent = this.time.delayedCall(500, () => this.startTepodonCharge(enemy));
  }

  startTepodonCharge(enemy) {
    if (!enemy?.active || enemy.dying || enemy.tepodonMode !== "arming") return;
    enemy.tepodonMode = "charging";
    enemy.tepodonSpeed = Math.max(enemy.baseMoveSpeed * 3.1, this.stageConfig.speed + 170);
    enemy.setScale(1);
    this.setTepodonChargeDirection(enemy, enemy.moveDirection);
  }

  updateTepodonCharge(enemy) {
    const direction = enemy.moveDirection;
    if (!direction || (direction.x === 0 && direction.y === 0)) return;
    const axisTolerance = 10;
    const playerCol = Phaser.Math.Clamp(Math.floor(this.player.x / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(
      Math.floor((this.player.y - HUD_HEIGHT) / TILE),
      1,
      ROWS - 2,
    );
    const playerCenterX = playerCol * TILE + TILE / 2;
    const playerCenterY = HUD_HEIGHT + playerRow * TILE + TILE / 2;

    if (!enemy.tepodonTurned) {
      if (direction.x !== 0 && Math.abs(enemy.x - playerCenterX) <= axisTolerance) {
        const turnY = Math.sign(playerCenterY - enemy.y);
        if (turnY === 0) {
          this.explodeTepodon(enemy);
          return;
        }
        if (turnY !== 0) {
          enemy.setPosition(playerCenterX, enemy.y);
          enemy.tepodonTurned = true;
          this.setTepodonChargeDirection(enemy, { x: 0, y: turnY });
        }
      } else if (direction.y !== 0 && Math.abs(enemy.y - playerCenterY) <= axisTolerance) {
        const turnX = Math.sign(playerCenterX - enemy.x);
        if (turnX === 0) {
          this.explodeTepodon(enemy);
          return;
        }
        if (turnX !== 0) {
          enemy.setPosition(enemy.x, playerCenterY);
          enemy.tepodonTurned = true;
          this.setTepodonChargeDirection(enemy, { x: turnX, y: 0 });
        }
      }
      return;
    }

    const reachedSecondAxis =
      direction.x !== 0
        ? Math.abs(enemy.x - playerCenterX) <= axisTolerance
        : Math.abs(enemy.y - playerCenterY) <= axisTolerance;
    if (reachedSecondAxis) this.explodeTepodon(enemy);
  }

  setTepodonChargeDirection(enemy, direction) {
    enemy.moveDirection = direction;
    this.rotateTepodon(enemy, direction);
    enemy.setVelocity(
      direction.x * enemy.tepodonSpeed,
      direction.y * enemy.tepodonSpeed,
    );
  }

  rotateTepodon(enemy, direction) {
    if (!direction) return;
    if (direction.x > 0) enemy.setAngle(0);
    else if (direction.x < 0) enemy.setAngle(180);
    else if (direction.y > 0) enemy.setAngle(90);
    else if (direction.y < 0) enemy.setAngle(-90);
  }

  explodeTepodon(enemy) {
    if (!enemy?.active || enemy.tepodonExploding) return;
    enemy.tepodonExploding = true;
    enemy.tepodonArmEvent?.remove(false);
    this.tweens.killTweensOf(enemy);
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.createExplosionPattern(col, row, 8, enemy);
    this.cameras.main.shake(140, 0.008);
    this.awardEnemyScore(enemy);
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 0.1,
      duration: 120,
      onComplete: () => {
        enemy.destroy();
        this.updateHud();
      },
    });
  }

  updateBakudaso(enemy, time) {
    if (enemy.bakudasoBombMode || time < enemy.nextBakudasoAt) return;
    enemy.bakudasoBombMode = true;
    enemy.setTexture("bomb");
    enemy.setVelocity(0, 0);
    enemy.moveDirection = { x: 0, y: 0 };
    enemy.bakudasoExplodeAt = time + ENEMY_BOMB_FUSE_DURATION;
    this.time.delayedCall(ENEMY_BOMB_FUSE_DURATION, () => this.explodeBakudaso(enemy));
  }

  explodeBakudaso(enemy) {
    if (!enemy?.active || !enemy.bakudasoBombMode || enemy.bakudasoExploding) return;
    enemy.bakudasoExploding = true;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    this.createExplosionPattern(col, row, 2, enemy);
    this.time.delayedCall(620, () => {
      if (!enemy?.active) return;
      enemy.bakudasoBombMode = false;
      enemy.bakudasoExploding = false;
      enemy.nextBakudasoAt = this.time.now + 6500 + this.random() * 1000;
      enemy.body.enable = true;
      enemy.setTexture("enemy-bakudaso");
      enemy.health = enemy.maxHealth;
      enemy.setAlpha(1).setScale(1);
      this.chooseEnemyDirection(enemy, col, row);
    });
  }

  turnEnemy(enemy) {
    if (!enemy?.active) return;
    if (enemy.enemyType === "tepodon" && enemy.tepodonMode === "charging") {
      this.explodeTepodon(enemy);
      return;
    }
    if (enemy.enemyType === "jktank" && (enemy.jktankMode === "arming" || enemy.jktankMode === "turning")) return;
    if (enemy.enemyType === "jksoldier" && enemy.jksoldierFireMode === "firing") return;
    if (enemy.enemyType === "jksoldier" || enemy.enemyType === "jkfire") {
      enemy.jksoldierFootstepEvent?.remove(false);
      enemy.jksoldierFootstepEvent = null;
      enemy.jksoldierFireEvent?.remove(false);
      enemy.jksoldierFireEvent = null;
      enemy.jksoldierResumeEvent?.remove(false);
      enemy.jksoldierResumeEvent = null;
      enemy.jksoldierFireMode = null;
    }
    const gridX = (enemy.x - TILE / 2) / TILE;
    const gridY = (enemy.y - HUD_HEIGHT - TILE / 2) / TILE;
    enemy.turnCol = Phaser.Math.Clamp(
      enemy.moveDirection.x > 0
        ? Math.floor(gridX)
        : enemy.moveDirection.x < 0
          ? Math.ceil(gridX)
          : Math.round(gridX),
      1,
      COLS - 2,
    );
    enemy.turnRow = Phaser.Math.Clamp(
      enemy.moveDirection.y > 0
        ? Math.floor(gridY)
        : enemy.moveDirection.y < 0
          ? Math.ceil(gridY)
          : Math.round(gridY),
      1,
      ROWS - 2,
    );
    if (enemy.enemyType === "jksoldier" || enemy.enemyType === "jkfire") {
      enemy.setPosition(
        enemy.turnCol * TILE + TILE / 2,
        HUD_HEIGHT + enemy.turnRow * TILE + TILE / 2,
      );
      enemy.body.updateFromGameObject();
    }
    enemy.setVelocity(0, 0);
    enemy.pendingTurn = true;
  }

  placeBomb() {
    if (!this.gameActive || this.isPaused || !this.player?.active) return;
    if (this.activeBombs >= this.bombLimit || this.time.now - this.lastBombAt < 180) return;
    const col = Phaser.Math.Clamp(Math.floor(this.player.x / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.floor((this.player.y - HUD_HEIGHT) / TILE), 1, ROWS - 2);
    const key = cellKey(col, row);
    if (this.bombByCell.has(key)) return;
    if (this.enemyBlockCells.has(key)) return;

    const bomb = this.bombs.create(
      col * TILE + TILE / 2,
      HUD_HEIGHT + row * TILE + TILE / 2,
      "bomb",
    );
    bomb.gridCol = col;
    bomb.gridRow = row;
    bomb.ownerClear = false;
    bomb.exploded = false;
    bomb.remote = this.remoteBomb;
    bomb.createdAt = this.time.now;
    bomb.setDepth(3);
    this.bombByCell.set(key, bomb);
    this.activeBombs += 1;
    this.lastBombAt = this.time.now;
    this.tweens.add({
      targets: bomb,
      scale: 1.14,
      duration: 240,
      yoyo: true,
      repeat: -1,
    });
    if (!this.remoteBomb) {
      bomb.fuseEvent = this.time.delayedCall(BOMB_FUSE_DURATION, () => this.explodeBomb(bomb));
    }
  }

  updateBombCollision() {
    this.bombs.children.iterate((bomb) => {
      if (!bomb?.active || bomb.ownerClear) return;
      const playerCol = Math.floor(this.player.x / TILE);
      const playerRow = Math.floor((this.player.y - HUD_HEIGHT) / TILE);
      if (playerCol !== bomb.gridCol || playerRow !== bomb.gridRow) {
        bomb.ownerClear = true;
        this.physics.add.collider(this.player, bomb);
      }
    });
  }

  explodeBomb(bomb) {
    if (!bomb?.active || bomb.exploded) return;
    bomb.exploded = true;
    bomb.fuseEvent?.remove(false);
    this.tweens.killTweensOf(bomb);
    this.bombByCell.delete(cellKey(bomb.gridCol, bomb.gridRow));
    this.activeBombs = Math.max(0, this.activeBombs - 1);
    const origin = { col: bomb.gridCol, row: bomb.gridRow };
    bomb.destroy();
    this.createExplosionPattern(origin.col, origin.row, this.blastRadius);
    this.cameras.main.shake(90, 0.004);
  }

  useActionPower() {
    if (!this.gameActive || this.isPaused || !this.player?.active) return;
    const direction = this.playerFacing ?? { x: 1, y: 0 };
    if (this.glove && this.throwAdjacentBomb(direction)) return;
    if (this.remoteBomb) this.detonateOldestRemoteBomb();
  }

  detonateOldestRemoteBomb() {
    let oldest = null;
    this.bombs.children.iterate((bomb) => {
      if (!bomb?.active || bomb.exploded || !bomb.remote) return;
      if (!oldest || (bomb.createdAt ?? 0) < (oldest.createdAt ?? 0)) oldest = bomb;
    });
    if (oldest) this.explodeBomb(oldest);
  }

  tryPunchBomb(direction) {
    if (!this.punch || this.time.now - this.lastBombPunchAt < 280) return false;
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    const playerCol = Phaser.Math.Clamp(Math.floor(this.player.x / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.floor((this.player.y - HUD_HEIGHT) / TILE), 1, ROWS - 2);
    const bomb = this.bombByCell.get(cellKey(playerCol + direction.x, playerRow + direction.y));
    if (!bomb) return false;
    const moved = this.moveBombToCell(bomb, bomb.gridCol + direction.x, bomb.gridRow + direction.y, 90);
    if (moved) this.lastBombPunchAt = this.time.now;
    return moved;
  }

  throwAdjacentBomb(direction) {
    if (!direction || (direction.x === 0 && direction.y === 0)) return false;
    const playerCol = Phaser.Math.Clamp(Math.floor(this.player.x / TILE), 1, COLS - 2);
    const playerRow = Phaser.Math.Clamp(Math.floor((this.player.y - HUD_HEIGHT) / TILE), 1, ROWS - 2);
    const bomb = this.bombByCell.get(cellKey(playerCol + direction.x, playerRow + direction.y));
    if (!bomb) return false;

    let targetCol = bomb.gridCol;
    let targetRow = bomb.gridRow;
    for (let distance = 1; distance <= 3; distance += 1) {
      const nextCol = bomb.gridCol + direction.x * distance;
      const nextRow = bomb.gridRow + direction.y * distance;
      if (!this.canBombMoveTo(nextCol, nextRow)) break;
      targetCol = nextCol;
      targetRow = nextRow;
    }
    if (targetCol === bomb.gridCol && targetRow === bomb.gridRow) return false;
    return this.moveBombToCell(bomb, targetCol, targetRow, 180);
  }

  canBombMoveTo(col, row) {
    const key = cellKey(col, row);
    return (
      col > 0 &&
      col < COLS - 1 &&
      row > 0 &&
      row < ROWS - 1 &&
      !this.solidCells.has(key) &&
      !this.breakableByCell.has(key) &&
      !this.bombByCell.has(key) &&
      !this.enemyBlockCells.has(key)
    );
  }

  moveBombToCell(bomb, col, row, duration) {
    if (!bomb?.active || bomb.exploded || !this.canBombMoveTo(col, row)) return false;
    this.bombByCell.delete(cellKey(bomb.gridCol, bomb.gridRow));
    bomb.gridCol = col;
    bomb.gridRow = row;
    bomb.ownerClear = true;
    this.bombByCell.set(cellKey(col, row), bomb);
    this.physics.add.collider(this.player, bomb);
    this.tweens.add({
      targets: bomb,
      x: col * TILE + TILE / 2,
      y: HUD_HEIGHT + row * TILE + TILE / 2,
      duration,
      ease: "Sine.Out",
      onUpdate: () => bomb.body.updateFromGameObject(),
      onComplete: () => bomb.body.updateFromGameObject(),
    });
    return true;
  }

  createExplosionPattern(originCol, originRow, radius, sourceEnemy = null) {
    playExplosionSound();
    this.createFlame(originCol, originRow, sourceEnemy);

    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    directions.forEach(([dx, dy]) => {
      for (let distance = 1; distance <= radius; distance += 1) {
        const col = originCol + dx * distance;
        const row = originRow + dy * distance;
        const key = cellKey(col, row);
        const enemyBlocker = this.enemyBlockCells.get(key);
        if (enemyBlocker?.enemyType === "castle") {
          this.createFlame(col, row, sourceEnemy);
          break;
        }
        if (enemyBlocker?.isCastleRubble || enemyBlocker?.enemyType === "watchtower") break;
        if (this.solidCells.has(key)) break;
        this.createFlame(col, row, sourceEnemy);

        const chainedBomb = this.bombByCell.get(key);
        if (chainedBomb) this.time.delayedCall(30, () => this.explodeBomb(chainedBomb));

        const wall = this.breakableByCell.get(key);
        if (wall) {
          this.destroyWall(wall);
          if (!this.pierceBomb) break;
        }
      }
    });
  }

  createFlame(col, row, sourceEnemy = null, lifetime = 440) {
    const flame = this.flames.create(
      col * TILE + TILE / 2,
      HUD_HEIGHT + row * TILE + TILE / 2,
      "flame",
    );
    flame.sourceEnemyId = sourceEnemy?.enemyId ?? null;
    flame.body.setSize(34, 34).setOffset(5, 5);
    flame.setDepth(8).setScale(0.3);
    this.tweens.add({
      targets: flame,
      scale: 1,
      duration: 75,
      ease: "Back.Out",
    });
    this.time.delayedCall(lifetime, () => {
      if (!flame.active) return;
      this.tweens.add({
        targets: flame,
        alpha: 0,
        scale: 0.55,
        duration: 100,
        onComplete: () => flame.destroy(),
      });
    });
  }

  destroyWall(wall) {
    if (!wall?.active || wall.burning) return;
    wall.burning = true;
    const key = cellKey(wall.gridCol, wall.gridRow);
    const wasExit = wall.gridCol === this.exitCell.col && wall.gridRow === this.exitCell.row;
    wall.setTexture(this.tileTexture("breakable-burning"));
    this.tweens.add({
      targets: wall,
      alpha: 0,
      scale: 0.15,
      angle: 25,
      delay: 390,
      duration: 150,
      onComplete: () => {
        this.breakableByCell.delete(key);
        wall.destroy();
        if (wasExit) {
          this.exitOpen = true;
          this.exitSprite.setVisible(true).setDepth(2).setScale(0.1);
          this.updateExitAppearance();
          this.tweens.add({
            targets: this.exitSprite,
            scale: 1,
            duration: 300,
            ease: "Back.Out",
          });
        }
      },
    });
    this.score += 10;
    this.updateHud();
  }

  enemyTouchBomb(enemy, bomb) {
    if (enemy?.enemyType === "sparkrover" && bomb?.active && !bomb.exploded) {
      enemy.setTint(0xffe15c);
      this.time.delayedCall(20, () => this.explodeBomb(bomb));
      this.time.delayedCall(180, () => {
        if (enemy?.active) enemy.clearTint();
      });
      return;
    }
    if (enemy?.enemyType !== "pakunman" || !bomb?.active || bomb.exploded) return;
    this.removeBomb(bomb);
    enemy.setScale(1.25);
    this.tweens.add({
      targets: enemy,
      scale: 1,
      duration: 140,
      ease: "Back.Out",
    });
  }

  enemyTouchBreakableWall(enemy, wall) {
    if (enemy?.enemyType !== "teutonic") {
      this.turnEnemy(enemy);
      return;
    }
    if (!wall?.active || wall.burning || enemy.teutonicBreakEvent) return;
    enemy.setVelocity(0, 0);
    this.destroyWall(wall);
    enemy.teutonicBreakEvent = this.time.delayedCall(TEUTONIC_BREAK_WAIT, () => {
      if (!enemy?.active || enemy.dying) return;
      enemy.teutonicBreakEvent = null;
      const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
      const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
      enemy.setPosition(col * TILE + TILE / 2, HUD_HEIGHT + row * TILE + TILE / 2);
      enemy.lastCenterKey = cellKey(col, row);
      this.chooseEnemyDirection(enemy, col, row, true);
    });
  }

  removeBomb(bomb) {
    if (!bomb?.active) return;
    bomb.fuseEvent?.remove(false);
    this.tweens.killTweensOf(bomb);
    this.bombByCell.delete(cellKey(bomb.gridCol, bomb.gridRow));
    this.activeBombs = Math.max(0, this.activeBombs - 1);
    bomb.destroy();
  }

  enemyTouchFlame(enemy, flame) {
    if (enemy?.enemyType === "watchtower") {
      return;
    }
    if (enemy?.enemyType === "bakudaso" && flame?.sourceEnemyId === enemy.enemyId) {
      return;
    }
    if (enemy?.enemyType === "tepodon" && flame?.sourceEnemyId === enemy.enemyId) {
      return;
    }
    if (enemy?.enemyType === "kedama" && flame?.sourceEnemyId === enemy.enemyId) {
      return;
    }
    if (enemy?.enemyType === "jkfire" && flame?.sourceEnemyId === enemy.enemyId) {
      return;
    }
    if (enemy?.enemyType === "jktank") {
      if (flame?.sourceEnemyId === enemy.enemyId) return;
      this.killEnemy(enemy);
      return;
    }
    if (enemy?.enemyType === "drone" && enemy.droneMode === "air") {
      return;
    }
    if (enemy?.enemyType === "shell" && !enemy.shellAwake) {
      this.awakenShell(enemy);
      return;
    }
    this.killEnemy(enemy);
  }

  killEnemy(enemy) {
    if (!enemy?.active || enemy.dying) return;
    if (enemy.nonDefeatable) return;
    if (this.time.now < (enemy.hitCooldownUntil ?? 0)) return;
    if (enemy.enemyType === "bakudaso" && enemy.bakudasoBombMode) {
      this.explodeBakudaso(enemy);
      return;
    }
    if (enemy.enemyType === "kedama") {
      this.igniteKedama(enemy);
      return;
    }
    if (enemy.enemyType === "bubble" && !enemy.bubbleSplit) {
      this.splitBubble(enemy);
      return;
    }
    if (enemy.enemyType === "escapebot" && !enemy.escapeBotSplitUsed) {
      this.escapeBotSplit(enemy);
      return;
    }
    enemy.health = (enemy.health ?? 1) - 1;
    enemy.hitCooldownUntil = this.time.now + ENEMY_HIT_COOLDOWN;
    if (enemy.health > 0) {
      this.tweens.add({
        targets: enemy,
        alpha: 0.35,
        duration: 70,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          if (enemy?.active) enemy.setAlpha(enemy.enemyType === "ghost" ? 0.82 : 1);
        },
      });
      return;
    }

    if (enemy.enemyType === "castle") {
      this.defeatCastle(enemy);
      return;
    }

    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.cleanupEnemyEffects(enemy);
    this.awardEnemyScore(enemy);
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 1.8,
      angle: 180,
      duration: 220,
      onComplete: () => {
        enemy.destroy();
        this.updateHud();
      },
    });
  }

  cleanupEnemyEffects(enemy) {
    if (enemy.enemyType === "pikachu") {
      enemy.pikachuSparkEvent?.remove(false);
      enemy.pikachuSparkEvent = null;
      this.tweens.killTweensOf(enemy);
      this.sparks?.children?.iterate((spark) => {
        if (spark?.active && spark.sourceEnemyId === enemy.enemyId) {
          this.tweens.killTweensOf(spark);
          spark.destroy();
        }
      });
    }
    if (enemy.enemyType === "jksoldier" || enemy.enemyType === "jkfire") {
      enemy.jksoldierFootstepEvent?.remove(false);
      enemy.jksoldierFootstepEvent = null;
      enemy.jksoldierFireEvent?.remove(false);
      enemy.jksoldierFireEvent = null;
      enemy.jksoldierResumeEvent?.remove(false);
      enemy.jksoldierResumeEvent = null;
      enemy.jksoldierFireMode = null;
      enemy.jkfireBreathing = false;
      enemy.jkfireFlames?.forEach((flame) => {
        if (flame?.active) flame.destroy();
      });
      enemy.jkfireFlames = [];
    }
    if (enemy.enemyType === "jktank" || enemy.enemyType === "hq") {
      enemy.jktankFireEvent?.remove(false);
      enemy.jktankFireEvent = null;
      enemy.jktankTurnEvent?.remove(false);
      enemy.jktankTurnEvent = null;
      enemy.jktankMode = null;
    }
    if (enemy.enemyType === "castle") {
      enemy.castleSummonEvent?.remove(false);
      enemy.castleSummonEvent = null;
    }
    if (enemy.enemyType === "teutonic") {
      enemy.teutonicBreakEvent?.remove(false);
      enemy.teutonicBreakEvent = null;
    }
    if (enemy.enemyType === "guardbot") {
      enemy.guardBotFireEvent?.remove(false);
      enemy.guardBotFireEvent = null;
      enemy.guardBotResumeEvent?.remove(false);
      enemy.guardBotResumeEvent = null;
      enemy.guardBotMode = null;
      enemy.clearTint();
    }
    if (enemy.enemyType === "changebot") {
      enemy.changeBotTransformEvent?.remove(false);
      enemy.changeBotTransformEvent = null;
      enemy.clearTint();
      this.tweens.killTweensOf(enemy);
    }
  }

  defeatCastle(enemy) {
    if (!enemy?.active || enemy.dying) return;
    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.cleanupEnemyEffects(enemy);
    this.awardEnemyScore(enemy);
    const rubble = this.add
      .image(enemy.x, enemy.y, "castle-rubble")
      .setDisplaySize(TILE * 3, TILE * 3)
      .setDepth(3);
    rubble.isCastleRubble = true;
    this.rubbles?.add(rubble);
    rubble.blockCells = enemy.blockCells ?? [];
    rubble.blockCells.forEach(({ col, row }) => {
      this.enemyBlockCells.set(cellKey(col, row), rubble);
    });
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 1.08,
      duration: 180,
      onComplete: () => {
        enemy.destroy();
        this.updateHud();
      },
    });
  }

  splitBubble(enemy) {
    if (!enemy?.active || enemy.dying) return;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const directions = this.availableEnemyDirections(enemy, col, row);
    const spawnDirections =
      directions.length >= 2 ? directions.slice(0, 2) : [{ x: -1, y: 0 }, { x: 1, y: 0 }];

    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 1.35,
      duration: 120,
      onComplete: () => {
        enemy.destroy();
        spawnDirections.forEach((direction) => {
          const targetCol = Phaser.Math.Clamp(col + direction.x, 1, COLS - 2);
          const targetRow = Phaser.Math.Clamp(row + direction.y, 1, ROWS - 2);
          const key = cellKey(targetCol, targetRow);
          const canUseCell =
            !this.solidCells.has(key) &&
            !this.breakableByCell.has(key) &&
            !this.bombByCell.has(key) &&
            !this.enemyBlockCells.has(key);
          const childCol = canUseCell ? targetCol : col;
          const childRow = canUseCell ? targetRow : row;
          const child = this.enemies.create(
            childCol * TILE + TILE / 2,
            HUD_HEIGHT + childRow * TILE + TILE / 2,
            "enemy-bubble-small",
          );
          child.enemyId = this.nextEnemyId;
          this.nextEnemyId += 1;
          child.enemyType = "bubble";
          child.bubbleSplit = true;
          child.maxHealth = 1;
          child.health = 1;
          child.moveSpeed = Math.max(58, Math.round(enemy.baseMoveSpeed * 1.08));
          child.baseMoveSpeed = child.moveSpeed;
          child.moveDirection = { x: 0, y: 0 };
          child.lastCenterKey = cellKey(childCol, childRow);
          child.lastMoveX = child.x;
          child.lastMoveY = child.y;
          child.stuckSince = this.time.now;
          child.pendingTurn = false;
          child.nextRetryAt = 0;
          child.hitCooldownUntil = this.time.now + BUBBLE_SPLIT_SPAWN_COOLDOWN;
          child.body.setCircle(9, 13, 13);
          child.setDepth(5).setAlpha(0.78).setScale(0.9);
          this.chooseEnemyDirection(child, childCol, childRow, true);
        });
        this.updateHud();
      },
    });
  }

  escapeBotSplit(enemy) {
    if (!enemy?.active || enemy.dying) return;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    const directions = this.availableEnemyDirections(enemy, col, row);
    const spawnDirections =
      directions.length >= 2 ? directions.slice(0, 2) : [{ x: -1, y: 0 }, { x: 1, y: 0 }];

    enemy.escapeBotSplitUsed = true;
    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.cleanupEnemyEffects(enemy);
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 0.35,
      duration: 150,
      onComplete: () => {
        enemy.destroy();
        const childSpecs = [
          {
            type: "escapeShooter",
            texture: "enemy-escape-shooter",
            speed: 0,
            setup: (child) => {
              child.body.setCircle(9, 13, 13);
              child.escapeShooterNextFireAt = this.time.now + 450;
            },
          },
          {
            type: "escapeHunter",
            texture: "enemy-escape-hunter",
            speed: Math.max(105, Math.round(enemy.baseMoveSpeed * 1.35)),
            setup: (child) => child.body.setCircle(9, 13, 13),
          },
        ];
        childSpecs.forEach((spec, index) => {
          const direction = spawnDirections[index] ?? spawnDirections[0] ?? { x: 0, y: 0 };
          const targetCol = Phaser.Math.Clamp(col + direction.x, 1, COLS - 2);
          const targetRow = Phaser.Math.Clamp(row + direction.y, 1, ROWS - 2);
          const key = cellKey(targetCol, targetRow);
          const canUseCell =
            !this.solidCells.has(key) &&
            !this.breakableByCell.has(key) &&
            !this.bombByCell.has(key) &&
            !this.enemyBlockCells.has(key);
          const childCol = canUseCell ? targetCol : col;
          const childRow = canUseCell ? targetRow : row;
          const child = this.enemies.create(
            childCol * TILE + TILE / 2,
            HUD_HEIGHT + childRow * TILE + TILE / 2,
            spec.texture,
          );
          child.enemyId = this.nextEnemyId;
          this.nextEnemyId += 1;
          child.enemyType = spec.type;
          child.escapeBotSplitUsed = true;
          child.maxHealth = 1;
          child.health = 1;
          child.moveSpeed = spec.speed;
          child.baseMoveSpeed = child.moveSpeed;
          child.moveDirection = { x: 0, y: 0 };
          child.lastCenterKey = cellKey(childCol, childRow);
          child.lastMoveX = child.x;
          child.lastMoveY = child.y;
          child.stuckSince = this.time.now;
          child.pendingTurn = false;
          child.nextRetryAt = 0;
          child.hitCooldownUntil = this.time.now + ESCAPE_BOT_CHILD_COOLDOWN;
          spec.setup(child);
          child.setDepth(5).setScale(0.92);
          if (child.enemyType === "escapeShooter") {
            child.setVelocity(0, 0);
          } else {
            this.chooseEnemyDirection(child, childCol, childRow, true);
          }
        });
        this.updateHud();
      },
    });
  }

  enemyScore(type) {
    return {
      wander: 100,
      chaser: 200,
      ghost: 300,
      pakunman: 250,
      chevalier: 350,
      bakudaso: 300,
      kedama: 400,
      tepodon: 500,
      jksoldier: 100,
      jktank: 100,
      hq: 700,
      jkfire: 380,
      karambit: 130,
      castle: 900,
      teutonic: 650,
      crab: 120,
      pikachu: 450,
      bubble: 180,
      shell: 260,
      drone: 600,
      guardbot: 520,
      sparkrover: 320,
      changebot: 560,
      escapebot: 420,
      escapeShooter: 260,
      escapeHunter: 260,
    }[type] ?? 100;
  }

  awardEnemyScore(enemy) {
    const now = this.time.now;
    if (!this.killCombo || now - this.killCombo.lastAt > 180) {
      this.killCombo = { count: 0, lastAt: now };
    }
    this.killCombo.count += 1;
    this.killCombo.lastAt = now;
    const multiplier = 1 + Math.max(0, this.killCombo.count - 1) * 0.5;
    const base = this.enemyScore(enemy.enemyType);
    const gained = Math.round(base * multiplier);
    this.score += gained;
    this.showScorePopup(enemy.x, enemy.y - 18, gained, multiplier);
    this.updateHud();
  }

  showScorePopup(x, y, gained, multiplier) {
    const label = multiplier > 1 ? `+${gained} x${multiplier.toFixed(1)}` : `+${gained}`;
    const popup = this.add
      .text(x, y, label, {
        ...this.hudStyle(15),
        color: multiplier > 1 ? "#ffb341" : "#ffffff",
      })
      .setOrigin(0.5)
      .setDepth(30);
    this.tweens.add({
      targets: popup,
      y: y - 24,
      alpha: 0,
      scale: multiplier > 1 ? 1.25 : 1,
      duration: 680,
      ease: "Sine.Out",
      onComplete: () => popup.destroy(),
    });
  }

  igniteKedama(enemy) {
    if (!enemy?.active || enemy.kedamaBurning || enemy.kedamaExploding) return;
    enemy.kedamaBurning = true;
    enemy.hitCooldownUntil = this.time.now + ENEMY_HIT_COOLDOWN;
    enemy.setTexture("enemy-kedama-burning");
    enemy.moveSpeed = Math.max(enemy.baseMoveSpeed * 2.35, this.stageConfig.speed + 105);
    enemy.setAlpha(1).setScale(1.08);
    enemy.pendingTurn = false;
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    this.chooseEnemyDirection(enemy, col, row);
    this.tweens.add({
      targets: enemy,
      scale: 1.22,
      duration: 120,
      yoyo: true,
      repeat: -1,
    });
    enemy.kedamaFuseEvent = this.time.delayedCall(5000, () => this.explodeKedama(enemy));
  }

  explodeKedama(enemy) {
    if (!enemy?.active || enemy.kedamaExploding) return;
    enemy.kedamaExploding = true;
    enemy.kedamaFuseEvent?.remove(false);
    this.tweens.killTweensOf(enemy);
    const col = Phaser.Math.Clamp(Math.round((enemy.x - TILE / 2) / TILE), 1, COLS - 2);
    const row = Phaser.Math.Clamp(Math.round((enemy.y - HUD_HEIGHT - TILE / 2) / TILE), 1, ROWS - 2);
    enemy.dying = true;
    enemy.body.enable = false;
    enemy.setVelocity(0, 0);
    this.createExplosionPattern(col, row, 8, enemy);
    this.cameras.main.shake(140, 0.008);
    this.awardEnemyScore(enemy);
    this.tweens.add({
      targets: enemy,
      alpha: 0,
      scale: 0.1,
      duration: 120,
      onComplete: () => {
        enemy.destroy();
        this.updateHud();
      },
    });
  }

  queuePlayerDeath() {
    if (
      !this.gameActive ||
      !this.player?.active ||
      this.player.dying ||
      this.time.now < this.playerInvincibleUntil
    ) {
      return;
    }
    if (this.heartCharges > 0) {
      this.heartCharges -= 1;
      this.playerInvincibleUntil = this.time.now + 1400;
      this.updateHud();
      this.tweens.add({
        targets: this.player,
        alpha: 0.25,
        duration: 80,
        yoyo: true,
        repeat: 8,
        onComplete: () => {
          if (this.player?.active) this.player.setAlpha(1);
        },
      });
      return;
    }
    this.player.dying = true;
    this.playerDeathPending = true;
    this.gameActive = false;
    this.player.setVelocity(0, 0);
  }

  resolvePlayerDeath(time) {
    if (!this.playerDeathPending) return;
    this.playerDeathPending = false;
    this.lives -= 1;
    this.clearTemporaryPowerUpsOnDeath();
    this.updateHud();
    this.player.body.enable = false;
    this.cameras.main.shake(240, 0.012);
    this.tweens.add({
      targets: this.player,
      alpha: 0,
      scale: 0.15,
      angle: 360,
      duration: 480,
      ease: "Back.In",
    });
    this.deathRestartAt = time + 520;
  }

  clearTemporaryPowerUpsOnDeath() {
    const hadRemoteBomb = this.remoteBomb;
    this.punch = false;
    this.glove = false;
    this.wallPass = false;
    this.pierceBomb = false;
    this.remoteBomb = false;

    if (!hadRemoteBomb) return;
    this.bombs.children.iterate((bomb) => {
      if (!bomb?.active || bomb.exploded || bomb.fuseEvent) return;
      bomb.remote = false;
      bomb.fuseEvent = this.time.delayedCall(
        BOMB_FUSE_DURATION,
        () => this.explodeBomb(bomb),
      );
    });
  }

  finishPlayerDeath() {
    this.deathRestartAt = 0;
    if (this.lives <= 0) {
      this.physics.world.isPaused = true;
      setStageMusicActive(false);
      this.showOverlay("GAME OVER", `SCORE  ${this.score}`, "TAP / ENTER TO RETRY", "gameover");
    } else {
      const spawnX = TILE * 1.5;
      const spawnY = HUD_HEIGHT + TILE * 1.5;
      this.player
        .setAlpha(1)
        .setScale(1)
        .setAngle(0)
        .setVisible(true);
      this.player.body.enable = true;
      this.player.body.reset(spawnX, spawnY);
      this.player.setVelocity(0, 0);
      this.player.dying = false;
      this.playerInvincibleUntil = this.time.now + 1600;
      this.gameActive = true;
      this.tweens.add({
        targets: this.player,
        alpha: 0.25,
        duration: 100,
        yoyo: true,
        repeat: 7,
        onComplete: () => {
          if (this.player?.active) this.player.setAlpha(1);
        },
      });
    }
  }

  checkExit() {
    if (!this.exitOpen || this.remainingEnemyCount() > 0) return;
    const distance = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      this.exitSprite.x,
      this.exitSprite.y,
    );
    if (distance > 18) return;
    this.gameActive = false;
    this.physics.world.isPaused = true;
    setStageMusicActive(false);
    this.score += 1000 + this.stageIndex * 250;
    if (this.stageIndex >= STAGES.length - 1) {
      this.showOverlay(
        "ALL CLEAR!",
        `FINAL SCORE  ${this.score}\n20 STAGES COMPLETE`,
        "TAP / ENTER TO PLAY AGAIN",
        "victory",
      );
    } else {
      this.showOverlay(
        "STAGE CLEAR",
        `SCORE  ${this.score}`,
        `NEXT  STAGE ${String(this.stageIndex + 2).padStart(2, "0")}`,
        "clear",
      );
      this.nextStageAt = this.time.now + 1500;
    }
  }

  upgradeLevelCost(type, level) {
    const costs = {
      bomb: 500 + level * 300,
      fire: 600 + level * 350,
      speed: 450 + level * 250,
    };
    return costs[type] ?? 0;
  }

  upgradeMultiCost(type, amount, extra = 0) {
    const current = type === "bomb" ? this.bombLevel : type === "fire" ? this.fireLevel : this.speedLevel;
    let cost = extra;
    for (let index = 0; index < amount; index += 1) {
      cost += this.upgradeLevelCost(type, current + index);
    }
    return cost;
  }

  lifeUpgradeCost(amount) {
    return 850 * amount + Math.max(0, this.lives - 1) * 180 * amount + (amount - 1) * 450;
  }

  makeUpgradePool() {
    const speed = 132 + this.speedLevel * 12;
    const canUpgradeBomb = (amount) => this.bombLimit + amount <= POWER_MAX.bombLimit;
    const canUpgradeFire = (amount) => this.blastRadius + amount <= POWER_MAX.blastRadius;
    const canUpgradeSpeed = (amount) => this.speedLevel + amount <= POWER_MAX.speedLevel;
    const pool = [
      {
        id: "bomb1",
        rarity: "common",
        title: "BOMB +1",
        detail: `同時設置 ${this.bombLimit} > ${this.bombLimit + 1}`,
        level: this.bombLevel,
        cost: this.upgradeMultiCost("bomb", 1),
        available: canUpgradeBomb(1),
        apply: () => { this.bombLevel += 1; },
      },
      {
        id: "fire1",
        rarity: "common",
        title: "FIRE +1",
        detail: `爆風距離 ${this.blastRadius} > ${this.blastRadius + 1}`,
        level: this.fireLevel,
        cost: this.upgradeMultiCost("fire", 1),
        available: canUpgradeFire(1),
        apply: () => { this.fireLevel += 1; },
      },
      {
        id: "speed1",
        rarity: "common",
        title: "SPEED +1",
        detail: `移動速度 ${speed} > ${speed + 12}`,
        level: this.speedLevel,
        cost: this.upgradeMultiCost("speed", 1),
        available: canUpgradeSpeed(1),
        apply: () => { this.speedLevel += 1; },
      },
      {
        id: "life1",
        rarity: "common",
        title: "LIFE +1",
        detail: `残機 ${this.lives} > ${this.lives + 1}`,
        level: this.lives,
        cost: this.lifeUpgradeCost(1),
        apply: () => { this.lives += 1; },
      },
      {
        id: "bomb2",
        rarity: "rare",
        title: "BOMB +2",
        detail: `同時設置 ${this.bombLimit} > ${this.bombLimit + 2}`,
        level: this.bombLevel,
        cost: this.upgradeMultiCost("bomb", 2, 500),
        available: canUpgradeBomb(2),
        apply: () => { this.bombLevel += 2; },
      },
      {
        id: "fire2",
        rarity: "rare",
        title: "FIRE +2",
        detail: `爆風距離 ${this.blastRadius} > ${this.blastRadius + 2}`,
        level: this.fireLevel,
        cost: this.upgradeMultiCost("fire", 2, 500),
        available: canUpgradeFire(2),
        apply: () => { this.fireLevel += 2; },
      },
      {
        id: "speed2",
        rarity: "rare",
        title: "SPEED +2",
        detail: `移動速度 ${speed} > ${speed + 24}`,
        level: this.speedLevel,
        cost: this.upgradeMultiCost("speed", 2, 500),
        available: canUpgradeSpeed(2),
        apply: () => { this.speedLevel += 2; },
      },
      {
        id: "life2",
        rarity: "rare",
        title: "LIFE +2",
        detail: `残機 ${this.lives} > ${this.lives + 2}`,
        level: this.lives,
        cost: this.lifeUpgradeCost(2),
        apply: () => { this.lives += 2; },
      },
      {
        id: "bomb3",
        rarity: "epic",
        title: "BOMB +3",
        detail: `同時設置 ${this.bombLimit} > ${this.bombLimit + 3}`,
        level: this.bombLevel,
        cost: this.upgradeMultiCost("bomb", 3, 1500),
        available: canUpgradeBomb(3),
        apply: () => { this.bombLevel += 3; },
      },
      {
        id: "fire3",
        rarity: "epic",
        title: "FIRE +3",
        detail: `爆風距離 ${this.blastRadius} > ${this.blastRadius + 3}`,
        level: this.fireLevel,
        cost: this.upgradeMultiCost("fire", 3, 1500),
        available: canUpgradeFire(3),
        apply: () => { this.fireLevel += 3; },
      },
      {
        id: "speed3",
        rarity: "epic",
        title: "SPEED +3",
        detail: `移動速度 ${speed} > ${speed + 36}`,
        level: this.speedLevel,
        cost: this.upgradeMultiCost("speed", 3, 1500),
        available: canUpgradeSpeed(3),
        apply: () => { this.speedLevel += 3; },
      },
      {
        id: "punch",
        rarity: "epic",
        title: "PUNCH",
        detail: "歩いて爆弾を1マス押せる",
        level: this.punch ? "OWNED" : 0,
        cost: SINGLE_UPGRADE_COST.punch,
        owned: this.punch,
        apply: () => { this.punch = true; },
      },
      {
        id: "glove",
        rarity: "epic",
        title: "GLOVE",
        detail: "Eで隣の爆弾を3マス投げる",
        level: this.glove ? "OWNED" : 0,
        cost: SINGLE_UPGRADE_COST.glove,
        owned: this.glove,
        apply: () => { this.glove = true; },
      },
      {
        id: "wallPass",
        rarity: "epic",
        title: "WALL PASS",
        detail: "通常の壊せる壁を通過",
        level: this.wallPass ? "OWNED" : 0,
        cost: SINGLE_UPGRADE_COST.wallPass,
        owned: this.wallPass,
        apply: () => { this.wallPass = true; },
      },
      {
        id: "pierceBomb",
        rarity: "epic",
        title: "PIERCE BOMB",
        detail: "爆風が壊せる壁を貫通",
        level: this.pierceBomb ? "OWNED" : 0,
        cost: SINGLE_UPGRADE_COST.pierceBomb,
        owned: this.pierceBomb,
        apply: () => { this.pierceBomb = true; },
      },
      {
        id: "remoteBomb",
        rarity: "epic",
        title: "REMOTE",
        detail: "爆弾がEで任意起爆になる",
        level: this.remoteBomb ? "OWNED" : 0,
        cost: SINGLE_UPGRADE_COST.remoteBomb,
        owned: this.remoteBomb,
        apply: () => { this.remoteBomb = true; },
      },
      {
        id: "heart",
        rarity: "rare",
        title: "HEART",
        detail: `被弾無効 ${this.heartCharges} > ${this.heartCharges + 1}`,
        level: this.heartCharges,
        cost: 1600 + this.heartCharges * 500,
        apply: () => { this.heartCharges += 1; },
      },
      {
        id: "life3",
        rarity: "epic",
        title: "LIFE +3",
        detail: `残機 ${this.lives} > ${this.lives + 3}`,
        level: this.lives,
        cost: this.lifeUpgradeCost(3),
        apply: () => { this.lives += 3; },
      },
    ];
    return pool.filter((item) => !item.owned && item.available !== false);
  }

  rollUpgradeRarity() {
    const roll = Math.random();
    if (roll < 0.05) return "epic";
    if (roll < 0.3) return "rare";
    return "common";
  }

  generateShopItems() {
    const pool = this.makeUpgradePool();
    const selected = [];
    for (let slot = 0; slot < 3; slot += 1) {
      const rarity = this.rollUpgradeRarity();
      let choices = pool.filter(
        (item) => item.rarity === rarity && !selected.some((selectedItem) => selectedItem.id === item.id),
      );
      if (choices.length === 0) {
        choices = pool.filter(
          (item) => item.rarity === "common" && !selected.some((selectedItem) => selectedItem.id === item.id),
        );
      }
      if (choices.length === 0) {
        choices = pool.filter((item) => !selected.some((selectedItem) => selectedItem.id === item.id));
      }
      if (choices.length === 0) break;
      selected.push(choices[Math.floor(Math.random() * choices.length)]);
    }
    return selected;
  }

  showUpgradeShop() {
    this.nextStageAt = 0;
    if (this.overlay) {
      this.tweens.killTweensOf(this.overlay.list);
      this.overlay.destroy();
    }
    this.overlayMode = "shop";
    this.shopItems = this.generateShopItems();

    const shade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x07101f, 0.94);
    const title = this.add
      .text(WIDTH / 2, 105, "POWER UP SHOP", {
        ...this.hudStyle(34),
        color: "#35d9ff",
      })
      .setOrigin(0.5);
    const score = this.add
      .text(WIDTH / 2, 151, `SCORE  ${this.score}`, {
        ...this.hudStyle(18),
        color: "#ffffff",
      })
      .setOrigin(0.5);
    const status = this.add
      .text(WIDTH / 2, 495, "1 / 2 / 3 で購入", {
        ...this.hudStyle(14),
        color: "#8fa4c7",
      })
      .setOrigin(0.5);
    const children = [shade, title, score, status];

    this.shopItems.forEach((item, index) => {
      const x = 120 + index * 210;
      const cost = item.cost;
      const affordable = this.score >= cost;
      const rarity = UPGRADE_RARITIES[item.rarity];
      const card = this.add
        .rectangle(x, 315, 182, 230, 0x17213b, 1)
        .setStrokeStyle(3, affordable ? rarity.color : 0x506080)
        .setInteractive({ useHandCursor: true });
      const keyLabel = this.add
        .text(x - 70, 218, String(index + 1), {
          ...this.hudStyle(16),
          color: affordable ? "#ffffff" : "#687895",
        })
        .setOrigin(0.5);
      const rarityLabel = this.add
        .text(x, 226, rarity.label, {
          ...this.hudStyle(11),
          color: affordable ? `#${rarity.color.toString(16).padStart(6, "0")}` : "#687895",
        })
        .setOrigin(0.5);
      const itemTitle = this.add
        .text(x, 265, item.title, {
          ...this.hudStyle(22),
          color: affordable ? `#${rarity.color.toString(16).padStart(6, "0")}` : "#687895",
          align: "center",
        })
        .setOrigin(0.5);
      const detail = this.add
        .text(x, 323, item.detail, {
          ...this.hudStyle(13),
          color: affordable ? "#eff6ff" : "#687895",
          align: "center",
        })
        .setOrigin(0.5);
      const level = this.add
        .text(x, 365, `LEVEL ${item.level}`, {
          ...this.hudStyle(12),
          color: "#8fa4c7",
        })
        .setOrigin(0.5);
      const price = this.add
        .text(x, 407, `${cost} SCORE`, {
          ...this.hudStyle(15),
          color: affordable ? "#ffb341" : "#ff4d6d",
        })
        .setOrigin(0.5);

      card.on("pointerdown", () => this.buyUpgrade(index));
      card.on("pointerover", () => {
        if (affordable) card.setFillStyle(0x263759);
      });
      card.on("pointerout", () => card.setFillStyle(0x17213b));
      children.push(card, keyLabel, rarityLabel, itemTitle, detail, level, price);
    });

    const skip = this.add
      .text(WIDTH / 2, 545, "SKIP  (ESC)", {
        ...this.hudStyle(16),
        color: "#8fa4c7",
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.advanceToNextStage());
    children.push(skip);
    this.shopStatusText = status;
    this.overlay = this.add.container(0, 0, children).setDepth(50);
  }

  buyUpgrade(slot) {
    if (this.overlayMode !== "shop") return;
    const item = this.shopItems?.[slot];
    if (!item) return;
    const cost = item.cost;
    if (this.score < cost) {
      this.shopStatusText?.setText("SCORE が足りません").setColor("#ff4d6d");
      return;
    }

    this.score -= cost;
    item.apply();
    this.advanceToNextStage();
  }

  advanceToNextStage() {
    if (this.overlayMode !== "shop") return;
    this.nextStageAt = 0;
    this.scene.restart({
      stageIndex: this.stageIndex + 1,
      ...this.currentRunState(),
      showIntro: false,
      startImmediately: false,
    });
  }

  currentRunState() {
    return {
      lives: this.lives,
      score: this.score,
      bombLevel: this.bombLevel,
      fireLevel: this.fireLevel,
      speedLevel: this.speedLevel,
      punch: this.punch,
      glove: this.glove,
      wallPass: this.wallPass,
      pierceBomb: this.pierceBomb,
      remoteBomb: this.remoteBomb,
      heartCharges: this.heartCharges,
    };
  }

  handleDebugConsoleKey(event) {
    if (!event.shiftKey || !event.altKey || !event.ctrlKey || event.repeat) return;
    event.preventDefault();
    this.toggleDebugConsole();
  }

  toggleDebugConsole() {
    if (this.overlayMode === "debug") {
      this.closeDebugConsole();
      return;
    }
    if (this.overlayMode) return;
    this.showDebugConsole();
  }

  showDebugConsole() {
    this.debugWasActive = this.gameActive;
    this.debugWasPaused = this.physics.world.isPaused || this.isPaused;
    this.overlayMode = "debug";
    this.gameActive = false;
    this.physics.world.isPaused = true;
    setStageMusicActive(false);
    this.debugStageIndex = this.stageIndex;

    const shade = this.add
      .rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x07101f, 0.94)
      .setInteractive();
    const title = this.add
      .text(WIDTH / 2, 42, "DEBUG CONSOLE", {
        ...this.hudStyle(24),
        color: "#ffb341",
      })
      .setOrigin(0.5);
    const help = this.add
      .text(WIDTH / 2, 72, "クリックで調整 / APPLY STAGEで指定ステージへ移動 / CLOSEで再開", {
        ...this.hudStyle(11),
        color: "#8fa4c7",
      })
      .setOrigin(0.5);
    this.debugRows = [];
    this.debugContainer = this.add.container(0, 0, [shade, title, help]).setDepth(80);
    this.renderDebugConsole();
  }

  renderDebugConsole() {
    this.debugRows.forEach((object) => object.destroy());
    this.debugRows = [];
    const add = (object) => {
      this.debugRows.push(object);
      this.debugContainer.add(object);
      return object;
    };
    const button = (x, y, label, onClick, color = "#eff6ff") =>
      add(
        this.add
          .text(x, y, label, {
            ...this.hudStyle(13),
            color,
            backgroundColor: "#17213b",
            padding: { x: 8, y: 5 },
          })
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", onClick),
      );
    const valueRow = (y, label, value, minus, plus) => {
      add(
        this.add
          .text(125, y, label, {
            ...this.hudStyle(14),
            color: "#8fa4c7",
          })
          .setOrigin(0, 0.5),
      );
      button(330, y, "-", () => {
        minus();
        this.refreshDerivedPowerState();
        this.renderDebugConsole();
      });
      add(
        this.add
          .text(405, y, String(value), {
            ...this.hudStyle(15),
            color: "#ffffff",
          })
          .setOrigin(0.5),
      );
      button(480, y, "+", () => {
        plus();
        this.refreshDerivedPowerState();
        this.renderDebugConsole();
      });
    };
    const toggleRow = (y, label, prop) => {
      add(
        this.add
          .text(125, y, label, {
            ...this.hudStyle(14),
            color: "#8fa4c7",
          })
          .setOrigin(0, 0.5),
      );
      button(405, y, this[prop] ? "ON" : "OFF", () => {
        this[prop] = !this[prop];
        this.refreshDerivedPowerState();
        this.renderDebugConsole();
      }, this[prop] ? "#ffb341" : "#687895");
    };

    valueRow(115, "STAGE", this.debugStageIndex + 1, () => {
      this.debugStageIndex = Math.max(0, this.debugStageIndex - 1);
    }, () => {
      this.debugStageIndex = Math.min(STAGES.length - 1, this.debugStageIndex + 1);
    });
    valueRow(155, "SCORE", this.score, () => {
      this.score = Math.max(0, this.score - 500);
    }, () => {
      this.score += 500;
    });
    valueRow(195, "LIFE", this.lives, () => {
      this.lives = Math.max(1, this.lives - 1);
    }, () => {
      this.lives += 1;
    });
    valueRow(235, "HEART", this.heartCharges, () => {
      this.heartCharges = Math.max(0, this.heartCharges - 1);
    }, () => {
      this.heartCharges += 1;
    });
    valueRow(275, "BOMB LIMIT", this.bombLimit, () => {
      this.bombLevel = Math.max(0, this.bombLevel - 1);
    }, () => {
      this.bombLevel = Math.min(POWER_MAX.bombLimit - 1, this.bombLevel + 1);
    });
    valueRow(315, "FIRE RANGE", this.blastRadius, () => {
      this.fireLevel = Math.max(0, this.fireLevel - 1);
    }, () => {
      this.fireLevel = Math.min(POWER_MAX.blastRadius - 2, this.fireLevel + 1);
    });
    valueRow(355, "SPEED LEVEL", this.speedLevel, () => {
      this.speedLevel = Math.max(0, this.speedLevel - 1);
    }, () => {
      this.speedLevel = Math.min(POWER_MAX.speedLevel, this.speedLevel + 1);
    });

    toggleRow(405, "PUNCH", "punch");
    toggleRow(445, "GLOVE", "glove");
    toggleRow(485, "WALL PASS", "wallPass");
    toggleRow(525, "PIERCE BOMB", "pierceBomb");
    toggleRow(565, "REMOTE", "remoteBomb");

    button(165, 615, "APPLY STAGE", () => this.applyDebugStage(), "#35d9ff");
    button(360, 615, "CLOSE", () => this.closeDebugConsole(), "#ffffff");
    button(525, 615, "RESET POWER", () => {
      this.bombLevel = 0;
      this.fireLevel = 0;
      this.speedLevel = 0;
      this.punch = false;
      this.glove = false;
      this.wallPass = false;
      this.pierceBomb = false;
      this.remoteBomb = false;
      this.heartCharges = 0;
      this.refreshDerivedPowerState();
      this.renderDebugConsole();
    }, "#ff4d6d");

    this.updateHud();
  }

  refreshDerivedPowerState() {
    this.bombLevel = Phaser.Math.Clamp(this.bombLevel, 0, POWER_MAX.bombLimit - 1);
    this.fireLevel = Phaser.Math.Clamp(this.fireLevel, 0, POWER_MAX.blastRadius - 2);
    this.speedLevel = Phaser.Math.Clamp(this.speedLevel, 0, POWER_MAX.speedLevel);
    this.bombLimit = 1 + this.bombLevel;
    this.blastRadius = 2 + this.fireLevel;
  }

  closeDebugConsole() {
    this.debugContainer?.destroy();
    this.debugContainer = null;
    this.debugRows = [];
    this.overlayMode = null;
    this.refreshDerivedPowerState();
    this.updateHud();
    if (this.debugWasActive) {
      this.gameActive = true;
      this.physics.world.isPaused = this.debugWasPaused;
      setStageMusicActive(!this.debugWasPaused);
    }
    this.debugWasActive = false;
    this.debugWasPaused = false;
  }

  applyDebugStage() {
    const stageIndex = this.debugStageIndex ?? this.stageIndex;
    this.debugContainer?.destroy();
    this.debugContainer = null;
    this.debugRows = [];
    this.overlayMode = null;
    this.refreshDerivedPowerState();
    this.jumpToStage(stageIndex);
  }

  jumpToStage(stageIndex) {
    this.scene.restart({
      stageIndex,
      ...this.currentRunState(),
      showIntro: false,
      startImmediately: false,
    });
  }

  restartStage() {
    if (this.overlayMode === "start" || this.overlayMode === "victory") return;
    this.scene.restart({
      stageIndex: this.stageIndex,
      ...this.currentRunState(),
      showIntro: false,
      startImmediately: false,
    });
  }

  newGame() {
    this.scene.restart({
      stageIndex: 0,
      lives: 3,
      score: 0,
      bombLevel: 0,
      fireLevel: 0,
      speedLevel: 0,
      punch: false,
      glove: false,
      wallPass: false,
      pierceBomb: false,
      remoteBomb: false,
      heartCharges: 0,
      showIntro: false,
      startImmediately: false,
    });
  }

  togglePause() {
    if (!this.player?.active || this.overlayMode) return;
    this.isPaused = !this.isPaused;
    this.physics.world.isPaused = this.isPaused;
    if (this.isPaused) {
      setStageMusicActive(false);
      this.pauseLabel = this.add
        .text(WIDTH / 2, HEIGHT / 2, "PAUSED", this.hudStyle(40))
        .setOrigin(0.5)
        .setDepth(60);
    } else {
      setStageMusicActive(true);
      this.pauseLabel?.destroy();
      this.pauseLabel = null;
    }
  }

  updateHud() {
    if (!this.stageText) return;
    this.stageText.setText(`STAGE ${String(this.stageIndex + 1).padStart(2, "0")}`);
    this.enemyText.setText(`ENEMY  ${this.remainingEnemyCount()}`);
    const heart = this.heartCharges > 0 ? ` H${this.heartCharges}` : "";
    this.infoText.setText(`LIFE ${this.lives}${heart}   SCORE ${this.score}`);
    this.updateExitAppearance();
  }

  remainingEnemyCount() {
    if (!this.enemies) return 0;
    return this.enemies
      .getChildren()
      .filter((enemy) => enemy?.active && !enemy.nonDefeatable && !enemy.dying).length;
  }

  updateExitAppearance() {
    if (!this.exitSprite) return;
    const allEnemiesDefeated = this.remainingEnemyCount() === 0;
    this.exitSprite.setTexture(this.exitOpen && allEnemiesDefeated ? "exit-clear" : "exit-hidden");
  }
}

function resolveOpeningImageSource(file, folderIndex = 0) {
  return `${OPENING_IMAGE_FOLDERS[folderIndex]}/${file}`;
}

function startPhaserGame() {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game-container",
    width: WIDTH,
    height: HEIGHT,
    backgroundColor: "#0b1427",
    pixelArt: true,
    roundPixels: true,
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: BlastGame,
  });
}

function startDomOpening() {
  const container = document.querySelector("#game-container");
  document.querySelector("#loading-message")?.remove();
  if (!container) {
    startPhaserGame();
    return;
  }

  const overlay = document.createElement("div");
  overlay.className = "op-overlay";
  overlay.innerHTML = `
    <img class="op-image" alt="" />
    <button class="op-sound-button" type="button" aria-label="OP BGMを再生">♪</button>
    <div class="op-start-screen"></div>
    <div class="op-blackout-screen"></div>
    <div class="op-caption"></div>
    <div class="op-prompt" aria-hidden="true">
      <span class="op-press">PRESS</span>
      <span class="op-enter">Enter key</span>
    </div>
    <div class="op-error"></div>
  `;
  container.appendChild(overlay);

  const image = overlay.querySelector(".op-image");
  const startScreen = overlay.querySelector(".op-start-screen");
  const blackoutScreen = overlay.querySelector(".op-blackout-screen");
  const soundButton = overlay.querySelector(".op-sound-button");
  const caption = overlay.querySelector(".op-caption");
  const error = overlay.querySelector(".op-error");
  let slideIndex = 0;
  let timerId = null;
  let blackoutTimerId = null;
  let skipHoldTimerId = null;
  let openingStarted = false;
  let started = false;
  const openingBgm = new Audio(OPENING_BGM_SRC);
  openingBgm.loop = false;
  openingBgm.volume = 0.58;
  openingBgm.preload = "auto";
  const titleBgm = new Audio(TITLE_BGM_SRC);
  titleBgm.loop = true;
  titleBgm.volume = 0.55;
  titleBgm.preload = "auto";

  const playOpeningBgm = () => {
    if (openingBgm.paused) {
      openingBgm.play().then(
        () => soundButton?.classList.add("is-playing"),
        () => soundButton?.classList.remove("is-playing"),
      );
    }
  };

  const stopOpeningBgm = () => {
    openingBgm.pause();
    openingBgm.currentTime = 0;
  };

  const playTitleBgm = () => {
    stopOpeningBgm();
    if (titleBgm.paused) titleBgm.play().catch(() => {});
  };

  const stopTitleBgm = () => {
    titleBgm.pause();
    titleBgm.currentTime = 0;
  };

  const clearSkipHoldTimer = () => {
    window.clearTimeout(skipHoldTimerId);
    skipHoldTimerId = null;
  };

  const startOpeningPlayback = () => {
    if (openingStarted) return;
    openingStarted = true;
    overlay.classList.remove("is-waiting");
    startScreen?.remove();
    openingBgm.currentTime = 0;
    playOpeningBgm();
    showSlide(0, true);
  };

  const startGameFromOpening = () => {
    if (started) return;
    started = true;
    window.clearTimeout(timerId);
    window.clearTimeout(blackoutTimerId);
    clearSkipHoldTimer();
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    stopOpeningBgm();
    stopTitleBgm();
    overlay.remove();
    startPhaserGame();
  };

  const cleanupAndStart = () => {
    if (!openingStarted || slideIndex < OPENING_SLIDES.length - 1) return;
    startGameFromOpening();
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter") return;
    if (!skipHoldTimerId) {
      skipHoldTimerId = window.setTimeout(() => {
        if (!started) startGameFromOpening();
      }, OPENING_SKIP_HOLD_DURATION);
    }
    if (!openingStarted) {
      startOpeningPlayback();
    } else {
      cleanupAndStart();
    }
  };

  const handleKeyUp = (event) => {
    if (event.key === "Enter") clearSkipHoldTimer();
  };

  const setSlideImage = (slide, folderIndex = 0) => {
    if (folderIndex >= OPENING_IMAGE_FOLDERS.length) {
      error.textContent = `OP画像が見つかりません: ${slide.file}`;
      return;
    }

    image.onerror = () => setSlideImage(slide, folderIndex + 1);
    image.onload = () => {
      image.classList.remove("is-loading");
      error.textContent = "";
    };
    image.classList.add("is-loading");
    image.src = resolveOpeningImageSource(slide.file, folderIndex);
  };

  const openingSlideDuration = (index) => {
    const slide = OPENING_SLIDES[index];
    if (slide?.file === "12.png") {
      return OPENING_DESCEND_MOTION_DURATION + OPENING_DESCEND_HOLD_DURATION + OPENING_DESCEND_BLACKOUT_DURATION;
    }
    return OPENING_SLIDE_DURATIONS[index] ?? OPENING_SLIDE_DURATION;
  };

  const applySlideMotion = (index, duration) => {
    image.style.transition = "none";
    image.style.opacity = index === 0 ? "0" : "1";
    image.style.transform = "scale(1)";
    image.getBoundingClientRect();

    if (index === 0) {
      image.style.transition = `opacity ${OPENING_FADE_IN_DURATION}ms ease, transform ${duration}ms linear`;
      image.style.opacity = "1";
      image.style.transform = "scale(1.08)";
    } else if (index === 1) {
      image.style.transition = `transform ${duration}ms linear`;
      image.style.transform = "scale(1.08)";
    } else if (OPENING_SLIDES[index]?.file === "12.png") {
      image.style.transform = "translateY(-50%)";
      image.getBoundingClientRect();
      image.style.transition = `transform ${OPENING_DESCEND_MOTION_DURATION}ms linear`;
      image.style.transform = "translateY(0)";
    }
  };

  const showSlide = (index, scheduleNext = openingStarted) => {
    window.clearTimeout(timerId);
    window.clearTimeout(blackoutTimerId);
    slideIndex = index;
    const slide = OPENING_SLIDES[index];
    const duration = openingSlideDuration(index);
    blackoutScreen?.classList.remove("is-active");
    overlay.classList.toggle("is-final", index === OPENING_SLIDES.length - 1);
    caption.textContent = slide.caption ?? "";
    setSlideImage(slide);
    applySlideMotion(index, duration);
    if (slide?.file === "12.png") {
      blackoutTimerId = window.setTimeout(() => {
        blackoutScreen?.classList.add("is-active");
      }, OPENING_DESCEND_MOTION_DURATION + OPENING_DESCEND_HOLD_DURATION);
    }
    if (slide?.file === "13.png") playTitleBgm();

    if (scheduleNext && index < OPENING_SLIDES.length - 1) {
      timerId = window.setTimeout(() => showSlide(index + 1), duration);
    }
  };

  overlay.classList.add("is-waiting");
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  soundButton?.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
    startOpeningPlayback();
  });
  overlay.addEventListener("pointerdown", () => {
    if (!openingStarted) {
      startOpeningPlayback();
    } else {
      cleanupAndStart();
    }
  });
  showSlide(0, false);
}

if (new URLSearchParams(window.location.search).has("skipOp")) {
  window.__superKomatsuGame = startPhaserGame();
} else {
  startDomOpening();
}
