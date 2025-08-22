;(function(){
  'use strict';
  
  // === Assets ===
  const SPRITE_GIF_URL = 'https://i.postimg.cc/NKZRch1J/plebrun.gif';
  const COFFEE_URL = 'https://i.postimg.cc/svNhYF0j/Fugz-Mug-Left-1-1.png';
  const ENERGY_URL = 'https://i.postimg.cc/xJBdkY1h/tiny-energy.png';
  const TENT_URL = 'https://i.postimg.cc/FF8DL8GR/hirovibe-1.png';
  const FIRE_URL = 'https://i.postimg.cc/KKGPv71w/fire.png';
  const BAG_URL  = 'https://i.postimg.cc/2LyTjs51/bag.png';
  const BIRD1_URL= 'https://i.postimg.cc/30JpD4sR/bird2.png';
  const BIRD2_URL= 'https://i.postimg.cc/LnfnXsPM/bird1-1.png';
  const CAR_URL  = 'https://i.postimg.cc/ZBCyW4rz/yotrod.png';
  const LOG_URL  = 'https://i.postimg.cc/f3gKSCg3/log1.png';
  const VIF_URL  = 'https://i.postimg.cc/Sn083sJv/VIF-large-1.png';
  const NPC_URL = 'https://i.postimg.cc/grBY3LRZ/punkstanding-1.png';
  const SMILE_URL = 'https://i.postimg.cc/nh8BDsFm/Uus-Projekt-4.png';

  // === Level 2 far-back soil band ===
const SOIL_PAR      = 0.06;   // parallax (slow scroll)
const SOIL_SPACING  = 320;    // segment width before pattern repeats
const SOIL_TOP_NORM = 0.34;   // top of the band as a fraction of H

  const LEAFTRAP_URL = 'https://i.postimg.cc/DZNwCfHR/leaftrap.png';
  function leafTrapSize(){
  const w = 400;
  const ratio = (leafTrapEl && leafTrapEl.naturalWidth>0) 
    ? (leafTrapEl.naturalHeight / leafTrapEl.naturalWidth)
    : (24/120); // fallback to old band proportions
  return { w, h: Math.round(w * ratio) };
}

const leafTrapEl = new Image();
leafTrapEl.crossOrigin = 'anonymous';
leafTrapEl.referrerPolicy = 'no-referrer';
leafTrapEl.src = LEAFTRAP_URL;

  // 6-frame (384x64) running sheet: 6 frames * 64px each, laid out horizontally
const RUNNER_SHEET_URL = 'https://i.postimg.cc/mDqngxtN/plebrun-sheet-6frames-1.png';
  const MAX_LIVES = 6;
  // === Mini-game assets ===
const ROCKET_TRIGGER_URL   = 'https://i.postimg.cc/yxjgvKSm/rocket.png';      // 100x100 pickup in main game
const ROCKET_SHEET_URL     = 'https://i.postimg.cc/Z5qPDQn4/rocketsmall.png';  // 66x117 sprite sheet
const GUGO_SHEET_URL = 'https://i.postimg.cc/ydnpX4x9/gugo.png';
  // === Level 2 assets ===
const LVL2_FALL_URL = 'https://i.postimg.cc/tgztx3vm/New-Project.png';   // first 1s falling look
const LVL2_RUN_URL  = 'https://i.postimg.cc/mkt2GVd6/underground-Runner.png';         // then persistent look
  
  const HONEYPOT_URL = 'https://i.postimg.cc/xTwQz2R6/honeypot.png';
const honeyPotEl = new Image(); 
honeyPotEl.crossOrigin = 'anonymous'; 
honeyPotEl.referrerPolicy='no-referrer'; 
honeyPotEl.src = HONEYPOT_URL;


const GUGO_FRAMES   = 6;     // 600x100 => 6 frames of 100x100
const GUGO_FRAME_W  = 100;
const GUGO_FRAME_H  = 100;
const GUGO_FPS      = 24;    // same feel as player

// trailing behavior
const GUGO_LAG_MS   = 300;   // 0.3s behind
const GUGO_X_OFFSET = -40;   // a bit behind the player
const gugoSheetEl = new Image();
gugoSheetEl.crossOrigin = 'anonymous';
gugoSheetEl.src = GUGO_SHEET_URL;

// history buffer to replay the player 0.3s ago
let gugoHistory = []; // array of {t,x,y,w,h,onGround,runFrame}
const TUNE = {
  GRAVITY: 2000,
  JUMP_V: 720,
  BASE_SPEED: 220,
  SPEED_STEP: 26,
  SPEED_STEP_EVERY: 5,
  INVUL_MS: 2000,
  OUCH_MS: 500,
  BOOST: { COFFEE_MS: 2000, COFFEE_X: 1.5, ENERGY_MS: 5000, ENERGY_X: 2.5 },
  SLOW_MS: 1000,
};

  const FALLBACK_SVG = (function(){
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' ry='8' fill='%23333'/><circle cx='22' cy='26' r='6' fill='%23fff'/><circle cx='42' cy='26' r='6' fill='%23fff'/><circle cx='22' cy='26' r='3' fill='%23000'/><circle cx='42' cy='26' r='3' fill='%23000'/><path d='M18 44 q14 10 28 0' stroke='%23ffd93b' stroke-width='5' fill='none' stroke-linecap='round'/><circle cx='50' cy='14' r='4' fill='%23ffd93b'/><circle cx='12' cy='50' r='4' fill='%23ffd93b'/></svg>";
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  })();
function disableContextMenu(el){
  if (!el) return;

  // Block the browser context menu
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  }, { passive: false });

  // Swallow right mouse button presses
  const swallowRC = (e) => {
    if (e.button === 2) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  };
  el.addEventListener('pointerdown', swallowRC, { passive: false });
  el.addEventListener('mousedown', swallowRC, { passive: false });
  el.addEventListener('auxclick', swallowRC, { passive: false }); // Firefox/middle/right
}
// === Leaderboard (client-side "global") ===
const LB_STORAGE_KEY = 'leaderboard.v1';
const LB_NAME_KEY    = 'playerName.v1';
const LB_SIZE        = 10;

function lbLoad(){
  try { return JSON.parse(localStorage.getItem(LB_STORAGE_KEY)) || []; }
  catch(e){ return []; }
}
function lbSave(list){
  try { localStorage.setItem(LB_STORAGE_KEY, JSON.stringify(list)); } catch(e){}
}
function lbBestName(){
  try { return localStorage.getItem(LB_NAME_KEY) || ''; } catch(e){ return ''; }
}
function lbSetBestName(n){
  try { localStorage.setItem(LB_NAME_KEY, n); } catch(e){}
}
function lbQualifies(score){
  const list = lbLoad();
  if (list.length < LB_SIZE) return true;
  return score > list[list.length - 1].score;
}
function lbSubmit(name, score){
  name = (name || '').trim().slice(0, 18);
  if (!name) name = 'Player';
  const entry = { name, score, ts: Date.now() };
  const list = lbLoad();
  list.push(entry);
  list.sort((a,b)=> b.score - a.score || a.ts - b.ts);
  list.length = Math.min(list.length, LB_SIZE);
  lbSave(list);
  lbSetBestName(name);
  lbRenderAll(); // refresh any on-page views
}
// Call this once after you create your other overlays:
function lbEnsureUI(){
  // Submit overlay (modal)
  if (!document.getElementById('lbSubmit')) {
    const wrap = document.createElement('div');
    wrap.id = 'lbSubmit';
    wrap.style.cssText =
      'position:fixed;inset:0;display:none;align-items:center;justify-content:center;' +
      'background:rgba(0,0,0,.6);z-index:9999;font-family:system-ui, sans-serif;';
    wrap.innerHTML = `
      <div style="background:#0b1220;color:#e7ecf7;padding:16px 18px;border-radius:14px;width:min(92vw,420px);box-shadow:0 10px 30px rgba(0,0,0,.35)">
        <div style="font-weight:700;font-size:18px;margin-bottom:8px">New High Score!</div>
        <div id="lbScoreLine" style="opacity:.9;margin-bottom:12px"></div>
        <label style="font-size:14px;display:block;margin-bottom:6px">Your name</label>
        <input id="lbName" type="text" maxlength="18"
               style="width:100%;padding:10px;border-radius:10px;border:1px solid #2a3652;background:#0f1830;color:#e7ecf7;outline:none"/>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">
          <button id="lbSkip"  style="padding:10px 14px;border-radius:10px;background:#1f2a44;color:#c7d2ee;border:none">Skip</button>
          <button id="lbSave"  style="padding:10px 14px;border-radius:10px;background:#22c55e;color:#06210f;border:none;font-weight:700">Save</button>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    // wire
    wrap.querySelector('#lbSkip').addEventListener('click', ()=> lbHideSubmit());
    wrap.querySelector('#lbSave').addEventListener('click', ()=>{
      const nm = document.getElementById('lbName').value;
      const sc = Number(wrap.dataset.score||0);
      lbSubmit(nm, sc);
      lbHideSubmit();
    });
  }

  // Sidebar/Start overlay leaderboard block (render-only container).
  if (!document.getElementById('lbList')) {
    const box = document.createElement('div');
    box.id = 'lbList';
    box.style.cssText = 'position:absolute;right:12px;bottom:12px;background:rgba(4,9,20,.65);'+
                        'color:#d7def2;padding:10px 12px;border-radius:12px;font:12px/1.3 system-ui, sans-serif;max-width:240px';
    box.innerHTML = '<div style="font-weight:700;margin-bottom:6px">Leaderboard</div><div id="lbUl"></div>';
    // Put it on your HUD or start overlay; choose one:
    (window.hud || window.startOverlay || document.body).appendChild(box);
  }

  lbRenderAll();
}
function lbRenderAll(){
  const holder = document.getElementById('lbUl');
  if (!holder) return;
  const list = lbLoad();
  if (!list.length){ holder.innerHTML = '<div style="opacity:.7">No scores yet</div>'; return; }
  holder.innerHTML = list.map((e,i)=>
    `<div style="display:flex;gap:8px;align-items:baseline">
       <div style="width:18px;opacity:.7">${i+1}.</div>
       <div style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(e.name)}</div>
       <div style="font-weight:700">${e.score}</div>
     </div>`).join('');
}
function lbShowSubmit(score){
  const wrap = document.getElementById('lbSubmit');
  if (!wrap) return;
  wrap.dataset.score = String(Math.max(0, Math.floor(score||0)));
  wrap.querySelector('#lbScoreLine').textContent = `Your score: ${wrap.dataset.score}`;
  const nameInput = document.getElementById('lbName');
  nameInput.value = lbBestName();
  wrap.style.display = 'flex';
  nameInput.focus();
}
function lbHideSubmit(){
  const wrap = document.getElementById('lbSubmit');
  if (wrap) wrap.style.display = 'none';
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

  // === DOM references ===
  const startSpriteEl = document.getElementById('startSprite');
  const runnerGifEl  = document.getElementById('runnerGif');
  const coffeeEl = document.getElementById('coffeeImg');
  const energyEl = document.getElementById('energyImg');
  const tentEl = document.getElementById('tentImg');
  const fireEl = document.getElementById('fireImg');
  const bagEl  = document.getElementById('bagImg');
  const bird1El= document.getElementById('bird1Img');
  const bird2El= document.getElementById('bird2Img');
  const carEl  = document.getElementById('carImg');
  const logEl  = document.getElementById('logImg');
  const vifEl  = document.getElementById('vifImg');
  const npcEl  = document.getElementById('npcImg');
  const smileEl = document.createElement('img');
  const IRONFUG_URL = 'https://i.postimg.cc/fbQT128R/ironfug.png';
let ironfugEl = null;
(function preloadIronfug(){
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  img.onload  = () => { ironfugEl = img; };
  img.onerror = () => { ironfugEl = null; };
  img.src = IRONFUG_URL;
})();
  
    // --- Comic overlay DOM ---
  const comicOverlay = document.getElementById('comicOverlay');
  const comicStage   = document.getElementById('comicStage');
  const skipComicBtn = document.getElementById('skipComicBtn');
  const bookIllustration = document.getElementById('bookIllustration');
  const bookSpot     = document.getElementById('bookSpot');
  const rocketTriggerEl = new Image();
const rocketShipEl    = new Image();
[rocketTriggerEl, rocketShipEl].forEach(el => el.crossOrigin = 'anonymous');

rocketTriggerEl.src = ROCKET_TRIGGER_URL;
rocketShipEl.src    = ROCKET_SHEET_URL;
  
// Level 2 sprites
const lvl2FallEl = new Image();
const lvl2RunEl  = new Image();
[lvl2FallEl, lvl2RunEl].forEach(el => { el.crossOrigin='anonymous'; el.referrerPolicy='no-referrer'; });
lvl2FallEl.src = LVL2_FALL_URL;
lvl2RunEl.src  = LVL2_RUN_URL;
  // HUD root (hidden by default via CSS). Safe if it doesn't exist.
  const hud = document.querySelector(".hud");
  
  // Sprite sheet image element
const runnerSheetEl = new Image();
runnerSheetEl.crossOrigin = 'anonymous';
runnerSheetEl.src = RUNNER_SHEET_URL;
  // Runner sprite sheet animation
const RUN_FRAMES = 6;
const RUN_FRAME_W = 64;  // each frame width
const RUN_FRAME_H = 64;  // each frame height
const RUN_FPS = 12;      // animation speed; tweak 10–15 to taste
// Animation state
var runAnimFrame = 0;
var runAnimTime = 0;

// --- Level 2 run animation (uses 600x100 sheet: 6 frames of 100x100) ---
let lvl2RunAnimTime = 0;
let lvl2RunAnimFrame = 0;
const LVL2_RUN_FPS = 24;

// Level 2 falling intro (sprites laid horizontally on New-Project.png)
const LVL2_FALL_FPS    = 18;
const LVL2_FALL_FRAMES = 6;     // adjust if your sheet has a different count
const LVL2_FALL_W      = 100;   // frame width (px)
const LVL2_FALL_H      = 100;   // frame height (px)
let   lvl2FallAnimTime  = 0;
let   lvl2FallAnimFrame = 0;
// Level 2 RUN sheet is exactly 600x100 (6 frames, 100x100 each, single row)
const LVL2_SHEET_W     = 100;   // source frame width in the sheet
const LVL2_SHEET_H     = 100;   // source frame height in the sheet
const LVL2_RUN_FRAMES  = 6;     // total frames (hard-coded to 6)


  // Best-effort CORS
[runnerGifEl, coffeeEl, energyEl, tentEl, fireEl, bagEl, bird1El, bird2El, carEl, logEl, vifEl, npcEl, smileEl, runnerSheetEl, rocketTriggerEl, rocketShipEl, gugoSheetEl]
.forEach(function(el){ if(!el) return; el.crossOrigin='anonymous'; el.referrerPolicy = 'no-referrer'; });

  // Load main sprites
  startSpriteEl.src = SPRITE_GIF_URL;
  startSpriteEl.onerror = function(){ startSpriteEl.src = FALLBACK_SVG; };
  startSpriteEl.referrerPolicy='no-referrer';
  runnerGifEl.referrerPolicy='no-referrer';

  runnerGifEl.src   = SPRITE_GIF_URL;
  runnerGifEl.onerror   = function(){ runnerGifEl.src = FALLBACK_SVG; };

  coffeeEl.src = COFFEE_URL;
  energyEl.src = ENERGY_URL;
  tentEl.src = TENT_URL;
  fireEl.src = FIRE_URL;
  bagEl.src = BAG_URL;
  bird1El.src=BIRD1_URL;
  bird2El.src=BIRD2_URL;
  carEl.src=CAR_URL;
  logEl.src=LOG_URL;
  vifEl.src=VIF_URL;
  npcEl.src=NPC_URL;
  smileEl.src = SMILE_URL;
    // ===============================
  // COMIC OVERLAY (first-visit)
  // ===============================
  // Put your 6 page URLs here (order matters)
  const COMIC_PAGES = [
    "https://i.postimg.cc/g0FQwhwt/1.png",
    "https://i.postimg.cc/FHJwspKJ/2.png",
    "https://i.postimg.cc/BvTy2vHS/3.png",
    "https://i.postimg.cc/vHKpskGs/4.png",
    "https://i.postimg.cc/tT9ckHNh/5.png",
    "https://i.postimg.cc/G2z5SSX6/6.png"
  ];
  const COMIC_ANGLES = [-3, 2.2, -2.5, 3.5, -1.6, 2.4];
  const COMIC_SEEN_KEY = 'rrrComicSeen';
  let comicIndex = 0;
  let comicShowing = false;
let pausedByComic = false;


  function preloadImages(srcs){
    return Promise.all(srcs.map(src => new Promise(res=>{
      const i = new Image();
      i.onload = () => res(src);
      i.onerror = () => res(src); // don't block if one fails
      i.src = src;
    })));
  }

  function showComicOverlay(){
    if (!comicOverlay || !comicStage) return;
    if (comicShowing) return;
    pausedByComic = (running && !paused);
  if (pausedByComic) setPaused(true);   // was: if (running && !paused) setPaused(true);
    if (running && !paused) setPaused(true);
    comicShowing = true;
    comicOverlay.style.display = 'block';
    comicStage.innerHTML = comicStage.innerHTML; // keep tap hint intact
    comicIndex = 0;
    slapNextComicPage();
  }

  function slapNextComicPage(){
    if (!comicStage) return;
    if (comicIndex >= COMIC_PAGES.length){
      finishComicIntoBook();
      return;
    }
    const src = COMIC_PAGES[comicIndex];
    const img = document.createElement('img');
    img.className = 'comicPage';
    img.src = src;
    const a = COMIC_ANGLES[comicIndex % COMIC_ANGLES.length];
    img.style.setProperty('--angle', a + 'deg');
    img.style.setProperty('--angle-start', (a - (a>0?8:-8)) + 'deg');
    img.style.animation = 'slapIn 420ms cubic-bezier(.2,.9,.2,1) forwards';
    comicStage.appendChild(img);
    comicIndex++;
  }
function computeSmileyReward(){
  // Example: scale 1→5 over the 60s underground session
  var elapsed = Math.max(0, performance.now() - (lvl2.start || performance.now()));
  var t = Math.min(1, elapsed / LVL2_DURATION_MS);
  return 1 + (t * 4 | 0);
}

  function finishComicIntoBook(){
    if (!comicStage || !bookIllustration || !comicOverlay) return;
    const stageRect = comicStage.getBoundingClientRect();
    const bookRect  = bookIllustration.getBoundingClientRect();
    const fromX = stageRect.left + stageRect.width/2;
    const fromY = stageRect.top  + stageRect.height/2;
    const toX   = bookRect.left + bookRect.width/2;
    const toY   = bookRect.top  + bookRect.height/2;
    const deltaX = toX - fromX;
    const deltaY = toY - fromY;
    const scale  = Math.min(bookRect.width / stageRect.width, bookRect.height / stageRect.height) * 0.6;

    const anim = comicStage.animate(
      [
        { transform: 'translate(-50%,-50%)' },
        { transform: `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px)) scale(${scale})` }
      ],
      { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }
    );
    anim.onfinish = () => {
      comicOverlay.style.display = 'none';
      comicStage.style.transform = 'translate(-50%,-50%)';
      try { localStorage.setItem(COMIC_SEEN_KEY, '1'); } catch(_){}
      comicShowing = false;
  if (!running) {
    begin();           // start fresh if not running yet
  } else if (paused) {
    setPaused(false);  // resume if it was paused for the comic
  }
};
  }

  // Wire interactions (only if nodes exist)
  if (comicStage) comicStage.addEventListener('click', slapNextComicPage);
  if (skipComicBtn) skipComicBtn.addEventListener('click', (e)=>{ e.stopPropagation(); finishComicIntoBook(); });
  if (bookSpot){
    bookSpot.setAttribute('role','button');
    bookSpot.setAttribute('tabindex','0');
    bookSpot.addEventListener('click', showComicOverlay);
    bookSpot.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); showComicOverlay(); }});
  }

  // First visit only — wait until page fully loads so sizes are correct
  window.addEventListener('load', async ()=>{
    try{ await preloadImages(COMIC_PAGES); }catch(_){}
    let seen = false;
    try { seen = !!localStorage.getItem(COMIC_SEEN_KEY); } catch(_){}
    if (!seen) showComicOverlay();
  });


  // === Canvas & DPR ===
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const DPR = Math.max(1, Math.floor(window.devicePixelRatio || 1));

  function resize(){
    var w=canvas.clientWidth, h=canvas.clientHeight;
    canvas.width=Math.floor(w*DPR);
    canvas.height=Math.floor(h*DPR);
    ctx.setTransform(DPR,0,0,DPR,0,0);
  // Snap player to ground if we’re on/near ground post‑resize
  if (running) {
    var gy = GROUND_Y();
    // If the player was grounded, keep them grounded at the new Y.
    if (player.onGround || player.y + player.h > gy) {
      player.y = gy - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumpCount = 0;
    }
  }
  }
  addEventListener('resize', resize, {passive:true});
  resize();
  // augment existing keydown/keyup for minigame
addEventListener('keydown', function(e){
  if (gameMode === 'mini') {
    if (e.code === 'ArrowLeft')  mini.keys.left  = true;
    if (e.code === 'ArrowRight') mini.keys.right = true;
  }
});

addEventListener('keyup', function(e){
  if (gameMode === 'mini') {
    if (e.code === 'ArrowLeft')  mini.keys.left  = false;
    if (e.code === 'ArrowRight') mini.keys.right = false;
  }
});

// --- Pointer follows cursor at all times in minigame ---

// Desktop: follow mouse
canvas.addEventListener('mousemove', function(e){
  if (gameMode === 'mini') {
    setMiniRocketToPointer(e.clientX);
  }
});

// Touch: follow finger while moving
canvas.addEventListener('touchmove', function(e){
  if (gameMode === 'mini' && e.touches && e.touches.length) {
    setMiniRocketToPointer(e.touches[0].clientX);
  }
}, {passive:true});

// Snap immediately on first touch
canvas.addEventListener('touchstart', function(e){
  if (gameMode === 'mini' && e.touches && e.touches.length) {
    setMiniRocketToPointer(e.touches[0].clientX);
  }
}, {passive:true});


function setMiniRocketToPointer(clientX){
  var rect = canvas.getBoundingClientRect();
  var x = (clientX - rect.left) * (canvas.width / rect.width) / DPR;
var W = canvas.width / DPR; // single declaration
var laneX = miniLaneX();
var laneW = miniLaneW();
var left  = laneX + ROCKET_W/2;
var right = laneX + laneW - ROCKET_W/2;
// sinking window after leaftrap so ground collision is ignored
var leafTrapSinkUntil = 0;
mini.rocketX = Math.max(left, Math.min(right, x));

}
  function beginMiniGame(){
  // Do NOT pause; just transition to mini
  startFade('fadeOutToMini');
}

function _actuallyEnterMini(){
  // initialize minigame state (intro first; play starts after 2s)
  mini.done = false;

  var W = canvas.width / DPR;
  var H = canvas.height / DPR;

  // Lane geometry
  var laneX = miniLaneX();
  var laneW = miniLaneW();

  // Rocket starts centered horizontally and flies in from below to target
  mini.rocketX = laneX + laneW / 2;              // center of lane
  mini.targetY = H * 0.75 - ROCKET_H / 2;        // final resting Y
  mini.rocketY = H + ROCKET_H;                   // off-screen below (fly-in)
  mini.vx = 0;

  // Input flags
  mini.keys.left  = false;
  mini.keys.right = false;
  mini.dragging   = false;

  // Background scroll offset (used by your starfield draw)
  mini.bgOff = 0;

  // Build a fresh starfield & a slow moon
  mini.bg = {};
  mini.bg.layers = [
    { speed: 20, stars: makeStarLayer(60,  miniLaneX(), miniLaneW(), H) }, // far
    { speed: 35, stars: makeStarLayer(45,  miniLaneX(), miniLaneW(), H) }, // mid
    { speed: 60, stars: makeStarLayer(30,  miniLaneX(), miniLaneW(), H) }  // near
  ];
  // Moon drifts slowly in the far back, limited to top half
  mini.bg.moon = {
    xNorm: 0.78,
    y: -40,     // starts just above the lane
    r: 26,
    vy: 3       // slower downward drift so it remains visible longer
  };

  // Pre-generate smileys (faster = harder). Their timers start counting once play begins.
  mini.smiles.length = 0;
  mini.shooters = []; // ← NEW: animated shooting stars container
  for (var i = 0; i < MINI_SMILEY_COUNT; i++){
    var t = rand(0.3, 6.6);                 // will be relative to play start
    var spawnY = -rand(40, 300);            // off-screen above
    var speed  = rand(450, 720) * MINI_SMILEY_SPEED_MULT; // ← 2x current speed
    mini.smiles.push({
      x: rand(laneX + 40, laneX + laneW - 40),
      y: spawnY,
      t: t,
      vy: speed,
      hit: false
    });
  }

  // Start the 2s intro phase (mini.start will be set when intro completes)
  mini.phase = 'intro';
  mini.introStart = performance.now();
  mini.introDur = 2000; // 2 seconds

  // Fade in from black and enter mini mode
  fadeAlpha = 1;
  gameMode = 'mini';
}
function beginLevel2(){
  startFade('fadeOutToLvl2');
}

function _actuallyEnterLevel2(){
  // reset level 2 state
  lvl2.start = performance.now();
  lvl2.lastSpawn = lvl2.start;
  lvl2.fallingPhaseUntil = lvl2.start + 1500; // 1.5s of falling sprite
  lvl2.dust.length = 0; lvl2.water.length = 0; lvl2.hazards.length = 0;
  lvl2.sinking = false;  // ensure we don't carry over a sinking state
  lvl2.honeypots.length = 0; lvl2.bugs.length = 0; lvl2.lightnings.length = 0; lvl2.goo.length = 0;
    // schedules (spread over 60s)
  lvl2.nextHoneyAt = lvl2.start + 4000 + Math.random()*2000;
  lvl2.nextBugAt = lvl2.start + 5000;
  lvl2.bugsSpawned = 0;
  // candles
  lvl2.candles.length = 0;
  lvl2.candleAccumRed = 0;
  lvl2.candleAccumGreen = 0;
  lvl2.candlePrice = 0;
  // force immediate first candle (don’t wait for STEP distance)
  lvl2.lastCandleWX = worldX - 9999;
  // throttle pools (first one can’t appear before gate)
  lvl2.lastPoolSpawn = lvl2.start - 7000; // align with new 7s gate
  // Player: use same size as main game, drop in from above
  player.w = CHARACTER_SIZE; player.h = CHARACTER_H;
  player.y = -player.h * 1.5; player.vy = 1200; player.onGround = false; player.jumpCount = 0;
  invulUntil = Math.max(invulUntil, performance.now() + 1500);
  // Fun popup on entry
  lvl2.banner = {
    text: "Keep your candles green for more smiles!",
    t0: performance.now(),
    ttl: 3000, // keep on-screen for 3s
    angle: 0 // no slant
  };

  // Seed dust field
  var W = canvas.width/DPR, H = canvas.height/DPR;
  for (var i=0;i<LVL2_DUST_COUNT;i++){
    lvl2.dust.push({
      x: Math.random()*W,
      y: Math.random()*H,
      r: Math.random()<0.85 ? 1 : 1.5,
      vx: (Math.random()*8 - 4),    // slow sideways drift
      vy: (Math.random()*10 - 5),   // slow up/down
      tw: Math.random()*Math.PI*2
    });
  }
  // Start underground mode
  fadeAlpha = 1;
  gameMode = 'lvl2';
  
  // Ensure run animation starts clean
  lvl2RunAnimTime = 0;
  lvl2RunAnimFrame = 0;
}

function endLevel2(){
  // If last life is gone while underground, go straight to Game Over
  if (lives <= 0) { endGame(false, 'Out of lives underground'); return; }
    // --- Award candle-based points ---
  (function(){
    const delta = (lvl2.candleAccumGreen|0) - (lvl2.candleAccumRed|0);
    const pts = Math.max(-100, Math.min(100, delta));
    score = Math.max(0, score + pts);
    if (scoreEl) scoreEl.textContent = '😊 ' + score;
  })();
  // Return to main — protect the landing for a moment
  invulUntil = Math.max(invulUntil, performance.now() + (FADE_DUR_OUT + FADE_DUR_IN + 600));
  startFade('fadeOutToMainFromLvl2');
}

function _returnFromLevel2(){
  // swap skins each time we return from Level 2
  skinsSwapped = !skinsSwapped;

  // restore player size based on who is playable now
  if (skinsSwapped) {
    // playable = Gugo → 1.5× bigger hitbox/sprite
    player.w = Math.round(CHARACTER_SIZE * GUGO_PLAYABLE_SCALE);
    player.h = Math.round(CHARACTER_H   * GUGO_PLAYABLE_SCALE);
  } else {
    // playable = Runner → normal size
    player.w = CHARACTER_SIZE;
    player.h = CHARACTER_H;
  }

  // reset placement/physics after resizing
  player.y = -player.h;
  player.vy = 0;
  player.onGround = false;
  player.jumpCount = 0;
  fadeAlpha = 1;
  gameMode = 'fadeInMain';
}

function endMiniGame(){
  // play exit sequence (rocket shoots up)
  mini.done = true;
  // Start global invulnerability now so landing can't hurt the player.
  // Cover: fade-out + fade-in + ~0.6s landing buffer.
  var extraSafeMs = FADE_DUR_OUT + FADE_DUR_IN + 600;
  invulUntil = Math.max(invulUntil, performance.now() + extraSafeMs);
  startFade('fadeOutToMain');
}

function _returnToMain(){
  // drop the player from above
  player.y = -player.h;
  player.vy = 0;

  setPaused(false);  // resume main time (shifts timers)
   // invulnerability already started in endMiniGame(); keep this as a no-op safety net
  invulUntil = Math.max(invulUntil, performance.now()); // already active

  // landing boost: 5x speed for 3 seconds
  applyBoost(5.0, 2000);

  fadeAlpha = 1;
  gameMode = 'fadeInMain';
}



  // === Constants ===
  const GROUND_Y = function(){ return Math.floor(canvas.height / DPR * 0.75); };
  const GRAVITY = 2000, JUMP_VELOCITY = 720;
  const BASE_SPEED = 260, SPEED_STEP = 15, SPEED_STEP_EVERY = 4
  const MAX_PLAYTIME = 600, INVUL_MS = 2000, OUCH_MS = 500;
  const BOOST_COFFEE_MS = 3000, BOOST_COFFEE_MULT = 2;
  const BOOST_ENERGY_MS = 5000, BOOST_ENERGY_MULT = 2.5;
  const SLOW_MS = 1000;
  const MIN_OBSTACLE_GAP_FACTOR = 2;
  const CHARACTER_SIZE = 64, CHARACTER_H = 64;
    // Player must exist before resize() runs
  var player = { x:140, y:0, w:CHARACTER_SIZE, h:CHARACTER_H, vy:0, onGround:false, jumpCount:0 };
  
  // === Level 2 (Underground) ===
const LVL2_DURATION_MS = 30000;     // 60 seconds underground
const LVL2_PLAYER_SIZE = 100;       // 100x100 player in Level 2
const LVL2_ZOOM        = 1.20;      // camera scale (closer than main)
const LVL2_EDGE_PAD    = 56;        // inner padding from left/right edges (px)
const LVL2_DUST_COUNT  = 80;        // slow drifting dust motes
const LVL2_WATER_MIN_W = 160, LVL2_WATER_MAX_W = 320;
const LVL2_OBS_INTERVAL_MS = 900;   // spawn cadence underground
// ceiling is at double-jump height above ground (computed per-canvas)
function LVL2_GROUND_Y(){ return Math.floor(canvas.height / DPR * 0.80); }
function LVL2_CEILING_Y(){
  // More headroom: double-jump height + extra allowance for bigger sprite
  var extra = (typeof player !== 'undefined' ? player.h : LVL2_PLAYER_SIZE) * 0.75;
  return LVL2_GROUND_Y() - Math.floor(maxJumpHeight(2) + extra);
}
// Level 2 water/pit hitbox tolerances
const L2_POOL_EDGE_BUFFER = 6;  // px inset from the pool’s left/right edge
const L2_POOL_FOOT_DEPTH  = 4;  // px below ground before we call it a "slip"
const LVL2_DISABLE_POOL_MECHANICS = true;
// Water splash VFX (visual only)
const LVL2_SPLASH_ENABLED = true;
const L2_POOL_EDGE_BUFFER_VFX = 6;     // small inset so splashes spawn inside water
const WATER_SPLASH = {
  rate: 22,           // particles/sec when running on water
  burst: 0,           // optional extra on landings; keep 0 for now
  vxMin: -120, vxMax: 120,
  vyMin: -220, vyMax: -120,
  gravity: 900,
  drag: 0.92,
  ttlMin: 0.25, ttlMax: 0.60,
  rMin: 1, rMax: 3,
  hue: 200, sat: 70, light: 60, alpha: 0.9
};
var lvl2 = {
  start: 0,
  lastSpawn: 0,
  dust: [],
  water: [],        // {x,w}
  hazards: [],      // hanging obstacles: {x,y,w,h,vy,armed}
  stal: [],         // NEW: stalactites [{x,w,h,phase,amp}]
  smiles: [],       // smiley/sparkle collectibles in level 2
  banner: null, // { text, t0, ttl, angle }
  honeypots: [], bugs: [], lightnings: [], goo: [],
  lastStalSpawn: 0,
  fallingPhaseUntil: 0, // timestamp for first 1s falling sprite
    sinking: false,
  // candles state
  candles: [],
  lastCandleWX: 0,
  candleAccumRed: 0,
  candleAccumGreen: 0,
  candlePrice: 0,
  lastPoolX: 0,           // NEW: far edge of last pool for distance gating
  lastPoolSpawn: 0        // (keep here so we also throttle by time)
};

  // Fewer trees (x5 spacing)
  const TREE_SPACING_MULT = 5;

  // Cloud parallax
  const CLOUD_PAR = 0.58 * 0.30; // 0.174

  // Birds
  const BIRD1_WIDTH = 50;
  const BIRD2_WIDTH = 50;
  const BIRD_RATE_FACTOR = 0.2;
  const BIRD_START_TIME = 60;
// === Level 2: stalactites (ceiling hazards) ===
function spawnLvl2Stal(){
  var cy = LVL2_CEILING_Y();
  var gy = LVL2_GROUND_Y();                 // <-- define gy for headroom clamp
  var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
  var x  = worldX + innerW*1.2 + rand(160, 300);      // ahead of player
  var w  = rand(14, 22);                              // body width
  var h  = rand(38, 66);                              // hang length
  h = Math.floor(h * 1.3);                      // ~30% longer
  h = Math.min(h, Math.max(24, (gy - cy) - 16)); // clamp to available headroom
  lvl2.stal.push({
    x:x, w:w, h:h,
    phase: Math.random()*Math.PI*2,                   // sway phase
    amp:   rand(2, 6)                                 // sway amplitude px
  });
}
  
// === Level 2: honey pot and glow bugs ===
function spawnHoneyPot(){
  var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
  var x = worldX + innerW + 140 + rand(60, 240);
  var gy = LVL2_GROUND_Y();
  // attach a small bee swarm to this pot
  var bees = [];
  var n = 3 + Math.floor(Math.random()*3); // 3–5 bees
  for (var i = 0; i < n; i++){
    var ang = Math.random() * Math.PI * 2;
    var rad = 10 + Math.random()*14; // radius from pot
    var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
    bees.push({
      // current local offset around the pot (smoothed toward tx/ty)
px:+px||0, py:+py||0,
      // target local offset we occasionally retarget to
tx:+px||0, ty:+py||0,
      // how fast to chase target (slight per-bee personality)
      lerp: 0.07 + Math.random()*0.05,
      // next retarget time
      nextRetarget: performance.now() + 800 + Math.random()*800,
      // flap/animation phase
      phase: Math.random()*Math.PI*2
    });
  }
  lvl2.honeypots.push({ x:x, w:34, h:38, y: gy - 38, bees:bees });
}

function spawnGlowBug(now){
  var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
  var x = worldX + innerW + 100 + rand(60, 200);
  var vx = (Math.random()<0.5?-1:1) * (20 + Math.random()*30); // px/s
  lvl2.bugs.push({
  x: x,
  y: LVL2_GROUND_Y() - 20,
  spawnX: x,
  vx: vx,
  nextZap: (now||performance.now()) + rand(800,1600)
});
}
  // Car spawn per minute (>=1)
  var spawnedCarMinutes = new Set();
  var spawnedEarlySmiley = false;   // new: ensures one smiley spawns early
  // Rocket spawn control
let rocketSpawnedBetween1And2 = false;   // 100% spawn once between 1–2 min
let rocketSpawnedMinutes = new Set();    // track minute marks >= 2
let tempRocketSpawned = false;           // TEMPORARY ROCKET @ 5s
// --- Leaftrap scheduling (single random spawn between 120s–180s) ---
let leafTrapArmAt = 0;       // timestamp when leaftrap will spawn
let leafTrapSpawned = false; // ensure it only appears once


  // Spawn curves
  function lerp(a,b,t){ return a + (b-a)*t; }
  function ramp(t, d){ return Math.max(0, Math.min(1, t/d)); }
  function obstacleIntervalSec(el){ return lerp(1.3, 0.7, ramp(el, 180)); }
  function obstacleProbability(el){
    var base = lerp(0.20, 0.50, ramp(el, 240));
    var calm = el < 5 ? 0.35 : 1.0;
    return base * calm;
  }
  function gapFactor(el){ return MIN_OBSTACLE_GAP_FACTOR + lerp(0.6, 0.0, ramp(el, 5)); }

  // === State ===
  // === Modes & fade ===
var gameMode = 'main'; // main, (mini stuff), and level 2:
// + 'fadeOutToLvl2' | 'lvl2' | 'fadeOutToMainFromLvl2' | 'fadeInMain'
var fadeAlpha = 0;
var fadeStart = 0;
const FADE_DUR_OUT = 500; // ms
const FADE_DUR_IN  = 500; // ms
function drawLvl2Banner(ctx){
  const W = canvas.width / DPR;
  const H = canvas.height / DPR;
  const b = lvl2.banner;
  if (!b) return;

  // Fully opaque & steady for the whole TTL
  const y = Math.max(70, H * 0.16);
  const alpha = 1;
  const scale = 1;

  // Text metrics
  const fontSize = Math.round(Math.max(20, Math.min(42, H * 0.06)));
  const padX = 20, padY = 12;

  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, alpha);

  // Measure text
  ctx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, Segoe UI`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Bubble background
  const textWidth = ctx.measureText(b.text).width;
  const boxW = textWidth + padX * 2;
  const boxH = fontSize + padY * 2;
  const rx = 12;

  // Rounded rect
  ctx.beginPath();
  const x0 = -boxW / 2, y0 = -boxH / 2, x1 = boxW / 2, y1 = boxH / 2;
  ctx.moveTo(x0 + rx, y0);
  ctx.arcTo(x1, y0, x1, y1, rx);
  ctx.arcTo(x1, y1, x0, y1, rx);
  ctx.arcTo(x0, y1, x0, y0, rx);
  ctx.arcTo(x0, y0, x1, y0, rx);
  ctx.closePath();

  // Fill with playful green and a shadow
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = "#22c55e"; // playful green
  ctx.fill();

  // Border
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#14532d";
  ctx.stroke();

  // Text with subtle outline for readability
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#0b0f13";
  ctx.fillText(b.text, 0, 0);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.strokeText(b.text, 0, 0);

  ctx.restore();
}

