/* QR 코드 창: 태블릿·휴대폰으로 바로 들어오도록 */
(function () {
  'use strict';
  const BASE = 'https://math-kids-games.vercel.app/';
  // 이 사이트의 첫 화면 주소(내 컴퓨터에서 열어도 같은 곳으로)
  const HOME = ((document.currentScript && document.currentScript.src) || BASE).replace(/shared\/qr\.js.*$/, '');
  const ALL = [
    { path: '', name: '수학 게임 3총사', sub: '세 게임 모두' },
    { path: 'lava/', name: '용암 타워 탈출', sub: '더하기·빼기' },
    { path: 'jump/', name: '더하기 점프 타워', sub: '더하기' },
    { path: 'gugu/', name: '구구몬 대모험', sub: '구구단' },
  ];
  const css = document.createElement('style');
  css.textContent = `
  .qr-ov { position: fixed; inset: 0; z-index: 120; display: none; align-items: center; justify-content: center; padding: 14px;
    background: radial-gradient(circle at 50% 40%, rgba(60,40,120,.5), rgba(20,12,45,.8)); }
  .qr-ov.show { display: flex; animation: fadeIn .2s; }
  .qr-box { background: #fffaf0; border: 4px solid #2a2150; border-radius: 30px; box-shadow: 0 10px 0 #2a2150; padding: 18px 20px 20px; width: min(760px, 100%);
    max-height: 96vh; overflow: auto; text-align: center; animation: popIn .3s cubic-bezier(.2,1.6,.4,1); }
  .qr-box h2 { font-family: 'Black Han Sans','Jua',sans-serif; font-size: clamp(26px, 5vw, 38px); margin: 0 0 4px; color: #2a2150; }
  .qr-box p { margin: 0 0 12px; font-size: 18px; }
  .qr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
  .qr-card { background: #fff; border: 3px solid #2a2150; border-radius: 20px; padding: 10px; box-shadow: 0 4px 0 #2a2150; cursor: pointer; font: inherit; color: #2a2150; }
  .qr-card:hover, .qr-card:focus-visible { outline: 4px solid #3d9bff; outline-offset: 2px; }
  .qr-card svg { width: 100%; height: auto; display: block; }
  .qr-card b { display: block; font-size: 19px; font-weight: normal; margin-top: 4px; }
  .qr-card small { font-size: 14px; opacity: .7; }
  .qr-big { display: block; border-radius: 12px; }
  .qr-big:hover, .qr-big:focus-visible { outline: 5px solid #3d9bff; outline-offset: 4px; }
  .qr-url { color: inherit; text-decoration: none; }
  .qr-big svg { width: min(70vh, 82vw, 520px); height: auto; display: block; margin: 0 auto; }
  .qr-url { font-size: clamp(16px, 2.6vw, 22px); word-break: break-all; background: #fff3cf; border-radius: 12px; padding: 6px 12px; display: inline-block; margin: 10px 0 4px; }
  .qr-home { display: inline-flex; align-items: center; gap: 16px; background: #fff; border: 4px solid #2a2150; border-radius: 26px; box-shadow: 0 7px 0 #2a2150; padding: 12px 22px 12px 12px; cursor: pointer; font: inherit; color: #2a2150; text-align: left; }
  .qr-home:hover, .qr-home:focus-visible { outline: 5px solid #ffe14d; outline-offset: 3px; }
  .qr-home svg { width: clamp(110px, 18vw, 150px); height: auto; display: block; }
  .qr-home b { display: block; font-family: 'Black Han Sans','Jua',sans-serif; font-size: clamp(22px, 3.4vw, 30px); font-weight: normal; }
  .qr-home span { display: block; font-size: clamp(15px, 2.2vw, 19px); line-height: 1.4; }
  .qr-home small { display: inline-block; margin-top: 6px; background: #fff3cf; border-radius: 10px; padding: 2px 10px; font-size: 15px; }
  .qr-row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 14px; }
  `;
  document.head.appendChild(css);
  const ov = document.createElement('div');
  ov.className = 'qr-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'QR 코드');
  ov.innerHTML = '<div class="qr-box"></div>';
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('show')) close(); });
  const box = ov.querySelector('.qr-box');
  let lastFocus = null;

  function svg(url) {
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
  }
  function mount() { if (!ov.parentNode) document.body.appendChild(ov); }
  function close() { ov.classList.remove('show'); lastFocus && lastFocus.focus && lastFocus.focus(); }
  function showOne(item, withBack) {
    mount();
    const url = BASE + item.path;
    box.innerHTML = `<h2>${item.name}</h2><p>카메라로 찍거나, QR을 누르면 게임 3총사 첫 화면으로 가요!</p>
      <a class="qr-big" href="${HOME + item.path}" aria-label="${item.name} 페이지로 들어가기" title="누르면 들어가요">${svg(url)}</a><a class="qr-url" href="${HOME + item.path}">${url.replace('https://', '')}</a>
      <div class="qr-row">${withBack ? '<button class="btn blue small" data-back>◀ 모두 보기</button>' : ''}<a class="btn blue" href="${HOME + item.path}">${item.path ? '들어가기' : '첫 화면으로 가기'}</a><button class="btn green" data-close>닫기</button></div>`;
    box.querySelector('[data-close]').onclick = close;
    const b = box.querySelector('[data-back]'); if (b) b.onclick = showAll;
    ov.classList.add('show'); box.querySelector('[data-close]').focus();
  }
  function showAll() {
    mount();
    box.innerHTML = `<h2>QR 코드로 들어오기</h2><p>카메라로 찍어요. 누르면 크게 보여요.</p><div class="qr-grid"></div>
      <div class="qr-row"><button class="btn green" data-close>닫기</button></div>`;
    const grid = box.querySelector('.qr-grid');
    ALL.forEach(it => {
      const c = document.createElement('button'); c.className = 'qr-card';
      c.innerHTML = `${svg(BASE + it.path)}<b>${it.name}</b><small>${it.sub}</small>`;
      c.setAttribute('aria-label', `${it.name} QR 코드 크게 보기`);
      c.onclick = () => showOne(it, true);
      grid.appendChild(c);
    });
    box.querySelector('[data-close]').onclick = close;
    ov.classList.add('show'); box.querySelector('[data-close]').focus();
  }
  // 버튼 만들기: QR.button(부모, 'lava/') 또는 QR.button(부모) = 모두 보기
  function button(parent, path, cls = 'btn white small') {
    const b = document.createElement('button');
    b.className = cls;
    b.innerHTML = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" style="width:26px;height:26px"><g fill="#2a2150"><rect x="2" y="2" width="8" height="8" rx="1.5"/><rect x="14" y="2" width="8" height="8" rx="1.5"/><rect x="2" y="14" width="8" height="8" rx="1.5"/><rect x="14" y="14" width="3" height="3"/><rect x="19" y="14" width="3" height="3"/><rect x="14" y="19" width="3" height="3"/><rect x="19" y="19" width="3" height="3"/></g><g fill="#fff"><rect x="4.5" y="4.5" width="3" height="3"/><rect x="16.5" y="4.5" width="3" height="3"/><rect x="4.5" y="16.5" width="3" height="3"/></g></svg>QR`;
    b.setAttribute('aria-label', 'QR 코드 보기');
    // 모든 QR 버튼은 공동 첫 화면(랜딩) QR 하나를 보여 줘요
    b.onclick = () => { lastFocus = b; showOne(ALL[0], false); };
    parent.appendChild(b);
    return b;
  }
  // 첫 화면에 바로 보이는 공동 QR 카드
  function card(parent) {
    const b = document.createElement('button');
    b.className = 'qr-home'; b.setAttribute('aria-label', '공동 QR 코드 크게 보기');
    b.innerHTML = `${svg(BASE)}<div><b>모두 이 QR로 들어와요!</b><span>태블릿·휴대폰 카메라로 찍으면<br>게임 3총사 첫 화면이 열려요.</span><small>${BASE.replace('https://', '')} · 누르면 크게</small></div>`;
    b.onclick = () => { lastFocus = b; showOne(ALL[0], false); };
    parent.appendChild(b);
    return b;
  }
  window.QR = { card, showAll, showOne: p => showOne(ALL.find(a => a.path === p) || ALL[0], false), button, close };
})();
