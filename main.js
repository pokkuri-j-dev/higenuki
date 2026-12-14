window.onerror = (m, s, l) => { const e = document.getElementById('err'); e.style.display = 'block'; e.textContent = m + ' (L' + l + ')'; };
const $ = id => document.getElementById(id);

const scE = $('sc'), bsE = $('bs'), hud = $('hud'), mb = $('mb'), mt = $('mt'), fxBar = $('fxBar');
const beautyWrap = $('beautyWrap'), beautyBar = $('beautyBar'), beautyTxt = $('beautyTxt');
const ov = $('ov'), tt = $('tt'), rl = $('rl'), ds = $('ds'), rkB = $('rkB'), rkL = $('rkL');
const db = $('db'), cd = $('cd'), bS = $('bS'), bSFill = $('bSFill'), bSTxt = $('bSTxt'), bT = $('bT'), bX = $('bX');
const sWrap = $('sWrap'), spBox = $('spBox'), cr = $('cr'), btnRow = $('btnRow');
const charSel = $('charSel'), charName = $('charName'), charDesc = $('charDesc');
const totalBox = $('totalBox'), totalVal = $('totalVal'), totalFill = $('totalFill'), totalNext = $('totalNext'), unlockBanner = $('unlockBanner');

$('spNm').textContent = BRAND;
cr.textContent = '© 2026 ' + BRAND;

const loadR = () => { try { const a = JSON.parse(localStorage.getItem(STORAGE_KEYS.RANK) || '[]'); return Array.isArray(a) ? a.filter(x => x && !isNaN(x.s)).map(x => ({ n: String(x.n || 'PLAYER').slice(0, 8), s: Number(x.s) })) : []; } catch (e) { return []; } };
const saveR = a => { try { localStorage.setItem(STORAGE_KEYS.RANK, JSON.stringify(a)); } catch (e) {} };
const loadTotal = () => Math.max(0, Number(localStorage.getItem(STORAGE_KEYS.TOTAL) || '0') || 0);
const saveTotal = v => { try { localStorage.setItem(STORAGE_KEYS.TOTAL, String(Math.floor(v))); } catch (e) {} };

let rks = loadR(), totalPt = loadTotal(), lastNm = localStorage.getItem(STORAGE_KEYS.NAME) || '', newRkIdx = -1;
let charIdx = Math.max(0, CHARS.findIndex(c => c.id === localStorage.getItem(STORAGE_KEYS.CHAR)));
let newlyUnlockedIdx = -1;

let md = 'splash', at = 0, dtA = 0, sc = 0, gg = 0, cmb = 0, maxCmb = 0;
let beautyPt = 0, beautyLv = 0, sparkleT = 0;
let bs = [], ps = [], fl = [], tr = [], goHairs = [], its = [], hitSparks = [], bandages = [];
let fx = { tw: 0, rz: 0, sh: 0, gr: 0, sp: 0 };
let spT = 0, pmT = 0, itT = 0, gT = 0, pn = 0, pt = null, curP = null, cdIds = [], shakeAmount = 0;

const curChar = () => CHARS[charIdx];
const isUnlocked = c => totalPt >= c.unlockPt;
const getMul = () => Math.min(5, 1 + Math.floor(cmb / 5) * 0.5);

function updateCharUI() {
  const c = curChar();
  const unlocked = isUnlocked(c);
  charName.textContent = unlocked ? c.name : '？？？';
  charDesc.textContent = unlocked ? c.desc : `累計 ${c.unlockPt.toLocaleString()}pt で解放！`;

  if (md === 'title' || md === 'over') {
    if (unlocked) {
      bS.disabled = false;
      bS.classList.remove('locked');
      bSFill.style.width = '0%';
      bSTxt.textContent = md === 'over' ? 'もう一回' : 'START';
      sWrap.className = 'sWrap' + (md === 'title' ? ' arc' : '');
    } else {
      const rem = Math.max(0, c.unlockPt - totalPt);
      const pct = Math.min(100, (totalPt / c.unlockPt) * 100);
      bS.disabled = true;
      bS.classList.add('locked');
      bSFill.style.width = pct + '%';
      bSTxt.textContent = `🔒 累計${c.unlockPt.toLocaleString()}ptで解放（あと${rem.toLocaleString()}pt）`;
      sWrap.className = 'sWrap';
    }
  }
}

function switchChar(dir) {
  initAC();
  charIdx = (charIdx + dir + CHARS.length) % CHARS.length;
  if (isUnlocked(curChar())) {
    try { localStorage.setItem(STORAGE_KEYS.CHAR, curChar().id); } catch (e) {}
  }
  sfx('tw');
  updateCharUI();
}

