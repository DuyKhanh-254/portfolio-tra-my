(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
  /* tuyết rơi */
  const c = $('#snow'), g = c.getContext('2d');
  let W = 0, H = 0, flakes = [], last = 0;
  function size() {
    W = innerWidth; H = innerHeight;
    const d = Math.min(devicePixelRatio || 1, 1.5);
    c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    flakes = Array.from({ length: Math.min(70, W / 18) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.2, p: Math.random() * 7 }));
  }
  function fall(now) {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (document.querySelector('dialog[open]')) return requestAnimationFrame(fall);
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (const f of flakes) {
      f.y += (12 + f.r * 12) * dt; f.x += Math.sin(now / 1400 + f.p) * 12 * dt;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
    }
    requestAnimationFrame(fall);
  }
  if (!calm) { size(); addEventListener('resize', size); requestAnimationFrame(fall); }

  /* mục đang xem */
  const links = $$('body > nav a');
  const onScroll = () => {
    let active = '';
    links.forEach((a) => { if ($(a.getAttribute('href')).getBoundingClientRect().top < innerHeight * 0.45) active = a.getAttribute('href'); }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) active = '#lien-he';
    links.forEach((a) => (a.getAttribute('href') === active ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* nắp hộp quà */
  const lid = $('#lid'), tray = $('#tray');
  tray.inert = true;
  lid.addEventListener('click', () => {
    lid.classList.add('off');
    tray.inert = false;
    $('#openAll').hidden = false;
    setTimeout(() => { lid.hidden = true; $('.blind').focus({ preventScroll: true }); }, calm ? 0 : 850);
  });

  /* chữ cắt dán, mép giấy xé, sticker kéo được (theo mẫu) */
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const F = ['Cut', 'Block', 'Round', 'Serif9', 'Hand'];
  const C = [['#ffd23f', '#1d1b2e'], ['#fff', '#d92b3a'], ['#d92b3a', '#fff'], ['#8fd9a8', '#1d1b2e'], ['#ff9cbf', '#1d1b2e'], ['#1d1b2e', '#ffd23f'], ['#f1e4c4', '#1c62b8'], ['#f36b1c', '#fff']];
  let k = 0;
  const letters = (w) => `<span>${[...w].map((ch) => {
    const [bg, ink] = C[k % 8], vi = /[^A-Z]/.test(ch), f = vi ? (k % 2 ? 'Hand' : 'Cut') : F[k % 4];
    k++;
    const q = () => rnd() * 9;
    return `<i class="crum" aria-hidden="true" style="background-color:${bg};color:${ink};font-family:${f},Cut,sans-serif;rotate:${rnd() * 14 - 7}deg;translate:0 ${rnd() * 12 - 6}%;background-position:${rnd() * 100}% ${rnd() * 100}%;background-size:420px;clip-path:polygon(${q()}% ${q()}%,${40 + q()}% ${q() / 2}%,${100 - q()}% ${q()}%,${100 - q() / 2}% ${50 + q()}%,${100 - q()}% ${100 - q()}%,${50 + q()}% ${100 - q() / 2}%,${q()}% ${100 - q()}%,${q() / 2}% ${45 + q()}%)"><b style="font-weight:400;font-size:${f === 'Block' || f === 'Round' ? 0.74 : 0.9}em">${ch}</b></i>`;
  }).join('')}</span>`;
  $('#name').innerHTML = letters('TRÀ') + letters('MY');
  k = 3;
  $('#thanks').innerHTML = letters('CẢM') + letters('ƠN!');
  $$('.torn').forEach((e) => {
    const p = [];
    for (let x = 0; x <= 100; x += 2.5) p.push(`${x}% ${rnd() * 7}px`);
    for (let y = 8; y <= 92; y += 7) p.push(`calc(100% - ${rnd() * 8}px) ${y}%`);
    for (let x = 100; x >= 0; x -= 2.5) p.push(`${x}% calc(100% - ${rnd() * 7}px)`);
    e.style.clipPath = `polygon(${p})`;
  });
  $$('.stk').forEach((s) => {
    let x = 0, y = 0, o = null;
    s.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      e.preventDefault();
      o = [e.clientX - x, e.clientY - y]; s.setPointerCapture(e.pointerId); s.style.zIndex = 9;
    });
    s.addEventListener('pointermove', (e) => {
      if (!o) return;
      x = e.clientX - o[0]; y = e.clientY - o[1]; s.style.translate = `${x}px ${y}px`;
    });
    ['pointerup', 'pointercancel'].forEach((t) => s.addEventListener(t, () => { o = null; }));
  });

  /* khui blindbox */
  const blinds = $$('.blind');
  function tally() {
    const k = blinds.filter((b) => b.classList.contains('done')).length;
    $('#count').textContent = `Đã khui ${k} / ${blinds.length}`;
    $('#openAll').hidden = tray.inert || k === blinds.length;
  }
  function burst(box) {
    if (calm) return;
    const colors = ['#e9b44c', '#c8233f', '#f6b8c6', '#1f7a5c'];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('i');
      s.className = 'spark'; s.style.background = colors[i % colors.length];
      $('.blind__scene', box).append(s);
      const a = (i / 18) * Math.PI * 2, d = 60 + Math.random() * 50;
      s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) rotate(260deg)`, opacity: 0 }], { duration: 800, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }
  async function unbox(box) {
    if (box.classList.contains('done')) return;
    box.classList.add('shake');
    await wait(600);
    box.classList.add('tear');
    await wait(250);
    box.classList.add('done');
    box.classList.remove('shake', 'tear');
    const hint = $('small', box);
    hint.textContent = hint.dataset.hint;
    burst(box);
    tally();
  }
  let busy = false;
  blinds.forEach((box) => box.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const fresh = !box.classList.contains('done');
    await unbox(box);
    if (fresh) await wait(900);
    busy = false;
    openCard(+box.dataset.n);
  }));
  $('#openAll').addEventListener('click', async () => {
    for (const box of blinds) { unbox(box); await wait(220); }
  });

  /* thẻ bài */
  const card = $('#card');
  let cur = 1;
  function openCard(n) {
    cur = n;
    const b = window.BAI[n - 1];
    $('#cFig').replaceChildren($(`#fig${n}`).content.cloneNode(true));
    $('#cToy').textContent = b.toy;
    $('#cNo').textContent = `Bài ${n}, ${b.kind.toLowerCase()}`;
    $('#cTitle').textContent = b.title;
    $('#cFacts').innerHTML = [['Mục tiêu', b.goal], ['Công cụ', b.tools], ['Kết quả', b.result]].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    $('#cSteps').innerHTML = b.steps.map((s) => `<li>${s}</li>`).join('');
    set = b.imgs;
    $('#cImgs').innerHTML = set.map(([src, cap]) => `<button type="button"><img src="${src}" alt="">${cap}</button>`).join('');
    $('#cDl').href = `assets/pdf/bai-${n}.pdf`; $('#cDl').setAttribute('download', `LeThiTraMy_Bai${n}.pdf`);
    if (!card.open) card.showModal();
    card.scrollTop = 0;
  }
  const step = (d) => {
    const n = ((cur - 1 + d + 6) % 6) + 1;
    const box = blinds[n - 1];
    if (!box.classList.contains('done')) unbox(box);
    openCard(n);
  };
  $('#cPrev').addEventListener('click', () => step(-1));
  $('#cNext').addEventListener('click', () => step(1));
  $('#cClose').addEventListener('click', () => card.close());
  card.addEventListener('click', (e) => { if (e.target === card) card.close(); });
  $('#cImgs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { show([...b.parentNode.children].indexOf(b)); lb.showModal(); }
  });
  $('#cRead').addEventListener('click', () => openReport(cur, `Bài ${cur}: ${window.BAI[cur - 1].title}`, `assets/pdf/bai-${cur}.pdf`));

  /* xem ảnh cỡ lớn */
  const lb = $('#lb');
  let set = [], at = 0;
  function show(i) {
    at = (i + set.length) % set.length;
    $('#lbImg').src = set[at][0]; $('#lbImg').alt = set[at][1]; $('#lbCap').textContent = set[at][1];
  }
  $('#lbClose').addEventListener('click', () => lb.close());
  $('#lbPrev').addEventListener('click', () => show(at - 1));
  $('#lbNext').addEventListener('click', () => show(at + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });

  /* khung đọc báo cáo trong web */
  const pv = $('#pv'), pages = $('#pvPages'), side = $('#pvSide');
  let zoom = 1, page = 0;
  function mark() {
    const imgs = pages.children, line = pages.scrollTop + pages.clientHeight * 0.4;
    let i = 0;
    while (i < imgs.length - 1 && imgs[i + 1].offsetTop <= line) i++;
    if (pages.scrollTop + pages.clientHeight >= pages.scrollHeight - 4) i = imgs.length - 1;
    const max = pages.scrollHeight - pages.clientHeight;
    $('#pvLine').style.width = (max > 0 ? (pages.scrollTop / max) * 100 : 100) + '%';
    if (i === page) return;
    page = i;
    $('#pvCount').textContent = `Trang ${i + 1} / ${imgs.length}`;
    [...side.children].forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    const t = side.children[i];
    if (t) side.scrollTop = t.offsetTop - side.offsetTop - side.clientHeight / 2 + t.clientHeight / 2;
  }
  function setZoom(z) {
    const pos = pages.scrollTop / Math.max(pages.scrollHeight, 1);
    zoom = Math.min(2.2, Math.max(0.6, z));
    pages.style.setProperty('--z', zoom);
    pages.scrollTop = pos * pages.scrollHeight;
    $('#pvZoom').textContent = Math.round(zoom * 100) + '%';
  }
  function openReport(n, title, file) {
    const list = window.PAGES[n];
    const tag = (w, h, k, alt) => `<img src="assets/pages/b${n}/${k + 1}.webp" width="${w}" height="${h}" loading="lazy" alt="${alt}">`;
    $('#pvTitle').textContent = title;
    $('#pvDl').href = file; $('#pvDl').setAttribute('download', `LeThiTraMy_Bai${n}.pdf`);
    pages.innerHTML = list.map(([w, h], k) => tag(w, h, k, `Trang ${k + 1}`)).join('');
    side.innerHTML = list.map(([w, h], k) => `<button type="button" aria-label="Đến trang ${k + 1}">${tag(w, h, k, '')}<span>${k + 1}</span></button>`).join('');
    pv.showModal();
    page = -1; setZoom(1); pages.scrollTop = 0; mark(); pages.focus();
  }
  side.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) pages.scrollTop = pages.children[[...side.children].indexOf(b)].offsetTop - 12;
  });
  pages.addEventListener('scroll', mark, { passive: true });
  $('#pvIn').addEventListener('click', () => setZoom(zoom + 0.2));
  $('#pvOut').addEventListener('click', () => setZoom(zoom - 0.2));
  $('#pvClose').addEventListener('click', () => pv.close());
  pv.addEventListener('click', (e) => { if (e.target === pv) pv.close(); });
})();
