

let ac = null, bgmId = null, bgmSt = 0, shOsc = null, shG = null, nzBuf = null;

const tMel = [261.6,329.6,392,523.3,493.9,392,440,392,349.2,440,523.3,659.3,587.3,523.3,493.9,392,523.3,659.3,784,659.3,587.3,523.3,440,523.3,587.3,659.3,587.3,493.9,523.3,0,523.3,0];
const tBas = [130.8,130.8,196,196,110,110,164.8,164.8,174.6,174.6,130.8,130.8,174.6,174.6,196,196];
const mel  = [293.7,0,349.2,440,587.3,554.4,587.3,440,466.2,440,392,349.2,329.6,349.2,440,0,293.7,0,349.2,440,659.3,587.3,554.4,440,587.3,523.3,466.2,440,392,349.2,329.6,277.2];
const bas  = [146.8,293.7,146.8,293.7,116.5,233.1,116.5,233.1,130.8,261.6,130.8,261.6,110,220,138.6,220];

function initAC() {
  try {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); }
    if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    if (ac && !nzBuf) {
      nzBuf = ac.createBuffer(1, ac.sampleRate * 0.1, ac.sampleRate);
      const d = nzBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
  } catch (e) {}
}

// 勢いのある英語アーケードアナウンサー風ボイス
function speakArcade(txt, pitch = 1.15, rate = 1.35) {
  try {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = 'en-US';
      u.pitch = pitch;
      u.rate = rate;
      u.volume = 1.0;
      const voices = speechSynthesis.getVoices();
      const enVoice = voices.find(v => v.lang.startsWith('en-US')) || voices.find(v => v.lang.startsWith('en'));
      if (enVoice) u.voice = enVoice;
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}

function playSplashJingle() {
  try {
    if (!ac) return;
    const n = ac.currentTime;
    [523.3, 659.3, 784, 1046.5].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, n + i * 0.05);
      g.gain.setValueAtTime(0.18, n + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.004, n + i * 0.05 + 0.25);
      o.connect(g); g.connect(ac.destination);
      o.start(n + i * 0.05); o.stop(n + i * 0.05 + 0.25);
    });
  } catch (e) {}
}

function setShaverSound(on) {
  if (!ac) return;
  try {
    if (on && !shOsc) {
      shOsc = ac.createOscillator(); shG = ac.createGain();
      shOsc.type = 'sawtooth'; shOsc.frequency.setValueAtTime(68, ac.currentTime);
      shG.gain.setValueAtTime(0.13, ac.currentTime);
      shOsc.connect(shG); shG.connect(ac.destination); shOsc.start();
    } else if (!on && shOsc) {
      shOsc.stop(); shOsc.disconnect(); shG.disconnect(); shOsc = shG = null;
    }
  } catch (e) { shOsc = shG = null; }
}

function startBGM(kind, getModeFn) {
  stopBGM(); bgmSt = 0;
  bgmId = setInterval(() => {
    if (!ac) return;
    const curMd = getModeFn();
    if ((kind === 'title' && curMd !== 'title') || (kind === 'play' && curMd !== 'play')) { stopBGM(); return; }
    try {
      const n = ac.currentTime;
      if (kind === 'title') {
        const mf = tMel[bgmSt % tMel.length], bf = tBas[Math.floor(bgmSt / 2) % tBas.length];
        if (mf) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(mf, n); g.gain.setValueAtTime(0.055, n); g.gain.exponentialRampToValueAtTime(0.004, n + 0.24); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 0.24); }
        if (bf) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(bf, n); g.gain.setValueAtTime(0.11, n); g.gain.exponentialRampToValueAtTime(0.005, n + 0.24); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 0.24); }
      } else {
        const mf = mel[bgmSt % mel.length], bf = bas[bgmSt % bas.length];
        if (mf) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(mf, n); g.gain.setValueAtTime(0.07, n); g.gain.exponentialRampToValueAtTime(0.005, n + 0.12); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 0.12); }
        if (bf) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(bf, n); g.gain.setValueAtTime(0.11, n); g.gain.exponentialRampToValueAtTime(0.005, n + 0.12); o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + 0.12); }
      }
      bgmSt++;
    } catch (e) {}
  }, kind === 'title' ? 260 : 135);
}

function stopBGM() { if (bgmId) { clearInterval(bgmId); bgmId = null; } }

