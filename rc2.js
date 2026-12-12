/* 数学の学び直し：間違い探し問題（er_*）とグラフを読む問題（gr_*） */
(function () {
  const R = String.raw, F = STAT.F;
  const GN = (name, fn) => STAT.gen(name, (r) => { for (let i = 0; i < 120; i++) { const q = fn(r); if (q) return q; } return null; });
  const fr = F.fr, fx = (v) => (v < 0 ? `(${v})` : String(v)), gcd = F.gcd;
  const FNOTE = '分数は 3/10 のように入力できます。';
  /* 符号つきの項を、まとめずに並べる：[[係数, 文字], …] */
  const TS = (ts) => { let s = ''; ts.filter(([c]) => c !== 0).forEach(([c, v]) => { const a = Math.abs(c), body = v ? `${a === 1 ? '' : a}${v}` : String(a); s += s ? (c < 0 ? ` - ${body}` : ` + ${body}`) : c < 0 ? `-${body}` : body; }); return s || '0'; };
  const co = (a) => (a === 1 ? '' : a === -1 ? '-' : String(a)); /* かっこの前の係数 */
  const sp = (n) => (n < 0 ? `(${n})` : String(n)); /* sympy 用 */
  const Q = (n, d) => `Rational(${n},${d})`;

  /* ================================================================
     間違い探し
     lines：数式（文字列）または {h: HTML}。bad：最初に間違えた行。v：検算用（アプリでは使わない）
     ================================================================ */
  const CI = ['①', '②', '③', '④', '⑤', '⑥'];
  const show = (l) => (typeof l === 'string' ? `\\(${l}\\)` : l.h);
  const ER = (o) => {
    const n = o.lines.length, ow = {};
    for (let i = 0; i < n; i++) if (i !== o.bad) ow[i] = i < o.bad ? `${CI[i]}の行は正しい変形です。` : `${CI[i]}の行は、ひとつ前の行からの変形としては正しく、${CI[o.bad]}の間違いを引き継いでいるだけです。`;
    return { t: 'mc', fix: true, o: CI.slice(0, n).map((c) => `${c} の行`), a: o.bad, ow, _v: o.v,
      q: `${o.p}<div class="er-sol">${o.lines.map((l, i) => `<div class="er-l"><span class="er-n">${CI[i]}</span><span class="er-m">${show(l)}</span></div>`).join('')}</div><p>この解答には、間違いが1か所だけあります。<b>最初に間違えた行</b>はどれですか。</p>`,
      e: `<b>${CI[o.bad]}</b>の行が間違いです。${o.why}${o.fix ? `<br>正しくは ${o.fix}。` : ''}${o.after ? `<br>${o.after}` : ''}` };
  };
  const PROB = (s) => `<p>${s}</p>`;

  /* --- 展開 --- */
  GN('er_exp', (r) => {
    const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), t = r.int(0, 3);
    if (b === c) return null;
    const m = c - b;
    let sq = [1, 2 * a, a * a], pr = [1, m, -b * c];
    if (t === 0) sq = [1, 0, a * a];
    if (t === 1) pr = [1, -m, -b * c];
    const last = t === 2 ? pr[2] : -pr[2];
    const xc = t === 3 ? sq[1] + pr[1] : sq[1] - pr[1], cc = sq[2] + last;
    const P = F.poly, spoly = (cs) => `${cs[0]}*x**2+${sp(cs[1])}*x+${sp(cs[2])}`;
    const L1 = R`= (${P(sq)}) - (${P(pr)})`;
    const L2 = `= ${TS([[sq[0], 'x^2'], [sq[1], 'x'], [sq[2], ''], [-pr[0], 'x^2'], [-pr[1], 'x'], [last, '']])}`;
    const L3 = `= ${P([xc, cc])}`;
    const ok1 = R`\(= (${P([1, 2 * a, a * a])}) - (${P([1, m, -b * c])})\)`;
    const why = [R`\((x + ${a})^2\) を展開すると、真ん中の項 \(${2 * a}x\) が出ます（\((x + a)^2 = x^2 + 2ax + a^2\)）。抜けています。`,
      R`\((x - ${b})(x + ${c})\) の x の係数は \(-${b} + ${c} = ${m}\) です。`,
      R`かっこの前の − を外すときは、かっこの中の<b>すべて</b>の項の符号を変えます。最後の \(-${b * c}\) も \(+${b * c}\) になります。`,
      R`x の項は \(${2 * a}x\) と \(${TS([[-m, 'x']])}\) なので、まとめると \(${TS([[2 * a - m, 'x']])}\) です。`][t];
    const fix = [ok1, ok1, R`\(= ${TS([[1, 'x^2'], [2 * a, 'x'], [a * a, ''], [-1, 'x^2'], [-m, 'x'], [b * c, '']])}\)`, R`\(= ${P([2 * a - m, a * a + b * c])}\)`][t];
    return ER({ p: PROB(R`\((x + ${a})^2 - (x - ${b})(x + ${c})\) を展開して整理した解答です。`), lines: [L1, L2, L3], bad: [0, 0, 1, 2][t], why, fix,
      after: R`答えは \(${P([2 * a - m, a * a + b * c])}\)。`,
      v: { k: 'chain', s: [`(x+${a})**2-(x-${b})*(x+${c})`, `(${spoly(sq)})-(${spoly(pr)})`, `x**2+${sp(sq[1])}*x+${sp(sq[2])}-x**2-${sp(pr[1])}*x+${sp(last)}`, `${sp(xc)}*x+${sp(cc)}`] } });
  });

  /* --- 根号 --- */
  GN('er_sqrt', (r) => {
    const a = r.pick([2, 3, 5, 6, 7]), p = r.int(2, 4), q = r.int(2, 5), t = r.int(0, 2);
    if (p === q) return null;
    const A = p * p * a, B = q * q * a;
    const prob = PROB(R`\(\sqrt{${A}} + \sqrt{${B}}\) を簡単にした解答です。`);
    const ok1 = R`\(= ${p}\sqrt{${a}} + ${q}\sqrt{${a}}\)`, ans = R`\(${p + q}\sqrt{${a}}\)`;
    if (t === 0) return ER({ p: prob, lines: [R`= \sqrt{${A} + ${B}}`, R`= \sqrt{${A + B}}`], bad: 0,
      why: R`\(\sqrt{a} + \sqrt{b}\) は \(\sqrt{a + b}\) ではありません（たとえば \(\sqrt{9} + \sqrt{16} = 7\)、\(\sqrt{25} = 5\)）。それぞれを簡単にしてから足します。`, fix: ok1, after: R`答えは ${ans}。`,
      v: { k: 'chain', s: [`sqrt(${A})+sqrt(${B})`, `sqrt(${A}+${B})`, `sqrt(${A + B})`] } });
    if (t === 1) return ER({ p: prob, lines: [R`= ${p * p}\sqrt{${a}} + ${q * q}\sqrt{${a}}`, R`= ${p * p + q * q}\sqrt{${a}}`], bad: 0,
      why: R`\(\sqrt{${A}} = \sqrt{${p}^2 \times ${a}} = ${p}\sqrt{${a}}\) です。√ の外に出るのは ${p * p} ではなく \(\sqrt{${p * p}} = ${p}\)。`, fix: ok1, after: R`答えは ${ans}。`,
      v: { k: 'chain', s: [`sqrt(${A})+sqrt(${B})`, `${p * p}*sqrt(${a})+${q * q}*sqrt(${a})`, `${p * p + q * q}*sqrt(${a})`] } });
    return ER({ p: prob, lines: [R`= ${p}\sqrt{${a}} + ${q}\sqrt{${a}}`, R`= ${p + q}\sqrt{${2 * a}}`], bad: 1,
      why: R`\(\sqrt{${a}}\) を1つのまとまりと見て、係数だけを足します。√ の中どうしは足しません。`, fix: R`\(= ${p + q}\sqrt{${a}}\)`,
      v: { k: 'chain', s: [`sqrt(${A})+sqrt(${B})`, `${p}*sqrt(${a})+${q}*sqrt(${a})`, `${p + q}*sqrt(${2 * a})`] } });
  });

  /* --- 一次方程式 --- */
  GN('er_lin', (r) => {
    const t = r.int(0, 3);
    if (t === 3) {
      let p, q; do { p = r.pick([2, 3, 4, 5, 6]); q = r.pick([2, 3, 4, 5, 6]); } while (p === q || p % q === 0 || q % p === 0);
      const L = (p * q) / gcd(p, q), x0 = (L * r.nz(-3, 3)), k = x0 / p + x0 / q, A = L / p + L / q;
      if (!Number.isInteger(k)) return null;
      return ER({ p: PROB(R`方程式 \(\frac{x}{${p}} + \frac{x}{${q}} = ${k}\) を解いた解答です。`), bad: 0,
        lines: [R`${L / p}x + ${L / q}x = ${k}`, R`${A}x = ${k}`, R`x = ${fr(k, A)}`],
        why: R`両辺に ${L} を掛けるときは、右辺の ${k} にも掛けます。`, fix: R`\(${L / p}x + ${L / q}x = ${L * k}\)`, after: R`答えは \(x = ${x0}\)。`,
        v: { k: 'eqs', s: [`Eq(x/${p}+x/${q},${k})`, `Eq(${L / p}*x+${L / q}*x,${k})`, `Eq(${A}*x,${k})`, `SOL:${Q(k, A)}`] } });
    }
    const x0 = r.nz(-6, 6), a = r.nz(-5, 7), c = r.nz(-5, 7), b = r.nz(-9, 9), d = (a - c) * x0 + b;
    if (a === c || (t === 1 && a + c === 0) || (t === 2 && Math.abs(x0) === 1)) return null;
    const lc = t === 1 ? c : -c, rb = t === 0 ? b : -b, A2 = a + lc, R2 = d + rb;
    if (A2 === 0) return null;
    const lines = [`${TS([[a, 'x'], [lc, 'x']])} = ${d}${F.s(rb)}`, `${F.term(A2, 'x')} = ${R2}`, `x = ${t === 2 ? fr(A2, R2) : fr(R2, A2)}`];
    const why = [R`左辺の \(${F.s(b).trim()}\) を右辺へ移すと、符号が変わって \(${F.s(-b).trim()}\) になります。`,
      R`右辺の \(${TS([[c, 'x']])}\) を左辺へ移すと、符号が変わって \(${TS([[-c, 'x']])}\) になります。`,
      R`両辺を x の係数 ${A2} で割ります。\(x = \frac{${R2}}{${A2}}\) です（分母と分子が逆）。`][t];
    const fix = [R`\(${TS([[a, 'x'], [-c, 'x']])} = ${d}${F.s(-b)}\)`, R`\(${TS([[a, 'x'], [-c, 'x']])} = ${d}${F.s(-b)}\)`, R`\(x = ${fr(R2, A2)}\)`][t];
    return ER({ p: PROB(R`方程式 \(${F.poly([a, b])} = ${F.poly([c, d])}\) を解いた解答です。`), lines, bad: [0, 0, 2][t], why, fix, after: R`答えは \(x = ${x0}\)。`,
      v: { k: 'eqs', s: [`Eq(${a}*x+${sp(b)},${c}*x+${sp(d)})`, `Eq(${a}*x+${sp(lc)}*x,${d}+${sp(rb)})`, `Eq(${A2}*x,${R2})`, `SOL:${t === 2 ? Q(A2, R2) : Q(R2, A2)}`] } });
  });

  /* --- 二次方程式 --- */
  GN('er_qe', (r) => {
    const T = r.int(0, 2);
    if (T === 0) {
      let p, s; do { p = r.nz(-7, 7); s = r.nz(-7, 7); } while (p === s || p === -s);
      const B = -(p + s), C = p * s, t = r.int(0, 1);
      const L1 = t === 1 ? `${F.xp(p)}${F.xp(s)} = 0` : `${F.xp(-p)}${F.xp(-s)} = 0`;
      return ER({ p: PROB(R`方程式 \(${F.poly([1, B, C])} = 0\) を解いた解答です。`), bad: t === 0 ? 1 : 0,
        lines: [L1, R`x = ${-p},\ ${-s}`],
        why: t === 0 ? R`\(${F.xp(-p)} = 0\) なら \(x = ${p}\) です。かっこの中の数の符号を逆にして読みます。` : R`展開すると \(${F.poly([1, p + s, p * s])}\) になり、x の係数がもとの式と合いません。掛けて \(${C}\)、足して \(${B}\) になる2数は ${-p} と ${-s} です。`,
        fix: t === 0 ? R`\(x = ${p},\ ${s}\)` : R`\(${F.xp(-p)}${F.xp(-s)} = 0\)`, after: R`答えは \(x = ${p},\ ${s}\)。`,
        v: { k: 'eqs', s: [`Eq(x**2+${sp(B)}*x+${sp(C)},0)`, t === 1 ? `Eq((x+${sp(p)})*(x+${sp(s)}),0)` : `Eq((x-${sp(p)})*(x-${sp(s)}),0)`, `SOL:${-p},${-s}`] } });
    }
    if (T === 1) {
      let a, b, c, D; do { a = r.pick([1, 2, 3]); b = r.nz(-7, 7); c = r.nz(-6, 6); D = b * b - 4 * a * c; } while (D <= 0 || Number.isInteger(Math.sqrt(D)));
      const t = r.int(0, 2), D2 = b * b + 4 * a * c;
      if (t === 1 && D2 <= 0) return null;
      const L1 = R`x = \frac{${t === 0 ? fx(b) : '-' + fx(b)} \pm \sqrt{${fx(b)}^2 - 4 \cdot ${a} \cdot ${fx(c)}}}{2 \cdot ${a}}`;
      const num = t === 0 ? b : -b, rad = t === 1 ? D2 : D, den = t === 2 ? a : 2 * a;
      const L2 = R`x = \frac{${num} \pm \sqrt{${rad}}}{${den}}`;
      const why = [R`解の公式の分子は \(-b\) です。b = ${b} なので \(-${fx(b)} = ${-b}\)。`, R`√ の中は \(${fx(b)}^2 - 4 \cdot ${a} \cdot ${fx(c)} = ${b * b} ${F.s(-4 * a * c).trim()} = ${D}\) です。\(-4ac\) の符号に注意します。`, R`分母は \(2a = 2 \cdot ${a} = ${2 * a}\) です。`][t];
      const fix = t === 0 ? R`\(x = \frac{-${fx(b)} \pm \sqrt{${fx(b)}^2 - 4 \cdot ${a} \cdot ${fx(c)}}}{2 \cdot ${a}}\)` : R`\(x = \frac{${-b} \pm \sqrt{${D}}}{${2 * a}}\)`;
      return ER({ p: PROB(R`方程式 \(${F.poly([a, b, c])} = 0\) を解の公式で解いた解答です。`), lines: [L1, L2], bad: t === 0 ? 0 : 1, why, fix,
        v: { k: 'eqs', s: [`Eq(${a}*x**2+${sp(b)}*x+${sp(c)},0)`, `SOL:(${t === 0 ? sp(b) : -b}+sqrt(${b * b}-4*${a}*${sp(c)}))/(2*${a}),(${t === 0 ? sp(b) : -b}-sqrt(${b * b}-4*${a}*${sp(c)}))/(2*${a})`, `SOL:(${num}+sqrt(${rad}))/${den},(${num}-sqrt(${rad}))/${den}`] } });
    }
    const k = r.pick([2, 3, 4, 5]), m = r.nz(-9, 9), t = r.int(0, 1);
    const prob = PROB(R`方程式 \(${k}x^2 = ${F.term(m, 'x')}\) を解いた解答です。`);
    if (t === 0) return ER({ p: prob, lines: [R`${k}x = ${m}`, R`x = ${fr(m, k)}`], bad: 0,
      why: R`x = 0 もこの方程式を満たします。両辺を x で割ると、x = 0 の場合が消えてしまいます。x で割らずに、移項して x でくくります。`,
      fix: R`\(${F.poly([k, -m, 0])} = 0\)、\(x(${F.poly([k, -m])}) = 0\)`, after: R`答えは \(x = 0,\ ${fr(m, k)}\)。`,
      v: { k: 'eqs', s: [`Eq(${k}*x**2,${m}*x)`, `Eq(${k}*x,${m})`, `SOL:${Q(m, k)}`] } });
    return ER({ p: prob, lines: [R`${F.poly([k, -m, 0])} = 0`, R`x(${F.poly([k, -m])}) = 0`, R`x = 0,\ ${fr(-m, k)}`], bad: 2,
      why: R`\(${F.poly([k, -m])} = 0\) から \(x = ${fr(m, k)}\) です。符号を確かめましょう。`, fix: R`\(x = 0,\ ${fr(m, k)}\)`,
      v: { k: 'eqs', s: [`Eq(${k}*x**2,${m}*x)`, `Eq(${k}*x**2-${sp(m)}*x,0)`, `Eq(x*(${k}*x-${sp(m)}),0)`, `SOL:0,${Q(-m, k)}`] } });
  });

  /* --- 不等式 --- */
  const OPS = [['\\gt', '\\lt', 'Gt', 'Lt'], ['\\lt', '\\gt', 'Lt', 'Gt'], ['\\ge', '\\le', 'Ge', 'Le'], ['\\le', '\\ge', 'Le', 'Ge']];
  GN('er_ineq', (r) => {
    const a = r.int(2, 5), b = r.nz(-9, 9), c = r.int(-9, 9), t = r.int(0, 2), op = r.pick(OPS);
    if (c === b) return null;
    const rb = t === 1 ? b : -b, rhs = c + rb, o2 = t === 0 ? op[0] : op[1], sym2 = t === 0 ? op[2] : op[3];
    const bnd = t === 2 ? [rhs, a] : [rhs, -a];
    const lines = [R`-${a}x ${op[0]} ${c}${F.s(rb)}`, R`x ${o2} ${fr(bnd[0], bnd[1])}`];
    const why = [R`両辺を<b>負の数</b> \(-${a}\) で割るので、不等号の向きが逆になります。`, R`左辺の \(${F.s(b).trim()}\) を右辺へ移すと、符号が変わって \(${F.s(-b).trim()}\) になります。`, R`割る数は \(-${a}\) です。不等号の向きは変えていますが、境目の数の符号が逆になっています。`][t];
    return ER({ p: PROB(R`不等式 \(${F.poly([-a, b])} ${op[0]} ${c}\) を解いた解答です。`), lines, bad: t === 1 ? 0 : 1, why,
      fix: t === 1 ? R`\(-${a}x ${op[0]} ${c}${F.s(-b)}\)` : R`\(x ${op[1]} ${fr(c - b, -a)}\)`, after: R`答えは \(x ${op[1]} ${fr(c - b, -a)}\)。`,
      v: { k: 'eqs', s: [`${op[2]}(-${a}*x+${sp(b)},${c})`, `${op[2]}(-${a}*x,${c}+${sp(rb)})`, `${sym2}(x,${Q(bnd[0], bnd[1])})`] } });
  });

  /* --- 平方完成 --- */
  GN('er_cs', (r) => {
    const a = r.pick([2, 3, -1, -2]), h = r.nz(-3, 3), c = r.int(-6, 6), t = r.int(0, 2), b = 2 * a * h;
    const A = co(a), sx = (v) => `(x${F.s(v)})^2`;
    let L1, L2, L3, L4, s1, s2, s3, s4;
    if (t === 2) { /* ① で b を a で割り忘れ */
      const g = b / 2;
      L1 = R`${A}\left(x^2 ${F.s(b)}x\right)${F.s(c)}`; L2 = R`${A}\left\{${sx(g)} - ${g * g}\right\}${F.s(c)}`; L3 = R`${A}${sx(g)}${F.s(-a * g * g)}${F.s(c)}`; L4 = R`${A}${sx(g)}${c - a * g * g ? F.s(c - a * g * g) : ''}`;
      s1 = `${a}*(x**2+${sp(b)}*x)+${sp(c)}`; s2 = `${a}*((x+${sp(g)})**2-${g * g})+${sp(c)}`; s3 = `${a}*(x+${sp(g)})**2-${sp(a * g * g)}+${sp(c)}`; s4 = `${a}*(x+${sp(g)})**2+${sp(c - a * g * g)}`;
    } else {
      const g = t === 0 ? 2 * h : h, k3 = t === 1 ? -h * h : -a * g * g;
      L1 = R`${A}\left(x^2 ${F.s(2 * h)}x\right)${F.s(c)}`; L2 = R`${A}\left\{${sx(g)} - ${g * g}\right\}${F.s(c)}`; L3 = R`${A}${sx(g)}${F.s(k3)}${F.s(c)}`; L4 = R`${A}${sx(g)}${c + k3 ? F.s(c + k3) : ''}`;
      s1 = `${a}*(x**2+${sp(2 * h)}*x)+${sp(c)}`; s2 = `${a}*((x+${sp(g)})**2-${g * g})+${sp(c)}`; s3 = `${a}*(x+${sp(g)})**2+${sp(k3)}+${sp(c)}`; s4 = `${a}*(x+${sp(g)})**2+${sp(c + k3)}`;
    }
    const why = [R`かっこの中は、x の係数 ${2 * h} の<b>半分</b> ${h} を使って \(${sx(h)} - ${h * h}\) とします。`,
      R`\(\{\ \}\) を外すとき、\(-${h * h}\) にも ${a} を掛けて \(${-a * h * h}\) にします。`,
      R`${a} でくくると、x の係数は \(${b} \div ${fx(a)} = ${2 * h}\) になります。`][t];
    const fix = [R`\(${A}\left\{${sx(h)} - ${h * h}\right\}${F.s(c)}\)`, R`\(${A}${sx(h)}${F.s(-a * h * h)}${F.s(c)}\)`, R`\(${A}\left(x^2 ${F.s(2 * h)}x\right)${F.s(c)}\)`][t];
    return ER({ p: PROB(R`\(y = ${F.poly([a, b, c])}\) を平方完成した解答です（\(y = \) は省略）。`), lines: ['= ' + L1, '= ' + L2, '= ' + L3, '= ' + L4], bad: [1, 2, 0][t], why, fix,
      after: R`答えは \(y = ${A}${sx(h)}${c - a * h * h ? F.s(c - a * h * h) : ''}\)。`,
      v: { k: 'chain', s: [`${a}*x**2+${sp(b)}*x+${sp(c)}`, s1, s2, s3, s4] } });
  });

  /* --- 確率 --- */
  GN('er_prob', (r) => {
    if (r() < 0.6) {
      const n = r.int(2, 4), t = r.int(0, 2), N = 6 ** n, M = 5 ** n;
      const prob = PROB(`さいころを ${n} 回投げるとき、少なくとも1回 6 の目が出る確率を求めた解答です。`);
      const L1 = { h: R`\(P = 1 - \)（1回も 6 が出ない確率）` };
      if (t === 1) return ER({ p: prob, lines: [R`P = \frac16 \times ${n}`, R`= ${fr(n, 6)}`], bad: 0,
        why: '1回ごとの確率を足す（回数倍する）と、2回以上 6 が出る場合を重ねて数えてしまいます。「少なくとも」は余事象を使います。', fix: L1.h, after: R`答えは \(1 - \left(\frac56\right)^{${n}} = ${fr(N - M, N)}\)。`,
        v: { k: 'dep', l: [{ s: `Rational(1,6)*${n}`, d: `1-Rational(5,6)**${n}` }, { s: Q(n, 6), d: 'L1' }] } });
      const L2 = t === 0 ? R`= 1 - \left(\frac16\right)^{${n}}` : R`= 1 - \left(\frac56\right)^{${n}}`;
      const L3 = t === 0 ? R`= ${fr(N - 1, N)}` : R`= ${fr(1, N)}`;
      return ER({ p: prob, lines: [L1, L2, L3], bad: t === 0 ? 1 : 2,
        why: t === 0 ? R`1回で「6 が出ない」確率は \(\frac16\) ではなく \(\frac56\) です。` : R`\(1 - \left(\frac56\right)^{${n}} = \frac{${N} - ${M}}{${N}}\) です。\((6 - 5)^{${n}}\) とまとめることはできません。`,
        fix: t === 0 ? R`\(= 1 - \left(\frac56\right)^{${n}}\)` : R`\(= ${fr(N - M, N)}\)`, after: R`答えは \(${fr(N - M, N)}\)。`,
        v: { k: 'dep', l: [{ s: `1-Rational(5,6)**${n}`, d: `1-Rational(5,6)**${n}` }, { s: t === 0 ? `1-Rational(1,6)**${n}` : `1-Rational(5,6)**${n}`, d: 'L1' }, { s: t === 0 ? Q(N - 1, N) : Q(1, N), d: 'L2' }] } });
    }
    const n = r.int(3, 5), k = r.int(1, n - 1), N = 2 ** n, c = [1, n, (n * (n - 1)) / 2, (n * (n - 1) * (n - 2)) / 6, (n * (n - 1) * (n - 2) * (n - 3)) / 24][k] || null, t = r.int(0, 1);
    if (!c) return null;
    const prob = PROB(`硬貨を ${n} 枚同時に投げるとき、表がちょうど ${k} 枚出る確率を求めた解答です。`);
    const tot = t === 1 ? n + 1 : N, cnt = t === 0 ? 1 : c;
    const L1 = t === 1 ? { h: `出方は全部で ${n + 1} 通り（表が 0〜${n} 枚）` } : { h: R`出方は全部で \(2^{${n}} = ${N}\) 通り` };
    const L2 = t === 0 ? { h: `表が ${k} 枚の出方は 1 通り` } : { h: R`表が ${k} 枚の出方は \({}_{${n}}\mathrm{C}_{${k}} = ${c}\) 通り` };
    return ER({ p: prob, lines: [L1, L2, R`P = ${fr(cnt, tot)}`], bad: t === 0 ? 1 : 0,
      why: t === 0 ? R`どの硬貨が表になるかで、\({}_{${n}}\mathrm{C}_{${k}} = ${c}\) 通りあります。` : `表の枚数（0〜${n} 枚）の ${n + 1} 通りは、同じ確からしさではありません。硬貨を区別して \\(2^{${n}} = ${N}\\) 通りで数えます。`,
      fix: t === 0 ? R`\({}_{${n}}\mathrm{C}_{${k}} = ${c}\) 通り` : R`\(2^{${n}} = ${N}\) 通り`, after: R`答えは \(${fr(c, N)}\)。`,
      v: { k: 'dep', l: [{ s: String(tot), d: `2**${n}` }, { s: String(cnt), d: `binomial(${n},${k})` }, { s: Q(cnt, tot), d: 'L2/L1' }] } });
  });

  /* --- 分散 --- */
  GN('er_stat', (r) => {
    const m = r.int(4, 9);
    let dv; do { dv = [0, 0, 0, 0].map(() => r.int(-3, 3)); dv.push(-dv.reduce((s, v) => s + v, 0)); } while (Math.abs(dv[4]) > 4 || dv.every((v) => v === 0) || !dv.some((v) => v < -1));
    const xs = dv.map((d) => m + d), sum = xs.reduce((s, v) => s + v, 0), t = r.int(0, 2);
    const sq = t === 0 ? dv.map((d) => d * Math.abs(d)) : dv.map((d) => d * d), SS = sq.reduce((s, v) => s + v, 0);
    const den = t === 1 ? 4 : t === 2 ? 1 : 5, V = SS / den;
    const lst = (a) => a.map((v) => (v < 0 ? `-${-v}` : v)).join(',\\ ');
    const L4 = t === 2 ? { h: R`分散：\(${SS}\)` } : { h: R`分散：\(\frac{${SS}}{${den}} = ${+V.toFixed(4)}\)` };
    return ER({ p: PROB(R`データ \(${xs.join(',\\ ')}\) の分散（偏差の2乗の平均）を求めた解答です。`),
      lines: [{ h: R`平均：\(\frac{${sum}}{5} = ${m}\)` }, { h: R`偏差（値 − 平均）：\(${lst(dv)}\)` }, { h: R`偏差の2乗：\(${lst(sq)}\)` }, L4], bad: t === 0 ? 2 : 3,
      why: [R`負の数を2乗すると正になります（例：\((-2)^2 = 4\)）。`, '分散は偏差の2乗の「平均」なので、データの個数 5 で割ります。', '偏差の2乗の合計を、データの個数 5 で割るのを忘れています。'][t],
      fix: t === 0 ? R`\(${lst(dv.map((d) => d * d))}\)` : R`\(\frac{${SS}}{5} = ${+(SS / 5).toFixed(4)}\)`, after: R`答えは \(${+(dv.reduce((s, d) => s + d * d, 0) / 5).toFixed(4)}\)。`,
      v: { k: 'dep', data: xs, l: [{ s: String(m), d: 'Rational(sum(DATA),len(DATA))' }, { s: `(${dv.join(',')},)`, d: 'tuple(v-L1 for v in DATA)' }, { s: `(${sq.join(',')},)`, d: 'tuple(v**2 for v in L2)' }, { s: Q(SS, den), d: 'Rational(sum(L3),len(DATA))' }] } });
  });

  /* --- 対数 --- */
  const LG = [[3, 6, 4], [2, 4, 2], [2, 8, 4], [3, 18, 12], [5, 10, 4], [7, 14, 4], [2, 16, 8]];
  GN('er_log', (r) => {
    const [b, M, N] = r.pick(LG), X = (M * M) / N, e = Math.round(Math.log(X) / Math.log(b)), Y = (2 * M) / N, f = Math.round(Math.log(Y) / Math.log(b)), t = r.int(0, 1);
    const lg = (v) => R`\log_{${b}} ${v}`;
    const prob = PROB(R`\(2${lg(M)} - ${lg(N)}\) を計算した解答です。`);
    if (t === 0) return ER({ p: prob, lines: [R`= ${lg(2 * M)} - ${lg(N)}`, R`= \log_{${b}} \frac{${2 * M}}{${N}}`, R`= ${lg(Y)}`, R`= ${f}`], bad: 0,
      why: R`\(2${lg(M)} = \log_{${b}} ${M}^2 = ${lg(M * M)}\) です。係数の 2 は真数の<b>指数</b>になります（${M} を 2 倍するのではありません）。`, fix: R`\(= ${lg(M * M)} - ${lg(N)}\)`, after: R`答えは ${e}。`,
      v: { k: 'chain', s: [`2*log(${M},${b})-log(${N},${b})`, `log(${2 * M},${b})-log(${N},${b})`, `log(Rational(${2 * M},${N}),${b})`, `log(${Y},${b})`, `${f}`] } });
    return ER({ p: prob, lines: [R`= \log_{${b}} ${M}^2 - ${lg(N)}`, R`= ${lg(M * M)} - ${lg(N)}`, R`= \log_{${b}} \frac{${M * M}}{${N}}`, R`= ${lg(X)}`, R`= ${X / b}`], bad: 4,
      why: R`\(${lg(X)}\) は「${b} を何乗すると ${X} になるか」なので ${e} です。${X} を ${b} で割るのではありません。`, fix: R`\(= ${e}\)`,
      v: { k: 'chain', s: [`2*log(${M},${b})-log(${N},${b})`, `log(${M}**2,${b})-log(${N},${b})`, `log(${M * M},${b})-log(${N},${b})`, `log(Rational(${M * M},${N}),${b})`, `log(${X},${b})`, `${X / b}`] } });
  });

  /* --- 定積分 --- */
  GN('er_int', (r) => {
    const A = r.pick([3, 6, -3]), B = r.pick([-4, -2, 2, 4, 6]), C = r.int(-3, 3), p = r.pick([-1, 0, 1]), q = r.pick([1, 2, 3]), t = r.int(0, 2);
    if (p >= q) return null;
    const Fv = (k3, x) => k3 * x ** 3 + (B / 2) * x * x + C * x;
    const a3 = A / 3, g3 = t === 0 ? A : a3, Fq = Fv(g3, q), Fp = Fv(g3, p), I = Fv(a3, q) - Fv(a3, p);
    if (I === 0 || (t === 1 && Fq === Fp) || (t === 2 && !(Fp < 0))) return null;
    const L2 = t === 1 ? R`= \left(${Fp}\right) - \left(${Fq}\right)` : R`= \left(${Fq}\right) - \left(${Fp}\right)`;
    const res = t === 1 ? Fp - Fq : t === 2 ? Fq + Fp : Fq - Fp;
    const G = `${g3}*x**3+${sp(B / 2)}*x**2+${sp(C)}*x`;
    return ER({ p: PROB(R`定積分 \(\displaystyle\int_{${p}}^{${q}} (${F.poly([A, B, C])})\,dx\) を計算した解答です。`),
      lines: [R`= \left[${F.poly([g3, B / 2, C, 0])}\right]_{${p}}^{${q}}`, L2, R`= ${res}`], bad: t,
      why: [R`\(\int x^2\,dx = \frac{x^3}{3}\) なので、\(${A}x^2\) の積分は \(${F.term(a3, 'x^3')}\) です（3 で割り忘れ）。`, '上端の値から下端の値を引きます（F(上端) − F(下端)）。', R`かっこごと引くので \(\left(${Fq}\right) - \left(${Fp}\right) = ${Fq} + ${-Fp} = ${Fq - Fp}\) です。`][t],
      fix: [R`\(= \left[${F.poly([a3, B / 2, C, 0])}\right]_{${p}}^{${q}}\)`, R`\(= \left(${Fq}\right) - \left(${Fp}\right)\)`, R`\(= ${Fq - Fp}\)`][t], after: R`答えは ${I}。`,
      v: { k: 'dep', l: [{ s: `(${G}).subs(x,${q})-(${G}).subs(x,${p})`, d: `integrate(${A}*x**2+${sp(B)}*x+${sp(C)},(x,${p},${q}))` }, { s: t === 1 ? `(${Fp})-(${Fq})` : `(${Fq})-(${Fp})`, d: 'L1' }, { s: String(res), d: 'L2' }] } });
  });

  /* --- 微分 --- */
  GN('er_diff', (r) => {
    if (r() < 0.6) {
      const m = r.pick([2, 3]), k = r.pick([2, 3, -2, 4]), t = r.int(0, 2), xm = `x^{${m}}`, xm1 = m - 1 === 1 ? 'x' : `x^{${m - 1}}`, ek = `e^{${F.term(k, 'x')}}`;
      const sm = `x**${m}`, sm1 = `x**${m - 1}`, se = `exp(${k}*x)`;
      const prob = PROB(R`\(y = ${xm}${ek}\) を微分した解答です。`);
      const L1ok = R`y' = (${xm})'\,${ek} + ${xm}\,(${ek})'`;
      const ans = R`\((${TS([[k, xm], [m, xm1]])})${ek}\)`;
      if (t === 0) return ER({ p: prob, lines: [R`y' = (${xm})'\,(${ek})'`, R`= ${m}${xm1} \cdot ${fx(k)}${ek}`, R`= ${m * k}${xm1}${ek}`], bad: 0,
        why: R`積の微分は \((fg)' = f'g + fg'\) です。それぞれを微分して掛けるのではありません。`, fix: `\\(${L1ok}\\)`, after: R`答えは ${ans}。`,
        v: { k: 'deriv', s: [`${sm}*${se}`, `diff(${sm},x)*diff(${se},x)`, `${m}*${sm1}*${k}*${se}`, `${m * k}*${sm1}*${se}`] } });
      if (t === 1) return ER({ p: prob, lines: [L1ok, R`= ${m}${xm1}${ek} + ${xm}${ek}`, R`= (${TS([[1, xm], [m, xm1]])})${ek}`], bad: 1,
        why: R`\((${ek})' = ${k}${ek}\) です（中身 \(${F.term(k, 'x')}\) の微分 ${k} を掛ける）。`, fix: R`\(= ${m}${xm1}${ek} ${F.s(k)}${xm}${ek}\)`, after: R`答えは ${ans}。`,
        v: { k: 'deriv', s: [`${sm}*${se}`, `diff(${sm},x)*${se}+${sm}*diff(${se},x)`, `${m}*${sm1}*${se}+${sm}*${se}`, `(${sm}+${m}*${sm1})*${se}`] } });
      return ER({ p: prob, lines: [L1ok, R`= ${m}${xm1}${ek} ${F.s(k)}${xm}${ek}`, R`= ${m + k}${xm}${ek}`], bad: 2,
        why: R`\(${xm}\) と \(${xm1}\) は次数が違うので、係数どうしを足すことはできません。\(${ek}\) でくくるだけにします。`, fix: R`\(= (${TS([[k, xm], [m, xm1]])})${ek}\)`,
        v: { k: 'deriv', s: [`${sm}*${se}`, `diff(${sm},x)*${se}+${sm}*diff(${se},x)`, `${m}*${sm1}*${se}+${sp(k)}*${sm}*${se}`, `${m + k}*${sm}*${se}`] } });
    }
    const a = r.pick([2, 3, -2, 4]), b = r.nz(-5, 5), n = r.pick([3, 4, 5]), t = r.int(0, 1), lin = F.poly([a, b]), sl = `(${a}*x+${sp(b)})`;
    const prob = PROB(R`\(y = (${lin})^{${n}}\) を微分した解答です。`);
    const L1 = R`y' = ${n}(${lin})^{${n - 1}} \cdot (${lin})'`;
    if (t === 0) return ER({ p: prob, lines: [L1, R`= ${n}(${lin})^{${n - 1}} \cdot 1`, R`= ${n}(${lin})^{${n - 1}}`], bad: 1,
      why: R`\((${lin})' = ${a}\) です（x の係数）。`, fix: R`\(= ${n}(${lin})^{${n - 1}} \cdot ${fx(a)}\)`, after: R`答えは \(${n * a}(${lin})^{${n - 1}}\)。`,
      v: { k: 'deriv', s: [`${sl}**${n}`, `${n}*${sl}**${n - 1}*diff(${sl},x)`, `${n}*${sl}**${n - 1}*1`, `${n}*${sl}**${n - 1}`] } });
    return ER({ p: prob, lines: [L1, R`= ${n}(${lin})^{${n - 1}} \cdot ${fx(a)}`, R`= ${n * a}(${lin})^{${n}}`], bad: 2,
      why: R`指数は \(${n - 1}\) のままです。係数をまとめるだけで、指数は変わりません。`, fix: R`\(= ${n * a}(${lin})^{${n - 1}}\)`,
      v: { k: 'deriv', s: [`${sl}**${n}`, `${n}*${sl}**${n - 1}*diff(${sl},x)`, `${n}*${sl}**${n - 1}*${sp(a)}`, `${n * a}*${sl}**${n}`] } });
  });

  /* ================================================================
     グラフを読む
     ================================================================ */
  const LAT = (opt) => `<div class="gr-fig">${STAT.lattice({ xr: opt.xr || [-5, 5], yr: opt.yr || [-5, 5] }, opt.pts || [], { f: opt.f })}</div>`;
  const ptxt = (x, y) => `(${x}, ${y})`;

  /* --- 一次関数のグラフから式 --- */
  GN('gr_lin', (r) => {
    let dx, dy; do { dx = r.int(1, 3); dy = r.nz(-3, 3); } while (gcd(Math.abs(dy), dx) !== 1);
    const a = dy / dx, b0 = r.int(-3, 3), s = r() < 0.5 ? 0 : r.pick([-3, -2, 1, 2]);
    const P1 = [s, b0 + a * s], P2 = [s + dx, b0 + a * (s + dx)];
    if ([P1, P2].some(([x, y]) => !Number.isInteger(y) || Math.abs(x) > 4 || Math.abs(y) > 4)) return null;
    const xi = -b0 / a;
    return { t: 'fill', q: `次の直線の式を \\(y = ax + b\\) の形で求めてください（印の点は格子点です）。${LAT({ f: (x) => a * x + b0, pts: [[P1[0], P1[1], 'sol'], [P2[0], P2[1], 'sol']] })}`,
      text: 'y = {0}x + {1}', a: [a, b0], w: 3.2, note: FNOTE + ' b が負なら −2 のように入力します。',
      mis: [[[dx / dy, null], '傾きは「y の増加量 ÷ x の増加量」です。分母と分子が逆になっていませんか。'], [[-a, null], '右上がりなら傾きは正、右下がりなら負です。'], [[null, -b0], 'b はグラフと y 軸の交点の y 座標です。符号を確かめましょう。'], ...(b0 !== 0 && Number.isInteger(xi) ? [[[null, xi], 'それは x 軸との交点です。b は y 軸との交点（x = 0 のときの y）です。']] : [])],
      e: R`2点 \(${ptxt(...P1)}\)、\(${ptxt(...P2)}\) を比べると、x が ${dx} 増えると y は ${dy} 増える${dy < 0 ? '（減る）' : ''}ので、傾き \(a = ${fr(dy, dx)}\)。<br>y 軸との交点は \((0, ${b0})\) なので \(b = ${b0}\)。式は \(y = ${fr(dy, dx) === '1' ? '' : fr(dy, dx) === '-1' ? '-' : fr(dy, dx)}x${b0 ? F.s(b0) : ''}\)。` };
  });

  /* --- 放物線のグラフから式 --- */
  GN('gr_quad', (r) => {
    const a = r.pick([1, -1, 2, -2, 0.5, -0.5]), p = r.int(-3, 3), q = r.int(-3, 3), dx = Math.abs(a) === 0.5 ? 2 : 1, side = r() < 0.5 ? 1 : -1;
    const px = p + side * dx, py = q + a * dx * dx;
    if (Math.abs(px) > 4 || Math.abs(py) > 4) return null;
    const At = a === 0.5 ? R`\frac12` : a === -0.5 ? R`-\frac12` : String(a);
    return { t: 'fill', q: `次の放物線は \\(y = a(x - p)^2 + q\\) の形で表せます。a、p、q を求めてください（印の点は頂点と、グラフが通る格子点です）。${LAT({ f: (x) => a * (x - p) ** 2 + q, pts: [[p, q, 'sol'], [px, py, 'sol']] })}`,
      text: 'a = {0}、p = {1}、q = {2}', a: [a, p, q], w: 3, note: FNOTE,
      mis: [[[null, -p, null], R`頂点の x 座標がそのまま p です（式は \(x - p\) の形なので、\((x - ${fx(p)})\) と書きます）。`], [[-a, null, null], '上に開いていれば a > 0、下に開いていれば a < 0 です。'], ...(dx === 2 ? [[[2 * a, null, null], R`頂点から x が 2 進むと、y は \(a \times 2^2 = 4a\) 変わります。y の変化をそのまま 2 で割ってはいけません。`]] : [])],
      e: R`頂点は \((${p}, ${q})\) なので \(p = ${p}\)、\(q = ${q}\)。<br>点 \(${ptxt(px, py)}\) を通るので \(${py} = a(${px} - ${fx(p)})^2 ${F.s(q)}\)、\(${py - q} = ${dx * dx}a\)、\(a = ${At}\)。` };
  });

  /* --- 放物線のグラフから a, b, c の符号 --- */
  const SG = (v) => (v > 0 ? '\\gt 0' : '\\lt 0');
  GN('gr_sign', (r) => {
    const a = r.pick([1, -1, 0.5, -0.5]), p = r.pick([-2, -1.5, -1, 1, 1.5, 2]), c = r.pick([-3, -2, 2, 3]), b = -2 * a * p, yv = c - a * p * p;
    if (Math.abs(yv) > 4.5) return null;
    const tri = (s) => R`\(a ${SG(s[0])},\ b ${SG(s[1])},\ c ${SG(s[2])}\)`, S0 = [a, b, c];
    const opts = [S0, [-a, b, c], [a, -b, c], [a, b, -c]];
    const ow = { 1: '上に開いた形なら a > 0、下に開いた形なら a < 0 です。', 2: R`軸 \(x = -\frac{b}{2a}\) の位置で b の符号が決まります。a > 0 のとき、軸が y 軸より右なら b < 0、左なら b > 0 です（a < 0 なら逆）。`, 3: 'c は x = 0 のときの y の値、つまりグラフと y 軸の交点の y 座標です。' };
    return { t: 'mc', q: `次の放物線 \\(y = ax^2 + bx + c\\) について、a、b、c の符号の組み合わせとして正しいものはどれですか。${LAT({ f: (x) => a * x * x + b * x + c })}`, o: opts.map(tri), a: 0, ow,
      e: R`・${a > 0 ? '上' : '下'}に開いているので \(a ${SG(a)}\)。<br>・y 軸との交点が ${c > 0 ? '正' : '負'}の位置なので \(c ${SG(c)}\)。<br>・軸 \(x = -\frac{b}{2a}\) が y 軸より${p > 0 ? '右' : '左'}（\(-\frac{b}{2a} ${p > 0 ? '\\gt' : '\\lt'} 0\)）で、\(a ${SG(a)}\) なので \(b ${SG(b)}\)。` };
  });

  /* --- 式に合うグラフを選ぶ --- */
  GN('gr_match', (r) => {
    const AB = ['A', 'B', 'C', 'D'];
    let eq, fs, msgs, hint;
    if (r() < 0.6) {
      const a = r.pick([1, -1, 2, -2]), p = r.nz(-3, 3), q = r.nz(-3, 3);
      if (Math.abs(q) > 3) return null;
      const g = (A, P, Q) => (x) => A * (x - P) ** 2 + Q;
      eq = R`y = ${co(a)}(x${F.s(-p)})^2${F.s(q)}`;
      fs = [g(a, p, q), g(a, -p, q), g(a, p, -q), g(-a, p, q)];
      hint = R`式から、頂点 \((${p}, ${q})\) と開く向き（x² の係数が${a > 0 ? '正なので上' : '負なので下'}に開く）を読み取って、グラフと照らし合わせます。`;
      msgs = [null, R`頂点の x 座標の符号が逆です。\((x${F.s(-p)})^2\) の頂点の x 座標は \(${p}\) です。`, `頂点の y 座標の符号が逆です。式の最後の ${q} がそのまま頂点の y 座標です。`, `開く向きが逆です。x² の係数が ${a > 0 ? '正なら上' : '負なら下'}に開きます。`];
    } else {
      const a = r.pick([1, -1, 2, -2, 0.5, -0.5]), b0 = r.nz(-3, 3);
      eq = R`y = ${a === 0.5 ? R`\frac12` : a === -0.5 ? R`-\frac12` : co(a)}x${F.s(b0)}`;
      fs = [(x) => a * x + b0, (x) => -a * x + b0, (x) => a * x - b0, (x) => -a * x - b0];
      hint = `式から、y 軸との交点 (0, ${b0}) と傾きの符号（${a > 0 ? '正なので右上がり' : '負なので右下がり'}）を読み取って、グラフと照らし合わせます。`;
      msgs = [null, `傾きの符号が逆です。傾きが${a > 0 ? '正なら右上がり' : '負なら右下がり'}です。`, `y 軸との交点が逆です。式の ${b0} がそのまま y 軸との交点の y 座標です。`, '傾きの符号と、y 軸との交点の両方が逆です。'];
    }
    const perm = r.sh([0, 1, 2, 3]), ans = perm.indexOf(0), ow = {};
    perm.forEach((v, i) => { if (v) ow[i] = msgs[v]; });
    const cells = perm.map((v, i) => `<div class="gr-cell"><div class="gr-lab">${AB[i]}</div>${STAT.lattice({ xr: [-5, 5], yr: [-5, 5] }, [], { f: fs[v] })}</div>`).join('');
    return { t: 'mc', fix: true, q: `\\(${eq}\\) のグラフはどれですか。<div class="gr-grid">${cells}</div>`, o: AB, a: ans, ow,
      e: `正しいのは ${AB[ans]} です。<br>${hint}` };
  });

  /* --- 三角関数のグラフ（振幅と周期） --- */
  const PIfmt = (v) => { const k = Math.round(v / (Math.PI / 2)); if (k === 0) return '0'; if (k % 2 === 0) return k / 2 === 1 ? 'π' : `${k / 2}π`; return k === 1 ? 'π/2' : `${k}π/2`; };
  GN('gr_trig', (r) => {
    const A = r.int(1, 3), k = r.pick([1, 2, 0.5]), cosf = r() < 0.4, per = 2 / k;
    const f = cosf ? (x) => A * Math.cos(k * x) : (x) => A * Math.sin(k * x);
    const xt = []; for (let i = 0; i <= 8; i++) xt.push((i * Math.PI) / 2);
    const svg = window.FIG.plot({ fns: [{ f }], xr: [0, 4 * Math.PI], yr: [-3.6, 3.6], xt, yt: [-3, -2, -1, 0, 1, 2, 3], xfmt: PIfmt, h: 220, label: '三角関数のグラフ' });
    const kt = k === 0.5 ? R`\frac12` : String(k), fn = cosf ? '\\cos' : '\\sin';
    return { t: 'fill', q: `次のグラフは \\(y = A${fn} kx\\)（A > 0、k > 0）のグラフです。振幅 A と、周期を求めてください。<div class="gr-fig wide">${svg}</div>`,
      text: '振幅 {0}、周期は π の {1} 倍', a: [A, per], w: 3, note: '周期が 2π なら「2」、π/2 なら「1/2」と入力します。',
      mis: [[[2 * A, null], '振幅は、中心（y = 0）から山の頂上までの高さです。山から谷までではありません。'], ...(k !== 1 ? [[[null, 2 * k], R`周期は \(2\pi \div k\) です。2π に k を掛けていませんか。`]] : []), [[null, per / 2], '周期は、山から次の山まで（1回分の波）の長さです。山から谷までは半周期です。']],
      e: R`山の高さは ${A} なので振幅は ${A}。山から次の山までが \(${PIfmt(per * Math.PI)}\) なので、周期は π の ${per} 倍。<br>式で確かめると \(y = ${A === 1 ? '' : A}${fn} ${k === 1 ? '' : kt}x\)、周期は \(\frac{2\pi}{${kt}} = ${PIfmt(per * Math.PI)}\)。` };
  });

  /* --- 指数関数・対数関数のグラフ --- */
  GN('gr_exp', (r) => {
    const a = r.pick([2, 3]);
    if (r() < 0.5) {
      const inv = r() < 0.5, px = inv ? -2 : 2, f = inv ? (x) => (1 / a) ** x : (x) => a ** x;
      return { t: 'num', q: `次のグラフは \\(y = a^x\\)（a > 0、a ≠ 1）のグラフで、印の点 \\((${px}, ${a * a})\\) を通ります。a を求めてください。${LAT({ xr: [-4, 4], yr: [-1, 10], f, pts: [[px, a * a, 'sol'], [0, 1, 'sol']] })}`, a: inv ? 1 / a : a, tol: 1e-9, note: FNOTE,
        mis: [[a * a, R`\(a^{${px}} = ${a * a}\) を満たす a を求めます。y の値そのものではありません。`], ...(inv ? [[a, R`x = −2 のときに y = ${a * a} なので \(a^{-2} = ${a * a}\)、つまり \(a^2 = \frac{1}{${a * a}}\) です。右下がりのグラフなので 0 < a < 1 です。`]] : [])],
        e: inv ? R`\(a^{-2} = ${a * a}\) より \(\frac{1}{a^2} = ${a * a}\)、\(a = \frac{1}{${a}}\)（a > 0）。右下がりなのは 0 < a < 1 だからです。` : R`\(a^2 = ${a * a}\) より \(a = ${a}\)（a > 0）。どの a でも (0, 1) を通ることも確かめておきましょう。` };
    }
    return { t: 'num', q: `次のグラフは \\(y = \\log_a x\\) のグラフで、印の点 \\((${a * a}, 2)\\) を通ります。a を求めてください。${LAT({ xr: [-1, 10], yr: [-3, 4], f: (x) => (x > 0 ? Math.log(x) / Math.log(a) : NaN), pts: [[a * a, 2, 'sol'], [1, 0, 'sol']] })}`, a, tol: 1e-9,
      mis: [[a * a, R`\(\log_a ${a * a} = 2\) は「a を 2 乗すると ${a * a}」という意味です。`], [2, '2 は y 座標です。a は底です。']],
      e: R`\(\log_a ${a * a} = 2\) は \(a^2 = ${a * a}\) と同じ意味なので \(a = ${a}\)。どの底でも (1, 0) を通ります。` };
  });

  /* --- 箱ひげ図 --- */
  GN('gr_box', (r) => {
    const st = r.int(4, 10) * 5, gaps = [r.int(1, 3), r.int(1, 3), r.int(1, 3), r.int(1, 3)].map((g) => g * 5);
    const five = [st]; gaps.forEach((g) => five.push(five[five.length - 1] + g));
    if (five[4] > 100) return null;
    const xt = []; for (let v = five[0] - 5; v <= five[4] + 5; v += 5) xt.push(v);
    const svg = window.FIG.box({ five, xr: [five[0] - 5, five[4] + 5], xt, xlab: '点数', h: 120, label: '箱ひげ図' });
    return { t: 'fill', q: `ある試験の点数の箱ひげ図です（外れ値はありません）。読み取ってください。<div class="gr-fig wide">${svg}</div>`,
      text: '第1四分位数 {0}、中央値 {1}、第3四分位数 {2}、四分位範囲 {3}', a: [five[1], five[2], five[3], five[3] - five[1]], w: 3,
      mis: [[[null, null, null, five[4] - five[0]], '四分位範囲は「第3四分位数 − 第1四分位数」（箱の長さ）です。最大 − 最小は範囲です。'], [[five[0], null, five[4], null], '箱の両端が第1・第3四分位数です。ひげの端は最小値と最大値です。']],
      e: R`箱の左端が第1四分位数 ${five[1]}、箱の中の線が中央値 ${five[2]}、箱の右端が第3四分位数 ${five[3]}。四分位範囲は \(${five[3]} - ${five[1]} = ${five[3] - five[1]}\)（箱の長さ）。ひげの端は最小値 ${five[0]} と最大値 ${five[4]}。` };
  });

  /* --- 散布図と相関 --- */
  const corr = (P) => { const n = P.length, mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n; let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); };
  GN('gr_scatter', (r) => {
    const t = r.int(0, 2), P = [];
    for (let i = 0; i < 24; i++) { const x = 1 + r() * 9, z = (r() + r() + r() - 1.5) * 2; P.push([+x.toFixed(2), +(t === 0 ? 2 + 0.8 * x + z * 0.9 : t === 1 ? 10 - 0.8 * x + z * 0.9 : 5 + z * 1.8).toFixed(2)]); }
    const rr = corr(P);
    if (t === 0 ? rr < 0.8 : t === 1 ? rr > -0.8 : Math.abs(rr) > 0.15) return null;
    const svg = window.FIG.scatter({ pts: P, xlab: 'x', ylab: 'y', h: 230 });
    const O = ['正の相関がある', '負の相関がある', 'ほとんど相関がない'];
    return { t: 'mc', fix: true, q: `次の散布図から読み取れることとして、正しいものはどれですか。<div class="gr-fig wide">${svg}</div>`, o: O, a: t,
      ow: Object.fromEntries([[0, 'x が大きいほど y も大きい（右上がりの）傾向のときが正の相関です。この図はそうなっていません。'], [1, 'x が大きいほど y が小さい（右下がりの）傾向のときが負の相関です。この図はそうなっていません。'], [2, '点が右上がり・右下がりのどちらかに集まっているときは、相関があります。']].filter(([k]) => k !== t)),
      e: `${['点が右上がりに集まっているので、正の相関があります。', '点が右下がりに集まっているので、負の相関があります。', '右上がりにも右下がりにも集まっていないので、ほとんど相関がありません。'][t]}この図のデータの相関係数は約 ${rr.toFixed(2)} です。` };
  });
})();
