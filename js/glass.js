/* Real-time glass shapes that travel down the page with the visitor.
   Same idea as the Blender setup of the ad: eight soft lights in a black room and glass that
   splits light by wavelength. No library. Lowers its own quality on slow devices. */
(() => {
  /* The drawing part. It runs in a background worker, so scrolling and taps never wait for it.
     Browsers that cannot do that run the same code on the page. It must not touch the page itself:
     everything it needs comes in `S`, and it answers with `say`. */
  function engine(cv, S, say) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return say({ fail: 1 });
  const fallback = () => say({ fail: 2 });

  /* ---------- shader ---------- */
  const v3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
  const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l) };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // position, half width, half height, colour
  const LIGHTS = [
    [[-5.5, 2.5, -3], 2, 4, [1.9, 2.2, 2.7]], [[5.5, 1, -3.5], 1.7, 4, [2.1, 2.15, 2.4]], [[0, 6, -3.5], 4, 1.8, [1.7, 1.8, 2]],
    [[2.5, -5, -4.5], 3, 1.3, [2.3, 1.0, .5]], [[-3, 5.5, 5], 2.3, 1.3, [1.5, 1.6, 1.8]], [[6, -2, 4], 1, 3, [.5, .8, 1.5]],
    [[-2.6, .6, -8], 1.1, 4, [1.4, 1.5, 1.7]], [[3.2, -.6, -8], .9, 4, [1.2, 1.3, 1.6]]];
  const small = S.small, NW = small ? 5 : 8;
  const arr = (t, list) => `${t}[${list.length}](${list.join(',')})`;
  const axes = LIGHTS.map(([p, w, h, c]) => {
    const n = nrm(p), u = nrm(cross(Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], n)), k = cross(n, u), D = Math.hypot(...p);
    return [v3(n), v3(u.map(x => x * D / w)), v3(k.map(x => x * D / h)), v3(c)];
  });
  const waves = [...Array(NW)].map((_, i) => { const x = i / (NW - 1), g = (c, w) => Math.exp(-(((x - c) / w) ** 2)); return [g(.12, .26), g(.5, .24), g(.88, .26)] });
  const sum = [0, 1, 2].map(k => waves.reduce((s, w) => s + w[k], 0));
  const step = (.15 / (NW - 1)).toFixed(5);

  const VS = `#version 300 es
  in vec2 p;out vec2 q;uniform vec4 box;void main(){q=p*1.55;gl_Position=vec4(box.xy+p*box.zw,0.,1.);}`;
  // everything is a loop (nothing copied), so phones and laptops prepare it quickly
  const FS = flat => `#version 300 es
  precision highp float;in vec2 q;out vec4 o;uniform mat3 R;uniform float a;${flat ? 'uniform vec4 P[8];uniform int np;' : ''}
  const vec3 LN[8]=${arr('vec3', axes.map(x => x[0]))},LU[8]=${arr('vec3', axes.map(x => x[1]))},LV[8]=${arr('vec3', axes.map(x => x[2]))},LC[8]=${arr('vec3', axes.map(x => x[3]))};
  const vec3 K[${NW}]=${arr('vec3', waves.map(w => v3(w.map((x, k) => x / sum[k]))))};
  vec3 E(vec3 d){d=R*d;vec3 c=vec3(0.);for(int i=0;i<8;i++){float z=dot(d,LN[i]);if(z>.05){vec2 k=vec2(dot(d,LU[i]),dot(d,LV[i]))/z;k=smoothstep(0.,.75,clamp(1.-k*k,0.,1.));c+=k.x*k.y*LC[i];}}return c;}
  ${flat ? `
  vec3 bev(vec3 p,vec3 n){vec3 m=n;for(int i=0;i<np;i++){float k=clamp(1.-(P[i].w-dot(P[i].xyz,p))/.06,0.,1.);if(dot(P[i].xyz,n)<.99)m+=P[i].xyz*k*k;}return normalize(m);}
  float ex(vec3 p,vec3 d,out vec3 n){float t=1e3;n=d;for(int i=0;i<np;i++){float k=dot(P[i].xyz,d);if(k>1e-4){float s=(P[i].w-dot(P[i].xyz,p))/k;if(s<t){t=s;n=P[i].xyz;}}}return max(t,0.);}`
  : `
  vec3 bev(vec3 p,vec3 n){return n;}
  float ex(vec3 p,vec3 d,out vec3 n){float t=max(-2.*dot(p,d),0.);n=normalize(p+d*t);return t;}`}
  float F(float c,float r){float f=(r-1.)/(r+1.);f*=f;return f+(1.-f)*pow(1.-c,5.);}
  void main(){vec3 ro=vec3(0.,0.,7.)*R,rd=normalize(vec3(q,-7.))*R,n=vec3(0.);float N=-1e3,X=1e3,px=fwidth(q.x);
  ${flat ? `for(int i=0;i<np;i++){float k=dot(P[i].xyz,rd),s=(P[i].w-dot(P[i].xyz,ro))/k;if(k<0.){if(s>N){N=s;n=P[i].xyz;}}else if(s<X)X=s;}`
  : `float b=dot(ro,rd),h=b*b-dot(ro,ro)+1.;h=h>0.?sqrt(h):-sqrt(-h);N=-b-h;X=-b+h;`}
    float g=X-N;if(g<=0.){o=vec4(0.);return;}
    float cov=smoothstep(0.,px*4.,g),j=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*${step};
    vec3 p0=ro+rd*N;${flat ? '' : 'n=normalize(p0);'}n=bev(p0,n);
    float e=clamp(-dot(rd,n),0.,1.),f=F(e,1.47);vec3 c=vec3(0.);
    for(int w=0;w<${NW};w++){float ior=1.4+${step}*float(w)+j,v=1.;vec3 d=refract(rd,n,1./ior),p=p0,m,s=vec3(0.);
      for(int i=0;i<${small ? 4 : 5};i++){float t=ex(p,d,m);p+=d*t;vec3 b=bev(p,m),r=refract(d,-b,ior);bool out1=dot(r,r)>.01;
        float ff=out1?F(clamp(dot(r,b),0.,1.),ior):1.;d=reflect(d,m);p-=m*1e-4;
        if(out1){s+=v*(1.-ff)*E(r);v*=ff;if(v<.05)break;}}
      c+=s*K[w];}
    c=c*(1.-f)+E(reflect(rd,n))*f*1.3;c+=vec3(.10,.25,.7)*pow(1.-e,3.)*.35;
    c=1.-exp(-c*1.15);c*=cov*a;o=vec4(c,max(c.r,max(c.g,c.b)));}`;

  /* ---------- shapes as planes: normal + distance ---------- */
  const pl = (n, h) => [...nrm(n), h / Math.hypot(...n)];
  const pyrA = 1.05, pyrB = .72, pyrW = .98, H = pyrA + pyrB;
  const SHAPES = {
    cube: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(n => pl(n, .8)),
    octa: [1, -1].flatMap(x => [1, -1].flatMap(y => [1, -1].map(z => pl([x / .85, y / 1.25, z / .85], 1)))),
    pyr: [pl([0, -1, 0], pyrB), ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => pl([x * H, pyrW, z * H], pyrW * pyrA))],
    sphere: []
  };
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const build = flat => { const pr = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS(flat)]]) { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(pr, x) } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); return { pr } };
  let flatP, ballP;
  const finish = p => { if (!gl.getProgramParameter(p.pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p.pr)); return false } for (const k of ['R', 'a', 'box', 'P', 'np']) p[k] = gl.getUniformLocation(p.pr, k); return true };
  for (const k in SHAPES) SHAPES[k] = { n: SHAPES[k].length, d: new Float32Array(SHAPES[k].flat()) };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

  /* ---------- where each shape is while a section is on screen ----------
     [x, y, size, brightness]: x and y in screen parts, size in parts of the smaller screen side */
  const WIDE = {
    cube:   [[.745, .48, .53, 1], [1.0, .60, .28, .8], [.0, .16, .28, .7], [.99, .90, .28, .7], [.0, .88, .32, .8], [.93, .20, .32, .9], [.97, .84, .30, .8], [.0, .72, .28, .7], [.97, .82, .34, .9], [.0, .14, .30, .8], [.02, .86, .34, .8], [.86, .30, .34, .9]],
    sphere: [[.92, .17, .19, 1], [.01, .62, .24, .8], [.99, .84, .24, .8], [.0, .24, .22, .8], [.99, .16, .22, .8], [.05, .84, .24, .9], [.50, .11, .14, .8], [1.0, .66, .22, .8], [.03, .18, .22, .9], [.94, .74, .26, .9], [.97, .14, .24, .9], [.12, .70, .22, .9]],
    pyr:    [[.90, .84, .22, 1], [.0, .94, .20, .7], [.99, .12, .20, .7], [.02, .92, .20, .7], [.99, .86, .22, .8], [.50, .90, .20, .8], [.03, .20, .20, .8], [.50, .97, .18, .5], [.98, .20, .22, .8], [.50, .95, .18, .6], [.99, .88, .20, .8], [.70, .86, .20, .9]],
    octa:   [[.555, .13, .13, .9], [.985, .88, .16, .7], [.01, .90, .17, .7], [.98, .13, .16, .7], [.02, .14, .15, .8], [.97, .84, .16, .8], [.04, .88, .18, .8], [.99, .14, .16, .7], [.02, .88, .17, .8], [.97, .16, .15, .7], [.03, .12, .15, .8], [.30, .16, .15, .9]]
  };
  const TALL = {
    cube:   [[.66, .79, .62, 1], [1.10, .52, .36, .45], [-.08, .14, .34, .4], [1.08, .92, .36, .4], [-.08, .94, .36, .4], [.98, .13, .38, .7], [1.06, .90, .40, .6], [-.08, .50, .34, .4], [1.0, .92, .42, .6], [.02, .10, .36, .6], [1.0, .06, .36, .6], [.90, .14, .40, .7]],
    sphere: [[.15, .70, .24, 1], [-.02, .90, .28, .5], [1.02, .88, .26, .5], [-.02, .52, .26, .5], [1.0, .08, .26, .5], [.02, .88, .28, .7], [.02, .10, .24, .6], [1.0, .90, .28, .5], [.0, .08, .24, .6], [.98, .90, .28, .6], [.0, .94, .26, .5], [.06, .88, .26, .7]],
    pyr:    [[.22, .92, .26, .9], [1.04, .60, .20, .3], [1.03, .30, .20, .3], [1.03, .16, .20, .4], [1.02, .94, .22, .5], [1.0, .62, .22, .5], [1.02, .10, .22, .5], [-.03, .92, .22, .4], [1.02, .10, .20, .5], [.0, .92, .22, .5], [1.02, .92, .22, .5], [.96, .90, .24, .7]],
    octa:   [[.92, .12, .18, .9], [-.04, .20, .18, .4], [-.03, .92, .18, .4], [-.02, .12, .18, .4], [-.02, .10, .18, .5], [.02, .12, .18, .6], [.0, .92, .20, .5], [1.02, .12, .18, .4], [.0, .92, .18, .5], [1.0, .10, .18, .5], [.0, .10, .18, .5], [.04, .12, .18, .7]]
  };
  const CUBE_Z = .7;
  const SPIN = { cube: [.55, .92, .16], sphere: [.1, .5, .25], pyr: [.32, .2, .28], octa: [.25, .6, .34] };
  const L = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
  const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++)for (let j = 0; j < 3; j++)r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return r };
  const rx = t => { const c = Math.cos(t), s = Math.sin(t); return [1, 0, 0, 0, c, -s, 0, s, c] }, ry = t => { const c = Math.cos(t), s = Math.sin(t); return [c, 0, s, 0, 1, 0, -s, 0, c] }, rz = t => { const c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0, 0, 0, 1] };

  let W = 0, Hh = 0, q = small ? Math.min(1.5, S.dpr) : Math.min(2, Math.max(1.6, S.dpr));
  let pos = 0, show = 0, mx = 0, my = 0;
  const size = () => { W = S.w; Hh = S.h; cv.width = Math.round(W * q); cv.height = Math.round(Hh * q); gl.viewport(0, 0, cv.width, cv.height) };
  const where = y => { const m = S.marks; let i = 0; while (i < m.length - 2 && y > m[i + 1]) i++; const k = (y - m[i]) / Math.max(1, m[i + 1] - m[i]); return i + Math.min(1, Math.max(0, k)) };
  const mat = new Float32Array(9);

  let last = 0, t = 0, slow = 0, seen = 0, ms = 0, need = true, odd = false;
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = now - last;
    if (S.hidden) { last = now; return }
    if (S.calm && !need) return;
    // phones: 30 pictures a second is enough while nobody scrolls, and it saves battery
    odd = !odd; if (small && odd && now - S.moved > 400) return;
    const dt = Math.min(.05, raw / 1000); last = now;
    // quality control: go one step down when most of the last 60 frames were slow
    if (raw < 250) { ms = ms * .95 + raw * .05; if (raw > (small && now - S.moved > 400 ? 45 : 24)) slow++; if (++seen === 60) { if (slow > 35 && q > .6) { q = Math.max(.6, q * .8); size() } seen = slow = 0; say({ q, ms }) } }
    if (!S.calm) t += dt;
    // small scrolls: shapes glide. Big jumps: they fade out, change place unseen, and fade back in.
    const goal = where(S.y), gap = goal - pos;
    if (S.calm) { pos = goal; show = 1 }
    else if (Math.abs(gap) > .75) { show = Math.max(0, show - dt * 7); if (show === 0) pos = goal }
    else { pos += Math.max(-1.3 * dt, Math.min(1.3 * dt, gap * (1 - Math.exp(-dt * 6)))); show = Math.min(1, show + dt * 2.6) }
    need = false;
    mx = L(mx, S.tx, 1 - Math.exp(-dt * 4)); my = L(my, S.ty, 1 - Math.exp(-dt * 4));
    const set = W / Hh > .95 ? WIDE : TALL, unit = Math.min(W, Hh * 1.15), i = Math.min(S.marks.length - 2, Math.floor(pos)), k = ease(pos - i), arc = Math.sin(k * Math.PI);
    gl.clear(gl.COLOR_BUFFER_BIT);
    let n = 0;
    for (const name in set) {
      const a = set[name][i], b = set[name][i + 1]; n++;
      // a shape that has to cross the text becomes almost invisible on the way
      const light = L(a[3], b[3], k) * show * (1 - Math.min(.92, Math.abs(a[0] - b[0]) * 1.5) * arc);
      if (light < .02) continue;
      const s = L(a[2], b[2], k) * unit * (.94 + .06 * show), x = L(a[0], b[0], k) * W + mx * s * .09, y = L(a[1], b[1], k) * Hh + Math.sin(t * .7 + n * 1.7) * s * .035 + my * s * .09;
      const half = s * .5 * 1.55 / 1.05, [ax, ay, sp] = SPIN[name];
      if (x + half < 0 || x - half > W || y + half < 0 || y - half > Hh) continue;
      const turn = ay + (name === 'cube' ? Math.sin(t * .28) * .32 : t * sp) + pos * .8;
      mat.set(mul(rz((name === 'cube' ? CUBE_Z : 0) + Math.sin(t * .4 + n) * .08 + pos * .12), mul(rx(ax + my * .25 + Math.sin(t * .3 + n) * .1), ry(turn + mx * .4))));
      const p = name === 'sphere' ? ballP : flatP; gl.useProgram(p.pr);
      if (p === flatP) { gl.uniform4fv(p.P, SHAPES[name].d); gl.uniform1i(p.np, SHAPES[name].n) }
      gl.uniformMatrix3fv(p.R, true, mat); gl.uniform1f(p.a, light);
      gl.uniform4f(p.box, x / W * 2 - 1, 1 - y / Hh * 2, half / W * 2, half / Hh * 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  const start = () => { size(); pos = where(S.y); say({ on: 1, q }); requestAnimationFrame(t => { last = t; frame(t) }) };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); say({ fail: 3 }) });
  // prepare in the background once the page is on screen; the page never waits for it
  const prepare = () => {
    flatP = build(true); ballP = build(false); let tries = 0;
    (function ready() { const done = !par ? ++tries > 20 : [flatP, ballP].every(p => gl.getProgramParameter(p.pr, par.COMPLETION_STATUS_KHR)); if (!done) return setTimeout(ready, 40); if (finish(flatP) && finish(ballP)) start(); else fallback() })();
  };
  prepare();
  return change => { Object.assign(S, change); if ('y' in change) S.moved = performance.now(); if (W && (S.w !== W || S.h !== Hh)) size(); need = true };
  }

  /* ---------- the page side ---------- */
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STOPS = ['top', 'work', 'fromto', 'edits', 'services', 'how', 'about', 'assets', 'learn', 'reviews', 'contact', 'links'];
  let cv = document.getElementById('glass'), send = () => { };
  const info = window.__glass = { on: false, q: 0, ms: 0, where: '' };
  const measure = () => {
    const max = root.scrollHeight - innerHeight, y = scrollY;
    return { w: cv.clientWidth, h: cv.clientHeight, marks: STOPS.map((id, i) => { const r = document.getElementById(id).getBoundingClientRect(); return i ? Math.min(max - (STOPS.length - 1 - i), r.top + y + r.height / 2 - innerHeight / 2) : 0 }) };
  };
  const state = () => ({ small: Math.min(innerWidth, innerHeight) < 700, dpr: devicePixelRatio || 1, calm: calm.matches, hidden: document.hidden, y: scrollY, tx: 0, ty: 0, moved: 0, ...measure() });
  // a still picture of the cube holds the place until the live glass is ready
  const ready = () => root.classList.remove('gl-wait'), early = () => { if (scrollY > innerHeight * .3) ready(); else if (root.classList.contains('gl-wait')) addEventListener('scroll', early, { passive: true, once: true }) };
  if (scrollY < innerHeight * .3) { root.classList.add('gl-wait'); addEventListener('scroll', early, { passive: true, once: true }) }
  const hear = m => { if (m.fail) { cv.style.display = 'none'; root.classList.add('no-gl'); ready(); send = () => { } } else { if (m.on) { info.on = true; ready() } if (m.q) info.q = m.q; if (m.ms) info.ms = m.ms } };
  const onPage = () => { info.where = 'page'; send = engine(cv, state(), hear) || send };

  function begin() {
    let off = null;
    if (window.Worker && cv.transferControlToOffscreen) try {
      const code = `${engine};let f,q=[];onmessage=({data:d})=>{if(d.cv){if(!self.requestAnimationFrame)return postMessage({fail:1});f=engine(d.cv,d.S,m=>postMessage(m));q.forEach(c=>f&&f(c))}else f?f(d):q.push(d)}`;
      const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })), w = new Worker(url);
      const other = () => { w.terminate(); const c = cv.cloneNode(); cv.replaceWith(c); cv = c; onPage() };   // no 3D in workers here: use the page
      w.onmessage = ({ data: m }) => m.fail === 1 ? other() : hear(m);
      w.onerror = e => { e.preventDefault(); if (!info.on) other() };
      off = cv.transferControlToOffscreen(); w.postMessage({ cv: off, S: state() }, [off]); send = c => w.postMessage(c); info.where = 'worker';
    } catch { if (off) { const c = cv.cloneNode(); cv.replaceWith(c); cv = c } off = null }
    if (!off) onPage();

    let wait = 0; const redo = () => { clearTimeout(wait); wait = setTimeout(() => send(measure()), 120) };
    addEventListener('resize', redo); new ResizeObserver(redo).observe(document.body);
    addEventListener('scroll', () => send({ y: scrollY }), { passive: true });
    document.addEventListener('visibilitychange', () => send({ hidden: document.hidden }));
    calm.addEventListener('change', () => send({ calm: calm.matches }));
    if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => send({ tx: e.clientX / innerWidth * 2 - 1, ty: e.clientY / innerHeight * 2 - 1 }), { passive: true });
  }
  // the text and pictures come first, then the glass
  requestAnimationFrame(() => setTimeout(begin, 60));
})();
