/* Page behaviour. Your texts and links are in content.js, not here. */
(() => {
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const small = Math.min(innerWidth, innerHeight) < 700, phone = small ? '-s' : '';

  /* ---------- fill the page from content.js ---------- */
  $('#workgrid').insertAdjacentHTML('beforeend', S.work.map((w, i) => `<button class="shot" data-i="${i}" aria-label="Open ${esc(w.title)}"><video data-loop data-poster="assets/work/${esc(w.file)}-s.webp" data-src="assets/work/${esc(w.file)}-s.mp4" muted loop playsinline preload="none"></video><span class="cap"><b>${esc(w.title)}</b><small>${esc(w.type)}</small></span></button>`).join('')
    + `<a class="next" href="#contact" data-tab="message"><b>Your product here</b><small>The next project can be yours</small></a>`);
  $('#editgrid').innerHTML = S.edits.map((w, i) => `<button class="shot edit" data-i="${i}" aria-label="Play ${esc(w.title)} with sound"><video data-loop data-poster="assets/edits/${esc(w.file)}-s.webp" data-src="assets/edits/${esc(w.file)}-s.mp4" muted loop playsinline preload="none"></video>${$('.play').outerHTML}<span class="cap"><b>${esc(w.title)}</b><small>${esc(w.type)}</small></span></button>`).join('');
  $('#assetgrid').innerHTML = S.assets.map(a => `<article class="asset"><div class="pic ${['', 'one', 'two'][a.images.length] || ''}">${a.images.map(m => `<img src="assets/${esc(m)}" alt="" loading="lazy" decoding="async">`).join('')}</div><div class="body"><p class="kind">${esc(a.kind)}</p><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p>${a.link ? `<a class="link" href="${esc(a.link)}" target="_blank" rel="noopener">Get it</a>` : `<button class="link" data-topic="3D assets" data-note="I’m interested in “${esc(a.title)}”.">Ask about it</button>`}</div></article>`).join('');
  $('#reviewgrid').innerHTML = S.reviews.map(r => `<figure class="review ${r.sample ? 'sample' : ''}"><blockquote>${esc(r.text)}</blockquote><figcaption><b>${esc(r.name)}</b><span>${esc(r.role)}</span>${r.sample ? '<em class="tag" style="font-style:normal">Sample</em>' : ''}</figcaption></figure>`).join('');
  $('#socialgrid').innerHTML = S.social.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" ${s.icon === 'fiverr' ? 'class="wide"' : ''} aria-hidden="true"><path d="${window.ICONS[s.icon] || ''}"/></svg><span><b>${esc(s.name)}</b><small>${esc(s.handle)}</small></span></a>`).join('');
  const TOPICS = ['Product visuals', '3D animation', 'Video ad', 'Video editing', 'AI video editing', '3D assets', 'Courses and community'];
  $('#topics').innerHTML = TOPICS.map((t, i) => `<label><input type="radio" name="topic" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- top bar ---------- */
  const nav = $('#nav'), burger = $('#burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open) };
  burger.onclick = () => menu(!nav.classList.contains('open'));
  $('#menu').onclick = e => e.target.closest('a') && menu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus() } });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) menu(false) });
  const stick = () => nav.classList.toggle('stuck', scrollY > 20); addEventListener('scroll', stick, { passive: true }); stick();
  const links = $$('#menu a:not(.only-menu)');
  const spy = new IntersectionObserver(es => es.forEach(e => { const a = links.find(l => l.hash === '#' + e.target.id); if (a) a.classList.toggle('on', e.isIntersecting) }), { rootMargin: '-45% 0px -54%' });
  $$('main > section').forEach(s => spy.observe(s));

  /* ---------- silent clips play only while visible ---------- */
  const saver = navigator.connection?.saveData;
  const inView = new Set(); let still = 0, speed = 0, lastY = scrollY, lastT = 0;
  // only the few clips nearest the middle of the screen play, and they start one after another:
  // many videos starting together would make the whole page (and the glass) stop for a moment
  const MOST = small ? 2 : 4; let turn = 0;
  const middle = v => { const r = v.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - innerWidth / 2, (r.top + r.height / 2 - innerHeight / 2) * 1.5) };
  const playSeen = () => {
    clearTimeout(turn); if (calm.matches || saver || speed || $('#viewer').open) return;
    const near = [...inView].map(v => [middle(v), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    near.slice(MOST).forEach(v => v.pause());
    const next = near.slice(0, MOST).find(v => v.paused); if (!next) return;
    if (!next.src) next.src = next.dataset.src;
    next.play().catch(() => { inView.delete(next) }); turn = setTimeout(playSeen, 160);
  };
  // clips start only when the page has stopped moving, so fast scrolling stays free of video work
  addEventListener('scroll', () => { const n = performance.now(); speed = Math.abs(scrollY - lastY) / Math.max(1, n - lastT); lastY = scrollY; lastT = n; clearTimeout(still); still = setTimeout(() => { speed = 0; playSeen() }, 140) }, { passive: true });
  const clips = new IntersectionObserver(es => { es.forEach(({ target: v, isIntersecting: on }) => { if (on) inView.add(v); else { inView.delete(v); v.pause() } }); if (!speed) playSeen() }, { threshold: small ? .55 : .3 });
  const covers = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on) { v.poster = v.dataset.poster; covers.unobserve(v) } }), { rootMargin: '1200px' });
  $$('video[data-loop]').forEach(v => { clips.observe(v); covers.observe(v) });

  /* ---------- sections rise in once; never during a fast scroll ---------- */
  if (!calm.matches) {
    const rise = new IntersectionObserver(es => { let i = 0; es.forEach(({ target: e, isIntersecting: on, boundingClientRect: r }) => { if (!on && r.top > 0) return; rise.unobserve(e); if (speed > 1.6 || r.top < innerHeight * .4) e.classList.add('now'); e.style.transitionDelay = `${Math.min(i++, 5) * 60}ms`; e.classList.remove('wait'); setTimeout(() => { e.style.transitionDelay = ''; e.classList.remove('rise', 'now') }, 1100) }) }, { rootMargin: '0px 0px -6% 0px' });
    $$('.head,.shot,.next,.stage,.svc,.steps li,.about > *,.asset,.soongrid article,.review,.panel,.social a').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise', 'wait'); rise.observe(e) } });
  }

  /* ---------- video window ---------- */
  const box = $('#viewer'), film = $('video', box);
  const show = (src, poster, text, sound) => { film.src = src; film.poster = poster; film.controls = true; film.loop = !sound; film.muted = !sound; $('p', box).textContent = text; for (const v of inView) v.pause(); box.showModal(); film.play().catch(() => { }) };
  $('#workgrid').onclick = e => { const b = e.target.closest('.shot'); if (!b) return; if ('reel' in b.dataset) return show('assets/work/reel.mp4', 'assets/work/reel.webp', 'My ad', true); const w = S.work[b.dataset.i]; show(`assets/work/${w.full || w.file}.mp4`, `assets/work/${w.file}${phone}.webp`, `${w.title}, ${w.type}`, false) };
  $('#editgrid').onclick = e => { const b = e.target.closest('.shot'); if (!b) return; const w = S.edits[b.dataset.i]; show(`assets/edits/${w.file}.mp4`, `assets/edits/${w.file}-s.webp`, `${w.title}, ${w.type}`, true) };
  $('#close').onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close() };
  box.onclose = () => { film.pause(); film.removeAttribute('src'); film.load(); playSeen() };

  /* ---------- services: one bottle, five stages ---------- */
  {
    const cv = $('#bottle'), c = cv.getContext('2d'), FW = small ? 210 : 270, FH = small ? 280 : 360, im = {}, items = $$('.svc');
    let mode = 0, since = 0, spin = 12, vel = 0, W = 0, H = 0, seen = false, whole = false, loaded = false, grab = null, touched = false, auto = 0, last = 0, raf = 0;
    const load = () => { if (loaded) return; loaded = true; (async () => { for (const n of ['wire', 'clay', 'final']) { try { const i = new Image(); i.src = `assets/bottle/${n}${phone}.webp`; await i.decode(); im[n] = window.createImageBitmap ? await createImageBitmap(i) : i; if (calm.matches) draw(performance.now()); await new Promise(r => setTimeout(r, 60)) } catch { } } })() };
    const fit = () => { const d = Math.min(devicePixelRatio || 1, small ? 1.75 : 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); c.imageSmoothingQuality = 'high' };
    const put = (n, f, x, y, h, a = 1) => { const i = im[n]; if (!i) return; f = ((Math.round(f) % 60) + 60) % 60; const w = h * FW / FH; c.globalAlpha = a; c.globalCompositeOperation = 'lighter'; c.drawImage(i, f % 10 * FW, (f / 10 | 0) * FH, FW, FH, x - w / 2, y - h / 2, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over' };
    const ease = k => k * k * (3 - 2 * k), clamp = k => Math.min(1, Math.max(0, k));
    const wipe = (from, to, x, h, y) => { // glowing scan line between two looks
      c.save(); c.beginPath(); c.rect(0, 0, x, H); c.clip(); put(to, spin, W / 2, y, h); c.restore();
      c.save(); c.beginPath(); c.rect(x, 0, W, H); c.clip(); put(from, spin, W / 2, y, h); c.restore();
      if (x > 1 && x < W - 1) { const g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#2f6bff00'); g.addColorStop(.5, '#4f8dff66'); g.addColorStop(1, '#2f6bff00'); c.fillStyle = g; c.fillRect(x - 26, 0, 52, H); c.fillStyle = '#d9ebff'; c.fillRect(x - 1, 0, 2, H) }
    };
    const round = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h) };
    const SCENES = [
      { text: 'In the desert at sunset', sky: ['#1b0f3a', '#8a2f2a', '#e07a35'], land: ['#7a3216', '#4a1a0e', '#240b08'] },
      { text: 'Deep under the sea', sky: ['#0a5a78', '#06385c', '#041a38'], land: ['#0a3a4e', '#062536', '#03121f'] },
      { text: 'On a snowy mountain', sky: ['#0b1a45', '#3a5a9a', '#9fbbe6'], land: ['#7f9cca', '#4a659b', '#243763'] }];
    const scene = (s, u) => {
      const g = c.createLinearGradient(0, 0, 0, H * .8); s.sky.forEach((k, i) => g.addColorStop(i / 2, k)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      s.land.forEach((k, i) => { const y = H * (.6 + i * .11), a = H * (.05 - i * .008), m = u * (6 + i * 8); c.fillStyle = k; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y + Math.sin((x + m) / W * (4 + i * 2) + i * 2) * a + Math.sin((x + m) / W * 9 + i) * a * .35); c.lineTo(W, H); c.fill() });
    };
    function draw(now) {
      const u = (now - since) / 1000, h = H * .98, y = H * .5; c.clearRect(0, 0, W, H);
      if (mode === 0) { const k = calm.matches ? .5 : .5 - .5 * Math.cos(Math.min(u, 1e4) * .9 + .4); wipe('wire', 'clay', W * (.2 + .6 * k), h, y) }
      else if (mode === 1) wipe('clay', 'final', calm.matches ? W : W * ease(clamp(u / 1.5)), h, y);
      else if (mode === 2) {
        const cx = W / 2, cy = H * .78, rx = Math.min(W * .4, H * .46), ry = rx * .24, a = spin / 60 * Math.PI * 2;
        c.lineWidth = 2; c.strokeStyle = '#6fa8ff'; c.setLineDash([3, 9]); c.lineCap = 'round'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.stroke(); c.setLineDash([]);
        put('final', spin - 5, W / 2, y, h, .14); put('final', spin, W / 2, y, h);
        for (let i = 0; i < 6; i++) { const b = i / 6 * Math.PI * 2; c.save(); c.translate(cx + Math.cos(b) * rx, cy + Math.sin(b) * ry); c.rotate(Math.PI / 4); c.fillStyle = '#ff8a50'; c.fillRect(-5, -5, 10, 10); c.restore() }
        c.fillStyle = '#fff'; c.shadowColor = '#6fa8ff'; c.shadowBlur = 18; c.beginPath(); c.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 7, 0, 7); c.fill(); c.shadowBlur = 0;
      } else if (mode === 3) {
        const bh = H * .17, by = H - bh - H * .06, bx = W * .06, bw = W * .88, n = 9, cw = bw / n, p = (spin / 60 % 1 + 1) % 1;
        put('final', spin, W / 2, H * .385, H * .8);
        round(bx - 8, by - 8, bw + 16, bh + 16, 18); c.fillStyle = '#0a1330'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#5f93ff'; c.stroke();
        for (let i = 0; i < n; i++) { c.save(); round(bx + i * cw + 2, by, cw - 4, bh, 8); c.fillStyle = i % 3 === 1 ? '#10286e' : '#0c1a44'; c.fill(); c.clip(); put(i % 3 === 2 ? 'clay' : 'final', i / n * 60, bx + (i + .5) * cw, by + bh / 2, bh * 1.25); c.restore() }
        const px = bx + p * bw; c.fillStyle = '#ff8a50'; round(px - 1.5, by - 16, 3, bh + 32, 2); c.fill(); c.beginPath(); c.arc(px, by - 16, 7, 0, 7); c.fill();
      } else {
        // a typed idea becomes the place around the bottle
        const T = 3.4, n = calm.matches ? 0 : Math.floor(u / T), k = calm.matches ? 1 : u % T / T, S2 = SCENES[n % SCENES.length], S1 = SCENES[(n + SCENES.length - 1) % SCENES.length], r = ease(clamp((k - .3) / .3)) * Math.hypot(W, H) * .62;
        if (n) scene(S1, u); c.save(); c.beginPath(); c.arc(W / 2, H * .44, r, 0, 7); c.clip(); scene(S2, u); c.restore();
        if (r > 1 && k < .6) { c.strokeStyle = '#d9ebffb0'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H * .44, r, 0, 7); c.stroke() }
        put('final', spin, W / 2, H * .42, H * .82);
        const bh = Math.max(44, H * .1), bw = Math.min(W * .8, 400), bx = (W - bw) / 2, by = H - bh - H * .06;
        round(bx, by, bw, bh, bh / 2); c.fillStyle = '#060c20e6'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#8fb8ff'; c.stroke();
        const word = S2.text.slice(0, Math.ceil(S2.text.length * clamp(k / .26))); c.fillStyle = '#fff'; c.font = `500 ${Math.round(bh * .34)}px Alexandria, sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(word, bx + bh * .5, by + bh / 2 + 1);
        if (k < .3) { c.fillStyle = '#ff8a50'; c.fillRect(bx + bh * .5 + c.measureText(word).width + 4, by + bh * .3, 2, bh * .4) }
        c.fillStyle = '#2f6bff'; c.beginPath(); c.arc(bx + bw - bh / 2, by + bh / 2, bh * .32, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + bw - bh / 2, by + bh * .62); c.lineTo(bx + bw - bh / 2, by + bh * .38); c.moveTo(bx + bw - bh * .6, by + bh * .48); c.lineTo(bx + bw - bh / 2, by + bh * .38); c.lineTo(bx + bw - bh * .4, by + bh * .48); c.stroke();
      }
    }
    const SPEED = [7, 7, 20, 14, 9];
    function loop(now) {
      raf = 0; if (!seen) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!grab) { vel += (SPEED[mode] - vel) * Math.min(1, dt * 2.2); spin += vel * dt }
      if (!touched && !speed && whole && (auto += dt) > (mode === 4 ? 10.2 : 5.5)) { auto = 0; pick((mode + 1) % items.length) }
      draw(now); raf = requestAnimationFrame(loop);
    }
    const go = () => { if (calm.matches) return draw(performance.now()); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } };
    function pick(i) { mode = i; since = performance.now(); items.forEach((e, k) => { e.classList.toggle('on', k === i); $('button', e).setAttribute('aria-expanded', k === i) }); go() }
    items.forEach((e, i) => $('button', e).onclick = () => { touched = true; pick(i) });
    cv.onpointerdown = e => { touched = true; grab = { x: e.clientX, s: spin, l: e.clientX, t: e.timeStamp }; cv.setPointerCapture(e.pointerId) };
    cv.onpointermove = e => { if (!grab) return; const dt = Math.max(1, e.timeStamp - grab.t) / 1000; vel = Math.max(-140, Math.min(140, (e.clientX - grab.l) * .16 / dt)); grab.l = e.clientX; grab.t = e.timeStamp; spin = grab.s + (e.clientX - grab.x) * .16; if (calm.matches) draw(performance.now()) };
    cv.onpointerup = cv.onpointercancel = () => { grab = null };
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { load(); near.disconnect() } }, { rootMargin: '900px' }); near.observe(cv);
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; whole = e.intersectionRatio > .6; if (seen) go() }, { threshold: [.05, .6] }); view.observe(cv);
    const sized = new ResizeObserver(() => { fit(); draw(performance.now()); const box = $('#svc'); box.style.setProperty('--ph', 'auto'); box.style.setProperty('--ph', Math.max(...$$('.svc p', box).map(p => { const r = document.createRange(); r.selectNodeContents(p); return Math.ceil(r.getBoundingClientRect().height) })) + 26 + 'px') }); sized.observe(cv);
  }

  /* ---------- contact: message or call ---------- */
  const tabs = { message: [$('#t-message'), $('#p-message')], call: [$('#t-call'), $('#p-call')] }, ready = $('#ready');
  let active = 'message';
  const tab = (name, focus) => { active = name; ready.hidden = true; $('.switch').hidden = false; for (const k in tabs) { const on = k === name; tabs[k][0].setAttribute('aria-selected', on); tabs[k][0].tabIndex = on ? 0 : -1; tabs[k][1].hidden = !on } if (focus) tabs[name][0].focus() };
  for (const k in tabs) { tabs[k][0].onclick = () => tab(k); tabs[k][0].onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') tab(k === 'call' ? 'message' : 'call', true) } }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-tab]'); if (a) tab(a.dataset.tab);
    const b = e.target.closest('[data-topic]'); if (b) { tab('message'); $$('#topics input').find(i => i.value === b.dataset.topic).checked = true; $('#m-text').value = b.dataset.note; $('#contact').scrollIntoView(); $('#m-name').focus({ preventScroll: true }) }
  });

  /* calendar: hours are Algeria time (UTC+1 all year), shown in the visitor's own time */
  const DAY = 864e5, C = S.calls, algeria = new Date(Date.now() + 36e5), today = Date.UTC(algeria.getUTCFullYear(), algeria.getUTCMonth(), algeria.getUTCDate()), end = today + C.daysAhead * DAY;
  let mY = algeria.getUTCFullYear(), mM = algeria.getUTCMonth(), day = null, slot = null;
  const f = (d, o) => new Intl.DateTimeFormat('en', { timeZone: 'UTC', ...o }).format(d), local = (d, o) => new Intl.DateTimeFormat('en', o).format(d);
  const free = d => d > today && d <= end && C.days.includes(new Date(d).getUTCDay());
  const dkey = d => local(d, { year: 'numeric', month: 'numeric', day: 'numeric' });
  function calendar() {
    const first = Date.UTC(mY, mM, 1), lead = new Date(first).getUTCDay(), n = new Date(Date.UTC(mY, mM + 1, 0)).getUTCDate();
    $('#month').textContent = f(first, { month: 'long', year: 'numeric' });
    $('#cal').innerHTML = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<small>${d}</small>`).join('') + '<span></span>'.repeat(lead) + [...Array(n)].map((_, i) => { const d = first + i * DAY; return `<button type="button" data-d="${d}" ${free(d) ? '' : 'disabled'} aria-pressed="${d === day}" aria-label="${f(d, { weekday: 'long', month: 'long', day: 'numeric' })}">${i + 1}</button>` }).join('');
    $('#prev').disabled = first <= today; $('#next').disabled = Date.UTC(mY, mM + 1, 1) > end;
  }
  const move = k => { const d = new Date(Date.UTC(mY, mM + k, 1)); mY = d.getUTCFullYear(); mM = d.getUTCMonth(); calendar() };
  $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
  $('#cal').onclick = e => {
    const b = e.target.closest('[data-d]'); if (!b || b.disabled) return; day = +b.dataset.d; slot = null; $('#p-call .err').textContent = ''; $$('#cal button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#slotnote').textContent = `${f(day, { weekday: 'long', month: 'long', day: 'numeric' })}. Times are in your own time zone. A call takes about ${C.minutes} minutes.`;
    $('#slots').innerHTML = C.hours.map(h => { const t = day + (h - 1) * 36e5, other = dkey(t) !== f(day, { year: 'numeric', month: 'numeric', day: 'numeric' }); return `<label><input type="radio" name="slot" value="${t}"><span>${local(t, { hour: 'numeric', minute: '2-digit', ...(other ? { weekday: 'short' } : {}) })}</span></label>` }).join('');
  };
  $('#slots').onchange = e => { slot = +e.target.value; $('#p-call .err').textContent = '' };
  while (![...Array(31)].some((_, i) => free(Date.UTC(mY, mM, i + 1)) && new Date(Date.UTC(mY, mM, i + 1)).getUTCMonth() === mM) && Date.UTC(mY, mM + 1, 1) <= end) { mM++; if (mM > 11) { mM = 0; mY++ } }
  calendar();

  const check = form => { let bad; $$('[required]', form).forEach(i => { const no = !i.value.trim(); i.setAttribute('aria-invalid', no); if (no) bad ??= i }); return bad };
  $('.panel').addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
  const copy = async text => { try { await navigator.clipboard.writeText(text); return true } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy') } catch { } t.remove(); return ok } };
  function finish(text, subject) {
    const K = S.contact, note = $('#sendnote'), ways = $('#ways'); $('#out').textContent = text; ways.innerHTML = '';
    const add = (label, fn, ghost) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (ghost ? ' ghost' : ''); b.textContent = label; b.onclick = fn; ways.append(b) };
    if (K.whatsapp) add('Send on WhatsApp', () => open(`https://wa.me/${K.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'));
    if (K.email) add('Send by email', () => { location.href = `mailto:${K.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}` }, K.whatsapp);
    if (K.instagram) add('Copy and open Instagram', async () => { const w = open('about:blank', '_blank'); const ok = await copy(text); note.textContent = ok ? 'Copied. Paste it in the Instagram chat and send.' : 'Select the text above, copy it, and paste it in the Instagram chat.'; const url = `https://ig.me/m/${K.instagram}`; if (w) { w.opener = null; w.location = url } else location.href = url }, K.whatsapp || K.email);
    add('Copy the text', async () => { note.textContent = await copy(text) ? 'Copied.' : 'Select the text above and copy it.' }, true);
    note.textContent = K.whatsapp || K.email ? 'One last step: choose how to send it.' : 'One last step: this copies your message and opens my Instagram chat. Paste it there and send.';
    for (const k in tabs) tabs[k][1].hidden = true; $('.switch').hidden = true; ready.hidden = false; ready.focus({ preventScroll: true }); if (ready.getBoundingClientRect().top < 80) $('.panel').scrollIntoView();
  }
  $('#back').onclick = () => tab(active, true);
  $('#p-message').onsubmit = e => {
    e.preventDefault(); const F = e.target, bad = check(F), er = $('.err', F); if (bad) { er.textContent = 'Please fill in the marked boxes.'; return bad.focus() } er.textContent = '';
    finish(`Hi! I’m ${F.elements.name.value.trim()}.\nI need: ${F.topic.value}\n\n${F.text.value.trim()}\n\nYou can reach me at: ${F.reach.value.trim()}`, `New project: ${F.topic.value}`);
  };
  $('#p-call').onsubmit = e => {
    e.preventDefault(); const F = e.target, er = $('.err', F); if (!day) { er.textContent = 'Please choose a day first.'; return } if (!slot) { er.textContent = 'Please choose a time.'; return }
    const bad = check(F); if (bad) { er.textContent = 'Please fill in the marked boxes.'; return bad.focus() } er.textContent = '';
    const o = { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' };
    finish(`Hi! I’m ${F.elements.name.value.trim()}. I’d like to book a call.\n\nMy time: ${local(slot, o)} (${new Intl.DateTimeFormat('en', { timeZoneName: 'shortOffset' }).formatToParts(slot).find(x => x.type === 'timeZoneName').value})\nAlgeria time: ${local(slot, { ...o, timeZone: 'Africa/Algiers' })}\n\nPlease confirm at: ${F.reach.value.trim()}`, 'Call request');
  };
})();