function switchToUnlocked() {
  if (newlyUnlockedIdx >= 0) {
    charIdx = newlyUnlockedIdx;
    try { localStorage.setItem(STORAGE_KEYS.CHAR, curChar().id); } catch (e) {}
    unlockBanner.style.display = 'none';
    sfx('up');
    updateCharUI();
  }
}

async function shareToX() {
  const rkTxt = newRkIdx >= 0 ? `（${newRkIdx + 1}位ランクイン！）` : '';
  const text = `【無限ヒゲ抜き】${curChar().name}で ${sc}点（最大${maxCmb}コンボ）を記録したよ！${rkTxt}\n#無限ヒゲ抜き #PokkuriJgames`;
  const url = location.protocol.startsWith('http') ? location.href : '';
  const fallbackUrl = 'https://x.com/intent/tweet?text=' + encodeURIComponent(text) + (url ? '&url=' + encodeURIComponent(url) : '');

  // スマホ等の画像付き共有（navigator.share）に非対応なら即座にX投稿画面を開く（ポップアップブロック対策）
  if (!navigator.share || !navigator.canShare) {
    window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  try {
    // 1. PixiJSのゲーム画面（ヒゲだるま）をCanvasに抽出
    const pixiCv = app.renderer.extract.canvas(mainContainer);

    // 2. 合成用のリザルトカードCanvasを作成（720x1280の高画質）
    const cv = document.createElement('canvas');
    cv.width = GAME_W * 2;
    cv.height = GAME_H * 2;
    const ctx = cv.getContext('2d');

    // 背景にヒゲだるまを描画
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(pixiCv, 0, 0, cv.width, cv.height);

    // 上部タイトル帯
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, cv.width, 130);
    ctx.textAlign = 'center';
    ctx.font = '900 54px sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#b71c1c';
    ctx.strokeText('無限ヒゲ抜き', cv.width / 2, 76);
    ctx.fillStyle = '#ffd700';
    ctx.fillText('無限ヒゲ抜き', cv.width / 2, 76);

    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(curChar().name, cv.width / 2, 114);

    // 下部スコア帯
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, cv.height - 230, cv.width, 230);

    ctx.font = '900 68px sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#000';
    ctx.strokeText(`SCORE: ${sc}点`, cv.width / 2, cv.height - 135);
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`SCORE: ${sc}点`, cv.width / 2, cv.height - 135);

    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`MAX ${maxCmb} COMBO${rkTxt}`, cv.width / 2, cv.height - 80);

    ctx.font = 'bold 22px monospace';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText(BRAND, cv.width / 2, cv.height - 30);

    // 3. 画像ファイル化してスマホの共有シートを起動
    const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'higenuki_result.png', { type: 'image/png' });

    if (navigator.canShare({ files: [file] })) {
      await navigator.share({
        text: text + (url ? '\n' + url : ''),
        files: [file]
      });
      return;
    }
  } catch (err) {
    // ユーザーが共有をキャンセルしただけなら何もしない
    if (err && err.name === 'AbortError') return;
  }

  // 画像共有が失敗したとき用のフォールバック
  window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
}
function updateBeautyUI() {
  const c = curChar();
  if (!c.hasBeautyMode) { beautyWrap.style.display = 'none'; return; }
  beautyWrap.style.display = 'block';
  const th = c.beautyThresholds;
  let newLv = 0;
  for (let i = th.length - 1; i >= 0; i--) { if (beautyPt >= th[i]) { newLv = i; break; } }
  if (newLv > beautyLv && md === 'play') {
    sfx('up');
    if (newLv === 3) {
      addPop(GAME_W * 0.5, GAME_H * 0.35, '✨完全美少女モード 1.5倍!✨', '#ff4081');
      speakArcade('BEAUTY MODE!', 1.25, 1.3);
    } else {
      addPop(GAME_W * 0.5, GAME_H * 0.38, `美少女度 Lv.${newLv + 1}!`, '#ff80ab');
    }
  }
  beautyLv = newLv;
  const pct = Math.min(100, (beautyPt / th[th.length - 1]) * 100);
  beautyBar.style.width = pct + '%';
  beautyTxt.textContent = beautyLv === 3 ? '✨完全美少女モード (SCORE x1.5)✨' : `美少女度 Lv.${beautyLv + 1} (${Math.floor(beautyPt)} / ${th[3]})`;
}

