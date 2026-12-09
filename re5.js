/* 数学の学び直し 第5章 図形と三角比（中学〜数Ⅰ・数Ⅱ） */
(function () {
  const R = String.raw, T = FIG.table;

  /* 図形用の小さな描画関数（この章専用）
     o = { pts:{A:[x,y],…}, polys:[[…keys]], segs:[[a,b,cls]], right:[[V,A,B]], angs:[[V,A,B,lab]],
           sides:[[A,B,lab]], circles:[[cx,cy,r]], axes, dots:[keys], lab:{k:[text,dx,dy,anchor]}, nolab:[keys], w, h, label } */
  function geo(o) {
    const W = o.w || 320, H = o.h || 210, m = o.m || 30;
    const r1 = (v) => Math.round(v * 10) / 10;
    const P = o.pts || {};
    const pt = (k) => (Array.isArray(k) ? k : P[k]);
    const bb = Object.values(P).slice();
    (o.circles || []).forEach(([cx, cy, r]) => bb.push([cx - r, cy - r], [cx + r, cy + r]));
    (o.extra || []).forEach((p) => bb.push(p));
    const xs = bb.map((p) => p[0]), ys = bb.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sc = Math.min((W - 2 * m) / (x1 - x0 || 1), (H - 2 * m) / (y1 - y0 || 1));
    const ox = (W - sc * (x1 - x0)) / 2, oy = (H - sc * (y1 - y0)) / 2;
    const X = (x) => r1(ox + (x - x0) * sc), Y = (y) => r1(H - oy - (y - y0) * sc);
    const S = (k) => { const p = pt(k); return [X(p[0]), Y(p[1])]; };
    const nrm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
    const keys = o.cen || Object.keys(P);
    const cen = keys.reduce((a, k) => { const s = S(k); return [a[0] + s[0] / keys.length, a[1] + s[1] / keys.length]; }, [0, 0]);
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || '図'}" style="max-width:${W + 40}px">`;
    if (o.axes) {
      s += `<line class="fg-ax" x1="${X(x0) - 14}" y1="${Y(0)}" x2="${X(x1) + 14}" y2="${Y(0)}"/>`;
      s += `<line class="fg-ax" x1="${X(0)}" y1="${Y(y0) + 14}" x2="${X(0)}" y2="${Y(y1) - 14}"/>`;
      s += `<text class="fg-lab" x="${X(x1) + 12}" y="${Y(0) + 15}" text-anchor="end">x</text>`;
      s += `<text class="fg-lab" x="${X(0) + 7}" y="${Y(y1) - 6}">y</text>`;
    }
    (o.circles || []).forEach(([cx, cy, r]) => (s += `<circle class="fg-out" cx="${X(cx)}" cy="${Y(cy)}" r="${r1(r * sc)}"/>`));
    (o.polys || []).forEach((pl) => (s += `<polygon class="fg-va" points="${pl.map((k) => S(k).join(',')).join(' ')}"/>`));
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
    (o.sides || []).forEach(([a, b, lab, d]) => {
      const p = S(a), q = S(b), mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      let nv = nrm([-(q[1] - p[1]), q[0] - p[0]]);
      if ((mid[0] - cen[0]) * nv[0] + (mid[1] - cen[1]) * nv[1] < 0) nv = [-nv[0], -nv[1]];
      const dd = d || 13;
      s += `<text class="fg-note fg-l2-t" x="${r1(mid[0] + dd * nv[0])}" y="${r1(mid[1] + dd * nv[1] + 4)}" text-anchor="middle">${lab}</text>`;
    });
    (o.dots || []).forEach((k) => { const p = S(k); s += `<circle class="fg-pthl" cx="${p[0]}" cy="${p[1]}" r="3.6"/>`; });
    Object.keys(P).forEach((k) => {
      if ((o.nolab || []).includes(k)) return;
      const p = S(k), ov = (o.lab || {})[k];
      if (ov) { s += `<text class="fg-node" x="${r1(p[0] + ov[1])}" y="${r1(p[1] + ov[2])}" text-anchor="${ov[3] || 'middle'}">${ov[0]}</text>`; return; }
      let d = [p[0] - cen[0], p[1] - cen[1]];
      if (Math.hypot(d[0], d[1]) < 1) d = [-1, 1];
      d = nrm(d);
      s += `<text class="fg-node" x="${r1(p[0] + 13 * d[0])}" y="${r1(p[1] + 13 * d[1] + 4)}" text-anchor="middle">${k}</text>`;
    });
    return s + '</svg>';
  }

  const c120 = Math.cos((2 * Math.PI) / 3), s120 = Math.sin((2 * Math.PI) / 3);

  STAT.addChapter({
    course: 're', no: 5, title: '図形と三角比',
    intro: '角と平行線、相似と三平方の定理、円の性質から始めて、三角比（sin・cos・tan）、正弦定理・余弦定理、座標を使った図形（距離・直線・円）へ進みます。第9章の三角関数と、統計の「相関係数」「距離」の考え方の土台になります。',
    sections: [
      /* ================= R5.1 ================= */
      {
        id: 'R5.1', title: '平面図形の基本',
        goals: ['平行線の角、三角形・多角形の角の性質を使える', '相似比と面積比・体積比の関係が分かる', '三平方の定理で辺の長さを求められる', '円の周・面積と円周角の性質を使える'],
        lessons: [
          { k: 'learn', title: '角の性質', items: [
            { p: '平行線と三角形の角', h: R`<ul><li><b>対頂角</b>（2直線が交わってできる向かい合う角）は等しい。</li><li>2直線が平行なとき、<b>同位角</b>・<b>錯角</b>は等しい。逆に、同位角か錯角が等しければ2直線は平行。</li><li>三角形の<b>内角の和は 180°</b>。外角は、となり合わない2つの内角の和に等しい。</li><li>n 角形の内角の和は \(180^\circ \times (n - 2)\)（対角線で三角形 n − 2 個に分けられるから）。<b>外角の和はいつも 360°</b>。</li></ul>
              ${geo({ pts: { A: [1.4, 2.6], B: [0, 0], C: [4, 0], D: [5.6, 0] }, polys: [['A', 'B', 'C']], segs: [['C', 'D']], angs: [['B', 'C', 'A', '', 18], ['A', 'B', 'C', '', 18], ['C', 'D', 'A', '外角', 22]], nolab: ['D'], cen: ['A', 'B', 'C'], label: '三角形の外角' })}
              <p class="q-note">図の外角は、となり合わない2つの内角（A と B）の和に等しくなります。</p>` },
            { t: 'num', q: '三角形の2つの角が 50° と 70° のとき、残りの角は何度ですか。', a: 60, tol: 0.0001, u: '°', e: '180 − 50 − 70 = 60。', lv: 1 },
            { t: 'num', q: '正六角形の1つの内角は何度ですか。', a: 120, tol: 0.0001, u: '°', e: R`内角の和は \(180 \times 4 = 720\)、6で割って120。外角 360 ÷ 6 = 60 から 180 − 60 と考えても同じ。`, lv: 1 },
          ] },
          { k: 'learn', title: '相似・三平方の定理・円', items: [
            { p: '相似と三平方の定理', h: R`<ul><li>形が同じで大きさだけ違う図形が<b>相似</b>。相似比が \(1 : k\) なら、面積比は \(1 : k^2\)、体積比は \(1 : k^3\)。</li></ul>
              <div class="box key"><span class="tag">三平方の定理</span><p>直角三角形で、直角をはさむ2辺を a, b、斜辺を c とすると \(a^2 + b^2 = c^2\)。</p></div>
              ${geo({ pts: { C: [0, 0], B: [4, 0], A: [0, 3] }, polys: [['A', 'B', 'C']], right: [['C', 'B', 'A']], sides: [['B', 'C', 'a'], ['C', 'A', 'b'], ['A', 'B', 'c']], label: '直角三角形' })}
              <p>よく出る直角三角形の辺の比：\(3 : 4 : 5\)、\(1 : 1 : \sqrt2\)（直角二等辺三角形）、\(1 : \sqrt3 : 2\)（30°・60°・90°）。</p>` },
            { p: '円', h: R`<ul><li>半径 r の円：周の長さ \(2\pi r\)、面積 \(\pi r^2\)（\(\pi \approx 3.14\)）。</li><li><b>円周角</b>は、同じ弧に対する<b>中心角の半分</b>。だから同じ弧に対する円周角はみな等しい。</li><li>直径に対する円周角は 90°（中心角が180°だから）。</li></ul>` },
            { t: 'num', q: '直角をはさむ2辺が 5 と 12 の直角三角形の斜辺の長さは？', a: 13, tol: 0.0001, e: R`\(25 + 144 = 169 = 13^2\)。`, lv: 1 },
            { t: 'mc', q: '相似比が 2 : 3 の2つの図形の面積比はどれですか。', o: ['4 : 9', '2 : 3', '8 : 27', '4 : 6'], a: 0, e: '面積比は相似比の2乗。', lv: 1 },
          ] },
          { k: 'practice', title: '図形の基本の練習', items: [
            { t: 'num', q: '八角形の内角の和は何度ですか。', a: 1080, tol: 0.5, u: '°', e: R`\(180 \times (8 - 2) = 1080\)。`, lv: 1 },
            { t: 'num', q: '三角形の2つの内角が 45° と 65° のとき、残りの角の外角は何度ですか。', a: 110, tol: 0.0001, u: '°', e: '外角はとなり合わない2つの内角の和：45 + 65 = 110。', lv: 1 },
            { t: 'num', q: '斜辺が10、1辺が6の直角三角形の、残りの辺の長さは？', a: 8, tol: 0.0001, e: R`\(\sqrt{100 - 36} = \sqrt{64} = 8\)。`, lv: 1 },
            { t: 'num', q: '1辺が 5 cm の正方形の対角線の長さを、小数第2位まで求めてください。', a: 7.07, tol: 0.006, u: 'cm', e: R`\(5\sqrt2 \approx 7.07\)（直角二等辺三角形の比 1 : 1 : √2）。`, lv: 2 },
            { t: 'num', q: 'ある弧に対する中心角が 100° のとき、同じ弧に対する円周角は何度ですか。', a: 50, tol: 0.0001, u: '°', e: '円周角は中心角の半分。', lv: 2 },
            { t: 'num', q: '相似比 1 : 3 の2つの三角形があり、小さい方の面積は 4 cm² です。大きい方の面積は？', a: 36, tol: 0.0001, u: 'cm²', e: '面積比 1 : 9。', lv: 2 },
            { fb: 1, t: 'num', q: '直角三角形の直角以外の1つの角が 30° のとき、もう1つの角は？', a: 60, tol: 0.0001, u: '°', e: '180 − 90 − 30 = 60。', lv: 1 },
            { fb: 1, t: 'num', q: R`半径3の円の面積は \(\pi\) の何倍ですか。`, a: 9, tol: 0.0001, u: '倍', e: R`\(\pi r^2 = 9\pi\)。`, lv: 1 },
          ] },
          { k: 'adv', title: '図形の性質を使う', items: [
            { t: 'num', q: '直径20 cm のピザ1枚と同じ面積にするには、直径10 cm のピザが何枚必要ですか。', a: 4, tol: 0.0001, u: '枚', e: '相似比 1 : 2 で面積比 1 : 4。直径が半分だと面積は4分の1です。', lv: 2 },
            { t: 'num', q: 'すべての長さを2倍にした模型の体積は、もとの何倍ですか。', a: 8, tol: 0.0001, u: '倍', e: R`体積比は相似比の3乗：\(2^3 = 8\)。`, lv: 2 },
            { t: 'num', q: '1辺が2の正三角形の高さを、小数第3位まで求めてください。', a: 1.732, tol: 0.0006, e: R`高さで2つに分けると、斜辺2・底辺1の直角三角形。\(\sqrt{4 - 1} = \sqrt3\)。`, lv: 2 },
            { t: 'num', q: '縮尺2万5千分の1の地図で 4 cm の距離は、実際には何 km ですか。', a: 1, tol: 0.0001, u: 'km', e: '4 × 25000 = 100000 cm = 1 km。地図の縮尺は相似比そのものです。', lv: 1 },
          ] },
        ],
      },
      /* ================= R5.2 ================= */
      {
        id: 'R5.2', title: '三角比',
        goals: ['直角三角形で sin・cos・tan を定義どおりに求められる', '30°・45°・60° の三角比の値を使える', '単位円で 0°〜180° に広げ、鈍角の三角比が分かる', 'sin²θ + cos²θ = 1 などの相互関係を使える'],
        uses: '三角関数（第9章）。統計では、相関係数が2つのベクトルのなす角の cos として解釈できます。',
        lessons: [
          { k: 'learn', title: '直角三角形の三角比', items: [
            { p: '定義', h: R`${geo({ pts: { A: [0, 0], C: [4, 0], B: [4, 3] }, polys: [['A', 'B', 'C']], right: [['C', 'A', 'B']], angs: [['A', 'C', 'B', 'θ', 24]], sides: [['A', 'B', '斜辺'], ['B', 'C', '対辺'], ['A', 'C', '隣辺']], label: '三角比の定義' })}
              <div class="box key"><span class="tag">三角比</span>\[\sin\theta = \frac{\text{対辺}}{\text{斜辺}}, \qquad \cos\theta = \frac{\text{隣辺}}{\text{斜辺}}, \qquad \tan\theta = \frac{\text{対辺}}{\text{隣辺}}\]</div>
              <p>図の 3 : 4 : 5 の三角形なら \(\sin\theta = \frac35\)、\(\cos\theta = \frac45\)、\(\tan\theta = \frac34\)。角が同じなら三角形の大きさによらず同じ値になる（相似だから）のがポイントです。</p>
              ${T([['θ', '30°', '45°', '60°'], ['sin θ', '1/2', '√2/2', '√3/2'], ['cos θ', '√3/2', '√2/2', '1/2'], ['tan θ', '1/√3', '1', '√3']], { cap: 'よく使う角の三角比' })}` },
            { t: 'num', q: R`直角三角形で、角 θ の対辺が3、斜辺が5のとき \(\sin\theta\) は？`, a: 0.6, tol: 0.0001, e: '3 ÷ 5。', lv: 1 },
          ] },
          { k: 'learn', title: '鈍角への拡張と相互関係', items: [
            { p: '単位円で考える', h: R`${geo({ pts: { O: [0, 0], P: [c120, s120], H: [c120, 0], E: [1, 0] }, circles: [[0, 0, 1]], axes: true, segs: [['O', 'P', 'fg-line'], ['P', 'H', 'fg-mk']], angs: [['O', 'E', 'P', '120°', 22]], dots: ['P'], nolab: ['E', 'H'], lab: { O: ['O', 8, 14, 'start'], P: ['P(cos θ, sin θ)', -6, -8, 'end'] }, w: 300, h: 200, label: '単位円と120°' })}
              <p>半径1の円（<b>単位円</b>）の上で、x 軸の正の向きから角 θ だけ回った点を P とすると、\(P = (\cos\theta, \sin\theta)\)。これで 90° を超える角にも三角比が決まります。</p>
              <ul><li>鈍角（90° より大きい）では <b>cos が負</b>、sin は正。図の 120° では \(\cos120^\circ = -\frac12\)、\(\sin120^\circ = \frac{\sqrt3}{2}\)。</li><li>\(\sin(180^\circ - \theta) = \sin\theta\)、\(\cos(180^\circ - \theta) = -\cos\theta\)。</li></ul>
              <div class="box key"><span class="tag">相互関係</span>\[\sin^2\theta + \cos^2\theta = 1, \qquad \tan\theta = \frac{\sin\theta}{\cos\theta}, \qquad 1 + \tan^2\theta = \frac{1}{\cos^2\theta}\]</div>
              <p class="q-note">1つ目は、単位円の上の点が原点から距離1にあること（三平方の定理）そのものです。</p>` },
            { t: 'num', q: R`\(\cos120^\circ\) の値は？`, a: -0.5, tol: 0.0001, e: R`\(\cos(180^\circ - 60^\circ) = -\cos60^\circ = -\frac12\)。`, lv: 1 },
          ] },
          { k: 'practice', title: '三角比の練習', items: [
            { t: 'num', q: R`\(\sin30^\circ\) の値は？`, a: 0.5, tol: 0.0001, e: '1 : √3 : 2 の三角形で、30° の対辺は1、斜辺は2。', lv: 1 },
            { t: 'num', q: R`\(\tan60^\circ\) の値を、小数第3位まで求めてください。`, a: 1.732, tol: 0.0006, e: R`\(\sqrt3\)。`, lv: 1 },
            { t: 'num', q: '長さ10 m のまっすぐな坂が、水平面と30°の角をなしています。坂の上端は下端より何 m 高いですか。', a: 5, tol: 0.0001, u: 'm', e: R`高さ \(= 10\sin30^\circ = 5\)。`, lv: 2 },
            { t: 'num', q: R`θ が鋭角で \(\sin\theta = 0.6\) のとき、\(\cos\theta\) は？`, a: 0.8, tol: 0.0001, e: R`\(\cos^2\theta = 1 - 0.36 = 0.64\)、鋭角なので正の 0.8。`, lv: 2 },
            { t: 'num', q: R`\(\sin150^\circ\) の値は？`, a: 0.5, tol: 0.0001, e: R`\(\sin(180^\circ - 30^\circ) = \sin30^\circ\)。`, lv: 2 },
            { t: 'num', q: R`木から 20 m 離れた地点で、木のてっぺんを見上げる角が 40° でした。\(\tan40^\circ \approx 0.839\) として、木の高さは約何 m ですか（目の高さは無視）。`, a: 16.78, tol: 0.05, u: 'm', e: R`\(20 \times 0.839 \approx 16.8\)。`, lv: 2 },
            { fb: 1, t: 'num', q: R`直角三角形で、角 θ の隣辺が4、斜辺が5のとき \(\cos\theta\) は？`, a: 0.8, tol: 0.0001, e: '隣辺 ÷ 斜辺。', lv: 1 },
            { fb: 1, t: 'num', q: R`\(\tan45^\circ\) の値は？`, a: 1, tol: 0.0001, e: '直角二等辺三角形で、対辺と隣辺が等しい。', lv: 1 },
          ] },
          { k: 'adv', title: '三角比を使う', items: [
            { t: 'mc', q: R`\(0^\circ \le \theta \le 180^\circ\) で \(\sin\theta = \frac12\) となる θ はどれですか。`, o: ['30° と 150°', '30° だけ', '60° と 120°', '30° と 330°'], a: 0, e: R`単位円で y 座標が 1/2 になる点は2つ。\(\sin150^\circ = \sin30^\circ\)。`, lv: 2 },
            { t: 'num', q: R`\(0^\circ \le \theta \le 180^\circ\) で \(\tan\theta = -1\) となる θ は何度ですか。`, a: 135, tol: 0.0001, u: '°', e: R`\(\tan\) が負なので鈍角。\(\cos135^\circ = -\frac{\sqrt2}{2}\)、\(\sin135^\circ = \frac{\sqrt2}{2}\)。`, lv: 2 },
            { t: 'num', q: R`θ が鈍角で \(\cos\theta = -0.6\) のとき、\(\tan\theta\) を小数第3位まで求めてください。`, a: -1.333, tol: 0.0006, e: R`\(\sin\theta = 0.8\)（鈍角でも sin は正）。\(\tan\theta = 0.8 \div (-0.6) = -\frac43\)。`, lv: 3 },
          ] },
        ],
      },
      /* ================= R5.3 ================= */
      {
        id: 'R5.3', title: '正弦定理・余弦定理と面積',
        goals: ['正弦定理で辺や外接円の半径を求められる', '余弦定理で辺の長さや角を求められる', '2辺とその間の角から三角形の面積を求められる'],
        lessons: [
          { k: 'learn', title: '正弦定理・余弦定理', items: [
            { p: '記号の約束', h: R`${geo({ pts: { A: [1.3, 3], B: [0, 0], C: [5, 0] }, polys: [['A', 'B', 'C']], sides: [['B', 'C', 'a'], ['C', 'A', 'b'], ['A', 'B', 'c']], label: '三角形ABC' })}
              <p>三角形 ABC で、角 A の向かいの辺を a、角 B の向かいを b、角 C の向かいを c と書きます。</p>
              <div class="box key"><span class="tag">正弦定理（R は外接円の半径）</span>\[\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R\]</div>
              <div class="box key"><span class="tag">余弦定理</span>\[a^2 = b^2 + c^2 - 2bc\cos A \qquad\left(\cos A = \frac{b^2 + c^2 - a^2}{2bc}\right)\]</div>
              <p>A = 90° なら \(\cos A = 0\) で三平方の定理になります。余弦定理は「直角でないときの三平方の定理」です。</p>
              <ul><li>角2つと辺1つが分かる → 正弦定理。</li><li>2辺とその間の角、または3辺が分かる → 余弦定理。</li></ul>` },
            { t: 'num', q: R`b = 3、c = 5、A = 60° の三角形で、a を小数第2位まで求めてください。`, a: 4.36, tol: 0.006, e: R`\(a^2 = 9 + 25 - 2 \cdot 3 \cdot 5 \cdot \frac12 = 19\)、\(a = \sqrt{19} \approx 4.36\)。`, lv: 2 },
          ] },
          { k: 'learn', title: '三角形の面積', items: [
            { p: '2辺とその間の角', h: R`<div class="box key"><span class="tag">面積</span>\[S = \frac12 bc\sin A\]</div>
              <p>「底辺 × 高さ ÷ 2」で、高さが \(c\sin A\) になっているだけです。A が鈍角でも \(\sin A > 0\) なのでそのまま使えます。</p>` },
            { t: 'num', q: R`b = 4、c = 5、A = 30° の三角形の面積は？`, a: 5, tol: 0.0001, e: R`\(\frac12 \cdot 4 \cdot 5 \cdot \frac12 = 5\)。`, lv: 1 },
          ] },
          { k: 'practice', title: '正弦定理・余弦定理の練習', items: [
            { t: 'num', q: R`a = 6、A = 30° の三角形の外接円の半径 R は？`, a: 6, tol: 0.0001, e: R`\(2R = \frac{6}{\sin30^\circ} = 12\)。`, lv: 1 },
            { t: 'num', q: R`a = 10、A = 30°、B = 45° の三角形で、b を小数第2位まで求めてください。`, a: 14.14, tol: 0.006, e: R`\(b = \frac{a\sin B}{\sin A} = \frac{10 \times \frac{\sqrt2}{2}}{\frac12} = 10\sqrt2\)。`, lv: 2 },
            { t: 'num', q: R`a = 7、b = 5、c = 3 の三角形で、角 A は何度ですか。`, a: 120, tol: 0.0001, u: '°', e: R`\(\cos A = \frac{25 + 9 - 49}{30} = -\frac12\) なので 120°。`, lv: 2 },
            { t: 'num', q: '2辺が 6 と 8 で、その間の角が 150° の三角形の面積は？', a: 12, tol: 0.0001, e: R`\(\frac12 \cdot 6 \cdot 8 \cdot \sin150^\circ = 24 \times \frac12\)。`, lv: 2 },
            { t: 'num', q: R`b = c = 1、A = 90° の三角形で、a を小数第3位まで求めてください。`, a: 1.414, tol: 0.0006, e: R`\(a^2 = 1 + 1 - 0 = 2\)。`, lv: 1 },
            { t: 'tf', q: R`三角形で \(a^2 > b^2 + c^2\) ならば、角 A は鈍角である。`, a: true, e: R`\(\cos A = \frac{b^2 + c^2 - a^2}{2bc} < 0\) になるから。`, lv: 2 },
            { fb: 1, t: 'num', q: '底辺6、高さ4の三角形の面積は？', a: 12, tol: 0.0001, e: '6 × 4 ÷ 2。', lv: 1 },
            { fb: 1, t: 'num', q: R`b = 6、c = 8、A = 90° の三角形で、a は？`, a: 10, tol: 0.0001, e: R`\(\cos90^\circ = 0\) なので \(a^2 = 36 + 64\)（三平方の定理と同じ）。`, lv: 1 },
          ] },
          { k: 'adv', title: '測量に使う', items: [
            { t: 'num', q: '池をはさんだ2地点 A, B の距離を知りたい。地点 C から測ると CA = 60 m、CB = 80 m、角 ACB = 60° でした。AB を m 単位で、小数第1位まで求めてください。', a: 72.1, tol: 0.06, u: 'm', e: R`\(AB^2 = 3600 + 6400 - 2 \cdot 60 \cdot 80 \cdot \frac12 = 5200\)、\(AB \approx 72.1\)。`, lv: 2 },
            { t: 'num', q: '2辺が 5 と 6 で、その間の角が 30° の平行四辺形の面積は？', a: 15, tol: 0.0001, e: R`対角線で2つの合同な三角形に分けると \(2 \times \frac12 \cdot 5 \cdot 6 \cdot \sin30^\circ = 15\)。`, lv: 2 },
            { t: 'num', q: '3辺が 5, 6, 7 の三角形で、いちばん大きい角の cos を小数第3位まで求めてください。', a: 0.2, tol: 0.0006, e: R`最大の角は最長の辺7の向かい。\(\cos = \frac{25 + 36 - 49}{60} = 0.2\)。正なので鋭角三角形です。`, lv: 3 },
          ] },
        ],
      },
      /* ================= R5.4 ================= */
      {
        id: 'R5.4', title: '座標と図形',
        goals: ['2点間の距離と内分点・中点を求められる', '平行・垂直な直線の条件を使える', '円の方程式から中心と半径を読める', '点と直線の距離を求められる'],
        uses: 'データ点と直線のずれ（回帰の残差）、2点間の距離（クラスター分析など）。',
        lessons: [
          { k: 'learn', title: '距離と内分点', items: [
            { p: '2点間の距離', h: R`${geo({ pts: { A: [1, 1], B: [4, 5], H: [4, 1] }, extra: [[0, 0]], axes: true, segs: [['A', 'B', 'fg-line'], ['A', 'H', 'fg-mk'], ['H', 'B', 'fg-mk']], right: [['H', 'A', 'B']], sides: [['A', 'H', '3'], ['H', 'B', '4'], ['A', 'B', '5']], dots: ['A', 'B'], nolab: ['H'], lab: { A: ['A(1, 1)', 0, 20, 'middle'], B: ['B(4, 5)', 8, 4, 'start'] }, w: 300, h: 230, label: '2点間の距離' })}
              <p>A と B の x 座標の差が3、y 座標の差が4なので、三平方の定理で \(AB = \sqrt{3^2 + 4^2} = 5\)。</p>
              <div class="box key"><span class="tag">距離・内分点</span>\[AB = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}, \qquad m : n \text{ に内分する点} = \left(\frac{nx_1 + mx_2}{m + n}, \frac{ny_1 + my_2}{m + n}\right)\]</div>
              <p>中点は 1 : 1 の内分点で、座標の平均 \(\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)\)。三角形の重心は3頂点の座標の平均です。</p>` },
            { t: 'num', q: '2点 (−1, 2) と (2, 6) の距離は？', a: 5, tol: 0.0001, e: R`\(\sqrt{3^2 + 4^2} = 5\)。`, lv: 1 },
          ] },
          { k: 'learn', title: '直線と円', items: [
            { p: '平行・垂直と円の方程式', h: R`<ul><li>2直線 \(y = m_1x + k_1\)、\(y = m_2x + k_2\) が<b>平行</b> ⇔ \(m_1 = m_2\)。<b>垂直</b> ⇔ \(m_1m_2 = -1\)。</li></ul>
              <div class="box key"><span class="tag">円の方程式</span>\[(x - a)^2 + (y - b)^2 = r^2 \quad \text{中心 }(a, b)\text{、半径 } r\]</div>
              <p>「中心からの距離が r の点の集まり」を、距離の式で書いただけです。展開された形 \(x^2 + y^2 - 4x + 6y - 3 = 0\) は平方完成で戻せます：\((x - 2)^2 + (y + 3)^2 = 16\)、中心 (2, −3)、半径4。</p>
              <div class="box key"><span class="tag">点と直線の距離</span>\[\text{点 }(x_0, y_0)\text{ と直線 } ax + by + c = 0 \text{ の距離} = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}\]</div>` },
            { t: 'num', q: R`円 \(x^2 + y^2 - 4x + 6y - 3 = 0\) の半径は？`, a: 4, tol: 0.0001, e: R`\((x - 2)^2 + (y + 3)^2 = 4 + 9 + 3 = 16\)。`, lv: 2 },
          ] },
          { k: 'practice', title: '座標と図形の練習', items: [
            { t: 'num', q: '2点 (2, −4) と (6, 8) の中点の y 座標は？', a: 2, tol: 0.0001, e: '(−4 + 8) ÷ 2 = 2。中点は (4, 2)。', lv: 1 },
            { t: 'num', q: '2点 A(1, 0)、B(7, 0) を結ぶ線分を 2 : 1 に内分する点の x 座標は？', a: 5, tol: 0.0001, e: R`\(\frac{1 \cdot 1 + 2 \cdot 7}{3} = 5\)。A から全体の 2/3 進んだ位置。`, lv: 2 },
            { t: 'num', q: R`直線 \(y = 2x + 1\) に垂直な直線の傾きは？`, a: -0.5, tol: 0.0001, e: R`\(2 \times m = -1\)。`, lv: 2 },
            { t: 'mc', q: R`円 \((x - 3)^2 + (y + 1)^2 = 4\) の中心と半径はどれですか。`, o: ['中心 (3, −1)、半径 2', '中心 (−3, 1)、半径 2', '中心 (3, −1)、半径 4', '中心 (3, 1)、半径 2'], a: 0, e: R`\((x - a)^2 + (y - b)^2 = r^2\) と見比べる。y + 1 = y − (−1)。`, lv: 1 },
            { t: 'num', q: R`原点と直線 \(3x + 4y - 10 = 0\) の距離は？`, a: 2, tol: 0.0001, e: R`\(\frac{|-10|}{\sqrt{9 + 16}} = 2\)。`, lv: 2 },
            { t: 'num', q: R`円 \(x^2 + y^2 = 25\) 上の点で、x 座標が3、y 座標が正の点の y 座標は？`, a: 4, tol: 0.0001, e: R`\(9 + y^2 = 25\)。`, lv: 1 },
            { fb: 1, t: 'num', q: '2点 (0, 0) と (4, 6) の中点の x 座標は？', a: 2, tol: 0.0001, e: 'x 座標の平均。', lv: 1 },
            { fb: 1, t: 'num', q: '原点と点 (3, 4) の距離は？', a: 5, tol: 0.0001, e: R`\(\sqrt{9 + 16}\)。`, lv: 1 },
          ] },
          { k: 'adv', title: '座標で考える', items: [
            { t: 'num', q: '3点 (0, 0)、(4, 0)、(0, 3) を頂点とする三角形の重心の x 座標を、小数第3位まで求めてください。', a: 4 / 3, tol: 0.0006, e: '(0 + 4 + 0) ÷ 3 = 4/3。', lv: 2 },
            { t: 'num', q: R`直線 \(y = x + k\)（k > 0）が円 \(x^2 + y^2 = 2\) に接するような k は？`, a: 2, tol: 0.0001, e: R`中心（原点）と直線 \(x - y + k = 0\) の距離が半径 \(\sqrt2\) に等しい：\(\frac{|k|}{\sqrt2} = \sqrt2\)。`, lv: 3 },
            { t: 'tf', q: '回帰直線の「残差」は、データの点から直線に下ろした垂線の長さ（点と直線の距離）である。', a: false, e: '残差は「実際の y − 予測した y」で、縦方向のずれです。点と直線の距離（垂線の長さ）とは別物で、統計の最小二乗法は縦のずれの2乗和を小さくします。', lv: 2 },
          ] },
        ],
      },
    ],
    formulas: [
      ['多角形の角', R`内角の和 \(180^\circ(n - 2)\)、外角の和 360°`, ''],
      ['三平方の定理', R`\(a^2 + b^2 = c^2\)`, 'c は斜辺'],
      ['三角比', R`\(\sin\theta = \frac{\text{対辺}}{\text{斜辺}}\)、\(\cos\theta = \frac{\text{隣辺}}{\text{斜辺}}\)、\(\tan\theta = \frac{\text{対辺}}{\text{隣辺}}\)`, ''],
      ['相互関係', R`\(\sin^2\theta + \cos^2\theta = 1\)、\(\tan\theta = \frac{\sin\theta}{\cos\theta}\)`, ''],
      ['正弦定理', R`\(\frac{a}{\sin A} = 2R\)`, ''],
      ['余弦定理', R`\(a^2 = b^2 + c^2 - 2bc\cos A\)`, ''],
      ['三角形の面積', R`\(S = \frac12 bc\sin A\)`, ''],
      ['2点間の距離', R`\(\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}\)`, ''],
      ['円の方程式', R`\((x - a)^2 + (y - b)^2 = r^2\)`, ''],
      ['点と直線の距離', R`\(\frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}\)`, ''],
    ],
    terms: [
      ['同位角・錯角', '平行線に別の直線が交わってできる角。平行なら等しい。', 'R5.1'],
      ['相似', '形が同じで大きさが違う図形の関係。', 'R5.1'],
      ['円周角', '円周上の点から弧の両端を見込む角。中心角の半分。', 'R5.1'],
      ['三角比', '直角三角形の辺の比 sin・cos・tan。', 'R5.2'],
      ['単位円', '原点中心・半径1の円。三角比を鈍角に広げるのに使う。', 'R5.2'],
      ['外接円', '三角形の3頂点を通る円。', 'R5.3'],
      ['内分点', '線分を m : n に分ける点。', 'R5.4'],
      ['重心', '三角形の3頂点の座標の平均の点。', 'R5.4'],
    ],
  });
})();