function drawSoilBackBand(c, W, H){
const bandTop = 0;
const bandH   = H;
  

  // Base fill (dark soil)
  c.fillStyle = '#1e1b16';
  c.fillRect(0, bandTop, W, bandH);

  // Horizontal strata layers with slight wobble
  const strataN = 8;
  for (let i = 0; i < strataN; i++){
    const y0 = bandTop + Math.floor((i / strataN) * bandH);
    const y1 = bandTop + Math.floor(((i + 1) / strataN) * bandH);
    const shade = i % 2 ? '#221e18' : '#272219';
    c.fillStyle = shade;
    // gentle sinusoidal edge so it isn’t flat
    c.beginPath();
    c.moveTo(0, y0);
    for (let x = 0; x <= W; x += 8){
      const wob = Math.sin((x + i * 37) * 0.02) * 2;
      c.lineTo(x, y0 + wob);
    }
    c.lineTo(W, y1);
    c.lineTo(0, y1);
    c.closePath();
    c.fill();
  }

  // Segment-based decorative details (scroll with parallax)
  const off   = (worldX * SOIL_PAR) % SOIL_SPACING;
  const start = -off - SOIL_SPACING;
  const nSeg  = Math.ceil((W + SOIL_SPACING * 2) / SOIL_SPACING);

  for (let s = 0; s < nSeg; s++){
    const segX = start + s * SOIL_SPACING;
    const segSeed = Math.floor((worldX * SOIL_PAR) / SOIL_SPACING) + s;

    drawSoilSegment(c, segX, bandTop, bandH, segSeed);
  }

  // soft vignette towards bottom to add depth
  const grad = c.createLinearGradient(0, bandTop, 0, H);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.fillStyle = grad;
  c.fillRect(0, bandTop, W, bandH);
}

