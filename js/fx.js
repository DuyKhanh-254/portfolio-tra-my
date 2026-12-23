(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const COLORS = ['#ffd23f', '#d92b3a', '#1c62b8', '#2f9e4f', '#ff9cbf', '#fff'];
  const index = (list) => list.forEach((el, i) => el.style.setProperty('--i', i));

  /* dây đèn */
  const lights = document.createElement('div');
  lights.className = 'lights'; lights.setAttribute('aria-hidden', 'true');
  const BULBS = ['#ff4d5e', '#ffd23f', '#5be38a', '#6cc4ff'];
  lights.innerHTML = Array.from({ length: 20 }, (_, i) => `<i style="--b:${BULBS[i % 4]};--d:-${(i % 3) * 0.6}s"></i>`).join('');
  $('#bia').before(lights);

  index($$('#name i')); index($$('#thanks i')); index($$('.stk')); index($$('.sheet .toy')); index($$('.blind'));
  $$('.sheet .toy').forEach((t, i) => t.style.setProperty('--t', `${i % 2 ? -8 : 8}deg`));
  if (calm) return;

  const seen = new IntersectionObserver((list) => list.forEach((en) => en.target.classList.toggle('still', !en.isIntersecting)), { rootMargin: '120px' });
  $$('.lights, #bia, main > section, .strip, footer').forEach((el) => seen.observe(el));

  const layer = document.createElement('div');
  layer.className = 'fx-layer'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);

  function bit(x, y, shape) {
    const s = document.createElement('i');
    s.className = 'fx-bit';
    const color = COLORS[(Math.random() * COLORS.length) | 0];
    if (shape) { s.textContent = shape; s.style.color = color; s.style.fontSize = `${rand(13, 26)}px`; }
    else { s.style.cssText = `width:${rand(7, 12)}px;height:${rand(10, 18)}px;background:${color}`; }
    s.style.translate = `${x}px ${y}px`;
    layer.append(s);
    return s;
  }
  const done = (s) => () => s.remove();

  /* nổ ra từ một điểm */
  function burst(x, y, n, shape, reach = 140) {
    for (let i = 0; i < n; i++) {
      const s = bit(x, y, shape), a = rand(0, Math.PI * 2), d = rand(reach * 0.35, reach);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      s.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy - 30}px) rotate(${rand(-300, 300)}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx * 1.15}px,${dy + 70}px) rotate(${rand(-500, 500)}deg)`, opacity: 0 },
      ], { duration: rand(800, 1300), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = done(s);
    }
  }
  /* mưa hoa giấy */
  function rain(n) {
    for (let i = 0; i < n; i++) {
      const s = bit(rand(0, innerWidth), -30);
      s.animate([
        { transform: 'translate(0,0) rotate(0)' },
        { transform: `translate(${rand(-120, 120)}px,${innerHeight + 60}px) rotate(${rand(-900, 900)}deg) rotateX(${rand(360, 1400)}deg)` },
      ], { duration: rand(1800, 3400), delay: rand(0, 600), fill: 'backwards', easing: 'cubic-bezier(.3,.3,.6,1)' }).onfinish = done(s);
    }
  }
  const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* vệt sao theo chuột */
  let last = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.timeStamp - last < 55 || $('dialog[open]')) return;
    last = e.timeStamp;
    const s = bit(e.clientX + rand(-8, 8), e.clientY + rand(-4, 12), Math.random() < 0.5 ? '✦' : '❄');
    s.animate([{ transform: 'scale(1)', opacity: 0.95 }, { transform: `translateY(${rand(20, 46)}px) scale(.2) rotate(180deg)`, opacity: 0 }], { duration: 750 }).onfinish = done(s);
  }, { passive: true });

  /* chạm vào sticker, đồ chơi, chữ */
  let down = [0, 0];
  addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; }, true);
  $$('.stk, .sheet .toy').forEach((el) => el.addEventListener('click', (e) => {
    if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    el.animate([{ scale: '1' }, { scale: '1.3 .7' }, { scale: '.85 1.2' }, { scale: '1' }], { duration: 420 });
    burst(...centre(el), 10, '✦', 90);
  }));
  $$('.sh i').forEach((i) => {
    i.addEventListener('click', () => { i.classList.add('fx-jump'); burst(...centre(i), 14, null, 110); });
    i.addEventListener('animationend', (e) => { if (e.animationName === 'jump') { i.style.animation = 'none'; i.classList.remove('fx-jump'); requestAnimationFrame(() => { i.style.animation = ''; }); } });
  });

  /* mở nắp, khui hộp, đủ bộ */
  $('#lid').addEventListener('click', () => { burst(...centre($('#lid b')), 60, null, 320); rain(60); });
  const blinds = $$('.blind');
  const opened = new Set();
  let cheered = false;
  const watch = new MutationObserver((records) => records.forEach(({ target }) => {
    if (!target.classList.contains('done') || opened.has(target)) return;
    opened.add(target);
    const [x, y] = centre($('.blind__scene', target));
    burst(x, y, 30, null, 190); burst(x, y, 12, '★', 130);
    if (opened.size === blinds.length && !cheered) { cheered = true; setTimeout(() => rain(140), 300); }
  }));
  blinds.forEach((b) => watch.observe(b, { attributes: true, attributeFilter: ['class'] }));

  /* hộp nghiêng theo chuột */
  $$('.cell').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
      c.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 16}deg`);
    });
    c.addEventListener('pointerleave', () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
  });

  /* ảnh trong thẻ bài lần lượt dán vào */
  new MutationObserver(() => index($$('#cImgs button'))).observe($('#cImgs'), { childList: true });

  /* cuộn tới đâu dán tới đó */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    if (en.target.id === 'thanks') { en.target.classList.add('fx-in'); rain(70); return; }
    en.target.classList.add('fx-stick');
    en.target.addEventListener('animationend', (e) => { if (e.target === en.target) en.target.classList.remove('fx-stick'); });
  }), { threshold: 0.6 });
  $$('.pic, .tabs b, .boxhead h2, .call, #thanks').forEach((el) => io.observe(el));
})();
