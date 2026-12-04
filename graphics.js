

let app, mainContainer, W = 360, H = 640, gameScale = 1;
let faceSprite, stainContainer, hairGraphics, bldContainer, itemGraphics, itemTextContainer, particleContainer, toolGraphics, dangerGraphics, sparkleContainer, comboText;
let charTextures = {}, silhouetteFilter = null;

function initPixi(containerEl, onDown, onMove, onUp, loopFn) {
  const r = containerEl.getBoundingClientRect();
  W = r.width || 360; H = r.height || 640;
  app = new PIXI.Application({
    width: W, height: H, backgroundColor: 0x111111,
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true, antialias: true
  });
  containerEl.appendChild(app.view);

  gameScale = Math.min(W / GAME_W, H / GAME_H);
  mainContainer = new PIXI.Container();
  mainContainer.scale.set(gameScale);
  mainContainer.x = (W - GAME_W * gameScale) / 2;
  mainContainer.y = (H - GAME_H * gameScale) / 2;
  app.stage.addChild(mainContainer);

  // 全キャラのテクスチャを読み込み
  CHARS.forEach(c => {
    charTextures[c.id] = {
      stages: c.stages.map(src => PIXI.Texture.from(src)),
      pain: PIXI.Texture.from(c.pain),
      panic: PIXI.Texture.from(c.panic),
      preview: PIXI.Texture.from(c.preview)
    };
  });

  // 未解放キャラ用：明るさ15%のうっすらシルエットフィルター
  silhouetteFilter = new PIXI.ColorMatrixFilter();
  silhouetteFilter.desaturate();
  silhouetteFilter.brightness(0.15, true);
  silhouetteFilter.contrast(0.35, true);

  faceSprite = new PIXI.Sprite(charTextures[CHARS[0].id].stages[0]);
  faceSprite.width = GAME_W;
  faceSprite.height = GAME_H;
  mainContainer.addChild(faceSprite);

  sparkleContainer = new PIXI.Container(); mainContainer.addChild(sparkleContainer);
  stainContainer = new PIXI.Container(); mainContainer.addChild(stainContainer);
  hairGraphics = new PIXI.Graphics(); mainContainer.addChild(hairGraphics);
  bldContainer = new PIXI.Container(); mainContainer.addChild(bldContainer);
  itemGraphics = new PIXI.Graphics(); mainContainer.addChild(itemGraphics);
  itemTextContainer = new PIXI.Container(); mainContainer.addChild(itemTextContainer);
  particleContainer = new PIXI.Container(); mainContainer.addChild(particleContainer);
  toolGraphics = new PIXI.Graphics(); mainContainer.addChild(toolGraphics);
  dangerGraphics = new PIXI.Graphics(); mainContainer.addChild(dangerGraphics);

  comboText = new PIXI.Text('', {
    fontFamily: 'sans-serif', fontSize: 18, fontWeight: '900',
    fill: '#ffd700', stroke: '#000000', strokeThickness: 4, align: 'right'
  });
  comboText.anchor.set(1, 0);
  comboText.position.set(GAME_W - 12, 84);
  mainContainer.addChild(comboText);

  app.stage.interactive = true;
  app.stage.hitArea = new PIXI.Rectangle(0, 0, W, H);
  app.stage.on('pointerdown', onDown);
  app.stage.on('pointermove', onMove);
  app.stage.on('pointerup', onUp);
  app.stage.on('pointerupoutside', onUp);
  app.ticker.add(loopFn);
}

const getLocalPos = e => ({
  x: (e.data.global.x - mainContainer.x) / gameScale,
  y: (e.data.global.y - mainContainer.y) / gameScale
});

function createBandageSprite(px, py) {
  const c = new PIXI.Container();
  c.position.set(px, py);
  c.rotation = (Math.random() - 0.5) * 0.9;
  const g = new PIXI.Graphics();
  g.lineStyle(0);
  g.beginFill(0x000000, 0.22); g.drawRoundedRect(-14, -5, 30, 12, 5); g.endFill();
  g.lineStyle(1.2, 0xc59b76); g.beginFill(0xf3cfa4); g.drawRoundedRect(-15, -6, 30, 12, 5); g.endFill();
  g.lineStyle(0); g.beginFill(0xfff8ef); g.drawRoundedRect(-6, -4.5, 12, 9, 2); g.endFill();
  g.beginFill(0xc59b76, 0.7);
  [-11, -9, 9, 11].forEach(dx => { g.drawCircle(dx, -2, 0.8); g.drawCircle(dx, 2, 0.8); });
  g.endFill();
  c.addChild(g);
  stainContainer.addChild(c);
  return c;
}

