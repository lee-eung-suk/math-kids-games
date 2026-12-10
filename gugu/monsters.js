/* 구구몬 152마리: 모두 이 게임만의 오리지널 몬스터 (코드로 그림) */
(function () {
  const TYPES = [
    { k: 'fire', n: '불꽃', syl: '불', c: ['#ff7a45', '#d8432a', '#ffd1b0', '#ffd23f'] },
    { k: 'water', n: '물', syl: '물', c: ['#4aa8ff', '#2a6fd1', '#cdeaff', '#7ff0ff'] },
    { k: 'grass', n: '풀', syl: '풀', c: ['#5fcf6a', '#2f9a45', '#d4f7cc', '#ff8fb8'] },
    { k: 'elec', n: '번개', syl: '찌릿', c: ['#ffd84a', '#d9a400', '#fff5c0', '#4a4a8a'] },
    { k: 'ice', n: '얼음', syl: '얼', c: ['#8fe3f5', '#4fb0d1', '#eefcff', '#b49cff'] },
    { k: 'earth', n: '땅', syl: '흙', c: ['#c98f5a', '#8a5a30', '#f0dcc0', '#6b8f3a'] },
    { k: 'wind', n: '바람', syl: '휘', c: ['#9ef0d0', '#3fb08a', '#effff8', '#7ad0ff'] },
    { k: 'star', n: '별', syl: '별', c: ['#e79bff', '#a85ad1', '#f9e2ff', '#ffe14d'] },
  ];
  const A = ['뽀', '꼬', '몽', '토', '파', '루', '미', '보', '차', '두', '코', '나', '포', '쿠', '리', '모', '타', '피'];
  const B = ['링', '롱', '콩', '통', '봉', '랑', '둥', '삐'];
  const LINES = 49;
  const MONS = [null]; // 1번부터
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  for (let L = 0; L < LINES; L++) {
    const t = L % 8, k = (L / 8) | 0;
    const r = rng(L * 7919 + 13);
    const a = A[(k * 5 + t * 2) % A.length], b = B[(L * 3) % B.length];
    const look = { body: (r() * 4) | 0, ears: (r() * 5) | 0, tail: (r() * 4) | 0, eyes: (r() * 3) | 0, pat: (r() * 3) | 0, wide: .9 + r() * .25 };
    const ty = TYPES[t];
    const names = [ty.syl + a, ty.syl + a + b, ty.syl + a + b + '킹'];
    for (let s = 0; s < 3; s++) MONS.push({ id: MONS.length, line: L, stage: s, type: t, name: names[s], look });
  }
  MONS.push({ id: 148, line: 49, stage: 0, type: 7, name: '황금구구', look: { body: 0, ears: 3, tail: 2, eyes: 2, pat: 1, wide: 1 }, special: 'gold', single: true });
  MONS.push({ id: 149, line: 50, stage: 0, type: 6, name: '무지개몽', look: { body: 1, ears: 1, tail: 1, eyes: 2, pat: 2, wide: 1 }, special: 'rainbow', single: true });
  MONS.push({ id: 150, type: 3, name: '볼트리온', legend: 'thunder', img: 'leg-thunder.png', stage: 2 });
  MONS.push({ id: 151, type: 0, name: '플레이온', legend: 'fire', img: 'leg-fire.png', stage: 2 });
  MONS.push({ id: 152, type: 4, name: '프로스티아', legend: 'ice', img: 'leg-ice.png', stage: 2 });

  /* 드래곤 3계통 (제미나이 그림, 진화 3단계) + 전설의 드래곤 */
  const DRAGONS = [
    ['fire', 0, ['불꼬미', '불꽃드라', '블레이즈드래곤']],
    ['ice', 4, ['얼음꼬미', '프로스드라', '크리스탈드래곤']],
    ['leaf', 2, ['새싹꼬미', '잎새드라', '포레스트드래곤']],
  ];
  DRAGONS.forEach(([k, t, nm], li) => nm.forEach((n, s) => MONS.push({ id: MONS.length, line: 60 + li, stage: s, type: t, name: n, dragon: k, img: `drg-${k}${s + 1}.png` })));
  MONS.push({ id: MONS.length, type: 7, name: '무지개 구구드래곤', legend: 'dragon', dragon: 'legend', img: 'drg-legend.png', stage: 2 });

  const LEG_IMG = {}, IMGS = {};
  ['thunder', 'fire', 'ice'].forEach(k => { const im = new Image(); im.src = `../assets/leg-${k}.png`; LEG_IMG[k] = im; });
  MONS.forEach(m => { if (m && m.img && !IMGS[m.img]) { const im = new Image(); im.src = `../assets/${m.img}`; IMGS[m.img] = im; } });
  const DRG_H = [.72, .95, 1.18]; // 드래곤 단계별 키

  /* -------- 그리기 -------- */
  function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }

  /** g: ctx, m: 몬스터, x,y: 발 위치, size: 키(px), o: {flip, mega, t, silhouette} */
  function draw(g, m, x, y, size, o = {}) {
    if (!m) return;
    const t = o.t || 0;
    g.save();
    g.translate(x, y);
    if (o.flip) g.scale(-1, 1);
    if (m.img) {
      // 그림 몬스터 (전설·드래곤). 드래곤 그림은 왼쪽을 보고 있어서 한 번 더 뒤집어요
      if (m.dragon && !m.legend) g.scale(-1, 1);
      const im = IMGS[m.img];
      const bob = Math.sin(t * 2.5) * size * .03;
      const h = size * (m.dragon && !m.legend ? DRG_H[m.stage] : 1.15);
      if (o.mega) {
        const gl = g.createRadialGradient(0, -h * .5, 10, 0, -h * .5, h * .75);
        gl.addColorStop(0, 'rgba(255,240,120,0)'); gl.addColorStop(.6, 'rgba(255,200,60,.4)'); gl.addColorStop(1, 'rgba(255,120,200,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(0, -h * .5, h * .75, 0, 7); g.fill();
      }
      if (im && im.complete && im.naturalWidth) {
        const w = im.naturalWidth / im.naturalHeight * h;
        g.drawImage(im, -w / 2, -h + bob, w, h);
      } else { g.font = `${size * .8}px sans-serif`; g.textAlign = 'center'; g.fillText(m.dragon ? '🐉' : { thunder: '⚡', fire: '🔥', ice: '❄️' }[m.legend], 0, -size * .2); }
      if (o.acc || o.mega) {
        if (o.flip) g.scale(-1, 1);
        if (m.dragon && !m.legend) g.scale(-1, 1);
        g.font = `${size * .26}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.fillText(o.acc || '👑', 0, -h * .86 + bob);
      }
      g.restore(); return;
    }
    const ty = TYPES[m.type];
    let [main, dark, light, acc] = ty.c;
    if (m.special === 'gold') { main = '#ffd23f'; dark = '#c99400'; light = '#fff3b0'; acc = '#ff7a45'; }
    const sc = [.72, .88, 1][m.stage] * size / 100;
    g.scale(sc, sc);
    const L = m.look, st = m.stage, mega = !!o.mega;
    const bw = 40 * L.wide * (L.body === 2 ? 1.2 : 1), bh = L.body === 1 ? 48 : L.body === 2 ? 36 : 42;
    const cy = -bh - 6 + Math.sin(t * 3) * 1.5;
    if (m.special === 'rainbow') { const gr = g.createLinearGradient(-bw, cy - bh, bw, cy + bh); ['#ff6b6b', '#ffd23f', '#5fcf6a', '#4aa8ff', '#b47bff'].forEach((c, i) => gr.addColorStop(i / 4, c)); main = gr; }

    // 메가: 빛나는 기운
    if (mega) {
      const gl = g.createRadialGradient(0, cy, 10, 0, cy, 90);
      gl.addColorStop(0, 'rgba(255,240,120,.0)'); gl.addColorStop(.6, 'rgba(255,200,60,.35)'); gl.addColorStop(1, 'rgba(255,120,200,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, cy, 90, 0, 7); g.fill();
      for (let i = 0; i < 8; i++) { const a = t * 1.5 + i * Math.PI / 4; g.fillStyle = '#fff6a0'; ell(g, Math.cos(a) * 70, cy + Math.sin(a) * 55, 3, 3); g.fill(); }
    }
    g.lineWidth = 3; g.strokeStyle = dark; g.lineJoin = 'round';

    // 날개 (3단계, 바람형)
    if (st === 2 || (L.tail === 3 && st >= 1) || m.type === 6) {
      g.fillStyle = mega ? '#fff3b0' : light;
      [-1, 1].forEach(s => { g.save(); g.translate(s * bw * .8, cy - 6); g.rotate(s * (-.5 + Math.sin(t * 6) * .15)); ell(g, s * 18, -6, 22 + st * 4, 11); g.fill(); g.stroke(); g.restore(); });
    }
    // 꼬리
    g.fillStyle = acc;
    if (L.tail === 0) { g.beginPath(); g.moveTo(-bw * .8, cy + 12); g.quadraticCurveTo(-bw * 1.6, cy - 10 + Math.sin(t * 4) * 5, -bw * 1.3, cy - 30); g.quadraticCurveTo(-bw * 1.2, cy, -bw * .7, cy + 2); g.fill(); g.stroke(); }
    else if (L.tail === 1) { g.fillStyle = m.type === 0 ? '#ffd23f' : acc; g.beginPath(); g.moveTo(-bw * .7, cy + 10); g.lineTo(-bw * 1.5, cy - 14 + Math.sin(t * 8) * 4); g.lineTo(-bw * 1.2, cy + 2); g.lineTo(-bw * 1.6, cy + 10); g.closePath(); g.fill(); g.stroke(); }
    else if (L.tail === 2) { ell(g, -bw * 1.05, cy + 8, 14, 10, -.4); g.fill(); g.stroke(); }

    // 발
    g.fillStyle = dark; ell(g, -bw * .45, -7, 13, 8); g.fill(); ell(g, bw * .45, -7, 13, 8); g.fill();
    // 몸
    g.fillStyle = main;
    if (L.body === 3) { g.beginPath(); g.moveTo(0, cy - bh); g.bezierCurveTo(bw * .9, cy - bh, bw * 1.15, cy + bh * .9, 0, cy + bh * .9 + 4); g.bezierCurveTo(-bw * 1.15, cy + bh * .9, -bw * .9, cy - bh, 0, cy - bh); g.fill(); g.stroke(); }
    else { ell(g, 0, cy, bw, bh); g.fill(); g.stroke(); }
    // 배
    g.fillStyle = light; ell(g, 0, cy + bh * .35, bw * .58, bh * .5); g.fill();
    // 무늬
    g.fillStyle = dark; g.globalAlpha = .35;
    if (L.pat === 1) { [-1, 1].forEach(s => { ell(g, s * bw * .7, cy - bh * .2, 6, 9, s * .3); g.fill(); }); }
    else if (L.pat === 2) { for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 12 - 4, cy - bh + 2); g.lineTo(i * 12 + 4, cy - bh + 2); g.lineTo(i * 12, cy - bh + 14); g.fill(); } }
    g.globalAlpha = 1;

    // 2단계 이상: 팔
    if (st >= 1) { g.fillStyle = main; [-1, 1].forEach(s => { ell(g, s * bw * .95, cy + 8, 9, 13, s * .6); g.fill(); g.stroke(); }); }

    // 귀
    const hy = cy - bh * .72;
    g.fillStyle = main;
    if (L.ears === 1) { [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * bw * .25, hy); g.lineTo(s * bw * .65, hy - 30 - st * 4); g.lineTo(s * bw * .75, hy + 8); g.fill(); g.stroke(); }); }
    else if (L.ears === 2) { [-1, 1].forEach(s => { ell(g, s * bw * .38, hy - 26 - st * 3, 8, 26 + st * 3, s * .15); g.fill(); g.stroke(); g.fillStyle = acc; ell(g, s * bw * .38, hy - 26 - st * 3, 4, 18, s * .15); g.fill(); g.fillStyle = main; }); }
    else if (L.ears === 3) { [-1, 1].forEach(s => { ell(g, s * bw * .62, hy - 4, 12, 12); g.fill(); g.stroke(); }); }
    else if (L.ears === 4 || st === 2) { g.fillStyle = light; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * bw * .3, hy + 4); g.quadraticCurveTo(s * bw * .7, hy - 30, s * bw * .5, hy - 38 - st * 6); g.quadraticCurveTo(s * bw * .45, hy - 14, s * bw * .1, hy + 4); g.fill(); g.stroke(); }); }

    // 속성 장식
    g.fillStyle = acc;
    const topY = cy - bh;
    if (m.type === 0) { g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-8, topY + 4); g.quadraticCurveTo(-10, topY - 18, 0, topY - 26 - Math.sin(t * 9) * 4); g.quadraticCurveTo(10, topY - 18, 8, topY + 4); g.fill(); g.fillStyle = '#ff5a1f'; ell(g, 0, topY - 6, 4, 8); g.fill(); }
    else if (m.type === 1) { g.beginPath(); g.moveTo(-6, topY + 3); g.quadraticCurveTo(0, topY - 22, 14, topY - 14); g.quadraticCurveTo(6, topY - 4, 6, topY + 3); g.fill(); g.stroke(); }
    else if (m.type === 2) { g.fillStyle = '#3fbf55'; [-1, 1].forEach(s => { ell(g, s * 9, topY - 10, 6, 13, s * .7); g.fill(); g.stroke(); }); g.fillStyle = acc; ell(g, 0, topY - 4, 5, 5); g.fill(); }
    else if (m.type === 3) { g.fillStyle = '#ffe14d'; g.strokeStyle = '#4a4a8a'; g.beginPath(); g.moveTo(2, topY + 2); g.lineTo(-8, topY - 14); g.lineTo(2, topY - 12); g.lineTo(-4, topY - 30); g.lineTo(12, topY - 8); g.lineTo(4, topY - 10); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = dark; }
    else if (m.type === 4) { g.fillStyle = '#e8fbff'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 10 - 5, topY + 4); g.lineTo(i * 10, topY - 16 - (i === 0 ? 8 : 0)); g.lineTo(i * 10 + 5, topY + 4); g.fill(); g.stroke(); } }
    else if (m.type === 5) { g.fillStyle = '#8a6a50'; [-1, 0, 1].forEach(i => { ell(g, i * 14, topY + 2, 7, 6); g.fill(); g.stroke(); }); }
    else if (m.type === 6) { g.fillStyle = '#fff'; [-1, 1].forEach(s => { ell(g, s * 6, topY - 8, 4, 12, s * .5); g.fill(); g.stroke(); }); }
    else if (m.type === 7) { star(g, 0, cy - bh * .45, 7, '#ffe14d'); }

    // 얼굴
    const ey = cy - bh * .2, ex = bw * .32;
    if (L.eyes === 1) { g.strokeStyle = '#2b2340'; g.lineWidth = 3.5; [-1, 1].forEach(s => { g.beginPath(); g.arc(s * ex, ey, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }); }
    else {
      const blink = (Math.sin(t * 1.3 + m.id) > .97) ? .15 : 1;
      [-1, 1].forEach(s => {
        g.fillStyle = '#2b2340'; ell(g, s * ex, ey, 7 + (L.eyes === 2 ? 2 : 0), (9 + (L.eyes === 2 ? 2 : 0)) * blink); g.fill();
        g.fillStyle = '#fff'; ell(g, s * ex + 2.5, ey - 3 * blink, 2.6, 2.6 * blink); g.fill();
        if (L.eyes === 2) { ell(g, s * ex - 2, ey + 3 * blink, 1.4, 1.4 * blink); g.fill(); }
      });
      if (st === 2) { g.strokeStyle = '#2b2340'; g.lineWidth = 3; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * (ex + 9), ey - 14); g.lineTo(s * (ex - 6), ey - 10); g.stroke(); }); }
    }
    g.fillStyle = 'rgba(255,110,130,.45)'; ell(g, -ex - 9, ey + 9, 6, 4); g.fill(); ell(g, ex + 9, ey + 9, 6, 4); g.fill();
    g.strokeStyle = '#2b2340'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, ey + 7, 5, .15 * Math.PI, .85 * Math.PI); g.stroke();
    if (st >= 1) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-5, ey + 9); g.lineTo(-2, ey + 14); g.lineTo(0, ey + 10); g.fill(); }

    // 메가: 황금 왕관과 띠
    if (mega) {
      g.fillStyle = '#ffd23f'; g.strokeStyle = '#b07800'; g.lineWidth = 2.5;
      const cyy = topY - (m.type === 0 ? 30 : 16);
      g.beginPath(); g.moveTo(-18, cyy + 10); g.lineTo(-18, cyy - 6); g.lineTo(-9, cyy + 2); g.lineTo(0, cyy - 12); g.lineTo(9, cyy + 2); g.lineTo(18, cyy - 6); g.lineTo(18, cyy + 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ff4d8d'; ell(g, 0, cyy + 2, 3.5, 3.5); g.fill();
      g.fillStyle = 'rgba(255,210,63,.9)'; g.fillRect(-bw * .85, cy + bh * .5, bw * 1.7, 6);
      star(g, 0, cy + bh * .5 + 3, 6, '#fff');
    }
    // 꾸미기 소품 (머리 위)
    if (o.acc) {
      if (o.flip) g.scale(-1, 1);
      g.font = '34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(o.acc, 0, topY - (mega ? 22 : 4));
    }
    g.restore();
  }
  function star(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

  /** 실루엣(아직 못 만난 몬스터) */
  function drawTo(canvas, m, o = {}) {
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    const fit = m.legend ? .8 : m.dragon ? .8 / DRG_H[m.stage] : .72 / [.72, .88, 1][m.stage];
    draw(g, m, canvas.width / 2, canvas.height * .94, canvas.height * fit, o);
    if (o.silhouette) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a3350'; g.fillRect(0, 0, canvas.width, canvas.height); g.globalCompositeOperation = 'source-over'; }
  }

  window.Mons = { TYPES, MONS, draw, drawTo, LINES, LEG_IMG, DRAGONS,
    dragonIds: MONS.filter(m => m && m.dragon && !m.legend).map(m => m.id),
    evolveTo(m) { return (m && !m.single && !m.legend && m.stage < 2) ? MONS[m.id + 1] : null; } };
})();
