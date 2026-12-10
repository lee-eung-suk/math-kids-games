/* 세 게임이 함께 쓰는 도구: 소리, 읽어주기, 저장, 이미지, 문제, 오류 처리 */
(function () {
  const Kit = {};

  /* ---------- 오류를 잡아서 친절하게 안내 ---------- */
  let errShown = false;
  function showError(msg) {
    console.error(msg);
    if (errShown) return;
    errShown = true;
    let box = document.getElementById('kit-error');
    if (!box) {
      box = document.createElement('div');
      box.id = 'kit-error';
      box.innerHTML = '<div class="panel" role="alertdialog" aria-live="assertive"><h2>앗, 작은 문제가 생겼어요 🛠️</h2>' +
        '<p>걱정 마세요! 모은 보물과 기록은 저장되어 있어요.</p>' +
        '<div class="row"><button class="btn green" id="kit-err-retry">다시 하기</button>' +
        '<button class="btn white" id="kit-err-close">계속하기</button></div></div>';
      document.body.appendChild(box);
      box.querySelector('#kit-err-retry').onclick = () => location.reload();
      box.querySelector('#kit-err-close').onclick = () => { box.classList.remove('show'); errShown = false; };
    }
    box.classList.add('show');
  }
  window.addEventListener('error', e => {
    // 글꼴·이미지 로드 실패 같은 리소스 오류는 무시 (대체 그림을 씀)
    if (e.target && e.target !== window) return;
    showError(e.message);
  }, true);
  window.addEventListener('unhandledrejection', e => showError(String(e.reason)));
  Kit.safe = fn => function (...a) { try { return fn.apply(this, a); } catch (err) { showError(err && err.stack || err); } };

  /* ---------- 저장 (막혀 있어도 게임은 계속) ---------- */
  const mem = {};
  Kit.load = (key, def) => {
    try {
      const v = localStorage.getItem(key);
      if (v == null) return structuredCloneSafe(def);
      const parsed = JSON.parse(v);
      return (parsed && typeof parsed === 'object' && def && typeof def === 'object' && !Array.isArray(def))
        ? Object.assign(structuredCloneSafe(def), parsed) : parsed;
    } catch (e) { return key in mem ? mem[key] : structuredCloneSafe(def); }
  };
  Kit.save = (key, val) => {
    mem[key] = val;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* 저장 공간 없음: 메모리에만 */ }
  };
  function structuredCloneSafe(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }

  /* ---------- 이미지 (없으면 null → 그림을 코드로 그림) ---------- */
  Kit.img = src => new Promise(res => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });

  /* ---------- 효과음 (WebAudio로 직접 합성) ---------- */
  let ac = null;
  const settings = Kit.load('kit-settings', { sound: true, voice: true });
  Kit.settings = settings;
  function ctx() {
    if (!settings.sound) return null;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type = 'square', vol = .12, delay = 0, slide = 0) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + .02);
  }
  Kit.sfx = {
    jump: () => tone(380, .16, 'square', .08, 0, 420),
    land: () => tone(140, .06, 'triangle', .1),
    coin: () => { tone(988, .07, 'square', .08); tone(1319, .18, 'square', .08, .07); },
    good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'square', .08, i * .07)),
    bad: () => { tone(300, .18, 'sawtooth', .07); tone(220, .26, 'sawtooth', .07, .15); },
    tap: () => tone(660, .05, 'triangle', .1),
    hurt: () => tone(500, .4, 'sawtooth', .09, 0, -420),
    win: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .08, i * .12)),
    pop: () => tone(240, .12, 'triangle', .14, 0, 500),
    level: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .12, 'triangle', .12, i * .06)),
  };
  Kit.unlockAudio = () => ctx();

  /* ---------- 문제 읽어주기 (한국어 음성) ---------- */
  Kit.speak = text => {
    if (!settings.voice || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR'; u.rate = .95; u.pitch = 1.15;
      const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('ko'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { }
  };
  Kit.mathToSpeech = q => q.replace(/\+/g, ' 더하기 ').replace(/-/g, ' 빼기 ').replace(/[×x]/g, ' 곱하기 ').replace(/=\s*\?/, ' 는? ').replace(/□/g, ' 네모 ');

  /* ---------- 문제 도우미 ---------- */
  Kit.rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  Kit.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  Kit.shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  /** 정답 하나와 헷갈리는 오답들 (가까운 수 위주) */
  Kit.choices = (answer, n = 4, min = 0) => {
    const set = new Set([answer]);
    const near = [1, -1, 2, -2, 10, -10, 3, -3, 5, -5];
    let k = 0;
    while (set.size < n && k < 60) {
      const d = k < near.length ? near[k] : Kit.rand(-9, 9);
      const v = answer + d;
      if (v >= min && v !== answer) set.add(v);
      k++;
    }
    while (set.size < n) set.add(answer + set.size + 3);
    return Kit.shuffle([...set]);
  };
  /** 1~2학년용 그림 힌트: 사과·별을 묶음으로 보여줌 */
  Kit.dotsHTML = (a, op, b, icon = '🍎') => {
    const grp = (n, ic) => `<span class="grp" aria-hidden="true">${ic.repeat(Math.max(0, n))}</span>`;
    if (op === '+') return `<div class="dots">${grp(a, icon)}<span class="plus">+</span>${grp(b, '⭐')}</div>`;
    if (op === '-') return `<div class="dots"><span class="grp" aria-hidden="true">${icon.repeat(a - b)}${'❌'.repeat(b)}</span></div>`;
    if (op === '×') { let s = '<div class="dots">'; for (let i = 0; i < a; i++) s += grp(b, icon); return s + '</div>'; }
    return '';
  };

  Kit.toast = (text, color) => {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = text;
    if (color) t.style.color = color;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1200);
  };

  /* 화면 반응형: 캔버스를 부모 크기에 맞추고 선명하게 */
  Kit.fitCanvas = (canvas) => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h, dpr, cssW: r.width, cssH: r.height };
  };

  /* 둥근 사각형 */
  Kit.rr = (g, x, y, w, h, r) => {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  };

  /* 소리·음성 켜고 끄기 버튼 */
  const ASSET = ((document.currentScript && document.currentScript.src) || '').replace(/shared\/kit\.js.*$/, 'assets/');
  Kit.soundButtons = (container) => {
    const s = document.createElement('button');
    const v = document.createElement('button');
    s.className = v.className = 'btn white small icon-btn';
    const draw = () => {
      s.innerHTML = `<img class="ico" src="${ASSET}ui-speaker.png" alt="" style="${settings.sound ? '' : 'filter:grayscale(1);opacity:.45'}">효과음`;
      s.setAttribute('aria-label', settings.sound ? '효과음 끄기' : '효과음 켜기'); s.setAttribute('aria-pressed', settings.sound);
      v.innerHTML = `<span style="font-size:22px;${settings.voice ? '' : 'opacity:.4'}">💬</span>읽기`;
      v.setAttribute('aria-label', settings.voice ? '읽어주기 끄기' : '읽어주기 켜기'); v.setAttribute('aria-pressed', settings.voice);
    };
    s.onclick = () => { settings.sound = !settings.sound; Kit.save('kit-settings', settings); draw(); };
    v.onclick = () => { settings.voice = !settings.voice; Kit.save('kit-settings', settings); draw(); if (!settings.voice) try { speechSynthesis.cancel(); } catch (e) { } };
    draw();
    container.append(s, v);
  };

  window.Kit = Kit;
})();
