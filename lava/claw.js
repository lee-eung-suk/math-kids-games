/* 행운의 인형뽑기: 집게를 직접 움직여서 상품을 뽑아요 */
(function () {
  'use strict';
  const PRIZES = [
    { id: 'A1', n: '무지개 슬라임', r: 0 }, { id: 'A2', n: '말랑 팝잇', r: 0 }, { id: 'A3', n: '반짝 별 키링', r: 0 },
    { id: 'A4', n: '곰돌이 젤리', r: 0 }, { id: 'A5', n: '아기 공룡 인형', r: 1 }, { id: 'A6', n: '유니콘 인형', r: 1 },
    { id: 'A7', n: '은하수 탱탱볼', r: 0 }, { id: 'A8', n: '반짝 스티커 팩', r: 0 }, { id: 'A9', n: '미니 로봇', r: 1 },
    { id: 'B1', n: '아이스크림 스퀴시', r: 0 }, { id: 'B2', n: '야옹 쿠션', r: 1 }, { id: 'B3', n: '공주 왕관', r: 1 },
    { id: 'B4', n: '형광 요요', r: 0 }, { id: 'B5', n: '큐브 퍼즐', r: 0 }, { id: 'B6', n: '황금 트로피', r: 2 },
    { id: 'B7', n: '보물 상자', r: 2 }, { id: 'B8', n: '무지개 날개', r: 2 }, { id: 'B9', n: '별 요술봉', r: 1 },
  ];
  const RARITY = [{ n: '보통', c: '#3d9bff', w: 10 }, { n: '희귀', c: '#a674ff', w: 4 }, { n: '전설', c: '#ff9a3d', w: 1.2 }];
  const COST = 3;
  const IMG = {};
  PRIZES.forEach(p => { const im = new Image(); im.src = `../assets/prize${p.id[0]}-${p.id[1]}.png`; IMG[p.id] = im; });
  const bgImg = new Image(); bgImg.src = '../assets/claw-bg.jpg';

  // 화면 만들기
  const root = document.createElement('div');
  root.className = 'overlay claw-overlay';
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '행운의 인형뽑기');
  root.innerHTML = `
  <div class="cm">
    <div class="cm-top"><div class="cm-bulbs" aria-hidden="true"></div><div class="cm-title">행운의 뽑기</div><div class="cm-bulbs" aria-hidden="true"></div></div>
    <div class="cm-glass"><canvas class="cm-cv" aria-hidden="true"></canvas><div class="cm-msg" aria-live="polite"></div></div>
    <div class="cm-panel">
      <div class="cm-coin"><img class="ico" src="../assets/ui-coin.png" alt=""><b class="cm-coins">0</b><small>한 번 ${COST}개</small></div>
      <div class="cm-pad">
        <button class="btn round ico-left cm-l" aria-label="집게 왼쪽으로">◀</button>
        <button class="btn pink cm-go" aria-label="집게 내리기">뽑기!</button>
        <button class="btn round ico-right cm-r" aria-label="집게 오른쪽으로">▶</button>
      </div>
      <button class="btn gray small cm-exit">나가기</button>
    </div>
  </div>
  <div class="cm-reveal" hidden><div class="cm-rays"></div><div class="cm-card"><div class="cm-rar"></div><img alt=""><div class="cm-name"></div><button class="btn green cm-ok">보물함에 넣기!</button></div></div>`;
  const css = document.createElement('style');
  css.textContent = `
  .claw-overlay { padding: 8px; }
  .cm { width: min(560px, 100%); max-height: 98vh; display: flex; flex-direction: column; border-radius: 34px 34px 22px 22px; padding: 10px;
    background: linear-gradient(160deg, #ffb3d6, #ff7eb9 55%, #e8559c); border: 4px solid var(--ink);
    box-shadow: 0 10px 0 var(--ink), 0 30px 60px rgba(0,0,0,.4), inset 0 6px 0 rgba(255,255,255,.45); animation: popIn .35s cubic-bezier(.2,1.6,.4,1); }
  .cm-top { display: flex; align-items: center; gap: 8px; justify-content: center; padding: 4px 6px 10px; }
  .cm-title { font-family: 'Black Han Sans', 'Jua'; font-size: clamp(28px, 6vw, 40px); color: #fff; padding: 4px 22px; border-radius: 16px;
    background: linear-gradient(#6ee7ff, #2fb4e8); border: 3.5px solid var(--ink); box-shadow: 0 5px 0 var(--ink); text-shadow: 2px 2px 0 var(--ink), -2px 2px 0 var(--ink), 2px -2px 0 var(--ink), -2px -2px 0 var(--ink), 0 5px 0 var(--ink); white-space: nowrap; }
  .cm-bulbs { flex: 1; height: 16px; background: radial-gradient(circle, #fff6a8 0 5px, #ffcf3a 6px 7px, transparent 8px) 0 50% / 22px 16px repeat-x; animation: bulb .6s steps(2) infinite; }
  @keyframes bulb { 50% { filter: hue-rotate(160deg) brightness(1.2); } }
  .cm-glass { position: relative; border-radius: 20px; overflow: hidden; border: 4px solid var(--ink); background: #bfe9ff; box-shadow: inset 0 0 0 4px rgba(255,255,255,.6); }
  .cm-cv { display: block; width: 100%; aspect-ratio: 4 / 3; max-height: 52vh; }
  .cm-msg { position: absolute; left: 50%; top: 10px; transform: translateX(-50%); background: rgba(42,33,80,.85); color: #fff; padding: 4px 16px; border-radius: 999px; font-size: clamp(16px, 3vw, 20px); white-space: nowrap; }
  .cm-panel { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 10px; padding: 12px 4px 4px; }
  @media (max-width: 520px) { .cm-panel { grid-template-columns: auto 1fr; } .cm-exit { grid-column: 1 / -1; justify-self: center; } .cm-pad { gap: 6px; } }
  .cm-coin { display: flex; flex-direction: column; align-items: center; background: #fff; border: 3px solid var(--ink); border-radius: 18px; padding: 4px 10px; box-shadow: 0 4px 0 var(--ink); line-height: 1.1; }
  .cm-coin .ico { width: 34px; height: 34px; margin-top: -2px; }
  .cm-coin b { font-size: 26px; } .cm-coin small { font-size: 13px; opacity: .8; }
  .cm-pad { display: flex; gap: 10px; justify-content: center; align-items: center; }
  .cm-pad .round { width: clamp(60px, 15vw, 76px); font-size: 30px; }
  .cm-go { min-height: clamp(66px, 16vw, 84px); font-family: 'Black Han Sans','Jua'; font-size: clamp(26px, 6vw, 34px); padding: 6px 18px; }
  .cm-reveal { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 80; background: rgba(20,12,45,.6); }
  .cm-rays { position: absolute; width: 160vmax; height: 160vmax; background: repeating-conic-gradient(rgba(255,240,150,.35) 0 10deg, transparent 10deg 20deg); animation: spin 12s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .cm-card { position: relative; background: var(--paper); border: 4px solid var(--ink); border-radius: 30px; padding: 22px 26px; text-align: center; width: min(360px, 88vw);
    box-shadow: 0 10px 0 var(--ink), inset 0 0 0 6px #fff, inset 0 0 0 9px #ffe3b3; animation: popIn .5s cubic-bezier(.2,1.8,.4,1); }
  .cm-card img { width: 70%; aspect-ratio: 1; object-fit: contain; filter: drop-shadow(0 8px 6px rgba(0,0,0,.25)); animation: bob 1.6s ease-in-out infinite; }
  .cm-rar { display: inline-block; color: #fff; padding: 4px 20px; border-radius: 999px; border: 3px solid var(--ink); font-size: 22px; box-shadow: 0 4px 0 var(--ink); }
  .cm-name { font-family: 'Black Han Sans','Jua'; font-size: 34px; margin: 6px 0 12px; }
  `;
  document.head.appendChild(css);
  document.body.appendChild(root);
  const $ = s => root.querySelector(s);
  const cv = $('.cm-cv'), g = cv.getContext('2d');

  /* ---------- 상태 ---------- */
  // 좌표: 가로 100, 세로 75
  const FLOOR = 66, CHUTE = 17, TOP = 7;
  let M = null, api = null, raf = 0;
  const hold = { l: false, r: false };

  function pickPrize() {
    const tot = PRIZES.reduce((a, p) => a + RARITY[p.r].w, 0);
    let x = Math.random() * tot;
    for (const p of PRIZES) if ((x -= RARITY[p.r].w) < 0) return p;
    return PRIZES[0];
  }
  function fillPile() {
    const slots = [26, 37, 48, 59, 70, 81, 92];
    M.pile = [];
    slots.forEach((x, i) => M.pile.push({ p: pickPrize(), x: x + (Math.random() * 4 - 2), y: FLOOR, rot: (Math.random() - .5) * .5, s: 18, vy: 0 }));
    [31, 53, 75, 87].forEach(x => M.pile.push({ p: pickPrize(), x: x + (Math.random() * 4 - 2), y: FLOOR - 9, rot: (Math.random() - .5) * .6, s: 16, vy: 0 }));
  }
  function open(opts) {
    api = opts;
    M = { x: 50, y: TOP, open: 1, state: 'idle', held: null, t: 0, fall: null, sparks: [] };
    fillPile();
    root.classList.add('show');
    msg('◀ ▶ 로 집게를 옮기고 「뽑기!」');
    sync();
    $('.cm-go').focus();
    cancelAnimationFrame(raf);
    let last = performance.now();
    const loop = now => { const dt = Math.min(.04, (now - last) / 1000); last = now; try { step(dt); draw(); } catch (e) { console.error(e); } if (M) raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
  }
  function close() { root.classList.remove('show'); M = null; cancelAnimationFrame(raf); api && api.onClose && api.onClose(); }
  function msg(t) { $('.cm-msg').textContent = t; }
  function sync() {
    $('.cm-coins').textContent = api.coins();
    const can = M && M.state === 'idle';
    $('.cm-go').disabled = !can || api.coins() < COST;
    $('.cm-l').disabled = $('.cm-r').disabled = !can;
    if (can && api.coins() < COST) msg('동전이 모자라요! 수학 문을 열어 동전을 모아요');
  }
  function go() {
    if (!M || M.state !== 'idle' || api.coins() < COST) return;
    api.spend(COST); Kit.sfx.tap();
    M.state = 'down'; msg('내려간다~'); sync();
  }

  function step(dt) {
    M.t += dt;
    if (M.state === 'idle') {
      const d = (hold.r ? 1 : 0) - (hold.l ? 1 : 0);
      M.x = Math.max(CHUTE + 6, Math.min(94, M.x + d * dt * 32));
    } else if (M.state === 'down') {
      M.y += dt * 38;
      const target = Math.min(FLOOR - 14, lowest(M.x) - 12);
      if (M.y >= target) { M.y = target; M.state = 'grab'; M.tt = 0; Kit.sfx.land(); }
    } else if (M.state === 'grab') {
      M.tt += dt; M.open = Math.max(0, 1 - M.tt * 3);
      if (M.tt > .45) {
        // 집게 가운데에 가장 가까운 상품
        let best = null, bd = 99;
        M.pile.forEach(o => { const d = Math.abs(o.x - M.x) + Math.max(0, (M.y + 12) - o.y) * .05; if (Math.abs(o.y - (M.y + 12)) < 12 && d < bd) { bd = d; best = o; } });
        const r = best ? best.p.r : 0;
        const chance = !best ? 0 : bd < 3.5 ? [.95, .8, .6][r] : bd < 7 ? [.65, .45, .28][r] : 0;
        if (best && Math.random() < chance) { M.held = best; M.pile = M.pile.filter(o => o !== best); M.slip = bd >= 3.5 && Math.random() < .25; }
        M.state = 'up';
        msg(M.held ? '잡았다! 꽉 잡아~' : '앗, 헛손질!');
      }
    } else if (M.state === 'up') {
      M.y -= dt * 30;
      if (M.held) { M.held.x = M.x; M.held.y = M.y + 18; }
      if (M.held && M.slip && M.y < 30) { dropHeld('으앗, 미끄러졌어요!'); }
      if (M.y <= TOP) { M.y = TOP; M.state = 'home'; }
    } else if (M.state === 'home') {
      M.x -= dt * 34;
      const sway = Math.sin(M.t * 9) * 1.2;
      if (M.held) { M.held.x = M.x + sway; M.held.y = M.y + 18; }
      if (M.x <= CHUTE / 2 + 1) {
        M.x = CHUTE / 2 + 1;
        if (M.held) { M.fall = M.held; M.fall.vy = 0; M.held = null; M.open = 1; M.state = 'drop'; }
        else { M.open = 1; M.state = 'idle'; msg('다시 도전! ◀ ▶ 로 위치를 맞춰요'); sync(); }
      }
    } else if (M.state === 'drop') {
      M.fall.vy += dt * 200; M.fall.y += M.fall.vy * dt;
      if (M.fall.y > 90) { const prize = M.fall.p; M.fall = null; M.state = 'reveal'; reveal(prize); }
    }
    if (M.state !== 'grab' && M.state !== 'up' && M.state !== 'home' && M.state !== 'drop') M.open = Math.min(1, M.open + dt * 3);
    // 떨어진 상품 굴러 떨어지기
    M.pile.forEach(o => { const floor = restY(o); if (o.y < floor) { o.vy += dt * 220; o.y = Math.min(floor, o.y + o.vy * dt); if (o.y === floor) { o.vy = 0; } } });
    M.sparks = M.sparks.filter(s => (s.t -= dt) > 0);
    M.sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 60 * dt; });
  }
  function restY(o) {
    let y = FLOOR;
    M.pile.forEach(q => { if (q !== o && q.y > o.y && Math.abs(q.x - o.x) < 9) y = Math.min(y, q.y - 9); });
    return y;
  }
  function lowest(x) { let y = FLOOR; M.pile.forEach(o => { if (Math.abs(o.x - x) < 7) y = Math.min(y, o.y - 6); }); return y; }
  function dropHeld(t) {
    const o = M.held; M.held = null; o.vy = 0; o.x = Math.max(CHUTE + 8, o.x); M.pile.push(o); M.open = 1; msg(t); Kit.sfx.bad();
  }
  function reveal(p) {
    api.win(p);
    Kit.sfx.win();
    const R = RARITY[p.r];
    const rv = $('.cm-reveal'); rv.hidden = false;
    rv.querySelector('img').src = IMG[p.id].src;
    rv.querySelector('.cm-name').textContent = p.n;
    const rar = rv.querySelector('.cm-rar'); rar.textContent = R.n + (p.r === 2 ? ' ✦' : ''); rar.style.background = R.c;
    Kit.speak(`${p.n}을 뽑았어요!`);
    rv.querySelector('.cm-ok').focus();
    for (let i = 0; i < 30; i++) M && M.sparks.push({ x: 8, y: 70, vx: Math.random() * 60 - 10, vy: -Math.random() * 70, t: 1.2, c: R.c });
  }
  $('.cm-ok').onclick = () => {
    $('.cm-reveal').hidden = true;
    if (!M) return;
    M.pile.push({ p: pickPrize(), x: 30 + Math.random() * 60, y: 10, rot: (Math.random() - .5) * .5, s: 18, vy: 0 });
    M.state = 'idle'; M.open = 1; msg('또 해 볼까요?'); sync();
  };

  /* ---------- 그리기 ---------- */
  function draw() {
    const f = Kit.fitCanvas(cv), W = f.w, H = f.h, u = W / 100;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (bgImg.complete && bgImg.naturalWidth) {
      const sc = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
      g.drawImage(bgImg, (W - bgImg.naturalWidth * sc) / 2, (H - bgImg.naturalHeight * sc) / 2, bgImg.naturalWidth * sc, bgImg.naturalHeight * sc);
    } else { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffe3f1'); gr.addColorStop(1, '#bfe9ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.setTransform(u, 0, 0, u, 0, 0);
    // 바닥 쿠션
    g.fillStyle = 'rgba(120,190,255,.55)'; g.fillRect(0, FLOOR + 5, 100, 20);
    // 상품
    const drawP = o => { const im = IMG[o.p.id]; g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); if (im.complete && im.naturalWidth) { const k = o.s / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k + 6, im.naturalWidth * k, im.naturalHeight * k); } g.restore(); };
    [...M.pile].sort((a, b) => a.y - b.y).forEach(drawP);
    // 전설 상품 반짝
    M.pile.forEach(o => { if (o.p.r === 2) { const a = (Math.sin(M.t * 5 + o.x) + 1) / 2; g.fillStyle = `rgba(255,240,150,${a})`; star(o.x + 5, o.y - 12, 1.8); } });
    // 상품 나오는 칸
    g.fillStyle = 'rgba(255,255,255,.35)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = .6;
    g.fillRect(0, 40, CHUTE, 40); g.strokeRect(.3, 40, CHUTE - .3, 40);
    g.fillStyle = '#2a2150'; g.font = '3.2px Jua'; g.textAlign = 'center'; g.fillText('나오는 곳', CHUTE / 2, 45);
    // 레일
    g.fillStyle = '#b9c3d6'; g.fillRect(2, 2.4, 96, 2.4); g.fillStyle = '#fff'; g.fillRect(2, 2.4, 96, .6);
    // 조준선
    if (M.state === 'idle') { g.setLineDash([1.2, 1.2]); g.strokeStyle = 'rgba(255,80,120,.75)'; g.lineWidth = .5; g.beginPath(); g.moveTo(M.x, M.y + 14); g.lineTo(M.x, FLOOR); g.stroke(); g.setLineDash([]); }
    if (M.held) drawP(M.held);
    if (M.fall) drawP(M.fall);
    drawClaw(M.x, M.y, M.open);
    M.sparks.forEach(s => { g.fillStyle = s.c; star(s.x, s.y, 1.4); });
  }
  function star(x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
  function drawClaw(x, y, open) {
    g.strokeStyle = '#5b6378'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, y); g.stroke();
    // 위쪽 수레
    const met = g.createLinearGradient(x - 5, 0, x + 5, 0); met.addColorStop(0, '#8d97ad'); met.addColorStop(.5, '#f4f6fb'); met.addColorStop(1, '#7a839a');
    g.fillStyle = met; g.strokeStyle = '#2a2150'; g.lineWidth = .5;
    Kit.rr(g, x - 4.5, 1.6, 9, 4, 1.2); g.fill(); g.stroke();
    // 몸통
    const gold = g.createLinearGradient(x - 5, 0, x + 5, 0); gold.addColorStop(0, '#d69a10'); gold.addColorStop(.45, '#ffe27a'); gold.addColorStop(1, '#c48700');
    g.fillStyle = gold; Kit.rr(g, x - 4.2, y, 8.4, 5, 2); g.fill(); g.stroke();
    g.fillStyle = '#ff5a7a'; g.beginPath(); g.arc(x, y + 2.5, 1.1, 0, 7); g.fill();
    // 집게 다리 3개
    const ang = .15 + open * .55;
    [-1, 1, 0].forEach(s => {
      g.save(); g.translate(x + s * 3, y + 4.6); g.rotate(s === 0 ? 0 : s * ang);
      g.strokeStyle = '#2a2150'; g.lineWidth = 1.9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 6); g.lineTo(-s * 2.6, 9.5); g.stroke();
      g.strokeStyle = s === 0 ? '#e8b730' : '#ffd84a'; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 6); g.lineTo(-s * 2.6, 9.5); g.stroke();
      g.restore();
    });
  }

  /* ---------- 조작 ---------- */
  function holdBtn(btn, k) {
    const on = e => { e.preventDefault(); hold[k] = true; btn.classList.add('pressed'); };
    const off = () => { hold[k] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('pointerdown', on);
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, off));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  }
  holdBtn($('.cm-l'), 'l'); holdBtn($('.cm-r'), 'r');
  $('.cm-go').onclick = go;
  $('.cm-exit').onclick = () => { if (M && (M.state === 'idle' || M.state === 'reveal')) close(); };
  window.addEventListener('keydown', e => {
    if (!M) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { hold.l = true; e.preventDefault(); }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') { hold.r = true; e.preventDefault(); }
    if ((e.code === 'Space' || e.code === 'ArrowDown') && $('.cm-reveal').hidden) { e.preventDefault(); go(); }
    if (e.code === 'Escape' && M.state === 'idle') close();
  });
  window.addEventListener('keyup', e => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') hold.l = false; if (e.code === 'ArrowRight' || e.code === 'KeyD') hold.r = false; });

  window.Claw = { open, close, PRIZES, RARITY, IMG, get busy() { return !!M; } };
})();