function drawPopHair(g, bx, by, a, len, amp, frq, ph, baseTh, col, isRare, isRipe, sk = 0) {
  const segs = 6, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
  const pts = [{ x: bx, y: by }];
  for (let i = 1; i <= segs; i++) {
    const t = i / segs, d = len * t, w = Math.sin(d * frq + ph) * amp * t + sk * t;
    pts.push({ x: bx + ca * d + nx * w, y: by + sa * d + ny * w });
  }
  for (let i = 0; i < segs; i++) {
    const th = Math.max(1.2, baseTh * (1 - (i / segs) * 0.6));
    g.lineStyle(th, 0x000000, 0.18); g.moveTo(pts[i].x + 1.8, pts[i].y + 1.8); g.lineTo(pts[i + 1].x + 1.8, pts[i + 1].y + 1.8);
  }
  for (let i = 0; i < segs; i++) {
    const th = Math.max(1.2, baseTh * (1 - (i / segs) * 0.62));
    g.lineStyle(th, col, 1); g.moveTo(pts[i].x, pts[i].y); g.lineTo(pts[i + 1].x, pts[i + 1].y);
  }
  if (isRare || isRipe) {
    const hiCol = isRare ? 0xffffff : 0xffab91;
    for (let i = 0; i < segs - 1; i++) {
      const th = Math.max(0.6, baseTh * 0.26 * (1 - i / segs));
      g.lineStyle(th, hiCol, isRare ? 0.85 : 0.55); g.moveTo(pts[i].x - 0.5, pts[i].y - 0.5); g.lineTo(pts[i + 1].x - 0.5, pts[i + 1].y - 0.5);
    }
  }
}

function drawPopPimple(g, p) {
  const sw = p.age < p.sw, s = sw ? Math.min(1, p.age * 4) * (1 + Math.sin(p.age * 12) * 0.1) : Math.max(0, 1 - (p.age - p.sw) / p.hl);
  const al = sw ? 1 : s, r = p.r * s;
  if (r <= 0.5) return;
  g.lineStyle(1.8, 0xb71c1c, 0.75 * al);
  g.beginFill(sw ? 0xff5252 : 0xff8a80, 0.95 * al); g.drawCircle(p.x, p.y, r); g.endFill();
  g.lineStyle(0);
  g.beginFill(0xffffff, 0.75 * al); g.drawCircle(p.x - r * 0.3, p.y - r * 0.3, r * 0.28); g.endFill();
}

function renderItems(its, now) {
  itemGraphics.clear();
  itemTextContainer.removeChildren();
  const pulse = Math.sin(now * 0.012) * 3;
  const icMap = { tw: '🥢', rz: '🪒', sh: '⚡', gr: '🧪', sp: '💧' };
  its.forEach(it => {
    const def = IT_DEF[it.tp], r = it.r;
    itemGraphics.lineStyle(0);
    itemGraphics.beginFill(0x000000, 0.38); itemGraphics.drawCircle(it.x + 2, it.y + 4, r + 2); itemGraphics.endFill();
    if (def.bad) {
      itemGraphics.beginFill(0xff1744, 0.32); itemGraphics.drawCircle(it.x, it.y, r + 8 + pulse); itemGraphics.endFill();
      itemGraphics.lineStyle(4, 0xffea00); itemGraphics.beginFill(0xc62828); itemGraphics.drawCircle(it.x, it.y, r); itemGraphics.endFill();
    } else {
      itemGraphics.beginFill(0x00e676, 0.35); itemGraphics.drawCircle(it.x, it.y, r + 8 + pulse); itemGraphics.endFill();
      itemGraphics.lineStyle(3.5, 0xffffff); itemGraphics.beginFill(0x00a152); itemGraphics.drawCircle(it.x, it.y, r); itemGraphics.endFill();
    }
    itemGraphics.lineStyle(0); itemGraphics.beginFill(0xffffff, 0.28); itemGraphics.drawEllipse(it.x - r * 0.25, it.y - r * 0.48, r * 0.52, r * 0.22); itemGraphics.endFill();

    const tx = new PIXI.Text(icMap[it.tp], { fontFamily: 'sans-serif', fontSize: 25 });
    tx.anchor.set(0.5); tx.position.set(it.x, it.y - 2); itemTextContainer.addChild(tx);

    const lb = new PIXI.Text(def.nm, { fontFamily: 'sans-serif', fontSize: 9, fontWeight: '900', fill: '#ffffff', stroke: '#000000', strokeThickness: 2.5 });
    lb.anchor.set(0.5); lb.position.set(it.x, it.y + r + 7); itemTextContainer.addChild(lb);
  });
}

