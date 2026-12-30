/* Page behaviour. Your texts and links are in content.js, not here. */
(() => {
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const small = Math.min(innerWidth, innerHeight) < 700, phone = small ? '-s' : '';

  /* ---------- fill the page from content.js ---------- */
  $('#workgrid').insertAdjacentHTML('beforeend', S.work.map((w, i) => `<button class="shot" data-i="${i}" aria-label="Open ${esc(w.title)}"><video data-loop data-poster="assets/work/${esc(w.file)}-s.webp" data-src="assets/work/${esc(w.file)}-s.mp4" muted loop playsinline preload="none"></video><span class="cap"><b>${esc(w.title)}</b><small>${esc(w.type)}</small></span></button>`).join('')
    + `<a class="next" href="#contact" data-tab="message"><b>Your product here</b><small>The next project can be yours</small></a>`);
  $('#fromgrid').innerHTML = S.fromTo.map((w, i) => `<article class="pair"><div class="snaps">${w.photos.map(n => `<img src="assets/photos/${esc(n)}.webp" alt="Phone photo: ${esc(w.title)}" loading="lazy" decoding="async" width="440" height="550">`).join('')}<em>Phone photos</em></div><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5"/></svg><div class="made"><video data-loop data-poster="assets/work/${esc(w.render)}-s.webp" data-src="assets/work/${esc(w.render)}-s.mp4" muted loop playsinline preload="none" aria-label="My 3D version: ${esc(w.title)}"></video><em>My 3D</em></div><h3>${esc(w.title)}</h3></article>`).join('');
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
    $$('.head,.pair,.shot,.next,.stage,.svc,.steps li,.about > *,.asset,.soongrid article,.review,.panel,.social a').forEach(e => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise', 'wait'); rise.observe(e) } });
  }

  /* ---------- video window ---------- */
  const box = $('#viewer'), film = $('video', box);
  const show = (src, poster, text, sound) => { film.src = src; film.poster = poster; film.controls = true; film.loop = !sound; film.muted = !sound; $('p', box).textContent = text; for (const v of inView) v.pause(); box.showModal(); film.play().catch(() => { }) };
  $('#workgrid').onclick = e => { const b = e.target.closest('.shot'); if (!b) return; if ('reel' in b.dataset) return show('assets/work/reel.mp4', 'assets/work/reel.webp', 'My ad', true); const w = S.work[b.dataset.i]; show(`assets/work/${w.full || w.file}.mp4`, `assets/work/${w.file}${phone}.webp`, `${w.title}, ${w.type}`, false) };
  $('#editgrid').onclick = e => { const b = e.target.closest('.shot'); if (!b) return; const w = S.edits[b.dataset.i]; show(`assets/edits/${w.file}.mp4`, `assets/edits/${w.file}-s.webp`, `${w.title}, ${w.type}`, true) };
  $('#close').onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close() };
  box.onclose = () => { film.pause(); film.removeAttribute('src'); film.load(); playSeen() };

  /* ---------- services: one real render, five finished clips (assets/services) ---------- */
  {
    const box = $('#show'), items = $$('.svc'), size = small ? '-s' : '';
    box.innerHTML = items.map((_, i) => `<video muted playsinline preload="none" data-n="${i}" aria-hidden="true"></video>`).join('');
    const films = $$('video', box); let now = 0, seen = false, touched = false;
    const get = (i, all) => { const v = films[i]; if (!v.poster) v.poster = `assets/services/${i}${size}.webp`; if (all && !v.src) { v.src = `assets/services/${i}${size}.mp4`; v.preload = 'auto' } return v };
    const still = () => calm.matches || saver;
    const play = () => { if (seen && !still() && !$('#viewer').open) get(now, true).play().catch(() => { }) };
    function pick(i) {
      now = i; get(i, !still());
      films.forEach((v, k) => { v.classList.toggle('on', k === i); if (k !== i) v.pause() });
      items.forEach((e, k) => { e.classList.toggle('on', k === i); $('button', e).setAttribute('aria-expanded', k === i) });
      if (films[i].currentTime) films[i].currentTime = 0; play();
    }
    // each clip plays once and the next service opens, until the visitor chooses one: then it repeats
    films.forEach((v, i) => { v.onended = () => { if (i !== now) return; if (touched) { v.currentTime = 0; play() } else pick((i + 1) % films.length) }; v.onplaying = () => { if (!still()) get((i + 1) % films.length, true) } });
    items.forEach((e, i) => $('button', e).onclick = () => { touched = true; pick(i) });
    const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { films.forEach((_, i) => get(i)); get(now, !still()); near.disconnect() } }, { rootMargin: '700px' }); near.observe(box);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) play(); else films[now].pause() }, { threshold: .25 }).observe(box);
    $('#viewer').addEventListener('close', play);
    films[0].classList.add('on');
    // keep the list the same height for every service, so the page never jumps
    const list = $('#svc'); new ResizeObserver(() => { list.style.setProperty('--ph', 'auto'); list.style.setProperty('--ph', Math.max(...$$('.svc p', list).map(p => { const r = document.createRange(); r.selectNodeContents(p); return Math.ceil(r.getBoundingClientRect().height) })) + 26 + 'px') }).observe(box);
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
