/* 数学の学び直し 第14章 積分法（数Ⅲ） */
(function () {
  const R = String.raw, T = FIG.table;

  STAT.addChapter({
    course: 're', no: 14, title: '積分法',
    intro: '第10章の積分を、eˣ・1/x・三角関数まで広げ、置換積分と部分積分という2つの道具を身につけます。最後に面積・体積・区分求積法、そして無限の範囲の積分（広義積分）を使って、連続な確率分布の確率・平均・分散を計算します。統計の「確率密度関数」を自分で扱えるようになるのがこの章の目標です。',
    sections: [
      /* ================= R14.1 ================= */
      {
        id: 'R14.1', title: 'いろいろな関数の積分と置換積分',
        goals: ['xʳ・1/x・eˣ・sin x・cos x の不定積分を求められる', 'f(ax + b) の形の積分ができる', '置換積分（g′(x) が掛かっている形）ができる', '∫ g′/g dx = ln|g| を使える'],
        uses: '正規分布・指数分布の計算、累積分布関数。',
        lessons: [
          { k: 'learn', title: '基本の不定積分', items: [
            { p: '微分の表を逆に読む', h: R`<div class="box key"><span class="tag">基本の不定積分（C は積分定数）</span>
              \[\int x^r\,dx = \frac{x^{r+1}}{r + 1} + C \ (r \ne -1), \qquad \int \frac1x\,dx = \ln|x| + C\]
              \[\int e^x\,dx = e^x + C, \qquad \int \sin x\,dx = -\cos x + C, \qquad \int \cos x\,dx = \sin x + C\]</div>
              <ul><li>r = −1 のときだけ公式が使えない（0で割る）ので、そこに ln が入ってくる。</li><li>\(\int \sqrt x\,dx = \int x^{\frac12}dx = \frac23x^{\frac32} + C\)。</li><li>\(\int f(ax + b)\,dx = \frac1a F(ax + b) + C\)（F は f の不定積分）：\(\int e^{2x}dx = \frac12e^{2x} + C\)、\(\int \cos3x\,dx = \frac13\sin3x + C\)。</li></ul>
              <p>答えは微分して元に戻るかで必ず確かめられます。</p>` },
            { t: 'expr', q: R`\(\int \left(e^x + \frac1x\right)dx\)（x > 0）を求めてください（積分定数は省略してかまいません）。`, a: 'e^x + ln(x)', c: 1, ph: '例：e^x + x^2', e: R`\(e^x + \ln x + C\)。`, lv: 1 },
          ] },
          { k: 'learn', title: '置換積分', items: [
            { p: '合成関数の微分を逆に使う', h: R`<p>\(\{F(g(x))\}' = f(g(x))\,g'(x)\) を逆に読むと、</p>
              <div class="box key"><span class="tag">置換積分</span>\[\int f(g(x))\,g'(x)\,dx = \int f(u)\,du \qquad (u = g(x))\]</div>
              <p>「中身 u の微分 \(g'(x)\) が掛かっていれば、u を1つの文字として積分できる」ということです。\(du = g'(x)\,dx\) と書くと覚えやすい。</p>
              <ul><li>\(\int 2x(x^2 + 1)^3dx\)：\(u = x^2 + 1\)、\(du = 2x\,dx\) で \(\int u^3du = \frac{u^4}{4} = \frac{(x^2 + 1)^4}{4} + C\)。</li><li>\(\int xe^{-\frac{x^2}{2}}dx = -e^{-\frac{x^2}{2}} + C\)（\(u = -\frac{x^2}{2}\)、\(du = -x\,dx\)）。正規分布の計算で何度も出てきます。</li><li>\(\int \frac{g'(x)}{g(x)}dx = \ln|g(x)| + C\)：\(\int \frac{2x}{x^2 + 1}dx = \ln(x^2 + 1) + C\)。</li></ul>` },
            { t: 'expr', q: R`\(\int 3x^2(x^3 + 1)^2\,dx\) を求めてください（積分定数は省略してかまいません）。`, a: '(x^3 + 1)^3/3', c: 1, ph: '例：(x^2 + 1)^4/4', e: R`\(u = x^3 + 1\)、\(du = 3x^2dx\) で \(\int u^2du = \frac{u^3}{3}\)。`, lv: 2 },
          ] },
          { k: 'practice', title: '不定積分の練習', items: [
            { t: 'expr', q: R`\(\int \left(3x^2 - \frac2x\right)dx\)（x > 0）を求めてください。`, a: 'x^3 - 2ln(x)', c: 1, ph: '例：x^2 + ln(x)', e: R`\(x^3 - 2\ln x + C\)。`, lv: 1 },
            { t: 'expr', q: R`\(\int e^{2x}\,dx\) を求めてください。`, a: 'e^(2x)/2', c: 1, ph: '例：e^(3x)/3', e: R`微分すると中身の微分2が出るので、\(\frac12\) を掛けておく。`, lv: 1 },
            { t: 'expr', q: R`\(\int \sqrt x\,dx\) を求めてください。`, a: '(2/3)x^(3/2)', c: 1, ph: '例：(1/2)x^(1/2)', e: R`\(\frac{x^{\frac32}}{\frac32} = \frac23x\sqrt x\)。`, lv: 1 },
            { t: 'expr', q: R`\(\int \cos 3x\,dx\) を求めてください。`, a: 'sin(3x)/3', c: 1, ph: '例：sin(2x)/2', e: R`\(\frac13\sin3x + C\)。`, lv: 1 },
            { t: 'expr', q: R`\(\int \frac{2x}{x^2 + 1}\,dx\) を求めてください。`, a: 'ln(x^2 + 1)', c: 1, ph: '例：ln(x + 1)', e: R`分子が分母の微分になっている形：\(\ln(x^2 + 1) + C\)。`, lv: 2 },
            { t: 'expr', q: R`\(\int xe^{x^2}\,dx\) を求めてください。`, a: 'e^(x^2)/2', c: 1, ph: '例：e^(x^2)', e: R`\(u = x^2\)、\(du = 2x\,dx\) なので \(\frac12\int e^udu\)。`, lv: 2 },
            { t: 'expr', q: R`\(\int (2x + 1)^4\,dx\) を求めてください。`, a: '(2x + 1)^5/10', c: 1, ph: '例：(3x + 1)^4/12', e: R`\(\frac{(2x + 1)^5}{5} \times \frac12\)。`, lv: 2 },
            { fb: 1, t: 'expr', q: R`\(\int 4x^3\,dx\) を求めてください。`, a: 'x^4', c: 1, ph: '例：x^3', e: R`\(\frac{4x^4}{4}\)。`, lv: 1 },
            { fb: 1, t: 'expr', q: R`\(\int e^x\,dx\) を求めてください。`, a: 'e^x', c: 1, ph: '例：e^x + x', e: R`\(e^x\) は微分しても積分しても変わらない。`, lv: 1 },
          ] },
          { k: 'adv', title: '形を見抜く', items: [
            { t: 'expr', q: R`\(\int \tan x\,dx\)（\(0 < x < \frac{\pi}{2}\)）を求めてください。ヒント：\(\tan x = \frac{\sin x}{\cos x}\)。`, a: '-ln(cos(x))', c: 1, dom: [0.1, 1.3], ph: '例：ln(sin(x))', e: R`分子 sin x は分母 cos x の微分の −1 倍：\(-\ln(\cos x) + C\)。`, lv: 3 },
            { t: 'expr', q: R`第11章の部分分数分解 \(\frac{1}{x(x + 1)} = \frac1x - \frac{1}{x + 1}\) を使って、\(\int \frac{1}{x(x + 1)}\,dx\)（x > 0）を求めてください。`, a: 'ln(x) - ln(x + 1)', c: 1, ph: '例：ln(x) + ln(x + 2)', e: R`\(\ln x - \ln(x + 1) + C = \ln\frac{x}{x + 1} + C\)。分数式の積分では、部分分数に分けるのが定番です。`, lv: 2 },
            { t: 'num', q: R`\(\int_0^{\infty}xe^{-\frac{x^2}{2}}dx = \left[-e^{-\frac{x^2}{2}}\right]_0^{\infty}\) の値は？`, a: 1, tol: 0.0001, e: R`x → ∞ で \(e^{-\frac{x^2}{2}} \to 0\) なので \(0 - (-1) = 1\)。正規分布の「平均からのずれの絶対値の期待値」などの計算に出てきます（∞ までの積分は R14.3 で）。`, lv: 3 },
          ] },
        ],
      },
      /* ================= R14.2 ================= */
      {
        id: 'R14.2', title: '部分積分と定積分の計算',
        goals: ['部分積分で x eˣ・ln x・x sin x などを積分できる', '定積分で置換するとき、積分区間も変えられる', '偶関数・奇関数の性質で計算を省ける', '置換・部分積分を使って定積分の値を求められる'],
        uses: '期待値・分散の計算（x × 密度 の積分）。',
        lessons: [
          { k: 'learn', title: '部分積分', items: [
            { p: '積の微分を逆に使う', h: R`<p>積の微分 \((fg)' = f'g + fg'\) の両辺を積分して移項すると</p>
              <div class="box key"><span class="tag">部分積分</span>\[\int fg'\,dx = fg - \int f'g\,dx\]<p class="q-note">f, g はどちらも x の関数です（\(f = f(x)\)、\(g' = g'(x)\)）。</p></div>
              <p>「微分すると簡単になるもの」を f、「積分できるもの」を g′ に選びます。</p>
              <ul><li>\(\int xe^x dx\)：f = x、g′ = eˣ。\(xe^x - \int e^xdx = (x - 1)e^x + C\)。</li><li>\(\int \ln x\,dx\)：f = ln x、g′ = 1 と見る。\(x\ln x - \int x \cdot \frac1x dx = x\ln x - x + C\)。</li><li>\(\int x\cos x\,dx = x\sin x - \int \sin x\,dx = x\sin x + \cos x + C\)。</li></ul>` },
            { t: 'expr', q: R`\(\int xe^x\,dx\) を求めてください（積分定数は省略してかまいません）。`, a: '(x - 1)e^x', c: 1, ph: '例：(x + 1)e^x', e: R`\(xe^x - e^x\)。微分すると \(e^x + xe^x - e^x = xe^x\) に戻ります。`, lv: 1 },
          ] },
          { k: 'learn', title: '定積分の工夫', items: [
            { p: '区間の置き換えと対称性', h: R`<ul><li><b>定積分の置換</b>：u = g(x) とおいたら、積分区間も u の値に変える。\(\int_0^1 2x(x^2 + 1)^3dx\) は u = x² + 1 で x: 0 → 1 が u: 1 → 2 になり、\(\int_1^2 u^3du = \left[\frac{u^4}{4}\right]_1^2 = \frac{15}{4}\)。</li><li><b>部分積分の定積分</b>：\(\int_a^b fg'dx = \Big[fg\Big]_a^b - \int_a^b f'g\,dx\)。</li><li><b>偶関数</b>（f(−x) = f(x)、y 軸対称）なら \(\int_{-a}^{a} f\,dx = 2\int_0^a f\,dx\)。</li><li><b>奇関数</b>（f(−x) = −f(x)、原点対称）なら \(\int_{-a}^{a} f\,dx = 0\)。</li></ul>
              <p>例：\(\int_0^{\pi}\sin x\,dx = \Big[-\cos x\Big]_0^{\pi} = 1 - (-1) = 2\)。</p>
              <p><b>統計とのつながり</b>：左右対称な分布の平均が中心になるのは、\(\int_{-a}^{a} x f(x)\,dx\)（f は偶関数）の中身が奇関数で0になるからです。</p>` },
            { t: 'num', q: R`\(\int_0^{\frac{\pi}{2}}\cos x\,dx\) は？`, a: 1, tol: 0.0001, e: R`\(\Big[\sin x\Big]_0^{\frac\pi2} = 1 - 0\)。`, lv: 1 },
          ] },
          { k: 'practice', title: '定積分の計算練習', items: [
            { t: 'num', q: R`\(\int_1^e \ln x\,dx\) は？`, a: 1, tol: 0.0001, e: R`\(\Big[x\ln x - x\Big]_1^e = (e - e) - (0 - 1) = 1\)。`, lv: 2 },
            { t: 'num', q: R`\(\int_0^1 e^{2x}\,dx\) を小数第3位まで求めてください。`, a: (Math.E ** 2 - 1) / 2, tol: 0.0006, e: R`\(\left[\frac12e^{2x}\right]_0^1 = \frac{e^2 - 1}{2} \approx 3.195\)。`, lv: 1 },
            { t: 'num', q: R`\(\int_0^2 xe^{-x}\,dx\) を小数第3位まで求めてください。`, a: 1 - 3 * Math.exp(-2), tol: 0.0006, e: R`部分積分で \(\int xe^{-x}dx = -(x + 1)e^{-x}\)。\(-3e^{-2} + 1 \approx 0.594\)。`, lv: 2 },
            { t: 'num', q: R`\(\int_{-2}^{2} x^3\,dx\) は？`, a: 0, tol: 0.0001, e: R`\(x^3\) は奇関数なので、左右で打ち消し合って0。`, lv: 1 },
            { t: 'num', q: R`\(\int_{-1}^{1}(x^2 + x)\,dx\) を小数第3位まで求めてください。`, a: 2 / 3, tol: 0.0006, e: R`x の部分は奇関数で0、\(x^2\) は偶関数で \(2\int_0^1x^2dx = \frac23\)。`, lv: 2 },
            { t: 'num', q: R`\(\int_1^4 \frac{1}{\sqrt x}\,dx\) は？`, a: 2, tol: 0.0001, e: R`\(\Big[2\sqrt x\Big]_1^4 = 4 - 2\)。`, lv: 2 },
            { t: 'num', q: R`\(\int_0^1 \frac{2x}{x^2 + 1}\,dx\) を小数第4位まで求めてください。`, a: Math.LN2, tol: 0.00006, e: R`\(\Big[\ln(x^2 + 1)\Big]_0^1 = \ln 2 \approx 0.6931\)。`, lv: 2 },
            { fb: 1, t: 'num', q: R`\(\int_0^1 e^x\,dx\) を小数第3位まで求めてください。`, a: Math.E - 1, tol: 0.0006, e: R`\(e - 1 \approx 1.718\)。`, lv: 1 },
            { fb: 1, t: 'num', q: R`\(\int_1^2 \frac1x\,dx\) を小数第3位まで求めてください。`, a: Math.LN2, tol: 0.0006, e: R`\(\ln 2 - \ln 1 \approx 0.693\)。`, lv: 1 },
          ] },
          { k: 'adv', title: '部分積分を使いこなす', items: [
            { t: 'num', q: R`\(\int_0^{\pi} x\sin x\,dx\) を小数第3位まで求めてください。`, a: Math.PI, tol: 0.0006, e: R`\(\int x\sin x\,dx = -x\cos x + \sin x\)。\([\cdots]_0^{\pi} = \pi\)。`, lv: 2 },
            { t: 'num', q: R`\(\int_0^1 xe^x\,dx\) は？`, a: 1, tol: 0.0001, e: R`\(\Big[(x - 1)e^x\Big]_0^1 = 0 - (-1) = 1\)。`, lv: 2 },
            { t: 'tf', q: R`密度関数 f(x) が y 軸について対称（f(−x) = f(x)）で、平均が存在するなら、平均 \(\int_{-\infty}^{\infty} xf(x)\,dx\) は0である。`, a: true, e: R`\(xf(x)\) は奇関数になるので、正の側と負の側が打ち消し合います。標準正規分布の平均が0なのはこのためです。`, lv: 2 },
          ] },
        ],
      },
      /* ================= R14.3 ================= */
      {
        id: 'R14.3', title: '積分の応用（面積・体積・確率）',
        goals: ['曲線で囲まれた面積と、回転体の体積を求められる', '区分求積法（和の極限 = 定積分）が分かる', '広義積分（∞ までの積分）を計算できる', '確率密度関数から確率・平均・分散を計算できる'],
        uses: '連続型確率分布（一様分布・指数分布・正規分布）、累積分布関数。',
        lessons: [
          { k: 'learn', title: '面積・体積・区分求積法', items: [
            { p: '和の極限としての積分', h: R`<p>区間 [0, 1] を n 等分し、幅 \(\frac1n\)、高さ \(f\left(\frac kn\right)\) の細い長方形を並べると、面積の合計は \(\frac1n\sum_{k=1}^{n} f\left(\frac kn\right)\)。n → ∞ でこれが曲線の下の面積に近づきます。</p>
              <div class="box key"><span class="tag">区分求積法</span>\[\lim_{n \to \infty}\frac1n\sum_{k=1}^{n} f\!\left(\frac kn\right) = \int_0^1 f(x)\,dx\]</div>
              <p>例：\(\lim \frac1n\sum\left(\frac kn\right)^2 = \int_0^1x^2dx = \frac13\)。積分記号 ∫ は和の S を縦に伸ばしたもので、「細かく分けて足す」という意味です。</p>
              <ul><li><b>面積</b>：2曲線の間は \(\int_a^b(\text{上} - \text{下})\,dx\)。</li><li><b>回転体の体積</b>：y = f(x) を x 軸のまわりに回すと、断面は半径 |f(x)| の円なので \(V = \pi\int_a^b \{f(x)\}^2dx\)。</li></ul>` },
            { t: 'num', q: R`\(\lim_{n \to \infty}\frac1n\sum_{k=1}^{n}\left(\frac kn\right)^2\) を小数第3位まで求めてください。`, a: 1 / 3, tol: 0.0006, e: R`\(\int_0^1x^2dx = \frac13\)。第8章の \(\sum k^2\) の公式を使って直接計算しても \(\frac{(n + 1)(2n + 1)}{6n^2} \to \frac13\)。`, lv: 2 },
          ] },
          { k: 'learn', title: '広義積分と確率密度', items: [
            { p: '∞ までの積分', h: R`<p>\(\int_0^{\infty}f(x)\,dx = \lim_{b \to \infty}\int_0^b f(x)\,dx\) と決めます（<b>広義積分</b>）。</p>
              <p>例：\(\int_0^{\infty}e^{-x}dx = \lim_{b \to \infty}(1 - e^{-b}) = 1\)。無限に長い範囲でも、面積は有限になりえます。</p>
              ${FIG.plot({ fns: [{ f: (x) => 0.5 * Math.exp(-0.5 * x), cls: 'fg-curve', lab: 'f(x) = 0.5e^(−0.5x)', labx: 1.2, laby: 0.42, anchor: 'start' }], xr: [0, 8], yr: [0, 0.55], xlab: 'x', ylab: '密度', shade: [{ f: (x) => 0.5 * Math.exp(-0.5 * x), a: 2, b: 8 }], vlines: [{ x: 2, lab: 'x = 2' }], label: '指数分布の密度と確率' })}
              <div class="box key"><span class="tag">確率密度関数 f(x)</span>\[f(x) \ge 0, \qquad \int_{-\infty}^{\infty}f(x)\,dx = 1, \qquad P(a \le X \le b) = \int_a^bf(x)\,dx\]
              \[E[X] = \int xf(x)\,dx, \qquad V[X] = \int (x - \mu)^2f(x)\,dx = E[X^2] - \mu^2\]</div>
              <ul><li><b>指数分布</b>（待ち時間のモデル）：\(f(x) = \lambda e^{-\lambda x}\)（x ≥ 0）。\(P(X > t) = e^{-\lambda t}\)、平均 \(\frac1\lambda\)。図は λ = 0.5 で、色の部分が \(P(X > 2) = e^{-1} \approx 0.368\)。</li><li><b>累積分布関数</b> \(F(x) = P(X \le x) = \int_{-\infty}^{x}f(t)\,dt\)。微分すると密度に戻る：\(F'(x) = f(x)\)。</li><li>正規分布の \(\int_{-\infty}^{\infty}e^{-\frac{x^2}{2}}dx = \sqrt{2\pi}\) は、高校の範囲では計算できない有名な積分で、だから正規分布の確率は表やソフトで求めます。</li></ul>` },
            { t: 'num', q: R`λ = 0.5 の指数分布で、\(P(X > 2) = \int_2^{\infty}0.5e^{-0.5x}dx\) を小数第3位まで求めてください。`, a: Math.exp(-1), tol: 0.0006, e: R`\(\Big[-e^{-0.5x}\Big]_2^{\infty} = 0 + e^{-1} \approx 0.368\)。`, lv: 2 },
          ] },
          { k: 'practice', title: '積分の応用の練習', items: [
            { t: 'num', q: R`曲線 \(y = e^x\)、x 軸、直線 x = 0、x = 1 で囲まれた部分の面積を小数第3位まで求めてください。`, a: Math.E - 1, tol: 0.0006, e: R`\(\int_0^1e^xdx = e - 1\)。`, lv: 1 },
            { t: 'num', q: R`曲線 \(y = \frac1x\)、x 軸、直線 x = 1、x = e で囲まれた部分の面積は？`, a: 1, tol: 0.0001, e: R`\(\Big[\ln x\Big]_1^e = 1\)。`, lv: 1 },
            { t: 'num', q: R`曲線 \(y = \sqrt x\)（0 ≤ x ≤ 4）を x 軸のまわりに1回転させてできる立体の体積は、π の何倍ですか。`, a: 8, tol: 0.0001, u: '倍', e: R`\(\pi\int_0^4(\sqrt x)^2dx = \pi\int_0^4x\,dx = 8\pi\)。`, lv: 2 },
            { t: 'num', q: R`半円 \(y = \sqrt{9 - x^2}\) を x 軸のまわりに回転させた球の体積 \(\pi\int_{-3}^{3}(9 - x^2)\,dx\) は、π の何倍ですか。`, a: 36, tol: 0.0001, u: '倍', e: R`\(\pi\left[9x - \frac{x^3}{3}\right]_{-3}^{3} = \pi(18 + 18) = 36\pi\)。球の公式 \(\frac43\pi r^3\) と一致します。`, lv: 2 },
            { t: 'num', q: R`\(\int_1^{\infty}\frac{1}{x^2}\,dx\) は？`, a: 1, tol: 0.0001, e: R`\(\left[-\frac1x\right]_1^{b} = 1 - \frac1b \to 1\)。`, lv: 2 },
            { t: 'num', q: R`λ = 2 の指数分布 \(f(x) = 2e^{-2x}\)（x ≥ 0）の平均 \(\int_0^{\infty}x \cdot 2e^{-2x}dx\) は？`, a: 0.5, tol: 0.0001, e: R`部分積分で \(\frac1\lambda = \frac12\)。1時間に平均2回来るバスの待ち時間は平均30分、という意味です。`, lv: 3 },
            { t: 'num', q: R`\(\lim_{n \to \infty}\frac1n\sum_{k=1}^{n}e^{\frac kn}\) を小数第3位まで求めてください。`, a: Math.E - 1, tol: 0.0006, e: R`区分求積法で \(\int_0^1e^xdx = e - 1\)。`, lv: 2 },
            { fb: 1, t: 'num', q: R`\(\int_0^{\infty}e^{-x}\,dx\) は？`, a: 1, tol: 0.0001, e: R`\(1 - e^{-b} \to 1\)。`, lv: 1 },
            { fb: 1, t: 'num', q: '底面の半径2、高さ3の円柱の体積は π の何倍ですか。', a: 12, tol: 0.0001, u: '倍', e: R`\(\pi \times 2^2 \times 3\)。回転体の体積の式で、高さ一定の y = 2 を回したものと同じです。`, lv: 1 },
          ] },
          { k: 'adv', title: '確率分布を積分で調べる', items: [
            { t: 'num', q: R`λ = 1 の指数分布の中央値 m（\(P(X > m) = e^{-m} = \frac12\) となる m）を小数第4位まで求めてください。`, a: Math.LN2, tol: 0.00006, e: R`\(m = \ln 2 \approx 0.693\)。平均1より小さく、右に長いすその分布では「平均 > 中央値」になります（第7章）。`, lv: 2 },
            { t: 'num', q: R`確率密度関数が \(f(x) = 3x^2\)（0 ≤ x ≤ 1）の確率変数 X について、\(P(X \le 0.5)\) は？`, a: 0.125, tol: 0.0001, e: R`\(F(x) = x^3\) なので \(0.5^3\)。`, lv: 2 },
            { t: 'num', q: R`0 から 1 の一様分布（f(x) = 1）の分散 \(E[X^2] - (E[X])^2\) を小数第4位まで求めてください。`, a: 1 / 12, tol: 0.00006, e: R`\(E[X] = \int_0^1x\,dx = \frac12\)、\(E[X^2] = \int_0^1x^2dx = \frac13\)。\(\frac13 - \frac14 = \frac{1}{12} \approx 0.0833\)。`, lv: 3 },
            { t: 'tf', q: R`\(\int_1^{\infty}\frac1x\,dx\) は有限の値に収束する。`, a: false, e: R`\(\Big[\ln x\Big]_1^b = \ln b \to \infty\)。\(\frac{1}{x^2}\) は収束するのに \(\frac1x\) は発散する、という差は、無限級数（調和級数）のときと同じです。`, lv: 2 },
          ] },
        ],
      },
    ],
    formulas: [
      ['基本の積分', R`\(\int x^rdx = \frac{x^{r+1}}{r + 1}\)、\(\int\frac1xdx = \ln|x|\)、\(\int e^xdx = e^x\)`, ''],
      ['三角関数の積分', R`\(\int\sin x\,dx = -\cos x\)、\(\int\cos x\,dx = \sin x\)`, ''],
      ['置換積分', R`\(\int f(g(x))g'(x)\,dx = \int f(u)\,du\)`, ''],
      ['対数型', R`\(\int\frac{g'(x)}{g(x)}dx = \ln|g(x)|\)`, ''],
      ['部分積分', R`\(\int fg'\,dx = fg - \int f'g\,dx\)`, ''],
      ['区分求積法', R`\(\lim\frac1n\sum f\left(\frac kn\right) = \int_0^1f(x)\,dx\)`, ''],
      ['回転体の体積', R`\(V = \pi\int_a^b\{f(x)\}^2dx\)`, ''],
      ['確率密度', R`\(P(a \le X \le b) = \int_a^bf(x)\,dx\)、\(E[X] = \int xf(x)\,dx\)`, ''],
    ],
    terms: [
      ['置換積分', '中身を1つの文字に置き換えて積分する方法。', 'R14.1'],
      ['部分積分', '積の微分を逆に使う積分の方法。', 'R14.2'],
      ['偶関数・奇関数', 'f(−x) = f(x)／f(−x) = −f(x) となる関数。', 'R14.2'],
      ['区分求積法', '細い長方形の面積の和の極限として積分を求める方法。', 'R14.3'],
      ['広義積分', '∞ までの範囲などを極限で定める積分。', 'R14.3'],
      ['確率密度関数', '積分（面積）が確率になる関数。', 'R14.3'],
      ['累積分布関数', 'F(x) = P(X ≤ x)。微分すると密度。', 'R14.3'],
      ['指数分布', '密度 λe^(−λx) の分布。待ち時間のモデル。', 'R14.3'],
    ],
  });
})();
