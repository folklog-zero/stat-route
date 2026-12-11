/* 数学の学び直し 第8〜12章のドリル */
(function () {
  const R = String.raw, F = STAT.F;
  const GN = (name, fn) => STAT.gen(name, (r) => { for (let i = 0; i < 60; i++) { const q = fn(r); if (q) return q; } return null; });
  const fx = (v) => (v < 0 ? `(${v})` : String(v));
  const fr = F.fr, frt = F.frt;
  const NOTE = '分数は 3/4 のように入力できます。';
  const KEYS = ['x', '^', '(', ')', '*', '/'];
  const C = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return Math.round(c); };
  const pex = (cs) => F.poly(cs).replace(/\s/g, ''); /* 入力式の正解（文字列） */

  /* ================= 第8章 数列 ================= */
  GN('sq_ar', (r) => {
    const a = r.int(-10, 15), d = r.nz(-5, 6), n = r.int(5, 20), an = a + (n - 1) * d;
    if (r() < 0.6) return { t: 'num', q: `初項 ${a}、公差 ${d} の等差数列の第 ${n} 項は？`, a: an, mis: [[a + n * d, R`第 ${n} 項までに公差を足すのは ${n - 1} 回です（n 回ではありません）。`]], e: R`\(a_n = a_1 + (n - 1)d\)。\(${a} + (${n} - 1) \times ${fx(d)} = ${a} + ${(n - 1) * d} = ${an}\)。第 ${n} 項までに公差を足すのは ${n - 1} 回です。` };
    const p = r.int(2, 5), q = p + r.int(2, 6), ap = a + (p - 1) * d, aq = a + (q - 1) * d;
    return { t: 'fill', q: `等差数列で、第 ${p} 項が ${ap}、第 ${q} 項が ${aq} です。初項と公差は？`, text: '初項 {0}、公差 {1}', a: [a, d], e: R`第 ${p} 項から第 ${q} 項までに公差を ${q - p} 回足すので \(${q - p}d = ${aq} - ${fx(ap)} = ${aq - ap}\)、\(d = ${d}\)。初項は \(${ap} - ${p - 1} \times ${fx(d)} = ${a}\)。` };
  });
  GN('sq_geo', (r) => {
    const a = r.pick([1, 2, 3, -1, -2, 5]), q = r.pick([2, 3, -2, -3]), n = r.int(3, 6), an = a * q ** (n - 1);
    return { t: 'num', q: `初項 ${a}、公比 ${q} の等比数列の第 ${n} 項は？`, a: an, mis: [[a * q ** n, R`第 ${n} 項までに公比を掛けるのは ${n - 1} 回です。`], [Math.abs(an), '公比が負のときは、項の符号が交互に変わります。']], e: R`\(a_n = a_1r^{n-1}\)。\(${a} \times ${fx(q)}^{${n - 1}} = ${a} \times ${q ** (n - 1)} = ${an}\)。` };
  });
  GN('sq_arsum', (r) => {
    const a = r.int(-5, 10), d = r.nz(-3, 5), n = r.int(5, 20), an = a + (n - 1) * d, S = (n * (a + an)) / 2;
    return { t: 'num', q: `初項 ${a}、公差 ${d} の等差数列の、初項から第 ${n} 項までの和は？`, a: S, mis: [[n * (a + an), '最後に 2 で割るのを忘れていませんか。'], [(n * (2 * a + n * d)) / 2, R`末項は \(a_1 + (n - 1)d\) です。`]], e: R`末項 \(a_{${n}} = ${a} + ${n - 1} \times ${fx(d)} = ${an}\)。和は \(\frac{n(a_1 + a_n)}{2} = \frac{${n}(${a} + ${fx(an)})}{2} = ${S}\)（ガウスの方法：前から足した列と後ろから足した列を並べて2で割る）。` };
  });
  GN('sq_geosum', (r) => {
    const a = r.pick([1, 2, 3]), q = r.pick([2, 3]), n = r.int(3, 7), S = (a * (q ** n - 1)) / (q - 1);
    return { t: 'num', q: `初項 ${a}、公比 ${q} の等比数列の、初項から第 ${n} 項までの和は？`, a: S, mis: [[(a * (q ** (n - 1) - 1)) / (q - 1), R`和の公式では r の n 乗（ここでは \(${q}^{${n}}\)）を使います。第 n 項の \(r^{n-1}\) と混同していませんか。`], [a * q ** (n - 1), 'それは第 n 項です。和を求めます。']], e: R`\(S_n = \frac{a(r^n - 1)}{r - 1} = \frac{${a}(${q}^{${n}} - 1)}{${q} - 1} = \frac{${a} \times ${q ** n - 1}}{${q - 1}} = ${S}\)。` };
  });
  GN('sq_sigma', (r) => {
    const n = r.int(5, 12), k = r.int(0, 1);
    if (k === 0) { const a = r.nz(-4, 5), b = r.int(-6, 6), S = (a * n * (n + 1)) / 2 + b * n; return { t: 'num', q: R`\(\displaystyle\sum_{k=1}^{${n}} (${F.poly([a, b], 'k')})\) の値は？`, a: S, e: R`\(${a}\sum k ${b ? F.s(b) + R`\sum 1` : ''} = ${a} \times \frac{${n} \times ${n + 1}}{2} ${b ? F.s(b) + R` \times ${n}` : ''} = ${(a * n * (n + 1)) / 2}${b ? F.s(b * n) : ''} = ${S}\)。` }; }
    const S = (n * (n + 1) * (2 * n + 1)) / 6; return { t: 'num', q: R`\(\displaystyle\sum_{k=1}^{${n}} k^2\) の値は？`, a: S, e: R`\(\frac{n(n + 1)(2n + 1)}{6} = \frac{${n} \times ${n + 1} \times ${2 * n + 1}}{6} = ${S}\)。` };
  });
  GN('sq_rec', (r) => {
    const p = r.pick([2, 3, -1, 2]), q = r.int(-4, 5), a1 = r.int(-3, 4), seq = [a1];
    for (let i = 0; i < 3; i++) seq.push(p * seq[i] + q);
    return { t: 'num', q: R`\(a_1 = ${a1}\)、\(a_{n+1} = ${p === -1 ? '-' : p}a_n ${q ? F.s(q) : ''}\) で決まる数列の \(a_4\) は？`, a: seq[3],
      e: R`順に計算：\(a_2 = ${p} \times ${fx(seq[0])} ${q ? F.s(q) : ''} = ${seq[1]}\)、\(a_3 = ${p} \times ${fx(seq[1])} ${q ? F.s(q) : ''} = ${seq[2]}\)、\(a_4 = ${p} \times ${fx(seq[2])} ${q ? F.s(q) : ''} = ${seq[3]}\)。漸化式は「前の項から次の項を作る規則」です。` };
  });

  /* ================= 第9章 指数・対数・三角関数 ================= */
  const PW = [[4, 2], [8, 3], [9, 2], [16, 2], [16, 4], [27, 3], [25, 2], [32, 5], [64, 3], [64, 2], [81, 4], [125, 3]]; /* [底, n乗根] */
  GN('ex_pow', (r) => {
    const [b, n] = r.pick(PW), root = Math.round(b ** (1 / n)), m = r.pick([1, 2, 3, -1, -2]);
    if (Math.abs(m) >= n && m > 0) return null;
    const val = root ** m, isFr = m < 0;
    return { t: 'num', q: R`\(${b}^{${m < 0 ? '-' : ''}\frac{${Math.abs(m)}}{${n}}}\) の値は？`, a: val, tol: 1e-9, note: NOTE, show: isFr ? R`\(${fr(1, root ** -m)}\)` : undefined,
      e: R`\(${b} = ${root}^{${n}}\) なので \(${b}^{\frac{${m}}{${n}}} = ${root}^{${m}}\)${isFr ? R` \(= \frac{1}{${root}^{${-m}}} = ${fr(1, root ** -m)}\)` : R` \(= ${val}\)`}。「分母が何乗根、分子が何乗」と読みます。` };
  });
  GN('lg_val', (r) => {
    const b = r.pick([2, 3, 4, 5, 10, 8, 9]), k = r.int(0, 3);
    if (k === 0) { const e = r.int(1, b === 10 ? 4 : 5), v = b ** e; return { t: 'num', q: R`\(\log_{${b}} ${v}\) の値は？`, a: e, e: R`「${b} を何乗すると ${v} か」。\(${b}^{${e}} = ${v}\) なので ${e}。` }; }
    if (k === 1) { const e = r.int(1, 3), v = b ** e; return { t: 'num', q: R`\(\log_{${b}} \frac{1}{${v}}\) の値は？`, a: -e, mis: [[e, R`\(\frac{1}{${v}} = ${b}^{-${e}}\) なので、マイナスが付きます。`]], e: R`\(\frac{1}{${v}} = ${b}^{-${e}}\) なので \(-${e}\)。` }; }
    if (k === 2) return { t: 'num', q: R`\(\log_{${b}} 1\) の値は？`, a: 0, mis: [[1, R`\(${b}^1 = ${b}\) です。\(${b}^0 = 1\) なので、答えは 0 です。`], [b, R`\(${b}^0 = 1\) なので、答えは 0 です。`]], e: R`どんな底でも \(${b}^0 = 1\) なので 0。` };
    const [B, V, base, eB, eV] = r.pick([[4, 8, 2, 2, 3], [8, 4, 2, 3, 2], [9, 27, 3, 2, 3], [27, 9, 3, 3, 2], [4, 2, 2, 2, 1], [8, 2, 2, 3, 1], [9, 3, 3, 2, 1]]);
    return { t: 'num', q: R`\(\log_{${B}} ${V}\) の値は？`, a: eV / eB, tol: 1e-9, mis: [[eB / eV, R`逆数になっていませんか。\(${B}^x = ${V}\) となる x を求めます。`]], note: NOTE, show: R`\(${fr(eV, eB)}\)`,
      e: R`\(${B}^x = ${V}\) となる x を探す。両方を ${base} の累乗で書くと \(${B} = ${base}^{${eB}}\)、\(${V} = ${base}^{${eV}}\) なので \(${base}^{${eB}x} = ${base}^{${eV}}\)。\(${eB}x = ${eV}\)、\(x = ${fr(eV, eB)}\)。` };
  });
  GN('lg_rule', (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const b = r.pick([2, 3, 6, 10]), e = r.int(1, 3), N = b ** e, m = r.pick([2, 3, 4, 5]), M = N * m; if (M > 2000) return null; return { t: 'num', q: R`\(\log_{${b}} ${M} - \log_{${b}} ${m}\) の値は？`, a: e, e: R`\(\log_a M - \log_a N = \log_a \frac MN\)。\(\log_{${b}} \frac{${M}}{${m}} = \log_{${b}} ${N} = ${e}\)。` }; }
    if (k === 1) { const [b, x, y] = r.pick([[6, 4, 9], [6, 2, 18], [10, 4, 25], [10, 2, 50], [12, 3, 48], [10, 5, 20], [15, 3, 75]]), v = Math.round(Math.log(x * y) / Math.log(b)); return { t: 'num', q: R`\(\log_{${b}} ${x} + \log_{${b}} ${y}\) の値は？`, a: v, e: R`\(\log_a M + \log_a N = \log_a MN\)。\(\log_{${b}} ${x * y} = ${v}\)（\(${b}^{${v}} = ${x * y}\)）。` }; }
    const b = r.pick([2, 3]), a = r.pick([4, 6, 12]), v = Math.log((a * a) / 4) / Math.log(b); if (!Number.isInteger(Math.round(v * 1e9) / 1e9)) return null;
    return { t: 'num', q: R`\(2\log_{${b}} ${a} - \log_{${b}} 4\) の値は？`, a: Math.round(v), e: R`\(2\log_{${b}} ${a} = \log_{${b}} ${a * a}\)。\(\log_{${b}} \frac{${a * a}}{4} = \log_{${b}} ${(a * a) / 4} = ${Math.round(v)}\)。` };
  });
  GN('tr_rad', (r) => {
    const degs = [30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 315, 330, 360], d = r.pick(degs), g = F.gcd(d, 180), p = d / g, q = 180 / g;
    if (r() < 0.5) return { t: 'fill', q: `${d}° を弧度法（ラジアン）で表してください。`, text: '{0}π ÷ {1}', a: [p, q], note: 'π の係数を分数で表したときの分子と分母を入れます（約分して）。分母が1なら 1。',
      e: R`\(180^\circ = \pi\) なので \(${d}^\circ = \pi \times \frac{${d}}{180} = ${q === 1 ? (p === 1 ? '' : p) : R`\frac{${p === 1 ? '' : p}\pi}{${q}}`}${q === 1 ? R`\pi` : ''}\)。` };
    return { t: 'num', q: R`\(${q === 1 ? (p === 1 ? '' : p) : R`\frac{${p === 1 ? '' : p}\pi}{${q}}`}${q === 1 ? R`\pi` : ''}\) は何度？`, a: d, u: '°', e: R`π を 180° に置きかえる：\(180 \times \frac{${p}}{${q}} = ${d}\)。` };
  });
  const SV = (deg) => { const v = Math.round(Math.sin((deg * Math.PI) / 180) * 1e9) / 1e9, a = Math.abs(v), m = [[0, '0'], [0.5, R`\frac12`], [0.707106781, R`\frac{\sqrt2}{2}`], [0.866025404, R`\frac{\sqrt3}{2}`], [1, '1']].find(([k]) => Math.abs(k - a) < 1e-6)[1]; return (v < 0 ? '-' : '') + m; };
  const POOL = ['0', R`\frac12`, R`\frac{\sqrt2}{2}`, R`\frac{\sqrt3}{2}`, '1', R`-\frac12`, R`-\frac{\sqrt2}{2}`, R`-\frac{\sqrt3}{2}`, '-1'];
  GN('tr_val', (r) => {
    const d = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330, 180, 270]), f = r.pick(['sin', 'cos']);
    const v = f === 'sin' ? SV(d) : SV(90 - d), g = F.gcd(d, 180), p = d / g, q = 180 / g;
    const others = r.sh(POOL.filter((x) => x !== v)).slice(0, 3);
    const rad = q === 1 ? `${p === 1 ? '' : p}\\pi` : `\\frac{${p === 1 ? '' : p}\\pi}{${q}}`;
    const quad = d < 90 ? '' : d < 180 ? '第2象限（x が負、y が正）' : d < 270 ? '第3象限（x も y も負）' : d < 360 && d !== 270 ? '第4象限（x が正、y が負）' : '';
    return { t: 'mc', q: R`\(${f === 'sin' ? '\\sin' : '\\cos'} ${rad}\) の値は？`, o: [v, ...others].map((x) => R`\(${x}\)`), a: 0,
      e: R`\(${rad} = ${d}^\circ\)。単位円で ${d}° の点の${f === 'sin' ? 'y 座標' : 'x 座標'}を読むと \(${v}\)。${quad ? `${quad}の符号に注意。` : ''}` };
  });

  /* ================= 第10章 微分と積分（多項式） ================= */
  const poly3 = (r) => { const cs = [r.int(-2, 2), r.int(-4, 4), r.int(-6, 6), r.int(-6, 6)]; if (!cs[0] && !cs[1]) return null; return cs; };
  const dpoly = (cs) => { const n = cs.length - 1; return cs.slice(0, n).map((c, i) => c * (n - i)); };
  const ev = (cs, x) => cs.reduce((s, c) => s * x + c, 0);
  /* 係数 n/d の項を並べる（[[n, d, 次数], …]） */
  const ftm = (ts) => { let o = ''; ts.forEach(([n, d, k]) => { if (!n) return; const g = F.gcd(n, d), N = n / g, D = d / g, v = k === 1 ? 'x' : `x^${k}`, coef = D === 1 ? (Math.abs(N) === 1 ? '' : String(Math.abs(N))) : `\\frac{${Math.abs(N)}}{${D}}`; o += (o ? (N < 0 ? ' - ' : ' + ') : N < 0 ? '-' : '') + coef + v; }); return o || '0'; };
  GN('df_poly', (r) => {
    const cs = poly3(r); if (!cs) return null; const d = dpoly(cs);
    return { t: 'expr', q: R`\(f(x) = ${F.poly(cs)}\) を微分してください。f′(x) = ?`, a: pex(d), mis: [...(cs[3] ? [[pex(d.slice(0, 2).concat(d[2] + cs[3])), '定数項は、微分すると 0 になります。']] : []), [pex(cs.slice(0, 3)), R`\((x^n)' = nx^{n-1}\) の n を前に掛けるのを忘れていませんか。`]], keys: KEYS, ph: '例：6x^2 - 4x + 1', lhs: "f′(x) =",
      e: R`項ごとに \((x^n)' = nx^{n-1}\)、定数は 0。\(f'(x) = ${F.poly(d)}\)。` };
  });
  GN('df_val', (r) => {
    const cs = poly3(r); if (!cs) return null; const d = dpoly(cs), a = r.int(-3, 3);
    return { t: 'num', q: R`\(f(x) = ${F.poly(cs)}\) のとき、\(f'(${a})\) の値は？`, a: ev(d, a), mis: [[ev(cs, a), R`それは \(f(${a})\) の値です。微分した \(f'(x)\) に ${a} を代入します。`]], e: R`\(f'(x) = ${F.poly(d)}\)。x に ${a} を入れて \(${ev(d, a)}\)。` };
  });
  GN('df_tan', (r) => {
    const cs = [0, 1, r.int(-4, 4), r.int(-5, 5)], d = dpoly(cs), a = r.int(-3, 3), m = ev(d, a), y0 = ev(cs, a), b = y0 - m * a;
    return { t: 'fill', q: R`曲線 \(y = ${F.poly(cs)}\) の、\(x = ${a}\) の点における接線の式は？`, text: 'y = {0}x + {1}', a: [m, b], note: '負の数は -3 のように入力します。',
      e: R`接点は \((${a}, ${y0})\)。傾きは \(y' = ${F.poly(d)}\) に x = ${a} を入れて ${m}。\(y - ${fx(y0)} = ${m}(x - ${fx(a)})\) を整理して \(y = ${F.poly([m, b])}\)。` };
  });
  GN('df_ext', (r) => {
    const p = r.int(1, 3), c = r.int(-5, 5), s = r.pick([1, -1]); /* f = s(x³ − 3p²x) + c */
    const cs = [s, 0, -3 * p * p * s, c], f = (x) => ev(cs, x), mx = s > 0 ? f(-p) : f(p), mn = s > 0 ? f(p) : f(-p);
    const askMax = r() < 0.5;
    return { t: 'num', q: R`\(f(x) = ${F.poly(cs)}\) の${askMax ? '極大値' : '極小値'}は？`, a: askMax ? mx : mn,
      e: R`\(f'(x) = ${F.poly(dpoly(cs))} = ${s < 0 ? '-' : ''}3(x + ${p})(x - ${p})\)。x = ±${p} で 0。${s > 0 ? `f′ の符号は +、−、+ なので、x = −${p} で極大、x = ${p} で極小` : `f′ の符号は −、+、− なので、x = −${p} で極小、x = ${p} で極大`}。極大値 ${mx}、極小値 ${mn}。` };
  });
  GN('in_poly', (r) => {
    const a = r.int(-3, 3) * 3, b = r.int(-3, 3) * 2, c = r.int(-6, 6); if (!a && !b) return null; /* ∫(ax² + bx + c) */
    const ans = [a / 3, b / 2, c, 0];
    return { t: 'expr', q: R`\(\int (${F.poly([a, b, c])})\,dx\) を求めてください（積分定数 C は省略してかまいません）。`, a: pex(ans), c: 1, keys: KEYS, ph: '例：x^3 + 2x^2 - 5x',
      e: R`\(\int x^n dx = \frac{x^{n+1}}{n + 1}\)。項ごとに：\(${F.poly(ans)} + C\)。微分すると元に戻るか確かめましょう。` };
  });
  GN('in_def', (r) => {
    const a = r.int(-2, 2), b = r.int(-3, 3), c = r.int(-4, 4), lo = r.int(-2, 1), hi = lo + r.int(1, 3);
    const Fx = (x) => (a * x ** 3) / 3 + (b * x ** 2) / 2 + c * x, v = Fx(hi) - Fx(lo);
    const num6 = Math.round(v * 6), sh = fr(num6, 6);
    return { t: 'num', q: R`\(\int_{${lo}}^{${hi}} (${F.poly([a, b, c])})\,dx\) の値は？`, a: v, tol: 1e-9, mis: [[-v, R`引く順番は \(F(\text{上の端}) - F(\text{下の端})\) です。逆になっていませんか。`]], note: NOTE, show: R`\(${sh}\)`,
      e: R`不定積分 \(F(x) = ${ftm([[a, 3, 3], [b, 2, 2], [c, 1, 1]])}\)。\(F(${hi}) - F(${lo}) = ${sh}\)。` };
  });
  GN('in_area', (r) => {
    const a = r.int(-3, 1), b = a + r.int(1, 4), w = b - a, A = (w ** 3) / 6; /* y = −(x−a)(x−b) と x 軸 */
    const cs = [-1, a + b, -a * b];
    return { t: 'num', q: R`放物線 \(y = ${F.poly(cs)}\) と x 軸で囲まれた部分の面積は？`, a: A, tol: 1e-9, note: NOTE, show: R`\(${fr(w ** 3, 6)}\)`,
      e: R`x 軸との交点は \(-(x ${F.s(-a)})(x ${F.s(-b)}) = 0\) から x = ${a}, ${b}。その間でグラフは x 軸より上なので、面積は \(\int_{${a}}^{${b}} (${F.poly(cs)})\,dx = ${fr(w ** 3, 6)}\)。（この形の面積は \(\frac{(\beta - \alpha)^3}{6}\) と覚えておくと速い）` };
  });

  /* ================= 第11章 式と証明・複素数 ================= */
  GN('bi_coef', (r) => {
    const n = r.int(3, 6), k = r.int(1, n - 1), a = r.pick([1, 2, -1, -2, 3]), b = r.pick([1, 2, -1, 3, -2]);
    const coef = C(n, k) * a ** k * b ** (n - k);
    const lhs = `(${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)})^{${n}}`;
    return { t: 'num', q: R`\(${lhs}\) を展開したときの \(x^{${k}}\) の係数は？`, a: coef, mis: [[C(n, k), R`\({}_{${n}}\mathrm{C}_{${k}}\) だけでなく、\(${fx(a)}^{${k}}\) と \(${fx(b)}^{${n - k}}\) も掛けます。`], [Math.abs(coef), '符号を確かめましょう。負の数を奇数回掛けると負になります。'], [C(n, n - k) * a ** (n - k) * b ** k, R`x の指数と a の指数をそろえます。\(x^{${k}}\) の項では a を ${k} 乗、b を ${n - k} 乗します。`]],
      e: R`\(x^{${k}}\) の項は \({}_{${n}}\mathrm{C}_{${k}}(${a === 1 ? '' : a}x)^{${k}}(${b})^{${n - k}}\)。係数は \(${C(n, k)} \times ${fx(a)}^{${k}} \times ${fx(b)}^{${n - k}} = ${C(n, k)} \times ${a ** k} \times ${b ** (n - k)} = ${coef}\)。` };
  });
  const cxs = (a, b) => (b === 0 ? String(a) : `${a === 0 ? '' : a}${a === 0 ? (b < 0 ? '-' : '') : b < 0 ? ' - ' : ' + '}${Math.abs(b) === 1 ? '' : Math.abs(b)}i`);
  GN('cx_mul', (r) => {
    const a = r.int(-4, 4), b = r.nz(-4, 4), c = r.int(-4, 4), d = r.nz(-4, 4);
    if (r() < 0.6) { const re = a * c - b * d, im = a * d + b * c; return { t: 'fill', q: R`\((${cxs(a, b)})(${cxs(c, d)})\) を計算してください。`, text: '{0} + {1}i', a: [re, im], note: '虚部が負なら -3 のように入力します。',
      e: R`展開すると \(${a * c} ${F.s(a * d)}i ${F.s(b * c)}i ${F.s(b * d)}i^2\)。\(i^2 = -1\) なので \(${b * d}i^2 = ${-b * d}\)。実部 \(${a * c} ${F.s(-b * d)} = ${re}\)、虚部 \(${a * d} ${F.s(b * c)} = ${im}\)。` }; }
    const re = r.int(-3, 3), im = r.int(-3, 3), p = c * re - d * im, q = c * im + d * re; /* (p + qi) ÷ (c + di) = re + im i */
    if (!c) return null;
    return { t: 'fill', q: R`\(\dfrac{${cxs(p, q)}}{${cxs(c, d)}}\) を計算してください。`, text: '{0} + {1}i', a: [re, im], note: '虚部が負なら -3 のように入力します。',
      e: R`分母の共役 \(${cxs(c, -d)}\) を分母分子に掛ける。分母は \(${c * c} + ${d * d} = ${c * c + d * d}\)。分子は \((${cxs(p, q)})(${cxs(c, -d)}) = ${cxs(re * (c * c + d * d), im * (c * c + d * d))}\)。割って \(${cxs(re, im)}\)。` };
  });
  GN('rm_thm', (r) => {
    const cs = [1, r.int(-4, 4), r.int(-5, 5), r.int(-6, 6)], a = r.nz(-3, 3), v = ev(cs, a);
    return { t: 'num', q: R`\(P(x) = ${F.poly(cs)}\) を \(x${F.s(-a)}\) で割った余りは？`, a: v, e: R`剰余の定理：\(x - a\) で割った余りは \(P(a)\)。\(P(${a}) = ${v}\)。割り算をしなくても余りが分かります。` };
  });
  GN('vt_sum', (r) => {
    let a, b, c; do { a = r.pick([1, 1, 2, 3]); b = r.int(-6, 6); c = r.nz(-6, 6); } while (!b);
    const k = r.int(0, 2), S = -b / a, P = c / a;
    if (k === 0) return { t: 'num', q: R`\(${F.poly([a, b, c])} = 0\) の2つの解を α, β とするとき、\(\alpha + \beta\) は？`, a: S, tol: 1e-9, note: NOTE, show: R`\(${fr(-b, a)}\)`, e: R`解と係数の関係：\(\alpha + \beta = -\frac ba = ${fr(-b, a)}\)。` };
    if (k === 1) return { t: 'num', q: R`\(${F.poly([a, b, c])} = 0\) の2つの解を α, β とするとき、\(\alpha\beta\) は？`, a: P, tol: 1e-9, note: NOTE, show: R`\(${fr(c, a)}\)`, e: R`\(\alpha\beta = \frac ca = ${fr(c, a)}\)。` };
    const v = S * S - 2 * P; return { t: 'num', q: R`\(${F.poly([a, b, c])} = 0\) の2つの解を α, β とするとき、\(\alpha^2 + \beta^2\) は？`, a: v, tol: 1e-9, note: NOTE, show: R`\(${fr(b * b - 2 * a * c, a * a)}\)`,
      e: R`\(\alpha^2 + \beta^2 = (\alpha + \beta)^2 - 2\alpha\beta = \left(${fr(-b, a)}\right)^2 - 2 \times ${F.frp(c, a)} = ${fr(b * b - 2 * a * c, a * a)}\)。解を求めなくても計算できます。` };
  });

  /* ================= 第12章 関数と極限 ================= */
  GN('lm_rat', (r) => {
    const a = r.nz(-5, 6), b = r.int(-5, 5), c = r.int(-5, 5), d = r.nz(1, 6), e = r.int(-5, 5), lower = r() < 0.25;
    if (lower) return { t: 'num', q: R`\(\displaystyle\lim_{n \to \infty} \frac{${F.poly([a, b], 'n')}}{${F.poly([d, 0, e], 'n')}}\) の値は？`, a: 0, e: R`分母分子を \(n^2\) で割ると \(\frac{\frac{${a}}{n} ${b ? F.s(b) + R`\frac{1}{n^2}` : ''}}{${d} ${e ? F.s(e) + R`\frac{1}{n^2}` : ''}}\)。分子は 0 に近づき、分母は ${d} に近づくので 0。分母の次数の方が高いと 0 になります。` };
    return { t: 'num', q: R`\(\displaystyle\lim_{n \to \infty} \frac{${F.poly([a, b, c], 'n')}}{${F.poly([d, 0, e], 'n')}}\) の値は？`, a: a / d, tol: 1e-9, note: NOTE, show: R`\(${fr(a, d)}\)`,
      e: R`分母分子を \(n^2\) で割ると、\(\frac1n\)、\(\frac{1}{n^2}\) の項は 0 に近づき、\(\frac{${a}}{${d}} = ${fr(a, d)}\)。最高次の係数の比です。` };
  });
  GN('lm_geo', (r) => {
    const a = r.pick([1, 2, 3, 4, 6]), [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [-1, 2], [1, 4], [-1, 3], [3, 4]]), S = a / (1 - p / q);
    return { t: 'num', q: R`初項 ${a}、公比 \(${fr(p, q)}\) の無限等比級数の和は？`, a: S, tol: 1e-9, note: NOTE, show: R`\(${fr(a * q, q - p)}\)`,
      e: R`\(|r| < 1\) なので収束し、\(\frac{a}{1 - r} = \frac{${a}}{1 - ${F.frp(p, q)}} = \frac{${a}}{${fr(q - p, q)}} = ${fr(a * q, q - p)}\)。` };
  });
  GN('lm_fn', (r) => {
    const a = r.nz(-4, 4), m = r.int(-4, 4), cs = [1, -(a + m), a * m]; /* (x − a)(x − m) / (x − a) → a − m */
    return { t: 'num', q: R`\(\displaystyle\lim_{x \to ${a}} \frac{${F.poly(cs)}}{x ${F.s(-a)}}\) の値は？`, a: a - m,
      e: R`そのまま入れると \(\frac00\)。分子を因数分解：\((x ${F.s(-a)})(x ${m ? F.s(-m) : ''})\)。約分して \(x ${m ? F.s(-m) : ''}\)、x → ${a} で \(${a - m}\)。` };
  });
  GN('fn_inv', (r) => {
    const a = r.pick([2, 3, -2, 4, -3, 5]), b = r.int(-6, 6);
    return { t: 'fill', q: R`\(y = ${F.poly([a, b])}\) の逆関数を \(y = px + q\) の形で求めてください。`, text: 'y = {0}x + {1}', a: [1 / a, -b / a], sa: [F.frt(1, a), F.frt(-b, a)], note: '分数は 1/2 のように入力します。',
      e: R`x について解く：\(x = \frac{y ${F.s(-b)}}{${a}}\)。x と y を入れかえて \(y = ${fr(1, a)}x ${b ? F.frs(-b, a) : ''}\)。元の関数のグラフを直線 y = x で折り返したものです。` };
  });
  GN('fn_comp', (r) => {
    const a = r.nz(-3, 3), b = r.int(-5, 5), c = r.pick([1, 2, -1]), d = r.int(-3, 3), x = r.int(-3, 3), gf = r() < 0.5;
    const f = (t) => a * t + b, g = (t) => c * t * t + d, v = gf ? g(f(x)) : f(g(x));
    return { t: 'num', q: R`\(f(x) = ${F.poly([a, b])}\)、\(g(x) = ${F.poly([c, 0, d])}\) のとき、\(${gf ? `g(f(${x}))` : `f(g(${x}))`}\) の値は？`, a: v,
      e: gf ? R`内側から：\(f(${x}) = ${f(x)}\)、\(g(${f(x)}) = ${v}\)。` : R`内側から：\(g(${x}) = ${g(x)}\)、\(f(${g(x)}) = ${v}\)。` };
  });

  /* ---------- 既存の節にドリルを足す ---------- */
  const add = (sec, title, gen, n) => STAT.addExtra({ sec, lessons: [{ k: 'drill', title, gen, n }] });
  add('R8.1', 'ドリル：等差数列と等比数列', ['sq_ar', 'sq_geo', 'sq_arsum', 'sq_geosum'], 8);
  add('R8.2', 'ドリル：Σ の計算', ['sq_sigma'], 5);
  add('R8.3', 'ドリル：漸化式', ['sq_rec'], 4);
  add('R9.1', 'ドリル：指数の計算', ['ex_pow'], 6);
  add('R9.2', 'ドリル：対数の計算', ['lg_val', 'lg_rule'], 8);
  add('R9.3', 'ドリル：弧度法と三角関数の値', ['tr_rad', 'tr_val'], 8);
  add('R10.2', 'ドリル：微分の計算と接線・極値', ['df_poly', 'df_val', 'df_tan', 'df_ext'], 8);
  add('R10.3', 'ドリル：積分の計算と面積', ['in_poly', 'in_def', 'in_area'], 6);
  add('R11.1', 'ドリル：二項定理と剰余の定理', ['bi_coef', 'rm_thm'], 6);
  add('R11.3', 'ドリル：複素数と解と係数の関係', ['cx_mul', 'vt_sum'], 6);
  add('R12.1', 'ドリル：逆関数と合成関数', ['fn_inv', 'fn_comp'], 6);
  add('R12.2', 'ドリル：数列の極限と無限級数', ['lm_rat', 'lm_geo'], 6);
  add('R12.3', 'ドリル：関数の極限', ['lm_fn'], 4);
})();