function sfx(t, isDemo = false) {
  if (!ac) return;
  try {
    const n = ac.currentTime, v = isDemo ? 0.6 : 1;
    if (t === 'rz' && nzBuf) {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = nzBuf; f.type = 'bandpass'; f.frequency.setValueAtTime(2400, n); f.Q.value = 1.2;
      g.gain.setValueAtTime(0.38 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.08);
      s.connect(f); f.connect(g); g.connect(ac.destination); s.start(n); s.stop(n + 0.08); return;
    }
    const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination);
    if (t === 'tw') { o.type = 'sine'; o.frequency.setValueAtTime(420 + Math.random() * 80, n); o.frequency.exponentialRampToValueAtTime(1150, n + 0.045); g.gain.setValueAtTime(0.32 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.05); o.start(n); o.stop(n + 0.05); }
    else if (t === 'p') { o.type = 'triangle'; o.frequency.setValueAtTime(180 + Math.random() * 60, n); o.frequency.exponentialRampToValueAtTime(580, n + 0.07); g.gain.setValueAtTime(0.3 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.08); o.start(n); o.stop(n + 0.08); }
    else if (t === 'h') { o.type = 'square'; o.frequency.setValueAtTime(110, n); o.frequency.exponentialRampToValueAtTime(75, n + 0.06); g.gain.setValueAtTime(0.2 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.07); o.start(n); o.stop(n + 0.07); }
    else if (t === 'm') { o.type = 'triangle'; o.frequency.setValueAtTime(130, n); o.frequency.linearRampToValueAtTime(85, n + 0.09); g.gain.setValueAtTime(0.18 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.1); o.start(n); o.stop(n + 0.1); }
    else if (t === 'r') { o.type = 'sine'; o.frequency.setValueAtTime(660, n); o.frequency.setValueAtTime(1320, n + 0.08); g.gain.setValueAtTime(0.25 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.2); o.start(n); o.stop(n + 0.2); }
    else if (t === 'g') { o.type = 'sine'; o.frequency.setValueAtTime(523, n); o.frequency.setValueAtTime(784, n + 0.07); o.frequency.setValueAtTime(1046, n + 0.14); g.gain.setValueAtTime(0.22 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.24); o.start(n); o.stop(n + 0.24); }
    else if (t === 'b') { o.type = 'sawtooth'; o.frequency.setValueAtTime(220, n); o.frequency.linearRampToValueAtTime(95, n + 0.25); g.gain.setValueAtTime(0.22 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.26); o.start(n); o.stop(n + 0.26); }
    else if (t === 'up') { o.type = 'triangle'; o.frequency.setValueAtTime(523.3, n); o.frequency.setValueAtTime(659.3, n + 0.06); o.frequency.setValueAtTime(784, n + 0.12); o.frequency.setValueAtTime(1046.5, n + 0.18); g.gain.setValueAtTime(0.26 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.32); o.start(n); o.stop(n + 0.32); }
    else { o.type = 'sawtooth'; o.frequency.setValueAtTime(150, n); o.frequency.linearRampToValueAtTime(55, n + 0.2); g.gain.setValueAtTime(0.32 * v, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.22); o.start(n); o.stop(n + 0.22); }
  } catch (e) {}
}

function beepMK(go) {
  if (!ac) return;
  try {
    const n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(go ? 880 : 440, n);
    const dur = go ? 0.48 : 0.2;
    g.gain.setValueAtTime(0.18, n); g.gain.exponentialRampToValueAtTime(0.005, n + dur);
    o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + dur);
  } catch (e) {}
}

function playGameOverVoice() {
  speakArcade('GAME OVER!', 0.85, 1.1);
  if (!ac) return;
  try {
    const n = ac.currentTime;
    [293.7, 277.2, 261.6, 220].forEach((f, i) => {
      [0, 0.16, 0.34].forEach((dl, k) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, n + i * 0.22 + dl);
        g.gain.setValueAtTime(0.14 / (k + 1), n + i * 0.22 + dl);
        g.gain.exponentialRampToValueAtTime(0.002, n + i * 0.22 + dl + 0.45);
        o.connect(g); g.connect(ac.destination);
        o.start(n + i * 0.22 + dl); o.stop(n + i * 0.22 + dl + 0.45);
      });
    });
  } catch (e) {}
}

const vib = p => { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