function scoreHair(b, mx, my) {
  const ripe = (b.len / b.max) >= 0.8;
  cmb++; if (cmb > maxCmb) maxCmb = cmb;
  const c = curChar();
  const beautyMul = (c.hasBeautyMode && beautyLv === 3) ? c.beautyBonusMul : 1;
  const mul = getMul() * beautyMul;
  let base = b.tp === 'rare' ? (ripe ? 15 : 5) : b.tp === 'thick' ? (ripe ? 10 : 3) : (ripe ? 5 : 1);
  const pts = Math.round(base * mul);
  sc += pts; scE.textContent = sc;
  if (c.hasBeautyMode) { beautyPt = Math.min(c.beautyThresholds[3], beautyPt + pts); updateBeautyUI(); }
  const lbl = (ripe ? '熟成! ' : '') + '+' + pts + (b.tp === 'rare' ? ' RARE' : '');
  const col = ripe ? '#ff1744' : b.tp === 'rare' ? '#f59e0b' : b.tp === 'thick' ? '#6d4c41' : '#1565c0';
  addPop(mx, my, lbl, col);
  return ripe;
}

function getPt(nk) {
  const z = curChar().zone;
  const cx = GAME_W * 0.5, r = Math.random();
  if (r < 0.24) {
    return {
      x: cx + (Math.random() - 0.5) * GAME_W * z.lipW,
      y: GAME_H * (z.lipY + Math.random() * z.lipH),
      a: Math.PI * 0.5 + (Math.random() - 0.5) * 0.22
    };
  }
  if (r < 0.82 || !nk) {
    const th = Math.random() * Math.PI;
    const rx = GAME_W * z.jawRx, ry = GAME_H * z.jawRy;
    const px = cx + Math.cos(th) * rx * (0.48 + Math.random() * 0.52);
    const py = GAME_H * z.jawY + Math.sin(th) * ry + Math.random() * 8;
    return { x: px, y: py, a: Math.PI * 0.5 + (px - cx) * 0.003 };
  }
  return {
    x: cx + (Math.random() - 0.5) * GAME_W * z.neckW,
    y: GAME_H * (z.neckY + Math.random() * z.neckH),
    a: Math.PI * 0.5 + (Math.random() - 0.5) * 0.3
  };
}


function spawnB() {
  let p = getPt(true);
  for (let i = 0; i < 5; i++) { if (!ps.some(m => Math.hypot(m.x - p.x, m.y - p.y) < 22)) break; p = getPt(true); }
  const r = Math.random(), tp = r < 0.11 ? 'rare' : r < 0.27 ? 'thick' : 'norm';
  const spd = (24 + Math.min(gT * 1.3, 80)) * (tp === 'rare' ? 1.2 : tp === 'thick' ? 0.78 : 0.85 + Math.random() * 0.4);
  bs.push({ x: p.x, y: p.y, a: p.a, len: 8, max: GAME_H * (tp === 'thick' ? 0.20 : 0.23), spd, tp, hp: tp === 'thick' ? 3 : 1, mhp: tp === 'thick' ? 3 : 1, w: tp === 'thick' ? 18 : tp === 'rare' ? 10 : 12, amp: 1.4 + Math.random() * 1.8, frq: 0.1 + Math.random() * 0.05, ph: Math.random() * 6.28, th: tp === 'thick' ? 6.2 : tp === 'rare' ? 4.0 : 2.5 + Math.random() * 1.0, ht: 0 });
}

function spawnP() {
  if (ps.length >= 3) return;
  let p = getPt(false);
  for (let i = 0; i < 6; i++) { if (!ps.some(m => Math.hypot(m.x - p.x, m.y - p.y) < 48)) break; p = getPt(false); }
  ps.push({ x: p.x, y: p.y, age: 0, sw: 4.5 + Math.random() * 1.5, hl: 1.2, r: 7.5 });
}

function spawnItem() {
  if (its.length >= 2) return;
  const keys = ['tw', 'rz', 'sh', 'gr', 'sp'], tp = keys[Math.floor(Math.random() * keys.length)];
  const fromL = Math.random() < 0.5;
  its.push({ x: fromL ? -28 : GAME_W + 28, y: GAME_H * (0.32 + Math.random() * 0.45), vx: (fromL ? 1 : -1) * (52 + Math.random() * 32), vy: (Math.random() - 0.5) * 22, tp, r: 27, l: 9 });
}

function spawnPopSparks(px, py) {
  shakeAmount = 12;
  const cols = [0xffeb3b, 0xff9800, 0xff5252, 0xffffff];
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * 6.28, sp = 80 + Math.random() * 220;
    hitSparks.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, r: 2.8 + Math.random() * 3.8, col: cols[i % 4], life: 1, decay: 0.025 + Math.random() * 0.02 });
  }
}