function renderTools(curP, fx, now) {
  toolGraphics.clear();
  if (!curP || !(fx.sh > 0 || fx.rz > 0 || fx.tw > 0)) return;
  const px = curP.x, py = curP.y;
  if (fx.sh > 0) {
    const jx = (Math.random() - 0.5) * 4, jy = (Math.random() - 0.5) * 4;
    toolGraphics.lineStyle(0); toolGraphics.beginFill(0x000000, 0.32); toolGraphics.drawRoundedRect(px + jx - 18, py + jy - 54, 42, 68, 9); toolGraphics.endFill();
    toolGraphics.lineStyle(2, 0x37474f); toolGraphics.beginFill(0xeceff1); toolGraphics.drawRoundedRect(px + jx - 26, py + jy - 54, 52, 15, 3); toolGraphics.endFill();
    toolGraphics.lineStyle(1, 0x78909c); for (let i = -20; i <= 20; i += 5) { toolGraphics.moveTo(px + jx + i, py + jy - 53); toolGraphics.lineTo(px + jx + i, py + jy - 40); }
    toolGraphics.lineStyle(2, 0x1c2529); toolGraphics.beginFill(0x263238); toolGraphics.drawRoundedRect(px + jx - 20, py + jy - 39, 40, 54, 10); toolGraphics.endFill();
    toolGraphics.lineStyle(0); toolGraphics.beginFill(0xff9100); toolGraphics.drawRoundedRect(px + jx - 5, py + jy - 24, 10, 18, 3); toolGraphics.endFill();
    toolGraphics.beginFill(Math.sin(now * 0.04) > 0 ? 0x00e676 : 0x1b5e20); toolGraphics.drawCircle(px + jx, py + jy + 2, 3); toolGraphics.endFill();
  } else if (fx.rz > 0) {
    toolGraphics.lineStyle(0); toolGraphics.beginFill(0x000000, 0.28); toolGraphics.drawRoundedRect(px - 22, py - 42, 48, 12, 2); toolGraphics.endFill();
    toolGraphics.lineStyle(2, 0x263238); toolGraphics.beginFill(0x546e7a); toolGraphics.drawRoundedRect(px - 4, py - 32, 8, 48, 4); toolGraphics.endFill();
    toolGraphics.lineStyle(2, 0x37474f); toolGraphics.beginFill(0xf5f5f5); toolGraphics.drawRoundedRect(px - 24, py - 44, 48, 12, 2); toolGraphics.endFill();
    toolGraphics.lineStyle(0); toolGraphics.beginFill(0x00b0ff); toolGraphics.drawRect(px - 22, py - 42, 44, 3); toolGraphics.endFill();
    toolGraphics.lineStyle(1, 0x90a4ae); toolGraphics.moveTo(px - 22, py - 37); toolGraphics.lineTo(px + 22, py - 37); toolGraphics.moveTo(px - 22, py - 34); toolGraphics.lineTo(px + 22, py - 34);
  } else if (fx.tw > 0) {
    toolGraphics.lineStyle(5, 0x263238); toolGraphics.moveTo(px + 38, py - 52); toolGraphics.lineTo(px + 4, py - 10); toolGraphics.moveTo(px + 38, py - 52); toolGraphics.lineTo(px + 16, py - 14);
    toolGraphics.lineStyle(2.5, 0xeceff1); toolGraphics.moveTo(px + 38, py - 52); toolGraphics.lineTo(px + 4, py - 10); toolGraphics.moveTo(px + 38, py - 52); toolGraphics.lineTo(px + 16, py - 14);
  }
}

function addPop(px, py, text, col) {
  const t = new PIXI.Text(text, { fontFamily: 'sans-serif', fontSize: 18, fontWeight: '900', fill: col, stroke: '#ffffff', strokeThickness: 3 });
  t.anchor.set(0.5); t.x = px; t.y = py; particleContainer.addChild(t);
  let time = 0.85;
  const fn = d => { t.y -= d * 0.65; t.alpha -= d * 0.02; time -= d / 60; if (time <= 0) { t.destroy(); app.ticker.remove(fn); } };
  app.ticker.add(fn);
}

// 完全美少女モードのキラキラ演出
function spawnBeautySparkle() {
  const t = new PIXI.Text(Math.random() < 0.5 ? '✨' : '★', {
    fontFamily: 'sans-serif', fontSize: 14 + Math.random() * 14, fill: Math.random() < 0.5 ? '#ffd740' : '#ff80ab'
  });
  t.anchor.set(0.5);
  t.x = Math.random() * GAME_W;
  t.y = Math.random() * GAME_H * 0.75;
  sparkleContainer.addChild(t);
  let life = 0.8;
  const fn = d => {
    t.y -= d * 0.4; t.rotation += d * 0.05; life -= d / 60; t.alpha = Math.max(0, life);
    if (life <= 0) { t.destroy(); app.ticker.remove(fn); }
  };
  app.ticker.add(fn);
}
