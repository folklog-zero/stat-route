/* 田崎『数学』 第6章 座標とベクトル（本書 pp.317–370） */
(function () {
  const R = String.raw, T = FIG.table;
  const rot = (th, p) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
  const P0 = [2, 0.6], P1 = rot(Math.PI / 3, P0);

  STAT.addChapter({
    course: 'tsk', no: 6, title: '座標とベクトル',
    intro: '二次元・三次元のデカルト座標と極座標、点の移動・回転と座標変換、d 次元空間、成分を使わないベクトルの定義（和・内積・外積・線形独立と基底）と成分表示、スカラー三重積・ベクトル三重積・レヴィ・チビタ記号、三次元空間の運動（速度・加速度・角運動量・角速度ベクトル）。第7章（行列）と第10章（ベクトル解析）の土台です。',
    sections: [
      /* ================= T6.1 ================= */
      {
        id: 'T6.1', title: '二次元空間の座標', pages: '317–324',
        goals: ['デカルト座標と極座標を相互に変換できる', '点を原点のまわりに回転させる式を使える', '点を動かすことと座標系を取り替えること（座標変換）を区別できる'],
        lessons: [
          { k: 'learn', title: '座標・回転・座標変換', items: [
            { p: 'デカルト座標と極座標', h: R`<p>平面に原点と直交する2本の軸を決めれば、点は実数の組 (x, y) で表せます（<b>デカルト座標</b>）。平面は集合 \(\mathbb{R}^2\) そのものです。二点の距離はピタゴラスの定理で \(\sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}\)。</p>
              <p>同じ点を、原点からの距離 r と x 軸から左回りに測った角度 θ で表すのが<b>極座標</b>です。</p>
              \[x = r\cos\theta,\quad y = r\sin\theta;\qquad r = \sqrt{x^2 + y^2}\]
              <p>θ は 0 ≤ θ < 2π などと範囲を決めて使います。原点では θ が決まらないこと、また \(\theta = \arctan(y/x)\) は x < 0 の側で正しい値を与えないことに注意しましょう。</p>` },
            { p: '点の回転と座標変換', h: R`<p>点 (x, y) を原点のまわりに角度 θ だけ（左回りに）回転させると</p>
              \[x' = x\cos\theta - y\sin\theta,\qquad y' = x\sin\theta + y\cos\theta\]
              <p>極座標で見れば、r はそのままで角度に θ を足しただけ、と考えると導けます。回転しても二点間の距離は変わりません（本書 問6.1.2.a）。</p>
              ${FIG.plot({ fns: [{ f: (x) => (P0[1] / P0[0]) * x, xr: [0, P0[0]], cls: 'fg-c3', dash: 1 }, { f: (x) => (P1[1] / P1[0]) * x, xr: [0, P1[0]], cls: 'fg-c2', dash: 1 }], pts: [[P0[0], P0[1], '(x, y)', 'fg-pt'], [P1[0], P1[1], '(x′, y′)', 'fg-pthl']], xr: [-0.5, 2.8], yr: [-0.3, 2.4], xlab: 'x', ylab: 'y', h: 210, label: '点の回転' })}
              <p class="figcap">点を原点のまわりに θ = π/3 回転させた様子。</p>
              <div class="box warn"><span class="tag">点を動かす ≠ 座標系を取り替える</span><p>点はそのままで<b>座標系の方を</b> θ だけ回転させると、同じ点の新しい座標は、点を −θ 回転させたときの式になります：\(x' = x\cos\theta + y\sin\theta\)、\(y' = -x\sin\theta + y\cos\theta\)。平行移動と回転を組み合わせるときは順序でも結果が変わります（本書 問6.1.3.a）。物理では「対象を動かす」のか「見る側を変える」のかを常に意識する必要があります。</p></div>` },
            { t: 'num', q: R`点 \((1, \sqrt{3})\) の極座標 (r, θ) の θ をラジアンで小数第4位まで求めてください（0 ≤ θ < 2π）。`, a: 1.0472, tol: 0.0001, e: R`r = 2、\(\cos\theta = 1/2\)、\(\sin\theta = \sqrt{3}/2\) から θ = π/3 = 1.0472。`, s: '本書 6.1.1節より' },
            { t: 'mc', q: R`点 (3, 4) を原点のまわりに π/2 だけ（左回りに）回転させた点はどれですか。`, o: ['(−4, 3)', '(4, −3)', '(−3, −4)', '(4, 3)'], a: 0, e: R`\(x' = 3\cos\frac{\pi}{2} - 4\sin\frac{\pi}{2} = -4\)、\(y' = 3\sin\frac{\pi}{2} + 4\cos\frac{\pi}{2} = 3\)。`, s: '本書 (6.1.7) より' },
            { t: 'tf', q: '本書 問6.1.2.a：任意の二点を原点のまわりに同じ角度だけ回転させても、二点間の距離は変わらない。', a: true, e: R`\((a' - c')^2 + (b' - d')^2\) を回転の式で展開すると、\(\cos^2\theta + \sin^2\theta = 1\) によって \((a - c)^2 + (b - d)^2\) に戻ります。`, s: '本書 問6.1.2.a 改題' },
          ] },
          { k: 'practice', title: '二次元座標の練習', items: [
            { t: 'num', q: R`極座標で r = 2、θ = 5π/6 の点の x 座標を小数第4位まで求めてください。`, a: -1.7321, tol: 0.0001, e: R`\(2\cos(5\pi/6) = -\sqrt{3} = -1.7321\)。y 座標は \(2\sin(5\pi/6) = 1\)。`, s: '本書 (6.1.3) より', lv: 1 },
            { t: 'mc', q: R`点 (−1, −1) の極座標の θ（0 ≤ θ < 2π）はどれですか。`, o: [R`\(5\pi/4\)`, R`\(\pi/4\)`, R`\(3\pi/4\)`, R`\(7\pi/4\)`], a: 0, e: R`\(\arctan(y/x) = \arctan 1 = \pi/4\) としてしまうのは誤り。点は第3象限にあるので \(\pi + \pi/4 = 5\pi/4\)。`, s: '本書 6.1.1節より', lv: 1 },
            { t: 'num', q: R`座標系を（点はそのままで）原点のまわりに π/2 だけ回転させます。もとの座標で (1, 0) だった点の、新しい座標系での y′ 座標は？`, a: -1, tol: 0.0001, e: R`座標系を θ 回転させたときは \(y' = -x\sin\theta + y\cos\theta = -1\)。新しい x′ 軸はもとの y 軸の方向なので、点は新しい座標系では (0, −1) に見えます。`, s: '本書 6.1.3節より', lv: 2 },
          ] },
          { k: 'adv', title: '順序の違い', items: [
            { t: 'mc', q: R`本書 問6.1.3.a 改題：(A) 座標系を (a, b) 平行移動してから θ 回転、(B) 座標系を θ 回転してから（新しい軸の方向に）(a, b) 平行移動。同じ点の新しい座標について正しいものはどれですか。`, o: [R`(A) は \(x' = (x - a)\cos\theta + (y - b)\sin\theta\)、(B) は \(x'' = x\cos\theta + y\sin\theta - a\) で、一般には一致しない`, '(A) と (B) はつねに同じ座標になる', 'θ = 0 のときだけ一致しない', '平行移動と回転の順序は座標変換には関係しない'], a: 0, e: R`(A) では先に原点が (a, b) に移り、そこを中心に軸が回る。(B) では先に軸が回り、回った軸に沿って原点が動く。θ = 0 か (a, b) = (0, 0) なら一致しますが、一般には違います。回転と平行移動は「交換しない」操作です。`, s: '本書 問6.1.3.a 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
      /* ================= T6.2 ================= */
      {
        id: 'T6.2', title: '三次元空間の座標', pages: '324–333',
        goals: ['右手系のデカルト座標と三次元の極座標（球座標）を相互に変換できる', '高次元の空間を座標を使って調べる考え方を説明できる'],
        lessons: [
          { k: 'learn', title: '三次元の座標と d 次元空間', items: [
            { p: '右手系と三次元極座標', h: R`<p>三次元空間は \(\mathbb{R}^3\)。x, y, z 軸は、右手の親指・人差し指・中指の向きに合わせるのが約束です（<b>右手系</b>）。x 軸から y 軸へ右ネジを回すと z 軸の方向に進む、と言っても同じです。この約束は後で外積の向きを決めるときに効いてきます。</p>
              <div class="box key"><span class="tag">三次元極座標（本書 (6.2.5)）</span>\[x = r\sin\theta\cos\varphi,\quad y = r\sin\theta\sin\varphi,\quad z = r\cos\theta\]<p>r ≥ 0 は原点からの距離、θ（0 ≤ θ ≤ π）は z 軸から測った角度、φ（0 ≤ φ < 2π）は xy 平面に射影した点の方位角。地球でいえば、θ が北極から測った「余緯度」、φ が経度です。</p></div>
              <p>三次元でも、平行移動・回転・座標変換の考え方は二次元と同じです。ただし回転には回転軸の指定が必要で、ずっと複雑になります（7.2.3節の回転行列）。</p>` },
            { p: 'd 次元の空間', h: R`<p>d 個の実数の組の集合 \(\mathbb{R}^d\) に、ピタゴラスの定理の d 次元版で距離を入れたものが d 次元ユークリッド空間です。直感で思い描けなくても、座標を使えば正確に調べられます。</p>
              <ul><li>四次元の<b>超立方体</b> 0 ≤ x, y, z, w ≤ 1 の、x = 0 などとおいた「超面」は三次元の立方体で、全部で8個ある。隣り合う超面は正方形で接している。</li><li>四次元の<b>超球面</b> \(x^2 + y^2 + z^2 + w^2 = 1\) の上に住んでいれば、自分の近くは三次元空間のように見える（トポロジーでは三次元球面と呼ぶ）。</li><li>d 次元の極座標は、θ_d, θ_{d−1}, … と角度を一つずつ決めていく形で作れる（三次元での θ と φ の役割の違いがはっきりする）。</li></ul>
              <p class="q-note">特殊相対論の四次元時空は、ここでのユークリッド空間とは距離の入れ方が違う、と本書は注意しています。</p>` },
            { t: 'num', q: R`点 \((1, 1, \sqrt{2})\) の三次元極座標の θ（z 軸からの角度）を小数第4位まで求めてください。`, a: 0.7854, tol: 0.0001, e: R`r = 2、\(\cos\theta = z/r = \sqrt{2}/2\) から θ = π/4。φ も π/4 です。`, s: '本書 (6.2.5) より' },
            { t: 'num', q: '四次元の超立方体（一辺1）の頂点の数は？', a: 16, tol: 0.001, e: R`各座標が0か1かで \(2^4 = 16\)。超面（三次元の立方体）は 2 × 4 = 8 個、辺は 32 本あります。`, s: '本書 6.2.4節より（頂点の数はオリジナル）' },
          ] },
          { k: 'practice', title: '三次元座標の練習', items: [
            { t: 'num', q: R`三次元極座標で r = 4、θ = π/3、φ = π/2 の点の z 座標は？`, a: 2, tol: 0.0001, e: R`\(z = r\cos\theta = 4 \times \frac12 = 2\)。x = 0、\(y = 4\sin\frac{\pi}{3} = 2\sqrt{3}\)。`, s: '本書 (6.2.5)', lv: 1 },
            { t: 'num', q: R`四次元空間の点 (1, 1, 1, 1) と原点の距離は？`, a: 2, tol: 0.0001, e: R`\(\sqrt{1 + 1 + 1 + 1} = 2\)。`, s: '本書 (6.2.14)', lv: 1 },
            { t: 'mc', q: '三次元極座標の θ と φ について正しいものはどれですか。', o: ['θ は 0 から π、φ は 0 から 2π の範囲をとる', 'θ も φ も 0 から 2π の範囲をとる', 'θ は xy 平面内の角度、φ は z 軸からの角度', 'θ と φ は入れ替えても同じ点を表す'], a: 0, e: 'θ は z 軸から測るので、北極（0）から南極（π）までで十分。φ は経度にあたり、一周（2π）分が必要です。', s: '本書 6.2.2節より', lv: 1 },
          ] },
        ],
      },
      /* ================= T6.3 ================= */
      {
        id: 'T6.3', title: '三次元空間のベクトル', pages: '333–362',
        goals: ['成分を使わずにベクトルの和・定数倍・内積・外積を定義し、その性質を説明できる', '線形独立と基底の意味を説明できる', '成分表示で内積・外積・角度を計算できる', 'スカラー三重積・ベクトル三重積・レヴィ・チビタ記号を使える'],
        lessons: [
          { k: 'learn', title: '矢印としてのベクトルと内積', items: [
            { p: 'ベクトルとは', h: R`<p>本書は 6.3.1–6.3.4 節で、<b>成分を一切使わずに</b>ベクトルを扱います。ベクトルは向きと長さをもつ「矢印」で、平行移動して重なるものは同じベクトルとみなします。和は矢印のつなぎ合わせ、実数倍は長さの伸縮（負なら向きの反転）。長さを |a|、長さ0のものをゼロベクトル 0 と書きます。</p>
              <p>座標系を決めずに定義しておくのが大切です。物理法則は、私たちが勝手に選ぶ座標系とは無関係に成り立つはずだからです。</p>` },
            { p: '内積', h: R`<div class="box def"><span class="tag">内積</span>\[\boldsymbol{a}\cdot\boldsymbol{b} = |\boldsymbol{a}|\,|\boldsymbol{b}|\cos\theta\]<p>θ は a と b のなす角（0 ≤ θ ≤ π）。結果はベクトルではなく数（スカラー）。</p></div>
              <ul><li>\(\boldsymbol{a}\cdot\boldsymbol{a} = |\boldsymbol{a}|^2\)、\(\boldsymbol{a}\cdot\boldsymbol{b} = \boldsymbol{b}\cdot\boldsymbol{a}\)、線形性 \(\boldsymbol{a}\cdot(\beta\boldsymbol{b} + \gamma\boldsymbol{c}) = \beta\,\boldsymbol{a}\cdot\boldsymbol{b} + \gamma\,\boldsymbol{a}\cdot\boldsymbol{c}\)。</li><li>a・b = 0 は「直交する」こと（どちらかがゼロベクトルの場合も含めて）。</li><li>コーシー＝シュワルツの不等式 \(|\boldsymbol{a}\cdot\boldsymbol{b}| \le |\boldsymbol{a}|\,|\boldsymbol{b}|\)。</li><li>単位ベクトル e との内積 a・e は、a の e 方向への<b>正射影</b>の長さ（符号つき）。力のする仕事 F・Δr はこの典型例。</li></ul>` },
            { t: 'num', q: R`|a| = 3、|b| = 4 で、a と b のなす角が π/3 のとき、a・b は？`, a: 6, tol: 0.0001, e: R`\(3 \times 4 \times \cos\frac{\pi}{3} = 6\)。`, s: '本書 (6.3.12) より' },
            { t: 'num', q: R`|a| = 3、|b| = 4、a・b = 6 のとき、|a + b| を小数第3位まで求めてください。`, a: 6.083, tol: 0.0006, h: R`\(|\boldsymbol{a} + \boldsymbol{b}|^2 = (\boldsymbol{a} + \boldsymbol{b})\cdot(\boldsymbol{a} + \boldsymbol{b})\)`, e: R`\(9 + 2 \times 6 + 16 = 37\)、\(\sqrt{37} = 6.083\)。内積の線形性を使えば、成分なしで計算できます（余弦定理そのもの）。`, s: 'オリジナル' },
          ] },
          { k: 'learn', title: '外積', items: [
            { p: '外積（ベクトル積）', h: R`<div class="box def"><span class="tag">外積 a × b</span><ul><li>大きさ：\(|\boldsymbol{a}|\,|\boldsymbol{b}|\sin\theta\)（a と b が張る平行四辺形の面積）</li><li>向き：a にも b にも垂直で、a から b へ右ネジを回したときに進む方向</li></ul></div>
              <ul><li>反交換：\(\boldsymbol{a}\times\boldsymbol{b} = -\boldsymbol{b}\times\boldsymbol{a}\)、とくに \(\boldsymbol{a}\times\boldsymbol{a} = \boldsymbol{0}\)。</li><li>線形性：\(\boldsymbol{a}\times(\beta\boldsymbol{b} + \gamma\boldsymbol{c}) = \beta\,\boldsymbol{a}\times\boldsymbol{b} + \gamma\,\boldsymbol{a}\times\boldsymbol{c}\)。</li><li>結合法則は成り立たない：\(\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c}) \ne (\boldsymbol{a}\times\boldsymbol{b})\times\boldsymbol{c}\)（一般に）。</li></ul>
              <p>外積の向きは「右ネジの規則」という私たちの約束で決まっています。外積は三次元に特有の演算で、たとえば角運動量 \(\boldsymbol{J} = m\boldsymbol{r}\times\boldsymbol{v}\) やローレンツ力 \(q\boldsymbol{v}\times\boldsymbol{B}\) に現れます。</p>` },
            { t: 'mc', q: R`\(\boldsymbol{a}\times\boldsymbol{b}\) について正しくないものはどれですか。`, o: [R`\(\boldsymbol{a}\times\boldsymbol{b} = \boldsymbol{b}\times\boldsymbol{a}\)`, R`\(\boldsymbol{a}\times\boldsymbol{b}\) は a にも b にも垂直`, R`\(|\boldsymbol{a}\times\boldsymbol{b}|\) は a と b が張る平行四辺形の面積`, R`\(\boldsymbol{a}\times\boldsymbol{a} = \boldsymbol{0}\)`], a: 0, e: '外積は反交換で、順序を入れ替えると符号が変わります。', s: '本書 6.3.3節より' },
            { t: 'num', q: R`|a| = 2、|b| = 5、なす角 π/6 のとき、\(|\boldsymbol{a}\times\boldsymbol{b}|\) は？`, a: 5, tol: 0.0001, e: R`\(2 \times 5 \times \sin\frac{\pi}{6} = 5\)。`, s: '本書 6.3.3節より' },
          ] },
          { k: 'learn', title: '基底と成分表示', items: [
            { p: '線形独立と基底', h: R`<p>ベクトル a₁, …, aₙ が<b>線形独立</b>とは、\(\alpha_1\boldsymbol{a}_1 + \cdots + \alpha_n\boldsymbol{a}_n = \boldsymbol{0}\) となるのが \(\alpha_1 = \cdots = \alpha_n = 0\) のときだけ、ということ。三次元空間では線形独立なベクトルは最大3本で、3本の線形独立なベクトルがあれば、どんなベクトルもそれらの和で一通りに書けます（定理 6.5）。この3本を<b>基底</b>といいます。</p>
              <p>とくに、互いに直交する単位ベクトル \(\boldsymbol{e}_x, \boldsymbol{e}_y, \boldsymbol{e}_z\)（<b>正規直交基底</b>）を座標軸の向きにとると、\(\boldsymbol{a} = a_x\boldsymbol{e}_x + a_y\boldsymbol{e}_y + a_z\boldsymbol{e}_z\)、\(a_x = \boldsymbol{a}\cdot\boldsymbol{e}_x\) などと書けます。これが<b>成分表示</b> \(\boldsymbol{a} = (a_x, a_y, a_z)\) です。</p>` },
            { p: '成分での計算', h: R`<div class="box key"><span class="tag">成分表示の公式</span>\[\boldsymbol{a}\cdot\boldsymbol{b} = a_xb_x + a_yb_y + a_zb_z, \qquad |\boldsymbol{a}| = \sqrt{a_x^2 + a_y^2 + a_z^2}\]\[\boldsymbol{a}\times\boldsymbol{b} = (a_yb_z - a_zb_y,\ a_zb_x - a_xb_z,\ a_xb_y - a_yb_x)\]</div>
              <p>外積の公式は、\(\boldsymbol{e}_x\times\boldsymbol{e}_y = \boldsymbol{e}_z\)、\(\boldsymbol{e}_y\times\boldsymbol{e}_z = \boldsymbol{e}_x\)、\(\boldsymbol{e}_z\times\boldsymbol{e}_x = \boldsymbol{e}_y\)（x → y → z → x の順まわり）と線形性から出ます。成分表示を使うと、線形性などの証明は一瞬で終わる一方、コーシー＝シュワルツの不等式のように特に簡単にならないものもある、と本書。</p>` },
            { t: 'num', q: R`本書 問6.3.5.a 改題：\(\boldsymbol{a} = (2, 0, 0)\)、\(\boldsymbol{b} = (\sqrt{3}, 1, 0)\) のなす角をラジアンで小数第4位まで求めてください。`, a: 0.5236, tol: 0.0001, e: R`|a| = |b| = 2、\(\boldsymbol{a}\cdot\boldsymbol{b} = 2\sqrt{3}\) なので \(\cos\theta = \sqrt{3}/2\)、θ = π/6。同じ問いの \(\boldsymbol{c} = (-1, \sqrt{3}, 0)\) とは、b と c が π/2、c と a が 2π/3。`, s: '本書 問6.3.5.a 改題' },
            { t: 'mc', q: R`\((1, 2, 3)\times(4, 5, 6)\) はどれですか。`, o: ['(−3, 6, −3)', '(3, −6, 3)', '(4, 10, 18)', '(−3, −6, −3)'], a: 0, e: R`\((2 \cdot 6 - 3 \cdot 5,\ 3 \cdot 4 - 1 \cdot 6,\ 1 \cdot 5 - 2 \cdot 4) = (-3, 6, -3)\)。もとの2つのベクトルとの内積がどちらも0になることで検算できます。`, s: '本書 (6.3.72) より' },
          ] },
          { k: 'learn', title: '三重積とレヴィ・チビタ記号', items: [
            { p: 'スカラー三重積とベクトル三重積', h: R`<p><b>スカラー三重積</b> \([\boldsymbol{a}, \boldsymbol{b}, \boldsymbol{c}] := \boldsymbol{a}\cdot(\boldsymbol{b}\times\boldsymbol{c})\) は、a, b, c が張る平行六面体の（符号つきの）体積です。巡回的に入れ替えても値は同じ、2つを入れ替えると符号が変わり、3本が線形独立でないとき（同一平面上にあるとき）ちょうど0になります。</p>
              <div class="box key"><span class="tag">ベクトル三重積（本書 (6.3.81)）</span>\[\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c}) = \boldsymbol{b}(\boldsymbol{a}\cdot\boldsymbol{c}) - \boldsymbol{c}(\boldsymbol{a}\cdot\boldsymbol{b})\]</div>
              <p>物理の現場で「忘れた頃に」現れる重要な関係です。多くの本は成分でひたすら計算して示すが、「おもしろい関係にはおもしろい導出があるはず」との信念から、本書は成分を使わない図形的な導出を示しています（成分での計算も練習として勧めている）。</p>` },
            { p: 'レヴィ・チビタの記号', h: R`<p>成分の番号を 1, 2, 3 として、</p>
              \[\epsilon_{i,j,k} = \begin{cases} 1 & (i,j,k) = (1,2,3), (2,3,1), (3,1,2) \\ -1 & (i,j,k) = (3,2,1), (2,1,3), (1,3,2) \\ 0 & \text{それ以外（同じ添え字を含む）} \end{cases}\]
              <p>と定義すると、\(\boldsymbol{a}\cdot\boldsymbol{b} = \sum_i a_ib_i\)、\((\boldsymbol{a}\times\boldsymbol{b})_i = \sum_{j,k}\epsilon_{i,j,k}a_jb_k\)、\([\boldsymbol{a}, \boldsymbol{b}, \boldsymbol{c}] = \sum_{i,j,k}\epsilon_{i,j,k}a_ib_jc_k\)。ベクトル三重積の公式も、添え字の和の計算だけで「自動的に」出てきます。7.4節のディターミナント（行列式）でも使う記号です。</p>
              <div class="box key"><span class="tag">座標変換とベクトル（6.3.7節）</span><p>座標系を取り替えると、ベクトルの成分は変わります。平行移動では成分は変わらず、回転では点の座標と同じ規則で変わる。一方、内積のようなスカラーは座標系によらない。ベクトルの成分は「ただの数」だが、スカラーではない、という区別が要点です。</p></div>` },
            { t: 'num', q: R`\(\boldsymbol{a} = (1, 0, 0)\)、\(\boldsymbol{b} = (1, 2, 0)\)、\(\boldsymbol{c} = (1, 1, 3)\) が張る平行六面体の体積は？`, a: 6, tol: 0.0001, e: R`\(\boldsymbol{b}\times\boldsymbol{c} = (6, -3, -1)\)、\(\boldsymbol{a}\cdot(\boldsymbol{b}\times\boldsymbol{c}) = 6\)。`, s: '本書 (6.3.78) より' },
            { t: 'num', q: R`レヴィ・チビタの記号 \(\epsilon_{1,3,2}\) の値は？`, a: -1, tol: 0.0001, e: '(1, 2, 3) の2と3を入れ替えた並びなので −1。', s: '本書 (6.3.94)' },
          ] },
          { k: 'practice', title: 'ベクトル計算の練習', items: [
            { t: 'num', q: R`本書 問6.3.5.b：(1, 1, 0) と (0, 1, 1) のなす角をラジアンで小数第4位まで求めてください。`, a: 1.0472, tol: 0.0001, e: R`どちらも長さ \(\sqrt{2}\)、内積1なので \(\cos\theta = 1/2\)、θ = π/3。3本のどの組も同じで、正四面体の辺の方向と関係しています。`, s: '本書 問6.3.5.b 改題', lv: 1 },
            { t: 'num', q: R`本書 問6.3.5.c：\(\boldsymbol{a} = (x, 3, -1)\)、\(\boldsymbol{b} = (5, y, 1)\)、\(\boldsymbol{c} = (0, -7, z)\) が互いに直交するとき、x は？`, a: 2, tol: 0.0001, h: 'c・a = 0 から z、b・c = 0 から y が先に決まる。', e: R`c・a = −21 − z = 0 で z = −21、b・c = −7y + z = 0 で y = −3、a・b = 5x + 3y − 1 = 0 で x = 2。`, s: '本書 問6.3.5.c 改題', lv: 2 },
            { t: 'mc', q: R`本書 問6.3.5.d：磁場 B = (0, 0, B) の中で速度 \(\boldsymbol{v} = (v_x, v_y, v_z)\) の電荷 q の粒子に働くローレンツ力 \(\boldsymbol{F} = q\boldsymbol{v}\times\boldsymbol{B}\) はどれですか。`, o: [R`\(qB(v_y, -v_x, 0)\)`, R`\(qB(-v_y, v_x, 0)\)`, R`\(qB(v_x, v_y, 0)\)`, R`\(qB(0, 0, v_z)\)`], a: 0, e: R`\((v_yB - v_z \cdot 0,\ v_z \cdot 0 - v_xB,\ v_x \cdot 0 - v_y \cdot 0)\)。力は磁場にも速度にも垂直なので仕事をせず、粒子は xy 平面内で円運動します。`, s: '本書 問6.3.5.d 改題', lv: 2 },
            { t: 'num', q: R`\(|\boldsymbol{a}| = 2\)、\(|\boldsymbol{b}| = 3\)、\(\boldsymbol{a}\cdot\boldsymbol{b} = 3\) のとき \(|\boldsymbol{a}\times\boldsymbol{b}|^2\) は？`, a: 27, tol: 0.0001, h: R`\(|\boldsymbol{a}\times\boldsymbol{b}|^2 + (\boldsymbol{a}\cdot\boldsymbol{b})^2 = |\boldsymbol{a}|^2|\boldsymbol{b}|^2\)`, e: R`\(\sin^2\theta + \cos^2\theta = 1\) から \(36 - 9 = 27\)。`, s: 'オリジナル', lv: 2 },
            { t: 'tf', q: R`3つのベクトルのスカラー三重積が0なら、3つのベクトルは線形独立ではない。`, a: true, e: '体積0は、3本が同一平面上にある（線形従属）ことを意味します。逆も成り立ちます。', s: '本書 6.3.6節より', lv: 1 },
            { t: 'mc', q: R`ベクトル三重積の公式 \(\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c})\) はどれですか。`, o: [R`\(\boldsymbol{b}(\boldsymbol{a}\cdot\boldsymbol{c}) - \boldsymbol{c}(\boldsymbol{a}\cdot\boldsymbol{b})\)`, R`\(\boldsymbol{c}(\boldsymbol{a}\cdot\boldsymbol{b}) - \boldsymbol{b}(\boldsymbol{a}\cdot\boldsymbol{c})\)`, R`\(\boldsymbol{a}(\boldsymbol{b}\cdot\boldsymbol{c})\)`, R`\((\boldsymbol{a}\times\boldsymbol{b})\times\boldsymbol{c}\)`], a: 0, e: '「バック・キャブ（BAC − CAB）」という覚え方が有名です。結果は b と c の張る平面内のベクトルになります。', s: '本書 (6.3.81)', lv: 1 },
          ] },
          { k: 'adv', title: '直交基底を作る', items: [
            { t: 'mc', q: R`本書 問6.3.5.e：\(\boldsymbol{e}^{(1)} = \frac{1}{\sqrt{3}}(1, 1, 1)\)、\(\boldsymbol{e}^{(2)} = \frac{1}{\sqrt{2}}(1, -1, 0)\) の両方に直交する単位ベクトル \(\boldsymbol{e}^{(3)} = \boldsymbol{e}^{(1)}\times\boldsymbol{e}^{(2)}\) はどれですか。`, o: [R`\(\frac{1}{\sqrt{6}}(1, 1, -2)\)`, R`\(\frac{1}{\sqrt{6}}(-1, -1, 2)\)`, R`\(\frac{1}{\sqrt{6}}(1, -2, 1)\)`, R`\(\frac{1}{\sqrt{2}}(1, 1, 0)\)`], a: 0, e: R`\((1, 1, 1)\times(1, -1, 0) = (0 + 1,\ 1 - 0,\ -1 - 1) = (1, 1, -2)\)、長さ \(\sqrt{6}\) で割る。単位ベクトル同士が直交していれば外積も単位ベクトルです。符号を逆にしたものも直交する単位ベクトルですが、\(\boldsymbol{e}^{(1)}\times\boldsymbol{e}^{(2)}\) はこちらで、3本は右手系をなします。`, s: '本書 問6.3.5.e 改題', lv: 2 },
            { t: 'mc', q: R`\(\boldsymbol{a} = (1, 1, 0)\)、\(\boldsymbol{b} = (0, 1, 0)\)、\(\boldsymbol{c} = (0, 0, 1)\) のとき \(\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c})\) はどれですか。`, o: ['(0, 0, −1)', '(0, 0, 1)', '(1, 0, 0)', '(0, 0, 0)'], a: 0, e: R`公式で \(\boldsymbol{b}(\boldsymbol{a}\cdot\boldsymbol{c}) - \boldsymbol{c}(\boldsymbol{a}\cdot\boldsymbol{b}) = \boldsymbol{b} \cdot 0 - \boldsymbol{c} \cdot 1 = (0, 0, -1)\)。直接計算すると \(\boldsymbol{b}\times\boldsymbol{c} = (1, 0, 0)\)、\((1, 1, 0)\times(1, 0, 0) = (0, 0, -1)\) で一致します。`, s: '本書 (6.3.81) の確認（オリジナル）', lv: 2 },
            { t: 'order', q: R`レヴィ・チビタ記号でベクトル三重積の i 成分を計算する流れを、正しい順に並べてください。`, items: [R`\((\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c}))_i = \sum_{j,k,\ell,m}\epsilon_{i,j,k}\epsilon_{k,\ell,m}a_jb_\ell c_m\)`, R`j, k を固定すると、寄与するのは (ℓ, m) = (i, j) か (j, i) のときだけで、積 εε はそれぞれ 1 と −1`, R`\(\sum_{j \ne i}(a_jb_ic_j - a_jb_jc_i)\) となる`, R`0 = \(a_ib_ic_i - a_ib_ic_i\) を足して和を j 全体に広げ、\(b_i(\boldsymbol{a}\cdot\boldsymbol{c}) - c_i(\boldsymbol{a}\cdot\boldsymbol{b})\)`], e: '「直感はわかないけれど」公式が自動的に出てくる、と本書。添え字の計算に慣れる練習になります。', s: '本書 (6.3.97)–(6.3.98)', lv: 3 },
          ] },
        ],
      },
      /* ================= T6.4 ================= */
      {
        id: 'T6.4', title: '三次元空間の中の運動', pages: '362–370',
        goals: ['位置ベクトルから速度・加速度ベクトルを定義できる', '中心力のもとで角運動量が保存することを示せる', '角速度ベクトルと剛体上の点の速度の関係を説明できる'],
        lessons: [
          { k: 'learn', title: '速度・加速度・角速度', items: [
            { p: '点粒子の運動', h: R`<p>位置ベクトル r(t) の変化 Δr を時間差で割って極限をとれば速度ベクトル \(\boldsymbol{v}(t) = \dot{\boldsymbol{r}}(t)\)、もう一度微分すれば加速度ベクトル \(\boldsymbol{a}(t) = \ddot{\boldsymbol{r}}(t)\)。成分ごとに微分すればよく、運動方程式は \(m\ddot{\boldsymbol{r}} = \boldsymbol{F}\)。</p>
              <p>内積や外積の微分も積の微分と同じ形です：\(\frac{d}{dt}(\boldsymbol{a}\cdot\boldsymbol{b}) = \dot{\boldsymbol{a}}\cdot\boldsymbol{b} + \boldsymbol{a}\cdot\dot{\boldsymbol{b}}\)、\(\frac{d}{dt}(\boldsymbol{a}\times\boldsymbol{b}) = \dot{\boldsymbol{a}}\times\boldsymbol{b} + \boldsymbol{a}\times\dot{\boldsymbol{b}}\)（外積は順序を保つこと）。</p>
              <p><b>角運動量</b> \(\boldsymbol{J} = m\boldsymbol{r}\times\boldsymbol{v}\)（本書 問6.4.1.a）：\(\dot{\boldsymbol{J}} = m\boldsymbol{v}\times\boldsymbol{v} + \boldsymbol{r}\times\boldsymbol{F} = \boldsymbol{r}\times\boldsymbol{F}\)。力が原点を向く（r に平行な）中心力なら \(\dot{\boldsymbol{J}} = \boldsymbol{0}\)、つまり角運動量は保存します。</p>` },
            { p: '回転と角速度ベクトル', h: R`<p>剛体の回転は、角速度 ω、回転軸の向き、まわる向きの3つの情報で決まり、これを1つの<b>角速度ベクトル</b> Ω（回転軸に平行、右ネジの向き、大きさ ω）で表せます。軸上の点 r₀ をとると、剛体上の位置 r の点の速度は</p>
              \[\boldsymbol{v} = \boldsymbol{\Omega}\times(\boldsymbol{r} - \boldsymbol{r}_0)\]
              <div class="box warn"><span class="tag">回転は本当は矢印ではない</span><p>二次元では回転の「軸」は一点、四次元では動かない部分は平面になる。回転をベクトルで表せるのは三次元だけの特殊事情で、速度や加速度のように何次元でもベクトルであるものとは「一ひねり」違う、と本書は注意しています。</p></div>
              <p class="q-note">本書 問6.4.1.b は、三次元極座標の各方向の単位ベクトル \(\boldsymbol{e}^{(r)}, \boldsymbol{e}^{(\theta)}, \boldsymbol{e}^{(\varphi)}\) が正規直交基底をなすことを確かめる問題です。第10章の極座標表示につながります。</p>` },
            { t: 'mc', q: R`本書 問6.4.1.a：角運動量 \(\boldsymbol{J} = m\boldsymbol{r}\times\boldsymbol{v}\) が保存するのはどんなときですか。`, o: ['力がつねに r に平行（原点を向く、または原点から離れる向き）のとき', '力がつねに v に平行なとき', '力の大きさが一定のとき', '力がつねに0でないとき'], a: 0, e: R`\(\dot{\boldsymbol{J}} = \boldsymbol{r}\times\boldsymbol{F}\) で、平行なベクトルの外積は0。万有引力やクーロン力がこの場合で、惑星の運動が平面内に限られることも分かります。`, s: '本書 問6.4.1.a 改題' },
            { t: 'mc', q: R`角速度ベクトル \(\boldsymbol{\Omega} = (0, 0, 2)\) で z 軸のまわりに回る剛体の、位置 (1, 0, 0) の点の速度はどれですか。`, o: ['(0, 2, 0)', '(0, −2, 0)', '(2, 0, 0)', '(0, 0, 2)'], a: 0, e: R`\((0, 0, 2)\times(1, 0, 0) = (0 \cdot 0 - 2 \cdot 0,\ 2 \cdot 1 - 0 \cdot 0,\ 0) = (0, 2, 0)\)。z 軸の正の側から見て左回りに回っています。`, s: '本書 (6.4.15) の応用' },
          ] },
          { k: 'practice', title: '運動の練習', items: [
            { t: 'mc', q: R`三次元極座標の動径方向の単位ベクトル \(\boldsymbol{e}^{(r)}\) はどれですか（本書 問6.4.1.b）。`, o: [R`\((\sin\theta\cos\varphi, \sin\theta\sin\varphi, \cos\theta)\)`, R`\((\cos\theta\cos\varphi, \cos\theta\sin\varphi, -\sin\theta)\)`, R`\((-\sin\varphi, \cos\varphi, 0)\)`, R`\((\cos\varphi, \sin\varphi, 0)\)`], a: 0, e: R`r を r で偏微分したもの。2つ目が \(\boldsymbol{e}^{(\theta)}\)、3つ目が \(\boldsymbol{e}^{(\varphi)}\) で、3本は互いに直交する単位ベクトルです。`, s: '本書 問6.4.1.b 改題', lv: 2 },
            { t: 'num', q: R`等速円運動 \(\boldsymbol{r}(t) = (R\cos\omega t, R\sin\omega t, 0)\) で R = 2、ω = 3 のとき、加速度の大きさ \(|\ddot{\boldsymbol{r}}|\) は？`, a: 18, tol: 0.0001, e: R`\(\ddot{\boldsymbol{r}} = -\omega^2\boldsymbol{r}\) なので大きさは \(R\omega^2 = 18\)。向きは中心向き（向心加速度）。`, s: 'オリジナル', lv: 1 },
            { t: 'tf', q: R`\(\dfrac{d}{dt}(\boldsymbol{a}\times\boldsymbol{b}) = \dot{\boldsymbol{a}}\times\boldsymbol{b} + \boldsymbol{a}\times\dot{\boldsymbol{b}}\) が成り立つ。`, a: true, e: '成分で書けば普通の積の微分の組み合わせです。ただし外積の順序を入れ替えてはいけません。', s: '本書 6.4.1節より', lv: 1 },
          ] },
        ],
      },
    ],
    formulas: [
      ['極座標（2次元）', R`\(x = r\cos\theta,\ y = r\sin\theta\)`, ''],
      ['回転', R`\(x' = x\cos\theta - y\sin\theta,\ y' = x\sin\theta + y\cos\theta\)`, ''],
      ['極座標（3次元）', R`\((r\sin\theta\cos\varphi, r\sin\theta\sin\varphi, r\cos\theta)\)`, ''],
      ['内積', R`\(\boldsymbol{a}\cdot\boldsymbol{b} = |\boldsymbol{a}||\boldsymbol{b}|\cos\theta = \sum_i a_ib_i\)`, ''],
      ['外積', R`\((\boldsymbol{a}\times\boldsymbol{b})_i = \sum_{j,k}\epsilon_{i,j,k}a_jb_k\)`, ''],
      ['ベクトル三重積', R`\(\boldsymbol{a}\times(\boldsymbol{b}\times\boldsymbol{c}) = \boldsymbol{b}(\boldsymbol{a}\cdot\boldsymbol{c}) - \boldsymbol{c}(\boldsymbol{a}\cdot\boldsymbol{b})\)`, ''],
      ['角速度', R`\(\boldsymbol{v} = \boldsymbol{\Omega}\times(\boldsymbol{r} - \boldsymbol{r}_0)\)`, ''],
    ],
    terms: [
      ['デカルト座標', '直交する座標軸で点を実数の組で表す方法。', 'T6.1'],
      ['極座標', '原点からの距離と角度で点を表す方法。', 'T6.1'],
      ['右手系', 'x, y, z 軸を右手の親指・人差し指・中指の向きにとる約束。', 'T6.2'],
      ['内積', '|a||b|cos θ。正射影や仕事の計算に使う。', 'T6.3'],
      ['外積', '大きさ |a||b|sin θ、両方に垂直で右ネジの向きのベクトル。', 'T6.3'],
      ['線形独立', '係数がすべて0のときしか和が0にならないこと。', 'T6.3'],
      ['正規直交基底', '互いに直交する単位ベクトルの組。', 'T6.3'],
      ['スカラー三重積', 'a・(b × c)。平行六面体の符号つき体積。', 'T6.3'],
      ['レヴィ・チビタの記号', '添え字の並びの偶奇で ±1、重複で0をとる記号 ε。', 'T6.3'],
      ['角運動量', 'J = m r × v。中心力のもとで保存する。', 'T6.4'],
      ['角速度ベクトル', '回転軸の向き・回る向き・角速度をまとめたベクトル Ω。', 'T6.4'],
    ],
  });
})();