function onPointerDown(e) {
  if (md !== 'play' || pt) return;
  const p = getLocalPos(e); curP = p;
  if (checkItemHit(p.x, p.y)) return;
  if (fx.sh > 0) { setShaverSound(true); vib(SH_VIB); shaveAt(p.x, p.y, 42, false); }
  else if (fx.rz > 0) { shaveAt(p.x, p.y, 26, true); }
  pt = { id: e.data.pointerId, sx: p.x, sy: p.y, t: performance.now(), dn: false };
}

function onPointerMove(e) {
  if (md !== 'play' || !pt || e.data.pointerId !== pt.id) return;
  const p = getLocalPos(e); curP = p;
  checkItemHit(p.x, p.y);
  if (fx.sh > 0) { setShaverSound(true); shaveAt(p.x, p.y, 42, false); return; }
  if (fx.rz > 0) { shaveAt(p.x, p.y, 26, true); return; }
  if (pt.dn) return;
  const dx = p.x - pt.sx, dy = p.y - pt.sy, dist = Math.hypot(dx, dy);
  if (performance.now() - pt.t > 260 || dist > 110) { pt.dn = true; return; }
  if (dist >= 22) {
    pt.dn = true;
    tr.push({ x1: pt.sx, y1: pt.sy, x2: p.x, y2: p.y, l: 0.16, ml: 0.16 });
    if (!flick(pt.sx, pt.sy, p.x, p.y, dx, dy) && cmb > 0) { cmb = 0; addPop(p.x, p.y, '空振り!', '#757575'); sfx('m'); }
  }
}

function onPointerUp(e) {
  if (pt && e.data.pointerId === pt.id) { pt = null; curP = null; setShaverSound(false); vib(0); }
}

function checkItemHit(px, py) {
  for (let i = its.length - 1; i >= 0; i--) {
    const it = its[i];
    if (Math.hypot(it.x - px, it.y - py) < it.r + 14) {
      const def = IT_DEF[it.tp];
      fx[it.tp] = def.dur;
      addPop(it.x, it.y, def.nm + '!', def.col);
      sfx(def.bad ? 'b' : 'g');
      speakArcade(def.say, def.bad ? 0.9 : 1.25, 1.35);
      vib(def.bad ? 80 : 35);
      its.splice(i, 1); return true;
    }
  }
  return false;
}

function popPimple(idx) {
  const p = ps[idx]; ps.splice(idx, 1);
  cmb = 0; sc = Math.max(0, sc - 5); scE.textContent = sc; pn = 0.85;
  spawnPopSparks(p.x, p.y);
  bandages.push({ x: p.x, y: p.y, a: 1, spr: createBandageSprite(p.x, p.y) });

  const c = curChar();
  if (c.hasBeautyMode && beautyLv > 0) {
    const targetLv = Math.max(0, beautyLv - 1);
    beautyPt = c.beautyThresholds[targetLv];
    beautyLv = targetLv;
    updateBeautyUI();
    addPop(p.x, p.y - 22, 'メイク剥げた! 段階ダウン!', '#e91e63');
  }
  addPop(p.x, p.y, '-5 痛っ!', '#d32f2f');
  sfx('x'); vib(110);
}

function shaveAt(px, py, rad, hitPimple) {
  if (fx.sh > 0) {
    for (let i = bandages.length - 1; i >= 0; i--) {
      const bd = bandages[i];
      if (Math.hypot(bd.x - px, bd.y - py) < rad + 12) {
        bd.a -= 0.28; bd.spr.alpha = Math.max(0, bd.a);
        if (bd.a <= 0) { stainContainer.removeChild(bd.spr); bd.spr.destroy({ children: true }); bandages.splice(i, 1); addPop(bd.x, bd.y, 'スッキリ✨', '#00e676'); sfx('tw'); }
      }
    }
  }
  if (hitPimple) {
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; if (p.age < p.sw && Math.hypot(p.x - px, p.y - py) < rad + p.r) popPimple(i); }
  }
  for (let i = bs.length - 1; i >= 0; i--) {
    const b = bs[i], ex = b.x + Math.cos(b.a) * b.len, ey = b.y + Math.sin(b.a) * b.len, mx = (b.x + ex) / 2, my = (b.y + ey) / 2;
    if (Math.min(Math.hypot(b.x - px, b.y - py), Math.hypot(mx - px, my - py), Math.hypot(ex - px, ey - py)) < rad) {
      const ripe = scoreHair(b, mx, my);
      fl.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 220, vy: -160 - Math.random() * 120, rot: b.a, vr: (Math.random() - 0.5) * 25, len: b.len, amp: b.amp, frq: b.frq, ph: b.ph, th: b.th, tp: b.tp, l: 0.45 });
      bs.splice(i, 1);
      if (b.tp === 'rare' || ripe) sfx('r'); else if (fx.sh <= 0) sfx('rz');
      if (fx.sh <= 0) vib(15);
    }
  }
}