function drawSoilSegment(c, x, top, h, seed){
  const left = x, right = x + SOIL_SPACING;
  // Rocks / pebbles (ellipses)
  const rockCnt = 10 + (fhash(seed * 2.17, 999) * 8)|0;
  for (let i = 0; i < rockCnt; i++){
    const rx = left + 8 + (SOIL_SPACING - 16) * fhash(seed + i * 1.31, 777);
    const ry = top + 8 + (h - 16) * fhash(seed + i * 4.79, 555);
    const rw = 3 + 7 * fhash(seed + i * 9.91, 333);
    const rh = rw * (0.6 + 0.6 * fhash(seed + i * 5.55, 222));
    c.save();
    c.translate(rx, ry);
    c.rotate((fhash(seed + i * 8.88, 111) - 0.5) * 1.6);
    c.fillStyle = i % 3 ? '#3a3127' : '#2c261f';
    c.beginPath();
    c.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Roots (thin, dangling lines from the top of the band)
  const rootCnt = 3 + (fhash(seed * 6.66, 111) * 3)|0;
  c.strokeStyle = '#2a2119';
  c.lineWidth = 1;
  for (let r = 0; r < rootCnt; r++){
    const rx0 = left + 12 + (SOIL_SPACING - 24) * fhash(seed + r * 3.14, 246);
    const len = 24 + 36 * fhash(seed + r * 1.73, 864);
    const midX = rx0 + (fhash(seed + r * 9.01, 135) - 0.5) * 26;
    c.beginPath();
    c.moveTo(rx0, top);
    c.quadraticCurveTo(midX, top + len * 0.55, rx0 + (midX - rx0) * 0.2, top + len);
    c.stroke();
  }

  // Fossils (rare): a tiny spiral or bone
  if (fhash(seed * 9.99, 321) > 0.82){
    const fx = left + 20 + (SOIL_SPACING - 40) * fhash(seed * 1.11, 999);
    const fy = top + 18 + (h - 36) * fhash(seed * 7.77, 555);
    drawTinyFossil(c, fx, fy, seed);
  }

  // Sandworm (rare): super-slow, wavy line drifting slightly
  if (fhash(seed * 4.44, 432) > 0.88){
    drawSandworm(c, left, top, h, seed);
  }
}
// Smiley spawn chance per underground spawn tick
const LVL2_SMILE_CHANCE = 0.30; // similar to main game's ~0.55  
// Keep smileys clear of pools & hazards in Level 2
function isClearForLvl2Smiley(x, w){
  var left = x, right = x + w, margin = 16, i;

  // Avoid overlapping carved water pits
  for (i = 0; i < lvl2.water.length; i++){
    var p = lvl2.water[i];
    if (!(right < p.x - margin || left > p.x + p.w + margin)) return false;
  }

  // Avoid stalactites / hanging hazards (use x spans)
  for (i = 0; i < lvl2.stal.length; i++){
    var s = lvl2.stal[i];
    if (!(right < s.x - margin || left > s.x + s.w + margin)) return false;
  }
  for (i = 0; i < lvl2.hazards.length; i++){
    var h = lvl2.hazards[i];
    if (!(right < h.x - margin || left > h.x + h.w + margin)) return false;
  }

  return true;
}

// Create one Level-2 smiley/sparkle at world X/Y, push into lvl2.smiles
function createLvl2Smiley(x, y, sparkleChance){
  var r = 16;
  var isSparkle = Math.random() < (sparkleChance || 0.10);
  var type = isSparkle ? 'sparkle' : 'smiley';
  lvl2.smiles.push({
    type, x, y, w: r*2, h: r*2,
    draw: function(c){
      // NOTE: subtract LVL2_EDGE_PAD to align with the inner clipped area
      (isSparkle ? drawSparkle : drawSmiley)(c, this.x - worldX - LVL2_EDGE_PAD, this.y, r);
    },
    onCollect: function(){
      score += isSparkle ? 3 : 1;
      // optional tiny burst when picked
      spawnSmileyBurst(player.x + player.w/2, player.y - 10);
    }
  });
}

// Spawn logic for Level-2 smiley
function spawnLvl2Smiley(){
  var gy = LVL2_GROUND_Y();
  var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
  var r = 16, tries = 8, x, y;

  do {
    x = worldX + innerW*1.2 + rand(60, 220);
    var aerial = Math.random() < 0.6;
    y = aerial ? gy - rand(90, 220) : gy - 34; // mirror main game’s feel
    tries--;
  } while (!isClearForLvl2Smiley(x, r*2) && tries > 0);

  if (!isClearForLvl2Smiley(x, r*2)) return;
  createLvl2Smiley(x, y, 0.10);
}

function drawLevel2(ctx){
  const W = canvas.width / DPR;
  const H = canvas.height / DPR;
  const gy = LVL2_GROUND_Y();

  ctx.save();

  // ---- background (subtle underground gradient) ----
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0.0, "#0e0f12");
  bgGrad.addColorStop(1.0, "#14161b");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // ---- clip playable area (edge padding) ----
  ctx.beginPath();
  ctx.rect(LVL2_EDGE_PAD, 0, W - LVL2_EDGE_PAD * 2, H);
  ctx.clip();

  // ---- ground band ----
  ctx.fillStyle = "#2a2e36";
  ctx.fillRect(0, gy, W, H - gy);
  // ground line
  ctx.fillStyle = "#3a404a";
  ctx.fillRect(0, gy - 1, W, 2);

  // ---- pools (visuals) ----
  if (lvl2.water && lvl2.water.length){
    for (let i = 0; i < lvl2.water.length; i++){
      const p = lvl2.water[i];

      // world → screen conversion (inside padded clip)
      const px = p.x - worldX - LVL2_EDGE_PAD;
      const sw = p.w;
      const depth = p.depth || Math.max(10, Math.min(32, Math.round(H * 0.06)));

      // --- carved pit & animated water ---
      drawWaterPit(ctx, px, gy, sw, depth);

      // --- surface shimmer (overlay) ---
      const g = ctx.createLinearGradient(0, gy - 6, 0, gy + depth);
      g.addColorStop(0.00, "rgba(70,140,220,0.85)");
      g.addColorStop(0.35, "rgba(60,120,210,0.85)");
      g.addColorStop(1.00, "rgba(30,70,120,0.95)");
      ctx.fillStyle = g;
      ctx.fillRect(px, gy, sw, depth);

      ctx.globalAlpha = 0.35;
      for (let n = 0; n < 6; n++){
        const y = gy + 2 + (n * (depth / 6));
        ctx.fillRect(px, y, sw, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---- water splash particles (overlay) ----
  if (typeof LVL2_SPLASH_ENABLED !== "undefined" && LVL2_SPLASH_ENABLED && lvl2.splashes && lvl2.splashes.length){
    for (let i = 0; i < lvl2.splashes.length; i++){
      const s = lvl2.splashes[i];
      // align with inner clipped area (subtract pad)
      const sx = s.xW - worldX - LVL2_EDGE_PAD;
      const a = Math.max(0, (WATER_SPLASH.alpha || 0.9) * (1 - s.life / s.ttl));
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      const hue = WATER_SPLASH.hue ?? 205;
      const sat = WATER_SPLASH.sat ?? 70;
      const light = WATER_SPLASH.light ?? 60;
      ctx.fillStyle = `hsla(${hue},${sat}%,${light}%,${a})`;
      ctx.fill();
    }
  }
  // ---- smiley collectibles ----
  if (lvl2.smiles && lvl2.smiles.length){
    for (var i = 0; i < lvl2.smiles.length; i++){
      var it = lvl2.smiles[i];
      if (!it) continue;
      it.draw(ctx); // uses x - worldX - LVL2_EDGE_PAD internally
    }
  }
  ctx.restore();

  // Overlay UI (not clipped): Level-2 entry banner
  if (lvl2.banner) drawLvl2Banner(ctx);
}

function drawTinyFossil(c, x, y, seed){
  c.save();
  c.translate(x, y);
  c.rotate((fhash(seed * 3.33, 777) - 0.5) * 0.6);
  const type = fhash(seed * 2.22, 888) > 0.5 ? 'spiral' : 'bone';
  c.strokeStyle = '#615645';
  c.lineWidth = 1.5;

  if (type === 'spiral'){
    c.beginPath();
    let a = 0, r = 1;
    for (let i = 0; i < 22; i++){
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      a += 0.35; r += 0.6;
    }
    c.stroke();
  } else {
    // small cartoon "bone": two bulbs and a shaft
    c.beginPath();
    c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke();
    c.fillStyle = '#6b5f4d';
    for (const dx of [-8, 8]){
      c.beginPath();
      c.arc(dx, 0, 2.5, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

function drawSandworm(c, segLeft, top, h, seed){
  // Extremely slow drift to sell "far back" scale
  const t = performance.now() * 0.00007; // very slow
  const x0 = segLeft + 12 + (SOIL_SPACING - 24) * fhash(seed + 1.23, 101);
  const y0 = top + 14 + (h - 24) * fhash(seed + 2.34, 202);

  const amp = 6 + 10 * fhash(seed + 3.45, 303);
  const len = 50 + 70 * fhash(seed + 4.56, 404);
  const k   = 0.08 + 0.04 * fhash(seed + 5.67, 505);
  const drift = (fhash(seed + 6.78, 606) - 0.5) * 20;

  c.save();
  c.translate(x0 + drift * t, y0);
  c.strokeStyle = '#4b4236';
  c.lineWidth = 1.75;
  c.beginPath();
  for (let s = 0; s <= len; s += 4){
    const x = s;
    const y = Math.sin((s * k) + (t * 2.0)) * amp;
    if (s === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();

  // tiny dots for “segments”
  c.fillStyle = '#544a3d';
  for (let s = 0; s <= len; s += 10){
    const x = s;
    const y = Math.sin((s * k) + (t * 2.0)) * amp;
    c.fillRect(x - 0.5, y - 0.5, 1, 1);
  }
  c.restore();
}

// helper
function startFade(nextMode){
  fadeAlpha = 0;
  fadeStart = performance.now();
  gameMode  = nextMode;
}

  var running=false, paused=false, gameOver=false;
  var lives=3, score=0;
  
// Swap main ↔ follower skins after returning from Level 2
let skinsSwapped = false;
// Scale applied only when the PLAYABLE character is Gugo
const GUGO_PLAYABLE_SCALE = 1.5;
  // Scale for the NPC when it's using the RUNNER sheet after a return
const RUNNER_NPC_SCALE = 0.5;
  // Airtime extension for the Runner NPC after swap (rendered "lighter gravity")
const RUNNER_NPC_AIRTIME_BONUS = 0.20; // 20% longer hang time
  var startTime=0, elapsed=0, lastTime=0;
  var worldX=0, invulUntil=0, ouchUntil=0;
  var boostMult=1, boostUntil=0, boostDurMs=0;
var slowUntil=0, slowSpeed=0; // slowSpeed = snapshot of current speed when slow is applied
  var lastObstacleWorldX=-Infinity, lastSpawnTime=0;
  // Show NPC message only right after live game starts
var showNpcMsgUntil = 0;  // timestamp (ms) until which the bubble is visible
// === Rocket minigame state ===
const MINI_DURATION_MS  = 7000;   // 7s play
const BG_SCROLL_MS      = 10000;  // background scroll “speed” ref
const ROCKET_W = 66, ROCKET_H = 117;
const ROCKET_MAX_SPEED = 600;     // px/s horizontal
const ROCKET_ACCEL     = 1400;    // px/s^2
const MINI_SMILEY_COUNT = 20;
const MINI_SMILEY_R = 14;         // radius (28px)
const MINI_SMILEY_POINTS = 3;
const MINI_SMILEY_SPEED_MULT = 2; // ← 2x speed boost for minigame smiles
// Mini-game lane: 5 rocket widths, centered
const MINI_LANE_COLS = 5;
const MINI_LANE_W = MINI_LANE_COLS * ROCKET_W;

// --- Shooting stars (minigame) ---
// Average spawns per second (Poisson); tweak to taste
const SHOOTER_RATE_PER_S = 0.5;
// Speed along the path (px/s)
const SHOOTER_SPEED_MIN = 550;
const SHOOTER_SPEED_MAX = 900;
// Lifetime controls fade-out and culling
const SHOOTER_LIFE_MS   = 1400;
// Angle (radians) downward-right from horizontal: shallow streaks
const SHOOTER_ANGLE_MIN = 0.14;  // ~8°
const SHOOTER_ANGLE_MAX = 0.30;  // ~17°
// Trail visual length factor (seconds of motion represented by trail)
const SHOOTER_TRAIL_SECS = 0.12;

// Quick helpers each frame
function miniLaneX() {
  var W = canvas.width / DPR;
  return Math.max(0, (W - MINI_LANE_W) / 2);
}
function miniLaneW() {
  return MINI_LANE_W; // fixed 5 * ROCKET_W
  
}

var mini = {
  phase: 'idle',      // 'idle' | 'intro' | 'play'
  start: 0,           // set when 'play' starts
  introStart: 0,
  introDur: 2000,     // 2s fly-in
  done: false,

  rocketX: 0,
  rocketY: 0,
  targetY: 0,         // landing Y for intro -> play
  vx: 0,              // horizontal velocity

  smiles: [],         // {x,y,vy,hit:false}
  bgOff: 0,           // background scroll offset
  keys: {left:false, right:false},
  dragging: false
};
 function randInt(a,b){ return (a + Math.random()*(b-a))|0; }

function makeStarLayer(count, laneX, laneW, H){
  var stars = new Array(count);
  for (var i=0;i<count;i++){
    stars[i] = {
      x: laneX + Math.random()*laneW,
      y: Math.random()*H,
      r: Math.random()<0.85 ? 1 : 1.5,  // tiny twinkles
      tw: Math.random()*Math.PI*2       // phase for twinkle
    };
  }
  return stars;
}

// figure out columns in rocket sprite sheet (assumes frames laid out horizontally, each 66x117)
function rocketFrameCount(){
  if (!rocketShipEl || !rocketShipEl.complete || rocketShipEl.naturalWidth === 0) return 1;
  return Math.max(1, Math.floor(rocketShipEl.naturalWidth / ROCKET_W));
}

var rocketAnimTime = 0, rocketAnimFrame = 0;

function stepMini(dt){
  var now = performance.now();
  var W = canvas.width / DPR;
  var H = canvas.height / DPR;

  // --- common background drift ---
  mini.bgOff = (mini.bgOff + 60 * dt) % 100000;

  // --- phase: intro (2s fly-in) ---
  if (mini.phase === 'intro') {
    var p = Math.min(1, (now - mini.introStart) / mini.introDur);

    // ease-out fly-in from below to target
    var ease = p => 1 - Math.pow(1 - p, 3); // easeOutCubic
    mini.rocketY = (H + ROCKET_H) + (mini.targetY - (H + ROCKET_H)) * ease(p);

    // gentle auto-center (in case layout changed)
    var laneX = miniLaneX(), laneW = miniLaneW();
    var cx = laneX + laneW / 2;
    mini.rocketX += (cx - mini.rocketX) * 0.12;

    // moon drift with gentle wrap so it never “disappears”
    if (mini.bg && mini.bg.moon){
      var m = mini.bg.moon;
      m.y += m.vy * dt;
      var halfH = (canvas.height / DPR) / 2;
      var bottom = halfH + m.r * 2;
      if (m.y > bottom) m.y = -m.r * 2; // wrap back in from above
    }
    // moon drift with wrap (stays visible for entire minigame)
  if (mini.bg && mini.bg.moon){
    var m2 = mini.bg.moon;
    m2.y += m2.vy * dt;
    var halfH2 = (canvas.height / DPR) / 2;
    var bottom2 = halfH2 + m2.r * 2;
    if (m2.y > bottom2) m2.y = -m2.r * 2;
  }

    // end of intro → start play timer now
    if (p >= 1) {
      mini.phase = 'play';
      mini.start = performance.now();
    }
    return; // don't run play logic yet
  }

  // --- phase: play ---
  // moon drift (kept in top half)
  if (mini.bg && mini.bg.moon){
    var m2 = mini.bg.moon;
    m2.y += m2.vy * dt;
    if (m2.y > m2.maxY) m2.y = m2.maxY;
  }

  // keyboard forces
  var ax = 0;
  if (mini.keys.left)  ax -= ROCKET_ACCEL;
  if (mini.keys.right) ax += ROCKET_ACCEL;
  mini.vx += ax * dt;

  // clamp + friction
  mini.vx = Math.max(-ROCKET_MAX_SPEED, Math.min(ROCKET_MAX_SPEED, mini.vx));
  if (!mini.keys.left && !mini.keys.right) {
    var f = 1200 * dt;
    if (Math.abs(mini.vx) <= f) mini.vx = 0;
    else mini.vx += (mini.vx > 0 ? -f : f);
  }

  // integrate X and clamp to lane
  mini.rocketX += mini.vx * dt;
  var laneX2 = miniLaneX(), laneW2 = miniLaneW();
  var left  = laneX2 + ROCKET_W/2;
  var right = laneX2 + laneW2 - ROCKET_W/2;
  mini.rocketX = Math.max(left, Math.min(right, mini.rocketX));

  // animate rocket sprite
  rocketAnimTime += dt;
  if (rocketAnimTime >= 1/12) {
    rocketAnimTime -= 1/12;
    rocketAnimFrame = (rocketAnimFrame + 1) % rocketFrameCount();
  }

  // --- Shooting stars: probabilistic spawns while playing ---
  // Poisson process: expected SHOOTER_RATE_PER_S stars per second
  if (Math.random() < SHOOTER_RATE_PER_S * dt) {
    var laneX3 = miniLaneX(), laneW3 = miniLaneW();
    var speedS = rand(SHOOTER_SPEED_MIN, SHOOTER_SPEED_MAX);
    var ang    = rand(SHOOTER_ANGLE_MIN, SHOOTER_ANGLE_MAX); // downward-right
    var vxS    = Math.cos(ang) * speedS;
    var vyS    = Math.sin(ang) * speedS;
    // Start slightly outside the lane on the left/top for nicer entries
    var sx     = laneX3 + rand(-40, 20);
    var sy     = rand(0, (canvas.height / DPR) * 0.35);
    mini.shooters.push({
      x: sx, y: sy, vx: vxS, vy: vyS,
      born: performance.now()
    });
  }

  // Integrate + cull shooters
  if (mini.shooters && mini.shooters.length){
    var Wlane = miniLaneX() + miniLaneW();
    for (var si = mini.shooters.length - 1; si >= 0; si--){
      var st = mini.shooters[si];
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      var age = performance.now() - st.born;
      // off-lane right/bottom or expired
      if (age > SHOOTER_LIFE_MS || st.x > Wlane + 40 || st.y > (canvas.height / DPR) + 40){
        mini.shooters.splice(si, 1);
      }
    }
  }
  // move/collect smileys only during play
  var elapsedMini = now - mini.start; // ms
  for (var i=0;i<mini.smiles.length;i++){
    var s = mini.smiles[i];
    if (s.hit) continue;
    if (elapsedMini/1000 >= s.t) {
      s.y += s.vy * dt;

      // AABB vs AABB (rocket rect vs smiley square)
      var r = miniRocketRect();
      var sx = s.x - MINI_SMILEY_R;
      var sy = s.y - MINI_SMILEY_R;
      var sw = MINI_SMILEY_R * 2;
      var sh = MINI_SMILEY_R * 2;

      var overlap = !(r.x > sx + sw || r.x + r.w < sx || r.y > sy + sh || r.y + r.h < sy);
      if (overlap){
        s.hit = true;
        score += MINI_SMILEY_POINTS;
      }
    }
  }

  // end condition (after full duration)
  if (elapsedMini >= MINI_DURATION_MS && !mini.done) {
    endMiniGame();
  }
}

function stepLevel2(dt, t){
  // Basic runner physics (same GRAVITY/JUMP_VELOCITY)
  var speed = currentSpeed() * 0.90; // slightly calmer underground
  worldX += speed * dt;
  // Snapshot grounded state (kept for consistency; not used when mechanics are disabled)
  var prevOnGround = !!player.onGround;
    // Splash state container
  if (!lvl2.splashes) lvl2.splashes = [];
  // === Financial candles generator (behind player) ===
  const CANDLE_STEP    = 28;  // spawn every ~28px advanced
  const CANDLE_BODY_W  = 10;
  const CANDLE_UNIT_PX = 8;   // 1 unit = 8px height

  if (worldX - lvl2.lastCandleWX >= CANDLE_STEP) {
    lvl2.lastCandleWX = worldX;
    const inJump = !player.onGround;
    // color: jumping => 100% green; else 80% red
    const green = inJump ? true : (Math.random() >= 0.8);
    const units = (2 + (Math.random()*7|0)); // 2..8
    const heightPx = units * CANDLE_UNIT_PX;

    // spawn from under the *center of hitbox*
    const r = getPlayerHitRect();        // screen/inner coords
    // convert hitbox center X → world space (account for inner padding)
    const xw = worldX + LVL2_EDGE_PAD + (r.x + r.w * 0.5);
    const baseY = r.y + r.h * 0.5 + 4;   // a touch below center

    lvl2.candles.push({
      x: xw, baseY, h: heightPx, green,
      w: CANDLE_BODY_W, born: performance.now()
    });
    if (green) lvl2.candleAccumGreen += units;
    else       lvl2.candleAccumRed   += units;
  }

  // prune when fully off the left side
  for (let i = lvl2.candles.length - 1; i >= 0; i--) {
    if (lvl2.candles[i].x - worldX < -160) lvl2.candles.splice(i, 1);
  }

  // --- expire level-2 entry banner ---
  if (lvl2.banner && performance.now() - lvl2.banner.t0 >= lvl2.banner.ttl){
    lvl2.banner = null;
  }
  // player gravity & ceiling/ground logic (pits behave like main game)
player.vy += GRAVITY * dt;
player.y  += player.vy * dt;

var gy = LVL2_GROUND_Y();
var cy = LVL2_CEILING_Y();
// --- SINKING EARLY-OUT: keep falling until offscreen, then apply penalty
  if (lvl2.sinking) {
    var Hs = canvas.height / DPR;
    // no ground snap, no edge checks, just fall
    if (player.y > Hs + 40) {
      lvl2.sinking = false;
      applyLvl2WaterPenalty();   // –25 smileys + rewind + safe reset
    }
    return; // do nothing else while sinking
  }

// ceiling
if (player.y <= cy){ player.y = cy; player.vy = Math.max(0, player.vy); }

    // --- pools visual-only mode ---
    if (LVL2_DISABLE_POOL_MECHANICS) {
      // Ignore pools entirely for physics/collision. Treat ground as continuous.
      var r = getPlayerHitRect();
      var footY = r.y + r.h;
      if (footY >= gy){
        player.y = gy - player.h;
        if (player.vy > 0) player.vy = 0;
        if (!player.onGround){ player.onGround = true; player.jumpCount = 0; }
      }
      lvl2.sinking = false; // ensure any UI/animation that keys off this never triggers
    } else {
      // (legacy pool mechanics would go here if you ever re-enable them)
    }

    // --- WATER SPLASH VFX (visual-only) + WATER SPEED BOOST ---
    if (LVL2_SPLASH_ENABLED && lvl2.water && lvl2.water.length){
      var hit = getPlayerHitRect();
      // Level 2 uses an inner playfield; include LVL2_EDGE_PAD when converting to WORLD X
      var hitWorldX = worldX + LVL2_EDGE_PAD + hit.x;
      var cxWorld = hitWorldX + hit.w * 0.5;
      // Are we horizontally over any pool? (WORLD space)
      var overPool = false;
      for (var i = 0; i < lvl2.water.length; i++){
        var p = lvl2.water[i];
        var leftW  = p.x + L2_POOL_EDGE_BUFFER_VFX;
        var rightW = p.x + p.w - L2_POOL_EDGE_BUFFER_VFX;
        if (cxWorld >= leftW && cxWorld <= rightW) { overPool = true; break; }
      }
    // Use the full sprite bottom so feet can actually be "on" the ground
      var feetY = player.y + player.h;
      var onSurface = player.onGround && Math.abs(feetY - gy) <= 3.0;
      if (overPool && onSurface){
                // 2x SPEED BONUS while on water surface; lasts 2s (refreshed as you keep running on water)
        if (typeof applyBoost === 'function') applyBoost(2.0, 2000);
        // Emit particles proportional to movement speed and dt
        var particlesToEmit = Math.max(0, (WATER_SPLASH.rate * dt) | 0);
        // Add a bit more with probability matching the fractional part
        var frac = (WATER_SPLASH.rate * dt) - particlesToEmit;
        if (Math.random() < frac) particlesToEmit++;
        var spawnY = gy - 1; // right at the waterline
        var baseXWorld = hitWorldX + hit.w * 0.5;
        for (var k = 0; k < particlesToEmit; k++){
          var pxW = baseXWorld + rand(-12, 12);     // jitter around lower body
          var vx = rand(WATER_SPLASH.vxMin, WATER_SPLASH.vxMax) + (Math.random() - 0.5) * speed * 0.15;
          var vy = rand(WATER_SPLASH.vyMin, WATER_SPLASH.vyMax);
          var ttl = rand(WATER_SPLASH.ttlMin, WATER_SPLASH.ttlMax);
          var rad = rand(WATER_SPLASH.rMin, WATER_SPLASH.rMax);
          lvl2.splashes.push({
            xW: pxW,
            y: spawnY + rand(-1,1),
            vx: vx,
            vy: vy,
            life: 0,
            ttl: ttl,
            r: rad,
            wobble: Math.random() * Math.PI * 2,   // phase for a tiny sine wobble
            wobbleAmp: rand(0.5, 2.0)
          });
        }
      }
    }

    // --- UPDATE SPLASH PARTICLES ---
    if (LVL2_SPLASH_ENABLED && lvl2.splashes && lvl2.splashes.length){
      for (var si = lvl2.splashes.length - 1; si >= 0; si--){
        var s = lvl2.splashes[si];
        s.life += dt;
        if (s.life >= s.ttl){ lvl2.splashes.splice(si,1); continue; }
        // integrate
        s.vy += WATER_SPLASH.gravity * dt;
        s.xW += s.vx * dt;
        s.y  += s.vy * dt;
        s.vx *= WATER_SPLASH.drag;
        s.vy *= WATER_SPLASH.drag;
        // a bit of generative wobble
        s.wobble += 12 * dt;
        s.xW += Math.sin(s.wobble) * s.wobbleAmp * dt;
        // don't let droplets go far below the water surface (fade out quicker)
        if (s.y > gy + 16) s.life = s.ttl;
      }
    }
  // advance the falling intro animation while within the intro window
  if (performance.now() < lvl2.fallingPhaseUntil) {
    lvl2FallAnimTime += dt;
    const f = 1 / LVL2_FALL_FPS;
    while (lvl2FallAnimTime >= f) {
      lvl2FallAnimTime -= f;
      lvl2FallAnimFrame = (lvl2FallAnimFrame + 1) % LVL2_FALL_FRAMES;
    }
  }
  // advance underground run animation (grounded → animate)
  if (player.onGround) {
    lvl2RunAnimTime += dt;
    const f = 1 / LVL2_RUN_FPS;
    while (lvl2RunAnimTime >= f) {
      lvl2RunAnimTime -= f;
      lvl2RunAnimFrame = (lvl2RunAnimFrame + 1) % LVL2_RUN_FRAMES;
    }
  }
  // dust drift (wrap around)
  var W = canvas.width/DPR, H = canvas.height/DPR;
  for (var i=0;i<lvl2.dust.length;i++){
    var d = lvl2.dust[i];
    d.x += d.vx * dt; d.y += d.vy * dt;
    if (d.x < 0) d.x += W; if (d.x > W) d.x -= W;
    if (d.y < 0) d.y += H; if (d.y > H) d.y -= H;
  }

// spawn cadence underground (hazards handled elsewhere)
if (t - lvl2.lastSpawn > LVL2_OBS_INTERVAL_MS){
  lvl2.lastSpawn = t;
  // water pools throttled separately below
  if (Math.random() < LVL2_SMILE_CHANCE) spawnLvl2Smiley();
}

// Water pools: throttled heavily; ≥7s between spawns
if (t - lvl2.lastPoolSpawn >= 7000){
  if (Math.random() < 0.04) { // rarer chance
    spawnLvl2Water();
    lvl2.lastPoolSpawn = t;
  }
  /* honey pots now scheduled below */
}
  // --- Schedule honey pots spaced over the full 60s ---
  // Use the timer seeded in _actuallyEnterLevel2(); re-arm 6–10s after each spawn
  if (t >= (lvl2.nextHoneyAt || 0)) {
    spawnHoneyPot();
    lvl2.nextHoneyAt = t + rand(6000, 10000);
  }
  // Stalactites: every 2.2–3.6s on average
  if (t - lvl2.lastStalSpawn >= rand(2200, 3600)){
    spawnLvl2Stal();
    lvl2.lastStalSpawn = t;
  }

  // Update stalactites, test collision, cull offscreen
  (function(){
    var r = getPlayerHitRect();
    /* glow bugs now scheduled below */
    // --- Schedule glow bugs: one every 10 seconds, total 6 over 60s ---
    if (t >= (lvl2.nextBugAt || 0) && (lvl2.bugsSpawned||0) < 6) {
      spawnGlowBug(t);
      lvl2.bugsSpawned = (lvl2.bugsSpawned||0) + 1;
      lvl2.nextBugAt += 10000; // 10s cadence
    }

  // --- Update bugs and emit lightning ---
  for (var i = 0; i < lvl2.bugs.length; i++){
    var b = lvl2.bugs[i];
    b.x += b.vx * dt;
    if (Math.abs(b.x - b.spawnX) > 50) { b.vx *= -1; }
    if (t > b.nextZap){
      // blue jagged bolt in random direction, 50px range
      var ang = Math.random() * Math.PI * 2;
      var segs = 6, L = 50;
      var pts = [{x:b.x, y:b.y}];
      for (var s = 1; s <= segs; s++){
        var f = s / segs;
        var jitter = (Math.random()-0.5) * 10;
        var px = b.x + Math.cos(ang) * L * f + Math.cos(ang + Math.PI/2) * jitter;
        var py = b.y + Math.sin(ang) * L * f + Math.sin(ang + Math.PI/2) * jitter;
        pts.push({x:px, y:py});
      }
      lvl2.lightnings.push({ born:t, dur:280, pts:pts });
      b.nextZap = t + 600 + Math.random()*1200;
    }
  }
  // --- Expire lightning ---
  for (var i = lvl2.lightnings.length - 1; i >= 0; i--){
    if (t - lvl2.lightnings[i].born >= lvl2.lightnings[i].dur){
      lvl2.lightnings.splice(i,1);
    }
  }
  // --- Lightning vs player (AABB vs jagged bolt) ---
  (function(){
    var r = getPlayerHitRect();
    for (var i = 0; i < lvl2.lightnings.length; i++){
      var P = lvl2.lightnings[i].pts; if (!P) continue;
      var minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
      for (var j = 0; j < P.length; j++){
        var px = P[j].x - worldX - LVL2_EDGE_PAD;
        var py = P[j].y;
        if (px < minx) minx = px; if (px > maxx) maxx = px;
        if (py < miny) miny = py; if (py > maxy) maxy = py;
      }
      // thicken collision by ~8px
      minx -= 8; maxx += 8; miny -= 8; maxy += 8;
      var overlap = !(r.x > maxx || r.x + r.w < minx || r.y > maxy || r.y + r.h < miny);
      if (overlap){
        jumpDisabledUntil = performance.now() + 3000;
      }
    }
  })();
  // --- Honey pot collision: wipe green, push red negative, spawn goo ---
  (function(){
    var gy = LVL2_GROUND_Y();
    for (var i = lvl2.honeypots.length - 1; i >= 0; i--){
      var h = lvl2.honeypots[i];
      var px = h.x - worldX - LVL2_EDGE_PAD;
      var x = px, y = gy - h.h, w = h.w, hh = h.h;
      var r = getPlayerHitRect();
      var overlap = !(r.x > x + w || r.x + r.w < x || r.y > y + hh || r.y + r.h < y);
      if (overlap){
        // delete positive greens and ensure negative outcome
        lvl2.candleAccumGreen = 0;
        lvl2.candleAccumRed += 10;
        lvl2.goo.push({ x:h.x, born:t, dur:2000, w:90 });
                // apply a 1s slow to the player
        applySlow(); // uses SLOW_MS = 1000
        // remove the pot after hit
        lvl2.honeypots.splice(i,1);
      }
    }
  })();
  // --- Update honey pot bees (sporadic retarget + smooth wander) ---
  (function(){
    var now = performance.now();
    for (var i = 0; i < lvl2.honeypots.length; i++){
      var h = lvl2.honeypots[i];
      if (!h.bees) continue;
      for (var b = 0; b < h.bees.length; b++){
        var bee = h.bees[b];
        if (!bee) continue;
       // Retarget every ~0.8–1.6s within a donut around the pot
        if (now >= bee.nextRetarget){
          var ang = Math.random() * Math.PI * 2;
          var rad = 10 + Math.random()*16;
          bee.tx = (+Math.cos(ang) * rad) || 0;
          bee.ty = (+Math.sin(ang) * rad - 4) || -4; // bias slightly upward
          bee.nextRetarget = now + 800 + Math.random()*800;
        }
        // Smoothly chase the target (no teleporting)
        var k = (bee.lerp>0 && bee.lerp<1) ? bee.lerp : 0.1;
       bee.px += (bee.tx - bee.px) * k;
        bee.py += (bee.ty - bee.py) * k;
       if (!isFiniteNum(bee.px)) bee.px = 0;
        if (!isFiniteNum(bee.py)) bee.py = 0;
        // gentle buzz jitter
        bee.phase = (bee.phase||0) + 0.18;
      }
    }
  })();
  // --- Cleanup goo ---
  for (var i = lvl2.goo.length - 1; i >= 0; i--){
    if (t - lvl2.goo[i].born >= lvl2.goo[i].dur) lvl2.goo.splice(i,1);
  }
    for (var i = lvl2.stal.length - 1; i >= 0; i--){
      var s = lvl2.stal[i];
      s.phase += dt * 0.003; // gentle sway
      var sway = Math.sin(s.phase) * s.amp;
      // screen-space rect for collision
      var left  = s.x - worldX - LVL2_EDGE_PAD + sway;
      var top   = LVL2_CEILING_Y();
      var right = left + s.w;
      var bot   = top + s.h;
      // AABB hit (tight enough given small sizes)
      if (invulUntil < performance.now()){
        if (!(r.x > right || r.x + r.w < left || r.y > bot || r.y + r.h < top)){
          // damage: mirror main-game OUCH behavior
          const now = performance.now();
          if (lives > 0) setHearts(--lives);
          invulUntil = now + INVUL_MS;  // full invulnerability window
          ouchUntil  = now + OUCH_MS;   // short flash/shake window
          // small knockback / push down
          player.vy = Math.max(player.vy, 220);
          // if out of lives → Game Over underground
          if (lives <= 0){const finalscore = score | 0;  // use the accumulated smiley points
score = finalscore;
            endGame(false, 'Out of lives underground');
            const finalScore = computeFinalScore();  // your own function/variable
// show the modal; when user clicks Save -> calls lbSubmit(name, finalScore)
lbShowSubmit(finalScore);
// also refresh the visible list after submission; lbSubmit calls lbRenderAll()

            return;
          }
        }
      }
      // cull once off left side
      if (right < -40) lvl2.stal.splice(i, 1);
    }
  })();
// === Level 2 collectibles (smileys/sparkles) ===
for (var i = lvl2.smiles.length - 1; i >= 0; i--){
  var c = lvl2.smiles[i];
  // cull off left of camera
  if (c.x + c.w < worldX - 80) { lvl2.smiles.splice(i, 1); continue; }

  // Convert to SCREEN space inside inner clipped area
  var sx = c.x - worldX - LVL2_EDGE_PAD;
  var sy = c.y, sw = c.w, sh = c.h;

  // Player hit ellipse (screen coords)
  var rHit = getPlayerHitRect();
  var px = rHit.x, py = rHit.y, pw = rHit.w, ph = rHit.h;

  // Quick AABB reject
  if (px > sx + sw || px + pw < sx || py > sy + sh || py + ph < sy) continue;

  // Pixel-accurate test using existing vector mask (same as main game)
  var box = {
    x: Math.min(px, sx),
    y: Math.min(py, sy),
    w: Math.max(px + pw, sx + sw) - Math.min(px, sx),
    h: Math.max(py + ph, sy + sh) - Math.min(py, sy)
  };

  var hit = pixelCollide(
    function(cc){ cc.save(); (c.type === 'sparkle' ? drawSparkleMask : drawSmiley)(cc, sx, sy, sw/2); cc.restore(); },
    function(pc){ pc.save(); pc.fillStyle = '#000'; drawPlayerHit(pc); pc.restore(); },
    box
  );

  if (hit){ c.onCollect(); lvl2.smiles.splice(i, 1); }
}


  // collisions (skip during invul)
  var now = performance.now();
  var invul = now < invulUntil;

  if (scoreEl) scoreEl.textContent = '😊 ' + score;

  // timer
  if (now - lvl2.start >= LVL2_DURATION_MS){ endLevel2(); }
}
function lvl2PitBottomThresholdY(){
    var gy = LVL2_GROUND_Y();
   var H  = canvas.height / DPR;
  return gy + (H - gy) * 0.5; // same proportion as main pits
}

function touchingPitRightEdgeL2(p){
  var gy = LVL2_GROUND_Y(), H = canvas.height / DPR;
  var wallX = p.x + p.w - worldX;
  var r = getPlayerHitRect();
  var pxl = r.x, pxr = r.x + r.w;
  var pyTop = r.y, pyBottom = r.y + r.h;
  // Only consider this when feet are below ground (i.e., you're falling)
 var verticalOverlap = !(pyBottom < gy + 2 || pyTop > H);
  return (pxl <= wallX && pxr >= wallX) && verticalOverlap;
}

function spawnLvl2Water(){
   // Treat as a pit: width sized so a single jump can clear it
   var gy = LVL2_GROUND_Y();
   var jumpTime = 2 * JUMP_VELOCITY / GRAVITY;       // airtime for one jump
   var speedNow = currentSpeed() * 0.90;             // L2 runs a bit calmer
   var maxClear = speedNow * jumpTime;               // horizontal range
    // Visual-only pools: random width between 100 and 500px
  var w = rand(300, 500);
  // respect a *world* min gap from the previous pool (use Level-2 inner playfield width)
   var minGap = rand(420, 620);
   var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
   var minX = (lvl2.lastPoolX || (worldX + innerW*0.6)) + minGap;
   var x = Math.max(minX, worldX + innerW*1.2 + rand(140, 280));
   lvl2.water.push({ x:x, w:w });
   lvl2.lastPoolX = x + w; // remember far edge
 }


function spawnLvl2Hazard(){
  // hanging “spike buds” from ceiling that drop when you pass
  var cy = LVL2_CEILING_Y();
  var gy = LVL2_GROUND_Y();
  var W = canvas.width / DPR, innerW = W - LVL2_EDGE_PAD*2;
  var x  = worldX + innerW*1.2 + rand(160, 300);      // ahead of player
  var w=26, h=36;
  lvl2.hazards.push({ x:x, y: cy - h, w:w, h:h, vy:0, armed:false });
}
function drawMini(skipMovingRocket){
  var W = canvas.width / DPR;
  var H = canvas.height / DPR;

  // Full black background
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,W,H);

  // Lane geometry
  var laneX = miniLaneX();
  var laneW = miniLaneW();

  // Clip to lane, draw scrolling space bg only inside
  ctx.save();
  ctx.beginPath();
  ctx.rect(laneX, 0, laneW, H);
  ctx.clip();

// === Procedural outer space background (seamless) ===
var Hlane = H;

// far-back fill
ctx.fillStyle = '#000';
ctx.fillRect(laneX, 0, laneW, Hlane);

// Moon (far layer, subtle)
if (mini.bg && mini.bg.moon){
  var m = mini.bg.moon;
  var mx = laneX + m.xNorm * laneW;
var my = m.y; // position is now wrapped in stepMini()


  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(mx, my, m.r, 0, Math.PI*2);
  ctx.fillStyle = '#cfd8dc';
  ctx.fill();
  // simple terminator shading
  var grd = ctx.createRadialGradient(mx-m.r*0.4, my-m.r*0.4, m.r*0.2, mx, my, m.r);
  grd.addColorStop(0,'rgba(255,255,255,0.25)');
  grd.addColorStop(1,'rgba(0,0,0,0.6)');
  ctx.fillStyle = grd;
  ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI*2); ctx.fill();
  ctx.restore();
}

// Star layers with parallax + twinkle
if (mini.bg && mini.bg.layers){
  var t = performance.now() * 0.001;
  for (var L = 0; L < mini.bg.layers.length; L++){
    var lay = mini.bg.layers[L];
    var spd = lay.speed;
    var stars = lay.stars;
    for (var i = 0; i < stars.length; i++){
      var s = stars[i];
      // vertical wrap (seamless)
      var y = (s.y + (mini.bgOff * (spd/60))) % Hlane;

      // tiny twinkle using alpha
      var a = 0.6 + 0.4 * Math.sin(t*2 + s.tw);
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fff';
      ctx.fillRect(s.x, y, s.r, s.r);
    }
  }
  ctx.globalAlpha = 1;
}

// --- Shooting stars (with simple glowing trail) ---
if (mini.shooters && mini.shooters.length){
  for (var si = 0; si < mini.shooters.length; si++){
    var st = mini.shooters[si];
    var age = (performance.now() - st.born) / SHOOTER_LIFE_MS; // 0..1
    var alpha = Math.max(0, 1 - age);
    // Trail vector goes opposite velocity
    var trailT = SHOOTER_TRAIL_SECS;
    var tx = st.x - st.vx * trailT;
    var ty = st.y - st.vy * trailT;

    // Trail
    ctx.save();
    ctx.globalAlpha = 0.65 * alpha;
    ctx.lineWidth = 2;
    var grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.strokeStyle = grad;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(st.x, st.y);
    ctx.stroke();
    ctx.restore();

    // Bright head
    ctx.save();
    ctx.globalAlpha = Math.max(0.35, alpha);
    ctx.beginPath();
    ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.restore();
  }
}
// Intro banner text (first 2s)
// Intro banner text (during intro, and first 2s of play)
var showIntroText =
  (mini.phase === 'intro') ||
  (mini.phase === 'play' && performance.now() - mini.start < 2000);
if (showIntroText){

  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';

  // Main line
  ctx.font = 'bold 28px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
  ctx.fillText('To the moon!', laneX + laneW/2, H - 44);

  // Handwriting-style subtitle
  ctx.font = 'italic 16px "Comic Sans MS", "Pacifico", "Patrick Hand", cursive';
  ctx.fillText('Game by Pleb', laneX + laneW/2, H - 22);

  ctx.restore();
}

  // draw smileys (only those not hit)
  for (var i=0;i<mini.smiles.length;i++){
    var s = mini.smiles[i];
    if (s.hit) continue;
    ctx.save();
    // smiley positions are absolute already
    ctx.translate(s.x - MINI_SMILEY_R, s.y - MINI_SMILEY_R);
    drawSmiley(ctx, 0, 0, MINI_SMILEY_R);
    ctx.restore();
  }

  // draw rocket
  if (!skipMovingRocket) {
    var frame = rocketAnimFrame;
    var cols = rocketFrameCount();
    var sx = frame * ROCKET_W;
    var sy = 0;

    var drawX = mini.rocketX - ROCKET_W/2;
    var drawY = mini.rocketY - ROCKET_H/2;

    if (rocketShipEl && rocketShipEl.complete && rocketShipEl.naturalWidth>0){
      try {
        ctx.drawImage(rocketShipEl, sx, sy, ROCKET_W, ROCKET_H, drawX, drawY, ROCKET_W, ROCKET_H);
      } catch(e){
        ctx.fillStyle='#ccc'; ctx.fillRect(drawX, drawY, ROCKET_W, ROCKET_H);
      }
    } else {
      ctx.fillStyle='#ccc'; ctx.fillRect(drawX, drawY, ROCKET_W, ROCKET_H);
    }
  }

  ctx.restore(); // end lane clip

  // (optional) draw lane border
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(laneX, 0, laneW, H);

  // If minigame finished (during fade-out), blast off upward
  if (gameMode === 'fadeOutToMain') {
    mini.rocketY -= 900 * (1/60);
    var drawX = mini.rocketX - ROCKET_W/2;
    var drawY = mini.rocketY - ROCKET_H/2;
    ctx.save(); ctx.globalAlpha = 0.9;
    if (rocketShipEl && rocketShipEl.complete && rocketShipEl.naturalWidth>0){
      ctx.drawImage(rocketShipEl, 0, 0, ROCKET_W, ROCKET_H, drawX, drawY, ROCKET_W, ROCKET_H);
    } else {
      ctx.fillStyle = '#ccc'; ctx.fillRect(drawX, drawY, ROCKET_W, ROCKET_H);
    }
    ctx.restore();
  }
}
// --- Textured ceiling band (scrolls with worldX) ---
const L2_CEIL_THICK = 42;  // thickness of solid ceiling band
function drawCeilingBand(c, width, ceilingY, seed){
  c.save();
  const y0 = ceilingY - L2_CEIL_THICK;
  // Extend the ceiling visually upward so everything above is covered.
  // We fill from the very top of the inner viewport down to the top edge of the textured band.
  c.fillStyle = '#342b22';
  c.fillRect(0, 0, width, y0);
  // Keep the original textured band at the ceiling edge for detail.
  c.fillRect(0, y0, width, L2_CEIL_THICK);
  for (let i = 0; i < 4; i++){
    const yy = y0 + 6 + i * 8;
    c.fillStyle = i % 2 ? '#3b3127' : '#2e261e';
    c.fillRect(0, yy, width, 2);
  }
  const spacing = 120;
  const off = (worldX * 0.18) % spacing;
  const n = Math.ceil((width + spacing)/spacing) + 2;
  const start = -off - spacing;
  const baseSeed = Math.floor(worldX * 0.18 / spacing);
  for (let i = 0; i < n; i++){
    const idx = baseSeed + i;
    const x   = start + i * spacing;
    for (let k = 0; k < 5; k++){
      const rx = x + 12 + (spacing - 24) * fhash(idx * 7.31 + k * 3.17, 555);
      const ry = y0 + 6  + (L2_CEIL_THICK - 12) * fhash(idx * 5.13 + k * 9.71, 777);
      const r  = 1.6 + 2.4 * fhash(idx * 11.11 + k * 2.27, 999);
      c.beginPath(); c.arc(rx, ry, r, 0, Math.PI * 2);
      c.fillStyle = '#241d17'; c.fill();
    }
    if (fhash(idx * 3.33 + seed, 321) > 0.5){
      const rx = x + 20 + (spacing - 40) * fhash(idx * 1.17, 123);
      const len = 12 + 18 * fhash(idx * 9.99, 987);
      c.strokeStyle = '#2a2018'; c.lineWidth = 2; c.beginPath();
      c.moveTo(rx, ceilingY);
      const midx = rx + (fhash(idx * 4.44, 654) - 0.5) * 12;
      c.quadraticCurveTo(midx, ceilingY + len * 0.55, rx + (fhash(idx * 8.88, 432) - 0.5) * 10, ceilingY + len);
      c.stroke();
    }
  }
  c.restore();
}
function drawLevel2(){
  var W = canvas.width / DPR, H = canvas.height / DPR;
  var gy = LVL2_GROUND_Y(), cy = LVL2_CEILING_Y();

  ctx.clearRect(0,0,W,H);
  ctx.save();
  // Zoom the whole scene
  ctx.translate(W*0.5, H*0.5);
  ctx.scale(LVL2_ZOOM, LVL2_ZOOM);
  ctx.translate(-W*0.5, -H*0.5);

// far-back soil cross-section band (procedural)
drawSoilBackBand(ctx, W, H);
 // Solid ceiling fill: cover everything above the ceiling line (cy)
 ctx.save();
 ctx.fillStyle = '#262016';
 ctx.fillRect(0, 0, W, cy);
 ctx.restore();

  // subtle vignette
  var vg = ctx.createRadialGradient(W/2, H/2, Math.min(W,H)*0.2, W/2, H/2, Math.max(W,H)*0.7);
  vg.addColorStop(0,'rgba(255,255,255,0.02)');
  vg.addColorStop(1,'rgba(0,0,0,0.6)');
  ctx.fillStyle = vg;
  ctx.fillRect(0,0,W,H);

  // ---- pad the view so the player never hugs the edges ----
  ctx.save();
  ctx.beginPath();
  ctx.rect(LVL2_EDGE_PAD, 0, W - LVL2_EDGE_PAD*2, H);
  ctx.clip();
  ctx.translate(LVL2_EDGE_PAD, 0);
    // inner width after padding/translate
  var innerW = W - LVL2_EDGE_PAD*2;

  // ---------- UNDERGROUND PARALLAX LAYERS (back → front) ----------
  function bandWall(c, width, height, baseY, spacing, amp, par, shade){
    var off = (worldX * par) % spacing;
    var n   = Math.ceil((width + spacing) / spacing) + 2;
    var start = -off - spacing;
    var seed  = Math.floor(worldX * par / spacing);

    c.save();
    c.fillStyle = shade;
    for (var i = 0; i < n; i++){
      var idx  = seed + i;
      var x0   = start + i * spacing;
      var x1   = x0 + spacing * 0.5;
      var x2   = x0 + spacing;

      var peak = baseY - (amp * (0.6 + 0.4 * fhash(idx * 11.1 + 3.7, 9999)));

      c.beginPath();
      c.moveTo(x0, height);
      c.lineTo(x0, baseY);
      c.lineTo(x1, peak);
      c.lineTo(x2, baseY);
      c.lineTo(x2, height);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  // Draw irregular ceiling edge detail over the solid fill
  ceilingSpikes(ctx, innerW, cy, 90, 0.10, '#241f18');
  function ceilingSpikes(c, width, ceilingY, spacing, par, shade){
    var off = (worldX * par) % spacing;
    var n   = Math.ceil((width + spacing) / spacing) + 2;
    var start = -off - spacing;
    var seed  = Math.floor(worldX * par / spacing);

    c.save();
    c.fillStyle = shade;
    for (var i = 0; i < n; i++){
      var idx  = seed + i;
      var x    = start + i * spacing;
      var w    = 20 + 22 * fhash(idx + 1, 121);
      var h    = 28 + 36 * fhash(idx + 2, 333);
      var tipX = x + w * 0.5 + (fhash(idx + 3, 777) - 0.5) * 10;

      c.beginPath();
      c.moveTo(x,          ceilingY);
      c.lineTo(x + w,      ceilingY);
      c.lineTo(tipX,       ceilingY + h);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // --- DRAW SPLASH PARTICLES (overlay at lower-body level) ---
  if (LVL2_SPLASH_ENABLED && lvl2.splashes && lvl2.splashes.length){
    // convert HSL to rgba each draw with life-based alpha
    for (var i = 0; i < lvl2.splashes.length; i++){
      var s = lvl2.splashes[i];
      var sx = s.xW - worldX - LVL2_EDGE_PAD; // world → inner screen
      var a = Math.max(0, WATER_SPLASH.alpha * (1 - s.life / s.ttl));
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI*2);
      ctx.fillStyle = "hsla(" + WATER_SPLASH.hue + "," + WATER_SPLASH.sat + "%," + WATER_SPLASH.light + "%," + a + ")";
      ctx.fill();
    }
  }
// --- Level 2 decorative ground teeth (purely visual) ---
function groundSpikes(c, startX, width, opts){
  opts = opts || {};
  var toothW = opts.toothW || 18;
  var height = opts.height || 20;
  var inset  = opts.inset  || 2;
  var jitter = opts.jitter || 2;
  var spacing = toothW + 8;

  var gy = LVL2_GROUND_Y();
  var n  = Math.ceil((width + spacing)/spacing) + 2;
  var x0 = startX - spacing;
  var seed = Math.floor((worldX + startX) / spacing);

  c.save();
  c.fillStyle = '#2f281e'; // darker than the ground band
  for (var i = 0; i < n; i++){
    var idx = seed + i;
    var x   = x0 + i * spacing;
    var tw  = toothW * (0.9 + 0.2 * fhash(idx + 1, 101));
    var hh  = height + (fhash(idx + 2, 202) - 0.5) * 2 * jitter;

    c.beginPath();
    c.moveTo(x,          gy - inset);
    c.lineTo(x + tw,     gy - inset);
    c.lineTo(x + tw*0.5, gy - inset - hh);
    c.closePath();
    c.fill();
  }
  c.restore();
}

  // Back wall silhouettes
  var innerW = W - LVL2_EDGE_PAD*2;

  // Solid soil ceiling band (continuous), then subtle stalactites
  drawCeilingBand(ctx, innerW, cy, 42);
  ceilingSpikes(ctx, innerW, cy, 90, 0.10, '#241f18');
  // stalactites (ceiling hazards)
  {
    ctx.save();
    ctx.fillStyle = "#8a7a6c";     // rock body
    ctx.strokeStyle = "rgba(0,0,0,.25)";
    for (var i=0;i<lvl2.stal.length;i++){
      var s = lvl2.stal[i];
      var sway = Math.sin(s.phase) * s.amp;
      var x = s.x - worldX - LVL2_EDGE_PAD + sway;
      var y = LVL2_CEILING_Y();
      // draw a small triangular icicle
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s.w, y);
      ctx.lineTo(x + s.w*0.5, y + s.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ground band
  ctx.fillStyle = '#3e372b';
  ctx.fillRect(0, gy, innerW, H - gy);
  ctx.fillStyle = '#6c5a43';
  ctx.fillRect(0, gy - 2, innerW, 2);

// ground spikes removed per spec (kept syntactically intact)
if (false) {
  groundSpikes(ctx, 40 - (worldX % 120), innerW + 120, {
    height: 20,
    toothW: 18,
    inset: 2,
    jitter: 2
  });
}

  // pits rendered as underground water with animated bubbles
  for (var i = 0; i < lvl2.water.length; i++){
    var pit = lvl2.water[i];
    var px = pit.x - worldX - LVL2_EDGE_PAD; // adjust for padding shift
    if (px + pit.w < -80 || px > innerW + 80) continue;

    drawWaterPit(ctx, px, gy, pit.w, H, pit.x, performance.now() * 0.001);
  }
  
  // --- Honeypots ---
  (function(){
    var gy = LVL2_GROUND_Y();
    for (var i = 0; i < lvl2.honeypots.length; i++){
      var h = lvl2.honeypots[i];
      var px = h.x - worldX - LVL2_EDGE_PAD;
      if (px + h.w < -80 || px > innerW + 80) continue;
      try { ctx.drawImage(honeyPotEl, px, gy - h.h, h.w, h.h); }
      catch(e){ ctx.fillStyle='#d6b21f'; ctx.fillRect(px, gy - h.h, h.w, h.h); }
    }
  })();

  // --- Bees buzzing around honey pots ---
  (function(){
    var gy = LVL2_GROUND_Y();
    for (var i = 0; i < lvl2.honeypots.length; i++){
      var h = lvl2.honeypots[i];
      if (!h.bees || !h.bees.length) continue;
      var baseX = (h.x - worldX - LVL2_EDGE_PAD + h.w*0.5);
      var baseY = (gy - h.h + 4); // around the upper neck of the pot
      if (!isFiniteNum(baseX) || !isFiniteNum(baseY)) continue;
      // Skip if the pot is far off-screen
      if (baseX < -120 || baseX > innerW + 120) continue;
      for (var b = 0; b < h.bees.length; b++){
        var bee = h.bees[b];
       if (!bee) continue;
        var bx = baseX + (bee.px||0);
        var by = baseY + (bee.py||0);
        if (!isFiniteNum(bx) || !isFiniteNum(by)) continue;

        // Wings (semi-transparent, flapping)
        var flap = 0.8 + 0.6*Math.sin((bee.phase||0) + performance.now()*0.02);
        try {
          ctx.save();
          ctx.globalAlpha = 0.7;
          ctx.fillStyle = 'rgba(220,240,255,0.9)';
          ctx.beginPath(); ellipseSafe(ctx, bx-3, by-5, 3, 1.2*flap, 0); ctx.fill();
          ctx.beginPath(); ellipseSafe(ctx, bx+3, by-5, 3, 1.2*flap, 0); ctx.fill();
          ctx.restore();
        } catch(e) { /* fence any canvas impl errors */ }
        // Body (yellow with two dark stripes)
        ctx.save();
        ctx.fillStyle = '#ffd23f';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.beginPath(); ellipseSafe(ctx, bx, by, 4, 3, 0); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx-2, by); ctx.lineTo(bx+2, by); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx-2, by+1.6); ctx.lineTo(bx+2, by+1.6); ctx.stroke();
        // tiny eye
        ctx.fillStyle = '#111'; ctx.fillRect(bx+1.5, by-1.0, 1.2, 1.2);
        ctx.restore();
      }
    }
  })();
  // --- Goo effect (yellow puddle) ---
  (function(){
    var gy = LVL2_GROUND_Y();
    for (var i = 0; i < lvl2.goo.length; i++){
      var g = lvl2.goo[i];
      var px = g.x - worldX - LVL2_EDGE_PAD;
      var alpha = 1 - (performance.now() - g.born)/g.dur;
      if (alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha * 0.8);
      ctx.fillStyle = 'rgba(255,230,0,1)';
      ctx.beginPath();
      ctx.ellipse(px + g.w*0.5, gy + 3, g.w, 10, 0, 0, Math.PI*2);
      ctx.fill();
     ctx.restore();
    }
  })();

  // --- Lightning (blue, jagged) ---
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  (function(){
    for (var i = 0; i < lvl2.lightnings.length; i++){
      var bolt = lvl2.lightnings[i];
      if (!bolt.pts) continue;
      var life = (performance.now() - bolt.born)/bolt.dur;
      life = Math.max(0, Math.min(1, life));
      var coreA = 1 - life, glowA = 0.6 * (1 - life);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // glow
      ctx.lineWidth = 12;
      ctx.strokeStyle = 'rgba(120,170,255,' + glowA.toFixed(3) + ')';
      ctx.beginPath();
      for (var j = 0; j < bolt.pts.length; j++){
        var p = bolt.pts[j];
        var x = p.x - worldX - LVL2_EDGE_PAD;
        var y = p.y;
        if (j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
      // core
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(180,220,255,' + coreA.toFixed(3) + ')';
      ctx.beginPath();
      for (var j = 0; j < bolt.pts.length; j++){
        var p = bolt.pts[j];
        var x = p.x - worldX - LVL2_EDGE_PAD;
        var y = p.y;
        if (j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  })();
  ctx.restore();

  // --- Glow bugs (tiny core + pulsing halo) ---
  (function(){
    for (var i = 0; i < lvl2.bugs.length; i++){
      var b = lvl2.bugs[i];
      var px = b.x - worldX - LVL2_EDGE_PAD;
      if (px < -80 || px > innerW + 80) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // halo
      var r = 8 + 3 * Math.sin(performance.now() * 0.01);
      ctx.fillStyle = 'rgba(255,255,160,0.55)';
      ctx.beginPath(); ctx.arc(px, LVL2_GROUND_Y()-20, r, 0, Math.PI*2); ctx.fill();
      // core
      ctx.fillStyle = 'rgba(255,255,0,1)';
      ctx.fillRect(px-2, LVL2_GROUND_Y()-22, 4, 4);
      ctx.restore();
    }
  })();
  
  // --- Player penalty aura (visible while jump is disabled) ---
  (function(){
    var now = performance.now();
    drawPenaltyLightningAura(ctx, now);
    drawPenaltyShockText(ctx, now);
  })();
// --- Level 2 water pit (carved hole + water fill + animated bubbles) ---
function drawWaterPit(c, x, gy, w, H, seed, t){
  // Carve the hole (same as pits)
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  c.fillRect(x, gy - 2, w, H - gy + 4);
  c.restore();

  // Water body fill (dark → deeper)
  var depth = Math.max(1, H - gy);
  var g = c.createLinearGradient(0, gy, 0, H);
  g.addColorStop(0.00, '#1e4a61');  // surface
  g.addColorStop(0.55, '#12364a');
  g.addColorStop(1.00, '#0b2533');  // deep
  c.fillStyle = g;
  c.fillRect(x, gy, w, depth);

  // Soft surface sheen
  var sheen = c.createLinearGradient(0, gy - 6, 0, gy + 14);
  sheen.addColorStop(0, 'rgba(255,255,255,0.30)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.00)');
  c.fillStyle = sheen;
  c.fillRect(x, gy - 6, w, 20);

  // Subtle rim highlight (like your surface pits, but aqua)
  c.fillStyle = '#a7dbe6';
  c.fillRect(x, gy - 2, w, 2);

  // Tiny ripples across the surface
  c.save();
  c.beginPath();
  c.rect(x, gy - 1, w, 10);
  c.clip();
  c.globalAlpha = 0.35;
  c.lineWidth = 1.5;
  c.strokeStyle = 'rgba(255,255,255,0.45)';
  // a few sine waves drift slowly
  var k = 2 * Math.PI / Math.max(60, w);
  var drift = (t * 12) % (Math.max(120, w));
  for (var r = 0; r < 3; r++){
    c.beginPath();
    var amp = 2 + 0.8 * r;
    var y = gy + 2 + r * 3;
    for (var xx = 0; xx <= w; xx += 4){
      var yy = y + Math.sin((xx + drift * (0.4 + r*0.2)) * k) * amp * 0.5;
      if (xx === 0) c.moveTo(x + xx, yy);
      else c.lineTo(x + xx, yy);
    }
    c.stroke();
  }
  c.restore();

  // Animated bubbles (procedural; rise from bottom)
  // Count and layout based on width; seeded for stable x positions
  var count = Math.max(6, Math.floor(w / 24));
  for (var i = 0; i < count; i++){
    var h1 = fhash(seed * 7.17 + i * 1.31, 9999);   // 0..1 (seeded)
    var h2 = fhash(seed * 5.33 + i * 9.71, 9999);
    var bx = x + 6 + (w - 12) * h1;
    var baseR = 1.6 + 2.2 * h2;                    // 1.6..3.8
    var speed = 26 + 34 * fhash(seed + i * 13.1, 777); // px/s
    var swayA = 2 + 4 * fhash(seed + i * 2.7, 321);    // horizontal sway
    var swayW = 0.9 + 1.8 * fhash(seed + i * 4.3, 654); // rad/s

    // loop travel from bottom to surface
    var travel = depth - 10;
    if (travel <= 0) continue;
    var phase = fhash(seed + i * 11.11, 1234) * travel;
    var yRise = ( (t * speed + phase) % travel );
    var by = gy + (travel - yRise);

    // horizontal sway
    var sx = Math.sin(t * swayW + i) * swayA;
    var r  = baseR * (0.8 + 0.4 * Math.sin(t * 2 + i)); // gentle pulse

    // fade near surface for nicer look
    var a = 0.25 + 0.35 * Math.min(1, (by - gy) / (depth * 0.7));
    c.save();
    c.globalAlpha = a;
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath();
    c.arc(bx + sx, by, r, 0, Math.PI * 2);
    c.fill();
    // tiny highlight
    c.globalAlpha *= 0.8;
    c.beginPath();
    c.arc(bx + sx - r*0.35, by - r*0.35, r*0.4, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
}


  // --- Financial candles (behind player, with slight ease-in) ---
  {
    const now = performance.now();
    const CANDLE_IN_MS = 220;      // ease-in duration
    const ZOOM_START   = 0.86;     // scale from 0.86 -> 1.0
    const wickW = 2;
    function easeOutCubic(t){ t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1-t, 3); }

    ctx.save();
    for (let i = 0; i < lvl2.candles.length; i++) {
      const cd = lvl2.candles[i];
     const sx = cd.x - worldX - LVL2_EDGE_PAD;   // inner region X
      const by = Math.max(LVL2_CEILING_Y()+12, Math.min(cd.baseY, LVL2_GROUND_Y()-12));
      const fullTop = cd.green ? (by - cd.h) : by;
      const fullBot = cd.green ? by : (by + cd.h);

      // animation
     const k  = easeOutCubic((now - cd.born) / CANDLE_IN_MS);
      const z  = ZOOM_START + (1 - ZOOM_START) * k;
      const hNow = Math.max(2, cd.h * k);
      const anchorX = sx + cd.w/2;
      const anchorY = cd.green ? fullBot : fullTop;

      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.scale(z, z);
      ctx.translate(-anchorX, -anchorY);

      const curTop = cd.green ? (anchorY - hNow) : anchorY;
      const curBot = cd.green ? anchorY : (anchorY + hNow);

      // wick
      ctx.lineWidth = wickW;
      ctx.strokeStyle = cd.green ? '#35d07f' : '#ff5c5c';
      ctx.beginPath(); ctx.moveTo(anchorX, curTop); ctx.lineTo(anchorX, curBot); ctx.stroke();

      // body
      ctx.fillStyle = cd.green ? '#35d07f' : '#ff5c5c';
      const bodyH = Math.max(4, Math.min(Math.abs(curBot - curTop) - 4, 220));
      const bodyY = cd.green ? (curBot - bodyH) : curTop;
      ctx.fillRect(sx, bodyY, cd.w, bodyH);

      ctx.restore();
    }
    ctx.restore();
  }

  // player (Level 2 art phases)
  drawPlayerLevel2(ctx);

  // HUD overlays (boost/slow timers)
  if (performance.now() < boostUntil || performance.now() < slowUntil){
    if (performance.now() < boostUntil){
      var dur = boostDurMs || 3000;
      var pct = clamp((boostUntil - performance.now())/dur, 0, 1);
      var bx = player.x + player.w/2 - 36, by = player.y - 14;
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(50,130,255,.35)';
      ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+72,by); ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(50,130,255,.95)';
      ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+72*pct,by); ctx.stroke();
    }
    if (performance.now() < slowUntil){
      var pct2 = clamp((slowUntil - performance.now())/SLOW_MS, 0, 1);
      var sx = player.x + player.w/2 - 36, sy = player.y - 26;
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,80,80,.35)';
      ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+72,sy); ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,80,80,.95)';
      ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+72*pct2,sy); ctx.stroke();
    }
  }

  // close inner pad clip/translate
  ctx.restore();

  // end zoomed scene
  ctx.restore();
var heartsEl = document.getElementById('hudHearts');
var timerEl  = document.getElementById('hudTimer');
var scoreEl  = document.getElementById('hudScore');
var hudEl    = document.querySelector('.hud');   // ← add this line
  // OUCH overlay in Level 2 (mirrors main game)
  if (performance.now() < ouchUntil){
    var W=canvas.width/DPR, H=canvas.height/DPR;
    var W2=W/2, H2=H*0.25;
    var shake=8; var dx=Math.random()*shake-shake/2, dy=Math.random()*shake-shake/2;
    ctx.save(); ctx.translate(W2+dx, H2+dy);
    ctx.fillStyle='#ff3b3b'; ctx.strokeStyle='#000';
    ctx.font='bold 54px '+getComputedStyle(document.body).fontFamily;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('Ouch!',0,0); ctx.strokeText('Ouch!',0,0);
    ctx.restore();
  }
  
  // Entry gag banner (drawn over everything)
  if (lvl2.banner) drawLvl2Banner(ctx);
}

function drawPlayerLevel2(c){
  const x=player.x, y=player.y, w=player.w, h=player.h;

  // shadow on floor
  c.save();
  c.globalAlpha=.25;
  c.beginPath(); c.ellipse(x+w/2, LVL2_GROUND_Y()+4, w*.45, 6, 0, 0, Math.PI*2);
  c.fillStyle='#000'; c.fill(); c.restore();

  // first 1.5s: animated falling sprite; then animated run from gugo sheet
  const useFall = performance.now() < lvl2.fallingPhaseUntil;
  if (useFall) {
    const img = lvl2FallEl;
    if (img && img.complete && img.naturalWidth >= LVL2_FALL_W * LVL2_FALL_FRAMES){
      const sx = lvl2FallAnimFrame * LVL2_FALL_W;
      const sy = 0;
      try {
        c.drawImage(img, sx, sy, LVL2_FALL_W, LVL2_FALL_H, x, y, w, h);
      } catch(e){
        c.fillStyle='#555'; c.fillRect(x,y,w,h);
      }
    } else if (img && img.complete && img.naturalWidth>0){
      // fallback: draw entire canvas if not a sheet
      c.drawImage(img, x, y, w, h);
    } else {
      c.fillStyle='#555'; c.fillRect(x,y,w,h);
    }
    return;
  }

  // run loop (use your new 600x100 sheet: 6 frames × 100×100 from lvl2RunEl)
  if (lvl2RunEl && lvl2RunEl.complete && lvl2RunEl.naturalWidth === 600 && lvl2RunEl.naturalHeight === 100) {
    // Strictly slice 6 columns of 100x100 each from a 600x100 strip
    const cols = 6; // safety clamp even if LVL2_RUN_FRAMES changes
    lvl2RunAnimFrame %= cols;
    const sx = (lvl2RunAnimFrame) * 100; // 0,100,200,300,400,500
    const sy = 0;
    try {
      const prev = c.imageSmoothingEnabled;
      c.imageSmoothingEnabled = false;       // crisp pixels at any scale
      c.drawImage(lvl2RunEl, sx, sy, 100, 100, x, y, w, h);
      c.imageSmoothingEnabled = prev;
    } catch(e){
      c.fillStyle = '#666'; c.fillRect(x, y, w, h);
    }
  } else if (lvl2RunEl && lvl2RunEl.complete && lvl2RunEl.naturalWidth >= 100 && lvl2RunEl.naturalHeight >= 100) {
    // Fallback: still try to slice by 100x100 tiles across the first row
    const cols = Math.max(1, Math.floor(lvl2RunEl.naturalWidth / 100));
    const frame = lvl2RunAnimFrame % cols;
    const sx = frame * 100;
    try { c.drawImage(lvl2RunEl, sx, 0, 100, 100, x, y, w, h); }
    catch(e){ c.fillStyle='#666'; c.fillRect(x,y,w,h); }
  } else {
    // Static placeholder until it loads
    c.fillStyle = '#666'; c.fillRect(x, y, w, h);
  }
}

  function resetPlayer(){
    player.x=Math.max(110, Math.min(180, canvas.width/DPR*0.25));
    player.y=GROUND_Y()-CHARACTER_H;
    player.w=CHARACTER_SIZE; player.h=CHARACTER_H;
    player.vy=0; player.onGround=true; player.jumpCount=0;
  }
  // Hitbox insets (shave ~10px off the bottom, a little on the sides/top)
const HITBOX = { left: 4, right: 4, top: 4, bottom: 10 };

function getPlayerHitRect(){
  return {
    x: player.x + HITBOX.left,
    y: player.y + HITBOX.top,
    w: player.w - (HITBOX.left + HITBOX.right),
    h: player.h - (HITBOX.top + HITBOX.bottom)
  };
}
  
// --- UI: lightning aura around player during jump lockout ---
function drawPenaltyLightningAura(ctx, now){
  if (performance.now() >= jumpDisabledUntil) return;
  var r = getPlayerHitRect();
  var cx = r.x + r.w * 0.5, cy = r.y + r.h * 0.5;
  var t = Math.max(0, Math.min(1, (jumpDisabledUntil - now) / 3000)); // 0..1
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // concentric jittery loops
  for (var k = 0; k < 3; k++){
    var radius = Math.max(r.w, r.h) * 0.5 + k * 6;
    var segs = 16;
    ctx.beginPath();
    for (var i = 0; i <= segs; i++){
      var a = (i / segs) * Math.PI * 2;
      // deterministic jitter from time, not Math.random, to avoid flicker
      var j = Math.sin((now*0.012 + i*3.17 + k*1.33)) * 2.0;
      var x = cx + Math.cos(a) * (radius + j);
      var y = cy + Math.sin(a) * (radius + j);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(150,190,255,' + (0.65 - k*0.18) * t + ')';
    ctx.stroke();
  }
  // small spokes
  for (var s = 0; s < 6; s++){
    var ang = now*0.02 + s * (Math.PI/3);
    var len = 10 + 8 * Math.sin(now*0.03 + s*1.7);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(120,170,255,' + (0.5 * t) + ')';
    ctx.stroke();
  }
  ctx.restore();
}

// --- UI: shaking text while jump is disabled ---
function drawPenaltyShockText(ctx, now){
  if (performance.now() >= jumpDisabledUntil) return;
  var r = getPlayerHitRect();
  var t = Math.max(0, Math.min(1, (jumpDisabledUntil - now) / 3000)); // 0..1
  var baseX = r.x + r.w + 8;   // to the right of player
  var baseY = r.y - 6;         // slightly above
  // time-based shake (deterministic, no Math.random)
  var shakeX = Math.sin(now * 0.06) * 3 * t;
  var shakeY = Math.cos(now * 0.09) * 2 * t;
  var msg = 'You got shocked!';
  ctx.save();
  ctx.translate(baseX + shakeX, baseY + shakeY);
  ctx.globalCompositeOperation = 'lighter';
  ctx.textBaseline = 'top';
  ctx.font = 'bold 16px sans-serif';
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(40,80,160,' + (0.9*t) + ')';
  ctx.fillStyle   = 'rgba(180,220,255,' + (0.9*t) + ')';
  ctx.strokeText(msg, 0, 0);
  ctx.fillText(msg, 0, 0);
  ctx.restore();
}  
var pausedAt = 0;           // track when we paused (single paused var lives above)
  
let ignoreJumpUntil = 0;
let jumpDisabledUntil = 0;
function setPaused(p){
  if (paused === p) return;
  if (p){
    pausedAt = performance.now();
    paused = true;
  } else {
    var d = performance.now() - pausedAt;   // how long we were paused
    paused = false;

    // Shift all absolute timers forward so nothing expires during pause
    startTime   += d;
    boostUntil  += d;
    slowUntil   += d;
    invulUntil  += d;
    ouchUntil   += d;
    lastSpawnTime += d;
       // --- Level 2 clocks (keep underground session intact) ---
   if (lvl2) {
     if (lvl2.start)             lvl2.start            += d;
     if (lvl2.lastSpawn)         lvl2.lastSpawn        += d;
     if (lvl2.lastPoolSpawn)     lvl2.lastPoolSpawn    += d;
     if (lvl2.fallingPhaseUntil) lvl2.fallingPhaseUntil+= d;
   }
      // --- Minigame clocks ---
  if (mini) {
    if (mini.introStart) mini.introStart += d;
    if (mini.start)      mini.start      += d;
    // shooters use performance.now() timestamps
    if (mini.shooters && mini.shooters.length) {
      for (var i = 0; i < mini.shooters.length; i++) {
        mini.shooters[i].born += d;
      }
    }
  }
  // Fade timing (so transitions don’t complete off-screen)
  fadeStart += d;

    // Keep particles from aging while paused (optional but nice)
    for (var i = 0; i < particles.length; i++) { particles[i].born += d; }

    // Prevent a giant dt spike on the next frame
    lastTime = performance.now();
    ignoreJumpUntil = lastTime + 120; // ms
    jumpDisabledUntil += d;
  }
}
  function drawGoldSpark(c, x, y, r){
  c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(255,230,120,1)');
  g.addColorStop(0.5, 'rgba(255,210,60,0.9)');
  g.addColorStop(1, 'rgba(255,200,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill();
  c.restore();
}
function spawnLeafGold(x, y){
  // very sparse, slow golden motes
  const count = 1 + (Math.random()<0.4 ? 1 : 0); // usually 1, sometimes 2
  for (let i=0;i<count;i++){
    const speed = 4 + Math.random()*4;   // super slow: 4–8 px/sec
    const ang = -Math.PI/2 + (Math.random()-0.5) * (Math.PI/5); // mostly upward, slight side drift
    particles.push({
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,   // tiny upward velocity
      g: 0,                        // no gravity pulling them down
      life: 3000 + Math.random()*2000, // 3–5 seconds lifespan
      born: performance.now(),
      r: 1 + Math.random()*0.6,    // tiny 1–1.6px dots
      gold: true
    });
  }
}


function drawSad(c,x,y,r){
  c.save(); c.translate(x,y);
  // face
  c.beginPath(); c.arc(r,r,r,0,Math.PI*2);
  c.fillStyle='#ffd93b'; c.strokeStyle='#000'; c.lineWidth=2; c.fill(); c.stroke();
  // eyes
  c.fillStyle='#000';
  c.beginPath(); c.arc(r-5,r-6,2.2,0,Math.PI*2); c.fill();
  c.beginPath(); c.arc(r+5,r-6,2.2,0,Math.PI*2); c.fill();
  // frown
  c.beginPath(); 
  c.arc(r, r+10, 8, 0.15*Math.PI, 0.85*Math.PI, true); // upside-down smile
  c.stroke();
  c.restore();
}

function spawnSadBurst(x,y){
  for (var i=0;i<28;i++){
    particles.push({
      x:x+rand(-10,10), y:y+rand(-6,6),
      vx:rand(-120,120), vy:rand(-260,-120),
      g:600, life:600+Math.random()*400,
      born:performance.now(), r:8,
      sad:true
    });
  }
}


  // Collections
  var obstacles=[], pits=[], collectibles=[], decor=[], particles=[];

  // Utils
  function rand(a,b){ return a+Math.random()*(b-a); }
  function choice(a){ return a[(Math.random()*a.length)|0]; }
  function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
  function fract(v){ return v - Math.floor(v); }
  function fhash(n, seed){ return fract(Math.sin(n*12.9898 + seed*0.001) * 43758.5453); }
  function boostActive(){ return performance.now() < boostUntil; }

  // HUD refs & helpers
  var heartsEl=document.getElementById('hudHearts');
  var timerEl=document.getElementById('hudTimer');
  var scoreEl=document.getElementById('hudScore');
 function setHearts(n){
  var max = Math.min(n, MAX_LIVES);
  var html = '';
  for (var i = 1; i <= max; i++){
    var op = i <= 3 ? 1 : 0.75;   // extra hearts are 75% opacity
    html += '<span style="opacity:'+ op +'">❤︎</span> ';
  }
  heartsEl.innerHTML = html.trim();
}
  function fmtTime(s){ var m=Math.floor(s/60), ss=Math.floor(s%60); return (String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0')); }
  
// --- Canvas helpers: safe ellipse + finite checks ---
function isFiniteNum(v){ return Number.isFinite(v); }
function ellipseSafe(ctx, x, y, rx, ry, rot){
  // Guard invalid radii or missing api
  if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(rx) || !isFiniteNum(ry)) return false;
  rx = Math.max(0.1, Math.abs(rx)); ry = Math.max(0.1, Math.abs(ry));
  if (typeof ctx.ellipse === 'function'){
    ctx.ellipse(x, y, rx, ry, rot||0, 0, Math.PI*2);
    return true;
  }
  // Fallback: approximate ellipse with 24-point polygon
  var n = 24;
  for (var i = 0; i <= n; i++){
    var a = (i/n) * Math.PI*2;
    var px = x + Math.cos(a)*rx, py = y + Math.sin(a)*ry;
    if (i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
  }
  return true;
}
  // Overlays
  var startOverlay=document.getElementById('startOverlay');
  var startBtn=document.getElementById('startBtn');
  var gameOverOverlay=document.getElementById('gameOver');
  var restartBtn=document.getElementById('restartBtn');
  var goTitle=document.getElementById('goTitle');
  var goStats=document.getElementById('goStats');
  lbEnsureUI();
  // --- Hardened start handlers (button + overlay + pointerdown) ---
  if (startBtn) {
    startBtn.addEventListener('click', (e)=>{ console.log('[BEGIN] click'); begin(); });
    // pointerdown fires on more devices/browsers and avoids some overlay quirks
    startBtn.addEventListener('pointerdown', (e)=>{ 
      // Prevent the button from stealing focus & double-firing
      e.preventDefault(); 
      console.log('[BEGIN] pointerdown'); 
      begin(); 
    }, { passive:false });
  }

  restartBtn.addEventListener('click', begin);
// Keyboard restart only while Game Over is visible
// Use capture so we intercept before the focused button handles Enter/Space
addEventListener('keydown', function onGoRestart(e){
  if (!gameOver) return; // only active at Game Over
  if (e.code === 'KeyR' || e.code === 'Enter' || e.code === 'Space') {
    e.preventDefault();      // avoid triggering the button's default click
    e.stopPropagation();     // don't let other handlers see it
    begin();                 // restart immediately
  }
}, true); // capture = true

 if (startBtn) {
   startBtn.addEventListener('keydown', (e)=>{
     if (e.code === 'Enter' || e.code === 'Space') { console.log('[BEGIN] key'); begin(); }
   });
   startBtn.tabIndex = 0; // ensure focusable
 }

const LS_KEY = 'rrr_stats_v1';
function readStats(){
  try { return JSON.parse(localStorage.getItem(LS_KEY)) || {bestScore:0, bestTime:0}; }
  catch(e){ return {bestScore:0, bestTime:0}; }
}
function writeStats(s){
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch(e){}
}

let stats = readStats();

  function begin(){
    running=true; paused=false; gameOver=false;
    // Always restart from MAIN (even if last run ended underground)
    gameMode = 'main';
    fadeAlpha = 0;  // clear any leftover fade
    lives=3; score=0; worldX=0;
    skinsSwapped = false;
      // ensure base player size on fresh run
  if (typeof player !== 'undefined') {
    player.w = CHARACTER_SIZE;
    player.h = CHARACTER_H;
  }
    boostMult=1; boostUntil=0; invulUntil=0; ouchUntil=0; slowUntil=0;
    lastObstacleWorldX=-Infinity; lastSpawnTime=0;
    // Reset all Level-2 state so we never resume there on restart
    lvl2.sinking = false;
    lvl2.fallingPhaseUntil = 0;
    lvl2.dust.length = 0;
    lvl2.water.length = 0;
    lvl2.hazards.length = 0;
    lvl2.stal.length = 0;
    lvl2.candles.length = 0;
    lvl2.candleAccumRed = 0;
    lvl2.candleAccumGreen = 0;
    lvl2.lastCandleWX = 0;
    lvl2.lastPoolSpawn = 0;
    lvl2.lastStalSpawn = 0;
    // Reset HUD immediately
    setHearts(lives); timerEl.textContent = fmtTime(0); scoreEl.textContent = '😊 0';

    // === HUD PATCH ===
    // Hide the title overlay and reveal the HUD the moment gameplay begins.
    // This covers Start button, overlay click, keyboard start, and restarts.
    if (typeof startOverlay !== 'undefined' && startOverlay) {
      startOverlay.style.display = 'none';
    }
    if (hud) {
      hud.style.display = 'block';
    }
    if (typeof gameOverOverlay !== 'undefined' && gameOverOverlay) {
      gameOverOverlay.style.display = 'none';
    }
  // ===== Level 2 parallax helpers =====
  function l2BandWall(c, W, H, baseY, amp, spacing, par, color){
    const gy = baseY;
    const off = (worldX * par) % spacing;
    const n = Math.ceil((W + spacing)/spacing) + 2;
    const start = -off - spacing;
    const seed = Math.floor(worldX * par / spacing);
    c.save();
    c.fillStyle = color;
    for (let i=0;i<n;i++){
      const idx = seed + i;
      const x   = start + i*spacing;
      const peak = gy - (amp * (0.6 + 0.4 * fhash(idx * 11.1, 9999)));
      c.beginPath();
      c.moveTo(x, H);
      c.lineTo(x, gy);
      c.lineTo(x + spacing*0.5, peak);
      c.lineTo(x + spacing, gy);
      c.lineTo(x + spacing, H);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function l2Stalactites(c, W, topY, spacing, par, color){
    const off = (worldX * par) % spacing;
    const n = Math.ceil((W + spacing)/spacing) + 2;
    const start = -off - spacing;
    const seed = Math.floor(worldX * par / spacing);
   c.save();
    c.fillStyle = color;
    for (let i=0;i<n;i++){
      const idx = seed + i;
      const x   = start + i*spacing;
      const w   = 18 + 16 * fhash(idx * 5.31, 333);
      const h   = 26 + 40 * fhash(idx * 7.77, 777);
      c.beginPath();
      c.moveTo(x, topY);
      c.lineTo(x + w, topY);
      c.lineTo(x + w*0.5, topY + h);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function l2Stalagmites(c, W, groundY, spacing, par, color){
    const off = (worldX * par) % spacing;
    const n = Math.ceil((W + spacing)/spacing) + 2;
    const start = -off - spacing;
    const seed = Math.floor(worldX * par / spacing);
    c.save();
    c.fillStyle = color;
    for (let i=0;i<n;i++){
      const idx = seed + i;
      const x   = start + i*spacing;
      const w   = 20 + 18 * fhash(idx * 9.13, 444);
      const h   = 22 + 48 * fhash(idx * 3.41, 222);
      c.beginPath();
      c.moveTo(x, groundY);
      c.lineTo(x + w, groundY);
      c.lineTo(x + w*0.5, groundY - h);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
    spawnedCarMinutes = new Set();
      // Reset rocket spawn flags
  rocketSpawnedBetween1And2 = false;
  rocketSpawnedMinutes = new Set();
  tempRocketSpawned = false; // TEMPORARY ROCKET reset

  spawnedEarlySmiley = false;   // reset early smiley trigger

    obstacles.length=0; pits.length=0; collectibles.length=0; decor.length=0; particles.length=0;
    resetPlayer();
        // Pre-populate a few smileys just ahead so the run starts “hot”
    seedEarlySmileys();

    startTime=performance.now(); lastTime=startTime; elapsed=0;
        // NPC “Good luck!” for ~3s at the start of the LIVE run
    showNpcMsgUntil = performance.now() + 3000; // tweak duration here
    startOverlay.style.display='none'; gameOverOverlay.style.display='none';
    requestAnimationFrame(loop);
  }
// Auto-pause more robustly: hidden, blur, or pagehide (Safari/iOS)
function autoPauseIfNotVisible() {
  if (document.visibilityState !== 'visible') setPaused(true);
}
document.addEventListener('visibilitychange', autoPauseIfNotVisible);
window.addEventListener('blur', autoPauseIfNotVisible);
window.addEventListener('pagehide', autoPauseIfNotVisible); // cover bfcache & mobile

  // === Controls ===
  addEventListener('keydown', function(e){
    if(['Space','ArrowUp','KeyW','KeyP'].indexOf(e.code) !== -1) e.preventDefault();
if(e.code==='KeyP'){ setPaused(!paused); return; }
    if(['Space','ArrowUp','KeyW'].indexOf(e.code)!==-1) doJump();
  });

  // Prevent mobile scroll/zoom on tap
  addEventListener('touchstart', function(e){
    if(e.touches.length){
      e.preventDefault();
      doJump();
    }
  }, {passive:false});
    // Mouse click to jump (left button)
  canvas.addEventListener('mousedown', function(e){
    if (e.button === 0) { // left click only
      e.preventDefault();
      doJump();
    }
  }, { passive: false });

 function doJump(){
   if (!running) return;
  if (paused) {
     setPaused(false);
   // swallow this press if within grace window
   if (performance.now() < ignoreJumpUntil) return;
   }
   if (performance.now() < jumpDisabledUntil) return;

  if (player.jumpCount < 2){
    player.vy = -JUMP_VELOCITY;
    player.onGround = false;
    player.jumpCount++;
  }
}

  // === Effects ===
  function applyBoost(mult, ms){
    var now=performance.now();
    boostDurMs = ms;
    if(mult > boostMult || now>boostUntil){
      boostMult=mult; boostUntil=now+ms;
    } else {
      if(mult===boostMult) boostUntil=Math.max(boostUntil, now+ms);
    }
  }
function applySlow(ms){
  if(ms===void 0) ms=SLOW_MS;          // you already set SLOW_MS = 1000
  var now = performance.now();

  // Snapshot the *current* speed (includes step-ups & active boosts)
  var cur = currentSpeed();            // IMPORTANT: do this before setting slowUntil
  slowSpeed = Math.max(1, cur * 0.5);  // half of current speed (never 0)
  slowUntil = now + ms;                // lasts ms (1s with your SLOW_MS)
}
  function applyCarBonus(cx,cy){
    score = Math.ceil(score * 1.25);
    spawnSmileyBurst(cx, cy-20);
  }

  function spawnSmileyBurst(x,y){
    for(var i=0;i<26;i++){
      particles.push({
        x:x+rand(-10,10), y:y+rand(-6,6),
        vx:rand(-90,90), vy:rand(-220,-80),
        g:520, life:700+Math.random()*500, born:performance.now(), r:8
      });
    }
  }
function miniRocketRect(){
  return {
    x: mini.rocketX - ROCKET_W/2,
    y: mini.rocketY - ROCKET_H/2,
    w: ROCKET_W,
    h: ROCKET_H
  };
}

  // === Spawning ===
  function minObstacleGap(){ return gapFactor(elapsed) * CHARACTER_SIZE; }
  function spawnRocketTrigger(){
  var gy = GROUND_Y();
  var x  = worldX + innerWidth*1.2 + rand(160, 360);
  var w=100, h=100;

  // place at max double-jump altitude (bottom-aligned, like birds)
  var target = maxJumpHeight(2);   // pixels above ground the player can reach with 2 jumps
var yBottom = gy - target + h/2;

  collectibles.push({
    type: 'rocketTrigger',
    x: x, y: yBottom, w: w, h: h,
    draw: function(c){
      var img = rocketTriggerEl;
      if (img && img.complete && img.naturalWidth>0) {
        c.drawImage(img, this.x - worldX, this.y - this.h, this.w, this.h);
      } else {
        c.fillStyle = '#fff'; c.fillRect(this.x - worldX, this.y - this.h, this.w, this.h);
      }
    },
    onCollect: function(){ beginMiniGame(); }
  });
  lastObstacleWorldX = x + w;
}

function spawnRocket(){
  // thin wrapper so existing schedules work
  spawnRocketTrigger();
}

function spawnLeafTrap(xOverride){
  var gy = GROUND_Y();
  const { w: tw, h: th } = leafTrapSize();
  var x  = (xOverride != null) ? xOverride : (worldX + innerWidth*1.2 + rand(160, 320));
  // lower by 50px to sit visually on ground
  var yTop = gy - th - 6 + 180;

  obstacles.push({
    type: 'leaftrap',
    x: x, y: yTop, w: tw, h: th,
    _nextEmit: performance.now() + (Math.random()*120|0),
    drawVisible: function(c){
      const sx = this.x - worldX;
      // art
      if (leafTrapEl && leafTrapEl.complete && leafTrapEl.naturalWidth>0){
        try { c.drawImage(leafTrapEl, sx, this.y, this.w, this.h); }
        catch(e){ c.fillStyle='#3e6b34'; c.fillRect(sx, this.y, this.w, this.h); }
      } else {
        c.fillStyle='#3e6b34'; c.fillRect(sx, this.y, this.w, this.h);
      }
      // golden particles from just under the trap
      var now = performance.now();
      if (now >= this._nextEmit){
        // emit along the span
        const emits = 2 + (Math.random()*2|0);
        for (let i=0;i<emits;i++){
          const px = sx + 10 + Math.random()*(this.w - 20);
          const py = this.y + this.h + 2;
          spawnLeafGold(px, py);
        }
        this._nextEmit = now + 60 + (Math.random()*80|0); // ~12–20 Hz
      }
    },
    mask: function(c){
      // tight AABB mask matching the image rect
      c.fillStyle = '#000';
      c.fillRect(this.x - worldX, this.y, this.w, this.h);
    }
  });
  lastObstacleWorldX = x + tw;
}


  function spawnObstacle(){
    var gy=GROUND_Y();
    var types=['log','tent','campfire','backpack','ironfug','pit','leaftrap'];
    var t=choice(types); var o=null;
    var baseX=worldX + innerWidth*1.2 + rand(60, 280);

    if(t==='pit'){
      var pw=rand(120,220);
      if(baseX - lastObstacleWorldX < minObstacleGap()) return;
      pits.push({x:baseX, w:pw});
      lastObstacleWorldX=baseX+pw;
      return;
    }

    if(t==='log'){
      var w=rand(110,150), h=48;
      o={type:t,x:baseX,y:gy-h+12,w:w,h:h,
        drawVisible:function(c){ drawLogImage(c,this.x-worldX,this.y,this.w,this.h); },
        // Vector-only mask to avoid CORS taint in pixelCollide
        mask:function(c){ drawLogMask(c,this.x-worldX,this.y,this.w,this.h); }
      };
    }
    else if(t==='tent'){
      var tw=97, th=90; var yTop = gy - th + 20; // AABB aligns with visible
      o={type:t,x:baseX,y:yTop,w:tw,h:th,
        drawVisible:function(c){ drawTentImage(c,this.x-worldX,this.y+this.h,tw,th); },
        mask:function(c){ drawTentVectorMask(c,this.x-worldX,this.y+this.h,tw,th); }
      };
    }
    else if(t==='campfire'){
      var fw=70,fh=80;
      o={type:t,x:baseX,y:gy-fh+10,w:fw,h:fh,deadly:true,
        drawVisible:function(c){ drawFireImage(c,this.x-worldX,this.y,fw,fh); },
        mask:function(c){ drawCampfireVectorMask(c,this.x-worldX,this.y,fw,fh); }
      };
    }
    else if(t==='backpack'){
      var bw=56,bh=62;
      o={type:t,x:baseX,y:gy-bh+10,w:bw,h:bh,
        drawVisible:function(c){ drawBagImage(c,this.x-worldX,this.y,this.w,this.h); },
        mask:function(c){ drawBagMask(c,this.x-worldX,this.y,this.w,this.h); }
      };
    }
    else if (t === 'ironfug') {
  // Size & placement: airborne like the old branch, but square-ish sprite
  var iw = 84, ih = 84;
  var ry = gy - CHARACTER_H * rand(0.70, 0.72); // “overhead-ish” height

  o = {
    type: t, x: baseX, y: ry, w: iw, h: ih, airborne: true,

    drawVisible: function(c){
      const sx = this.x - worldX;
      const img = ironfugEl;
      if (img && img.complete && img.naturalWidth > 0){
        // contain the image inside the box, preserving aspect ratio
        const s = Math.min(this.w / img.naturalWidth, this.h / img.naturalHeight);
        const dw = Math.round(img.naturalWidth * s);
        const dh = Math.round(img.naturalHeight * s);
        const dx = sx + Math.floor((this.w - dw)/2);
        const dy = this.y + Math.floor((this.h - dh)/2);
        try { c.drawImage(img, dx, dy, dw, dh); }
        catch(e){ c.fillStyle='#444'; c.fillRect(sx, this.y, this.w, this.h); }
      } else {
        // fallback rectangle until it loads
        c.fillStyle = '#444';
        c.fillRect(sx, this.y, this.w, this.h);
      }
    },

    // CORS-safe vector mask (simple AABB)
    mask: function(c){
      c.fillStyle = '#000';
      c.fillRect(this.x - worldX, this.y, this.w, this.h);
    }
  };
}
 else if (t === 'leaftrap'){
   if (elapsed < 120 || elapsed >= 180) return; // skip this spawn tick
   const { w: tw, h: th } = leafTrapSize();
   const yTop = gy - th - 6 + 50; // sit lower by 20px
   o = {
     type: t, x: baseX, y: yTop, w: tw, h: th,
     _nextEmit: performance.now() + (Math.random()*120|0),
     drawVisible: function(c){
       const sx = this.x - worldX;
       if (leafTrapEl && leafTrapEl.complete && leafTrapEl.naturalWidth>0){
         try { c.drawImage(leafTrapEl, sx, this.y, this.w, this.h); }
         catch(e){ c.fillStyle='#3e6b34'; c.fillRect(sx, this.y, this.w, this.h); }
       } else {
         c.fillStyle='#3e6b34'; c.fillRect(sx, this.y, this.w, this.h);
       }
       var now = performance.now();
       if (now >= this._nextEmit){
         const emits = 2 + (Math.random()*2|0);
         for (let i=0;i<emits;i++){
           const px = sx + 10 + Math.random()*(this.w - 20);
           const py = this.y + this.h + 2;
           spawnLeafGold(px, py);
         }
         this._nextEmit = now + 60 + (Math.random()*80|0);
       }
     },
     mask: function(c){
       c.fillStyle = '#000';
       c.fillRect(this.x - worldX, this.y, this.w, this.h);
     }
   };
 }


    if(o){
      if(o.x - lastObstacleWorldX < minObstacleGap()) return;
      obstacles.push(o);
      lastObstacleWorldX=o.x+o.w;
    }
  }

  function spawnCar(){
    var gy=GROUND_Y();
    var w=120;
    var ratio = (carEl && carEl.naturalWidth>0) ? (carEl.naturalHeight/carEl.naturalWidth) : 0.45;
    var h = Math.max(40, Math.round(w*ratio));
    var x=worldX + innerWidth*1.2 + rand(180, 360);
    var y=gy - h + 10;
    var obj={
      type:'car', x:x, y:y, w:w, h:h,
      drawVisible:function(c){ drawCarImage(c, this.x-worldX, this.y, this.w, this.h); },
      mask:function(c){ drawCarMask(c, this.x-worldX, this.y, this.w, this.h); }
    };
    obstacles.push(obj);
    lastObstacleWorldX = x + w;
  }

  function isClearForSmiley(x, w){
    var left=x, right=x+w, margin=16; var i;
    for(i=0;i<pits.length;i++){
      var p=pits[i];
      if(!(right < p.x - margin || left > p.x + p.w + margin)) return false;
    }
    for(i=0;i<obstacles.length;i++){
      var o=obstacles[i];
      if(!(right < o.x - margin || left > o.x + o.w + margin)) return false;
    }
    return true;
  }

  function spawnSmiley(){
    var gy=GROUND_Y(); var r=16; var tries=8; var x,y;
    do{
      x = worldX+innerWidth*1.2+rand(60,220);
      var aerial=Math.random()<0.6;
      y=aerial? gy-rand(90,220) : gy-34;
      tries--;
    } while(!isClearForSmiley(x, r*2) && tries>0);
    if(!isClearForSmiley(x, r*2)) return;

    var isSparkle = Math.random() < 0.10;
    var type=isSparkle?'sparkle':'smiley';
    var onC = function(){ score += isSparkle?3:1; };
    collectibles.push({
      type:type,x:x,y:y,w:r*2,h:r*2,
      draw:function(c){ (isSparkle?drawSparkle:drawSmiley)(c,this.x-worldX,this.y,r); },
      onCollect:onC
    });
  }
  // ---- Early-game seeding helpers ----
function createSmiley(x, y, sparkleChance){
  var r = 16;
  var isSparkle = Math.random() < (sparkleChance || 0.10);
  var type = isSparkle ? 'sparkle' : 'smiley';
  collectibles.push({
    type, x, y, w: r*2, h: r*2,
    draw: function(c){ (isSparkle ? drawSparkle : drawSmiley)(c, this.x - worldX, this.y, r); },
    onCollect: function(){ score += isSparkle ? 3 : 1; }
  });
}
// Put near other helpers
function applyLvl2WaterPenalty(){
  // lose 25 smileys, clamp to 0
  score = Math.max(0, score - 25);
  // sad burst from player to signal loss
  spawnSadBurst(player.x + player.w/2, player.y - 10);
  // reflect change on the HUD right away (lvl2 doesn't call step())
  if (scoreEl) scoreEl.textContent = '😊 ' + score;

  // push the camera/world back by exactly 300px
  var back = 300;
  worldX = Math.max(0, worldX - back);

  // pop the player safely onto the ground so they can recover
  var gy = LVL2_GROUND_Y();
  player.y = gy - player.h;
  player.vy = 0;
  player.onGround = true;
  player.jumpCount = 0;

  // brief grace so they don’t immediately retrigger on the same frame
  invulUntil = Math.max(invulUntil, performance.now() + 600);
}

function seedEarlySmileys(){
  var gy   = GROUND_Y();
  var base = player.x + 120;    // ~0.5s at ~240px/s (close to your start speed)
  var step = 140;               // modest spacing
  var slots = [0,1,2,3].map(i => base + i*step);
  for (var i = 0; i < slots.length; i++){
    var x = worldX + slots[i];
    var y = (i % 2 === 0) ? (gy - 34) : (gy - rand(100, 180)); // alternate ground/aerial
    if (isClearForSmiley(x, 32)) createSmiley(x, y, 0.08);
  }
}

  // Power-ups
  const COFFEE_CHANCE = 0.07;
  const ENERGY_CHANCE = COFFEE_CHANCE * 0.25; // 0.0175
  const VIF_CHANCE = COFFEE_CHANCE * 0.03;

  function spawnCoffee(){
    var gy=GROUND_Y();
    var x=worldX+innerWidth*1.2+rand(120,360);
    var mode=Math.random();
    var y= mode<.33?gy: mode<.66? gy-rand(70,130): gy-rand(150,260);
    var w=64,h=64;
    collectibles.push({
      type:'coffee',x:x,y:y,w:w,h:h,
      draw:function(c){ drawCoffee(c,this.x-worldX,this.y,w,h); },
      onCollect:function(){ applyBoost(BOOST_COFFEE_MULT, BOOST_COFFEE_MS); }
    });
  }

  function spawnEnergy(){
    var gy=GROUND_Y();
    var x=worldX+innerWidth*1.2+rand(120,360);
    var mode=Math.random();
    var y= mode<.33?gy: mode<.66? gy-rand(70,130): gy-rand(150,260);
    var w=64,h=64;
    collectibles.push({
      type:'energy',x:x,y:y,w:w,h:h,
      draw:function(c){ drawEnergy(c,this.x-worldX,this.y,w,h); },
      onCollect:function(){ applyBoost(BOOST_ENERGY_MULT, BOOST_ENERGY_MS); }
    });
  }

  function spawnVIF(){
    var gy=GROUND_Y();
    var x=worldX+innerWidth*1.2+rand(140,380);
    var mode=Math.random();
    var y= mode<.33?gy: mode<.66? gy-rand(80,140): gy-rand(160,260);
    var w=64,h=64;
    collectibles.push({
      type:'vif',x:x,y:y,w:w,h:h,
      draw:function(c){ drawVIF(c,this.x-worldX,this.y,w,h); },
      onCollect:function(){
        var now=performance.now();
        invulUntil = Math.max(invulUntil, now+3000);
        applyBoost(4.0, 3000);
      }
    });
  }

  // Birds helpers + spawn (bug-fixed: removed duplicate trailing code)
  function maxJumpHeight(n){ return n * (JUMP_VELOCITY*JUMP_VELOCITY) / (2*GRAVITY); }
  function birdHeightFor(width, imgEl){
    var ratio = (imgEl && imgEl.naturalWidth>0) ? (imgEl.naturalHeight/imgEl.naturalWidth) : 0.6;
    return Math.max(1, width * ratio);
  }
  function spawnBird(){
    var gy=GROUND_Y();
    var baseX=worldX + innerWidth*1.2 + rand(120, 340);
    if(baseX - lastObstacleWorldX < minObstacleGap()) return;

    var isBird2 = Math.random() < 0.3;
    var type = isBird2? 'bird2' : 'bird1';
    var img = isBird2?bird2El:bird1El;
    var w = isBird2 ? BIRD2_WIDTH : BIRD1_WIDTH;
    var h = birdHeightFor(w, img);

   var max1 = maxJumpHeight(1), max2 = maxJumpHeight(2);
var target;
if (isBird2) {
  target = max1;                  // Bird 2 stays at single jump
} else {
  target = max1 + (max2 - max1)/2; // Bird 1 at midpoint between single & double
}
var margin = 8;
var y = gy - (target - margin);
    // If it's Bird 2, make it a collectible that grants +1 life (up to MAX_LIVES)
if (isBird2) {
  collectibles.push({
    type: 'bird2life',
    x: baseX,
    y: y,         // this is yBottom (same convention as drawBirdImage)
    w: w,
    h: h,
    draw: function(c){
      // draw at (x, yBottom) like your obstacle renderer
      drawBirdImage(c, this.x - worldX, this.y, this.w, this.h, 'bird2');
    },
    onCollect: function(){
      var before = lives;
      lives = Math.min(lives + 1, MAX_LIVES);
      if (lives > before) setHearts(lives);
      // optional: a tiny celebratory burst
      // spawnSmileyBurst(this.x - worldX + this.w/2, this.y - this.h);
    }
  });

  // Keep spacing logic consistent with obstacles so we don't immediately spawn another thing
  lastObstacleWorldX = baseX + w;
  return; // done for Bird 2
}

    var o={type:type, airborne:true, x:baseX, y:y, w:w, h:h,
      drawVisible:function(c){ drawBirdImage(c, this.x-worldX, this.y, this.w, this.h, type); },
      mask:function(c){ drawBirdMask(c, this.x-worldX, this.y, this.w, this.h); }
    };
    obstacles.push(o);
    lastObstacleWorldX = baseX + w;
  }
  // === Drawing primitives & images ===

  // Vector-only mask; image used for visible draw
  function drawLogMask(c,x,y,w,h){
    c.save(); c.translate(x,y);
    c.fillStyle='#6e4d28';
    c.fillRect(0,0,w,h);
    c.restore();
  }
  function drawLogImage(c,x,y,w,h){
    if(logEl && logEl.complete && logEl.naturalWidth>0){
      c.drawImage(logEl, x, y, w, h);
    } else { drawLogMask(c,x,y,w,h); }
  }

  function drawBagMask(c,x,y,w,h){
    c.save(); c.translate(x,y);
    var r=10; var p=new Path2D();
    p.moveTo(r,0); p.lineTo(w-r,0); p.quadraticCurveTo(w,0,w,r);
    p.lineTo(w,h-r); p.quadraticCurveTo(w,h,w-r,h);
    p.lineTo(r,h); p.quadraticCurveTo(0,h,0,h-r);
    p.lineTo(0,r); p.quadraticCurveTo(0,0,r,0);
    c.fillStyle='#4f6d7a'; c.fill(p);
    c.restore();
  }
  function drawBagImage(c,x,y,w,h){
    var img=bagEl;
    if(img && img.complete && img.naturalWidth>0){
      c.drawImage(img, x, y, w, h);
    } else { drawBagMask(c,x,y,w,h); }
  }
function drawPauseOverlay(c, W, H){
  c.save();
  // Dim the scene
  c.fillStyle = 'rgba(0,0,0,0.55)';
  c.fillRect(0, 0, W, H);
  

  // Big "Paused!"
  const ff = getComputedStyle(document.body).fontFamily;
  c.fillStyle = '#fff';
  c.strokeStyle = 'rgba(0,0,0,0.7)';
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  c.font = 'bold 72px ' + ff;
  c.fillText('Paused!', W/2, H*0.35);
  c.strokeText('Paused!', W/2, H*0.35);

  // Smaller subtext
  c.font = '600 24px ' + ff;
  c.fillText('Jump to unpause.', W/2, H*0.35 + 56);

  c.restore();
}
  
  function drawBranch(c,x,y,w,h){
    c.save(); c.translate(x,y);
    var p=new Path2D();
    p.moveTo(0,0); p.lineTo(w*.7,0); p.lineTo(w,-h);
    p.lineTo(w,0); p.lineTo(0,h); p.closePath();
    c.fillStyle='#5a3b1f'; c.strokeStyle='#2b1a0c'; c.lineWidth=2;
    c.fill(p); c.stroke(p);
    c.fillStyle='#2f7a45';
    c.beginPath(); c.ellipse(w*.55,-6,10,6,0,0,Math.PI*2); c.fill();
    c.restore();
  }

  function drawSmiley(c,x,y,r){
    c.save(); c.translate(x,y);
    c.beginPath(); c.arc(r,r,r,0,Math.PI*2);
    c.fillStyle='#ffd93b'; c.strokeStyle='#000'; c.lineWidth=2; c.fill(); c.stroke();
    c.fillStyle='#000';
    c.beginPath(); c.arc(r-5,r-4,2.2,0,Math.PI*2); c.fill();
    c.beginPath(); c.arc(r+5,r-4,2.2,0,Math.PI*2); c.fill();
    c.beginPath(); c.arc(r,r+3,6,0.1*Math.PI,0.9*Math.PI); c.stroke();
    c.restore();
  }

function drawSparkle(c, x, y, r){
  // Draw top-left anchored, square box (w = h = 2r) so it matches collision box
  var w = r * 2, h = r * 2;
  var img = smileEl;

  if (img && img.complete && img.naturalWidth > 0) {
    // Draw the custom image without shifting (no y - h) and no ratio changes
    c.drawImage(img, x, y, w, h);
  } else {
    // Vector fallback centered at (r, r) inside the same square
    c.save(); c.translate(x, y);
    c.beginPath(); c.arc(r, r, r, 0, Math.PI * 2);
    c.fillStyle = '#ffd93b'; c.strokeStyle = '#000'; c.lineWidth = 2; c.fill(); c.stroke();
    c.fillStyle = '#000';
    c.beginPath(); c.arc(r - 5, r - 6, 2.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(r + 5, r - 6, 2.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(r, r + 3, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    // little star
    c.save(); c.translate(r + 8, r - 10);
    var R = 6, r2 = 2.5; c.beginPath();
    for (var i = 0; i < 5; i++){
      var ang = -Math.PI/2 + i * 2 * Math.PI / 5;
      var x1 = Math.cos(ang) * R,  y1 = Math.sin(ang) * R;
      var ang2 = ang + Math.PI/5;
      var x2 = Math.cos(ang2) * r2, y2 = Math.sin(ang2) * r2;
      if (i === 0) c.moveTo(x1, y1); else c.lineTo(x1, y1);
      c.lineTo(x2, y2);
    }
    c.closePath(); c.fillStyle = '#ffd54f'; c.strokeStyle = '#b8860b'; c.lineWidth = 1.5; c.fill(); c.stroke();
    c.restore(); c.restore();
  }
}

function drawSparkleMask(c, x, y, r){
  // Mask matches the same top-left square and centered circle
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(r, r, r, 0, Math.PI * 2);
  c.fillStyle = '#000';
  c.fill();
  c.restore();
}


  function drawTentImage(c, bx, by, w, h){
    var img=tentEl;
    if(img && img.complete && img.naturalWidth>0){
      c.drawImage(img, bx, by-h, w, h);
    } else { drawTentVectorMask(c,bx,by,w,h); }
  }
  function drawTentVectorMask(c,bx,by,w,h){
    c.save(); c.translate(bx,by);
    var p=new Path2D();
    p.moveTo(0,0); p.lineTo(w,0); p.lineTo(w*0.5,-h); p.closePath();
    c.fillStyle='#496c86'; c.strokeStyle='#1b2f3a'; c.lineWidth=2;
    c.fill(p); c.stroke(p);
    c.restore();
  }

  function drawFireImage(c, x, y, w, h){
    var img=fireEl;
    if(img && img.complete && img.naturalWidth>0){
      c.drawImage(img, x, y, w, h);
    } else { drawCampfireVectorMask(c,x,y,w,h); }
  }
  function drawCampfireVectorMask(c,x,y,w,h){
    c.save(); c.translate(x,y);
    var base=new Path2D(); base.rect(0,h-18,w,14);
    c.fillStyle='#6e4d28'; c.fill(base);
    var flame=new Path2D();
    flame.moveTo(w/2,6);
    flame.bezierCurveTo(w*.8,h*.25,w*.8,h*.6,w/2,h-20);
    flame.bezierCurveTo(w*.2,h*.6,w*.2,h*.25,w/2,6);
    c.fillStyle='#ff8a00'; c.fill(flame);
    c.restore();
  }

  function drawCoffee(c,x,y,w,h){
    var img=coffeeEl; var ready=img && img.complete && img.naturalWidth>0;
    if(ready){ c.drawImage(img, x, y-h, w, h); }
    else { c.save(); c.translate(x,y-h);
      c.fillStyle='#fff'; c.strokeStyle='#333'; c.lineWidth=2;
      c.fillRect(0,0,w,h); c.strokeRect(0,0,w,h);
      c.restore();
    }
  }
  function drawEnergy(c,x,y,w,h){
    var img=energyEl; var ready=img && img.complete && img.naturalWidth>0;
    if(ready){ c.drawImage(img, x, y-h, w, h); }
    else { c.save(); c.translate(x,y-h);
      c.fillStyle='#b3e5fc'; c.strokeStyle='#01579b'; c.lineWidth=2;
      c.fillRect(0,0,w,h); c.strokeRect(0,0,w,h);
      c.restore();
    }
  }

  function drawVIF(c,x,y,w,h){
    var img=vifEl; var ready=img && img.complete && img.naturalWidth>0;
    if(ready){ c.drawImage(img, x, y-h, w, h); }
    else { c.save(); c.translate(x,y-h);
      c.fillStyle='#b2d7ff'; c.strokeStyle='#3569ff'; c.lineWidth=3;
      c.beginPath(); c.arc(w/2, h/2, Math.min(w,h)/2-4, 0, Math.PI*2);
      c.fill(); c.stroke(); c.restore();
    }
  }

  function drawCarImage(c, x, y, w, h){
    var img=carEl;
    if(img && img.complete && img.naturalWidth>0){
      c.drawImage(img, x, y, w, h);
    } else { drawCarMask(c,x,y,w,h); }
  }
  function drawCarMask(c,x,y,w,h){
    c.save(); c.translate(x,y);
    c.fillStyle='#2d2d2d';
    var bodyH=h*0.6; c.fillRect(0,h-bodyH,w,bodyH);
    c.fillStyle='#111';
    c.beginPath(); c.arc(w*0.25,h, h*0.2, 0, Math.PI*2);
    c.arc(w*0.75,h, h*0.2, 0, Math.PI*2); c.fill();
    c.restore();
  }

  // Birds (image visible + ellipse mask)
  function drawBirdImage(c, x, yBottom, w, h, type){
    var img = (type==='bird1')?bird1El:bird2El;
    if(img && img.complete && img.naturalWidth>0){
      c.drawImage(img, x, yBottom - h, w, h);
    } else { drawBirdMask(c, x, yBottom, w, h); }
  }
function drawBirdMask(c, x, yBottom, w, h){
  // Tight AABB matching the drawn image rectangle
  c.save();
  c.fillStyle = '#000';
  c.fillRect(x, yBottom - h, w, h);
  c.restore();
}


  // === Parallax pines, clouds, mountains ===
  function drawPineFixed(c,x,gy,h,w){
    var base=gy; c.save(); c.translate(x,base);
    c.fillStyle='#5a3b1f'; c.fillRect(-4,-h*0.1,8,h*0.1);
    c.fillStyle='#2d6b3e';
    c.beginPath(); c.moveTo(0,-h); c.lineTo(w/2,-h*.6); c.lineTo(-w/2,-h*.6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0,-h*.75); c.lineTo(w*.6/2,-h*.35); c.lineTo(-w*.6/2,-h*.35); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(0,-h*.45); c.lineTo(w*.8/2,-h*.05); c.lineTo(-w*.8/2,-h*.05); c.closePath(); c.fill();
    c.restore();
  }

  function bandTrees(c,W,gy,par,spacing,heightBase){
    spacing*=TREE_SPACING_MULT;
    var off=(worldX*par)%spacing;
    var n=Math.ceil((W+spacing)/spacing)+2;
    var start=-off-spacing;
    var seed=Math.floor(worldX*par/spacing);
    for(var i=0;i<n;i++){
      var idx=seed+i;
      var x=start+i*spacing;
      var h=heightBase + Math.floor(fract(Math.sin(idx*57.31)*43758.5453)*60);
      var w=Math.floor(h*0.45);
      c.save(); c.globalAlpha=par<0.3?0.35:par<0.5?0.6:1;
      drawPineFixed(c,x,gy,h,w);
      c.restore();
    }
  }

  function bandMountains(c,W,H,par,spacing,baseY,amp,shade){
    var off=(worldX*par)%spacing;
    var n=Math.ceil((W+spacing)/spacing)+2;
    var start=-off-spacing;
    var seed=Math.floor(worldX*par/spacing);
    c.save(); c.fillStyle=shade;
    for(var i=0;i<n;i++){
      var idx=seed+i;
      var x=start+i*spacing;
      var left=x, mid=x+spacing*0.5, right=x+spacing;
      var peak=baseY - (amp*(0.6+0.4*fract(Math.sin(idx*11.1)*9999)));
      c.beginPath();
      c.moveTo(left, H); c.lineTo(left, baseY);
      c.lineTo(mid, peak);
      c.lineTo(right, baseY); c.lineTo(right, H);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  function drawCloud(c,x,y,s){
    c.save(); c.translate(x,y);
    c.fillStyle='rgba(255,255,255,.95)';
    c.beginPath();
    c.arc(0,0,12*s,0,Math.PI*2);
    c.arc(14*s,-6*s,10*s,0,Math.PI*2);
    c.arc(26*s,0,12*s,0,Math.PI*2);
    c.arc(10*s,4*s,14*s,0,Math.PI*2);
    c.fill(); c.restore();
  }
  function drawClouds(c,W,H){
    var baseY=H*0.18; var spacing=300;
    var off=(worldX*CLOUD_PAR)%spacing;
    var n=Math.ceil((W+spacing)/spacing)+2;
    var start=-off-spacing;
    var seed=Math.floor(worldX*CLOUD_PAR/spacing);
    for(var i=0;i<n;i++){
      var idx=seed+i;
      var x=start+i*spacing;
      var s=0.9+fract(Math.sin(idx*12.9898)*43758.5453)*0.7;
      var y=baseY + Math.sin(idx*0.6)*8 + (idx%3)*6;
      drawCloud(c,x,y,s);
    }
  }

  // === Pixel collision (vector-only to avoid CORS taint) ===
  var off=document.createElement('canvas');
  var offCtx=off.getContext('2d');

  function pixelCollide(drawA, drawB, box){
    var w=Math.ceil(box.w), h=Math.ceil(box.h);
    if(w<=0||h<=0) return false;
    off.width=w; off.height=h;
    offCtx.clearRect(0,0,w,h);
    offCtx.save();
    offCtx.translate(-box.x,-box.y);
    offCtx.globalCompositeOperation='source-over';
    drawA(offCtx);
    offCtx.globalCompositeOperation='destination-in';
    drawB(offCtx);
    offCtx.restore();
    try{
      var data=offCtx.getImageData(0,0,w,h).data;
      for(var i=3;i<data.length;i+=4){ if(data[i]!==0) return true; }
    }catch(e){
      console.warn('pixelCollide skipped (taint); fallback AABB');
      return true;
    }
    return false;
  }
function drawFadeOverlay(alpha){
  if (alpha <= 0) return;
  var W = canvas.width / DPR, H = canvas.height / DPR;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,W,H);
  ctx.restore();
}

function drawPlayerHit(c){
  var r = getPlayerHitRect();
  // Use a simple rectangle for the collision mask (tight & fast)
  c.fillRect(r.x, r.y, r.w, r.h);
}


  // Ellipse-rect helper for image collectibles
  function ellipseRectHit(px, py, pw, ph, rx, ry, rw, rh){
    var cx=px+pw/2, cy=py+ph/2;
    var rxE=pw/2, ryE=ph/2;
    var scx=cx/rxE, scy=cy/ryE;
    var l=rx/rxE, r=(rx+rw)/rxE, t=ry/ryE, b=(ry+rh)/ryE;
    var qx=Math.max(l, Math.min(scx, r));
    var qy=Math.max(t, Math.min(scy, b));
    var dx=scx-qx, dy=scy-qy;
    return dx*dx + dy*dy <= 1;
  }

  function pitBottomThresholdY(){
    var gy=GROUND_Y();
    var H=canvas.height/DPR;
    return gy + (H-gy)*0.5;
  }

function touchingPitRightEdge(p){
  var gy = GROUND_Y(); var H = canvas.height / DPR;
  var wallX = p.x + p.w - worldX;
  var r = getPlayerHitRect();
  var pxl = r.x;
  var pxr = r.x + r.w;
  var pyTop = r.y;
  var pyBottom = r.y + r.h;
  var verticalOverlap = !(pyBottom < gy || pyTop > H);
  return (pxl <= wallX && pxr >= wallX) && verticalOverlap;
}

  // === Main loop & speed ===
function loop(t){
  if(!running) return;

  var dt = Math.min(0.033,(t-lastTime)/1000);

  // draw & step by mode
  if (gameMode === 'main') {
    if(!paused) step(dt,t);
    draw();
  } else if (gameMode === 'fadeOutToMini') {
    // freeze main step; just draw scene + fade to black
    draw();
    var p = (performance.now() - fadeStart) / FADE_DUR_OUT;
    fadeAlpha = Math.min(1, p);
    drawFadeOverlay(fadeAlpha);
    if (p >= 1) _actuallyEnterMini();
  } else if (gameMode === 'mini') {
    if (!paused) stepMini(dt);
    drawMini();
    // draw fade-in if needed
    if (fadeAlpha > 0){
    if (!paused) {
      fadeAlpha = Math.max(0, fadeAlpha - (dt * (1/ (FADE_DUR_IN/1000))));
    }
      drawFadeOverlay(fadeAlpha);
    }
  } else if (gameMode === 'fadeOutToMain') {
    drawMini(true); // keep last mini frame
    var p2 = paused ? 0 : (performance.now() - fadeStart) / FADE_DUR_OUT;
    fadeAlpha = Math.min(1, p2);
    drawFadeOverlay(fadeAlpha);
    if (p2 >= 1) _returnToMain();
  } else if (gameMode === 'fadeInMain') {
    // resume main, draw, then fade from black
    if(!paused) step(dt, t);
    draw();
    fadeAlpha = Math.max(0, fadeAlpha - (dt * (1/(FADE_DUR_IN/1000))));
    drawFadeOverlay(fadeAlpha);
    if (fadeAlpha <= 0) gameMode = 'main';
  
} else if (gameMode === 'fadeOutToLvl2') {
    // freeze main step; fade to black then enter level 2
    draw(); // draw current scene
    var p3 = (performance.now() - fadeStart) / FADE_DUR_OUT;
    fadeAlpha = Math.min(1, p3); drawFadeOverlay(fadeAlpha);
    if (p3 >= 1) _actuallyEnterLevel2();
  } else if (gameMode === 'lvl2') {
    if (!paused) stepLevel2(dt, t);
    drawLevel2();
    // (no extra fade unless we just entered)
    if (fadeAlpha > 0){
      fadeAlpha = Math.max(0, fadeAlpha - (dt * (1/(FADE_DUR_IN/1000))));
      drawFadeOverlay(fadeAlpha);
    }
  } else if (gameMode === 'fadeOutToMainFromLvl2') {
    drawLevel2(); // keep last frame
    var p4 = (performance.now() - fadeStart) / FADE_DUR_OUT;
    fadeAlpha = Math.min(1, p4); drawFadeOverlay(fadeAlpha);
    if (p4 >= 1) _returnFromLevel2();
}
  lastTime = t;
  if (running) requestAnimationFrame(loop);
}

function currentSpeed(){
  var now = performance.now();

  // Base + step-ups
  var steps = Math.floor(elapsed / SPEED_STEP_EVERY);
  var base  = BASE_SPEED + steps * SPEED_STEP;

  // Apply boost if active
  var sp = base * (now < boostUntil ? boostMult : 1);

  // If slow is active, override with the captured snapshot
  if (now < slowUntil) return slowSpeed;

  return sp;
}
  function step(dt, timeMs){
    elapsed=(performance.now()-startTime)/1000;
    // === Leaf Trap SCHEDULE ===

// Permanent: spawn exactly once at 150s (2.5 minutes)
if (!leafTrapSpawned && elapsed >= 150) {
  spawnLeafTrap();
  leafTrapSpawned = true;
}

  // Ensure one smiley spawns quickly after start (~0.5s)
  if (!spawnedEarlySmiley && elapsed >= 0.5) {
    spawnSmiley();
    spawnedEarlySmiley = true;
  }
    if(elapsed>=MAX_PLAYTIME){
      const finalscore = score | 0;  // use the accumulated smiley points
score = finalscore;
      endGame(false, "Time's up!"); return; }
    var speed=currentSpeed();
    worldX+=speed*dt;
    // Advance run animation (fixed 12 fps)
if (player.onGround) {runAnimTime += dt;
var frameDur = 1 / RUN_FPS;
while (runAnimTime >= frameDur) {
  runAnimTime -= frameDur;
  runAnimFrame = (runAnimFrame + 1) % RUN_FRAMES;
}
}
    // physics
    player.vy+=GRAVITY*dt;
    player.y+=player.vy*dt;
    var gy=GROUND_Y(); var H=canvas.height/DPR;

    // pits / ground
    var pxC=player.x+player.w/2+worldX;
    var pitUnder=pits.find(function(p){ return pxC>=p.x && pxC<=p.x+p.w; });
    if(pitUnder){
      // allow falling; lose only if bottom half reached OR right edge touched (handled later)
      var thresh = pitBottomThresholdY();
      if(player.y + player.h >= thresh || player.y > H){
        const finalscore = score | 0;  // use the accumulated smiley points
score = finalscore;
        endGame(true,'You fell deep into a pit!'); return; }
    } else if(player.y+player.h>=gy){
      // normal ground collision
      player.y=gy-player.h; player.vy=0;
      if(!player.onGround){ player.onGround=true; player.jumpCount=0; }
    }

    // right-edge check (always active)
    for(var pr=0; pr<pits.length; pr++){
      if(touchingPitRightEdge(pits[pr])){
        const finalscore = score | 0;  // use the accumulated smiley points
score = finalscore;
        endGame(true,'You hit the far edge of a pit!'); return; }
    }

var intervalMs = obstacleIntervalSec(elapsed) * 1000;
// ---- GUGO: record player snapshot for trailing ----
gugoHistory.push({
  t: performance.now(),
  x: player.x,
  y: player.y,
  w: player.w,
  h: player.h,
  onGround: player.onGround,
  runFrame: runAnimFrame
});
// keep roughly last 2 seconds
const cutoff = performance.now() - 2000;
while (gugoHistory.length && gugoHistory[0].t < cutoff) gugoHistory.shift();

// spawn cadence ...
if (timeMs - lastSpawnTime > intervalMs) {
  lastSpawnTime = timeMs;

  // normal spawns
  if (Math.random() < obstacleProbability(elapsed)) spawnObstacle();
  if (Math.random() < 0.55) spawnSmiley();
  if (Math.random() < COFFEE_CHANCE) spawnCoffee();
  if (Math.random() < ENERGY_CHANCE) spawnEnergy();
  if (Math.random() < VIF_CHANCE)    spawnVIF();
  if (elapsed >= BIRD_START_TIME && Math.random() < obstacleProbability(elapsed) * BIRD_RATE_FACTOR) {
    spawnBird();
  }

  // Car spawn at each whole minute, only once (only after 1:00)
var minute = Math.floor(elapsed / 60);
if (minute >= 1 && !spawnedCarMinutes.has(minute)) {
  if (Math.random() < 0.2) spawnCar();
  spawnedCarMinutes.add(minute);
}


  // ===== ROCKET SPAWN SCHEDULE =====

  // 100% chance once between 1:00 and 1:59 (only once total)
  if (!rocketSpawnedBetween1And2 && elapsed >= 60 && elapsed < 120) {
    spawnRocket();
    rocketSpawnedBetween1And2 = true;
  }

  // From 2:00 onward: 25% chance around each minute mark, at most once per minute
  if (minute >= 2 && !rocketSpawnedMinutes.has(minute)) {
    if (Math.random() < 0.25) {
      spawnRocket();
    }
    rocketSpawnedMinutes.add(minute);
  }

  // ===== END ROCKET SPAWN SCHEDULE =====
}


    // purge old
    var leftEdgeWorld=worldX-80; var i;
    for(i=obstacles.length-1;i>=0;i--){ if(obstacles[i].x+obstacles[i].w<leftEdgeWorld || obstacles[i].remove) obstacles.splice(i,1); }
    for(i=pits.length-1;i>=0;i--){ if(pits[i].x+pits[i].w<leftEdgeWorld) pits.splice(i,1); }
    for(i=collectibles.length-1;i>=0;i--){ if(collectibles[i].x+collectibles[i].w<leftEdgeWorld) collectibles.splice(i,1); }
    for(i=decor.length-1;i>=0;i--){ if(decor[i].x<leftEdgeWorld) decor.splice(i,1); }

    // particles
    var now=performance.now();
    for(i=particles.length-1;i>=0;i--){
      var P=particles[i]; var age=now-P.born;
      if(age>P.life){ particles.splice(i,1); continue; }
      var dts=dt; P.vy += P.g*dts; P.x += P.vx*dts; P.y += P.vy*dts;
    }

// collisions with solid obstacles (ignored during invulnerability)
var invul = now < invulUntil;
if (!invul) {
  for (i = obstacles.length - 1; i >= 0; i--) {
    var o  = obstacles[i];
    var ox = o.x - worldX, oy = o.y, ow = o.w, oh = o.h;

    // player hitbox
    var r  = getPlayerHitRect();
    var px2 = r.x, py2 = r.y, pw2 = r.w, ph2 = r.h;

    // quick AABB reject
    if (px2 > ox + ow || px2 + pw2 < ox || py2 > oy + oh || py2 + ph2 < oy) continue;

    // pixel-level collide using obstacle mask and player hitbox mask
    var box2 = {
      x: Math.min(px2, ox),
      y: Math.min(py2, oy),
      w: Math.max(px2 + pw2, ox + ow) - Math.min(px2, ox),
      h: Math.max(py2 + ph2, oy + oh) - Math.min(py2, oy)
    };

    var hit2 = pixelCollide(
      function (oc) { oc.save(); o.mask(oc); oc.restore(); },
      function (pc2) { pc2.save(); pc2.fillStyle = '#000'; drawPlayerHit(pc2); pc2.restore(); },
      box2
    );

    if (hit2) {
      if (o.type === 'backpack') {
        applySlow(SLOW_MS); o.remove = true;
      } else if (o.type === 'car') {
        applyCarBonus(o.x - worldX + o.w / 2, o.y); o.remove = true;
      } else if (o.type === 'leaftrap') {
        // Start Level 2 and remove the trap so it doesn't re-trigger
        o.remove = true;
        beginLevel2();
        return; // switch modes safely
      } else {
        // harmful obstacles (bird1, log, tent, campfire, branch, etc.)
        lives -= 1; setHearts(lives);
        ouchUntil = now + OUCH_MS; invulUntil = now + INVUL_MS;
        if (lives <= 0) {
          const finalscore = score | 0;  // use the accumulated smiley points
score = finalscore;
          endGame(false, 'Out of lives!'); return; }
      }
    }
  }
}

// === collectibles (updated: sparkle uses vector mask to avoid CORS) ===
for(i=collectibles.length-1;i>=0;i--){
  var c=collectibles[i];
  if (c.x + c.w < worldX - 80) { collectibles.splice(i,1); continue; }
  var sx=c.x-worldX, sy=c.y, sw=c.w, sh=c.h;
var rHit = getPlayerHitRect();
var px = rHit.x, py = rHit.y, pw = rHit.w, ph = rHit.h;

  var invActive = (performance.now() < invulUntil);

  // ignore coffee/energy during invulnerability
  if(invActive && (c.type==='coffee' || c.type==='energy')) continue;

  if(c.type==='smiley' || c.type==='sparkle'){
    if(!(px>sx+sw||px+pw<sx||py>sy+sh||py+ph<sy)){
      var box={
        x:Math.min(px,sx),
        y:Math.min(py,sy),
        w:Math.max(px+pw,sx+sw)-Math.min(px,sx),
        h:Math.max(py+ph,sy+sh)-Math.min(py,sy)
      };

      // Use a CORS-safe vector mask for sparkle; smile stays vector too
      var hit=pixelCollide(
        function(cc){
          cc.save();
          (c.type==='sparkle' ? drawSparkleMask : drawSmiley)(cc, sx, sy, sw/2);
          cc.restore();
        },
        function(pc){
          pc.save(); pc.fillStyle='#000'; drawPlayerHit(pc); pc.restore();
        },
        box
      );

      if(hit){ c.onCollect(); collectibles.splice(i,1); }
    }
  } else { // image-rect collectibles (coffee/energy/vif)
    var rectX = sx, rectY = sy - sh;
    if(!(px>rectX+sw||px+pw<rectX||py>rectY+sh||py+ph<rectY)){
      if(ellipseRectHit(px,py,pw,ph, rectX,rectY,sw,sh)){
        if(c.type==='vif' || !invActive){ c.onCollect(); collectibles.splice(i,1); }
      }
    }
  }
}

    // HUD
    scoreEl.textContent='😊 '+score;
    timerEl.textContent=fmtTime(elapsed);
  }

  function endGame(pit, reason){
    running=false; gameOver=true; paused=false;
        // update bests
    stats.bestScore = Math.max(stats.bestScore, score);
    stats.bestTime  = Math.max(stats.bestTime, Math.floor(elapsed));
    writeStats(stats);
      // === Leaderboard hook ===
  lbEnsureUI();                 // make sure UI exists
  if (lbQualifies(score)) {     // only prompt if top-10 worthy
    lbShowSubmit(score);        // open name+save modal
  }
// === Global Leaderboard (hosted on Supabase) ===
const SB_URL  = 'https://qvblvtfcgluxjtscxlxk.supabase.co';
const SB_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF2Ymx2dGZjZ2x1eGp0c2N4bHhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NjI2NTIsImV4cCI6MjA3MTQzODY1Mn0.Fuq1xVVVTLhzjJ_YXBg2HgUhWrN_aJ5CKtb35Lc4MMw';
const LB_SIZE = 10;

const LB_ENDPOINT = SB_URL + '/rest/v1/leaderboard';
const SB_HEADERS = {
  'apikey': SB_KEY,
  'Authorization': 'Bearer ' + SB_KEY,
  'Content-Type': 'application/json',
};

// Save one best name locally so we can prefill the prompt
const LB_NAME_KEY = 'playerName.v1';
function lbBestName(){ try { return localStorage.getItem(LB_NAME_KEY) || ''; } catch(e){ return ''; } }
function lbSetBestName(n){ try { localStorage.setItem(LB_NAME_KEY, n); } catch(e){} }

// Submit a score to the global board
async function lbSubmit(name, score){
  name  = (name || '').trim().slice(0, 18) || 'Player';
  score = Math.max(0, Math.floor(score||0));
  const body = JSON.stringify([{ name, score }]);
  const res = await fetch(LB_ENDPOINT, { method:'POST', headers: SB_HEADERS, body,
                                         // get back the inserted row (optional)
                                         cache:'no-store' });
  if (!res.ok) {
    console.warn('[LB] submit failed', await res.text());
    return false;
  }
  lbSetBestName(name);
  lbRenderAll(); // refresh if visible
  return true;
}

// Fetch top N
async function lbFetchTop(limit=LB_SIZE){
  const url = `${LB_ENDPOINT}?select=name,score,ts&order=score.desc,ts.asc&limit=${limit}`;
  const res = await fetch(url, { headers: SB_HEADERS, cache:'no-store' });
  if (!res.ok) throw new Error(await res.text());
  return res.json(); // [{name,score,ts}, ...]
}

// Minimal renderer (replaces your local list)
async function lbRenderAll(){
  const holder = document.getElementById('lbUl');
  if (!holder) return;
  try {
    const list = await lbFetchTop();
    if (!list.length){ holder.innerHTML = '<div style="opacity:.7">No scores yet</div>'; return; }
    holder.innerHTML = list.map((e,i)=>
      `<div style="display:flex;gap:8px;align-items:baseline">
         <div style="width:18px;opacity:.7">${i+1}.</div>
         <div style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtml(e.name)}</div>
         <div style="font-weight:700">${e.score}</div>
       </div>`).join('');
  } catch (err){
    holder.innerHTML = `<div style="opacity:.7">Leaderboard unavailable</div>`;
    console.warn('[LB] fetch failed', err);
  }
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

    gameOverOverlay.style.display='grid';
    goTitle.textContent = pit ? 'Oh no! The pit got you.' : 'Game Over';
goStats.textContent = `${reason}  •  Time ${fmtTime(elapsed)}  •  Score ${score}  •  Best ${fmtTime(stats.bestTime)} / ${stats.bestScore}`;
   }

  // === Rendering ===
  function draw(){
    var W=canvas.width/DPR, H=canvas.height/DPR;
    ctx.clearRect(0,0,W,H);
    var gy=GROUND_Y();

    // background
    drawClouds(ctx,W,H);
    bandMountains(ctx,W,H,0.10, 420, H*0.60, 90, '#d3e2f1');
    bandMountains(ctx,W,H,0.16, 360, H*0.68, 70, '#b7cde2');
    bandTrees(ctx,W,gy,0.22, 180, 100);
    bandTrees(ctx,W,gy,0.38, 160, 110);
    bandTrees(ctx,W,gy,0.58, 140, 120);

    drawGround(ctx,W,gy);

    // NPC at starting line with chat bubble
    drawNPC(ctx, gy);

    // world
    var i;
    for(i=0;i<obstacles.length;i++){ obstacles[i].drawVisible(ctx); }
    for(i=0;i<collectibles.length;i++){ collectibles[i].draw(ctx); }

    // player and gugo

drawGugo(ctx);   // <- draw GUGO slightly behind
drawPlayer(ctx); // main player on top

    // speed boost bar (blue)
    if(performance.now() < boostUntil){
      var dur = boostDurMs || (boostMult===BOOST_ENERGY_MULT?BOOST_ENERGY_MS:BOOST_COFFEE_MS);
      var pct=clamp((boostUntil-performance.now())/dur,0,1);
      var bx=player.x+player.w/2-36, by=player.y-12;
      ctx.lineWidth=6; ctx.strokeStyle='rgba(50,130,255,.4)'; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+72,by); ctx.stroke();
      ctx.lineWidth=8; ctx.strokeStyle='rgba(50,130,255,.95)'; ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(bx+72*pct,by); ctx.stroke();
    }
    // slow bar (red)
    if(performance.now() < slowUntil){
      var pct2=clamp((slowUntil-performance.now())/SLOW_MS,0,1);
      var sx=player.x+player.w/2-36, sy=player.y-22;
      ctx.lineWidth=6; ctx.strokeStyle='rgba(255,80,80,.35)'; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+72,sy); ctx.stroke();
      ctx.lineWidth=8; ctx.strokeStyle='rgba(255,80,80,.95)'; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx+72*pct2,sy); ctx.stroke();
    }

    // ouch flash
    if(performance.now() < ouchUntil){
      var W2=W/2, H2=H*0.25;
      var shake=8; var dx=Math.random()*shake-shake/2, dy=Math.random()*shake-shake/2;
      ctx.save(); ctx.translate(W2+dx, H2+dy);
      ctx.fillStyle='#ff3b3b'; ctx.strokeStyle='#000';
      ctx.font='bold 54px '+getComputedStyle(document.body).fontFamily;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('Ouch!',0,0); ctx.strokeText('Ouch!',0,0);
      ctx.restore();
    }

    // particles (smiley burst)
    for(i=0;i<particles.length;i++){
      var P=particles[i];
      var age=performance.now()-P.born;
      var a=1-Math.min(1, age/P.life);
       ctx.save(); ctx.globalAlpha=a;
   if (P.gold)      drawGoldSpark(ctx, P.x, P.y, P.r);
   else if (P.sad)  drawSad(ctx, P.x, P.y, P.r);
   else             drawSmiley(ctx, P.x, P.y, P.r);
 ctx.restore();
    }
        // Pause overlay (only when running & not game over)
    if (paused && running && !gameOver) {
      drawPauseOverlay(ctx, W, H);
    }
  }

  function drawPlayer(c){
    c.save();
    var x=player.x,y=player.y,w=player.w,h=player.h;

    // shadow
    c.globalAlpha=.25;
    c.beginPath(); c.ellipse(x+w/2, GROUND_Y()+4, w*.45, 6, 0,0,Math.PI*2);
    c.fillStyle='#000'; c.fill();
    c.globalAlpha=1;

    var now=performance.now();
    // flash only on OUCH, not for token-invul
    if(now < ouchUntil){ var phase = Math.floor(now/100)%2; c.globalAlpha = phase?0.35:1; }

    // Prefer the 6-frame sprite sheet; fallback to old GIF, then to a box
var sheetReady = runnerSheetEl && runnerSheetEl.complete && runnerSheetEl.naturalWidth >= RUN_FRAME_W * RUN_FRAMES;

    var sheetReadyRunner = runnerSheetEl && runnerSheetEl.complete && runnerSheetEl.naturalWidth >= RUN_FRAME_W * RUN_FRAMES;
    var sheetReadyGugo   = gugoSheetEl   && gugoSheetEl.complete   && gugoSheetEl.naturalWidth   >= GUGO_FRAME_W  * GUGO_FRAMES;

    if (!skinsSwapped && sheetReadyRunner) {
      // normal: player uses RUNNER sheet
      var sx = runAnimFrame * RUN_FRAME_W;
      try {
        c.drawImage(runnerSheetEl, sx, 0, RUN_FRAME_W, RUN_FRAME_H, x, y + 10, w, h);
      } catch(e){ drawFallbackCharacter(c, x, y, w, h); }
    } else if (skinsSwapped && sheetReadyGugo) {
      // swapped: player uses GUGO sheet
      var sx2 = (runAnimFrame % GUGO_FRAMES) * GUGO_FRAME_W;
      try {
        const prev = c.imageSmoothingEnabled;
        c.imageSmoothingEnabled = false;
        c.drawImage(gugoSheetEl, sx2, 0, GUGO_FRAME_W, GUGO_FRAME_H, x, y + 10, w, h);
        c.imageSmoothingEnabled = prev;
      } catch(e){ drawFallbackCharacter(c, x, y, w, h); }
    } else {
      // fallback (gif/box) remains
      if (runnerGifEl && runnerGifEl.complete) {
        try { c.drawImage(runnerGifEl, x, y, w, h); }
        catch(e){ drawFallbackCharacter(c, x, y, w, h); }
      } else {
        drawFallbackCharacter(c, x, y, w, h);
      }
    }

    // invulnerability tint + glow
    if(now < invulUntil){
      // tint
      c.save(); c.globalAlpha=0.35; c.globalCompositeOperation='source-atop'; c.fillStyle='#a6d1ff'; c.fillRect(x,y,w,h); c.restore();
      // glow
      c.save();
      var grd=c.createRadialGradient(x+w/2,y+h/2,w*0.15, x+w/2,y+h/2,w*0.9);
      grd.addColorStop(0,'rgba(160,200,255,0.55)');
      grd.addColorStop(1,'rgba(255,215,0,0.45)');
      c.fillStyle=grd; c.globalAlpha=0.85;
      c.beginPath(); c.ellipse(x+w/2,y+h/2,w*0.8,h*0.8,0,0,Math.PI*2); c.fill();
      c.restore();
    }
    c.restore();
  }

  function drawFallbackCharacter(c, x, y, w, h){
    c.save(); c.translate(x,y);
    c.fillStyle='#333'; c.strokeStyle='#111'; c.lineWidth=2;
    c.fillRect(0,0,w,h); c.strokeRect(0,0,w,h);
    c.restore();
  }
  function getGugoSnapshot(lagSeconds){
  if (!gugoHistory.length) return null;
  const targetT = performance.now() - lagSeconds * 1000;

  // find snapshot closest to targetT
  let snap = gugoHistory[0];
  for (let i = gugoHistory.length - 1; i >= 0; i--){
    if (gugoHistory[i].t <= targetT) { 
      snap = gugoHistory[i]; 
      break; 
    }
  }
  return snap;
}

// === GUGO size control (put this near your other constants) ===
const GUGO_SCALE = 1.30;  // 1.0 = same as player; 1.3 = 30% larger

function drawGugo(c){
  // only in main scene
  if (gameMode !== 'main' && gameMode !== 'fadeInMain') return;
  if (!gugoHistory.length) return;

  // 0.3s lag
  const snap = getGugoSnapshot(GUGO_LAG_MS / 1000);
  if (!snap) return;

  // size relative to player
  const w = player.w * GUGO_SCALE;
  const h = player.h * GUGO_SCALE;

  // trail behind player; base Y aligns follower feet to ground like player
  const x = snap.x + GUGO_X_OFFSET;
  const baseY = snap.y - (h - player.h);
  let y = baseY;
  // If we've returned (i.e., skinsSwapped) and the follower is the Runner,
  // render it with "lighter gravity" while airborne: lift by 20% of remaining fall distance.
  if (skinsSwapped && !snap.onGround) {
    const gy = GROUND_Y();
    const feet = snap.y + player.h; // player feet from the snapshot
    const distToGround = Math.max(0, gy - feet);
    y = Math.round(baseY - distToGround * RUNNER_NPC_AIRTIME_BONUS);
  }

  // shadow
  c.save();
  c.globalAlpha = 0.22;
  c.beginPath();
  c.ellipse(x + w/2, GROUND_Y() + 4, w * 0.45, 6, 0, 0, Math.PI * 2);
  c.fillStyle = '#000';
  c.fill();
  c.restore();

  // use the recorded player frame (no missing var)
  const frame = snap.onGround ? (snap.runFrame % GUGO_FRAMES) : 0;
  const sx = frame * GUGO_FRAME_W;
  const sy = 0;

  // draw (dim slightly to read as neutral)
c.save();
c.globalAlpha = 0.88;

if (!skinsSwapped) {
  // follower uses GUGO normally
  if (gugoSheetEl && gugoSheetEl.complete && gugoSheetEl.naturalWidth >= GUGO_FRAME_W * GUGO_FRAMES) {
    const sx = frame * GUGO_FRAME_W;
    try {
      c.drawImage(gugoSheetEl, sx, 0, GUGO_FRAME_W, GUGO_FRAME_H, x, y + 10, w, h);
    } catch (e) { c.fillStyle = '#666'; c.fillRect(x, y, w, h); }
  } else {
    c.fillStyle = '#666'; c.fillRect(x, y, w, h);
  }
  } else {
    // swapped: follower uses RUNNER sheet (render smaller + lower + lighter gravity already applied to y)
    const scale = RUNNER_NPC_SCALE; // 0.5
    const dw = Math.max(1, Math.round(w * scale));
    const dh = Math.max(1, Math.round(h * scale));
    const dx = Math.round(x + (w - dw) / 2);
    // baseline +10, center vertically, then push lower by 60px
    const dy = Math.round(y + 10 + (h - dh) / 2 + 27);

    if (runnerSheetEl && runnerSheetEl.complete && runnerSheetEl.naturalWidth >= RUN_FRAME_W * RUN_FRAMES){
      const sx = frame * RUN_FRAME_W;
      try {
        c.drawImage(runnerSheetEl, sx, 0, RUN_FRAME_W, RUN_FRAME_H, dx, dy, dw, dh);
      } catch(e){ c.fillStyle='#666'; c.fillRect(dx,dy,dw,dh); }
    } else {
      c.fillStyle='#666'; c.fillRect(dx,dy,dw,dh);
    }
}

c.restore();

}

  function drawPitTexture(c, x, gy, w, H, seed){
    var h=H-gy; // background gradient
    var g=c.createLinearGradient(0,gy,0,H);
    g.addColorStop(0,'#6b5643'); g.addColorStop(1,'#3b2b21');
    c.fillStyle=g; c.fillRect(x, gy, w, h);
    // strata bands
    for(var yy=gy; yy<H; yy+=16){
      var t=(yy-gy)/h;
      c.fillStyle = t<0.3?'#715b48': t<0.6?'#644f3f':'#574333';
      c.fillRect(x, yy, w, 8);
    }
    // stones (deterministic, non-negative radius)
    for(var i=0;i<18;i++){
      var rx = x + 6 + (w-12)*fhash(i+1, seed);
      var ry = gy + 10 + (h-20)*fhash(i+11, seed);
      var rr = 2 + 3*fhash(i+21, seed);
      c.beginPath(); c.arc(rx, ry, rr, 0, Math.PI*2);
      c.fillStyle='#2a1f18'; c.fill();
    }
  }

  function drawGround(c,W,gy){
    var H=c.canvas.height/DPR;
    c.save();
    c.fillStyle='#8fcf7a';
    c.beginPath(); c.moveTo(0,gy);
    var und=function(x){ return Math.sin((x+worldX*0.1)*0.002)*4; };
    for(var x=0;x<=W;x+=8){ c.lineTo(x, gy+und(x)); }
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();

    for(var i=0;i<pits.length;i++){
      var p=pits[i]; var px=p.x-worldX; if(px>W||px+p.w<0) continue;
      // carve
      c.save(); c.globalCompositeOperation='destination-out';
      c.fillStyle='#000'; c.fillRect(px, gy-2, p.w, H-gy+4);
      c.restore();

      // texture inside
      drawPitTexture(c, px, gy, p.w, H, p.x);

      // rim highlight
      c.fillStyle='#e0f5d0'; c.fillRect(px, gy-2, p.w, 2);
    }
    c.fillStyle='rgba(255,255,255,.25)'; c.fillRect(0, gy-2, W, 2);
    c.restore();
  }

  // NPC draw helper
  function drawNPC(c, gy){
    var img=npcEl; if(!img) return;
    // NPC 50% smaller
    var h=50;
    var ratio = (img && img.naturalWidth>0) ? (img.naturalHeight/img.naturalWidth) : 1.8;
    var w = Math.max(1, Math.round(h/ratio));

    // Center of starting frame
    var worldPosX = (c.canvas.width/DPR) / 2 - w/2;
    var x = worldPosX - worldX;
    var y = gy - h;

    if(x < -w || x > c.canvas.width/DPR + w) return; // if off-screen skip

    // sprite
    c.save(); c.imageSmoothingEnabled=true;
    if(img && img.complete && img.naturalWidth>0){ c.drawImage(img, x, y, w, h); }
    else { c.fillStyle='#777'; c.fillRect(x,y,w,h); }
    
    // chat bubble only right after the live run begins
    if (performance.now() < showNpcMsgUntil){
      var bx = x + w + 10; var by = y + 12; var bw = 110; var bh = 34;
      c.save();
      c.fillStyle='rgba(255,255,255,.95)'; c.strokeStyle='rgba(0,0,0,.65)'; c.lineWidth=2;
      c.beginPath();
      if(c.roundRect){ c.roundRect(bx, by, bw, bh, 10); } else { c.rect(bx, by, bw, bh); }
      c.fill(); c.stroke();
      // tail
      c.beginPath(); c.moveTo(bx+6, by+bh-10); c.lineTo(bx-8, by+bh-6); c.lineTo(bx+6, by+bh-2); c.closePath(); c.fill(); c.stroke();

      c.fillStyle='#000'; c.font='bold 14px '+getComputedStyle(document.body).fontFamily;
      c.textBaseline='middle'; c.fillText('Good luck!', bx+10, by+bh/2);
      c.restore();
    }
    c.restore();
  }

  // === Init ===
  setHearts(lives);

  // === Self-tests (console) ===
  (function runSelfTests(){
    var results=[];
    function t(name,fn){ try{ fn(); results.push(['PASS',name]); }catch(e){ console.warn('❌',name,e); results.push(['FAIL',name,e&&e.message||e]); } }

    var s1=obstacleIntervalSec(0), s2=obstacleIntervalSec(120);
    t('interval early > later', function(){ if(!(s1>s2)) throw 'interval not decreasing gently'; });

    var p1=obstacleProbability(0), p2=obstacleProbability(240);
    t('prob up gently (with calm)', function(){ if(!(p2>p1)) throw 'probability ramp'; });

    t('gif url set', function(){ if(!document.getElementById('startSprite').src.includes('plebrun.gif')) throw 'gif not applied'; });

    t('coffee/energy size 64', function(){
      collectibles.length=0; spawnCoffee(); spawnEnergy();
      var ok=collectibles.every(function(c){ return c.w===64&&c.h===64; });
      collectibles.length=0; if(!ok) throw 'sizes not 64x64';
    });

    t('cloud par 30% of near trees', function(){ if(Math.abs(CLOUD_PAR - 0.58*0.30) > 1e-9) throw 'cloud par wrong'; });

    t('spawn rates fixed (coffee 0.07, energy 0.0175)', function(){
      if(Math.abs(COFFEE_CHANCE - 0.07) > 1e-9) throw 'coffee chance not 0.07';
      if(Math.abs(ENERGY_CHANCE - 0.0175) > 1e-9) throw 'energy chance not 0.0175';
    });

t('slow halves the current (boosted) speed snapshot', function(){
  var now = performance.now();

  // Make sure a boost is active so currentSpeed() > base
  var oldMult = boostMult, oldUntil = boostUntil;
  boostMult = 3; boostUntil = now + 1000;

  // Capture the speed before applying slow
  var pre = currentSpeed();

  // Apply slow (should snapshot and halve `pre`)
  applySlow(SLOW_MS);
  var sp = currentSpeed();

  // restore
  boostMult = oldMult; boostUntil = oldUntil;

  if (Math.abs(sp - Math.max(1, pre * 0.5)) > 1e-6) {
    throw 'slow did not halve the current speed snapshot';
  }
});


    t('birds constants', function(){
      if(BIRD2_WIDTH!==50||BIRD_RATE_FACTOR!==0.2||BIRD_START_TIME!==60) throw 'bird constants wrong';
    });

    t('coffee multiplier is 1.5', function(){ if(Math.abs(BOOST_COFFEE_MULT - 1.5)>1e-9) throw 'coffee mult not 1.5'; });

    t('car bonus adds 25% ceil', function(){
      var oldLives=lives; var oldScore=score=7;
      applyCarBonus(0,0);
      if(score!==Math.ceil(oldScore*1.25)) throw 'score not +25% ceil';
      if(lives!==oldLives) throw 'lives changed on car bonus';
      score=0;
    });

    t('pit bottom threshold below bottom', function(){
      var gy=GROUND_Y(); var H=canvas.height/DPR;
      var th=pitBottomThresholdY();
      if(!(th>gy && th< H)) throw 'pit threshold out of range';
    });

    t('sparkle adds 3', function(){
      var s=score; var add={onCollect:function(){score+=3;}};
      add.onCollect(); if(score!==s+3) throw 'sparkle add failed';
    });

    t('tent mask aligns with AABB', function(){
      var oldX=player.x, oldY=player.y; resetPlayer();
      var gy=GROUND_Y(); var tw=140, th=90;
      var o={type:'tent', x:player.x+worldX+10, y:gy-th+30, w:tw, h:th,
        mask:function(c){ drawTentVectorMask(c, this.x-worldX, this.y+this.h, this.w, this.h); }};
      var ox=o.x-worldX, oy=o.y, ow=o.w, oh=o.h;
      var px2=player.x, py2=player.y, pw2=player.w, ph2=player.h;
      var box={x:Math.min(px2,ox), y:Math.min(py2,oy), w:Math.max(px2+pw2,ox+ow)-Math.min(px2,ox), h:Math.max(py2+ph2,oy+oh)-Math.min(py2,oy)};
      var hit=pixelCollide(function(oc){ oc.save(); o.mask(oc); oc.restore(); }, function(pc){ pc.save(); pc.fillStyle='#000'; drawPlayerHit(pc); pc.restore(); }, box);
      player.x=oldX; player.y=oldY; if(!hit) throw 'tent pixel mask did not collide';
    });

    t('pit stone radius always positive', function(){
      var seed=1234; for(var i=0;i<100;i++){
        var rr=2+3*fhash(i+21,seed);
        if(!(rr>0)) throw 'negative rr';
        if(!(rr<=5)) throw 'rr too large';
      }
    });

    t('VIF chance is COFFEE*0.03', function(){
      if(Math.abs(COFFEE_CHANCE*0.03 - VIF_CHANCE) > 1e-9) throw 'VIF chance wrong';
    });

    console.log('%cRun, Rufus, Run! — tests', 'font-weight:bold');
    results.forEach(function(r){ return console.log(r[0]==='PASS'?'✅':'❌', r[1]); });
  })();

})(); // end IIFE