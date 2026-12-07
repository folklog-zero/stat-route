/* 田崎『数学』 第9章 多変数関数の微分と積分（予定地）（本書 pp.603–610） */
(function () {
  const R = String.raw, T = FIG.table;

  STAT.addChapter({
    course: 'tsk', no: 9, title: '多変数関数の微分と積分（予定地）',
    intro: '本書でもこの章は「予定地」で、偏微分の基本（9.1節）と、多重積分を逐次積分で書く便利な等式（9.2節）だけが書かれています。ここでもその範囲に絞り、第10章（場の量の微分と積分）に必要な偏微分の計算に慣れることを目標にします。',
    sections: [
      /* ================= T9.1 ================= */
      {
        id: 'T9.1', title: '偏微分', pages: '603–608',
        goals: ['偏微分の定義（他の変数を定数とみなして微分する）を説明できる', '二変数・三変数関数の偏微分を計算できる', '関数の微小変化を偏微分で表す式を使える', 'r = √(x²+y²+z²) の関数の偏微分を f′(r) で表せる'],
        lessons: [
          { k: 'learn', title: '二変数関数と偏微分', items: [
            { p: '偏微分の定義', h: R`<p>二つの実数を入れると一つの実数が返ってくる関数 f(x, y) を二変数関数といいます。グラフは曲面です（経度・緯度に標高を対応させれば地形そのもの）。</p>
              <div class="box def"><span class="tag">偏微分</span>\[\frac{\partial f(x, y)}{\partial x} := \lim_{\Delta x\to0}\frac{f(x + \Delta x, y) - f(x, y)}{\Delta x}\]<p>y を<b>定数とみなして</b> x で微分したもの。y についても同様。</p></div>
              <p>高校で \(\frac{d}{dx}(ax^2 + bx + c) = 2ax + b\) と a, b, c を定数扱いしたのと同じことで、目新しい話ではありません。たとえば \(\frac{\partial}{\partial x}(ax^2y + bxy + cy) = 2axy + by\)。</p>
              <p class="q-note">偏導関数には f′ のような変数名を書かない記法がないので、値を代入するときは \(\left.\frac{\partial f(x, y)}{\partial x}\right|_{x = x_0, y = y_0}\) のような二度手間の書き方をします。∂ は「ディー」「デル」「ラウンド」などと読まれます。</p>` },
            { p: '関数の微小変化', h: R`<p>x と y を両方少しだけ動かすと</p>
              \[f(x + \Delta x, y + \Delta y) - f(x, y) = \frac{\partial f}{\partial x}\Delta x + \frac{\partial f}{\partial y}\Delta y + O(\Delta^2)\]
              <p>（\(O(\Delta^2)\) は \((\Delta x)^2\)、\((\Delta y)^2\)、\(\Delta x\Delta y\) の程度の量）。2つの偏導関数さえ分かれば、<b>任意の方向</b>に動いたときの変化が分かる、というのが要点です。三変数・n 変数でも同じ形：\(\Delta f \simeq \sum_j\frac{\partial f}{\partial x_j}\Delta x_j\)。</p>` },
            { t: 'mc', q: R`\(\frac{\partial}{\partial y}(x^2y^3 + 5x)\) はどれですか。`, o: [R`\(3x^2y^2\)`, R`\(2xy^3 + 5\)`, R`\(3x^2y^2 + 5\)`, R`\(x^2y^3\)`], a: 0, e: 'x を定数とみなすので、5x の微分は0。', s: 'オリジナル' },
            { t: 'expr', q: R`本書 問9.1.1.a 改題：\(f(x, y) = \log\sqrt{x^2 + y^2}\)（本書の (9.1.2) で a = 1）を x で偏微分してください。`, a: 'x/(x^2+y^2)', vars: ['x', 'y'], dom: [0.3, 2.5], lhs: R`\(\frac{\partial f}{\partial x} =\)`, ph: '例：x/(x^2+y^2)', e: R`\(\log\sqrt{x^2 + y^2} = \frac12\log(x^2 + y^2)\) なので \(\frac12\cdot\frac{2x}{x^2 + y^2}\)。y についても同様に \(\frac{y}{x^2 + y^2}\)。二次元の電磁気学で出てくるポテンシャルの形です。`, s: '本書 問9.1.1.a 改題' },
            { t: 'num', q: R`\(f(x, y) = x^2 + 3xy\) について、(x, y) = (1, 2) から (1.01, 1.98) に動いたときの f の変化を、偏微分による近似で求めてください。`, a: 0.02, tol: 0.0001, e: R`\(\partial f/\partial x = 2x + 3y = 8\)、\(\partial f/\partial y = 3x = 3\) なので \(8 \times 0.01 + 3 \times (-0.02) = 0.08 - 0.06 = 0.02\)。正確な変化は 7.0195 − 7 = 0.0195 で、差の 0.0005 が \(O(\Delta^2)\) の部分です。`, s: 'オリジナル' },
          ] },
          { k: 'learn', title: '三変数関数と r の関数', items: [
            { p: '原点からの距離の関数', h: R`<p>三次元では \(r = \sqrt{x^2 + y^2 + z^2}\) の関数が頻繁に出てきます。</p>
              \[\frac{\partial r}{\partial x} = \frac{x}{r}, \qquad \frac{\partial f(r)}{\partial x} = f'(r)\frac{x}{r}\]
              <p>（y, z も同様。合成関数の微分そのもの）。たとえば</p>
              ${T([['関数', '∂/∂x'], [R`\(r\)`, R`\(x/r\)`], [R`\(1/r\)`, R`\(-x/r^3\)`], [R`\(\log r\)`, R`\(x/r^2\)`], [R`\(r^2\)`, R`\(2x\)`]], { cap: 'r の関数の x による偏微分' })}
              <p>1/r は重力や静電気のポテンシャル、\(-x/r^3\) は逆二乗の力の x 成分にあたり、第10章でグラディエントとして整理されます（本書 問9.1.2.a, b）。</p>` },
            { t: 'expr', q: R`本書 問9.1.2.b：\(\frac{1}{\sqrt{x^2 + y^2 + z^2}}\) を z で偏微分してください。`, a: '-z/(x^2+y^2+z^2)^(3/2)', vars: ['x', 'y', 'z'], dom: [0.4, 2], lhs: R`\(\frac{\partial}{\partial z}\frac1r =\)`, ph: '例：-z/(x^2+y^2+z^2)^(3/2)', e: R`\(f(r) = 1/r\)、\(f'(r) = -1/r^2\) なので \(-\frac{1}{r^2}\cdot\frac{z}{r} = -\frac{z}{r^3}\)。`, s: '本書 問9.1.2.b 改題' },
          ] },
          { k: 'practice', title: '偏微分の練習', items: [
            { t: 'mc', q: R`本書 問9.1.1.a 改題：\(g(x, y) = \frac{a}{\sqrt{x^2 + y^2 + b}}\)（a, b は定数）の x による偏微分はどれですか。`, o: [R`\(-\frac{ax}{(x^2 + y^2 + b)^{3/2}}\)`, R`\(\frac{ax}{(x^2 + y^2 + b)^{3/2}}\)`, R`\(-\frac{a}{2(x^2 + y^2 + b)^{3/2}}\)`, R`\(-\frac{2ax}{(x^2 + y^2 + b)^{1/2}}\)`], a: 0, e: R`\((x^2 + y^2 + b)^{-1/2}\) の微分は \(-\frac12(\cdots)^{-3/2} \cdot 2x\)。`, s: '本書 問9.1.1.a 改題', lv: 1 },
            { t: 'expr', q: R`本書 問9.1.2.b：\(\log\sqrt{x^2 + y^2 + z^2}\) を y で偏微分してください。`, a: 'y/(x^2+y^2+z^2)', vars: ['x', 'y', 'z'], dom: [0.4, 2], lhs: R`\(\frac{\partial}{\partial y}\log r =\)`, ph: '例：y/(x^2+y^2+z^2)', e: R`\(f(r) = \log r\)、\(f'(r) = 1/r\) なので \(\frac1r\cdot\frac{y}{r} = \frac{y}{r^2}\)。`, s: '本書 問9.1.2.b 改題', lv: 1 },
            { t: 'mc', q: R`本書 問9.1.2.a：f を一変数関数とするとき、\(\frac{\partial}{\partial x}f\left(\sqrt{x^2 + y^2 + z^2}\right)\) はどれですか。`, o: [R`\(f'(r)\frac{x}{r}\)`, R`\(f'(r)\)`, R`\(f'(x)\frac{x}{r}\)`, R`\(\frac{f(r)}{r}x\)`], a: 0, e: R`合成関数の微分：外側 \(f'(r)\)、内側 \(\partial r/\partial x = x/r\)。`, s: '本書 問9.1.2.a 改題', lv: 1 },
            { t: 'tf', q: R`\(\frac{\partial}{\partial x}(x^2y^2) = 2xy^2 + 2x^2y\) である。`, a: false, e: R`y は定数扱いなので \(2xy^2\) だけ。\(2x^2y\) は y で偏微分したもの。両者の和は「全微分」の係数に相当します。`, s: 'オリジナル', lv: 1 },
          ] },
        ],
      },
      /* ================= T9.2 ================= */
      {
        id: 'T9.2', title: '多変数関数の積分', pages: '608–610',
        goals: ['平面の領域上の積分（多重積分）を逐次積分で書けることを知っている', '三角形の領域で積分の順序を入れ替える等式 (9.2.2) を使える'],
        lessons: [
          { k: 'learn', title: '逐次積分と積分の順序', items: [
            { p: '三角形の領域での積分', h: R`<p>本書ではこの節もまだ「書いていない」ことになっていて、具体的に述べられているのは次の便利な関係だけです。</p>
              <p>直角二等辺三角形の領域 \(T = \{(x, y) \mid 0 \le y \le x \le a\}\) 上の積分 \(I = \int_{(x, y)\in T}dx\,dy\,f(x, y)\) は、二通りの逐次積分で書けます。</p>
              <ul><li>まず x を固定して y を 0 から x まで積分し、次に x を 0 から a まで。</li><li>まず y を固定して x を y から a まで積分し、次に y を 0 から a まで。</li></ul>
              \[\int_0^adx\int_0^xdy\,f(x, y) = \int_0^ady\int_y^adx\,f(x, y)\]
              ${FIG.plot({ fns: [{ f: (x) => x, xr: [0, 1], cls: 'fg-curve' }], shade: [{ f: (x) => x, a: 0, b: 1, cls: 'fg-shade' }], vlines: [{ x: 1, lab: 'x = a' }], xr: [0, 1.25], yr: [0, 1.15], xlab: 'x', ylab: 'y', h: 220, label: '0 ≤ y ≤ x ≤ a の三角形の領域' })}
              <p class="figcap">灰色の三角形（a = 1 として描いた）。縦に切って足すか、横に切って足すかの違いです。</p>
              <p>第4章 4.1.4節でガンマ関数などの議論に使った積分の入れ替えは、これを n 重に拡張したものです。</p>` },
            { t: 'mc', q: R`\(\int_0^adx\int_0^xdy\,g(y)\)（被積分関数が y だけの関数）を、積分の順序を入れ替えて一重積分にするとどれですか。`, o: [R`\(\int_0^ady\,(a - y)g(y)\)`, R`\(\int_0^ady\,y\,g(y)\)`, R`\(a\int_0^ady\,g(y)\)`, R`\(\int_0^ady\,(a + y)g(y)\)`], a: 0, e: R`入れ替えると \(\int_0^ady\int_y^adx\,g(y) = \int_0^ady\,g(y)(a - y)\)。x についての積分が「空回り」して長さ a − y を与えます。`, s: '本書 (9.2.2) より' },
            { t: 'num', q: R`\(\int_0^1dx\int_0^xdy\,6y\) を計算してください。`, a: 1, tol: 0.0001, e: R`内側：\(3x^2\)。外側：\(\int_0^13x^2dx = 1\)。入れ替えると \(\int_0^1dy\,6y(1 - y) = 3 - 2 = 1\) と一致します。`, s: 'オリジナル' },
          ] },
          { k: 'practice', title: '逐次積分の練習', items: [
            { t: 'num', q: R`\(\int_0^2dy\int_y^2dx\,x\) を計算してください。`, a: 2.6667, tol: 0.001, e: R`順序を入れ替えると \(\int_0^2dx\,x\int_0^xdy = \int_0^2x^2dx = 8/3 = 2.6667\)。直接計算しても \(\int_0^2\frac{4 - y^2}{2}dy = 4 - \frac43 = \frac83\)。`, s: 'オリジナル', lv: 1 },
            { t: 'tf', q: R`領域 \(0 \le y \le x \le a\) での積分を「y を先に積分」で書くと、y の範囲は 0 から a である。`, a: false, e: 'x を固定したとき y は 0 から x まで。範囲が x に依存するのが三角形の領域の特徴です。', s: '本書 (9.2.2) より', lv: 1 },
          ] },
        ],
      },
    ],
    formulas: [
      ['偏微分', R`\(\frac{\partial f}{\partial x} = \lim_{\Delta x\to0}\frac{f(x + \Delta x, y) - f(x, y)}{\Delta x}\)`, 'y は定数扱い'],
      ['微小変化', R`\(\Delta f \simeq \sum_j\frac{\partial f}{\partial x_j}\Delta x_j\)`, ''],
      ['r の関数の偏微分', R`\(\frac{\partial f(r)}{\partial x} = f'(r)\frac{x}{r}\)`, R`\(r = \sqrt{x^2 + y^2 + z^2}\)`],
      ['積分の順序交換', R`\(\int_0^adx\int_0^xdy\,f = \int_0^ady\int_y^adx\,f\)`, '三角形の領域'],
    ],
    terms: [
      ['二変数関数', '二つの実数に一つの実数を対応させる関数。グラフは曲面。', 'T9.1'],
      ['偏微分', '他の変数を定数とみなして一つの変数で微分すること。', 'T9.1'],
      ['偏導関数', '偏微分係数を (x, y) の関数とみたもの。', 'T9.1'],
      ['多重積分', '平面や空間の領域の上での積分。', 'T9.2'],
      ['逐次積分', '一変数の積分をくり返して多重積分を計算すること。', 'T9.2'],
    ],
  });
})();