function dSeg(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2; if (!l2) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2));
  return Math.hypot(px - (x1 + t * (x2 - x1)), py - (y1 + t * (y2 - y1)));
}

function flick(x1, y1, x2, y2, vx, vy) {
  for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; if (p.age < p.sw && dSeg(p.x, p.y, x1, y1, x2, y2) < p.r + 9) { popPimple(i); return true; } }
  let bh = null;
  bs.forEach((b, i) => {
    const ex = b.x + Math.cos(b.a) * b.len, ey = b.y + Math.sin(b.a) * b.len, mx = (b.x + ex) / 2, my = (b.y + ey) / 2;
    const d = Math.min(dSeg(b.x, b.y, x1, y1, x2, y2), dSeg(mx, my, x1, y1, x2, y2), dSeg(ex, ey, x1, y1, x2, y2));
    if (d < 28 && (!bh || d < bh.d)) bh = { i, d, mx, my, b };
  });
  if (!bh) return false;
  const b = bh.b;
  if (fx.tw > 0) b.hp = 0; else b.hp--;
  if (b.hp > 0) { b.ht = 0.18; addPop(bh.mx, bh.my, `あと${b.hp}回!`, '#5d4037'); sfx('h', md === 'demo'); vib(15); return true; }
  const ripe = scoreHair(b, bh.mx, bh.my);
  fl.push({ x: bh.mx, y: bh.my, vx: vx * 10 + (Math.random() - 0.5) * 160, vy: vy * 10 - 220, rot: b.a, vr: (Math.random() - 0.5) * 22, len: b.len, amp: b.amp, frq: b.frq, ph: b.ph, th: b.th, tp: b.tp, l: 0.55 });
  bs.splice(bh.i, 1);
  if (b.tp === 'rare' || ripe) { sfx('r', md === 'demo'); vib([30, 30, 50]); } else { sfx(fx.tw > 0 ? 'tw' : 'p', md === 'demo'); vib(20); }
  return true;
}

