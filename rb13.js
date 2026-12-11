/* 数学の学び直し 第13〜17章のドリル */
(function () {
  const R = String.raw, F = STAT.F, T = FIG.table;
  const GN = (name, fn) => STAT.gen(name, (r) => { for (let i = 0; i < 60; i++) { const q = fn(r); if (q) return q; } return null; });
  const fx = (v) => (v < 0 ? `(${v})` : String(v));
  const fr = F.fr;
  const NOTE = '分数は 3/4 のように入力できます。';
  const KEYS = ['x', '^', '(', ')', '*', '/', 'e^(', 'ln(', 'sin(', 'cos('];
  const lin = (a, b) => `${a === 1 ? '' : a === -1 ? '-' : a}x${b ? (b > 0 ? '+' : '') + b : ''}`; /* 入力式用 */
  const linT = (a, b) => F.poly([a, b]); /* 表示用 */
  const tm = (c, v) => (c === 1 ? v : c === -1 ? '-' + v : c + v);

  /* ================= 第13章 微分法 ================= */
  GN('d_chain', (r) => {
    const a = r.pick([2, 3, -1, -2, 4]), b = r.nz(-5, 5), n = r.int(2, 5), k = n * a;
    return { t: 'expr', q: R`\(f(x) = (${linT(a, b)})^{${n}}\) を微分してください。`, a: `${k}(${lin(a, b)})^${n - 1}`, mis: [[`${n}(${lin(a, b)})^${n - 1}`, R`中身 \(${linT(a, b)}\) の微分 ${a} を掛け忘れていませんか（合成関数の微分）。`], [`${k}(${lin(a, b)})^${n}`, '指数は1つ減らします。']], keys: KEYS, lhs: 'f′(x) =', ph: '例：12(3x - 1)^3',
      e: R`外側 \(u^{${n}}\) の微分 \(${n}u^{${n - 1}}\) に、中身 \(${linT(a, b)}\) の微分 ${a} を掛ける：\(${n} \times ${fx(a)}(${linT(a, b)})^{${n - 1}} = ${k}(${linT(a, b)})^{${n - 1}}\)。` };
  });
  GN('d_prod', (r) => {
    const t = r.int(0, 2), m = r.int(2, 4);
    if (t === 0) return { t: 'expr', q: R`\(f(x) = x^{${m}}e^x\) を微分してください。`, a: `(${m}x^${m - 1}+x^${m})*e^(x)`, mis: [[`${m}x^${m - 1}*e^(x)`, R`積の微分は「それぞれを微分して掛ける」ではありません。\((fg)' = f'g + fg'\) です。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：(2x + x^2)e^(x)',
      e: R`積の微分 \((fg)' = f'g + fg'\)。\((x^{${m}})' = ${m}x^{${m - 1}}\)、\((e^x)' = e^x\)。\(f'(x) = ${m}x^{${m - 1}}e^x + x^{${m}}e^x = (x^{${m}} + ${m}x^{${m - 1}})e^x\)。` };
    if (t === 1) return { t: 'expr', q: R`\(f(x) = x^{${m}}\ln x\) を微分してください（x > 0）。`, a: `${m}x^${m - 1}*ln(x)+x^${m - 1}`, mis: [[`${m}x^${m - 2}`, R`積の微分は「それぞれを微分して掛ける」ではありません。\((fg)' = f'g + fg'\) です。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：2x ln(x) + x',
      e: R`\((x^{${m}})' \ln x + x^{${m}} (\ln x)' = ${m}x^{${m - 1}}\ln x + x^{${m}} \cdot \frac1x = ${m}x^{${m - 1}}\ln x + ${m - 1 === 1 ? 'x' : `x^{${m - 1}}`}\)。` };
    return { t: 'expr', q: R`\(f(x) = x^{${m}}\sin x\) を微分してください。`, a: `${m}x^${m - 1}*sin(x)+x^${m}*cos(x)`, mis: [[`${m}x^${m - 1}*cos(x)`, R`積の微分は「それぞれを微分して掛ける」ではありません。\((fg)' = f'g + fg'\) です。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：2x sin(x) + x^2 cos(x)',
      e: R`\((x^{${m}})'\sin x + x^{${m}}(\sin x)' = ${m}x^{${m - 1}}\sin x + x^{${m}}\cos x\)。` };
  });
  GN('d_quot', (r) => {
    const a = r.nz(-4, 4), b = r.int(-5, 5), c = r.int(1, 3), d = r.int(1, 5), num = a * d - b * c;
    if (!num) return null;
    return { t: 'expr', q: R`\(f(x) = \dfrac{${linT(a, b)}}{${linT(c, d)}}\) を微分してください。`, a: `${num}/(${lin(c, d)})^2`, keys: KEYS, lhs: 'f′(x) =', ph: '例：7/(2x + 1)^2',
      e: R`商の微分 \(\left(\frac fg\right)' = \frac{f'g - fg'}{g^2}\)。分子は \(${a}(${linT(c, d)}) - (${linT(a, b)}) \times ${c} = ${num}\)。\(f'(x) = \dfrac{${num}}{(${linT(c, d)})^2}\)。` };
  });
  GN('d_exp', (r) => {
    const t = r.int(0, 4), k = r.pick([2, 3, -1, -2, 4]), a = r.int(1, 4), b = r.int(0, 5);
    if (t === 0) return { t: 'expr', q: R`\(f(x) = e^{${tm(k, 'x')}}\) を微分してください。`, a: `${k}*e^(${lin(k, 0)})`, mis: [[`e^(${lin(k, 0)})`, R`中身 \(${tm(k, 'x')}\) の微分 ${k} を掛けます。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：3e^(3x)', e: R`\((e^u)' = e^u \cdot u'\)。中身 \(${tm(k, 'x')}\) の微分は ${k}。\(f'(x) = ${k}e^{${tm(k, 'x')}}\)。` };
    if (t === 1) return { t: 'expr', q: R`\(f(x) = \ln(${linT(a, b)})\) を微分してください。`, a: `${a}/(${lin(a, b)})`, mis: [[`1/(${lin(a, b)})`, R`分子には中身 \(${linT(a, b)}\) の微分 ${a} が来ます。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：2/(2x + 1)', e: R`\((\ln u)' = \frac{u'}{u}\)。\(f'(x) = \dfrac{${a}}{${linT(a, b)}}\)。` };
    if (t === 2) return { t: 'expr', q: R`\(f(x) = \sin ${tm(k, 'x')}\) を微分してください。`, a: `${k}cos(${lin(k, 0)})`, mis: [[`cos(${lin(k, 0)})`, R`中身 \(${tm(k, 'x')}\) の微分 ${k} を掛けます。`], [`${-k}cos(${lin(k, 0)})`, 'sin の微分は +cos です。符号を確かめましょう。']], keys: KEYS, lhs: 'f′(x) =', ph: '例：3cos(3x)', e: R`\((\sin u)' = \cos u \cdot u'\)。\(f'(x) = ${k}\cos ${tm(k, 'x')}\)。` };
    if (t === 3) return { t: 'expr', q: R`\(f(x) = \cos ${tm(k, 'x')}\) を微分してください。`, a: `${-k}sin(${lin(k, 0)})`, mis: [[`${k}sin(${lin(k, 0)})`, R`cos の微分は \(-\sin\) です。マイナスを忘れていませんか。`], [`-sin(${lin(k, 0)})`, R`中身 \(${tm(k, 'x')}\) の微分 ${k} も掛けます。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：-3sin(3x)', e: R`\((\cos u)' = -\sin u \cdot u'\)。\(f'(x) = ${-k}\sin ${tm(k, 'x')}\)。マイナスを忘れやすいので注意。` };
    return { t: 'expr', q: R`\(f(x) = e^{x^2}\) を微分してください。`, a: '2x*e^(x^2)', mis: [['e^(x^2)', R`中身 \(x^2\) の微分 2x を掛けます。`], ['x^2*e^(x^2-1)', R`\(e^{x^2}\) は「x の累乗」ではないので、\((x^n)' = nx^{n-1}\) は使えません。\((e^u)' = e^u \cdot u'\) です。`]], keys: KEYS, lhs: 'f′(x) =', ph: '例：2x e^(x^2)', e: R`中身 \(x^2\) の微分 2x を掛ける：\(f'(x) = 2xe^{x^2}\)。` };
  });
  GN('d_second', (r) => {
    const cs = [r.nz(-2, 2), r.int(-4, 4), r.int(-5, 5), r.int(-5, 5)], a = r.int(-3, 3), v = 6 * cs[0] * a + 2 * cs[1];
    return { t: 'num', q: R`\(f(x) = ${F.poly(cs)}\) のとき、\(f''(${a})\) の値は？`, a: v,
      e: R`\(f'(x) = ${F.poly([3 * cs[0], 2 * cs[1], cs[2]])}\)、\(f''(x) = ${F.poly([6 * cs[0], 2 * cs[1]])}\)。x = ${a} で ${v}。${v > 0 ? 'f″ > 0 なので、この点ではグラフは下に凸。' : v < 0 ? 'f″ < 0 なので、この点ではグラフは上に凸。' : 'f″ = 0：凹凸が入れかわる点（変曲点）の候補。'}` };
  });

  /* ================= 第14章 積分法 ================= */
  GN('i_basic', (r) => {
    const t = r.int(0, 3), k = r.pick([2, 3, -1, -2, 4]), b = r.int(0, 4);
    if (t === 0) return { t: 'expr', c: 1, q: R`\(\int e^{${tm(k, 'x')}}\,dx\) を求めてください（積分定数は省略）。`, a: `e^(${lin(k, 0)})/(${k})`, mis: [[`${k}*e^(${lin(k, 0)})`, R`積分では ${k} で<b>割り</b>ます（微分すると ${k} が出るので、それを打ち消す）。掛けていませんか。`], [`e^(${lin(k, 0)})`, R`このままだと、微分したとき ${k} が余分に出ます。\(${fr(1, k)}\) を掛けます。`]], keys: KEYS, ph: '例：e^(2x)/2', e: R`\(e^{${tm(k, 'x')}}\) を微分すると ${k} が出るので、\(${fr(1, k)}\) を掛けておく：\(${fr(1, k)}e^{${tm(k, 'x')}} + C\)。` };
    if (t === 1) return { t: 'expr', c: 1, q: R`\(\int \dfrac{1}{x${b ? ' + ' + b : ''}}\,dx\) を求めてください（x > 0、積分定数は省略）。`, a: `ln(x${b ? '+' + b : ''})`, keys: KEYS, ph: '例：ln(x + 2)', e: R`\((\ln u)' = \frac{u'}{u}\) を逆に使う。\(\ln(x${b ? ' + ' + b : ''}) + C\)。` };
    if (t === 2) return { t: 'expr', c: 1, q: R`\(\int \cos ${tm(k, 'x')}\,dx\) を求めてください（積分定数は省略）。`, a: `sin(${lin(k, 0)})/(${k})`, mis: [[`${k}*sin(${lin(k, 0)})`, R`積分では ${k} で<b>割り</b>ます。掛けていませんか。`], [`-sin(${lin(k, 0)})/(${k})`, R`\(\int \cos u\,du = \sin u\)（マイナスは付きません）。`]], keys: KEYS, ph: '例：sin(2x)/2', e: R`\((\sin ${tm(k, 'x')})' = ${k}\cos ${tm(k, 'x')}\) なので、\(${fr(1, k)}\sin ${tm(k, 'x')} + C\)。` };
    return { t: 'expr', c: 1, q: R`\(\int \sin ${tm(k, 'x')}\,dx\) を求めてください（積分定数は省略）。`, a: `-cos(${lin(k, 0)})/(${k})`, mis: [[`cos(${lin(k, 0)})/(${k})`, R`\(\int \sin u\,du = -\cos u\) です。マイナスを忘れていませんか。`], [`${-k}*cos(${lin(k, 0)})`, R`積分では ${k} で<b>割り</b>ます。掛けていませんか。`]], keys: KEYS, ph: '例：-cos(2x)/2', e: R`\((\cos ${tm(k, 'x')})' = ${-k}\sin ${tm(k, 'x')}\) なので、\(${fr(-1, k)}\cos ${tm(k, 'x')} + C\)。` };
  });
  GN('i_sub', (r) => {
    const a = r.int(1, 5), n = r.int(2, 4);
    if (r() < 0.7) return { t: 'expr', c: 1, q: R`\(\int 2x(x^2 + ${a})^{${n}}\,dx\) を求めてください（積分定数は省略）。`, a: `(x^2+${a})^${n + 1}/${n + 1}`, keys: KEYS, ph: '例：(x^2 + 1)^4/4',
      e: R`\(u = x^2 + ${a}\) とおくと \(du = 2x\,dx\)。\(\int u^{${n}}\,du = \frac{u^{${n + 1}}}{${n + 1}}\)。戻して \(\frac{(x^2 + ${a})^{${n + 1}}}{${n + 1}} + C\)。` };
    return { t: 'expr', c: 1, q: R`\(\int xe^{x^2}\,dx\) を求めてください（積分定数は省略）。`, a: 'e^(x^2)/2', keys: KEYS, ph: '例：e^(x^2)/2', e: R`\(u = x^2\)、\(du = 2x\,dx\) なので \(x\,dx = \frac12du\)。\(\frac12\int e^u du = \frac12e^{x^2} + C\)。` };
  });
  GN('i_parts', (r) => {
    const t = r.int(0, 3);
    if (t === 0) { const k = r.pick([1, 2]); return { t: 'expr', c: 1, q: R`\(\int x e^{${tm(k, 'x')}}\,dx\) を求めてください（積分定数は省略）。`, a: k === 1 ? '(x-1)*e^(x)' : '(x/2-1/4)*e^(2x)', mis: k === 1 ? [['(x+1)*e^(x)', R`部分積分は \(fg - \int f'g\,dx\) で、後ろは<b>引き</b>ます。`], ['x*e^(x)', R`\(xe^x\) で止まっていませんか。\(-\int e^x\,dx\) の部分も計算します。`]] : [], keys: KEYS, ph: '例：(x - 1)e^(x)',
      e: k === 1 ? R`部分積分（f = x、g′ = eˣ）：\(xe^x - \int e^x dx = xe^x - e^x = (x - 1)e^x\)。` : R`部分積分（f = x、g′ = \(e^{2x}\)、g = \(\frac12e^{2x}\)）：\(\frac{x}{2}e^{2x} - \int \frac12e^{2x}dx = \frac{x}{2}e^{2x} - \frac14e^{2x}\)。` }; }
    if (t === 1) return { t: 'expr', c: 1, q: R`\(\int x\cos x\,dx\) を求めてください（積分定数は省略）。`, a: 'x*sin(x)+cos(x)', mis: [['x*sin(x)-cos(x)', R`\(-\int \sin x\,dx = -(-\cos x) = +\cos x\) です。符号を確かめましょう。`]], keys: KEYS, ph: '例：x sin(x) + cos(x)', e: R`f = x、g′ = cos x（g = sin x）：\(x\sin x - \int \sin x\,dx = x\sin x + \cos x\)。` };
    if (t === 2) return { t: 'expr', c: 1, q: R`\(\int x\sin x\,dx\) を求めてください（積分定数は省略）。`, a: '-x*cos(x)+sin(x)', mis: [['x*cos(x)+sin(x)', R`sin x を積分すると \(-\cos x\) です。`], ['-x*cos(x)-sin(x)', R`\(-\int(-\cos x)\,dx = +\int \cos x\,dx = +\sin x\) です。`]], keys: KEYS, ph: '例：-x cos(x) + sin(x)', e: R`f = x、g′ = sin x（g = −cos x）：\(-x\cos x + \int \cos x\,dx = -x\cos x + \sin x\)。` };
    return { t: 'expr', c: 1, q: R`\(\int \ln x\,dx\) を求めてください（x > 0、積分定数は省略）。`, a: 'x*ln(x)-x', mis: [['x*ln(x)', R`\(-\int x \cdot \frac1x\,dx = -x\) を忘れていませんか。`], ['1/x', R`それは \(\ln x\) を<b>微分</b>したものです。ここでは積分します。`]], keys: KEYS, ph: '例：x ln(x) - x', e: R`\(\ln x = 1 \cdot \ln x\) と見て、f = ln x、g′ = 1（g = x）：\(x\ln x - \int x \cdot \frac1x dx = x\ln x - x\)。` };
  });
  GN('i_def2', (r) => {
    const t = r.int(0, 3), k = r.int(2, 6);
    if (t === 0) return { t: 'num', q: R`\(\int_0^{\ln ${k}} e^x\,dx\) の値は？`, a: k - 1, e: R`\(\Big[e^x\Big]_0^{\ln ${k}} = e^{\ln ${k}} - e^0 = ${k} - 1 = ${k - 1}\)。\(e^{\ln a} = a\) を使います。` };
    if (t === 1) { const m = r.int(1, 4); return { t: 'num', q: R`\(\int_1^{e^{${m}}} \frac1x\,dx\) の値は？`, a: m, e: R`\(\Big[\ln x\Big]_1^{e^{${m}}} = \ln e^{${m}} - \ln 1 = ${m} - 0 = ${m}\)。` }; }
    if (t === 2) return { t: 'num', q: R`\(\int_0^{\pi} \sin x\,dx\) の値は？`, a: 2, e: R`\(\Big[-\cos x\Big]_0^{\pi} = -\cos\pi + \cos 0 = 1 + 1 = 2\)。` };
    return { t: 'num', q: R`\(\int_0^{\frac{\pi}{2}} \cos x\,dx\) の値は？`, a: 1, e: R`\(\Big[\sin x\Big]_0^{\frac\pi2} = 1 - 0 = 1\)。` };
  });

  /* ================= 第15章 ベクトル ================= */
  const vs = (a, b) => `(${a}, ${b})`;
  GN('v_ops', (r) => {
    const a1 = r.int(-4, 5), a2 = r.int(-4, 5), b1 = r.int(-4, 4), b2 = r.int(-4, 4), k = r.pick([2, 3, -1, -2]);
    if (r() < 0.6) return { t: 'fill', q: R`\(\vec a = ${vs(a1, a2)}\)、\(\vec b = ${vs(b1, b2)}\) のとき、\(\vec a ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}\vec b\) の成分は？`, text: '({0}, {1})', a: [a1 + k * b1, a2 + k * b2],
      e: R`\(${k}\vec b = ${vs(k * b1, k * b2)}\)。成分ごとに足して \((${a1} ${F.s(k * b1)}, ${a2} ${F.s(k * b2)}) = ${vs(a1 + k * b1, a2 + k * b2)}\)。` };
    const [p, q, c] = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), s1 = r.pick([1, -1]), s2 = r.pick([1, -1]);
    return { t: 'num', q: R`\(\vec a = ${vs(s1 * p, s2 * q)}\) の大きさ \(|\vec a|\) は？`, a: c, e: R`\(\sqrt{${p * p} + ${q * q}} = \sqrt{${c * c}} = ${c}\)。` };
  });
  GN('v_dot', (r) => {
    const a1 = r.int(-4, 5), a2 = r.nz(-4, 5), b1 = r.int(-4, 4), b2 = r.nz(-4, 4);
    if (r() < 0.6) return { t: 'num', q: R`\(\vec a = ${vs(a1, a2)}\)、\(\vec b = ${vs(b1, b2)}\) の内積 \(\vec a \cdot \vec b\) は？`, a: a1 * b1 + a2 * b2, mis: [[a1 * b2 + a2 * b1, '内積は「x 成分どうし」と「y 成分どうし」を掛けて足します。'], [a1 * b1 - a2 * b2, '内積は掛けたものを<b>足し</b>ます。']], e: R`\(${a1} \times ${fx(b1)} + ${a2} \times ${fx(b2)} = ${a1 * b1 + a2 * b2}\)。${a1 * b1 + a2 * b2 === 0 ? '0 なので垂直です。' : ''}` };
    const k = (-a1 * b1) / b2; if (!Number.isInteger(k)) return null;
    return { t: 'num', q: R`\(\vec a = (${a1}, k)\) と \(\vec b = ${vs(b1, b2)}\) が垂直になる k は？`, a: k, mis: [[-k, '移項の符号を確かめましょう。']], e: R`垂直 ⇔ 内積 0：\(${a1} \times ${fx(b1)} + k \times ${fx(b2)} = 0\)、\(${b2}k = ${-a1 * b1}\)、\(k = ${k}\)。` };
  });
  GN('v_cos', (r) => {
    const V = [[3, 4], [4, 3], [5, 0], [0, 5], [-3, 4], [4, -3], [5, 12], [12, 5], [-4, 3], [3, -4]], A = r.pick(V), B = r.pick(V);
    if (A === B) return null;
    const dot = A[0] * B[0] + A[1] * B[1], la = Math.hypot(...A), lb = Math.hypot(...B);
    return { t: 'num', q: R`\(\vec a = ${vs(...A)}\)、\(\vec b = ${vs(...B)}\) のなす角を θ とするとき、\(\cos\theta\) は？`, a: dot / (la * lb), tol: 1e-9, note: NOTE, show: R`\(${fr(dot, la * lb)}\)`,
      e: R`\(\cos\theta = \frac{\vec a \cdot \vec b}{|\vec a||\vec b|} = \frac{${dot}}{${la} \times ${lb}} = ${fr(dot, la * lb)}\)。` };
  });

  /* ================= 第16章 行列 ================= */
  const M2 = (a, b, c, d) => R`\begin{pmatrix} ${a} & ${b} \\ ${c} & ${d} \end{pmatrix}`;
  const CELL = '(1,1) 成分 {0}、(1,2) 成分 {1}、(2,1) 成分 {2}、(2,2) 成分 {3}';
  GN('m_mul', (r) => {
    const A = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)], B = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)];
    const P = [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
    return { t: 'fill', q: R`\(${M2(...A)}${M2(...B)}\) を計算してください。`, text: CELL, a: P, w: 3,
      e: R`(i, j) 成分 ＝ 左の i 行目と右の j 列目の内積。(1,1)：\(${A[0]} \times ${fx(B[0])} + ${A[1]} \times ${fx(B[2])} = ${P[0]}\)、(1,2)：\(${A[0]} \times ${fx(B[1])} + ${A[1]} \times ${fx(B[3])} = ${P[1]}\)、(2,1)：\(${A[2]} \times ${fx(B[0])} + ${A[3]} \times ${fx(B[2])} = ${P[2]}\)、(2,2)：\(${A[2]} \times ${fx(B[1])} + ${A[3]} \times ${fx(B[3])} = ${P[3]}\)。` };
  });
  GN('m_det', (r) => {
    const a = r.int(-4, 5), b = r.int(-4, 4), c = r.int(-4, 4), d = r.int(-4, 5), D = a * d - b * c;
    if (r() < 0.5) return { t: 'num', q: R`\(\det${M2(a, b, c, d)}\) の値は？`, a: D, mis: [[a * d + b * c, R`行列式は \(ad - bc\)（引き算）です。`], [b * c - a * d, R`行列式は \(ad - bc\) です。引く順番が逆になっていませんか。`]], e: R`\(ad - bc = ${a} \times ${fx(d)} - ${b} \times ${fx(c)} = ${D}\)。${D === 0 ? '0 なので逆行列はありません。' : ''}` };
    if (Math.abs(D) !== 1 && Math.abs(D) !== 2) return null;
    const inv = [d / D, -b / D, -c / D, a / D];
    return { t: 'fill', q: R`\(${M2(a, b, c, d)}\) の逆行列を求めてください。`, text: CELL, a: inv, mis: [[[d, -b, -c, a], '最後に行列式で割るのを忘れていませんか。'], [[a / D, -b / D, -c / D, d / D], 'a と d（左上と右下）を入れかえます。'], [[d / D, b / D, c / D, a / D], 'b と c（右上と左下）の符号を変えます。']], sa: inv.map((v, i) => F.frt([d, -b, -c, a][i], D)), w: 3, note: NOTE,
      e: R`行列式 \(${D}\)。a と d を入れかえ、b と c の符号を変えて、行列式で割る：\(\frac{1}{${D}}${M2(d, -b, -c, a)}\)。` };
  });
  GN('m_vec', (r) => {
    const a = r.int(-3, 4), b = r.int(-3, 3), c = r.int(-3, 3), d = r.int(-3, 4), x = r.int(-4, 4), y = r.int(-4, 4);
    return { t: 'fill', q: R`\(${M2(a, b, c, d)}\begin{pmatrix} ${x} \\ ${y} \end{pmatrix}\) を計算してください。`, text: '({0}, {1})', a: [a * x + b * y, c * x + d * y], note: '上の成分、下の成分の順に入れます。',
      e: R`上：\(${a} \times ${fx(x)} + ${b} \times ${fx(y)} = ${a * x + b * y}\)、下：\(${c} \times ${fx(x)} + ${d} \times ${fx(y)} = ${c * x + d * y}\)。` };
  });

  /* ================= 第17章 確率分布と統計的な推測 ================= */
  GN('r_ev', (r) => {
    const vals = r.sh([0, 1, 2, 3, 4, 5]).slice(0, 3).sort((a, b) => a - b), ps = r.pick([[2, 3, 5], [1, 4, 5], [3, 3, 4], [1, 2, 7], [5, 3, 2], [6, 2, 2]]);
    const E = vals.reduce((s, v, i) => s + (v * ps[i]) / 10, 0), E2 = vals.reduce((s, v, i) => s + (v * v * ps[i]) / 10, 0), V = E2 - E * E;
    const tbl = T([['X', ...vals], ['確率', ...ps.map((p) => (p / 10).toFixed(1))]], { head: 0, rowhead: true });
    if (r() < 0.55) return { t: 'num', q: `確率変数 X の分布が次の表のとき、期待値 E[X] は？${tbl}`, a: E, tol: 1e-9, e: R`\(E[X] = ${vals.map((v, i) => `${v} \\times ${(ps[i] / 10).toFixed(1)}`).join(' + ')} = ${+E.toFixed(6)}\)。` };
    return { t: 'num', q: `確率変数 X の分布が次の表のとき、分散 V[X] は？${tbl}`, a: V, tol: 1e-9, mis: [[E2, R`\(E[X^2]\) から \((E[X])^2\) を引くのを忘れていませんか。`], [E2 - E, R`引くのは \(E[X]\) ではなく、\((E[X])^2\)（2乗）です。`]], e: R`\(E[X] = ${+E.toFixed(6)}\)、\(E[X^2] = ${vals.map((v, i) => `${v * v} \\times ${(ps[i] / 10).toFixed(1)}`).join(' + ')} = ${+E2.toFixed(6)}\)。\(V[X] = E[X^2] - (E[X])^2 = ${+E2.toFixed(6)} - ${+(E * E).toFixed(6)} = ${+V.toFixed(6)}\)。` };
  });
  GN('r_lin', (r) => {
    const E = r.int(-3, 8), V = r.int(1, 9), a = r.pick([2, 3, -2, -1, 4]), b = r.int(-6, 6);
    if (r() < 0.5) return { t: 'num', q: R`\(E[X] = ${E}\) のとき、\(E[${a === -1 ? '-' : a}X${b ? F.s(b) : ''}]\) は？`, a: a * E + b, mis: [[a * E, R`+${b} も忘れずに足します（期待値は ${b} だけずれます）。`]], e: R`\(E[aX + b] = aE[X] + b = ${a} \times ${fx(E)} ${F.s(b)} = ${a * E + b}\)。` };
    return { t: 'num', q: R`\(V[X] = ${V}\) のとき、\(V[${a === -1 ? '-' : a}X${b ? F.s(b) : ''}]\) は？`, a: a * a * V, mis: [[a * V, R`分散は \(a^2\) 倍です（a 倍ではありません）。`], [a * a * V + b, R`足した ${b} は散らばりを変えないので、分散には足しません。`], [a * a * V + b * b, '足した数は散らばりを変えないので、分散には何も足しません。']], e: R`\(V[aX + b] = a^2V[X] = ${fx(a)}^2 \times ${V} = ${a * a * V}\)。足した ${b} は散らばりを変えません。` };
  });
  const Cn = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return Math.round(c); };
  GN('r_bin', (r) => {
    const t = r.int(0, 2);
    if (t < 2) { const n = r.pick([10, 20, 25, 50, 100]), [p, q] = r.pick([[1, 2], [1, 5], [1, 4], [2, 5], [1, 10]]), m = (n * p) / q, v = (m * (q - p)) / q;
      if (!Number.isInteger(m)) return null;
      return t === 0 ? { t: 'num', q: R`二項分布 \(B\left(${n}, ${fr(p, q)}\right)\) の平均は？`, a: m, e: R`平均 \(np = ${n} \times ${fr(p, q)} = ${m}\)。` }
        : { t: 'num', q: R`二項分布 \(B\left(${n}, ${fr(p, q)}\right)\) の分散は？`, a: v, tol: 1e-9, mis: [[m, R`それは平均 np です。分散は \(np(1 - p)\) です。`]], note: NOTE, e: R`分散 \(np(1 - p) = ${n} \times ${fr(p, q)} \times ${fr(q - p, q)} = ${+v.toFixed(6)}\)。` }; }
    const n = r.int(2, 4), k = r.int(0, n), [p, q] = r.pick([[1, 2], [1, 3], [2, 3]]), num = Cn(n, k) * p ** k * (q - p) ** (n - k), den = q ** n;
    return { t: 'num', q: R`X が二項分布 \(B\left(${n}, ${fr(p, q)}\right)\) に従うとき、\(P(X = ${k})\) は？（分数で）`, a: num / den, tol: 1e-9, mis: [[(p ** k * (q - p) ** (n - k)) / den, R`何回目に起こるかの選び方 \({}_{${n}}\mathrm{C}_{${k}}\) を掛け忘れていませんか。`]], note: NOTE, show: R`\(${fr(num, den)}\)`,
      e: R`\({}_{${n}}\mathrm{C}_{${k}}\left(${fr(p, q)}\right)^{${k}}\left(${fr(q - p, q)}\right)^{${n - k}} = ${Cn(n, k)} \times ${fr(p ** k, q ** k)} \times ${fr((q - p) ** (n - k), q ** (n - k))} = ${fr(num, den)}\)。` };
  });
  const ZT = { 0.5: 0.1915, 1: 0.3413, 1.5: 0.4332, 2: 0.4772, 2.5: 0.4938, 3: 0.4987 };
  const ZTAB = `<p class="q-note">正規分布表より：\\(P(0 \\le Z \\le z)\\) は z = 0.5 で 0.1915、1 で 0.3413、1.5 で 0.4332、2 で 0.4772、2.5 で 0.4938。</p>`;
  GN('r_norm', (r) => {
    const mu = r.pick([50, 60, 100, 170, 500]), s = r.pick([4, 5, 10, 15, 20]), z = r.pick([0.5, 1, 1.5, 2, 2.5]), t = r.int(0, 2), x = mu + z * s;
    if (!Number.isInteger(x)) return null;
    if (t === 0) return { t: 'num', q: R`X が正規分布 \(N(${mu}, ${s}^2)\) に従うとき、\(P(X \ge ${x})\) は？（小数第4位まで）${ZTAB}`, a: 0.5 - ZT[z], tol: 1e-6, mis: [[ZT[z], R`表の値は \(P(0 \le Z \le z)\) です。外側（裾）の確率は 0.5 からそれを引きます。`], [0.5 + ZT[z], R`求めるのは \(z = ${z}\) より外側（裾）の確率です。`]], e: R`標準化：\(z = \frac{${x} - ${mu}}{${s}} = ${z}\)。\(P(Z \ge ${z}) = 0.5 - ${ZT[z]} = ${(0.5 - ZT[z]).toFixed(4)}\)。` };
    if (t === 1) return { t: 'num', q: R`X が正規分布 \(N(${mu}, ${s}^2)\) に従うとき、\(P(X \le ${mu - z * s})\) は？（小数第4位まで）${ZTAB}`, a: 0.5 - ZT[z], tol: 1e-6, mis: [[ZT[z], R`表の値は \(P(0 \le Z \le z)\) です。外側（裾）の確率は 0.5 からそれを引きます。`], [0.5 + ZT[z], R`求めるのは \(z = -${z}\) より外側（左の裾）の確率です。`]], e: R`\(z = \frac{${mu - z * s} - ${mu}}{${s}} = -${z}\)。左右対称なので \(P(Z \le -${z}) = P(Z \ge ${z}) = 0.5 - ${ZT[z]} = ${(0.5 - ZT[z]).toFixed(4)}\)。` };
    return { t: 'num', q: R`X が正規分布 \(N(${mu}, ${s}^2)\) に従うとき、\(P(${mu - z * s} \le X \le ${x})\) は？（小数第4位まで）${ZTAB}`, a: 2 * ZT[z], tol: 1e-6, mis: [[ZT[z], R`表の値は 0 から ${z} までの確率です。\(-${z}\) から ${z} までなので2倍します。`]], e: R`両端を標準化すると \(\pm ${z}\)。\(2 \times ${ZT[z]} = ${(2 * ZT[z]).toFixed(4)}\)。` };
  });
  GN('r_ci', (r) => {
    const [s, n] = r.pick([[10, 25], [12, 36], [8, 16], [20, 100], [15, 25], [6, 36], [10, 100], [16, 64]]), se = s / Math.sqrt(n), xb = r.int(40, 120), h = 1.96 * se;
    const lo = Math.round((xb - h) * 1e6) / 1e6, hi = Math.round((xb + h) * 1e6) / 1e6;
    return { t: 'fill', q: R`母標準偏差 σ = ${s} の母集団から大きさ ${n} の標本をとり、標本平均が ${xb} でした。母平均の95%信頼区間は？（\(\bar x \pm 1.96\frac{\sigma}{\sqrt n}\)）`, text: '{0} ≤ μ ≤ {1}', a: [lo, hi], w: 4.6, note: '小数で入力します（例 46.08）。',
      e: R`\(\frac{\sigma}{\sqrt n} = \frac{${s}}{\sqrt{${n}}} = ${se}\)。\(1.96 \times ${se} = ${+h.toFixed(6)}\)。区間は \(${xb} \pm ${+h.toFixed(6)}\)、つまり \(${lo} \le \mu \le ${hi}\)。` };
  });
  GN('r_ztest', (r) => {
    const [s, n] = r.pick([[10, 25], [12, 36], [8, 16], [20, 100], [15, 25], [6, 36]]), se = s / Math.sqrt(n), mu = r.int(40, 100), z = r.pick([-2.5, -2, -1.5, -1, 1, 1.5, 2, 2.5, 3]), xb = mu + z * se;
    if (!Number.isInteger(Math.round(xb * 100) / 100 * 100)) return null;
    if (r() < 0.5) return { t: 'num', q: R`帰無仮説 \(\mu = ${mu}\)、σ = ${s}、標本の大きさ ${n}、標本平均 ${+xb.toFixed(2)} のとき、検定統計量 \(Z = \frac{\bar x - \mu}{\sigma / \sqrt n}\) の値は？`, a: z, tol: 1e-6, e: R`\(\frac{\sigma}{\sqrt n} = ${se}\)。\(Z = \frac{${+xb.toFixed(2)} - ${mu}}{${se}} = ${z}\)。` };
    const rej = Math.abs(z) >= 1.96;
    return { t: 'mc', q: R`帰無仮説 \(\mu = ${mu}\) の両側検定（有意水準5%）で、検定統計量が \(Z = ${z}\) になりました。結論はどれですか。`, o: ['帰無仮説を棄却する', '帰無仮説を棄却しない'], a: rej ? 0 : 1, fix: true,
      e: R`両側5%の棄却域は \(|Z| \ge 1.96\)。\(|${z}| ${rej ? '\\ge' : '<'} 1.96\) なので${rej ? '棄却します（偶然とは考えにくい差）' : '棄却しません（差が偶然でも説明できる。μ = ' + mu + ' が正しいと証明されたわけではない）'}。` };
  });

  /* ---------- 既存の節にドリルを足す ---------- */
  const add = (sec, title, gen, n) => STAT.addExtra({ sec, lessons: [{ k: 'drill', title, gen, n }] });
  add('R13.1', 'ドリル：積・商・合成関数の微分', ['d_chain', 'd_prod', 'd_quot'], 6);
  add('R13.2', 'ドリル：指数・対数・三角関数の微分', ['d_exp'], 6);
  add('R13.3', 'ドリル：第2次導関数', ['d_second'], 4);
  add('R14.1', 'ドリル：基本の積分と置換積分', ['i_basic', 'i_sub'], 6);
  add('R14.2', 'ドリル：部分積分と定積分', ['i_parts', 'i_def2'], 6);
  add('R15.1', 'ドリル：ベクトルの演算と大きさ', ['v_ops'], 5);
  add('R15.2', 'ドリル：内積となす角', ['v_dot', 'v_cos'], 6);
  add('R16.1', 'ドリル：行列の積', ['m_mul', 'm_vec'], 5);
  add('R16.2', 'ドリル：行列式と逆行列', ['m_det'], 5);
  add('R17.1', 'ドリル：期待値と分散', ['r_ev', 'r_lin'], 6);
  add('R17.2', 'ドリル：二項分布と正規分布', ['r_bin', 'r_norm'], 6);
  add('R17.3', 'ドリル：信頼区間と検定', ['r_ci', 'r_ztest'], 5);
})();
