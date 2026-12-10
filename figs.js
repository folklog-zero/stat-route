/* figs.js — SVG figures and interactive labs for 統計学習ルート
   Every figure is an SVG string styled by CSS classes (fg-*), so it follows the light/dark theme. */
(function () {
  'use strict';
  const FIG = (window.FIG = {});
  const LAB = (window.LAB = {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (v, d) => {
    if (d != null) return Number(v).toFixed(d);
    const r = Math.round(v * 1e6) / 1e6;
    return String(r);
  };
  FIG.fmt = fmt;

  /* ---------- statistics helpers (R type 7 quantiles, n-1 variance) ---------- */
  const S = (FIG.stats = {
    sum: (a) => a.reduce((s, v) => s + v, 0),
    mean: (a) => S.sum(a) / a.length,
    sorted: (a) => [...a].sort((x, y) => x - y),
    q: (a, p) => {
      const s = S.sorted(a), h = (s.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
      return s[lo] + (h - lo) * (s[hi] - s[lo]);
    },
    median: (a) => S.q(a, 0.5),
    variance: (a) => { const m = S.mean(a); return S.sum(a.map((v) => (v - m) ** 2)) / (a.length - 1); },
    sd: (a) => Math.sqrt(S.variance(a)),
  });

  function ticks(min, max, n) {
    n = n || 5;
    const span = max - min || 1, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), e = raw / mag;
    const step = (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1) * mag;
    const out = [];
    for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  FIG.ticks = ticks;

  /* frame: returns scales and axis markup */
  function frame(o) {
    const W = o.W || 440, H = o.H || 230;
    const m = Object.assign({ l: o.ylab ? 52 : 40, r: 14, t: 14, b: o.xlab ? 46 : 28 }, o.m || {});
    const [x0, x1] = o.xr, [y0, y1] = o.yr || [0, 1];
    const X = (v) => m.l + ((v - x0) / (x1 - x0 || 1)) * (W - m.l - m.r);
    const Y = (v) => H - m.b - ((v - y0) / (y1 - y0 || 1)) * (H - m.t - m.b);
    let g = '';
    if (!o.noY) {
      const yt = o.yt || ticks(y0, y1, o.yn || 4);
      yt.forEach((v) => {
        if (v < y0 - 1e-9 || v > y1 + 1e-9) return;
        g += `<line class="fg-grid" x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/>`;
        g += `<text class="fg-tick" x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end">${esc(o.yfmt ? o.yfmt(v) : fmt(v))}</text>`;
      });
    }
    g += `<line class="fg-ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/>`;
    if (!o.noXt) {
      const xt = o.xt || ticks(x0, x1, o.xn || 6);
      xt.forEach((v) => {
        if (v < x0 - 1e-9 || v > x1 + 1e-9) return;
        g += `<line class="fg-ax" x1="${X(v)}" x2="${X(v)}" y1="${H - m.b}" y2="${H - m.b + 4}"/>`;
        g += `<text class="fg-tick" x="${X(v)}" y="${H - m.b + 17}" text-anchor="middle">${esc(o.xfmt ? o.xfmt(v) : fmt(v))}</text>`;
      });
    }
    if (o.xlab) g += `<text class="fg-lab" x="${(m.l + W - m.r) / 2}" y="${H - 8}" text-anchor="middle">${esc(o.xlab)}</text>`;
    if (o.ylab) g += `<text class="fg-lab" transform="translate(13 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle">${esc(o.ylab)}</text>`;
    return { W, H, m, X, Y, g };
  }
  const open = (W, H, label) => `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label || '図')}">`;

  /* histogram: {data, binw, start} or {bins:[{lo,hi,n}]}, hl: [bin indices] */
  FIG.hist = function (o) {
    let bins = o.bins;
    if (!bins) {
      const d = o.data, w = o.binw;
      const s = o.start != null ? o.start : Math.floor(Math.min(...d) / w) * w;
      const e = o.end != null ? o.end : (Math.floor(Math.max(...d) / w) + 1) * w;
      bins = [];
      for (let lo = s; lo < e - 1e-9; lo += w) bins.push({ lo: +lo.toFixed(10), hi: +(lo + w).toFixed(10), n: 0 });
      d.forEach((v) => { let k = Math.floor((v - s) / w + 1e-9); k = Math.max(0, Math.min(bins.length - 1, k)); bins[k].n++; });
    }
    const ymax = o.ymax || Math.max(...bins.map((b) => b.n)) * 1.1 || 1;
    const f = frame({ W: o.w, H: o.h, xr: [bins[0].lo, bins[bins.length - 1].hi], yr: [0, ymax], xlab: o.xlab, ylab: o.ylab || '度数', xt: o.xt, xfmt: o.xfmt, yfmt: o.yfmt });
    let s = open(f.W, f.H, o.label || 'ヒストグラム') + f.g;
    bins.forEach((b, i) => {
      const x = f.X(b.lo), w = f.X(b.hi) - x, y = f.Y(b.n);
      s += `<rect class="${o.hl && o.hl.includes(i) ? 'fg-hl' : 'fg-bar'}" x="${x + 0.5}" y="${y}" width="${Math.max(0, w - 1)}" height="${f.Y(0) - y}"/>`;
    });
    return s + '</svg>';
  };

  /* stacked dot plot: {data, res, xr, mean:true, median:true} */
  FIG.dot = function (o) {
    const res = o.res || 1;
    const d = o.data.map((v) => Math.round(v / res) * res);
    const counts = {};
    d.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
    const maxc = Math.max(...Object.values(counts));
    const xr = o.xr || [Math.min(...d) - res, Math.max(...d) + res];
    const H = o.h || Math.min(260, 70 + maxc * 13);
    const f = frame({ W: o.w, H, xr, yr: [0, 1], noY: true, xlab: o.xlab, xt: o.xt, m: { l: 18, r: 18 } });
    let s = open(f.W, f.H, o.label || 'ドットプロット') + f.g;
    const r = Math.min(6, Math.max(3, (f.X(xr[0] + res) - f.X(xr[0])) / 2.2));
    Object.keys(counts).forEach((k) => {
      for (let j = 0; j < counts[k]; j++) s += `<circle class="fg-pt" cx="${f.X(+k)}" cy="${f.H - f.m.b - r - 1 - j * (2 * r + 1)}" r="${r}"/>`;
    });
    const mark = (v, cls, lab, dy) => {
      s += `<line class="${cls}" x1="${f.X(v)}" x2="${f.X(v)}" y1="${f.m.t + 4}" y2="${f.H - f.m.b}"/>`;
      s += `<text class="fg-note ${cls}-t" x="${f.X(v)}" y="${f.m.t + 4 + dy}" text-anchor="middle">${esc(lab)}</text>`;
    };
    if (o.mean) mark(S.mean(o.data), 'fg-mk', '平均 ' + fmt(+S.mean(o.data).toFixed(2)), 0);
    if (o.median) mark(S.median(o.data), 'fg-mk2', '中央値 ' + fmt(+S.median(o.data).toFixed(2)), 14);
    return s + '</svg>';
  };

  /* horizontal box plot: {data} or {five:[min,q1,med,q3,max], out:[]} */
  FIG.box = function (o) {
    let five, out = [];
    if (o.data) {
      const q1 = S.q(o.data, 0.25), q3 = S.q(o.data, 0.75), iqr = q3 - q1;
      const inside = o.data.filter((v) => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
      out = o.data.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr);
      five = [Math.min(...inside), q1, S.median(o.data), q3, Math.max(...inside)];
    } else { five = o.five; out = o.out || []; }
    const all = five.concat(out);
    const xr = o.xr || [Math.min(...all) - (five[4] - five[0]) * 0.08, Math.max(...all) + (five[4] - five[0]) * 0.08];
    const f = frame({ W: o.w, H: o.h || 130, xr, yr: [0, 1], noY: true, xlab: o.xlab, xt: o.xt, m: { l: 18, r: 18 } });
    const cy = f.m.t + (f.H - f.m.t - f.m.b) / 2, bh = 30;
    let s = open(f.W, f.H, o.label || '箱ひげ図') + f.g;
    s += `<line class="fg-wk" x1="${f.X(five[0])}" x2="${f.X(five[1])}" y1="${cy}" y2="${cy}"/><line class="fg-wk" x1="${f.X(five[3])}" x2="${f.X(five[4])}" y1="${cy}" y2="${cy}"/>`;
    s += `<line class="fg-wk" x1="${f.X(five[0])}" x2="${f.X(five[0])}" y1="${cy - 9}" y2="${cy + 9}"/><line class="fg-wk" x1="${f.X(five[4])}" x2="${f.X(five[4])}" y1="${cy - 9}" y2="${cy + 9}"/>`;
    s += `<rect class="fg-boxr" x="${f.X(five[1])}" y="${cy - bh / 2}" width="${f.X(five[3]) - f.X(five[1])}" height="${bh}"/>`;
    s += `<line class="fg-med" x1="${f.X(five[2])}" x2="${f.X(five[2])}" y1="${cy - bh / 2}" y2="${cy + bh / 2}"/>`;
    out.forEach((v) => (s += `<circle class="fg-out" cx="${f.X(v)}" cy="${cy}" r="4"/>`));
    if (o.labels) {
      const L = ['最小(ひげ)', 'Q1', '中央値', 'Q3', '最大(ひげ)'];
      [1, 2, 3].forEach((i) => (s += `<text class="fg-note" x="${f.X(five[i])}" y="${cy - bh / 2 - 6}" text-anchor="middle">${L[i]}</text>`));
    }
    return s + '</svg>';
  };

  /* several horizontal box plots on one scale: {groups:[{lab,data}], xlab, xr} */
  FIG.boxes = function (o) {
    const parts = o.groups.map((g) => {
      const d = g.data, q1 = S.q(d, 0.25), q3 = S.q(d, 0.75), iqr = q3 - q1;
      const inside = d.filter((v) => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
      return { lab: g.lab, five: [Math.min(...inside), q1, S.median(d), q3, Math.max(...inside)], out: d.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr) };
    });
    const all = parts.flatMap((p) => p.five.concat(p.out));
    const xr = o.xr || [Math.min(...all), Math.max(...all)];
    const k = parts.length, H = o.h || 70 + k * 56;
    const f = frame({ W: o.w, H, xr, yr: [0, k], noY: true, xlab: o.xlab, xt: o.xt, xfmt: o.xfmt, m: { l: o.ml || 92, r: 16 } });
    let s = open(f.W, f.H, o.label || '並列箱ひげ図') + f.g;
    parts.forEach((p, i) => {
      const cy = f.Y(k - i - 0.5), bh = 24, five = p.five;
      s += `<text class="fg-lab" x="${f.m.l - 8}" y="${cy + 4}" text-anchor="end">${esc(p.lab)}</text>`;
      s += `<line class="fg-wk" x1="${f.X(five[0])}" x2="${f.X(five[1])}" y1="${cy}" y2="${cy}"/><line class="fg-wk" x1="${f.X(five[3])}" x2="${f.X(five[4])}" y1="${cy}" y2="${cy}"/>`;
      s += `<line class="fg-wk" x1="${f.X(five[0])}" x2="${f.X(five[0])}" y1="${cy - 7}" y2="${cy + 7}"/><line class="fg-wk" x1="${f.X(five[4])}" x2="${f.X(five[4])}" y1="${cy - 7}" y2="${cy + 7}"/>`;
      s += `<rect class="fg-boxr" x="${f.X(five[1])}" y="${cy - bh / 2}" width="${f.X(five[3]) - f.X(five[1])}" height="${bh}"/>`;
      s += `<line class="fg-med" x1="${f.X(five[2])}" x2="${f.X(five[2])}" y1="${cy - bh / 2}" y2="${cy + bh / 2}"/>`;
      p.out.forEach((v) => (s += `<circle class="fg-out" cx="${f.X(v)}" cy="${cy}" r="3.5"/>`));
    });
    return s + '</svg>';
  };

  /* seeded random helpers for reproducible illustrative data */
  FIG.rng = function (seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  FIG.normals = function (n, mu, sd, seed) { const r = FIG.rng(seed), out = []; for (let i = 0; i < n; i++) { const z = Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()); out.push(mu + sd * z); } return out; };
  FIG.gammaish = function (n, shape, scale, seed) { const r = FIG.rng(seed), out = []; for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < shape; k++) s += -Math.log(r() || 1e-9); out.push(s * scale); } return out; };

  /* scatter: {pts:[[x,y]], line:{a,b}, hl:[idx], xr, yr} */
  FIG.scatter = function (o) {
    const xs = o.pts.map((p) => p[0]), ys = o.pts.map((p) => p[1]);
    const pad = (a, b) => (b - a) * 0.06 || 1;
    const xr = o.xr || [Math.min(...xs) - pad(Math.min(...xs), Math.max(...xs)), Math.max(...xs) + pad(Math.min(...xs), Math.max(...xs))];
    const yr = o.yr || [Math.min(...ys) - pad(Math.min(...ys), Math.max(...ys)), Math.max(...ys) + pad(Math.min(...ys), Math.max(...ys))];
    const f = frame({ W: o.w, H: o.h || 250, xr, yr, xlab: o.xlab, ylab: o.ylab, xt: o.xt, yt: o.yt, xfmt: o.xfmt, yfmt: o.yfmt });
    let s = open(f.W, f.H, o.label || '散布図') + f.g;
    /* clip y = a + b x to the plotting box */
    const seg = (a, b) => {
      let x0 = xr[0], x1 = xr[1];
      if (b !== 0) { const xa = (yr[0] - a) / b, xb = (yr[1] - a) / b; x0 = Math.max(x0, Math.min(xa, xb)); x1 = Math.min(x1, Math.max(xa, xb)); }
      else if (a < yr[0] || a > yr[1]) return null;
      return x1 > x0 ? [x0, x1] : null;
    };
    const lines = (o.line ? [Object.assign({ cls: 'fg-line' }, o.line)] : []).concat(o.lines || []);
    if (o.hline !== undefined) s += `<line class="fg-mk" x1="${f.X(xr[0])}" x2="${f.X(xr[1])}" y1="${f.Y(o.hline)}" y2="${f.Y(o.hline)}"/>`;
    if (o.resid && lines.length) { const L = lines[0]; o.pts.forEach((p) => (s += `<line class="fg-res" x1="${f.X(p[0])}" x2="${f.X(p[0])}" y1="${f.Y(p[1])}" y2="${f.Y(L.a + L.b * p[0])}"/>`)); }
    lines.forEach((L) => {
      const sg = seg(L.a, L.b); if (!sg) return;
      s += `<line class="${L.cls || 'fg-line'}" x1="${f.X(sg[0])}" y1="${f.Y(L.a + L.b * sg[0])}" x2="${f.X(sg[1])}" y2="${f.Y(L.a + L.b * sg[1])}"/>`;
      if (L.lab) s += `<text class="fg-note ${L.cls === 'fg-line2' ? 'fg-l2-t' : 'fg-mk-t'}" x="${f.X(sg[1]) - 4}" y="${f.Y(L.a + L.b * sg[1]) + (L.dy || -6)}" text-anchor="end">${esc(L.lab)}</text>`;
    });
    o.pts.forEach((p, i) => (s += `<circle class="${o.hl && o.hl.includes(i) ? 'fg-pthl' : 'fg-pt'}" cx="${f.X(p[0])}" cy="${f.Y(p[1])}" r="${o.hl && o.hl.includes(i) ? (o.r || 3.6) + 1.6 : o.r || 3.6}"/>`));
    if (o.title) s += `<text class="fg-lab" x="${f.m.l + 4}" y="${f.m.t + 4}">${esc(o.title)}</text>`;
    return s + '</svg>';
  };
  /* general function plot: {fns:[{f,cls,lab,labx,xr,dash}], xr, yr, xlab, ylab, xt, yt, pts:[[x,y,lab,cls]], vlines:[{x,lab}], hlines:[{y,lab}], shade:[{f,a,b,g}], w, h} */
  let plotUid = 0;
  FIG.plot = function (o) {
    const [x0, x1] = o.xr, [y0, y1] = o.yr;
    const f = frame({ W: o.w, H: o.h || 230, xr: o.xr, yr: o.yr, xlab: o.xlab, ylab: o.ylab, xt: o.xt, yt: o.yt, xfmt: o.xfmt, yfmt: o.yfmt, m: o.m, xn: o.xn, yn: o.yn });
    const id = 'pc' + ++plotUid + Math.random().toString(36).slice(2, 6);
    const L = f.X(x0), Rr = f.X(x1), T = f.Y(y1), B = f.Y(y0);
    let s = open(f.W, f.H, o.label || '関数のグラフ') + f.g + `<defs><clipPath id="${id}"><rect x="${L}" y="${T - 1}" width="${Rr - L}" height="${B - T + 2}"/></clipPath></defs><g clip-path="url(#${id})">`;
    if (o.axes !== false) {
      if (y0 < 0 && y1 > 0) s += `<line class="fg-axis" x1="${L}" x2="${Rr}" y1="${f.Y(0)}" y2="${f.Y(0)}"/>`;
      if (x0 < 0 && x1 > 0) s += `<line class="fg-axis" x1="${f.X(0)}" x2="${f.X(0)}" y1="${T}" y2="${B}"/>`;
    }
    (o.shade || []).forEach((sh) => {
      const g2 = sh.g || (() => 0), n = 120;
      let d = '';
      for (let i = 0; i <= n; i++) { const x = sh.a + ((sh.b - sh.a) * i) / n; d += (i ? ' L' : 'M') + f.X(x).toFixed(1) + ' ' + f.Y(Math.max(y0 - 1, Math.min(y1 + 1, sh.f(x)))).toFixed(1); }
      for (let i = n; i >= 0; i--) { const x = sh.a + ((sh.b - sh.a) * i) / n; d += ' L' + f.X(x).toFixed(1) + ' ' + f.Y(Math.max(y0 - 1, Math.min(y1 + 1, g2(x)))).toFixed(1); }
      s += `<path class="${sh.cls || 'fg-shade'}" d="${d} Z"/>`;
    });
    (o.hlines || []).forEach((h) => (s += `<line class="fg-mk" x1="${L}" x2="${Rr}" y1="${f.Y(h.y)}" y2="${f.Y(h.y)}"/>`));
    (o.vlines || []).forEach((v) => (s += `<line class="fg-mk" x1="${f.X(v.x)}" x2="${f.X(v.x)}" y1="${T}" y2="${B}"/>`));
    const span = y1 - y0;
    (o.fns || []).forEach((F) => {
      const a = F.xr ? F.xr[0] : x0, b = F.xr ? F.xr[1] : x1, n = F.n || 300;
      let d = '', pen = false, prev = null;
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n, y = F.f(x);
        const bad = !isFinite(y) || y < y0 - 3 * span || y > y1 + 3 * span || (prev != null && Math.abs(y - prev) > 2.5 * span);
        prev = isFinite(y) ? y : null;
        if (bad) { pen = false; continue; }
        d += (pen ? ' L' : ' M') + f.X(x).toFixed(1) + ' ' + f.Y(y).toFixed(1); pen = true;
      }
      s += `<path class="${F.cls || 'fg-curve'}"${F.dash ? ' stroke-dasharray="6 4"' : ''} fill="none" d="${d}"/>`;
    });
    s += '</g>';
    (o.fns || []).forEach((F) => {
      if (!F.lab) return;
      const lx = F.labx != null ? F.labx : (F.xr ? F.xr[1] : x1), ly = F.laby != null ? F.laby : F.f(lx);
      if (!isFinite(ly)) return;
      const yy = Math.max(T + 10, Math.min(B - 4, f.Y(ly) + (F.dy || -6)));
      s += `<text class="fg-note fg-fn-t ${F.cls || 'fg-curve'}-t" x="${Math.min(Rr - 2, f.X(lx))}" y="${yy}" text-anchor="${F.anchor || 'end'}">${esc(F.lab)}</text>`;
    });
    (o.hlines || []).forEach((h) => { if (h.lab) s += `<text class="fg-note fg-mk-t" x="${Rr - 2}" y="${f.Y(h.y) - 5}" text-anchor="end">${esc(h.lab)}</text>`; });
    (o.vlines || []).forEach((v) => { if (v.lab) s += `<text class="fg-note fg-mk-t" x="${f.X(v.x) + 4}" y="${T + 11}">${esc(v.lab)}</text>`; });
    (o.pts || []).forEach(([x, y, lab, cls]) => {
      s += `<circle class="${cls || 'fg-pthl'}" cx="${f.X(x)}" cy="${f.Y(y)}" r="4.6"/>`;
      if (lab) s += `<text class="fg-note" x="${f.X(x) + 7}" y="${f.Y(y) - 7}">${esc(lab)}</text>`;
    });
    return s + '</svg>';
  };
  /* least squares fit of [[x,y],...] */
  FIG.lsfit = function (pts) {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), mx = S.mean(xs), my = S.mean(ys);
    const sxy = S.sum(pts.map((p) => (p[0] - mx) * (p[1] - my))), sxx = S.sum(xs.map((x) => (x - mx) ** 2)), syy = S.sum(ys.map((y) => (y - my) ** 2));
    const b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy);
    return { a, b, r, r2: r * r, resid: pts.map((p) => [p[0], p[1] - a - b * p[0]]) };
  };
  /* simulated (x, y) data: {n, xr:[lo,hi], f:(x)=>mean, sd, sdf:(x)=>multiplier, seed} */
  FIG.simxy = function (o) {
    const r = FIG.rng(o.seed || 1), z = FIG.normals(o.n, 0, 1, (o.seed || 1) + 7919);
    return Array.from({ length: o.n }, (_, i) => { const x = o.xr[0] + (o.xr[1] - o.xr[0]) * r(); return [x, o.f(x) + (o.sd || 1) * (o.sdf ? o.sdf(x) : 1) * z[i]]; });
  };

  /* categorical bars: {cats, vals, ylab, prop:false, hl:[i]} */
  FIG.bars = function (o) {
    const n = o.cats.length, ymax = o.ymax || Math.max(...o.vals) * 1.15;
    const f = frame({ W: o.w, H: o.h || 230, xr: [0, n], yr: [0, ymax], noXt: true, ylab: o.ylab, xlab: o.xlab, yfmt: o.yfmt, m: { b: o.xlab ? 58 : 40 } });
    let s = open(f.W, f.H, o.label || '棒グラフ') + f.g;
    const bw = (f.X(1) - f.X(0)) * 0.62;
    o.cats.forEach((c, i) => {
      const xc = f.X(i + 0.5), y = f.Y(o.vals[i]);
      s += `<rect class="${o.hl && o.hl.includes(i) ? 'fg-hl' : 'fg-bar'}" x="${xc - bw / 2}" y="${y}" width="${bw}" height="${f.Y(0) - y}"/>`;
      s += `<text class="fg-tick" x="${xc}" y="${f.H - f.m.b + 16}" text-anchor="middle">${esc(c)}</text>`;
      if (o.show) s += `<text class="fg-note" x="${xc}" y="${y - 5}" text-anchor="middle">${esc(o.yfmt ? o.yfmt(o.vals[i]) : fmt(o.vals[i]))}</text>`;
    });
    return s + '</svg>';
  };

  /* grouped/stacked bars: {cats(x groups), keys(legend), vals:[[per key] per cat], stacked, prop} */
  FIG.gbars = function (o) {
    let vals = o.vals.map((r) => r.slice());
    if (o.prop) vals = vals.map((r) => { const t = S.sum(r); return r.map((v) => v / t); });
    const n = o.cats.length, k = o.keys.length;
    const ymax = o.stacked ? (o.prop ? 1 : Math.max(...vals.map((r) => S.sum(r))) * 1.08) : Math.max(...vals.flat()) * 1.15;
    const f = frame({ W: o.w, H: o.h || 250, xr: [0, n], yr: [0, ymax], noXt: true, ylab: o.ylab || (o.prop ? '割合' : '度数'), m: { b: 62 } });
    let s = open(f.W, f.H, o.label || '棒グラフ') + f.g;
    const gw = (f.X(1) - f.X(0)) * 0.7;
    o.cats.forEach((c, i) => {
      const x0 = f.X(i + 0.5) - gw / 2;
      let acc = 0;
      vals[i].forEach((v, j) => {
        if (o.stacked) {
          const y = f.Y(acc + v), y0 = f.Y(acc);
          s += `<rect class="fg-s${j % 4}" x="${x0}" y="${y}" width="${gw}" height="${y0 - y}"/>`;
          acc += v;
        } else {
          const w = gw / k, y = f.Y(v);
          s += `<rect class="fg-s${j % 4}" x="${x0 + j * w}" y="${y}" width="${w - 1}" height="${f.Y(0) - y}"/>`;
        }
      });
      s += `<text class="fg-tick" x="${f.X(i + 0.5)}" y="${f.H - f.m.b + 16}" text-anchor="middle">${esc(c)}</text>`;
    });
    let lx = f.m.l;
    o.keys.forEach((key, j) => {
      s += `<rect class="fg-s${j % 4}" x="${lx}" y="${f.H - 20}" width="12" height="12"/><text class="fg-tick" x="${lx + 16}" y="${f.H - 10}">${esc(key)}</text>`;
      lx += 26 + key.length * 12;
    });
    return s + '</svg>';
  };

  /* mosaic: {rows (first var), cols (second var), t:[[...]]} widths by row totals */
  FIG.mosaic = function (o) {
    const W = o.w || 440, H = o.h || 250, m = { l: 14, r: 14, t: 14, b: 44 };
    const tot = S.sum(o.t.map((r) => S.sum(r)));
    let s = open(W, H, o.label || 'モザイク図'), x = m.l;
    const iw = W - m.l - m.r - (o.rows.length - 1) * 4, ih = H - m.t - m.b;
    o.t.forEach((r, i) => {
      const rt = S.sum(r), w = (iw * rt) / tot;
      let y = m.t;
      r.forEach((v, j) => {
        const h = (ih * v) / rt - (j < r.length - 1 ? 3 : 0);
        s += `<rect class="fg-s${j % 4}" x="${x}" y="${y}" width="${w}" height="${Math.max(0, h)}"/>`;
        if (h > 16 && w > 40) s += `<text class="fg-in" x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${esc(o.cols[j])}</text>`;
        y += h + 3;
      });
      s += `<text class="fg-tick" x="${x + w / 2}" y="${H - m.b + 18}" text-anchor="middle">${esc(o.rows[i])}</text>`;
      x += w + 4;
    });
    return s + '</svg>';
  };

  /* probability tree: {a:{lab,p}[], b: [[{lab,p}]] conditional per first branch, title1, title2} */
  FIG.tree = function (o) {
    const W = o.w || 470, rows = o.b.reduce((n, r) => n + r.length, 0), H = o.h || Math.max(200, rows * 46 + 30);
    let s = open(W, H, o.label || '樹形図');
    const x0 = 14, x1 = 150, x2 = 300;
    const y0 = H / 2;
    let leaf = 0;
    const step = (H - 30) / rows;
    o.a.forEach((A, i) => {
      const kids = o.b[i];
      const yStart = 15 + leaf * step;
      const ya = yStart + (kids.length * step) / 2;
      s += `<line class="fg-br" x1="${x0}" y1="${y0}" x2="${x1}" y2="${ya}"/>`;
      s += `<text class="fg-note" x="${(x0 + x1) / 2}" y="${(y0 + ya) / 2 - 6}" text-anchor="middle">${esc(fmt(A.p))}</text>`;
      s += `<text class="fg-node" x="${x1 + 4}" y="${ya + 4}">${esc(A.lab)}</text>`;
      kids.forEach((B, j) => {
        const yb = 15 + (leaf + j) * step + step / 2;
        s += `<line class="fg-br" x1="${x1 + 4 + A.lab.length * 13}" y1="${ya}" x2="${x2}" y2="${yb}"/>`;
        s += `<text class="fg-note" x="${(x1 + x2) / 2 + 20}" y="${(ya + yb) / 2 - 5}" text-anchor="middle">${esc(fmt(B.p))}</text>`;
        const joint = +(A.p * B.p).toFixed(o.dec || 4);
        s += `<text class="fg-node" x="${x2 + 4}" y="${yb + 4}">${esc(B.lab)}</text>`;
        s += `<text class="fg-joint" x="${W - 8}" y="${yb + 4}" text-anchor="end">${esc(fmt(A.p) + '×' + fmt(B.p) + '=' + fmt(joint))}</text>`;
      });
      leaf += kids.length;
    });
    return s + '</svg>';
  };

  /* venn for two events: {a,b, pa_only, pb_only, pab, none} */
  FIG.venn = function (o) {
    const W = o.w || 400, H = o.h || 210;
    let s = open(W, H, o.label || 'ベン図');
    s += `<rect class="fg-frame" x="6" y="6" width="${W - 12}" height="${H - 12}" rx="6"/>`;
    s += `<circle class="fg-va" cx="${W / 2 - 55}" cy="${H / 2 + 6}" r="78"/><circle class="fg-vb" cx="${W / 2 + 55}" cy="${H / 2 + 6}" r="78"/>`;
    s += `<text class="fg-lab" x="${W / 2 - 110}" y="34" text-anchor="middle">${esc(o.a)}</text><text class="fg-lab" x="${W / 2 + 110}" y="34" text-anchor="middle">${esc(o.b)}</text>`;
    const t = (x, v) => (v != null ? `<text class="fg-vt" x="${x}" y="${H / 2 + 12}" text-anchor="middle">${esc(v)}</text>` : '');
    s += t(W / 2 - 92, o.pa) + t(W / 2, o.pab) + t(W / 2 + 92, o.pb);
    if (o.none != null) s += `<text class="fg-vt" x="${W - 40}" y="${H - 20}" text-anchor="middle">${esc(o.none)}</text>`;
    return s + '</svg>';
  };

  /* density curve with optional shaded region: {f, xr, shade:[a,b], ymax, xlab} */
  FIG.curve = function (o) {
    const N = 160, xs = [], ys = [];
    for (let i = 0; i <= N; i++) { const x = o.xr[0] + ((o.xr[1] - o.xr[0]) * i) / N; xs.push(x); ys.push(o.f(x)); }
    const ymax = o.ymax || Math.max(...ys) * 1.12;
    const f = frame({ W: o.w, H: o.h || 210, xr: o.xr, yr: [0, ymax], noY: !o.showY, xlab: o.xlab, xt: o.xt, m: { l: o.showY ? 46 : 18, r: 18 } });
    let s = open(f.W, f.H, o.label || '確率密度曲線') + f.g;
    if (o.shade) {
      const [a, b] = o.shade;
      let p = `M${f.X(a)} ${f.Y(0)}`;
      for (let i = 0; i <= 80; i++) { const x = a + ((b - a) * i) / 80; p += ` L${f.X(x)} ${f.Y(o.f(x))}`; }
      p += ` L${f.X(b)} ${f.Y(0)} Z`;
      s += `<path class="fg-shade" d="${p}"/>`;
    }
    s += `<path class="fg-curve" d="${xs.map((x, i) => (i ? 'L' : 'M') + f.X(x) + ' ' + f.Y(ys[i])).join(' ')}"/>`;
    (o.marks || []).forEach((mk) => { s += `<line class="fg-mk" x1="${f.X(mk.x)}" x2="${f.X(mk.x)}" y1="${f.m.t + 14}" y2="${f.Y(0)}"/>`; if (mk.lab) s += `<text class="fg-note fg-mk-t" x="${f.X(mk.x)}" y="${f.m.t + 9}" text-anchor="middle">${esc(mk.lab)}</text>`; });
    return s + '</svg>';
  };

  /* small HTML table helper: T([[..],[..]], {head:1, cap}) */
  FIG.table = function (rows, o) {
    o = o || {};
    let h = `<div class="tbl-wrap"><table class="tbl${o.cls ? ' ' + o.cls : ''}">`;
    if (o.cap) h += `<caption>${o.cap}</caption>`;
    rows.forEach((r, i) => {
      const th = (o.head !== 0 && i === 0) || false;
      h += '<tr>' + r.map((c, j) => {
        const isH = th || (o.rowhead && j === 0);
        const num = typeof c === 'number' || /^[-−+]?[\d,.]+%?$/.test(String(c).trim());
        return `<${isH ? 'th' : 'td'}${num && !isH ? ' class="n"' : ''}>${c}</${isH ? 'th' : 'td'}>`;
      }).join('') + '</tr>';
    });
    return h + '</table></div>';
  };

  /* ---------------- interactive labs ---------------- */
  const rnd = Math.random;
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* mean vs median: drag the largest value */
  LAB.meanMedian = function (el) {
    const base = [42, 48, 52, 52, 55, 58, 62, 65, 74];
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">最大の観測値を動かす: <b class="lab-v">95</b>
      <input type="range" min="74" max="300" value="95" step="1" aria-label="最大の観測値"></label>
      <p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), inp = el.querySelector('input'), out = el.querySelector('.lab-out'), lv = el.querySelector('.lab-v');
    const draw = () => {
      const v = +inp.value, d = base.concat([v]);
      lv.textContent = v;
      fig.innerHTML = FIG.dot({ data: d, res: 2, xr: [30, 310], mean: true, median: true, xlab: '数学の得点（10人）', h: 150 });
      out.innerHTML = `平均 <b>${(S.mean(d)).toFixed(1)}</b> ／ 中央値 <b>${S.median(d).toFixed(1)}</b> ／ 標準偏差 <b>${S.sd(d).toFixed(1)}</b> ／ IQR <b>${(S.q(d, 0.75) - S.q(d, 0.25)).toFixed(2)}</b>`;
    };
    inp.addEventListener('input', draw);
    draw();
  };

  /* law of large numbers: running proportion of heads */
  LAB.coin = function (el) {
    el.innerHTML = `<div class="lab-fig"></div><div class="lab-row">
      <button class="btn sm" data-n="10">10回投げる</button><button class="btn sm" data-n="100">100回</button><button class="btn sm" data-n="1000">1000回</button><button class="btn sm ghost" data-n="0">リセット</button></div><p class="lab-out"></p>`;
    let flips = [];
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = () => {
      const n = flips.length;
      if (!n) { fig.innerHTML = FIG.curve({ f: () => 0.5, xr: [0, 10], ymax: 1, xlab: '投げた回数', h: 190 }); out.textContent = 'ボタンを押してコインを投げてみよう。'; return; }
      let h = 0; const pts = [];
      const stepN = Math.max(1, Math.floor(n / 300));
      flips.forEach((v, i) => { h += v; if (i % stepN === 0 || i === n - 1) pts.push([i + 1, h / (i + 1)]); });
      const f = frame({ H: 200, xr: [1, Math.max(10, n)], yr: [0, 1], xlab: '投げた回数', ylab: '表の割合', yt: [0, 0.25, 0.5, 0.75, 1] });
      let s = open(f.W, f.H, '表の割合の推移') + f.g;
      s += `<line class="fg-mk" x1="${f.X(1)}" x2="${f.X(Math.max(10, n))}" y1="${f.Y(0.5)}" y2="${f.Y(0.5)}"/>`;
      s += `<path class="fg-curve" d="${pts.map((p, i) => (i ? 'L' : 'M') + f.X(p[0]) + ' ' + f.Y(p[1])).join(' ')}"/>`;
      fig.innerHTML = s + '</svg>';
      out.innerHTML = `${n}回中 表 <b>${h}</b> 回 → 表の割合 <b>${(h / n).toFixed(3)}</b>（真の確率 0.5 との差 ${(Math.abs(h / n - 0.5)).toFixed(3)}）`;
    };
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const k = +b.dataset.n;
      if (!k) flips = []; else for (let i = 0; i < k; i++) flips.push(rnd() < 0.5 ? 1 : 0);
      draw();
    }));
    draw();
  };

  /* permutation (randomization) test for the malaria vaccine study */
  LAB.permute = function (el, a) {
    a = a || { n1: 14, n2: 6, inf1: 5, inf2: 6, l1: 'ワクチン', l2: '偽薬' };
    const inf = a.inf1 + a.inf2, n = a.n1 + a.n2;
    const obs = a.inf2 / a.n2 - a.inf1 / a.n1;
    let sims = [];
    el.innerHTML = `<div class="lab-fig"></div><div class="lab-row">
      <button class="btn sm" data-k="1">1回シャッフル</button><button class="btn sm" data-k="100">100回</button><button class="btn sm" data-k="1000">1000回</button><button class="btn sm ghost" data-k="0">リセット</button></div><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const once = () => {
      const lab = shuffle(Array.from({ length: n }, (_, i) => (i < inf ? 1 : 0)));
      const g1 = lab.slice(0, a.n1).reduce((s, v) => s + v, 0), g2 = inf - g1;
      return +(g2 / a.n2 - g1 / a.n1).toFixed(4);
    };
    const draw = (last) => {
      if (!sims.length) { fig.innerHTML = ''; out.innerHTML = `観測された差（${a.l2}の感染率 − ${a.l1}の感染率）＝ <b>${obs.toFixed(3)}</b>。「ワクチンに効果がない」としたら、偶然だけでこの差がどれくらい出るか試そう。`; return; }
      fig.innerHTML = FIG.dot({ data: sims, res: 0.02, xr: [-0.82, 0.7], xlab: "感染率の差（シャッフル後）", h: 190 }) ;
      const ext = sims.filter((v) => v >= obs - 1e-9).length;
      out.innerHTML = `${last != null ? `今回の差: <b>${last.toFixed(3)}</b>／` : ''}シミュレーション ${sims.length} 回のうち、観測値 ${obs.toFixed(3)} 以上の差が出たのは <b>${ext}</b> 回（割合 <b>${(ext / sims.length).toFixed(4)}</b>）。`;
    };
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const k = +b.dataset.k; let last = null;
      if (!k) sims = []; else for (let i = 0; i < k; i++) { last = once(); sims.push(last); }
      draw(k === 1 ? last : null);
    }));
    draw();
  };

  /* natural-frequency icon array for Bayes */
  LAB.bayes = function (el, a) {
    a = Object.assign({ prev: 0.0035, sens: 0.89, fpr: 0.07, n: 1000 }, a || {});
    el.innerHTML = `<div class="lab-grid"></div>
      <div class="lab-ctls">
      <label class="lab-ctl">有病率 <b class="v1"></b><input type="range" min="0.0005" max="0.2" step="0.0005" value="${a.prev}" data-k="prev" aria-label="有病率"></label>
      <label class="lab-ctl">感度（病気の人が陽性） <b class="v2"></b><input type="range" min="0.5" max="0.999" step="0.001" value="${a.sens}" data-k="sens" aria-label="感度"></label>
      <label class="lab-ctl">偽陽性率（病気でない人が陽性） <b class="v3"></b><input type="range" min="0.005" max="0.3" step="0.005" value="${a.fpr}" data-k="fpr" aria-label="偽陽性率"></label></div>
      <p class="lab-out"></p>`;
    const grid = el.querySelector('.lab-grid'), out = el.querySelector('.lab-out');
    const draw = () => {
      el.querySelectorAll('input').forEach((i) => (a[i.dataset.k] = +i.value));
      el.querySelector('.v1').textContent = (a.prev * 100).toFixed(2) + '%';
      el.querySelector('.v2').textContent = (a.sens * 100).toFixed(1) + '%';
      el.querySelector('.v3').textContent = (a.fpr * 100).toFixed(1) + '%';
      const N = 10000, sick = a.prev * N, tp = sick * a.sens, fp = (N - sick) * a.fpr;
      const post = tp / (tp + fp);
      // 400 icons, each = 25 people
      const per = 25, icons = 400, nTP = Math.round(tp / per), nFN = Math.round((sick - tp) / per), nFP = Math.round(fp / per);
      let h = '';
      for (let i = 0; i < icons; i++) {
        const c = i < nTP ? 'tp' : i < nTP + nFN ? 'fn' : i < nTP + nFN + nFP ? 'fp' : 'tn';
        h += `<i class="ic ${c}"></i>`;
      }
      grid.innerHTML = h;
      out.innerHTML = `1万人あたり：病気かつ陽性 <b>${tp.toFixed(0)}</b> 人、病気でないのに陽性 <b>${fp.toFixed(0)}</b> 人。<br>陽性と出た人が本当に病気である確率 = ${tp.toFixed(0)} ÷ (${tp.toFixed(0)} + ${fp.toFixed(0)}) ≈ <b>${post.toFixed(3)}</b>
        <span class="lab-key"><i class="ic tp"></i>病気・陽性 <i class="ic fn"></i>病気・陰性 <i class="ic fp"></i>病気でない・陽性 <i class="ic tn"></i>病気でない・陰性（1マス=25人）</span>`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
    draw();
  };

  /* four sampling methods on a 6x10 population with 6 strata/clusters */
  LAB.sampling = function (el) {
    const G = 6, P = 10; // 6 groups (rows) x 10 units
    el.innerHTML = `<div class="lab-pop"></div><div class="lab-row">
      <button class="btn sm" data-m="srs">単純無作為抽出</button><button class="btn sm" data-m="strat">層別抽出</button><button class="btn sm" data-m="clus">集落抽出</button><button class="btn sm" data-m="multi">多段抽出</button></div><p class="lab-out"></p>`;
    const pop = el.querySelector('.lab-pop'), out = el.querySelector('.lab-out');
    const draw = (sel, note) => {
      let h = '';
      for (let g = 0; g < G; g++) {
        h += `<div class="pop-row"><span class="pop-lab">${'ABCDEF'[g]}</span>`;
        for (let u = 0; u < P; u++) h += `<i class="pu${sel.has(g * P + u) ? ' on' : ''}"></i>`;
        h += '</div>';
      }
      pop.innerHTML = h; out.innerHTML = note;
    };
    const pick = (arr, k) => shuffle(arr.slice()).slice(0, k);
    const all = Array.from({ length: G * P }, (_, i) => i);
    const M = {
      srs: () => [new Set(pick(all, 12)), '<b>単純無作為抽出</b>：60人全体から12人を、どの組合せも同じ確率で選ぶ。グループに関係なく散らばる。'],
      strat: () => { const s = new Set(); for (let g = 0; g < G; g++) pick(all.slice(g * P, g * P + P), 2).forEach((v) => s.add(v)); return [s, '<b>層別抽出</b>：A〜Fを「層」とみなし、<em>すべての層</em>から2人ずつ無作為に選ぶ。層の中が似ているときに有効。']; },
      clus: () => { const s = new Set(); pick([0, 1, 2, 3, 4, 5], 2).forEach((g) => all.slice(g * P, g * P + P).forEach((v) => s.add(v))); return [s, '<b>集落抽出</b>：A〜Fを「集落」とみなし、集落を2つ無作為に選んで<em>その全員</em>を調べる。']; },
      multi: () => { const s = new Set(); pick([0, 1, 2, 3, 4, 5], 3).forEach((g) => pick(all.slice(g * P, g * P + P), 4).forEach((v) => s.add(v))); return [s, '<b>多段抽出</b>：まず集落を3つ選び、次に各集落の中から4人ずつ無作為に選ぶ（2段階）。']; },
    };
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { const [s, n] = M[b.dataset.m](); draw(s, n); }));
    draw(new Set(), 'ボタンを押すと、各抽出法で選ばれる人（色付き）が表示されます。行 A〜F はグループ（地域・学部など）。');
  };

  /* expected value as a long-run average */
  LAB.expect = function (el, a) {
    a = a || { xs: [0, 137, 170], ps: [0.2, 0.55, 0.25], unit: 'ドル' };
    const ev = a.xs.reduce((s, x, i) => s + x * a.ps[i], 0);
    let n = 0, tot = 0;
    el.innerHTML = `<div class="lab-row"><button class="btn sm" data-k="1">1人</button><button class="btn sm" data-k="100">100人</button><button class="btn sm" data-k="10000">1万人</button><button class="btn sm ghost" data-k="0">リセット</button></div><p class="lab-out"></p>`;
    const out = el.querySelector('.lab-out');
    const draw = () => { out.innerHTML = n ? `${n.toLocaleString()} 人の平均購入額 = <b>${(tot / n).toFixed(2)}</b> ${a.unit}（期待値 ${ev.toFixed(2)} ${a.unit}）` : `期待値 E(X) = ${ev.toFixed(2)} ${a.unit}。学生をシミュレーションで増やして、平均が近づくか見てみよう。`; };
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const k = +b.dataset.k;
      if (!k) { n = 0; tot = 0; } else for (let i = 0; i < k; i++) { let u = rnd(), j = 0; while (j < a.ps.length - 1 && u > a.ps[j]) { u -= a.ps[j]; j++; } tot += a.xs[j]; n++; }
      draw();
    }));
    draw();
  };

  /* ---------------- probability distributions ---------------- */
  const D = (FIG.dist = {});
  D.lgamma = function lg(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lg(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5;
    for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  };
  D.erfc = function (x) {
    const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  };
  D.pnorm = (x, mu, sd) => 0.5 * D.erfc(-(x - (mu || 0)) / ((sd || 1) * Math.SQRT2));
  D.dnorm = (x, mu, sd) => { mu = mu || 0; sd = sd || 1; return Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI)); };
  D.qnorm = function (p, mu, sd) {
    mu = mu || 0; sd = sd || 1;
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    const a = [-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2, -3.066479806614716e1, 2.506628277459239];
    const b = [-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1, -1.328068155288572e1];
    const c = [-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    const d = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
    let q, r, z;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else { q = p - 0.5; r = q * q; z = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    return mu + sd * z;
  };
  D.lchoose = (n, k) => D.lgamma(n + 1) - D.lgamma(k + 1) - D.lgamma(n - k + 1);
  D.choose = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; k = Math.min(k, n - k); for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
  D.dbinom = (k, n, p) => { if (k < 0 || k > n || k !== Math.floor(k)) return 0; if (p === 0) return k === 0 ? 1 : 0; if (p === 1) return k === n ? 1 : 0; return Math.exp(D.lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)); };
  D.pbinom = (k, n, p) => { let s = 0; for (let i = 0; i <= Math.min(k, n); i++) s += D.dbinom(i, n, p); return Math.min(1, s); };
  D.dpois = (k, l) => (k < 0 || k !== Math.floor(k) ? 0 : Math.exp(k * Math.log(l) - l - D.lgamma(k + 1)));
  D.ppois = (k, l) => { let s = 0; for (let i = 0; i <= k; i++) s += D.dpois(i, l); return Math.min(1, s); };
  D.dgeom = (n, p) => (n < 1 ? 0 : Math.pow(1 - p, n - 1) * p);
  D.dnbinom = (n, k, p) => (n < k ? 0 : Math.exp(D.lchoose(n - 1, k - 1) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  function gser(a, x) { let ap = a, sum = 1 / a, del = sum; for (let i = 0; i < 1000; i++) { ap += 1; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; } return sum * Math.exp(-x + a * Math.log(x) - D.lgamma(a)); }
  function gcf(a, x) { let b = x + 1 - a, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; } return Math.exp(-x + a * Math.log(x) - D.lgamma(a)) * h; }
  D.gammaQ = (a, x) => (x <= 0 ? 1 : x < a + 1 ? 1 - gser(a, x) : gcf(a, x));
  D.pchisqUpper = (x, df) => D.gammaQ(df / 2, x / 2);
  D.dchisq = (x, df) => (x <= 0 ? (df === 2 ? 0.5 : df < 2 ? Infinity : 0) : Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - (df / 2) * Math.log(2) - D.lgamma(df / 2)));
  D.qchisqUpper = (p, df) => { let lo = 0, hi = 1000; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (D.pchisqUpper(m, df) > p) lo = m; else hi = m; } return (lo + hi) / 2; };

  function betacf(a, b, x) {
    const FP = 1e-300, qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - (qab * x) / qap; if (Math.abs(d) < FP) d = FP; d = 1 / d; let h = d;
    for (let m = 1; m <= 400; m++) {
      const m2 = 2 * m;
      let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d; h *= d * c;
      aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FP) d = FP; c = 1 + aa / c; if (Math.abs(c) < FP) c = FP; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-15) break;
    }
    return h;
  }
  D.ibeta = (x, a, b) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(D.lgamma(a + b) - D.lgamma(a) - D.lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b;
  };
  D.pt = (t, df) => { const p = 0.5 * D.ibeta(df / (df + t * t), df / 2, 0.5); return t >= 0 ? 1 - p : p; };
  D.ptUpper = (t, df) => { const p = 0.5 * D.ibeta(df / (df + t * t), df / 2, 0.5); return t >= 0 ? p : 1 - p; };
  D.dt = (t, df) => Math.exp(D.lgamma((df + 1) / 2) - D.lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - ((df + 1) / 2) * Math.log(1 + (t * t) / df));
  D.qt = (p, df) => { let lo = -1e3, hi = 1e3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (D.pt(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; };
  D.pfUpper = (f, d1, d2) => (f <= 0 ? 1 : D.ibeta(d2 / (d2 + d1 * f), d2 / 2, d1 / 2));
  D.df = (f, d1, d2) => (f <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * f) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * f + d2)) - Math.log(f) - (D.lgamma(d1 / 2) + D.lgamma(d2 / 2) - D.lgamma((d1 + d2) / 2))));
  D.qfUpper = (p, d1, d2) => { let lo = 0, hi = 2000; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (D.pfUpper(m, d1, d2) > p) lo = m; else hi = m; } return (lo + hi) / 2; };

  /* t curve (optionally with normal overlay) and shading */
  FIG.tcurve = function (o) {
    const df = o.df, xr = o.xr || [-4.5, 4.5];
    const f = frame({ W: o.w, H: o.h || 180, xr, yr: [0, 0.44], noY: true, xlab: o.xlab || 't', xt: o.xt, m: { l: 18, r: 18 } });
    let s = open(f.W, f.H, o.label || 't分布') + f.g;
    (o.shade || []).forEach((iv) => {
      const a = Math.max(xr[0], iv[0]), b = Math.min(xr[1], iv[1]); if (b <= a) return;
      let pth = `M${f.X(a)} ${f.Y(0)}`;
      for (let i = 0; i <= 80; i++) { const x = a + ((b - a) * i) / 80; pth += ` L${f.X(x)} ${f.Y(D.dt(x, df))}`; }
      s += `<path class="fg-shade" d="${pth} L${f.X(b)} ${f.Y(0)} Z"/>`;
    });
    const path = (fn) => { let cp = ''; for (let i = 0; i <= 160; i++) { const x = xr[0] + ((xr[1] - xr[0]) * i) / 160; cp += (i ? ' L' : 'M') + f.X(x) + ' ' + f.Y(fn(x)); } return cp; };
    if (o.normal) s += `<path class="fg-mk" fill="none" d="${path((x) => D.dnorm(x))}"/>`;
    s += `<path class="fg-curve" d="${path((x) => D.dt(x, df))}"/>`;
    (o.marks || []).forEach((mk) => { s += `<line class="fg-mk" x1="${f.X(mk.x)}" x2="${f.X(mk.x)}" y1="${f.m.t + 14}" y2="${f.Y(0)}"/>`; if (mk.lab) s += `<text class="fg-note fg-mk-t" x="${f.X(mk.x)}" y="${f.m.t + 9}" text-anchor="middle">${esc(mk.lab)}</text>`; });
    return s + '</svg>';
  };

  /* normal curve with shaded regions: {mu, sd, shade:[[a,b],...], xt, marks:[{x,lab}], xlab, zlab:true} */
  FIG.normal = function (o) {
    const mu = o.mu || 0, sd = o.sd || 1, k = o.k || 3.6, xr = o.xr || [mu - k * sd, mu + k * sd];
    const xt = o.xt || [-3, -2, -1, 0, 1, 2, 3].map((z) => +(mu + z * sd).toFixed(6));
    const f = frame({ W: o.w, H: o.h || 190, xr, yr: [0, D.dnorm(mu, mu, sd) * 1.12], noY: true, xlab: o.xlab, xt, xfmt: o.xfmt, m: { l: 18, r: 18 } });
    let s = open(f.W, f.H, o.label || '正規分布') + f.g;
    (o.shade || []).forEach((iv) => {
      const a = Math.max(xr[0], iv[0]), b = Math.min(xr[1], iv[1]);
      if (b <= a) return;
      let pth = `M${f.X(a)} ${f.Y(0)}`;
      for (let i = 0; i <= 80; i++) { const x = a + ((b - a) * i) / 80; pth += ` L${f.X(x)} ${f.Y(D.dnorm(x, mu, sd))}`; }
      s += `<path class="fg-shade" d="${pth} L${f.X(b)} ${f.Y(0)} Z"/>`;
    });
    let cp = '';
    for (let i = 0; i <= 160; i++) { const x = xr[0] + ((xr[1] - xr[0]) * i) / 160; cp += (i ? ' L' : 'M') + f.X(x) + ' ' + f.Y(D.dnorm(x, mu, sd)); }
    s += `<path class="fg-curve" d="${cp}"/>`;
    (o.marks || []).forEach((mk) => {
      s += `<line class="fg-mk" x1="${f.X(mk.x)}" x2="${f.X(mk.x)}" y1="${f.m.t + 14}" y2="${f.Y(0)}"/>`;
      if (mk.lab) s += `<text class="fg-note fg-mk-t" x="${f.X(mk.x)}" y="${f.m.t + 9}" text-anchor="middle">${esc(mk.lab)}</text>`;
    });
    if (o.ptext) s += `<text class="fg-vt" x="${o.ptext[0] === 'L' ? f.m.l + 6 : f.W - f.m.r - 6}" y="${f.m.t + 14}" text-anchor="${o.ptext[0] === 'L' ? 'start' : 'end'}">${esc(o.ptext.slice(1))}</text>`;
    return s + '</svg>';
  };

  /* discrete distribution: {xs, ps, hl:[k...], curve:{mu,sd}, xlab, xt} */
  FIG.pmf = function (o) {
    const xs = o.xs, ps = o.ps, x0 = Math.min(...xs) - 0.5, x1 = Math.max(...xs) + 0.5;
    const ymax = o.ymax || Math.max(...ps, o.curve ? D.dnorm(o.curve.mu, o.curve.mu, o.curve.sd) : 0) * 1.12;
    const f = frame({ W: o.w, H: o.h || 200, xr: [x0, x1], yr: [0, ymax], xlab: o.xlab, ylab: o.ylab || '確率', xt: o.xt, yfmt: (v) => (Math.round(v * 1000) / 1000).toString() });
    let s = open(f.W, f.H, o.label || '確率分布') + f.g;
    const hl = new Set(o.hl || []);
    xs.forEach((x, i) => {
      const w = Math.max(1, (f.X(1) - f.X(0)) * 0.8), y = f.Y(ps[i]);
      s += `<rect class="${hl.has(x) ? 'fg-hl' : 'fg-bar'}" x="${f.X(x) - w / 2}" y="${y}" width="${w}" height="${f.Y(0) - y}"/>`;
    });
    if (o.curve) {
      let cp = '';
      for (let i = 0; i <= 160; i++) { const x = x0 + ((x1 - x0) * i) / 160; cp += (i ? ' L' : 'M') + f.X(x) + ' ' + f.Y(D.dnorm(x, o.curve.mu, o.curve.sd)); }
      s += `<path class="fg-line" fill="none" d="${cp}"/>`;
    }
    return s + '</svg>';
  };

  /* ---------- labs for chapters 4–6 ---------- */
  LAB.rule689 = function (el) {
    el.innerHTML = `<div class="lab-fig"></div><div class="lab-row"><button class="btn sm" data-k="1">±1σ</button><button class="btn sm" data-k="2">±2σ</button><button class="btn sm" data-k="3">±3σ</button></div><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = (k) => {
      const p = D.pnorm(k) - D.pnorm(-k);
      fig.innerHTML = FIG.normal({ mu: 0, sd: 1, shade: [[-k, k]], xlab: 'Zスコア', h: 170 });
      out.innerHTML = `平均から ±${k} 標準偏差の範囲に入る確率 = <b>${p.toFixed(4)}</b>（約 ${(p * 100).toFixed(1)}%）`;
    };
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => draw(+b.dataset.k)));
    draw(1);
  };
  LAB.binomNormal = function (el) {
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">試行回数 n: <b class="vn"></b><input type="range" min="5" max="300" step="1" value="20" data-k="n" aria-label="試行回数"></label>
      <label class="lab-ctl">成功確率 p: <b class="vp"></b><input type="range" min="0.01" max="0.99" step="0.01" value="0.10" data-k="p" aria-label="成功確率"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = () => {
      const n = +el.querySelector('[data-k=n]').value, p = +el.querySelector('[data-k=p]').value;
      el.querySelector('.vn').textContent = n; el.querySelector('.vp').textContent = p.toFixed(2);
      const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
      const lo = Math.max(0, Math.floor(mu - 4.5 * sd - 1)), hi = Math.min(n, Math.ceil(mu + 4.5 * sd + 1));
      const xs = [], ps = []; for (let k = lo; k <= hi; k++) { xs.push(k); ps.push(D.dbinom(k, n, p)); }
      fig.innerHTML = FIG.pmf({ xs, ps, curve: { mu, sd }, xlab: '成功回数 k', h: 200 });
      const ok = n * p >= 10 && n * (1 - p) >= 10;
      out.innerHTML = `np = <b>${(n * p).toFixed(1)}</b>、n(1−p) = <b>${(n * (1 - p)).toFixed(1)}</b> → 成功・失敗条件 ${ok ? '<b style="color:var(--ok)">満たす</b>：正規曲線（線）が棒によく重なる' : '<b style="color:var(--ng)">満たさない</b>：分布が歪み、正規近似はずれる'}`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
    draw();
  };
  LAB.sampDist = function (el) {
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">母比率 p: <b class="vp"></b><input type="range" min="0.02" max="0.98" step="0.01" value="0.88" data-k="p" aria-label="母比率"></label>
      <label class="lab-ctl">標本サイズ n: <b class="vn"></b><input type="range" min="10" max="2000" step="10" value="1000" data-k="n" aria-label="標本サイズ"></label>
      <div class="lab-row"><button class="btn sm" data-go="1">標本を1000回とる</button></div><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const val = (k) => +el.querySelector(`[data-k=${k}]`).value;
    const label = () => { el.querySelector('.vp').textContent = val('p').toFixed(2); el.querySelector('.vn').textContent = val('n'); };
    const run = () => {
      label();
      const p = val('p'), n = val('n'), sims = [];
      for (let r = 0; r < 1000; r++) { let x = 0; for (let i = 0; i < n; i++) if (rnd() < p) x++; sims.push(x / n); }
      const se = Math.sqrt((p * (1 - p)) / n), m = S.mean(sims), sd = S.sd(sims);
      const lo = Math.max(0, p - 4.5 * se), hi = Math.min(1, p + 4.5 * se), bw = (hi - lo) / 30;
      fig.innerHTML = FIG.hist({ data: sims, binw: bw, start: lo, end: hi + 1e-9, xlab: '標本比率 p̂', h: 190, xfmt: (v) => v.toFixed(3), xt: [p - 3 * se, p, p + 3 * se].filter((v) => v >= lo && v <= hi) });
      const ok = n * p >= 10 && n * (1 - p) >= 10;
      out.innerHTML = `1000個の p̂：平均 <b>${m.toFixed(4)}</b>、標準偏差 <b>${sd.toFixed(4)}</b>。理論値：平均 p = ${p.toFixed(2)}、SE = √(p(1−p)/n) = <b>${se.toFixed(4)}</b>。成功・失敗条件 ${ok ? '○' : '×（分布が歪みやすい）'}`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', label));
    el.querySelector('[data-go]').addEventListener('click', run);
    label(); fig.innerHTML = ''; out.textContent = 'p と n を決めて「標本を1000回とる」を押すと、標本比率のヒストグラム（標本分布）ができます。';
  };
  LAB.ciCapture = function (el) {
    el.innerHTML = `<div class="lab-fig"></div><div class="lab-row">
      <button class="btn sm on" data-cl="0.95">95%</button><button class="btn sm" data-cl="0.90">90%</button><button class="btn sm" data-cl="0.99">99%</button><button class="btn sm primary" data-go="1">25回 調査する</button></div><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const p = 0.88, n = 1000; let cl = 0.95, tot = 0, hit = 0;
    const run = () => {
      const z = D.qnorm(1 - (1 - cl) / 2), rows = [];
      for (let r = 0; r < 25; r++) { let x = 0; for (let i = 0; i < n; i++) if (rnd() < p) x++; const ph = x / n, se = Math.sqrt((ph * (1 - ph)) / n); rows.push([ph - z * se, ph + z * se, ph]); }
      const f = frame({ H: 300, xr: [0.835, 0.925], yr: [0, 26], noY: true, xlab: '母比率 p の信頼区間', xt: [0.84, 0.86, 0.88, 0.9, 0.92], m: { l: 14, r: 14 } });
      let s = open(f.W, f.H, '25本の信頼区間') + f.g + `<line class="fg-mk" x1="${f.X(p)}" x2="${f.X(p)}" y1="${f.m.t}" y2="${f.Y(0)}"/>`;
      rows.forEach((r, i) => { const ok = r[0] <= p && p <= r[1]; const y = f.Y(i + 0.8); s += `<line class="${ok ? 'fg-wk' : 'fg-line'}" x1="${f.X(r[0])}" x2="${f.X(r[1])}" y1="${y}" y2="${y}" stroke-width="2"/><circle class="${ok ? 'fg-pt' : 'fg-pthl'}" cx="${f.X(r[2])}" cy="${y}" r="3"/>`; });
      fig.innerHTML = s + '</svg>';
      const k = rows.filter((r) => r[0] <= p && p <= r[1]).length; tot += 25; hit += k;
      out.innerHTML = `今回：25本中 <b>${k}</b> 本が真の p = 0.88 を含む（色の付いた線が外れ）。累計 ${tot} 本中 ${hit} 本 = <b>${((100 * hit) / tot).toFixed(1)}%</b>（信頼水準 ${Math.round(cl * 100)}%）`;
    };
    el.querySelectorAll('[data-cl]').forEach((b) => b.addEventListener('click', () => { cl = +b.dataset.cl; tot = 0; hit = 0; el.querySelectorAll('[data-cl]').forEach((x) => x.classList.toggle('on', x === b)); run(); }));
    el.querySelector('[data-go]').addEventListener('click', run);
    run();
  };
  LAB.chisqShape = function (el) {
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">自由度 df: <b class="vd"></b><input type="range" min="1" max="12" step="1" value="3" data-k="df" aria-label="自由度"></label>
      <label class="lab-ctl">検定統計量 X²: <b class="vx"></b><input type="range" min="0" max="30" step="0.01" value="5.89" data-k="x" aria-label="検定統計量"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = () => {
      const df = +el.querySelector('[data-k=df]').value, x = +el.querySelector('[data-k=x]').value;
      el.querySelector('.vd').textContent = df; el.querySelector('.vx').textContent = x.toFixed(2);
      const top = Math.max(12, df + 5 * Math.sqrt(2 * df), x + 2);
      const fx = (t) => Math.min(D.dchisq(Math.max(t, 0.02), df), 0.6);
      fig.innerHTML = FIG.curve({ f: fx, xr: [0, top], shade: [x, top], ymax: Math.min(0.62, Math.max(...Array.from({ length: 60 }, (_, i) => fx(0.05 + (top * i) / 60))) * 1.15), xlab: 'X²', h: 180 });
      out.innerHTML = `自由度 ${df} のカイ二乗分布で X² = ${x.toFixed(2)} より右の面積（p値）= <b>${D.pchisqUpper(x, df).toFixed(4)}</b>`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
    draw();
  };

  /* ---------- labs for chapters 7–9 ---------- */
  LAB.tdist = function (el) {
    el.innerHTML = `<div class="lab-fig"></div><label class="lab-ctl">自由度 df: <b class="vd"></b><input type="range" min="1" max="60" step="1" value="3" aria-label="自由度"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out'), inp = el.querySelector('input');
    const draw = () => {
      const df = +inp.value, ts = D.qt(0.975, df);
      el.querySelector('.vd').textContent = df;
      fig.innerHTML = FIG.tcurve({ df, normal: true, shade: [[-Infinity, -ts], [ts, Infinity]], marks: [{ x: ts, lab: 't* = ' + ts.toFixed(2) }], h: 180 });
      out.innerHTML = `実線が自由度 ${df} の t分布、破線が標準正規分布。95%信頼区間に使う t* = <b>${ts.toFixed(3)}</b>（正規分布なら 1.960）。自由度が小さいほど裾が厚く、t* が大きくなります。`;
    };
    inp.addEventListener('input', draw); draw();
  };
  LAB.power = function (el) {
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">本当の効果（平均の差, mmHg）: <b class="ve"></b><input type="range" min="0" max="8" step="0.5" value="3" data-k="e" aria-label="効果の大きさ"></label>
      <label class="lab-ctl">1群あたりの人数 n: <b class="vn"></b><input type="range" min="10" max="600" step="10" value="100" data-k="n" aria-label="1群の人数"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out'), sd = 12;
    const draw = () => {
      const e = +el.querySelector('[data-k=e]').value, n = +el.querySelector('[data-k=n]').value;
      el.querySelector('.ve').textContent = e; el.querySelector('.vn').textContent = n;
      const se = Math.sqrt((2 * sd * sd) / n), crit = 1.96 * se;
      const pw = 1 - D.pnorm(crit, e, se) + D.pnorm(-crit, e, se);
      const xr = [-4.2 * se, Math.max(4.2 * se, e + 4.2 * se)], ym = D.dnorm(0, 0, se) * 1.15;
      const f = frame({ H: 190, xr, yr: [0, ym], noY: true, xlab: '観察される平均の差', m: { l: 14, r: 14 } });
      let s2 = open(f.W, f.H, '検出力') + f.g;
      const curve = (mu, cls) => { let cp = ''; for (let i = 0; i <= 160; i++) { const x = xr[0] + ((xr[1] - xr[0]) * i) / 160; cp += (i ? ' L' : 'M') + f.X(x) + ' ' + f.Y(D.dnorm(x, mu, se)); } return `<path class="${cls}" fill="none" d="${cp}"/>`; };
      [[crit, xr[1]], [xr[0], -crit]].forEach(([a, b]) => { if (b <= a) return; let pth = `M${f.X(a)} ${f.Y(0)}`; for (let i = 0; i <= 60; i++) { const x = a + ((b - a) * i) / 60; pth += ` L${f.X(x)} ${f.Y(D.dnorm(x, e, se))}`; } s2 += `<path class="fg-shade" d="${pth} L${f.X(b)} ${f.Y(0)} Z"/>`; });
      s2 += curve(0, 'fg-curve') + curve(e, 'fg-line');
      [crit, -crit].forEach((c) => (s2 += `<line class="fg-mk" x1="${f.X(c)}" x2="${f.X(c)}" y1="${f.m.t}" y2="${f.Y(0)}"/>`));
      fig.innerHTML = s2 + '</svg>';
      out.innerHTML = `紺：効果がないとき（H₀）の分布、赤：本当の効果 ${e} のときの分布。点線の外側で H₀ を棄却。<b>検出力 = ${pw.toFixed(3)}</b>（SE = ${se.toFixed(2)}、σ = 12 と仮定）`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw)); draw();
  };
  LAB.anova = function (el) {
    const z = [FIG.normals(10, 0, 1, 71), FIG.normals(10, 0, 1, 72), FIG.normals(10, 0, 1, 73)];
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">群の平均の離れ具合: <b class="vb"></b><input type="range" min="0" max="8" step="0.5" value="2" data-k="b" aria-label="群の平均の離れ具合"></label>
      <label class="lab-ctl">群の中のばらつき（標準偏差）: <b class="vw"></b><input type="range" min="0.5" max="8" step="0.5" value="3" data-k="w" aria-label="群内のばらつき"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = () => {
      const b = +el.querySelector('[data-k=b]').value, w = +el.querySelector('[data-k=w]').value;
      el.querySelector('.vb').textContent = b; el.querySelector('.vw').textContent = w;
      const mus = [-b, 0, b], g = z.map((zs, i) => zs.map((v) => 50 + mus[i] + w * v)), all = g.flat(), gm = S.mean(all);
      const ssg = g.reduce((a, x) => a + x.length * (S.mean(x) - gm) ** 2, 0), sse = g.reduce((a, x) => a + S.sum(x.map((v) => (v - S.mean(x)) ** 2)), 0);
      const F = ssg / 2 / (sse / 27), p = D.pfUpper(F, 2, 27);
      const fr = frame({ H: 190, xr: [20, 80], yr: [0, 3], noY: true, xlab: '値', m: { l: 40, r: 14 } });
      let s2 = open(fr.W, fr.H, '3群のデータ') + fr.g;
      g.forEach((x, i) => { const y = fr.Y(2.5 - i); s2 += `<text class="fg-lab" x="${fr.m.l - 6}" y="${y + 4}" text-anchor="end">${'ABC'[i]}</text>`; x.forEach((v, j) => (s2 += `<circle class="fg-pt" cx="${fr.X(Math.max(20, Math.min(80, v)))}" cy="${y + ((j % 5) - 2) * 3.2}" r="3.6"/>`)); s2 += `<line class="fg-line" x1="${fr.X(S.mean(x))}" x2="${fr.X(S.mean(x))}" y1="${y - 14}" y2="${y + 14}"/>`; });
      fig.innerHTML = s2 + '</svg>';
      out.innerHTML = `群間の平均平方 MSG = ${(ssg / 2).toFixed(1)}、群内の平均平方 MSE = ${(sse / 27).toFixed(1)} → <b>F = ${F.toFixed(2)}</b>、p値 = <b>${p < 0.0001 ? '< 0.0001' : p.toFixed(4)}</b>（df = 2, 27）。赤線は各群の平均。`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw)); draw();
  };
  LAB.lsq = function (el) {
    const r = FIG.rng(91), pts = Array.from({ length: 30 }, () => { const x = 20 + 200 * r(); return [x, 26 - 0.045 * x + FIG.normals(1, 0, 4, Math.floor(x * 997))[0]]; });
    const xs = pts.map((p2) => p2[0]), ys = pts.map((p2) => p2[1]), mx = S.mean(xs), my = S.mean(ys);
    const b1 = S.sum(pts.map((p2) => (p2[0] - mx) * (p2[1] - my))) / S.sum(xs.map((x) => (x - mx) ** 2)), b0 = my - b1 * mx;
    const sse = (a, b) => S.sum(pts.map((p2) => (p2[1] - a - b * p2[0]) ** 2)), best = sse(b0, b1);
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">切片 b₀: <b class="va"></b><input type="range" min="10" max="40" step="0.1" value="20" data-k="a" aria-label="切片"></label>
      <label class="lab-ctl">傾き b₁: <b class="vb"></b><input type="range" min="-0.15" max="0.05" step="0.001" value="0" data-k="b" aria-label="傾き"></label>
      <div class="lab-row"><button class="btn sm" data-ls="1">最小二乗直線にする</button></div><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out'), ia = el.querySelector('[data-k=a]'), ib = el.querySelector('[data-k=b]');
    const draw = (a0, b0x) => {
      const a = a0 === undefined ? +ia.value : a0, b = b0x === undefined ? +ib.value : b0x;
      el.querySelector('.va').textContent = a.toFixed(2); el.querySelector('.vb').textContent = b.toFixed(4);
      const f = frame({ H: 230, xr: [0, 240], yr: [5, 35], xlab: 'x（説明変数）', ylab: 'y（目的変数）' });
      let s2 = open(f.W, f.H, '最小二乗法') + f.g;
      pts.forEach((p2) => (s2 += `<line class="fg-mk" x1="${f.X(p2[0])}" x2="${f.X(p2[0])}" y1="${f.Y(p2[1])}" y2="${f.Y(a + b * p2[0])}"/>`));
      s2 += `<line class="fg-line" x1="${f.X(0)}" y1="${f.Y(a)}" x2="${f.X(240)}" y2="${f.Y(a + b * 240)}"/>`;
      pts.forEach((p2) => (s2 += `<circle class="fg-pt" cx="${f.X(p2[0])}" cy="${f.Y(p2[1])}" r="3.6"/>`));
      fig.innerHTML = s2 + '</svg>';
      const v = sse(a, b);
      const gap = (v - best) / best;
      out.innerHTML = `残差平方和 = <b>${v.toFixed(1)}</b>${gap < 1e-9 ? ' ← これが最小（最小二乗直線）です' : gap < 0.02 ? ' ← 最小にかなり近い' : ''}<br><span class="q-note">スライダーを動かして、残差平方和をどこまで小さくできるか試してください。</span>`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => draw()));
    el.querySelector('[data-ls]').addEventListener('click', () => { ia.value = b0; ib.value = b1; draw(b0, b1); });
    draw();
  };
  LAB.corr = function (el) {
    const z1 = FIG.normals(60, 0, 1, 81), z2 = FIG.normals(60, 0, 1, 82);
    el.innerHTML = `<div class="lab-fig"></div><label class="lab-ctl">相関の強さ（母相関）: <b class="vr"></b><input type="range" min="-1" max="1" step="0.05" value="0.7" aria-label="相関"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out'), inp = el.querySelector('input');
    const draw = () => {
      const rho = +inp.value, pts = z1.map((a, i) => [a, rho * a + Math.sqrt(Math.max(0, 1 - rho * rho)) * z2[i]]);
      el.querySelector('.vr').textContent = rho.toFixed(2);
      const xs = pts.map((p2) => p2[0]), ys = pts.map((p2) => p2[1]), mx = S.mean(xs), my = S.mean(ys);
      const R = S.sum(pts.map((p2) => (p2[0] - mx) * (p2[1] - my))) / Math.sqrt(S.sum(xs.map((x) => (x - mx) ** 2)) * S.sum(ys.map((y) => (y - my) ** 2)));
      fig.innerHTML = FIG.scatter({ pts, xr: [-3.2, 3.2], yr: [-3.6, 3.6], xlab: 'x', ylab: 'y', h: 220 });
      out.innerHTML = `この60点の標本相関係数 R = <b>${R.toFixed(3)}</b>。R² = ${(R * R).toFixed(3)}`;
    };
    inp.addEventListener('input', draw); draw();
  };
  LAB.logistic = function (el) {
    el.innerHTML = `<div class="lab-fig"></div>
      <label class="lab-ctl">切片 β₀: <b class="v0"></b><input type="range" min="-6" max="6" step="0.1" value="-2.5" data-k="a" aria-label="切片"></label>
      <label class="lab-ctl">傾き β₁: <b class="v1"></b><input type="range" min="-1.5" max="1.5" step="0.05" value="0.6" data-k="b" aria-label="傾き"></label><p class="lab-out"></p>`;
    const fig = el.querySelector('.lab-fig'), out = el.querySelector('.lab-out');
    const draw = () => {
      const a = +el.querySelector('[data-k=a]').value, b = +el.querySelector('[data-k=b]').value;
      el.querySelector('.v0').textContent = a.toFixed(1); el.querySelector('.v1').textContent = b.toFixed(2);
      const pf = (x) => 1 / (1 + Math.exp(-(a + b * x)));
      fig.innerHTML = FIG.curve({ f: pf, xr: [0, 10], ymax: 1.05, showY: true, xlab: '説明変数 x', h: 200 });
      out.innerHTML = `x = 5 のとき：log(p/(1−p)) = ${(a + 5 * b).toFixed(2)} → p = <b>${pf(5).toFixed(3)}</b>。x が1増えるとオッズは e^β₁ = ${Math.exp(b).toFixed(3)} 倍。`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw)); draw();
  };

  /* ---------- 図形・ベクトル（等倍スケール） ----------
     o = { pts:{A:[x,y]}, polys, segs:[[a,b,cls]], vecs:[[a,b,color,label,[dx,dy]]], right:[[V,A,B]], angs:[[V,A,B,lab,r]],
           sides:[[A,B,lab]], circles:[[cx,cy,r]], axes, grid, dots, lab:{k:[text,dx,dy,anchor]}, nolab, extra, cen, w, h, m, label } */
  FIG.geo = function (o) {
    const W = o.w || 320, H = o.h || 220, m = o.m || 30;
    const r1 = (v) => Math.round(v * 10) / 10;
    const P = o.pts || {};
    const pt = (k) => (Array.isArray(k) ? k : P[k]);
    const bb = Object.values(P).slice();
    (o.circles || []).forEach(([cx, cy, r, half]) => bb.push([cx - r, half ? cy : cy - r], [cx + r, cy + r]));
    (o.extra || []).forEach((q) => bb.push(q));
    (o.vecs || []).forEach(([a, b]) => bb.push(pt(a), pt(b)));
    if (o.axes) bb.push([0, 0]);
    const xs = bb.map((q) => q[0]), ys = bb.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((W - 2 * m) / (x1 - x0 || 1), (H - 2 * m) / (y1 - y0 || 1));
    const ox = (W - sc * (x1 - x0)) / 2, oy = (H - sc * (y1 - y0)) / 2;
    const X = (x) => r1(ox + (x - x0) * sc), Y = (y) => r1(H - oy - (y - y0) * sc);
    const S = (k) => { const q = pt(k); return [X(q[0]), Y(q[1])]; };
    const nrm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const keys = o.cen || Object.keys(P);
    const cen = keys.length ? keys.reduce((a, k) => { const q = S(k); return [a[0] + q[0] / keys.length, a[1] + q[1] / keys.length]; }, [0, 0]) : [W / 2, H / 2];
    const COL = { n: 'var(--navy2)', m: 'var(--mag)', g: 'var(--ok)', k: 'var(--ink)' };
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '図')}" style="max-width:${W + 40}px">`;
    if (o.grid) {
      for (let gx = Math.ceil(x0 - 0.5); gx <= Math.floor(x1 + 0.5); gx++) s += `<line class="fg-grid" x1="${X(gx)}" y1="${r1(Y(y0) + 10)}" x2="${X(gx)}" y2="${r1(Y(y1) - 10)}"/>`;
      for (let gy = Math.ceil(y0 - 0.5); gy <= Math.floor(y1 + 0.5); gy++) s += `<line class="fg-grid" x1="${r1(X(x0) - 10)}" y1="${Y(gy)}" x2="${r1(X(x1) + 10)}" y2="${Y(gy)}"/>`;
    }
    if (o.axes) {
      s += `<line class="fg-ax" x1="${r1(X(x0) - 14)}" y1="${Y(0)}" x2="${r1(X(x1) + 14)}" y2="${Y(0)}"/>`;
      s += `<line class="fg-ax" x1="${X(0)}" y1="${r1(Y(y0) + 14)}" x2="${X(0)}" y2="${r1(Y(y1) - 14)}"/>`;
      s += `<text class="fg-lab" x="${r1(X(x1) + 12)}" y="${r1(Y(0) + 15)}" text-anchor="end">${o.xlab || 'x'}</text>`;
      s += `<text class="fg-lab" x="${r1(X(0) + 7)}" y="${r1(Y(y1) - 6)}">${o.ylab || 'y'}</text>`;
    }
    (o.circles || []).forEach(([cx, cy, r, half]) => (s += half ? `<path class="fg-out" style="fill:none" d="M${X(cx - r)} ${Y(cy)}A${r1(r * sc)} ${r1(r * sc)} 0 0 1 ${X(cx + r)} ${Y(cy)}"/>` : `<circle class="fg-out" cx="${X(cx)}" cy="${Y(cy)}" r="${r1(r * sc)}"/>`));
    (o.polys || []).forEach((pl) => (s += `<polygon class="${pl.cls || 'fg-va'}" points="${(pl.pts || pl).map((k) => S(k).join(',')).join(' ')}"/>`));
    (o.segs || []).forEach(([a, b, cls]) => { const p = S(a), q = S(b); s += `<line class="${cls || 'fg-wk'}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; });
    (o.right || []).forEach(([v, a, b]) => {
      const V = S(v), ua = nrm([S(a)[0] - V[0], S(a)[1] - V[1]]), ub = nrm([S(b)[0] - V[0], S(b)[1] - V[1]]), k = 10;
      s += `<path class="fg-out" d="M${r1(V[0] + k * ua[0])} ${r1(V[1] + k * ua[1])}L${r1(V[0] + k * ua[0] + k * ub[0])} ${r1(V[1] + k * ua[1] + k * ub[1])}L${r1(V[0] + k * ub[0])} ${r1(V[1] + k * ub[1])}"/>`;
    });
    (o.angs || []).forEach(([v, a, b, lab, rr]) => {
      const V = S(v), ua = nrm([S(a)[0] - V[0], S(a)[1] - V[1]]), ub = nrm([S(b)[0] - V[0], S(b)[1] - V[1]]), r = rr || 20;
      const cr = ua[0] * ub[1] - ua[1] * ub[0];
      s += `<path class="fg-c2" d="M${r1(V[0] + r * ua[0])} ${r1(V[1] + r * ua[1])}A${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${r1(V[0] + r * ub[0])} ${r1(V[1] + r * ub[1])}"/>`;
      if (lab) { const bi = nrm([ua[0] + ub[0], ua[1] + ub[1]]); s += `<text class="fg-joint" x="${r1(V[0] + (r + 11) * bi[0])}" y="${r1(V[1] + (r + 11) * bi[1] + 4)}" text-anchor="middle">${lab}</text>`; }
    });
    (o.vecs || []).forEach(([a, b, c, lab, off]) => {
      const p = S(a), q = S(b), u = nrm([q[0] - p[0], q[1] - p[1]]), col = COL[c || 'n'] || c, hl = 9, hw = 4.5;
      const ex = [q[0] - u[0] * hl * 0.7, q[1] - u[1] * hl * 0.7];
      const bx = [q[0] - u[0] * hl, q[1] - u[1] * hl], nv = [-u[1], u[0]];
      s += `<line x1="${p[0]}" y1="${p[1]}" x2="${r1(ex[0])}" y2="${r1(ex[1])}" style="stroke:${col};stroke-width:2.2;stroke-linecap:round"/>`;
      s += `<path d="M${q[0]} ${q[1]}L${r1(bx[0] + nv[0] * hw)} ${r1(bx[1] + nv[1] * hw)}L${r1(bx[0] - nv[0] * hw)} ${r1(bx[1] - nv[1] * hw)}Z" style="fill:${col}"/>`;
      if (lab) {
        const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const d = off || [nv[0] * 13 * (nv[1] > 0 ? -1 : 1), nv[1] * 13 * (nv[1] > 0 ? -1 : 1)];
        s += `<text x="${r1(mid[0] + d[0])}" y="${r1(mid[1] + d[1] + 4)}" text-anchor="middle" style="fill:${col};font-size:12px;font-weight:700;font-style:italic">${lab}</text>`;
      }
    });
    (o.sides || []).forEach(([a, b, lab, d]) => {
      const p = S(a), q = S(b), mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let nv = nrm([-(q[1] - p[1]), q[0] - p[0]]);
      if ((mid[0] - cen[0]) * nv[0] + (mid[1] - cen[1]) * nv[1] < 0) nv = [-nv[0], -nv[1]];
      const dd = d || 13;
      s += `<text class="fg-note fg-l2-t" x="${r1(mid[0] + dd * nv[0])}" y="${r1(mid[1] + dd * nv[1] + 4)}" text-anchor="middle">${lab}</text>`;
    });
    (o.dots || []).forEach((k) => { const q = S(k); s += `<circle class="fg-pthl" cx="${q[0]}" cy="${q[1]}" r="3.6"/>`; });
    Object.keys(P).forEach((k) => {
      if ((o.nolab || []).includes(k)) return;
      const q = S(k), ov = (o.lab || {})[k];
      if (ov) { s += `<text class="fg-node" x="${r1(q[0] + ov[1])}" y="${r1(q[1] + ov[2])}" text-anchor="${ov[3] || 'middle'}">${ov[0]}</text>`; return; }
      let d = [q[0] - cen[0], q[1] - cen[1]];
      if (Math.hypot(d[0], d[1]) < 1) d = [-1, 1];
      d = nrm(d);
      s += `<text class="fg-node" x="${r1(q[0] + 13 * d[0])}" y="${r1(q[1] + 13 * d[1] + 4)}" text-anchor="middle">${k}</text>`;
    });
    return s + '</svg>';
  };

  /* ---------- 数直線（矢印つき） o = { lo, hi, lab: 5, arrows:[[from,to,color,label]], pts:[[v,label,color]] } ---------- */
  const COLV = { n: 'var(--navy2)', m: 'var(--mag)', g: 'var(--ok)', k: 'var(--ink)' };
  const minus = (v) => (v < 0 ? '−' + -v : String(v));
  FIG.numline = function (o) {
    const W = o.w || 330, lo = o.lo ?? -10, hi = o.hi ?? 10, nA = (o.arrows || []).reduce((m, a, i) => Math.max(m, (a[4] ?? i) + 1), 0), H = 50 + 20 * nA + ((o.pts || []).some((q) => q[1]) ? 10 : 0), x0 = 16, x1 = W - 16, yA = H - 26;
    const X = (v) => Math.round((x0 + ((v - lo) * (x1 - x0)) / (hi - lo)) * 10) / 10, every = o.lab || 5;
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '数直線')}" style="max-width:${W + 40}px">`;
    s += `<line class="fg-ax" x1="${x0 - 6}" y1="${yA}" x2="${x1 + 6}" y2="${yA}"/>`;
    for (let v = lo; v <= hi; v++) {
      const big = v % every === 0;
      s += `<line class="fg-ax" x1="${X(v)}" y1="${yA - (big ? 6 : 3)}" x2="${X(v)}" y2="${yA + (big ? 6 : 3)}"/>`;
      if (big) s += `<text class="fg-tick" x="${X(v)}" y="${yA + 19}" text-anchor="middle">${minus(v)}</text>`;
    }
    (o.arrows || []).forEach(([a, b, c, lab, row], i) => {
      const y = yA - 24 - 20 * (row ?? i), col = COLV[c || 'n'] || c, dir = b >= a ? 1 : -1;
      if (a === b) { s += `<circle cx="${X(a)}" cy="${y}" r="3" style="fill:${col}"/>`; return; }
      s += `<line x1="${X(a)}" y1="${y}" x2="${X(b) - dir * 6}" y2="${y}" style="stroke:${col};stroke-width:2.4"/>`;
      s += `<path d="M${X(b)} ${y}L${X(b) - dir * 8} ${y - 4.5}L${X(b) - dir * 8} ${y + 4.5}Z" style="fill:${col}"/>`;
      if (lab) s += `<text x="${(X(a) + X(b)) / 2}" y="${y - 5}" text-anchor="middle" style="fill:${col};font-size:11.5px;font-weight:700">${lab}</text>`;
    });
    (o.pts || []).forEach(([v, lab, c]) => {
      const col = COLV[c || 'm'] || c;
      s += `<circle cx="${X(v)}" cy="${yA}" r="4.2" style="fill:${col}"/>`;
      if (lab) s += `<text x="${X(v)}" y="${yA - 9}" text-anchor="middle" style="fill:${col};font-size:11.5px;font-weight:700">${lab}</text>`;
    });
    return s + '</svg>';
  };
  /* ---------- 横棒 o = { items:[[label, value, color, note]], max, unit } ---------- */
  FIG.bars = function (o) {
    const items = o.items || [], W = o.w || 330, rowH = 30, H = items.length * rowH + 10, lw = o.lw || 84, x0 = lw, x1 = W - 54;
    const mx = o.max || Math.max(...items.map((x) => Math.abs(x[1])), 1);
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '棒グラフ')}" style="max-width:${W + 40}px">`;
    items.forEach(([lab, v, c, note], i) => {
      const y = 6 + i * rowH, w = Math.max(0, ((x1 - x0) * v) / mx), col = COLV[c || 'n'] || c;
      s += `<text x="${x0 - 8}" y="${y + 17}" text-anchor="end" style="fill:var(--ink);font-size:12px">${lab}</text>`;
      s += `<rect x="${x0}" y="${y + 4}" width="${Math.round(w * 10) / 10}" height="18" rx="4" style="fill:${col}"/>`;
      s += `<text x="${x0 + w + 6}" y="${y + 17}" style="fill:var(--ink);font-size:12px;font-weight:700">${note != null ? note : v}</text>`;
    });
    return s + '</svg>';
  };
  /* ---------- 面積図 (a + b)(c + d) o = { a, b, c, d, la, lb, lc, ld, cells:[[text]] } ---------- */
  FIG.area = function (o) {
    const a = o.a, b = o.b, c = o.c ?? o.a, d = o.d ?? o.b, W = o.w || 280, m = 30;
    const sc = Math.min((W - 2 * m) / (a + b), 200 / (c + d)), H = Math.round((c + d) * sc + 2 * m);
    const X = (v) => Math.round((m + v * sc) * 10) / 10, Y = (v) => Math.round((m + v * sc) * 10) / 10;
    const fills = ['light-dark(#dbe3fb,#1d2c63)', 'light-dark(#fde7ef,#3a0c22)', 'light-dark(#fde7ef,#3a0c22)', 'light-dark(#e4f5ec,#0a2a20)'];
    const cells = o.cells || [];
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || '面積図')}" style="max-width:${W + 40}px">`;
    [[0, 0, a, c], [a, 0, b, c], [0, c, a, d], [a, c, b, d]].forEach(([x, y, w, h], i) => {
      if (w <= 0 || h <= 0) return;
      s += `<rect x="${X(x)}" y="${Y(y)}" width="${Math.round(w * sc * 10) / 10}" height="${Math.round(h * sc * 10) / 10}" style="fill:${fills[i]};stroke:var(--ink);stroke-width:1.5"/>`;
      if (cells[i]) s += `<text x="${X(x + w / 2)}" y="${Y(y + h / 2) + 5}" text-anchor="middle" style="fill:var(--ink);font-size:${Math.min(15, 6 + Math.min(w, h) * sc / 5)}px;font-weight:700">${cells[i]}</text>`;
    });
    const t = (x, y, txt) => `<text x="${x}" y="${y}" text-anchor="middle" style="fill:var(--navy2);font-size:13px;font-weight:700;font-style:italic">${txt}</text>`;
    if (a > 0) s += t(X(a / 2), m - 9, o.la ?? 'a'); if (b > 0) s += t(X(a + b / 2), m - 9, o.lb ?? 'b');
    if (c > 0) s += t(m - 12, Y(c / 2) + 4, o.lc ?? 'a'); if (d > 0) s += t(m - 12, Y(c + d / 2) + 4, o.ld ?? 'b');
    return s + '</svg>';
  };

  FIG.open = open; FIG.frame = frame; FIG.shuffle = shuffle; FIG.esc = esc;
})();