function gameLoop(delta) {
  const dt = delta / 60, now = performance.now();
  if (shakeAmount > 0.1) { app.stage.x = (Math.random() - 0.5) * shakeAmount; app.stage.y = (Math.random() - 0.5) * shakeAmount; shakeAmount *= 0.88; }
  else { app.stage.x = 0; app.stage.y = 0; }

  const c = curChar(), tex = charTextures[c.id], unlocked = isUnlocked(c);
  if ((md === 'title' || md === 'over') && !unlocked) {
    faceSprite.texture = tex.preview;
    faceSprite.tint = 0xffffff;
    faceSprite.filters = [silhouetteFilter];
  } else {
    faceSprite.filters = null;
    if (pn > 0) { faceSprite.texture = tex.pain; faceSprite.tint = 0xffb3b3; }
    else if (gg >= 50 || md === 'over' || md === 'over_wait') { faceSprite.texture = tex.panic; faceSprite.tint = gg >= 80 ? 0xffcccc : 0xffffff; }
    else { faceSprite.texture = tex.stages[c.hasBeautyMode ? beautyLv : 0]; faceSprite.tint = 0xffffff; }
  }

  if (md === 'play' && gg >= 75) {
    const j = (gg - 75) / 25 * 3.5;
    faceSprite.x = (Math.random() - 0.5) * j; faceSprite.y = (Math.random() - 0.5) * j;
  } else { faceSprite.x = 0; faceSprite.y = 0; }

  // 完全美少女モード中のキラキラ
  if (md === 'play' && c.hasBeautyMode && beautyLv === 3) {
    sparkleT += dt;
    if (sparkleT > 0.14) { sparkleT = 0; spawnBeautySparkle(); }
  }

  dangerGraphics.clear();
  if (md === 'play' && gg >= 50) {
    const lv = (gg - 50) / 50;
    const pulse = 0.35 + 0.65 * Math.abs(Math.sin(now * (0.006 + lv * 0.018)));
    const bw = 10 + lv * 16;
    dangerGraphics.lineStyle(bw, 0xff1744, (0.22 + lv * 0.55) * pulse);
    dangerGraphics.drawRect(bw * 0.5, bw * 0.5, GAME_W - bw, GAME_H - bw);
  }

  if (md === 'title' || md === 'demo' || md === 'rank') {
    at += dt;
    if (md === 'title' && at > 8) setMode('demo');
    else if (md === 'demo' && at > 8) setMode('rank');
    else if (md === 'rank' && at > 5) setMode('title');
  }

  if (md === 'play' || md === 'demo') {
    gT += dt; if (pn > 0) pn = Math.max(0, pn - dt);
    let tags = ''; const wasSh = fx.sh > 0;
    for (const k in fx) { if (fx[k] > 0) { fx[k] = Math.max(0, fx[k] - dt); if (fx[k] > 0) tags += `<span class="fxTag" style="background:${IT_DEF[k].col}">${IT_DEF[k].nm} ${Math.ceil(fx[k])}s</span>`; } }
    fxBar.innerHTML = tags;
    if (wasSh && fx.sh <= 0) { setShaverSound(false); vib(0); }

    const spRate = Math.max(0.22, 0.9 - gT * 0.014) / (fx.sp > 0 ? 2.2 : 1);
    spT += dt; if (spT >= spRate) { spT = 0; spawnB(); }
    if (gT > 3) { pmT += dt; if (pmT >= Math.max(2.6, 5.2 - gT * 0.04)) { pmT = 0; spawnP(); } }
    if (md === 'play' && gT > 5) { itT += dt; if (itT >= 5.2) { itT = 0; spawnItem(); } }

    for (let i = its.length - 1; i >= 0; i--) { const it = its[i]; it.x += it.vx * dt; it.y += it.vy * dt; it.l -= dt; if (it.l <= 0 || it.x < -40 || it.x > GAME_W + 40) its.splice(i, 1); }
    for (let i = ps.length - 1; i >= 0; i--) { ps[i].age += dt; if (ps[i].age >= ps[i].sw + ps[i].hl) ps.splice(i, 1); }

    let gs = 0; const gMul = fx.gr > 0 ? 2.2 : 1;
    bs.forEach(b => { if (b.ht > 0) b.ht = Math.max(0, b.ht - dt); b.len = Math.min(b.max, b.len + b.spd * gMul * dt); gs += (b.len / b.max) * b.w; });
    gg = Math.min(100, gs); mb.style.width = gg + '%'; mt.textContent = `ヒゲゲージ ${Math.round(gg)}%`;
    if (md === 'play' && gg >= 100) gameOver();
    if (md === 'demo') {
      dtA -= dt;
      if (dtA <= 0 && bs.length) { dtA = 0.42; const t = bs.reduce((a, b) => b.len > a.len ? b : a), ex = t.x + Math.cos(t.a) * t.len * 0.5, ey = t.y + Math.sin(t.a) * t.len * 0.5; flick(ex - 20, ey - 10, ex + 25, ey - 20, 45, -10); tr.push({ x1: ex - 20, y1: ey - 10, x2: ex + 25, y2: ey - 20, l: 0.18, ml: 0.18 }); }
      if (gg >= 90) bs.splice(0, 3);
    }
  }

  for (let i = fl.length - 1; i >= 0; i--) { const f = fl[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 820 * dt; f.rot += f.vr * dt; f.l -= dt; if (f.l <= 0) fl.splice(i, 1); }
  for (let i = tr.length - 1; i >= 0; i--) { tr[i].l -= dt; if (tr[i].l <= 0) tr.splice(i, 1); }
  for (let i = hitSparks.length - 1; i >= 0; i--) { const b = hitSparks[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt; b.life -= b.decay; if (b.life <= 0) hitSparks.splice(i, 1); }

  hairGraphics.clear();
  const blink = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.014));
  bs.forEach(b => {
    const r = b.len / b.max, isRipe = r >= 0.8 && md !== 'over' && md !== 'over_wait', sk = b.ht > 0 ? (Math.random() - 0.5) * 6 : 0;
    if (isRipe) { hairGraphics.lineStyle(0); hairGraphics.beginFill(0xff5252, blink * 0.42); hairGraphics.drawCircle(b.x, b.y, 8 + blink * 3); hairGraphics.endFill(); }
    const isRare = b.tp === 'rare';
    const th = b.tp === 'thick' ? b.th * (0.55 + 0.45 * (b.hp / b.mhp)) : isRare ? b.th : b.th + r * 1.4;
    const col = isRare ? 0xffd740 : b.tp === 'thick' ? (b.ht > 0 ? 0xff5252 : isRipe ? 0xd84315 : 0x4e342e) : (isRipe ? 0xe53935 : 0x212121);
    drawPopHair(hairGraphics, b.x, b.y, b.a, b.len, b.amp, b.frq, b.ph, th, col, isRare, isRipe, sk);
  });
  if (md === 'over' || md === 'over_wait') goHairs.forEach(h => drawPopHair(hairGraphics, h.x, h.y, h.a, h.len, h.amp, h.frq, h.ph, h.th, h.col, false, false, 0));
  fl.forEach(f => drawPopHair(hairGraphics, f.x, f.y, f.rot, f.len, f.amp, f.frq, f.ph, f.th, f.tp === 'rare' ? 0xffd740 : f.tp === 'thick' ? 0x4e342e : 0x212121, f.tp === 'rare', false, 0));
  ps.forEach(p => drawPopPimple(hairGraphics, p));
  tr.forEach(t => { hairGraphics.lineStyle(4 * (t.l / t.ml), 0xffffff, t.l / t.ml); hairGraphics.moveTo(t.x1, t.y1); hairGraphics.lineTo(t.x2, t.y2); });

  bldContainer.removeChildren();
  hitSparks.forEach(b => { const g = new PIXI.Graphics(); g.beginFill(b.col, b.life); g.drawCircle(b.x, b.y, b.r); g.endFill(); bldContainer.addChild(g); });

  renderItems(its, now);
  renderTools(md === 'play' ? curP : null, fx, now);

  comboText.text = (md === 'play' && cmb >= 2) ? `${cmb} COMBO\nx${getMul().toFixed(1)}` : '';
}

