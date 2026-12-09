/* 田崎『数学』 第10章 場の量の微分と積分（本書 pp.611–741） */
(function () {
  const R = String.raw, T = FIG.table;
  const VORTEX = { t: '資料：本書 (10.2.17) のぐるぐるまわるベクトル場', h: R`\[\boldsymbol{V}(x, y, z) = \left(\frac{ay}{x^2 + y^2}, -\frac{ax}{x^2 + y^2}, 0\right) \quad (a > 0)\]<p>z 軸のまわりを時計回り（z 軸の正の側から見て）に回り、大きさは z 軸からの距離に反比例する。</p>` };
  const PATHS = { t: '資料：本書 問10.2.5 の道', h: R`<p>A = (−b, 0, 0)、B = (0, b, 0)、C = (b, 0, 0)。p₁：A から B へ、続いて B から C へまっすぐ進む折れ線。p₂：A から B を経由して C に向かう、原点を中心とする半径 b の半円周（y ≥ 0 の側）。</p>` };

  /* ベクトル場の矢印図（この章専用の小さな描画関数） */
  function quiver(o) {
    const W = o.w || 300, H = o.h || 300, m = 20;
    const [x0, x1] = o.xr, [y0, y1] = o.yr, n = o.n || 9;
    const X = (x) => m + ((x - x0) / (x1 - x0)) * (W - 2 * m);
    const Y = (y) => H - m - ((y - y0) / (y1 - y0)) * (H - 2 * m);
    const f2 = (v) => Math.round(v * 10) / 10;
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || 'ベクトル場の図'}" style="max-width:${W + 60}px">`;
    s += `<line class="fg-ax" x1="${f2(X(x0))}" y1="${f2(Y(0))}" x2="${f2(X(x1))}" y2="${f2(Y(0))}"/>`;
    s += `<line class="fg-ax" x1="${f2(X(0))}" y1="${f2(Y(y0))}" x2="${f2(X(0))}" y2="${f2(Y(y1))}"/>`;
    s += `<text class="fg-lab" x="${f2(X(x1) - 4)}" y="${f2(Y(0) - 6)}" text-anchor="end">${o.xlab || 'x'}</text>`;
    s += `<text class="fg-lab" x="${f2(X(0) + 6)}" y="${f2(Y(y1) + 12)}">${o.ylab || 'y'}</text>`;
    const cell = Math.min((W - 2 * m) / n, (H - 2 * m) / n);
    const pts = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n, y = y0 + ((j + 0.5) * (y1 - y0)) / n;
      const v = o.f(x, y);
      if (!v) continue;
      const mg = Math.hypot(v[0], v[1]);
      if (!isFinite(mg) || mg < 1e-12) continue;
      pts.push([x, y, v[0] / mg, v[1] / mg, mg]);
    }
    const vmax = o.vmax || Math.max(...pts.map((p) => p[4]));
    const st = 'style="stroke:var(--navy2);stroke-width:1.6;stroke-linecap:round"';
    for (const [x, y, ux, uy, mg] of pts) {
      const L = cell * 0.82 * (o.dir ? 0.8 : Math.min(1, Math.pow(mg / vmax, o.pow || 1)));
      if (L < 2) continue;
      const cx = X(x), cy = Y(y), dx = ux * L / 2, dy = -uy * L / 2;
      const hx = cx + dx, hy = cy + dy, a = Math.min(5, L * 0.4);
      const bx = -ux, by = uy;
      const l1x = hx + a * (bx * 0.94 - by * 0.5), l1y = hy + a * (by * 0.94 + bx * 0.5);
      const l2x = hx + a * (bx * 0.94 + by * 0.5), l2y = hy + a * (by * 0.94 - bx * 0.5);
      s += `<path d="M${f2(cx - dx)} ${f2(cy - dy)}L${f2(hx)} ${f2(hy)}M${f2(l1x)} ${f2(l1y)}L${f2(hx)} ${f2(hy)}L${f2(l2x)} ${f2(l2y)}" ${st} fill="none"/>`;
    }
    for (const p of o.paths || []) {
      s += `<polyline points="${p.pts.map((q) => f2(X(q[0])) + ',' + f2(Y(q[1]))).join(' ')}" class="${p.cls || 'fg-line'}" fill="none"/>`;
      if (p.lab) s += `<text class="fg-mk-t" x="${f2(X(p.lab[0]))}" y="${f2(Y(p.lab[1]))}" text-anchor="${p.anchor || 'middle'}">${p.lab[2]}</text>`;
    }
    for (const q of o.marks || []) {
      s += `<circle cx="${f2(X(q[0]))}" cy="${f2(Y(q[1]))}" r="3.5" class="fg-pthl"/>`;
      if (q[2]) s += `<text class="fg-note" x="${f2(X(q[0]) + (q[3] || 6))}" y="${f2(Y(q[1]) + (q[4] || -6))}">${q[2]}</text>`;
    }
    return s + '</svg>';
  }

  STAT.addChapter({
    course: 'tsk', no: 10, title: '場の量の微分と積分',
    intro: 'いわゆるベクトル解析です。場（スカラー場・ベクトル場）の表し方から始め、線積分・面積分・体積積分、グラディエント・ローテーション・ダイバージェンス、そして三つの積分定理（グラディエントの積分定理・ストークスの定理・ガウスの定理）を、本書の方針どおり「微小な図形での線積分・面積分」という意味から組み立てます。後半はラプラシアンとラプラス方程式、ベクトルポテンシャル、極座標表示です。電磁気学（電場・磁場）の例がたくさん出てきます。',
    sections: [
      /* ================= T10.1 ================= */
      {
        id: 'T10.1', title: '場とその表わし方', pages: '611–618',
        goals: ['スカラー場とベクトル場の違いを説明できる', '点電荷・線電荷のつくる電場をベクトル場として式で書ける', '簡単なベクトル場の大きさと向きを読み取り、模式図をイメージできる'],
        lessons: [
          { k: 'learn', title: '場とはなにか', items: [
            { p: 'スカラー場とベクトル場', h: R`<p>空間の各点に何かの量が割り当てられているとき、それを<b>場</b>と呼びます。</p>
              <ul><li><b>スカラー場</b> φ(r)：各点に一つの数。温度、密度、電位（静電ポテンシャル）など。二次元なら、標高 h(x, y) が地形を表すのと同じ。</li><li><b>ベクトル場</b> V(r)：各点にベクトル。風の速度、電場 E(r)、磁場 B(r) など。</li></ul>
              <p>数学的には、場は r = (x, y, z) を変数とする関数にすぎません。三変数関数を一つ（スカラー場）、または三つ（ベクトル場の各成分）与えれば場が決まります。物理では、場が時間にもよる φ(r, t) なども扱いますが、この章では時間は固定して考えます。</p>
              <p>原点の点電荷 q がつくる電位と電場は</p>
              \[\phi(\boldsymbol{r}) = \frac{q}{4\pi\varepsilon_0|\boldsymbol{r}|}, \qquad \boldsymbol{E}(\boldsymbol{r}) = \frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r}}{|\boldsymbol{r}|^3}\]
              <p>電場の大きさは距離の2乗に反比例し、向きは原点から外向き（q > 0 のとき）。</p>
              ${quiver({ f: (x, y) => { const r = Math.hypot(x, y); return r < 0.25 ? null : [x / r ** 3, y / r ** 3]; }, xr: [-2, 2], yr: [-2, 2], n: 8, pow: 0.35, label: '原点の点電荷がつくる電場（xy 面内）', marks: [[0, 0, 'q', 6, -6]] })}
              <p class="figcap">原点の正の点電荷がつくる電場の xy 面内での様子（矢印の長さは大きさを弱めて表示）。</p>` },
            { t: 'classify', q: '次の量を、スカラー場とベクトル場に分類してください。', cats: ['スカラー場', 'ベクトル場'], items: [['部屋の各点の温度', 0], ['大気中の各点の風速（速さと向き）', 1], ['静電ポテンシャル（電位）', 0], ['磁場', 1], ['地表の各点の標高', 0], ['重力場（各点で質点が受ける単位質量あたりの力）', 1]], e: '各点に数が一つならスカラー場、向きをもつ量ならベクトル場です。', s: '本書 10.1.1節より' },
            { t: 'mc', q: R`本書 問10.1.2.a：点 \(\boldsymbol{r}_0\) にある電荷 q の点電荷がつくる電場はどれですか。`, o: [R`\(\frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r} - \boldsymbol{r}_0}{|\boldsymbol{r} - \boldsymbol{r}_0|^3}\)`, R`\(\frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r} - \boldsymbol{r}_0}{|\boldsymbol{r} - \boldsymbol{r}_0|^2}\)`, R`\(\frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r}}{|\boldsymbol{r}|^3} - \boldsymbol{r}_0\)`, R`\(\frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r}_0 - \boldsymbol{r}}{|\boldsymbol{r} - \boldsymbol{r}_0|^3}\)`], a: 0, e: R`原点の場合の式で r を \(\boldsymbol{r} - \boldsymbol{r}_0\) に置き換えるだけ。成分で書けば x 成分は \(\frac{q}{4\pi\varepsilon_0}\frac{x - x_0}{\{(x - x_0)^2 + (y - y_0)^2 + (z - z_0)^2\}^{3/2}}\)。分子のベクトルの大きさが |r − r₀| なので、全体の大きさは距離の2乗に反比例します。`, s: '本書 問10.1.2.a 改題' },
          ] },
          { k: 'practice', title: '場の表し方の練習', items: [
            { t: 'mc', q: R`本書 問10.1.2.b 改題：z 軸上に一様な線密度 ρ で分布した電荷がつくる電場（大きさ \(\rho/(2\pi\varepsilon_0 \times \text{z軸からの距離})\)、向きは z 軸から垂直に遠ざかる向き）を式で書いたものはどれですか。`, o: [R`\(\frac{\rho}{2\pi\varepsilon_0}\left(\frac{x}{x^2 + y^2}, \frac{y}{x^2 + y^2}, 0\right)\)`, R`\(\frac{\rho}{2\pi\varepsilon_0}\left(\frac{x}{\sqrt{x^2 + y^2}}, \frac{y}{\sqrt{x^2 + y^2}}, 0\right)\)`, R`\(\frac{\rho}{2\pi\varepsilon_0}\frac{(x, y, z)}{x^2 + y^2 + z^2}\)`, R`\(\frac{\rho}{2\pi\varepsilon_0}\left(\frac{-y}{x^2 + y^2}, \frac{x}{x^2 + y^2}, 0\right)\)`], a: 0, e: R`向きの単位ベクトルは \((x, y, 0)/\sqrt{x^2 + y^2}\)、大きさは \(\rho/(2\pi\varepsilon_0\sqrt{x^2 + y^2})\)。掛けると分母が \(x^2 + y^2\) になります。z 成分は0。`, s: '本書 問10.1.2.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'match', q: R`本書 問10.1.2.c：ベクトル場と、その様子を対応させてください（α, β > 0）。`, pairs: [[R`\(\boldsymbol{V}_1 = \alpha\boldsymbol{r}\)`, '原点から放射状に外向き。大きさは原点からの距離に比例'], [R`\(\boldsymbol{V}_2 = (-\beta y, \beta x, 0)\)`, 'z 軸のまわりを反時計回り（上から見て）に回る。大きさは z 軸からの距離に比例'], [R`\(\boldsymbol{V}_3 = (a, 0, 0)\)（|x| ≤ b）、0（|x| > b）`, '厚さ 2b の板状の領域でだけ x 方向を向いた一様な場']], e: R`V₂ は剛体の回転の速度場（角速度 β）と同じ形です。V₃ は境界 x = ±b で不連続に変わる場です。`, s: '本書 問10.1.2.c 改題（解答例はAIによる）', lv: 1 },
            { t: 'num', q: R`原点の点電荷の電場について、原点からの距離が2倍になると電場の大きさは何倍になりますか。`, a: 0.25, tol: 0.0001, e: R`\(|\boldsymbol{E}| = \frac{q}{4\pi\varepsilon_0}\frac{|\boldsymbol{r}|}{|\boldsymbol{r}|^3} = \frac{q}{4\pi\varepsilon_0|\boldsymbol{r}|^2}\)。逆二乗なので 1/4 倍。`, s: '本書 (10.1.4)', lv: 1 },
          ] },
        ],
      },
      /* ================= T10.2 ================= */
      {
        id: 'T10.2', title: 'ベクトル場の線積分', pages: '618–633',
        goals: ['線積分を、道を線素ベクトルに分割して内積を足し上げる量として定義できる', '逆向きの道・道をつなぐときの線積分の性質を使える', '座標軸に平行な道やパラメター表示された道で線積分を計算できる', '同じ始点・終点でも道によって線積分が変わりうることを例で説明できる', 'スカラー場の線積分で曲線の長さを求められる'],
        lessons: [
          { k: 'learn', title: '線積分の定義と性質', items: [
            { p: '道に沿った「流れ」の足し上げ', h: R`<p>向きのついた道 p を細かく分け、i 番目の小さな部分を<b>線素ベクトル</b> \(\Delta\boldsymbol{\ell}_i\)（その部分の始点から終点へ向かうベクトル）で近似します。その位置 \(\boldsymbol{r}_i\) でのベクトル場との内積 \(\Delta\boldsymbol{\ell}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\) は、「その部分に沿った場の流れ」。全部足して分割を細かくした極限が線積分です。</p>
              \[\int_{\boldsymbol{r}\in p}d\boldsymbol{\ell}(\boldsymbol{r})\cdot\boldsymbol{V}(\boldsymbol{r}) := \lim_{N\to\infty}\sum_{i=1}^{N}\Delta\boldsymbol{\ell}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\]
              <p>V が力なら、線積分は道に沿って物体を動かすときに力がする<b>仕事</b>です。</p>
              <ul><li>逆向きの道 \(\bar{p}\)：\(\int_{\bar p}d\boldsymbol{\ell}\cdot\boldsymbol{V} = -\int_pd\boldsymbol{\ell}\cdot\boldsymbol{V}\)。</li><li>道をつなぐと線積分は足し算：\(\int_{p_1\cup p_2} = \int_{p_1} + \int_{p_2}\)。</li><li>x 軸に平行な道 (a, y₀, z₀) → (b, y₀, z₀) なら \(\int_a^bdx\,V_x(x, y_0, z_0)\)（ふつうの一変数の積分）。</li></ul>` },
            { p: 'パラメター表示', h: R`<p>道を \(\boldsymbol{\ell}(s)\)（a ≤ s ≤ b）とパラメター表示すれば</p>
              \[\int_pd\boldsymbol{\ell}\cdot\boldsymbol{V} = \int_a^bds\,\frac{d\boldsymbol{\ell}(s)}{ds}\cdot\boldsymbol{V}(\boldsymbol{\ell}(s))\]
              <p>と一変数の積分になります。スカラー場 φ の線積分 \(\int_pd\ell\,\phi = \int_a^bds\,\left|\frac{d\boldsymbol{\ell}}{ds}\right|\phi(\boldsymbol{\ell}(s))\) も同様に定義でき、φ = 1 とすれば<b>曲線の長さ</b>になります（本書は「それほど重要な概念ではない」としています）。</p>` },
            { t: 'num', q: R`\(\boldsymbol{V} = (2x, 0, 0)\) の、(0, 0, 0) から (3, 0, 0) へのまっすぐな道に沿った線積分は？`, a: 9, tol: 0.0001, e: R`\(\int_0^3dx\,2x = 9\)。`, s: '本書 (10.2.13) より' },
            { t: 'num', q: R`らせん \(\boldsymbol{\ell}(s) = (\cos s, \sin s, s)\)（0 ≤ s ≤ 2π）の長さを小数第2位まで求めてください。`, a: 8.89, tol: 0.006, e: R`\(|d\boldsymbol{\ell}/ds| = |(-\sin s, \cos s, 1)| = \sqrt2\)。長さは \(2\pi\sqrt2 = 8.886\)。`, s: '本書 (10.2.40) より（オリジナル例）' },
          ] },
          { k: 'learn', title: 'ぐるぐるまわるベクトル場の例', items: [
            { p: '本書 (10.2.17) のベクトル場', h: R`<p>a > 0 として</p>
              \[\boldsymbol{V}(x, y, z) = \left(\frac{ay}{x^2 + y^2}, -\frac{ax}{x^2 + y^2}, 0\right)\]
              <p>大きさは \(a/\sqrt{x^2 + y^2}\)（z 軸からの距離に反比例）、向きは z 軸のまわりを<b>時計回り</b>（上から見て）。</p>
              ${quiver({ f: (x, y) => { const r2 = x * x + y * y; return r2 < 0.05 ? null : [y / r2, -x / r2]; }, xr: [-2, 2], yr: [-2, 2], n: 8, pow: 0.5, label: '本書 (10.2.17) のぐるぐるまわるベクトル場と道', paths: [{ pts: [[-1.2, 1.2], [1.2, 1.2]] }, { pts: [[-1.2, 1.2], [-1.2, -1.2], [1.2, -1.2], [1.2, 1.2]], cls: 'fg-line2' }], marks: [[-1.2, 1.2, '(−b, b)', -46, -8], [1.2, 1.2, '(b, b)', 6, -8]] })}
              <p class="figcap">実線の道 p（(−b, b) → (b, b)）と、破線の遠回りの道 p′（下を回る）。どちらも始点と終点は同じ。</p>
              <p>道 p に沿った線積分は、x だけが変わるので</p>
              \[\int_pd\boldsymbol{\ell}\cdot\boldsymbol{V} = \int_{-b}^{b}dx\,\frac{ab}{x^2 + b^2} = \frac{a\pi}{2}\]
              <p>（x = b tan θ で置換）。遠回りの道 p′ では、3本の線分それぞれが −aπ/2 で合計 −3aπ/2（本書 問10.2.3.a）。<b>始点と終点が同じでも、道によって線積分が違う</b>ことがあるのです。差は 2aπ で、二つの道が z 軸を挟んでいることに関係しています（10.3, 10.6 節）。</p>` },
            { ctx: VORTEX, t: 'num', q: R`本書 問10.2.3.b：(b, b, 0) → (b, −b, 0) → (−b, −b, 0) → (−b, b, 0) → (b, b, 0) と回る正方形の閉じた道 c に沿った、上のベクトル場の線積分は aπ の何倍ですか。`, a: 2, tol: 0.0001, e: R`この道は時計回りで、場の向きと同じ向きに回ります。4辺それぞれが aπ/2 で、合計 2aπ。閉じた道なのに0にならないのが、このベクトル場の特徴です。`, s: '本書 問10.2.3.b 改題（解答例はAIによる）' },
            { ctx: VORTEX, t: 'mc', q: R`本書 問10.2.4.a 改題：(b, 0, 0) → (0, −b, 0) → (−b, 0, 0) → (0, b, 0) → (b, 0, 0) と回る、斜めの正方形の閉じた道での線積分はどれですか。`, o: ['2aπ', '0', 'aπ', R`\(2\sqrt2\,a\pi\)`], a: 0, e: R`やはり z 軸のまわりを時計回りに1周する道なので、2aπ。道の形によらず「z 軸のまわりを何周するか」だけで決まることが、ストークスの定理から分かります（10.6節）。`, s: '本書 問10.2.4.a 改題（解答例はAIによる）' },
          ] },
          { k: 'practice', title: '線積分の練習', items: [
            { t: 'num', q: R`本書 問10.2.5.a 改題：\(\boldsymbol{U} = (ay, -ax, 0)\) について、A = (−b, 0, 0) から B = (0, b, 0) へまっすぐ、続いて B から C = (b, 0, 0) へまっすぐ進む道 p₁ に沿った線積分は \(ab^2\) の何倍ですか。`, a: 2, tol: 0.0001, e: R`A→B を \((-b + sb, sb, 0)\)（0 ≤ s ≤ 1）と表すと、\(d\boldsymbol{\ell}/ds = (b, b, 0)\)、\(\boldsymbol{U} = (absb, ab(1 - s), 0)\) で内積は常に \(ab^2\)。B→C も同じく \(ab^2\)。合計 \(2ab^2\)。`, s: '本書 問10.2.5.a 改題（解答例はAIによる）', lv: 2 },
            { ctx: PATHS, t: 'mc', q: R`同じ \(\boldsymbol{U} = (ay, -ax, 0)\) について、A から B を経由して C に向かう半径 b の半円周の道 p₂ に沿った線積分はどれですか。`, o: [R`\(\pi ab^2\)`, R`\(2ab^2\)`, '0', R`\(-\pi ab^2\)`], a: 0, e: R`半円上では U は道の進む向き（時計回り）と同じ向きで、大きさは ab。長さ πb を掛けて \(\pi ab^2\)。p₁ の \(2ab^2\) とは異なります。U は「ぐるぐる」の強さが場所によらない場で、二つの道の間の領域の面積に比例した差が出ます（ストークスの定理）。`, s: '本書 問10.2.5.a 改題（解答例はAIによる）', lv: 2 },
            { ctx: [VORTEX, PATHS], t: 'mc', q: R`本書 問10.2.5.b：(10.2.17) の V について、p₁（A→B→C の折れ線）と p₂（半円）の線積分はどうなりますか。`, o: ['どちらも aπ', 'p₁ は 2aπ、p₂ は aπ', 'どちらも0', 'p₁ は aπ/2、p₂ は aπ'], a: 0, e: R`半円上では V は道と同じ向きで大きさ a/b、長さ πb なので aπ。折れ線も、A→B を計算すると \(\int_0^1\frac{a\,ds}{2s^2 - 2s + 1} = \frac{a\pi}{2}\)、B→C も同じで合計 aπ。二つの道の間の領域が z 軸を含まないので一致します。`, s: '本書 問10.2.5.b 改題（解答例はAIによる）', lv: 3 },
            { t: 'tf', q: '道の向きを逆にすると、線積分の符号が変わる。', a: true, e: R`線素ベクトルがすべて逆向き（\(-\Delta\boldsymbol{\ell}_i\)）になるからです。`, s: '本書 (10.2.8)', lv: 1 },
            { ctx: VORTEX, t: 'num', q: R`本書 問10.2.3.a 改題：(10.2.17) の V について、(−b, b, 0) → (−b, −b, 0) → (b, −b, 0) → (b, b, 0) と遠回りする道 p′ に沿った線積分は aπ の何倍ですか。`, a: -1.5, tol: 0.0001, e: R`たとえば最初の辺は \(\int_b^{-b}dy\,\frac{ab}{b^2 + y^2} = -\frac{a\pi}{2}\)。3辺とも −aπ/2 で合計 −3aπ/2。まっすぐな道 p の aπ/2 とは 2aπ 違います。`, s: '本書 問10.2.3.a 改題（解答例はAIによる）', lv: 2 },
          ] },
        ],
      },
      /* ================= T10.3 ================= */
      {
        id: 'T10.3', title: 'スカラー場のグラディエント', pages: '633–641',
        goals: ['グラディエントの定義と、微小変化 φ(r+Δr) − φ(r) ≈ grad φ·Δr の意味を説明できる', 'グラディエントの向きが最も急な上り坂の向きであることを説明できる', 'グラディエントの線積分が始点と終点の値の差になる（定理 10.2）ことを使える', 'ベクトル場がグラディエントで書けるための条件（線積分が道によらない）を説明できる'],
        lessons: [
          { k: 'learn', title: 'グラディエントの定義と意味', items: [
            { p: '定義', h: R`<div class="box def"><span class="tag">グラディエント</span>\[\mathrm{grad}\,\phi(\boldsymbol{r}) = \left(\frac{\partial\phi}{\partial x}, \frac{\partial\phi}{\partial y}, \frac{\partial\phi}{\partial z}\right) = \nabla\phi(\boldsymbol{r}), \qquad \nabla = \left(\frac{\partial}{\partial x}, \frac{\partial}{\partial y}, \frac{\partial}{\partial z}\right)\]</div>
              <p>第9章の微小変化の式をベクトルで書くと</p>
              \[\phi(\boldsymbol{r} + \Delta\boldsymbol{r}) - \phi(\boldsymbol{r}) = \mathrm{grad}\,\phi(\boldsymbol{r})\cdot\Delta\boldsymbol{r} + O(|\Delta\boldsymbol{r}|^2)\]
              <p>これがグラディエントの本質です。同じ長さだけ動くなら、grad φ と同じ向きに動いたときに変化が最大（内積の性質）。だから grad φ の向きは<b>最も急に増える向き</b>、大きさはその向きへの傾き（本書 問10.3.1.a）。</p>
              <p>標高 h(x, y) なら、grad h は最も急な上り坂の方向を向き、大きさは勾配。等高線とは垂直です。ボールは −grad h の向きに転がり始めます（本書 問10.3.1.b）。</p>` },
            { t: 'mc', q: R`本書 問10.3.1.d：\(\phi_3(\boldsymbol{r}) = a|\boldsymbol{r}|\) のグラディエントはどれですか（原点を除く）。`, o: [R`\(a\frac{\boldsymbol{r}}{|\boldsymbol{r}|}\)`, R`\(a\boldsymbol{r}\)`, R`\(\frac{a}{|\boldsymbol{r}|}\)`, R`\(a\frac{\boldsymbol{r}}{|\boldsymbol{r}|^3}\)`], a: 0, e: R`第9章の \(\partial f(r)/\partial x = f'(r)x/r\) で f(r) = ar。大きさ一定 a で、原点から外向きのベクトル場。原点では微分できません。`, s: '本書 問10.3.1.d 改題' },
            { t: 'mc', q: R`本書 問10.3.1.d：\(\phi_2 = \frac a2\log(x^2 + y^2)\) のグラディエントはどれですか（z 軸を除く）。`, o: [R`\(a\left(\frac{x}{x^2 + y^2}, \frac{y}{x^2 + y^2}, 0\right)\)`, R`\(a\left(\frac{x}{\sqrt{x^2 + y^2}}, \frac{y}{\sqrt{x^2 + y^2}}, 0\right)\)`, R`\(\frac a2\left(\frac{1}{x}, \frac{1}{y}, 0\right)\)`, R`\(a\left(\frac{-y}{x^2 + y^2}, \frac{x}{x^2 + y^2}, 0\right)\)`], a: 0, e: R`z 軸から外向きで、大きさは \(a/\sqrt{x^2 + y^2}\)。線電荷の電場（問10.1.2.b）と同じ形なので、線電荷の電位は対数になります。`, s: '本書 問10.3.1.d 改題' },
          ] },
          { k: 'learn', title: 'グラディエントの積分定理', items: [
            { p: '線積分は端点だけで決まる', h: R`<div class="box key"><span class="tag">定理 10.2</span><p>p を \(\boldsymbol{r}_A\) から \(\boldsymbol{r}_B\) に向かう任意の道とすると</p>\[\int_{\boldsymbol{r}\in p}d\boldsymbol{\ell}\cdot\mathrm{grad}\,\phi(\boldsymbol{r}) = \phi(\boldsymbol{r}_B) - \phi(\boldsymbol{r}_A)\]</div>
              <p>微小変化の式を道に沿って足し上げれば、途中が打ち消し合って両端だけが残ります（一変数の \(\int_a^bf'(x)dx = f(b) - f(a)\) の拡張）。</p>
              <p>逆に、ベクトル場 V がグラディエントで書けるかどうかは、次が同値です（10.3.3節）。</p>
              <ol><li>V = grad φ と書ける。</li><li>線積分が道によらず、始点と終点だけで決まる。</li><li>任意の閉じた道に沿った線積分が0。</li></ol>
              <p>このとき、基準点 \(\boldsymbol{r}_0\) から r までの線積分で \(\phi(\boldsymbol{r}) = \int_{\boldsymbol{r}_0}^{\boldsymbol{r}}d\boldsymbol{\ell}\cdot\boldsymbol{V}\) と φ を作れます（定数の差を除いて一つに決まる）。静電場では E = −grad φ と負号をつけて電位 φ を定義します。</p>
              <p>(10.2.17) のぐるぐるまわる場は、閉じた道で 2aπ になるので、全空間ではグラディエントで書けません。</p>` },
            { t: 'num', q: R`\(\phi = x^2y + z\) について、(0, 0, 0) から (2, 3, 1) への任意の道に沿った \(\int d\boldsymbol{\ell}\cdot\mathrm{grad}\,\phi\) は？`, a: 13, tol: 0.0001, e: R`定理 10.2 より φ(2, 3, 1) − φ(0, 0, 0) = 4·3 + 1 − 0 = 13。道を考える必要がありません。`, s: '本書 定理 10.2 より' },
            { ctx: VORTEX, t: 'tf', q: R`(10.2.17) のぐるぐるまわるベクトル場は、全空間（z 軸を除く）でスカラー場のグラディエントとして書ける。`, a: false, e: R`z 軸を囲む閉じた道に沿った線積分が 2aπ ≠ 0 だからです。z 軸を除いた空間は「穴のあいた」領域で、10.6節で詳しく扱います（角度 θ を使えば \(\boldsymbol{V} = -a\,\mathrm{grad}\,\theta\) だが、θ は一周すると 2π ずれる多価関数）。`, s: '本書 10.3.3節より' },
          ] },
          { k: 'practice', title: 'グラディエントの練習', items: [
            { t: 'mc', q: R`本書 問10.3.1.d：\(\phi_1 = ax + by + cz\) のグラディエントはどれですか。`, o: ['(a, b, c)（一様なベクトル場）', '(ax, by, cz)', '(x, y, z)', 'a + b + c'], a: 0, e: '等位面は平行な平面の族で、それに垂直な一定のベクトルです。', s: '本書 問10.3.1.d 改題', lv: 1 },
            { t: 'num', q: R`\(\phi = x^2 + 2y^2\) について、点 (1, 1, 0) で最も急に増える向きへの傾き（|grad φ|）を小数第3位まで求めてください。`, a: 4.472, tol: 0.0006, e: R`grad φ = (2x, 4y, 0) = (2, 4, 0)、大きさ \(\sqrt{20} = 4.472\)。`, s: '本書 問10.3.1.a より', lv: 1 },
            { t: 'mc', q: R`本書 問10.3.1.c：曲面 z = h(x, y) 上の点 \((x_0, y_0, h(x_0, y_0))\) での接平面の方程式はどれですか。`, o: [R`\(z = h(x_0, y_0) + \frac{\partial h}{\partial x}(x - x_0) + \frac{\partial h}{\partial y}(y - y_0)\)`, R`\(z = h(x_0, y_0)\)`, R`\(z = \frac{\partial h}{\partial x}x + \frac{\partial h}{\partial y}y\)`, R`\(z - h(x_0, y_0) = |\mathrm{grad}\,h|\{(x - x_0) + (y - y_0)\}\)`], a: 0, e: R`微小変化の式 \(h(x, y) \simeq h(x_0, y_0) + \mathrm{grad}\,h\cdot(x - x_0, y - y_0)\) の右辺が、その点で曲面に接する平面です（偏微分は \((x_0, y_0)\) での値）。`, s: '本書 問10.3.1.c 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: '標高を表す関数 h(x, y) のグラディエントは、等高線に沿った向きを向く。', a: false, e: '等高線に沿って動いても h は変わらないので、grad h·Δr = 0、つまり grad h は等高線に垂直です。', s: '本書 問10.3.1.b より', lv: 1 },
            { t: 'order', q: R`本書 問10.3.1.a：単位ベクトル \(\boldsymbol{n} = \mathrm{grad}\,\phi/|\mathrm{grad}\,\phi|\) の向きが「最も急な方向」である理由を、正しい順に並べてください。`, items: [R`微小変化の式から \(\phi(\boldsymbol{r}_0 + a\boldsymbol{e}) = \phi(\boldsymbol{r}_0) + a\,\mathrm{grad}\,\phi\cdot\boldsymbol{e} + O(a^2)\)（e は単位ベクトル）`, R`\(\mathrm{grad}\,\phi\cdot\boldsymbol{e} = |\mathrm{grad}\,\phi|\cos\theta\)（θ は両者のなす角）`, 'これは θ = 0、つまり e が grad φ と同じ向きのときに最大', R`そのとき \(\phi(\boldsymbol{r}_0 + a\boldsymbol{n}) = \phi(\boldsymbol{r}_0) + |\mathrm{grad}\,\phi|a + O(a^2)\)`], e: '同じ距離 a だけ動いたときの増え方を比べて、grad φ の向きが最大であることが分かります。', s: '本書 問10.3.1.a 改題', lv: 2 },
          ] },
        ],
      },
      /* ================= T10.4 ================= */
      {
        id: 'T10.4', title: 'ベクトル場のローテーション', pages: '641–655',
        goals: ['ローテーションを「小さな閉じた道に沿った循環の、面積あたりの量」として説明できる', 'ローテーションの成分表示（∇ × V）で計算できる', '右ネジの規則でローテーションの向きを判断できる', 'rot grad φ = 0 を説明し、使える'],
        lessons: [
          { k: 'learn', title: '循環からローテーションへ', items: [
            { p: '小さな道でのまわり具合', h: R`<p>点 \(\boldsymbol{r}_0\) のまわりの、xy 面に平行な小さな正方形（一辺 2ε）を反時計回り（z 軸の正の側から見て）に一周する道 c(ε) で線積分（<b>循環</b>）を計算すると、面積 \((2\varepsilon)^2\) に比例し</p>
              \[\lim_{\varepsilon\to0}\frac{1}{(2\varepsilon)^2}\int_{c(\varepsilon)}d\boldsymbol{\ell}\cdot\boldsymbol{V} = \frac{\partial V_y}{\partial x} - \frac{\partial V_x}{\partial y}\]
              <p>となります。これが「xy 面内でのまわり具合」。yz 面、zx 面でも同様に作って並べたベクトルが<b>ローテーション</b>です（本書 問10.4.1.a）。</p>
              <div class="box def"><span class="tag">ローテーション</span>\[\mathrm{rot}\,\boldsymbol{V} = \left(\frac{\partial V_z}{\partial y} - \frac{\partial V_y}{\partial z}, \frac{\partial V_x}{\partial z} - \frac{\partial V_z}{\partial x}, \frac{\partial V_y}{\partial x} - \frac{\partial V_x}{\partial y}\right) = \nabla\times\boldsymbol{V}\]</div>
              <p>本質を一行で書くと、小さな閉じた道 c と、それを境界にもつ微小面の面素ベクトル Δa（大きさが面積、向きは道の回る向きに<b>右ネジ</b>を回したときに進む向き）について</p>
              \[\int_cd\boldsymbol{\ell}\cdot\boldsymbol{V} = \Delta\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V}(\boldsymbol{r}) + O(|\Delta\boldsymbol{a}|^{3/2})\]
              <p>流れの中に小さな水車を置くと、rot V の向きに軸を向けたときに最もよく回り、回転の速さは |rot V| に比例する、というイメージです（本書 問10.4.2.a の測定装置の発想）。</p>` },
            { p: '回転と「ずれ」の場', h: R`<div class="figrow">${quiver({ f: (x, y) => [-y, x], xr: [-2, 2], yr: [-2, 2], n: 8, w: 240, h: 240, label: '回転する場 (−y, x, 0)', xlab: 'x', ylab: 'y' })}${quiver({ f: (x, y) => [0, x], xr: [-2, 2], yr: [-2, 2], n: 8, w: 240, h: 240, label: 'ずれの場 (0, x, 0)', xlab: 'x', ylab: 'y' })}</div>
              <p class="figcap">左：剛体回転 (−y, x, 0)。rot = (0, 0, 2)。右：(0, x, 0)。ぐるぐる回っていないように見えるが、rot = (0, 0, 1) ≠ 0（右側は上向き、左側は下向きなので、小さな水車は反時計回りに回る）。</p>` },
            { t: 'mc', q: R`本書 問10.4.2.b：\(\boldsymbol{V}_2 = (0, ax, 0)\)（a > 0）のローテーションはどれですか。`, o: ['(0, 0, a)', '(0, 0, 0)', '(0, −a, 0)', '(a, 0, 0)'], a: 0, e: R`z 成分 \(\partial V_y/\partial x - \partial V_x/\partial y = a\)。他の成分は0。上の右図の場合です。`, s: '本書 問10.4.2.b 改題' },
            { t: 'mc', q: R`本書 問10.4.2.b：\(\boldsymbol{V}_3 = (0, 0, ax)\) のローテーションはどれですか。`, o: ['(0, −a, 0)', '(0, a, 0)', '(0, 0, a)', '(0, 0, 0)'], a: 0, e: R`y 成分 \(\partial V_x/\partial z - \partial V_z/\partial x = 0 - a = -a\)。\(\boldsymbol{V}_1 = (ax, 0, 0)\) のローテーションは0です。`, s: '本書 問10.4.2.b 改題' },
          ] },
          { k: 'learn', title: 'rot grad = 0', items: [
            { p: '恒等式', h: R`<div class="box key"><span class="tag">恒等式</span>\[\mathrm{rot}\,\mathrm{grad}\,\phi(\boldsymbol{r}) = \boldsymbol{0}\]<p>任意の（二階微分可能な）スカラー場 φ について。</p></div>
              <p>成分で書けば \(\frac{\partial^2\phi}{\partial y\partial z} - \frac{\partial^2\phi}{\partial z\partial y} = 0\) など、偏微分の順序が交換できることそのもの。意味で考えれば、グラディエントの線積分は閉じた道で0（定理 10.2）なので、循環も0、よってローテーションも0。</p>
              <p>ナブラで書けば \(\nabla\times\nabla\phi\)。同じベクトルの外積が0（\(\boldsymbol{v}\times\boldsymbol{v} = \boldsymbol{0}\)）と覚えられます。</p>
              <p>逆に rot V = 0 なら V = grad φ と書けるか？ これは「空間に穴がなければ正しい」というのが答えで、10.6節のストークスの定理を使って示されます。</p>` },
            { t: 'tf', q: R`本書 問10.4.2.d：点電荷の静電場 \(\boldsymbol{E} \propto \boldsymbol{r}/|\boldsymbol{r}|^3\) のローテーションは（原点を除いて）0 である。`, a: true, e: R`\(\boldsymbol{E} = -\mathrm{grad}\left(\frac{q}{4\pi\varepsilon_0|\boldsymbol{r}|}\right)\) なので rot grad = 0 から明らか。直接計算すると、たとえば z 成分は \(\partial_x(y/r^3) - \partial_y(x/r^3) = -3xy/r^5 + 3xy/r^5 = 0\)。`, s: '本書 問10.4.2.d 改題' },
          ] },
          { k: 'practice', title: 'ローテーションの練習', items: [
            { t: 'num', q: R`\(\boldsymbol{V} = (-\beta y, \beta x, 0)\)（剛体回転の速度場、角速度 β）について、rot V の z 成分は β の何倍ですか。`, a: 2, tol: 0.0001, e: R`\(\partial(\beta x)/\partial x - \partial(-\beta y)/\partial y = 2\beta\)。ローテーションは角速度の2倍です。`, s: '本書 問10.1.2.c の V₂ より', lv: 1 },
            { t: 'mc', q: R`本書 問10.4.2.c：(10.2.17) のぐるぐるまわる場 \(\boldsymbol{V} = \left(\frac{ay}{x^2 + y^2}, -\frac{ax}{x^2 + y^2}, 0\right)\) のローテーションは（z 軸上を除いて）どうなりますか。`, o: ['どこでも 0', '(0, 0, −2a)', R`(0, 0, \(-a/(x^2 + y^2)\))`, '(0, 0, a)'], a: 0, e: R`z 成分：\(\partial_x\frac{-ax}{x^2 + y^2} - \partial_y\frac{ay}{x^2 + y^2} = -a\frac{y^2 - x^2}{(x^2 + y^2)^2} - a\frac{x^2 - y^2}{(x^2 + y^2)^2} = 0\)。ぐるぐるまわっているのにローテーションが0！ 閉じた道の循環 2aπ は、全部 z 軸上（微分できない場所）に集中しているのです。z 軸から離れた所に小さな水車を置いても回りません。`, s: '本書 問10.4.2.c 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`本書 問10.4.1.b 改題：点 \(\boldsymbol{r}_0\) を囲む斜めの正方形（頂点 \(\boldsymbol{r}_0 + (\varepsilon, \varepsilon, 0)\) など、一辺 2ε）に沿って \(\boldsymbol{V} = (0, 3x, 0)\) の線積分を反時計回りにとり、\((2\varepsilon)^{-2}\) を掛けて ε → 0 とした極限は？`, a: 3, tol: 0.0001, e: R`\(\partial V_y/\partial x - \partial V_x/\partial y = 3\)。正方形の向きや形によらず、面積あたりの循環は rot V の z 成分になります。`, s: '本書 問10.4.1.b 改題', lv: 2 },
            { t: 'tf', q: R`任意のスカラー場 φ について rot grad φ = 0 である。`, a: true, e: '偏微分の順序交換（二階微分が連続なら成り立つ）から従います。', s: '本書 (10.4.16)', lv: 1 },
            { t: 'mc', q: 'ローテーションの向きを決める「右ネジの規則」として正しいものはどれですか。', o: ['小さな道を回る向きに右ネジを回したとき、ネジが進む向きが面素ベクトル（正の向き）', '道を回る向きと逆向きに回したとき進む向き', '常に z 軸の正の向き', '道の進行方向'], a: 0, e: 'xy 面内で反時計回り（上から見て）に回すと、右ネジは z 軸正の向きに進みます。', s: '本書 図10.16', lv: 1 },
          ] },
          { k: 'adv', title: 'ローテーションの意味を深める', items: [
            { t: 'mc', q: R`本書 問10.4.2.a 改題：空気の流れ V(r) のローテーションを（近似的に）測る装置として、本書の発想に最も近いものはどれですか。`, o: ['羽根のついた小さな回転子（水車）を置き、軸の向きを変えて回転の速さを測る。最もよく回る軸の向きが rot V の向きで、そのときの回転の速さが |rot V| に比例する', '温度計を置いて温度の分布を測る', '風速計で各点の速さだけを測る', '気圧計で圧力の差を測る'], a: 0, e: '軸の向きを固定すれば、その軸方向の rot V の成分（その面内の循環）に応じて回ります。3方向に軸を向けた回転子で3成分が測れます。', s: '本書 問10.4.2.a 改題（解答例はAIによる）', lv: 2 },
          ] },
        ],
      },
      /* ================= T10.5 ================= */
      {
        id: 'T10.5', title: 'ベクトル場の面積分', pages: '655–673',
        goals: ['面素ベクトル（大きさ＝面積、向き＝裏から表への法線）を使って面積分を定義できる', '平面・球面・円柱面の面積分を、面の分割と面素ベクトルを決めて計算できる', '点電荷の電場の、立方体の面・球面での面積分の結果を説明できる'],
        lessons: [
          { k: 'learn', title: '面積分の定義', items: [
            { p: '面を通り抜ける「流量」', h: R`<p>表と裏の決まった面 S を小さな面に分け、i 番目の小さな面を<b>面素ベクトル</b> \(\Delta\boldsymbol{a}_i\) で表します：大きさはその面積、向きは面に垂直で<b>裏から表へ</b>。\(\Delta\boldsymbol{a}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\) は、その小さな面を裏から表へ通り抜ける場の流量です。</p>
              \[\int_{\boldsymbol{r}\in S}d\boldsymbol{a}(\boldsymbol{r})\cdot\boldsymbol{V}(\boldsymbol{r}) := \lim_{N\to\infty}\sum_{i=1}^{N}\Delta\boldsymbol{a}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\]
              <p>V が流体の流速なら、単位時間に面を通過する流体の体積です。表裏を逆にすると符号が変わり、面をつなぐと足し算になるのは線積分と同じ。閉じた面では、ふつう外側を表にとります。</p>
              <p class="q-note">メビウスの帯のように表裏の区別がない面では面積分は定義できません。</p>` },
            { p: '計算例', h: R`<ul><li><b>正方形の面</b>：原点の点電荷の電場を、z = a の正方形 −a ≤ x, y ≤ a（上が表）で積分すると \(q/(6\varepsilon_0)\)。立方体の6面で合計 \(q/\varepsilon_0\)（ガウスの法則と一致）。途中の積分 \(\int_0^1\int_0^1ds\,dt\,(s^2 + t^2 + 1)^{-3/2} = \pi/6\) の計算に、双曲線上の点を通る直線で置換する高校数学的な工夫と、逆タンジェントの加法公式が使われます。</li><li><b>球面</b>：極座標 \((R\sin\theta\cos\phi, R\sin\theta\sin\phi, R\cos\theta)\) で分割すると、面素ベクトルは \(R^2\sin\theta\,\Delta\theta\Delta\phi\,\boldsymbol{e}_r\)。中心から a 離れた点電荷の電場を半径 R の球面で積分すると、a < R なら \(q/\varepsilon_0\)、a > R なら 0。</li><li><b>円柱面</b>：側面だけの無限円柱 \(x^2 + y^2 = R^2\) では、面素ベクトルは \(R\,\Delta\phi\,\Delta z\,(\cos\phi, \sin\phi, 0)\)（本書 問10.5.3.a）。</li></ul>` },
            { t: 'num', q: R`原点の点電荷の電場を、z = a にある正方形の面（−a ≤ x, y ≤ a、上が表）で面積分すると、\(q/\varepsilon_0\) の何倍になりますか。分数を小数第4位まで答えてください。`, a: 0.1667, tol: 0.0002, e: R`1/6 = 0.1667。点電荷は立方体の中心にあり、6面は対称なので、全体 \(q/\varepsilon_0\) を6等分した量になります。`, s: '本書 (10.5.10)' },
            { t: 'mc', q: R`中心から距離 a の点に点電荷 q があるとき、半径 R の球面（外側が表）での電場の面積分はどれですか。`, o: [R`a < R なら \(q/\varepsilon_0\)、a > R なら 0`, R`a によらず \(q/\varepsilon_0\)`, R`\(\frac{q}{\varepsilon_0}\frac{R^2}{a^2}\)`, R`a < R なら 0、a > R なら \(q/\varepsilon_0\)`], a: 0, e: '電荷が内側にあれば全部の電気力線が外へ出ていき、外側にあれば入ってきた分と同じだけ出ていきます。ガウスの法則の具体例です。', s: '本書 10.5.3節より' },
          ] },
          { k: 'practice', title: '面積分の練習', items: [
            { t: 'mc', q: R`本書 問10.5.3.a 改題：半径 R の無限円柱面（側面のみ、外側が表）で、原点の点電荷の電場を面積分すると、どうなりますか。`, o: [R`\(q/\varepsilon_0\)`, R`\(q/(2\varepsilon_0)\)`, '0', '発散する'], a: 0, e: R`面素ベクトル \(R\,d\phi\,dz\,(\cos\phi, \sin\phi, 0)\) と \(\boldsymbol{E}\) の内積は \(\frac{q}{4\pi\varepsilon_0}\frac{R^2}{(R^2 + z^2)^{3/2}}d\phi\,dz\)。φ で 2π、z で \(\int_{-\infty}^\infty\frac{R^2dz}{(R^2 + z^2)^{3/2}} = 2\) なので \(\frac{q}{4\pi\varepsilon_0}\cdot2\pi\cdot2 = q/\varepsilon_0\)。上面・下面がなくても、無限遠まで伸びた側面が全部の電気力線を受け止めます。`, s: '本書 問10.5.3.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`一様なベクトル場 V = (0, 0, 5) の、z = 0 にある半径 2 の円板（上が表）での面積分を小数第2位まで求めてください。`, a: 62.83, tol: 0.006, e: R`面素ベクトルはすべて (0, 0, da) なので、5 × 面積 4π = 20π = 62.83。`, s: 'オリジナル', lv: 1 },
            { t: 'mc', q: R`本書 問10.5.3.b：逆タンジェントの加法公式 \(\tan^{-1}u + \tan^{-1}v\) はどれに等しいですか（\(\tan^{-1}u + \tan^{-1}v\) が \(-\pi/2\) と \(\pi/2\) の間にあるとき）。`, o: [R`\(\tan^{-1}\frac{u + v}{1 - uv}\)`, R`\(\tan^{-1}\frac{u - v}{1 + uv}\)`, R`\(\tan^{-1}(u + v)\)`, R`\(\tan^{-1}\frac{u + v}{1 + uv}\)`], a: 0, e: R`α = tan⁻¹u、β = tan⁻¹v とすると、タンジェントの加法公式 \(\tan(\alpha + \beta) = \frac{\tan\alpha + \tan\beta}{1 - \tan\alpha\tan\beta} = \frac{u + v}{1 - uv}\)。両辺の tan⁻¹ をとれば得られます。`, s: '本書 問10.5.3.b 改題', lv: 1 },
            { t: 'tf', q: '面の表と裏を入れ替えると、面積分の符号が変わる。', a: true, e: 'すべての面素ベクトルの向きが逆になるからです。', s: '本書 10.5.2節より', lv: 1 },
            { t: 'mc', q: R`半径 R の球面を極座標 θ, φ で分割したとき、小さな面の面積はどれですか。`, o: [R`\(R^2\sin\theta\,\Delta\theta\,\Delta\phi\)`, R`\(R^2\Delta\theta\,\Delta\phi\)`, R`\(R\sin\theta\,\Delta\theta\,\Delta\phi\)`, R`\(R^2\cos\theta\,\Delta\theta\,\Delta\phi\)`], a: 0, e: R`縦（θ 方向）の長さ \(R\Delta\theta\)、横（φ 方向）の長さは緯線の半径 \(R\sin\theta\) に \(\Delta\phi\) を掛けたもの。全部足すと \(\int_0^\pi\int_0^{2\pi}R^2\sin\theta = 4\pi R^2\)。`, s: '本書 (10.5.19) より', lv: 1 },
          ] },
        ],
      },
      /* ================= T10.6 ================= */
      {
        id: 'T10.6', title: 'ストークスの定理', pages: '673–682',
        goals: ['ストークスの定理を述べ、「微小な道の循環を足し上げると内側が打ち消し合う」という仕組みを説明できる', 'rot V = 0 なら V = grad φ と書けること（系 10.6）と、その前提（領域に穴がない）を説明できる', '穴のある領域では、閉じた道の循環が「穴のまわりを何周するか」で決まることを説明できる'],
        lessons: [
          { k: 'learn', title: 'ストークスの定理', items: [
            { p: '定理と考え方', h: R`<div class="box key"><span class="tag">定理 10.5（ストークスの定理）</span><p>S を表裏の区別のある面、∂S をその境界の道（表から見て反時計回り＝右ネジの規則に合う向き）とすると</p>\[\int_{\boldsymbol{r}\in S}d\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V} = \int_{\boldsymbol{r}\in\partial S}d\boldsymbol{\ell}\cdot\boldsymbol{V}\]</div>
              <p>面を小さな網目に分け、各網目の縁での循環 \(\approx \Delta\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V}\) を全部足すと、隣り合う網目の共通の辺は逆向きに2回通るので打ち消し合い、外周 ∂S だけが残る、というのが要点です。左辺は「場の微分を図形の上で積分」、右辺は「場そのものを図形の境界で積分」で、グラディエントの積分定理と同じ構造です。</p>
              <p>境界が同じなら、面の形によらず左辺は同じ値になります。</p>` },
            { p: 'ストークスの定理の帰結', h: R`<ul><li><b>系 10.6</b>：全空間で rot V = 0 なら、任意の閉じた道は面の境界にできるので循環は0。よって V = grad φ と書ける。rot grad = 0 と合わせて、「rot V = 0 ⇔ V はグラディエント」。</li><li><b>系 10.8・10.9</b>：rot V が0でない（または定義されない）場所が領域 A に限られるとき、A に触れずに連続的に変形して移り合う閉じた道どうしでは循環が等しい。</li></ul>
              <p>(10.2.17) のぐるぐるまわる場では A は z 軸。z 軸のまわりを n 周する道の循環は（向きに応じて）±2aπn。直線電流の磁場についてのアンペールの法則「\(\oint d\boldsymbol{\ell}\cdot\boldsymbol{B} = \mu_0I \times\)（電流のまわりを何周するか）」と同じ構造です。</p>` },
            { ctx: PATHS, t: 'num', q: R`本書 問10.2.5.a の \(\boldsymbol{U} = (ay, -ax, 0)\)（rot U = (0, 0, −2a)）について、ストークスの定理で「半円の道 p₂ の線積分 − 折れ線の道 p₁ の線積分」を計算すると \(ab^2\) の何倍ですか。小数第3位まで答えてください。`, a: 1.142, tol: 0.0006, e: R`p₂ と（p₁ の逆）でできる閉じた道は時計回りで、面素ベクトルは −z 向き。囲む面積は半円 \(\pi b^2/2\) から三角形 \(b^2\) を引いた \((\pi/2 - 1)b^2\)。\((-2a)(-1)(\pi/2 - 1)b^2 = (\pi - 2)ab^2 = 1.142ab^2\)。直接計算の \(\pi ab^2 - 2ab^2\) と一致します。`, s: '本書 問10.2.5.a とストークスの定理（解答例はAIによる）' },
            { t: 'mc', q: R`本書 問10.6.3.a：\(\boldsymbol{V} = (ax, by, 0)\) について正しいものはどれですか。`, o: [R`rot V = 0 で、\(\boldsymbol{V} = \mathrm{grad}\,\phi\)、\(\phi = \frac{a}{2}x^2 + \frac{b}{2}y^2\)（＋定数）`, R`rot V = (0, 0, b − a) で、グラディエントでは書けない`, R`rot V = 0 だが、グラディエントでは書けない`, R`\(\phi = ax + by\)`], a: 0, e: R`\(\partial V_y/\partial x - \partial V_x/\partial y = 0\) など、すべての成分が0。全空間で rot V = 0 なので系 10.6 によりグラディエントで書け、実際に φ を偏微分すれば確かめられます。a = b なら原点から放射状、a = −b なら双曲線状の流れです。`, s: '本書 問10.6.3.a 改題（解答例はAIによる）' },
          ] },
          { k: 'practice', title: 'ストークスの定理の練習', items: [
            { t: 'mc', q: R`本書 問10.6.3.b：円状の電流がつくる静磁場 B について、電流を覆うドーナツ状の領域 A の外では rot B = 0 です。それでも A の外で B = −grad φ（φ は一価関数）と書けないのはなぜですか。`, o: ['A の外の空間には、ドーナツの穴を通って A に巻きつく閉じた道があり、それは A に触れずに一点に縮められない。その道に沿った B の線積分は μ₀I（0でない）になるから', 'rot B が A の外でも0でないから', '磁場は常にグラディエントで書けないから', 'ドーナツの外は無限に広いから'], a: 0, e: '系 10.8 の証明では、どんな閉じた道も A に触れずに縮められる（あるいは A に触れない面の境界にできる）ことを使っていました。ドーナツの外ではこれが成り立ちません。', s: '本書 問10.6.3.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: '境界が同じ二つの面では、rot V の面積分は（向きをそろえれば）等しい。', a: true, e: 'どちらもストークスの定理により、同じ境界の道に沿った V の線積分に等しいからです。', s: '本書 10.6.2節より', lv: 1 },
            { ctx: VORTEX, t: 'num', q: R`(10.2.17) のぐるぐるまわる場で、z 軸のまわりを時計回りに3周する閉じた道の線積分は aπ の何倍ですか。`, a: 6, tol: 0.0001, e: R`1周（時計回り）で 2aπ。z 軸に触れずに変形できる道どうしは循環が等しいので、3周なら 6aπ。`, s: '本書 系 10.9 より', lv: 2 },
            { t: 'order', q: 'ストークスの定理の考え方を、正しい順に並べてください。', items: ['面 S を小さな網目（微小な面）に分割する', R`各網目の縁を回る循環は \(\Delta\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V}\) で近似できる`, '全部の網目について循環を足すと、隣り合う網目の共通の辺は逆向きに通るので打ち消し合う', R`残るのは外周 ∂S に沿った線積分だけで、左辺は rot V の面積分になる`], e: '「内側が打ち消し合って境界だけが残る」は、ガウスの定理でもまったく同じ構造で現れます。', s: '本書 10.6.1節より', lv: 1 },
          ] },
        ],
      },
      /* ================= T10.7 ================= */
      {
        id: 'T10.7', title: 'ダイバージェンスとガウスの定理', pages: '682–697',
        goals: ['ダイバージェンスを「小さな閉じた面からのわき出しの、体積あたりの量」として説明できる', 'ダイバージェンスを成分で計算できる', 'div rot = 0 を説明できる', 'ガウスの定理を述べ、面積分の計算に使える', '逆二乗のベクトル場についてのガウスの法則を説明し、点電荷の電場の div が（原点以外で）0 である理由を説明できる'],
        lessons: [
          { k: 'learn', title: 'ダイバージェンス', items: [
            { p: 'わき出し', h: R`<p>点 r を囲む小さな立方体の表面での面積分（外向きが表）を考えます。x 方向に向かい合う2面からの差し引きのわき出しは \(\frac{\partial V_x}{\partial x}\Delta v\)（Δv は体積）。3方向分を足して</p>
              <div class="box def"><span class="tag">ダイバージェンス</span>\[\mathrm{div}\,\boldsymbol{V} = \frac{\partial V_x}{\partial x} + \frac{\partial V_y}{\partial y} + \frac{\partial V_z}{\partial z} = \nabla\cdot\boldsymbol{V}\]</div>
              <p>本質を一行で書くと、r を囲む小さな閉じた面 S について</p>
              \[\int_Sd\boldsymbol{a}\cdot\boldsymbol{V} = \Delta v\,\mathrm{div}\,\boldsymbol{V}(\boldsymbol{r}) + O((\Delta v)^{4/3})\]
              <p>つまり div V は<b>単位体積あたりのわき出し</b>。方向と無関係なのでスカラー量です。小さな球面で定義しても同じ値になります（本書 問10.7.1.a）。</p>
              <div class="box key"><span class="tag">恒等式</span>\[\mathrm{div}\,\mathrm{rot}\,\boldsymbol{V} = 0\]<p>ナブラで書くと \(\nabla\cdot(\nabla\times\boldsymbol{V}) = (\nabla\times\nabla)\cdot\boldsymbol{V} = 0\)（スカラー三重積の公式を使った覚え方）。</p></div>` },
            { p: 'ガウスの定理', h: R`<div class="box key"><span class="tag">定理 10.10（ガウスの定理）</span><p>三次元の領域 D とその表面 S（外向きが表）について</p>\[\int_{\boldsymbol{r}\in D}dv\,\mathrm{div}\,\boldsymbol{V} = \int_{\boldsymbol{r}\in S}d\boldsymbol{a}\cdot\boldsymbol{V}\]</div>
              <p>D を小さな立方体に分けて各立方体からのわき出しを足すと、隣り合う立方体の共通の面は向きが逆なので打ち消し合い、外側の表面だけが残る。ストークスの定理とまったく同じ仕組みです。体積積分は \(\int_D dv\,\phi = \int dx\,dy\,dz\,\phi\) で、ふつうの三重積分です。</p>` },
            { t: 'num', q: R`\(\boldsymbol{V} = (x^2, 3y, -z)\) の点 (2, 1, 5) でのダイバージェンスは？`, a: 6, tol: 0.0001, e: R`\(2x + 3 - 1 = 4 + 2 = 6\)。`, s: 'オリジナル' },
            { ctx: VORTEX, t: 'mc', q: R`本書 問10.7.1.c：(10.2.17) のぐるぐるまわる場と、\(\boldsymbol{U} = (ay, -ax, 0)\) のダイバージェンスはどれですか。`, o: ['どちらも0（V は z 軸上を除く）', 'V は0、U は −2a', 'どちらも −2a', 'V は 2a、U は0'], a: 0, e: R`U：\(\partial(ay)/\partial x + \partial(-ax)/\partial y = 0\)。V：\(\partial_x\frac{ay}{x^2 + y^2} + \partial_y\frac{-ax}{x^2 + y^2} = \frac{-2axy + 2axy}{(x^2 + y^2)^2} = 0\)。ぐるぐる回るだけで、わき出しはありません。`, s: '本書 問10.7.1.c 改題' },
          ] },
          { k: 'learn', title: 'ガウスの法則', items: [
            { p: '逆二乗のベクトル場', h: R`<p>点電荷 q の電場 \(\boldsymbol{E} = \frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r}}{|\boldsymbol{r}|^3}\) は、原点以外では div E = 0（本書 問10.7.1.b）。外向きに「わき出している」ように見えるのに0なのは、半径 r の球面の面積が \(r^2\) に比例して増えるのを、大きさの \(1/r^2\) がちょうど打ち消すからです。わき出しは全部原点に集中しています。</p>
              <p>そのため、閉じた面 S での面積分は、S が原点を囲めば \(q/\varepsilon_0\)、囲まなければ 0。電荷が分布していれば重ね合わせて</p>
              <div class="box key"><span class="tag">ガウスの法則</span>\[\int_Sd\boldsymbol{a}\cdot\boldsymbol{E} = \frac{Q_{\text{内部}}}{\varepsilon_0}, \qquad \mathrm{div}\,\boldsymbol{E}(\boldsymbol{r}) = \frac{\rho(\boldsymbol{r})}{\varepsilon_0}\]</div>
              <p>万有引力も逆二乗なので同じことが成り立ちます。球対称な質量分布の外側での重力は、全質量が中心に集まった場合と同じです（本書 問10.7.6.a）。</p>` },
            { t: 'mc', q: R`本書 問10.7.1.b：点電荷の電場について、原点以外で div E を計算するとどうなりますか。`, o: ['0', R`\(q/\varepsilon_0\)`, R`\(\frac{q}{4\pi\varepsilon_0}\frac{3}{|\boldsymbol{r}|^3}\)`, '正の値で、原点に近いほど大きい'], a: 0, e: R`\(\partial_x(x/r^3) = 1/r^3 - 3x^2/r^5\)。3成分を足すと \(3/r^3 - 3(x^2 + y^2 + z^2)/r^5 = 0\)。`, s: '本書 問10.7.1.b 改題' },
            { t: 'num', q: R`本書 問10.7.4.a 改題：\(\boldsymbol{V} = (ax, by, cz)\) を、底にフタのある半径 R の半球面（閉じた面、外向きが表）で面積分します。a = 1, b = 2, c = 3, R = 1 のとき、値を小数第3位まで求めてください。`, a: 12.566, tol: 0.001, e: R`ガウスの定理で、div V = a + b + c = 6 を半球の体積 \(\frac23\pi R^3\) で積分して \(6 \times \frac{2\pi}{3} = 4\pi = 12.566\)。面積分を直接計算するより格段に楽です。`, s: '本書 問10.7.4.a 改題（解答例はAIによる）' },
          ] },
          { k: 'practice', title: 'ダイバージェンスとガウスの定理の練習', items: [
            { t: 'num', q: R`\(\boldsymbol{V} = \boldsymbol{r} = (x, y, z)\) のダイバージェンスは？`, a: 3, tol: 0.0001, e: R`1 + 1 + 1 = 3。どこでも一様にわき出しています。半径 R の球面での面積分は \(3 \times \frac43\pi R^3 = 4\pi R^3\)（直接計算しても、大きさ R × 面積 4πR²）。`, s: 'オリジナル', lv: 1 },
            { t: 'tf', q: '任意のベクトル場 V について div rot V = 0 である。', a: true, e: '成分で書けば偏微分の順序交換で打ち消し合います。ガウスの定理とストークスの定理を組み合わせても示せます（閉じた面には境界がない）。', s: '本書 (10.7.11)', lv: 1 },
            { t: 'mc', q: R`本書 問10.7.6.a 改題：球対称な2つの星（全質量 \(m_1, m_2\)、中心 \(\boldsymbol{r}_1, \boldsymbol{r}_2\)、互いに重ならない）の間に働く万有引力の大きさはどれですか。`, o: [R`\(\frac{Gm_1m_2}{|\boldsymbol{r}_1 - \boldsymbol{r}_2|^2}\)（質点どうしと同じ）`, '星の半径に依存し、質点の場合より小さい', '星の半径に依存し、質点の場合より大きい', '0'], a: 0, e: 'ガウスの法則から、球対称な質量分布の外側での重力場は全質量が中心にある場合と同じ。星2が星1の重力場から受ける力も、作用反作用を考えれば星2を質点とみなした場合と同じになります。ニュートンが苦労した事実が、ガウスの法則ですっきり示せる例です。', s: '本書 問10.7.6.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'order', q: R`本書 問10.7.1.a：半径 a の小さな球面 S で \(\lim_{a\to0}\frac{1}{(4\pi a^3/3)}\int_Sd\boldsymbol{a}\cdot\boldsymbol{V} = \mathrm{div}\,\boldsymbol{V}(\boldsymbol{r}_0)\) を確かめる手順を、正しい順に並べてください。`, items: [R`\(\boldsymbol{V}(\boldsymbol{r}_0 + \boldsymbol{s}) \simeq \boldsymbol{V}(\boldsymbol{r}_0) + (\boldsymbol{s}\cdot\nabla)\boldsymbol{V}(\boldsymbol{r}_0)\) と一次まで展開する`, R`定数ベクトル \(\boldsymbol{V}(\boldsymbol{r}_0)\) の閉じた球面での面積分は0`, R`一次の項は \(\int d\boldsymbol{a}\,s_is_j\) 型の積分になり、対称性から \(i \ne j\) では0、\(i = j\) では \(\frac{4\pi a^3}{3}\)`, R`残るのは \(\frac{4\pi a^3}{3}\sum_i\partial V_i/\partial x_i\)。体積で割って div V`], e: '球面上の点 s = a e_r で、面素ベクトルは a² sinθ dθ dφ e_r。∫ e_r の成分の積の平均が δᵢⱼ/3 になることを使います。', s: '本書 問10.7.1.a 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
      /* ================= T10.8 ================= */
      {
        id: 'T10.8', title: 'ラプラシアンとポテンシャル', pages: '697–712',
        goals: ['ラプラシアン Δ = div grad を成分で計算できる', '調和関数の例を挙げ、ラプラス方程式を満たすことを確かめられる', '平均値の定理とラプラス方程式の解の一意性の意味を説明できる', 'ベクトルポテンシャル（div B = 0 ⇒ B = rot A）とゲージ変換を説明できる'],
        lessons: [
          { k: 'learn', title: 'ラプラシアンとラプラス方程式', items: [
            { p: 'ラプラシアン', h: R`<div class="box def"><span class="tag">ラプラシアン</span>\[\triangle\phi = \mathrm{div}\,\mathrm{grad}\,\phi = \frac{\partial^2\phi}{\partial x^2} + \frac{\partial^2\phi}{\partial y^2} + \frac{\partial^2\phi}{\partial z^2}\]</div>
              <p>静電場では E = −grad φ、div E = ρ/ε₀ なので、電位は<b>ポアソン方程式</b> \(\triangle\phi = -\rho/\varepsilon_0\) を満たします。電荷のない場所では<b>ラプラス方程式</b> \(\triangle\phi = 0\)。これを満たす関数を<b>調和関数</b>と呼びます。ラプラス方程式は線形斉次なので重ね合わせができます。</p>
              ${T([['調和関数の例', '成り立つ範囲'], [R`\(ax + by + cz + d\)`, '全空間'], [R`\(ax^2 + by^2 + cz^2\)`, 'a + b + c = 0 のときだけ全空間'], [R`\(\frac{a}{|\boldsymbol{r} - \boldsymbol{r}_0|}\)`, R`\(\boldsymbol{r}_0\) を除く全空間（点電荷の電位）`], [R`\(a\log\sqrt{x^2 + y^2}\)`, 'z 軸を除く全空間（線電荷の電位）']], { cap: '調和関数の例' })}` },
            { p: '平均値の定理と一意性', h: R`<ul><li><b>平均値の定理</b>：調和関数の、ある点での値は、その点を中心とする（領域に含まれる）任意の球面上での平均値に等しい。</li><li>そこから、調和関数は領域の内部で最大値・最小値をとらない（最大値原理）。</li><li><b>定理 10.15（一意性）</b>：境界での値を指定した内部ディリクレ問題、外部ディリクレ問題（無限遠で 0）の解は、存在するならただ一つ。二つの解の差が境界で0の調和関数になり、最大値原理から内部でも0になるからです。</li></ul>
              <p>静電気学では、金属でシールドされた装置の内部の電位（内部問題）や、電極を置いた広い空間の電位（外部問題）が境界条件で一つに決まる、という意味です。答えが一つに決まることは、方程式が物理的状況を十分に表している保証でもあります。</p>` },
            { t: 'num', q: R`\(\phi = ax^2 + by^2 + cz^2\) が調和関数になるように、a = 2、b = 3 のとき c を決めてください。`, a: -5, tol: 0.0001, e: R`\(\triangle\phi = 2(a + b + c) = 0\) より c = −5。`, s: '本書 (10.8.11) より' },
            { t: 'mc', q: R`本書 問10.8.2.a：\(\phi = \frac{1}{|\boldsymbol{r}|}\) について、原点以外で \(\triangle\phi\) を計算するとどうなりますか。`, o: ['0', R`\(-2/|\boldsymbol{r}|^3\)`, R`\(1/|\boldsymbol{r}|^3\)`, R`\(-4\pi\)`], a: 0, e: R`\(\partial_x(1/r) = -x/r^3\)、\(\partial_x^2(1/r) = -1/r^3 + 3x^2/r^5\)。3つ足すと \(-3/r^3 + 3r^2/r^5 = 0\)。grad(1/r) が逆二乗の場で、その div が原点以外0であることと同じです。`, s: '本書 問10.8.2.a 改題' },
          ] },
          { k: 'learn', title: 'ベクトルポテンシャル', items: [
            { p: 'div B = 0 なら B = rot A', h: R`<p>静磁場は div B = 0（磁荷はない）。div rot = 0 の「逆」として、div B = 0 なら</p>
              \[\boldsymbol{B} = \mathrm{rot}\,\boldsymbol{A}\]
              <p>となる<b>ベクトルポテンシャル</b> A が存在します。本書は具体的に、たとえば</p>
              \[A_x = \int_{z_0}^zdz'\,B_y(x, y, z'), \quad A_y = -\int_{z_0}^zdz'\,B_x(x, y, z'), \quad A_z = 0\]
              <p>を作ってみせます（話を簡単にするため、十分小さな z₀ があって z ≤ z₀ では B = 0 と仮定。rot A を計算すると、z 成分で div B = 0 を使う。本書 問10.8.5.a）。</p>
              <ul><li>A は一つに決まらない。rot A = rot Ã = B なら rot(Ã − A) = 0 なので \(\tilde{\boldsymbol{A}} = \boldsymbol{A} + \mathrm{grad}\,\psi\)。これを<b>ゲージ変換</b>、補助条件（\(A_z = 0\) や div A = 0 など）で一つに決めることを「ゲージを固定する」という。</li><li>一様な磁場なら \(\boldsymbol{A} = \frac12\boldsymbol{B}\times\boldsymbol{r}\) が使える（本書 (10.8.29) の特別な場合）。</li><li>物理的意味：電流 I の流れる回路を c₁ から c₂ へ変形するとき磁場がする仕事は \(W = I\oint_{c_1}d\boldsymbol{\ell}\cdot\boldsymbol{A} - I\oint_{c_2}d\boldsymbol{\ell}\cdot\boldsymbol{A}\)（電位の \(q\phi\) の差に相当）。閉じた道の線積分なのでゲージによらない。</li></ul>
              <p>ベクトル場のラプラシアンは \(\triangle\boldsymbol{A} = \mathrm{grad}\,\mathrm{div}\,\boldsymbol{A} - \mathrm{rot}\,\mathrm{rot}\,\boldsymbol{A}\) で定義され、成分ごとに \(\partial_x^2 + \partial_y^2 + \partial_z^2\) を作用させたものに等しくなります。</p>` },
            { t: 'mc', q: R`一様な磁場 B = (0, 0, B₀) のベクトルポテンシャルとして正しいものはどれですか。`, o: [R`\(\frac{B_0}{2}(-y, x, 0)\)`, R`\(B_0(x, y, 0)\)`, R`\(\frac{B_0}{2}(y, x, 0)\)`, R`\(B_0(0, 0, z)\)`], a: 0, e: R`\(\mathrm{rot}\) の z 成分は \(\frac{B_0}{2}(1 + 1) = B_0\)。\(\frac12\boldsymbol{B}\times\boldsymbol{r}\) を計算したものです。(0, B₀x, 0) や (−B₀y, 0, 0) もゲージ変換で移り合う同じ磁場のポテンシャルです。`, s: '本書 (10.8.29)・問10.8.5.b より' },
          ] },
          { k: 'practice', title: 'ラプラシアンとポテンシャルの練習', items: [
            { t: 'num', q: R`\(\triangle(x^2 + y^2 + z^2)\) は？`, a: 6, tol: 0.0001, e: '2 + 2 + 2 = 6。', s: 'オリジナル', lv: 1 },
            { t: 'mc', q: R`本書 問10.8.3.a：a < |r| < b の球殻で、|r| = a で \(\phi_1\)、|r| = b で \(\phi_2\) となる調和関数はどれですか。`, o: [R`\(\frac{b\phi_2 - a\phi_1}{b - a} + \frac{ab(\phi_1 - \phi_2)}{(b - a)|\boldsymbol{r}|}\)`, R`\(\phi_1 + \frac{\phi_2 - \phi_1}{b - a}(|\boldsymbol{r}| - a)\)`, R`\(\frac{\phi_1 + \phi_2}{2}\)`, R`\(\phi_1\frac{a}{|\boldsymbol{r}|} + \phi_2\frac{|\boldsymbol{r}|}{b}\)`], a: 0, e: R`球対称な調和関数は \(\alpha + \beta/r\) の形。境界条件 \(\alpha + \beta/a = \phi_1\)、\(\alpha + \beta/b = \phi_2\) を解きます。r に比例する2つ目の選択肢は、三次元では調和関数ではありません（一次元なら正しい）。一意性の定理により、これが唯一の解です。`, s: '本書 問10.8.3.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: '調和関数の、ある点での値は、その点を中心とする球面上での平均値に等しい（球面が領域に含まれるとき）。', a: true, e: '平均値の定理です。これから最大値原理と解の一意性が導かれます。', s: '本書 10.8.3節より', lv: 1 },
            { t: 'tf', q: 'ベクトルポテンシャル A は、与えられた磁場 B に対してただ一つに決まる。', a: false, e: '任意のスカラー場 ψ について A + grad ψ も同じ B を与えます（ゲージ変換の自由度）。スカラーポテンシャルが定数の差を除いて一つに決まったのとは大きく違います。', s: '本書 10.8.5節より', lv: 1 },
            { t: 'mc', q: R`本書 問10.8.5.a：\(A_x = \int dz'\,B_y\)、\(A_y = -\int dz'\,B_x\)、\(A_z = 0\) の rot の z 成分を計算するとき、B についてのどの条件を使いますか。`, o: [R`div B = 0（\(\partial_xB_x + \partial_yB_y = -\partial_zB_z\)）`, 'rot B = 0', 'B が一様であること', 'B が z によらないこと'], a: 0, e: R`\((\mathrm{rot}\,\boldsymbol{A})_z = -\int dz'(\partial_xB_x + \partial_yB_y) = \int dz'\,\partial_{z'}B_z = B_z(z) - B_z(z_0)\)。本書は z ≤ z₀ で B = 0 と仮定しているので \(B_z(z_0) = 0\) となり、\(B_z\) が出ます。x, y 成分は微分と積分が打ち消し合ってすぐ出ます。`, s: '本書 問10.8.5.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'mc', q: R`本書 問10.8.5.c（難問）：回路を変形するとき磁場がする仕事 \(W = I\oint_{c_1}d\boldsymbol{\ell}\cdot\boldsymbol{A} - I\oint_{c_2}d\boldsymbol{\ell}\cdot\boldsymbol{A}\) を導く出発点として必要な知識はどれですか。`, o: [R`電流の微小部分 \(Id\boldsymbol{\ell}\) が磁場から受ける力 \(Id\boldsymbol{\ell}\times\boldsymbol{B}\)（とスカラー三重積の公式、ストークスの定理）`, R`点電荷が電場から受ける力 \(q\boldsymbol{E}\) だけ`, 'ガウスの法則だけ', 'ラプラス方程式の解の一意性'], a: 0, e: R`導線の微小部分を δr だけ動かす仕事 \((Id\boldsymbol{\ell}\times\boldsymbol{B})\cdot\delta\boldsymbol{r}\) をスカラー三重積の公式で \(I\boldsymbol{B}\cdot(\delta\boldsymbol{r}\times d\boldsymbol{\ell})\) と書き換えると、回路が掃く微小な面を通る磁束になります。B = rot A とストークスの定理で A の線積分に直せます（本書は「何段階かに分けてじっくり」と注意しています）。`, s: '本書 問10.8.5.c 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
      /* ================= T10.9 ================= */
      {
        id: 'T10.9', title: '極座標表示', pages: '712–730',
        goals: ['極座標の正規直交基底 e_r, e_θ, e_φ を説明できる', 'グラディエント・ダイバージェンス・ラプラシアンの極座標表示を使える', '球対称な関数のラプラシアンを計算できる', '角運動量演算子とラプラシアンの関係、円筒座標の表示を知っている'],
        lessons: [
          { k: 'learn', title: '極座標の基底とグラディエント', items: [
            { p: '位置によって変わる基底', h: R`<p>\(x = r\sin\theta\cos\phi\)、\(y = r\sin\theta\sin\phi\)、\(z = r\cos\theta\)。各点で、r, θ, φ をそれぞれ少し増やしたときに点が動く向きの単位ベクトル</p>
              \[\boldsymbol{e}^{(r)} = (\sin\theta\cos\phi, \sin\theta\sin\phi, \cos\theta),\ \boldsymbol{e}^{(\theta)} = (\cos\theta\cos\phi, \cos\theta\sin\phi, -\sin\theta),\ \boldsymbol{e}^{(\phi)} = (-\sin\phi, \cos\phi, 0)\]
              <p>は正規直交基底になります。ただし<b>場所によって向きが変わる</b>のがデカルト座標との大きな違いです。それぞれの方向に動いたときの距離は Δr、rΔθ、r sin θ Δφ。</p>
              <div class="box key"><span class="tag">グラディエント</span>\[\mathrm{grad}\,\psi = \frac{\partial\psi}{\partial r}\boldsymbol{e}^{(r)} + \frac{1}{r}\frac{\partial\psi}{\partial\theta}\boldsymbol{e}^{(\theta)} + \frac{1}{r\sin\theta}\frac{\partial\psi}{\partial\phi}\boldsymbol{e}^{(\phi)}\]</div>
              <p>微小変化 = 傾き × 移動距離、という意味から直接読み取れます。</p>` },
            { t: 'mc', q: R`\(\psi = r\cos\theta\)（実は z）のグラディエントを極座標表示で求めるとどれですか。`, o: [R`\(\cos\theta\,\boldsymbol{e}^{(r)} - \sin\theta\,\boldsymbol{e}^{(\theta)}\)`, R`\(\cos\theta\,\boldsymbol{e}^{(r)} - r\sin\theta\,\boldsymbol{e}^{(\theta)}\)`, R`\(\boldsymbol{e}^{(r)}\)`, R`\(\cos\theta\,\boldsymbol{e}^{(r)}\)`], a: 0, e: R`\(\partial_r\psi = \cos\theta\)、\(\frac1r\partial_\theta\psi = -\sin\theta\)。上の基底の式に代入すると (0, 0, 1)、つまり grad z = e_z と一致します。1/r を忘れると2つ目のようになってしまいます。`, s: '本書 (10.9.9) より' },
          ] },
          { k: 'learn', title: 'ダイバージェンスとラプラシアン', items: [
            { p: '公式', h: R`<div class="box key"><span class="tag">ダイバージェンス（V = V_r e^(r) + V_θ e^(θ) + V_φ e^(φ)）</span>\[\mathrm{div}\,\boldsymbol{V} = \frac{1}{r^2}\frac{\partial(r^2V_r)}{\partial r} + \frac{1}{r\sin\theta}\frac{\partial(\sin\theta\,V_\theta)}{\partial\theta} + \frac{1}{r\sin\theta}\frac{\partial V_\phi}{\partial\phi}\]</div>
              <p>\(r^2\) や \(\sin\theta\) が「はさまる」のは、極座標で区切った小さな領域が「いびつ」な形をしていて、向かい合う面の面積が違うからです（外側の面ほど大きい）。</p>
              <div class="box key"><span class="tag">ラプラシアン（本書 (10.9.36)）</span>\[\triangle\psi = \frac{1}{r^2}\frac{\partial}{\partial r}\left(r^2\frac{\partial\psi}{\partial r}\right) + \frac{1}{r^2\sin\theta}\frac{\partial}{\partial\theta}\left(\sin\theta\frac{\partial\psi}{\partial\theta}\right) + \frac{1}{(r\sin\theta)^2}\frac{\partial^2\psi}{\partial\phi^2}\]</div>
              <p>角運動量演算子 \(\hat{\boldsymbol{L}} = -i\boldsymbol{r}\times\nabla\) を使うと、\(\triangle = \frac{1}{r^2}\frac{\partial}{\partial r}r^2\frac{\partial}{\partial r} - \frac{\hat{\boldsymbol{L}}^2}{r^2}\) とまとめられ、球対称なポテンシャル中の量子力学で決定的に重要になります。本書は基底ベクトルを微分する別の方法（10.9.5節）も紹介しています。</p>
              <p><b>円筒座標</b>（ρ, φ, z）では \(\triangle = \frac1\rho\frac{\partial}{\partial\rho}\left(\rho\frac{\partial}{\partial\rho}\right) + \frac{1}{\rho^2}\frac{\partial^2}{\partial\phi^2} + \frac{\partial^2}{\partial z^2}\)、\(\mathrm{div}\,\boldsymbol{V} = \frac1\rho\frac{\partial(\rho V_\rho)}{\partial\rho} + \frac1\rho\frac{\partial V_\phi}{\partial\phi} + \frac{\partial V_z}{\partial z}\)（本書 問10.9.6.a）。</p>` },
            { t: 'num', q: R`極座標の公式で \(\triangle(r^2)\) を計算してください。`, a: 6, tol: 0.0001, e: R`\(\frac{1}{r^2}\frac{d}{dr}(r^2 \cdot 2r) = \frac{6r^2}{r^2} = 6\)。デカルト座標で \(\triangle(x^2 + y^2 + z^2) = 6\) と一致します。`, s: '本書 (10.9.36) より' },
            { t: 'mc', q: R`極座標の公式で \(\triangle(1/r)\)（r > 0）を計算するとどうなりますか。`, o: ['0', R`\(2/r^3\)`, R`\(-1/r^3\)`, R`\(1/r^4\)`], a: 0, e: R`\(\frac{d}{dr}(1/r) = -1/r^2\)、\(r^2 \times (-1/r^2) = -1\)、それを微分すると0。問10.8.2.a のデカルト座標での計算よりずっと楽です。`, s: '本書 (10.9.36) より' },
          ] },
          { k: 'practice', title: '極座標表示の練習', items: [
            { t: 'num', q: R`\(\boldsymbol{V} = r^n\boldsymbol{e}^{(r)}\) の div が（原点以外で）0 になる n は？`, a: -2, tol: 0.0001, e: R`\(\frac{1}{r^2}\frac{d}{dr}(r^{n+2}) = (n + 2)r^{n-1}\) が0 になるのは n = −2。逆二乗の場だけがわき出しなしで広がれます（ガウスの法則の背景）。`, s: '本書 (10.9.18) より', lv: 2 },
            { t: 'mc', q: '極座標の基底ベクトル e^(r), e^(θ), e^(φ) について正しいものはどれですか。', o: ['各点で正規直交基底をなすが、その向きは点によって変わる', 'どの点でも同じ向きの定ベクトル', 'e^(r) と e^(θ) は直交しない', '長さが r に比例する'], a: 0, e: 'だから極座標でベクトル場を微分すると、成分の微分だけでなく基底の変化からも項が出ます（10.9.5節の方法はこれを直接扱う）。', s: '本書 10.9.1節より', lv: 1 },
            { t: 'mc', q: R`円筒座標で、z 軸を除いて \(\triangle\log\rho = 0\) となることを確かめる計算として正しいものはどれですか。`, o: [R`\(\frac1\rho\frac{d}{d\rho}\left(\rho\cdot\frac1\rho\right) = \frac1\rho\frac{d}{d\rho}1 = 0\)`, R`\(\frac{d^2}{d\rho^2}\log\rho = -\frac{1}{\rho^2} \ne 0\) なので調和関数ではない`, R`\(\frac{1}{\rho^2}\frac{d}{d\rho}\left(\rho^2\cdot\frac1\rho\right) = \frac{1}{\rho^2}\)`, R`\(\frac1\rho\frac{d}{d\rho}\log\rho = \frac{1}{\rho^2}\)`], a: 0, e: R`円筒座標のラプラシアンの ρ 部分は \(\frac1\rho\partial_\rho(\rho\partial_\rho)\)。2つ目のように単なる二階微分にすると誤り。3つ目は球座標の形を誤って使っています。線電荷の電位 \(a\log\sqrt{x^2 + y^2}\) が調和関数であること（問10.8.2.a）の別証明です。`, s: '本書 問10.9.6.a より（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: R`極座標でのラプラシアンは \(\frac{\partial^2}{\partial r^2} + \frac{\partial^2}{\partial\theta^2} + \frac{\partial^2}{\partial\phi^2}\) である。`, a: false, e: R`r²、sin θ、1/r² などの因子が必要です。たとえば ψ = r² に単純な二階微分を使うと 2 になり、正しい値 6 と合いません。`, s: '本書 (10.9.36)', lv: 1 },
            { t: 'mc', q: R`本書 問10.9.5.a（基底ベクトルを微分する方法）：\(\frac{\partial\boldsymbol{e}^{(r)}}{\partial\theta}\) と \(\frac{\partial\boldsymbol{e}^{(r)}}{\partial\phi}\) の組はどれですか。`, o: [R`\(\boldsymbol{e}^{(\theta)}\) と \(\sin\theta\,\boldsymbol{e}^{(\phi)}\)`, R`0 と 0`, R`\(\boldsymbol{e}^{(\phi)}\) と \(\boldsymbol{e}^{(\theta)}\)`, R`\(-\boldsymbol{e}^{(r)}\) と \(\cos\theta\,\boldsymbol{e}^{(\phi)}\)`], a: 0, e: R`\(\boldsymbol{e}^{(r)} = (\sin\theta\cos\phi, \sin\theta\sin\phi, \cos\theta)\) を成分ごとに微分すれば確かめられます。ナブラを \(\nabla = \boldsymbol{e}^{(r)}\partial_r + \boldsymbol{e}^{(\theta)}\frac1r\partial_\theta + \boldsymbol{e}^{(\phi)}\frac{1}{r\sin\theta}\partial_\phi\) と書き、\(\nabla\cdot\boldsymbol{V}\) で基底ベクトルの微分も忘れずに計算すると、ダイバージェンスの極座標表示が得られます（たとえば \(\boldsymbol{e}^{(\theta)}\cdot\partial_\theta\boldsymbol{e}^{(r)} = 1\) から \(V_r/r\) の項が出る）。`, s: '本書 問10.9.5.a 改題（解答例はAIによる）', lv: 3 },
          ] },
          { k: 'adv', title: '極座標の上級', items: [
            { t: 'order', q: R`本書 問10.9.3.a：ダイバージェンスの極座標表示の第1項 \(\frac{1}{r^2}\partial_r(r^2V_r)\) を導く考え方を、正しい順に並べてください。`, items: ['r, θ, φ をそれぞれ Δr, Δθ, Δφ の幅で区切った小さな領域を考える（体積 ≈ r² sin θ ΔrΔθΔφ）', R`r 方向の内側の面と外側の面の面積は、それぞれ \((r \mp \Delta r/2)^2\sin\theta\,\Delta\theta\Delta\phi\) で異なる`, R`2面からのわき出しの差は \(\frac{\partial}{\partial r}(r^2V_r)\sin\theta\,\Delta r\Delta\theta\Delta\phi\)`, R`体積で割ると \(\frac{1}{r^2}\frac{\partial(r^2V_r)}{\partial r}\)`], e: '「面積が違う面のわき出しの差」が、微分の中に r² がはさまる理由です。θ 方向も同様に sin θ がはさまります。', s: '本書 問10.9.3.a 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
      /* ================= T10.10 ================= */
      {
        id: 'T10.10', title: 'まとめといくつかの便利な公式', pages: '730–741',
        goals: ['場の積分（線・面・体積）と微分（grad・rot・div）の定義と意味をまとめて説明できる', '三つの積分定理の共通の構造を説明できる', '場の積の微分公式・二階微分の公式を使える'],
        lessons: [
          { k: 'learn', title: '全体のまとめ', items: [
            { p: '微分と積分定理', h: R`${T([['微分', '入力 → 出力', '本質（微小図形での関係）', '積分定理'], ['grad φ', 'スカラー → ベクトル', R`\(\phi(\boldsymbol{r} + \Delta\boldsymbol{r}) - \phi(\boldsymbol{r}) \simeq \mathrm{grad}\,\phi\cdot\Delta\boldsymbol{r}\)`, R`\(\int_pd\boldsymbol{\ell}\cdot\mathrm{grad}\,\phi = \phi(\boldsymbol{r}_B) - \phi(\boldsymbol{r}_A)\)`], ['rot V', 'ベクトル → ベクトル', R`\(\oint_cd\boldsymbol{\ell}\cdot\boldsymbol{V} \simeq \Delta\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V}\)`, R`ストークス：\(\int_Sd\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V} = \int_{\partial S}d\boldsymbol{\ell}\cdot\boldsymbol{V}\)`], ['div V', 'ベクトル → スカラー', R`\(\int_Sd\boldsymbol{a}\cdot\boldsymbol{V} \simeq \Delta v\,\mathrm{div}\,\boldsymbol{V}\)`, R`ガウス：\(\int_Ddv\,\mathrm{div}\,\boldsymbol{V} = \int_Sd\boldsymbol{a}\cdot\boldsymbol{V}\)`]], { cap: '場の微分と積分定理' })}
              <p>三つの積分定理はどれも「左辺は場の微分を図形の上で積分、右辺は場そのものを図形の境界で積分」という同じ形です。</p>
              <p class="q-note">本書 p.732 のまとめで再掲されている (10.7.7) は、第3項が \(\partial V_y/\partial z\) と印刷されていますが、本文 p.683 のとおり \(\partial V_z/\partial z\) が正しいと考えられます（このアプリで確認した版のPDFでの話です）。</p>` },
            { p: '便利な公式', h: R`<p>φ, ψ はスカラー場、A, B はベクトル場。</p>
              ${T([['公式', '番号'], [R`\(\mathrm{grad}(\phi\psi) = \phi\,\mathrm{grad}\,\psi + \psi\,\mathrm{grad}\,\phi\)`, '(10.10.1)'], [R`\(\mathrm{rot}(\phi\boldsymbol{A}) = \phi\,\mathrm{rot}\,\boldsymbol{A} - \boldsymbol{A}\times\mathrm{grad}\,\phi\)`, '(10.10.4)'], [R`\(\mathrm{div}(\phi\boldsymbol{A}) = \phi\,\mathrm{div}\,\boldsymbol{A} + \boldsymbol{A}\cdot\mathrm{grad}\,\phi\)`, '(10.10.6)'], [R`\(\mathrm{div}(\boldsymbol{A}\times\boldsymbol{B}) = \boldsymbol{B}\cdot\mathrm{rot}\,\boldsymbol{A} - \boldsymbol{A}\cdot\mathrm{rot}\,\boldsymbol{B}\)`, '(10.10.7)'], [R`\(\mathrm{rot}\,\mathrm{grad} = 0\)、\(\mathrm{div}\,\mathrm{rot} = 0\)`, '(10.4.16)(10.7.11)'], [R`\(\triangle\boldsymbol{A} = \mathrm{grad}\,\mathrm{div}\,\boldsymbol{A} - \mathrm{rot}\,\mathrm{rot}\,\boldsymbol{A}\)`, '(10.8.19)'], [R`\(\triangle(\phi\psi) = \phi\triangle\psi + \psi\triangle\phi + 2\,\mathrm{grad}\,\phi\cdot\mathrm{grad}\,\psi\)`, '(10.10.8)'], [R`\(\triangle f(\phi) = f'(\phi)\triangle\phi + f''(\phi)|\mathrm{grad}\,\phi|^2\)`, '(10.10.9)']], { cap: '場の微分の公式（抜粋）' })}
              <p>本書はこれらを「座標表示して根性で計算すれば確かめられる」とし、証明を読者に勧めています（本書 問10.10.4.a）。grad(A·B) や rot(A×B) のような、(A·grad) を含むややこしい公式もあります。</p>` },
            { t: 'mc', q: '三つの積分定理（グラディエントの積分定理・ストークスの定理・ガウスの定理）に共通する構造はどれですか。', o: ['場の微分をある図形上で積分したものが、場そのものをその図形の境界で積分したものに等しい', 'どれもスカラー場についての定理である', 'どれも体積積分を含む', 'どれも閉じた図形でしか成り立たない'], a: 0, e: R`線（道）の境界は2点、面の境界は閉じた道、領域の境界は閉じた面。一変数の \(\int_a^bf'(x)\,dx = f(b) - f(a)\) の拡張とみることができます。`, s: '本書 10.10.3節より' },
          ] },
          { k: 'practice', title: '公式の練習', items: [
            { t: 'num', q: R`\(\mathrm{div}(\phi\boldsymbol{A})\) の公式を使って、\(\mathrm{div}(|\boldsymbol{r}|^2\boldsymbol{r})\) を r = (1, 2, 2) で計算してください。`, a: 45, tol: 0.0001, e: R`φ = r²、A = r とすると \(r^2 \cdot 3 + \boldsymbol{r}\cdot2\boldsymbol{r} = 5r^2\)。|r|² = 1 + 4 + 4 = 9 なので 45。`, s: '本書 (10.10.6) より', lv: 2 },
            { t: 'mc', q: R`本書 問10.10.4.a より：\(\triangle(\phi\psi)\) はどれですか。`, o: [R`\(\phi\triangle\psi + \psi\triangle\phi + 2\,\mathrm{grad}\,\phi\cdot\mathrm{grad}\,\psi\)`, R`\(\phi\triangle\psi + \psi\triangle\phi\)`, R`\(\triangle\phi\,\triangle\psi\)`, R`\(\phi\triangle\psi - \psi\triangle\phi\)`], a: 0, e: R`各成分で \(\partial_x^2(\phi\psi) = \phi_{xx}\psi + 2\phi_x\psi_x + \phi\psi_{xx}\)。一変数の \((fg)'' = f''g + 2f'g' + fg''\) と同じです。`, s: '本書 (10.10.8)', lv: 1 },
            { t: 'tf', q: R`\(\mathrm{div}(\boldsymbol{A}\times\boldsymbol{B}) = \boldsymbol{B}\cdot\mathrm{rot}\,\boldsymbol{A} - \boldsymbol{A}\cdot\mathrm{rot}\,\boldsymbol{B}\) である。`, a: true, e: R`ナブラで書くと \(\nabla\cdot(\boldsymbol{A}\times\boldsymbol{B})\)。スカラー三重積の巡回性を「微分がどちらに掛かるか」に注意して使うと覚えやすい形です。`, s: '本書 (10.10.7)', lv: 1 },
            { t: 'num', q: R`\(\triangle f(\phi)\) の公式 (10.10.9) で \(f(u) = u^2\)、\(\phi = x + y + z\) とすると、\(\triangle(x + y + z)^2\) は？`, a: 6, tol: 0.0001, e: R`\(f'(\phi)\triangle\phi + f''(\phi)|\mathrm{grad}\,\phi|^2 = 2\phi \cdot 0 + 2 \cdot 3 = 6\)。直接展開しても \(\triangle(x^2 + y^2 + z^2 + 2xy + \cdots) = 6\)。`, s: '本書 (10.10.9) より', lv: 2 },
            { t: 'mc', q: R`\(\mathrm{rot}(\phi\boldsymbol{A})\) はどれですか。`, o: [R`\(\phi\,\mathrm{rot}\,\boldsymbol{A} - \boldsymbol{A}\times\mathrm{grad}\,\phi\)`, R`\(\phi\,\mathrm{rot}\,\boldsymbol{A} + \boldsymbol{A}\times\mathrm{grad}\,\phi\)`, R`\(\phi\,\mathrm{rot}\,\boldsymbol{A}\)`, R`\(\mathrm{grad}\,\phi\times\mathrm{rot}\,\boldsymbol{A}\)`], a: 0, e: R`\(-\boldsymbol{A}\times\mathrm{grad}\,\phi = \mathrm{grad}\,\phi\times\boldsymbol{A}\) とも書けます。外積は順序を変えると符号が変わるので注意。`, s: '本書 (10.10.4)', lv: 1 },
          ] },
        ],
      },
    ],
    formulas: [
      ['点電荷の電場', R`\(\boldsymbol{E} = \frac{q}{4\pi\varepsilon_0}\frac{\boldsymbol{r}}{|\boldsymbol{r}|^3}\)`, ''],
      ['線積分', R`\(\int_pd\boldsymbol{\ell}\cdot\boldsymbol{V} = \lim\sum_i\Delta\boldsymbol{\ell}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\)`, ''],
      ['線積分のパラメター表示', R`\(\int_a^bds\,\frac{d\boldsymbol{\ell}}{ds}\cdot\boldsymbol{V}(\boldsymbol{\ell}(s))\)`, ''],
      ['グラディエント', R`\(\mathrm{grad}\,\phi = \nabla\phi\)、\(\Delta\phi \simeq \mathrm{grad}\,\phi\cdot\Delta\boldsymbol{r}\)`, ''],
      ['グラディエントの積分定理', R`\(\int_pd\boldsymbol{\ell}\cdot\mathrm{grad}\,\phi = \phi(\boldsymbol{r}_B) - \phi(\boldsymbol{r}_A)\)`, '定理 10.2'],
      ['ローテーション', R`\(\mathrm{rot}\,\boldsymbol{V} = \nabla\times\boldsymbol{V}\)`, ''],
      ['面積分', R`\(\int_Sd\boldsymbol{a}\cdot\boldsymbol{V} = \lim\sum_i\Delta\boldsymbol{a}_i\cdot\boldsymbol{V}(\boldsymbol{r}_i)\)`, ''],
      ['ストークスの定理', R`\(\int_Sd\boldsymbol{a}\cdot\mathrm{rot}\,\boldsymbol{V} = \int_{\partial S}d\boldsymbol{\ell}\cdot\boldsymbol{V}\)`, '定理 10.5'],
      ['ダイバージェンス', R`\(\mathrm{div}\,\boldsymbol{V} = \nabla\cdot\boldsymbol{V}\)`, ''],
      ['ガウスの定理', R`\(\int_Ddv\,\mathrm{div}\,\boldsymbol{V} = \int_Sd\boldsymbol{a}\cdot\boldsymbol{V}\)`, '定理 10.10'],
      ['ガウスの法則', R`\(\int_Sd\boldsymbol{a}\cdot\boldsymbol{E} = Q/\varepsilon_0\)、\(\mathrm{div}\,\boldsymbol{E} = \rho/\varepsilon_0\)`, ''],
      ['恒等式', R`\(\mathrm{rot}\,\mathrm{grad} = 0\)、\(\mathrm{div}\,\mathrm{rot} = 0\)`, ''],
      ['ラプラシアン', R`\(\triangle = \partial_x^2 + \partial_y^2 + \partial_z^2 = \mathrm{div}\,\mathrm{grad}\)`, ''],
      ['ベクトルポテンシャル', R`\(\boldsymbol{B} = \mathrm{rot}\,\boldsymbol{A}\)、\(\boldsymbol{A} \to \boldsymbol{A} + \mathrm{grad}\,\psi\)`, 'ゲージ変換'],
      ['極座標のグラディエント', R`\(\partial_r\psi\,\boldsymbol{e}^{(r)} + \frac1r\partial_\theta\psi\,\boldsymbol{e}^{(\theta)} + \frac{1}{r\sin\theta}\partial_\phi\psi\,\boldsymbol{e}^{(\phi)}\)`, ''],
      ['極座標のラプラシアン', R`\(\frac{1}{r^2}\partial_r(r^2\partial_r) + \frac{1}{r^2\sin\theta}\partial_\theta(\sin\theta\,\partial_\theta) + \frac{1}{r^2\sin^2\theta}\partial_\phi^2\)`, ''],
    ],
    terms: [
      ['スカラー場', '空間の各点に数を対応させたもの。温度、電位など。', 'T10.1'],
      ['ベクトル場', '空間の各点にベクトルを対応させたもの。電場、流速など。', 'T10.1'],
      ['線素ベクトル', '道を分割した小さな部分を表すベクトル。', 'T10.2'],
      ['線積分', '道に沿ってベクトル場との内積を足し上げたもの。仕事に相当。', 'T10.2'],
      ['グラディエント', 'スカラー場の最も急に増える向きと傾きを表すベクトル場。', 'T10.3'],
      ['ナブラ', '∇ = (∂/∂x, ∂/∂y, ∂/∂z)。', 'T10.3'],
      ['循環', '閉じた道に沿ったベクトル場の線積分。', 'T10.4'],
      ['ローテーション', '面積あたりの循環を表すベクトル場。rot V = ∇ × V。', 'T10.4'],
      ['面素ベクトル', '大きさが面積、向きが裏から表への法線のベクトル。', 'T10.5'],
      ['面積分', '面を通り抜けるベクトル場の流量の総和。', 'T10.5'],
      ['ストークスの定理', 'rot の面積分＝境界の道に沿った線積分。', 'T10.6'],
      ['ダイバージェンス', '体積あたりのわき出しを表すスカラー場。div V = ∇·V。', 'T10.7'],
      ['ガウスの定理', 'div の体積積分＝表面での面積分。', 'T10.7'],
      ['ガウスの法則', '閉じた面からの電場の流出は内部の電荷の 1/ε₀ 倍。', 'T10.7'],
      ['ラプラシアン', 'div grad。二階偏微分の和。', 'T10.8'],
      ['調和関数', 'ラプラス方程式 △φ = 0 を満たす関数。', 'T10.8'],
      ['ディリクレ問題', '境界での値を指定してラプラス方程式を解く問題。解は一意。', 'T10.8'],
      ['ベクトルポテンシャル', 'B = rot A となるベクトル場 A。', 'T10.8'],
      ['ゲージ変換', 'A を A + grad ψ に置き換えること。B は変わらない。', 'T10.8'],
      ['極座標の基底', 'e^(r), e^(θ), e^(φ)。各点で正規直交だが向きが場所で変わる。', 'T10.9'],
    ],
  });
})();