function resetF() {
  sc = 0; gg = 0; cmb = 0; maxCmb = 0; gT = 0; spT = 0; pmT = 0; itT = 0; pn = 0; newRkIdx = -1;
  beautyPt = 0; beautyLv = 0; sparkleT = 0;
  bs = []; ps = []; fl = []; tr = []; goHairs = []; its = []; hitSparks = [];
  bandages.forEach(bd => { stainContainer.removeChild(bd.spr); bd.spr.destroy({ children: true }); });
  bandages = [];
  fx = { tw: 0, rz: 0, sh: 0, gr: 0, sp: 0 }; pt = null; curP = null;
  setShaverSound(false); vib(0);
  scE.textContent = 0; bsE.textContent = rks[0] ? rks[0].s : 0;
  mb.style.width = '0%'; mt.textContent = 'ヒゲゲージ 0%'; fxBar.innerHTML = '';
  updateBeautyUI();
}

function renderRank() {
  rkL.innerHTML = Array.from({ length: 10 }, (_, i) => {
    const r = rks[i];
    return `<div class="rk${i < 3 ? ' top' : ''}"><span>${i + 1}位 ${r ? r.n : '---'}</span><span>${r ? r.s + '点' : '---'}</span></div>`;
  }).join('');
}

function saveName() {
  if (newRkIdx < 0 || !rks[newRkIdx]) return;
  const v = ($('nmIn').value || '').trim() || 'NO NAME';
  rks[newRkIdx].n = v; lastNm = v;
  try { localStorage.setItem(STORAGE_KEYS.NAME, v); } catch (e) {}
  saveR(rks); $('nmBox').style.display = 'none'; renderRank();
  addPop(GAME_W * 0.5, GAME_H * 0.45, '登録完了!', '#00e676');
}

function onSplashTap() {
  if (md !== 'splash') return;
  initAC();
  playSplashJingle();
  setMode('title');
}

function setMode(m) {
  cdIds.forEach(clearTimeout); cdIds = []; cd.style.display = 'none';
  md = m; at = 0; stopBGM(); setShaverSound(false); vib(0);
  ov.className = m === 'demo' ? 'demo' : m === 'splash' ? 'splash' : '';
  ov.style.display = (m === 'play' || m === 'ready' || m === 'over_wait') ? 'none' : 'flex';
  spBox.style.display = m === 'splash' ? 'block' : 'none';
  btnRow.style.display = m === 'splash' ? 'none' : 'flex';
  hud.style.display = (m === 'play' || m === 'demo' || m === 'ready') ? 'block' : 'none';
  db.style.display = m === 'demo' ? 'block' : 'none';
  tt.style.display = (m === 'title' || m === 'over') ? 'block' : 'none';
  charSel.style.display = (m === 'title' || m === 'over') ? 'flex' : 'none';
  rl.style.display = m === 'title' ? 'block' : 'none';
  cr.style.display = m === 'title' ? 'block' : 'none';
  rkB.style.display = (m === 'rank' || m === 'over') ? 'block' : 'none';
  ds.style.display = m === 'over' ? 'block' : 'none';
  totalBox.style.display = m === 'over' ? 'block' : 'none';
  if (m !== 'over') { $('nmBox').style.display = 'none'; unlockBanner.style.display = 'none'; }
  bT.style.display = m === 'over' ? 'inline-block' : 'none';
  bX.style.display = m === 'over' ? 'inline-block' : 'none';

  if (m === 'title') { tt.textContent = '無限ヒゲ抜き'; resetF(); startBGM('title', () => md); }
  if (m === 'demo') {
    if (!isUnlocked(curChar())) charIdx = 0;
    resetF(); for (let i = 0; i < 3; i++) spawnB(); dtA = 0.8;
    bS.disabled = false; bS.classList.remove('locked'); bSFill.style.width = '0%'; bSTxt.textContent = 'START';
    sWrap.className = 'sWrap arc';
  }
  if (m === 'rank') {
    renderRank();
    bS.disabled = false; bS.classList.remove('locked'); bSFill.style.width = '0%'; bSTxt.textContent = 'START';
    sWrap.className = 'sWrap arc';
  }
  updateCharUI();
}

function startCountdown() {
  if (!isUnlocked(curChar())) return;
  initAC(); resetF(); setMode('ready');
  [['3', 0, false, 'THREE!'], ['2', 750, false, 'TWO!'], ['1', 1500, false, 'ONE!'], ['GO!', 2250, true, 'GO!']].forEach(([txt, ms, go, say]) => {
    cdIds.push(setTimeout(() => {
      cd.textContent = txt; cd.style.display = 'flex'; beepMK(go);
      speakArcade(say, go ? 1.3 : 1.05, 1.4);
      if (go) { for (let i = 0; i < 3; i++) spawnB(); md = 'play'; startBGM('play', () => md); cdIds.push(setTimeout(() => cd.style.display = 'none', 550)); }
    }, ms));
  });
}

function gameOver() {
  setMode('over_wait');
  shakeAmount = 25; playGameOverVoice(); vib([100, 50, 150]);
  goHairs = []; const cols = [0x212121, 0x2e2e2e, 0x3e2723, 0x1a1a1a];
  for (let i = 0; i < 220; i++) { const p = getPt(true); goHairs.push({ x: p.x, y: p.y, a: p.a + (Math.random() - 0.5) * 0.7, len: 45 + Math.random() * 95, amp: 2 + Math.random() * 3, frq: 0.1 + Math.random() * 0.06, ph: Math.random() * 6.28, th: 3.5 + Math.random() * 3.5, col: cols[i % 4] }); }

  const prevTotal = totalPt;
  totalPt += sc; saveTotal(totalPt);

  // 新キャラ解放チェック
  newlyUnlockedIdx = -1;
  CHARS.forEach((c, i) => { if (prevTotal < c.unlockPt && totalPt >= c.unlockPt) newlyUnlockedIdx = i; });

  let idx = -1;
  if (sc > 0) {
    const rec = { n: lastNm || 'PLAYER', s: sc };
    rks.push(rec); rks.sort((a, b) => b.s - a.s); rks = rks.slice(0, 10);
    idx = rks.indexOf(rec); saveR(rks);
  }
  newRkIdx = idx;

  // 1.5秒間ヒゲだるまの顔を見せてからゲームオーバー画面を表示
  cdIds.push(setTimeout(() => {
    setMode('over'); renderRank(); tt.textContent = 'ヒゲ達磨！';
    ds.innerHTML = `スコア: <b style="font-size:22px;color:#ffd700">${sc}点</b>（最大 ${maxCmb} コンボ）` + (idx >= 0 ? `<br><span style="color:#ffd700">${idx + 1}位 ランクイン！</span>` : '');
    if (idx >= 0) { $('nmIn').value = lastNm; $('nmBox').style.display = 'block'; }

    // 累計ポイントゲージ演出
    const nextLocked = CHARS.find(c => totalPt < c.unlockPt);
    totalVal.textContent = `${totalPt.toLocaleString()} pt (+${sc})`;
    if (nextLocked) {
      const prevPct = Math.min(100, (prevTotal / nextLocked.unlockPt) * 100);
      const curPct = Math.min(100, (totalPt / nextLocked.unlockPt) * 100);
      totalFill.style.transition = 'none'; totalFill.style.width = prevPct + '%';
      totalNext.textContent = `次キャラまで あと ${(nextLocked.unlockPt - totalPt).toLocaleString()} pt`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        totalFill.style.transition = 'width .9s cubic-bezier(.2,.8,.2,1)';
        totalFill.style.width = curPct + '%';
      }));
    } else {
      totalFill.style.width = '100%';
      totalNext.textContent = '全キャラ解放済み！';
    }

    if (newlyUnlockedIdx >= 0) {
      unlockBanner.style.display = 'block';
      setTimeout(() => { sfx('up'); speakArcade('NEW CHARACTER UNLOCKED!', 1.25, 1.25); }, 450);
    }

    bS.disabled = bT.disabled = true;
    setTimeout(() => { bT.disabled = false; updateCharUI(); }, 700);
  }, 1500));
}

window.onload = () => {
  initPixi($('game-container'), onPointerDown, onPointerMove, onPointerUp, gameLoop);
  setMode('splash');
};