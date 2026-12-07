/* 田崎『数学』 第7章 行列とベクトル（本書 pp.371–552） */
(function () {
  const R = String.raw, T = FIG.table;
  const pm = (s) => '\\begin{pmatrix}' + s.replace(/ \\(?!\\) /g, ' \\\\ ') + '\\end{pmatrix}';
  const M = (s) => '\\(' + pm(s) + '\\)';

  STAT.addChapter({
    course: 'tsk', no: 7, title: '行列とベクトル',
    intro: '複素数を成分にもつ d 次元のベクトルと内積、行列の演算・交換子・特別な行列・トレース、ディターミナント（置換とパリティー、性質、計算法）、逆行列と連立一次方程式、固有値と対角化（エルミート行列・実対称行列・二次形式・主成分分析・特異値分解）、ペロン・フロベニウスの定理とマルコフ連鎖・ページランク、行列の指数関数と連続時間のマルコフ連鎖。いわゆる線形代数の内容を、本書の順序でまとめています。7.6.6節以降と7.7節は本書でも「上級」扱いです。',
    sections: [
      /* ================= T7.1 ================= */
      {
        id: 'T7.1', title: '代数ベクトルの基本', pages: '371–387',
        goals: ['複素数を成分にもつ列ベクトル・行ベクトルの演算ができる', '線形独立の定義を使って判定できる', '複素ベクトルの内積を正しく（一つ目の成分の複素共役をとって）計算できる', '正規直交基底による展開係数を内積で求められる'],
        lessons: [
          { k: 'learn', title: 'ベクトルと線形独立', items: [
            { p: '代数ベクトル', h: R`<p>第6章の「矢印」（幾何ベクトル）から離れ、d 個の数を縦に並べたもの</p>\[\boldsymbol{a} = \begin{pmatrix} a_1 \\ \vdots \\ a_d \end{pmatrix}\]<p>を d 次元の<b>列ベクトル</b>と呼びます（横に並べたものは行ベクトル）。成分は<b>複素数</b>でもよいとします。量子力学では複素数を成分にもつベクトルが本質的に必要になるからです。</p>
              <p>複素数の組になると、矢印による表現はほとんど不可能です（2成分でも実質4次元）。それでも、幾何ベクトルで得られた結果の多くは自然に拡張されるので、漠然と「矢印」を思い浮かべてアナロジーに使うのがよい、と本書は勧めています。和と複素数倍は成分ごとに行います。</p>` },
            { p: '線形独立と基底', h: R`<div class="box def"><span class="tag">線形独立</span><p>\(\sum_{i=1}^{n}\alpha_i\boldsymbol{v}_i = \boldsymbol{0}\) を満たす複素数が \(\alpha_1 = \cdots = \alpha_n = 0\) しかないとき、\(\boldsymbol{v}_1, \ldots, \boldsymbol{v}_n\) は線形独立。</p></div>
              <ul><li>d 次元では、線形独立なベクトルは最大 d 本。d 本の線形独立なベクトルがあれば、任意のベクトルをそれらの線形結合で一通りに書ける（基底）。</li><li>定理 7.6：d 本より少ないベクトルでは、展開できないベクトルが必ずある。当たり前に見えるが、今の段階で証明すると長くなるので、本書はディターミナントの理論を作った後（7.4.7節）で能率的に証明します。それまで、この定理は使わないと宣言しているのが誠実なところです。</li></ul>` },
            { t: 'tf', q: R`\(\begin{pmatrix} 1 \\ 2 \end{pmatrix}\) と \(\begin{pmatrix} 2 \\ 4 \end{pmatrix}\) は線形独立である。`, a: false, e: R`\(2\begin{pmatrix} 1 \\ 2 \end{pmatrix} - \begin{pmatrix} 2 \\ 4 \end{pmatrix} = \boldsymbol{0}\) で、係数がすべて0ではないので線形従属です。`, s: '本書 7.1.2節より' },
            { t: 'mc', q: '3次元の（複素）ベクトルについて正しいものはどれですか。', o: ['線形独立なベクトルは最大3本で、3本の線形独立なベクトルがあればどんなベクトルも展開できる', '線形独立なベクトルはいくらでも多くとれる', '2本のベクトルで任意のベクトルを展開できることがある', '複素ベクトルでは線形独立は定義できない'], a: 0, e: '次元の数だけの基底が必要で、それで十分です（定理 7.6 など）。', s: '本書 7.1.2節より' },
          ] },
          { k: 'learn', title: '内積と正規直交基底', items: [
            { p: '複素ベクトルの内積', h: R`<div class="box def"><span class="tag">内積（本書 (7.1.21)）</span>\[\langle\boldsymbol{a}, \boldsymbol{b}\rangle := \boldsymbol{a}^\dagger\boldsymbol{b} = \sum_{i=1}^{d}(a_i)^* b_i\]<p>一つ目のベクトルの成分の<b>複素共役</b>をとる。† は「転置して複素共役」（エルミート共役）。</p></div>
              <p>こうしておくと \(\langle\boldsymbol{a}, \boldsymbol{a}\rangle = \sum|a_i|^2 \ge 0\) となり、絶対値（ノルム）\(|\boldsymbol{a}| = \sqrt{\langle\boldsymbol{a}, \boldsymbol{a}\rangle}\) がちゃんと定義できます。共役をとらずに \(\sum a_ib_i\) とすると、\((1, i)\) の「長さの2乗」が \(1 + i^2 = 0\) になってしまいます。</p>
              <ul><li>\(\langle\boldsymbol{a}, \boldsymbol{b}\rangle^* = \langle\boldsymbol{b}, \boldsymbol{a}\rangle\)。二つ目について線形、一つ目について共役線形：\(\langle\alpha\boldsymbol{a}, \boldsymbol{b}\rangle = \alpha^*\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)。</li><li>コーシー＝シュワルツの不等式 \(|\langle\boldsymbol{a}, \boldsymbol{b}\rangle| \le |\boldsymbol{a}|\,|\boldsymbol{b}|\)、三角不等式も成り立つ。</li></ul>
              <p class="q-note">数学では共役を二つ目にとる流儀が主流で、本書は「随分と不便な話である」とコメントしています。</p>` },
            { p: '正規直交基底と展開', h: R`<p>\(\langle\boldsymbol{v}^{(i)}, \boldsymbol{v}^{(j)}\rangle = \delta_{i,j}\)（クロネッカーのデルタ）を満たす d 本のベクトルを<b>正規直交基底</b>といいます。これで任意のベクトルを展開すると、係数は内積で一発で求まります。</p>
              \[\boldsymbol{v} = \sum_{i=1}^{d}\langle\boldsymbol{v}^{(i)}, \boldsymbol{v}\rangle\,\boldsymbol{v}^{(i)}\]
              <p>これは「完全性」の関係とも呼ばれ、量子力学で毎日のように使う形です。</p>` },
            { t: 'mc', q: R`本書 問7.1.3.a 改題：\(\boldsymbol{a} = \begin{pmatrix} 1 + 3i \\ 2 - 2i \end{pmatrix}\)、\(\boldsymbol{b} = \begin{pmatrix} 1 + i \\ 3 - i \end{pmatrix}\) の内積 \(\langle\boldsymbol{a}, \boldsymbol{b}\rangle\) はどれですか。`, o: ['12 + 2i', '12 − 2i', '2 + 4i', '−2 + 14i'], a: 0, e: R`\((1 - 3i)(1 + i) + (2 + 2i)(3 - i) = (4 - 2i) + (8 + 4i) = 12 + 2i\)。a の成分の共役をとるのを忘れないこと。\(\langle\boldsymbol{b}, \boldsymbol{a}\rangle = 12 - 2i\) です。`, s: '本書 問7.1.3.a 改題' },
            { t: 'num', q: R`同じ \(\boldsymbol{a} = \begin{pmatrix} 1 + 3i \\ 2 - 2i \end{pmatrix}\) について \(|\boldsymbol{a}|^2\) は？`, a: 18, tol: 0.0001, e: R`\(|1 + 3i|^2 + |2 - 2i|^2 = 10 + 8 = 18\)。`, s: '本書 問7.1.3.a 改題' },
            { t: 'num', q: R`正規直交基底 \(\boldsymbol{v}^{(1)} = \frac{1}{\sqrt2}\begin{pmatrix} 1 \\ 1 \end{pmatrix}\)、\(\boldsymbol{v}^{(2)} = \frac{1}{\sqrt2}\begin{pmatrix} 1 \\ -1 \end{pmatrix}\) で \(\boldsymbol{v} = \begin{pmatrix} 3 \\ 1 \end{pmatrix}\) を展開したときの、\(\boldsymbol{v}^{(1)}\) の係数を小数第3位まで求めてください。`, a: 2.828, tol: 0.0006, e: R`\(\langle\boldsymbol{v}^{(1)}, \boldsymbol{v}\rangle = (3 + 1)/\sqrt{2} = 2\sqrt{2} = 2.828\)。もう一方の係数は \(\sqrt{2}\)。`, s: '本書 (7.1.45) より' },
          ] },
          { k: 'practice', title: 'ベクトルと内積の練習', items: [
            { t: 'tf', q: R`本書 問7.1.3.c：\(\boldsymbol{v}^{(1)} = \frac{1}{\sqrt5}\begin{pmatrix} 1 \\ 2i \end{pmatrix}\)、\(\boldsymbol{v}^{(2)} = \frac{1}{\sqrt5}\begin{pmatrix} 2 \\ -i \end{pmatrix}\) は正規直交基底である。`, a: true, e: R`\(\langle\boldsymbol{v}^{(1)}, \boldsymbol{v}^{(2)}\rangle = \frac15\{1 \cdot 2 + (-2i)(-i)\} = \frac15(2 - 2) = 0\)、\(|\boldsymbol{v}^{(1)}|^2 = (1 + 4)/5 = 1\)。共役をとらずに計算すると \(2 + 2 = 4 \ne 0\) となり、直交していないと誤判定します。`, s: '本書 問7.1.3.c 改題', lv: 2 },
            { t: 'mc', q: R`α を複素数とするとき、\(\langle\alpha\boldsymbol{a}, \boldsymbol{b}\rangle\) はどれに等しいですか。`, o: [R`\(\alpha^*\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)`, R`\(\alpha\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)`, R`\(|\alpha|\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)`, R`\(\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)`], a: 0, e: '一つ目のベクトルの成分は共役をとって使うので、出てくる係数も共役になります。', s: '本書 7.1.3節より', lv: 1 },
            { t: 'tf', q: R`\(\langle\boldsymbol{a}, \boldsymbol{b}\rangle = \langle\boldsymbol{b}, \boldsymbol{a}\rangle\) が任意の複素ベクトルで成り立つ。`, a: false, e: R`一般には \(\langle\boldsymbol{a}, \boldsymbol{b}\rangle = \langle\boldsymbol{b}, \boldsymbol{a}\rangle^*\)。実ベクトルなら等しくなります。`, s: '本書 7.1.3節より', lv: 1 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'mc', q: R`本書 問7.1.3.b：\(\boldsymbol{a} = (1 + 3i, 2 - 2i)^{\mathrm{t}}\)、\(\boldsymbol{b} = (1 + i, 3 - i)^{\mathrm{t}}\)、\(\boldsymbol{c} = (2 + 3i, 5 + 2i)^{\mathrm{t}}\) のとき、\(\langle\boldsymbol{a}, 3\boldsymbol{b} + 4\boldsymbol{c}\rangle\) はどれですか。`, o: ['104 + 50i', '104 − 50i', '82 − 50i', '36 + 6i'], a: 0, e: R`二つ目について線形なので \(3\langle\boldsymbol{a}, \boldsymbol{b}\rangle + 4\langle\boldsymbol{a}, \boldsymbol{c}\rangle = 3(12 + 2i) + 4(17 + 11i) = 104 + 50i\)。もう一つの \(\langle 2\boldsymbol{a} + 4i\boldsymbol{b}, \boldsymbol{c}\rangle\) は、一つ目の係数の共役が出て \(2\langle\boldsymbol{a}, \boldsymbol{c}\rangle - 4i\langle\boldsymbol{b}, \boldsymbol{c}\rangle = 2(17 + 11i) - 4i(18 + 12i) = 82 - 50i\)。`, s: '本書 問7.1.3.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: R`本書 問7.1.3.d：\(\frac{1}{\sqrt3}(1, 1, 1)^{\mathrm{t}}\)、\(\frac{1}{\sqrt2}(1, -1, 0)^{\mathrm{t}}\)、\(\frac{1}{\sqrt6}(1, 1, -2)^{\mathrm{t}}\) は正規直交基底である。`, a: true, e: R`互いの内積は \((1 - 1 + 0)\)、\((1 + 1 - 2)\)、\((1 - 1 + 0)\) に定数を掛けたものでどれも0。長さはそれぞれ \(\sqrt{3/3}\)、\(\sqrt{2/2}\)、\(\sqrt{6/6}\) で1。`, s: '本書 問7.1.3.d 改題', lv: 1 },
            { t: 'order', q: R`本書 問7.1.3.e：正規直交基底で \(\boldsymbol{v} = \sum_ic_i\boldsymbol{v}^{(i)}\) と展開できるとき、\(c_k = \langle\boldsymbol{v}^{(k)}, \boldsymbol{v}\rangle\) となることの証明を、正しい順に並べてください。`, items: [R`両辺と \(\boldsymbol{v}^{(k)}\) の内積をとる：\(\langle\boldsymbol{v}^{(k)}, \boldsymbol{v}\rangle = \langle\boldsymbol{v}^{(k)}, \sum_ic_i\boldsymbol{v}^{(i)}\rangle\)`, R`内積の（二つ目についての）線形性で \(= \sum_ic_i\langle\boldsymbol{v}^{(k)}, \boldsymbol{v}^{(i)}\rangle\)`, R`正規直交性 \(\langle\boldsymbol{v}^{(k)}, \boldsymbol{v}^{(i)}\rangle = \delta_{k,i}\) より、和は i = k の項だけ残る`, R`よって \(\langle\boldsymbol{v}^{(k)}, \boldsymbol{v}\rangle = c_k\)`], e: '線形性と正規直交性だけで係数が決まります。', s: '本書 問7.1.3.e 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.1.3.f：完全性 \(\sum_k\boldsymbol{v}^{(k)}\boldsymbol{v}^{(k)\dagger} = I\)（成分では \(\sum_k v_i^{(k)}(v_j^{(k)})^* = \delta_{i,j}\)）から展開の式を導くには、どうすればよいですか。`, o: [R`両辺を任意の v に右から掛ける：\(\boldsymbol{v} = I\boldsymbol{v} = \sum_k\boldsymbol{v}^{(k)}(\boldsymbol{v}^{(k)\dagger}\boldsymbol{v}) = \sum_k\langle\boldsymbol{v}^{(k)}, \boldsymbol{v}\rangle\boldsymbol{v}^{(k)}\)`, '両辺のトレースをとる', '両辺のディターミナントをとる', '両辺のエルミート共役をとる'], a: 0, e: R`成分で書けば \(\sum_j\delta_{i,j}v_j = v_i\) に完全性を代入するだけ（本書のヒントの「\(v_j\) を掛けて j について足す」）。\(\boldsymbol{v}^{(k)\dagger}\boldsymbol{v}\) が内積という数になるのがポイントです。`, s: '本書 問7.1.3.f 改題', lv: 2 },
          ] },
        ],
      },
      /* ================= T7.2 ================= */
      {
        id: 'T7.2', title: '行列の定義と基本', pages: '387–413',
        goals: ['行列の和・積を計算し、積が一般には交換しないことを説明できる', '転置・エルミート共役と (AB)† = B†A† を使える', '行列とベクトルの積、外積型の積 ab†、射影行列を扱える', '回転行列・対称・エルミート・直交・ユニタリー・射影行列を区別できる', 'トレースの性質 Tr[AB] = Tr[BA] を使える'],
        lessons: [
          { k: 'learn', title: '行列の演算と交換子', items: [
            { p: '行列と積', h: R`<p>d×d の数の並び \(A = (a_{i,j})\) が d 次の正方行列です（i が行、j が列）。和と数倍は成分ごと。積は</p>
              \[(AB)_{i,j} = \sum_{k=1}^{d}a_{i,k}b_{k,j}\]
              <p>「A の第 i 行と B の第 j 列の内積（共役なし）」です。結合法則 (AB)C = A(BC) と分配法則は成り立ちますが、<b>交換法則は一般に成り立たない</b>：AB ≠ BA。そこで<b>交換子</b> \([A, B] := AB - BA\) を定義し、[A, B] = 0 のとき「可換」といいます。</p>
              <ul><li>単位行列 I（対角成分が1、他は0）とゼロ行列 O。</li><li>パウリ行列 \(\sigma_x = ${pm('0 & 1 \\ 1 & 0')}\)、\(\sigma_y = ${pm('0 & -i \\ i & 0')}\)、\(\sigma_z = ${pm('1 & 0 \\ 0 & -1')}\)。どれも2乗すると I、\([\sigma_x, \sigma_y] = 2i\sigma_z\)（量子論のスピン）。</li><li>\([A, BC] = [A, B]C + B[A, C]\)（本書 問7.2.1.h）。</li></ul>` },
            { p: '転置とエルミート共役', h: R`<ul><li>転置 \(A^{\mathrm{t}}\)：\((A^{\mathrm{t}})_{i,j} = a_{j,i}\)（行と列の入れ替え）。</li><li>エルミート共役 \(A^\dagger\)：転置して複素共役。\((A^\dagger)_{i,j} = (a_{j,i})^*\)。</li><li>\((AB)^{\mathrm{t}} = B^{\mathrm{t}}A^{\mathrm{t}}\)、\((AB)^\dagger = B^\dagger A^\dagger\)（順序が逆になる）。</li><li>内積との関係：\(\langle\boldsymbol{u}, A\boldsymbol{v}\rangle = \langle A^\dagger\boldsymbol{u}, \boldsymbol{v}\rangle\)。行列を内積の片側からもう片側へ「移す」とエルミート共役になる。</li></ul>
              <p>行ベクトル a と列ベクトル b の積 ab は数（内積の形）、列ベクトル b と行ベクトル a の積 ba は行列です。単位ベクトル e から作る \(P_{\boldsymbol{e}} = \boldsymbol{e}\boldsymbol{e}^\dagger\) は、\(P_{\boldsymbol{e}}\boldsymbol{v} = \boldsymbol{e}\langle\boldsymbol{e}, \boldsymbol{v}\rangle\) と e 方向の成分を取り出す射影です（本書 問7.2.2.c・d）。</p>` },
            { t: 'mc', q: R`\(A = ${pm('1 & 2 \\ 3 & 4')}\)、\(B = ${pm('0 & 1 \\ 1 & 0')}\) のとき、AB はどれですか。`, o: [M('2 & 1 \\ 4 & 3'), M('3 & 4 \\ 1 & 2'), M('0 & 2 \\ 3 & 0'), M('1 & 3 \\ 2 & 4')], a: 0, e: R`B を右から掛けると列が入れ替わり、左から掛ける BA = ${M('3 & 4 \\ 1 & 2')} では行が入れ替わります。AB ≠ BA の典型例です。`, s: 'オリジナル' },
            { t: 'mc', q: R`本書 問7.2.1.g：パウリ行列の交換子 \([\sigma_x, \sigma_y]\) はどれですか。`, o: [R`\(2i\sigma_z\)`, R`\(-2i\sigma_z\)`, R`\(2\sigma_z\)`, R`\(O\)（ゼロ行列）`], a: 0, e: R`\(\sigma_x\sigma_y = ${pm('i & 0 \\ 0 & -i')} = i\sigma_z\)、\(\sigma_y\sigma_x = -i\sigma_z\) なので差は \(2i\sigma_z\)。巡回的に \([\sigma_y, \sigma_z] = 2i\sigma_x\)、\([\sigma_z, \sigma_x] = 2i\sigma_y\)。`, s: '本書 問7.2.1.g 改題' },
            { t: 'num', q: R`本書 問7.2.2.e 改題：行ベクトル a = (2, 3, 5) と列ベクトル \(\boldsymbol{b} = ${pm('4 \\ 6 \\ 7')}\) の積 ab の値は？`, a: 61, tol: 0.0001, e: R`8 + 18 + 35 = 61（数になる）。逆順の ba は 3×3 の行列 ${M('8 & 12 & 20 \\ 12 & 18 & 30 \\ 14 & 21 & 35')} です。`, s: '本書 問7.2.2.e 改題' },
          ] },
          { k: 'learn', title: '回転行列・特別な行列・トレース', items: [
            { p: '回転行列', h: R`<p>二次元の回転は \(O_\theta = ${pm('\\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta')}\) を列ベクトルに掛けることです。\(O_\theta O_\varphi = O_{\theta+\varphi}\)。三次元では、たとえば z 軸のまわりの回転は</p>
              \[${pm('\\cos\\theta & -\\sin\\theta & 0 \\\\ \\sin\\theta & \\cos\\theta & 0 \\\\ 0 & 0 & 1')}\]
              <p>三次元の回転は一般に交換しません。本の向きを変える実験をすれば、z 軸まわりの回転と y 軸まわりの回転の順序で結果が変わることが分かります（本書 問7.2.3.a）。</p>` },
            { p: '特別な行列', h: R`${T([['名前', '条件', '例・性質'], ['対角行列', '対角成分以外が0', '積が成分ごとの積になる'], ['上三角行列', '対角より下が0', '積も上三角'], ['対称行列', R`\(A^{\mathrm{t}} = A\)`, '実対称行列は物理で頻出'], ['エルミート行列', R`\(A^\dagger = A\)`, '量子力学の物理量。固有値は実数'], ['直交行列', R`\(O^{\mathrm{t}}O = OO^{\mathrm{t}} = I\)`, '実の回転・鏡映'], ['ユニタリー行列', R`\(U^\dagger U = UU^\dagger = I\)`, '内積（長さ・角度）を保つ'], ['射影行列', R`\(P^2 = P\)`, R`さらに \(P^\dagger = P\) なら直交射影`]], { cap: '特別な行列' })}
              <p>正規直交基底を横に並べて作った行列はユニタリー行列です（本書 問7.2.4.d）。</p>` },
            { p: 'トレース', h: R`<div class="box def"><span class="tag">トレース</span>\[\mathrm{Tr}[A] = \sum_{i=1}^{d}a_{i,i}\]<p>対角成分の和。Tr[I] = d。</p></div>
              <ul><li>\(\mathrm{Tr}[AB] = \mathrm{Tr}[BA]\)（AB ≠ BA でも成り立つ）。よって \(\mathrm{Tr}[P^{-1}AP] = \mathrm{Tr}[A]\)。</li><li>\(\mathrm{Tr}[\boldsymbol{a}\boldsymbol{b}^\dagger] = \langle\boldsymbol{b}, \boldsymbol{a}\rangle\)。</li><li>任意の複素行列で \(\mathrm{Tr}[A^\dagger A] = \sum_{i,j}|a_{i,j}|^2 \ge 0\)（本書 問7.2.5.d）。</li><li>直交射影行列のトレースは、射影先の部分空間の次元に等しい（本書 問7.2.5.a）。</li></ul>` },
            { t: 'mc', q: R`本書 問7.2.1.d 改題：\(B = ${pm('-1/2 & -7/8 \\ 6/7 & -1/2')}\)（2π/3 回転の行列とよく似ているが回転ではない）について、\(B^3\) はどれですか。`, o: ['I（単位行列）', 'B', 'O（ゼロ行列）', '−I'], a: 0, e: R`det B = 1/4 + 3/4 = 1、Tr B = −1 なので、固有値は \(e^{\pm 2\pi i/3}\) と回転行列と同じ。よって \(B^3 = I\)。2π/3 回転の行列 A も当然 \(A^3 = I\) です。成分を小数で並べると A（−0.5, −0.866, 0.866, −0.5）と B（−0.5, −0.875, 0.857, −0.5）はよく似ています（固有値と対角化は 7.6節）。`, s: '本書 問7.2.1.d 改題（解答例はAIによる）' },
            { t: 'num', q: R`\(A = ${pm('1 & 2 \\ 3 & 4')}\)、\(B = ${pm('0 & 1 \\ 1 & 0')}\) のとき Tr[AB] は？`, a: 5, tol: 0.0001, e: R`AB = ${M('2 & 1 \\ 4 & 3')} で対角和は5。BA = ${M('3 & 4 \\ 1 & 2')} でも対角和は5。Tr[AB] = Tr[BA] の例です。`, s: '本書 (7.2.117) より' },
          ] },
          { k: 'practice', title: '行列の練習', items: [
            { t: 'tf', q: R`任意の正方行列 A, B について \((AB)^\dagger = A^\dagger B^\dagger\) が成り立つ。`, a: false, e: R`正しくは \((AB)^\dagger = B^\dagger A^\dagger\)（順序が逆）。`, s: '本書 7.2.1節より', lv: 1 },
            { t: 'num', q: R`本書 問7.2.2.d：\(\boldsymbol{e} = \frac{1}{\sqrt3}(1, 1, 1)^{\mathrm{t}}\) のとき、射影行列 \(P_{\boldsymbol{e}} = \boldsymbol{e}\boldsymbol{e}^\dagger\) の (1, 2) 成分を小数第4位まで求めてください。`, a: 0.3333, tol: 0.0001, e: R`すべての成分が 1/3 の行列です。\((1, 0, 0)^{\mathrm{t}}\) に掛けると \((1/3, 1/3, 1/3)^{\mathrm{t}}\)、つまり e 方向の成分 \(\frac{1}{\sqrt3}\boldsymbol{e}\) が取り出されます。`, s: '本書 問7.2.2.d 改題', lv: 1 },
            { t: 'num', q: R`射影行列 \(P_{\boldsymbol{e}}\)（e は単位ベクトル）のトレースは？`, a: 1, tol: 0.0001, e: R`\(\mathrm{Tr}[\boldsymbol{e}\boldsymbol{e}^\dagger] = \langle\boldsymbol{e}, \boldsymbol{e}\rangle = 1\)。一般に、直交射影のトレースは射影先の次元です。`, s: '本書 問7.2.5.a 改題', lv: 2 },
            { t: 'mc', q: R`本書 問7.2.3.a 改題：点 (1, 2, 3) を z 軸のまわりに π/2 回転し、続いて y 軸のまわりに π/2 回転した点はどれですか（回転は軸の正の向きから見て左回り）。`, o: ['(3, 1, 2)', '(−2, 3, −1)', '(1, 2, 3)', '(−3, −1, 2)'], a: 0, e: R`z 軸まわり：(1, 2, 3) → (−2, 1, 3)。y 軸まわり（x′ = z, z′ = −x）：→ (3, 1, 2)。順序を逆にすると (−2, 3, −1) になり、結果が違います。`, s: '本書 問7.2.3.a 改題', lv: 2 },
            { t: 'classify', q: '次の行列を分類してください（最もよく当てはまるもの）。', cats: ['ユニタリー（直交）行列', 'エルミート行列だがユニタリーではない', 'どちらでもない'], items: [[M('0 & 1 \\ 1 & 0'), 0], [M('2 & i \\ -i & 3'), 1], [M('1 & 2 \\ 0 & 1'), 2], [M('\\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta'), 0], [M('1 & 0 \\ 0 & 0'), 1]], e: R`\(\sigma_x\) はエルミートかつユニタリー（ここではユニタリーに分類）。${M('1 & 0 \\ 0 & 0')} はエルミートな射影行列でユニタリーではない。${M('1 & 2 \\ 0 & 1')} はどちらでもありません。`, s: '本書 7.2.4節より', lv: 2 },
            { t: 'mc', q: R`\(\langle\boldsymbol{u}, A\boldsymbol{v}\rangle\) と常に等しいものはどれですか。`, o: [R`\(\langle A^\dagger\boldsymbol{u}, \boldsymbol{v}\rangle\)`, R`\(\langle A\boldsymbol{u}, \boldsymbol{v}\rangle\)`, R`\(\langle A^{\mathrm{t}}\boldsymbol{u}, \boldsymbol{v}\rangle\)`, R`\(\langle\boldsymbol{u}, \boldsymbol{v}\rangle\)`], a: 0, e: R`\(\boldsymbol{u}^\dagger A\boldsymbol{v} = (A^\dagger\boldsymbol{u})^\dagger\boldsymbol{v}\)。エルミート行列なら \(A^\dagger = A\) なので、どちら側に置いてもよくなります。`, s: '本書 (7.2.58)', lv: 1 },
          ] },
          { k: 'adv', title: '交換子と回転の逆算', items: [
            { t: 'order', q: R`本書 問7.2.1.h：\([A, BC] = [A, B]C + B[A, C]\) の証明を、正しい順に並べてください。`, items: [R`左辺を定義どおり展開して \(ABC - BCA\)`, R`右辺を展開すると \((AB - BA)C + B(AC - CA) = ABC - BAC + BAC - BCA\)`, R`真ん中の \(-BAC + BAC\) が打ち消し合う`, R`右辺も \(ABC - BCA\) となり、左辺と一致する`], e: '交換子の「積の微分」のような公式です。量子力学の計算で頻繁に使います。', s: '本書 問7.2.1.h 改題', lv: 2 },
            { t: 'mc', q: R`本書 問7.2.3.b 改題：点 (a, b, c) を y 軸のまわりに π/2、続いて x 軸のまわりに π/4、最後に z 軸のまわりに −π/2 回転すると \((\sqrt2, 3, 2\sqrt2)\) に移った。もとの点はどれですか。`, o: ['(−1, 3, −3)', '(1, 3, 3)', '(3, −1, −3)', R`\((\sqrt2, 3, 2\sqrt2)\)`], a: 0, e: R`回転行列の積 M を作り、逆行列（回転なので転置）を掛けて戻します。逆の回転を逆の順序で施す、と言っても同じです。数値計算で (−1, 3, −3) を得ました（長さは \(\sqrt{19}\) で保存）。`, s: '本書 問7.2.3.b 改題（解答例はAIによる）', lv: 3 },
            { t: 'tf', q: R`任意の複素行列 A について \(\mathrm{Tr}[A^\dagger A] \ge 0\) である。`, a: true, e: R`\(\mathrm{Tr}[A^\dagger A] = \sum_{i,j}(a_{j,i})^* a_{j,i} = \sum_{i,j}|a_{j,i}|^2\)。等号は A = O のときだけです（本書 問7.2.5.d）。`, s: '本書 問7.2.5.d 改題', lv: 2 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'mc', q: R`本書 問7.2.1.a：\(a I + b N + c N^2\)、\(N = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix}\)（つまり本書の \(a\begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix} + b\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{pmatrix} + c\begin{pmatrix} 0 & 0 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}\)）はどれですか。`, o: [M('a & b & c \\ 0 & a & b \\ 0 & 0 & a'), M('a & 0 & 0 \\ b & a & 0 \\ c & b & a'), M('a & b & c \\ a & b & c \\ a & b & c'), M('a + b + c & 0 & 0 \\ 0 & a + b & 0 \\ 0 & 0 & a')], a: 0, e: R`和と定数倍は成分ごと。同じ問の \(\frac{1}{\sqrt3}(\sigma_x + \sigma_y + \sigma_z) = \frac{1}{\sqrt3}\begin{pmatrix} 1 & 1 - i \\ 1 + i & -1 \end{pmatrix}\) は、7.3節の問7.3.1.b の行列 M と同じものです。`, s: '本書 問7.2.1.a 改題', lv: 1 },
            { t: 'num', q: R`本書 問7.2.1.b：\(\begin{pmatrix} -6 & 8 \\ 5 & -7 \end{pmatrix}\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\) の (1, 1) 成分は？`, a: 18, tol: 0.0001, e: R`−6 + 24 = 18。積全体は \(\begin{pmatrix} 18 & 20 \\ -16 & -18 \end{pmatrix}\)。逆順の積（本文 (7.2.21)）\(\begin{pmatrix} 4 & -6 \\ 2 & -4 \end{pmatrix}\) とは違います。`, s: '本書 問7.2.1.b 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.2.1.b より：\(\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}\begin{pmatrix} 4 & -2 \\ -2 & 1 \end{pmatrix}\) はどれですか。`, o: ['ゼロ行列 O', 'I', R`\(\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}\)`, R`\(\begin{pmatrix} 4 & -4 \\ -4 & 4 \end{pmatrix}\)`], a: 0, e: R`どちらもゼロ行列ではないのに、積がゼロ行列になります（数ではありえないこと）。どちらもディターミナントが0です。一方 \(\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} -4 & 2 \\ 3 & -1 \end{pmatrix} = 2I\) で、こちらは逆順に掛けても 2I になります。`, s: '本書 問7.2.1.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: R`本書 問7.2.1.c：任意の正方行列 A, B, C と複素数 α, β について \(A(\alpha B + \beta C) = \alpha AB + \beta AC\) が成り立つ。`, a: true, e: R`成分で \(\sum_ka_{i,k}(\alpha b_{k,j} + \beta c_{k,j}) = \alpha\sum_ka_{i,k}b_{k,j} + \beta\sum_ka_{i,k}c_{k,j}\)。積の線形性 (7.2.30) です（交換法則は成り立たないので、左右の位置は保ったまま）。`, s: '本書 問7.2.1.c 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.2.1.e：\(A = \mathrm{diag}(1, 0, -1)\)、\(B = \frac{1}{\sqrt2}\begin{pmatrix} 0 & 1 & 0 \\ -1 & 0 & 1 \\ 0 & -1 & 0 \end{pmatrix}\)、\(C = \frac{1}{\sqrt2}\begin{pmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}\) の交換子について正しいものはどれですか。`, o: ['[A, B] = C、[B, C] = A、[A, C] = B', '[A, B] = O、[B, C] = O、[A, C] = O', '[A, B] = B、[B, C] = C、[A, C] = A', '[A, B] = −C、[B, C] = −A、[A, C] = −B'], a: 0, e: R`たとえば [B, C] = BC − CB を計算すると diag(1, 0, −1) = A。3つの行列が交換子で互いに移り合う、スピン1の角運動量に似た構造です。`, s: '本書 問7.2.1.e 改題（解答例はAIによる）', lv: 2 },
            { t: 'multi', q: R`本書 問7.2.1.f：\(A = \begin{pmatrix} 1 & 0 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}\)、\(B = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix}\)、\(C = \begin{pmatrix} 1 & 0 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}\)、\(D = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix}\) のうち、可換なペアをすべて選んでください。`, o: ['A と B', 'A と C', 'B と D', 'C と D', 'A と D'], a: [2], e: R`可換なのは B と D だけ（BD = DB = B）。たとえば AB = \(\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{pmatrix}\) だが BA = O。見た目が似ていても可換とは限りません。`, s: '本書 問7.2.1.f 改題（解答例はAIによる）', lv: 2 },
            { t: 'mc', q: R`本書 問7.2.2.a：単位行列について \(I\boldsymbol{a} = \boldsymbol{a}\) を成分で示す一行はどれですか。`, o: [R`\((I\boldsymbol{a})_i = \sum_j\delta_{i,j}a_j = a_i\)`, R`\((I\boldsymbol{a})_i = \sum_ja_j = a_i\)`, R`\((I\boldsymbol{a})_i = \delta_{i,i}a_i^2\)`, R`\((I\boldsymbol{a})_i = \sum_j\delta_{i,j}\)`], a: 0, e: 'I の成分はクロネッカーのデルタ。和の中で j = i の項だけが残ります。行ベクトルについての \(\boldsymbol{b}I = \boldsymbol{b}\)（本書 問7.2.2.b の (7.2.64) など）も同じ一行で示せます。', s: '本書 問7.2.2.a・b 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.2.2.f：\(\boldsymbol{a} = (1, 2, 3)^{\mathrm{t}}\)、\(\boldsymbol{b} = (2, 4, 3 + i)\)（行ベクトル）のとき、行列 ab の (3, 3) 成分はどれですか。`, o: ['9 + 3i', '3 + i', '9 − 3i', '1'], a: 0, e: R`\((\boldsymbol{ab})_{i,j} = a_ib_j\) なので \(3(3 + i)\)。\((\boldsymbol{ab})^\dagger = \boldsymbol{b}^\dagger\boldsymbol{a}^\dagger\) の (3, 3) 成分は共役の 9 − 3i です。`, s: '本書 問7.2.2.f 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.2.4.a・b：実の 2×2 直交行列 \(\begin{pmatrix} a & b \\ c & d \end{pmatrix}\) について正しいものはどれですか。`, o: [R`\(a^2 + c^2 = 1\)、\(b^2 + d^2 = 1\)、\(ab + cd = 0\) で、解は回転 \(\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}\) か鏡映 \(\begin{pmatrix} \cos\theta & \sin\theta \\ \sin\theta & -\cos\theta \end{pmatrix}\) の形しかない`, '回転行列だけである', R`\(a^2 + b^2 + c^2 + d^2 = 1\) だけが条件`, 'どんな実行列でもよい'], a: 0, e: R`\(O^{\mathrm{t}}O = I\) は「列ベクトルが正規直交」ということ。第1列を \((\cos\theta, \sin\theta)\) とおくと、第2列はそれに垂直な単位ベクトルで、向きが2通りあります。ディターミナントは回転なら +1、鏡映なら −1。回転行列が直交行列であること（問7.2.4.a）はこの形から明らか。`, s: '本書 問7.2.4.a・b 改題（解答例はAIによる）', lv: 2 },
            { t: 'tf', q: R`本書 問7.2.4.c：正規直交基底 \(\boldsymbol{v}^{(1)}, \ldots, \boldsymbol{v}^{(d)}\) を横に並べた行列 U は \(U^\dagger U = UU^\dagger = I\) を満たす。`, a: true, e: R`\((U^\dagger U)_{i,j} = \langle\boldsymbol{v}^{(i)}, \boldsymbol{v}^{(j)}\rangle = \delta_{i,j}\)。\(UU^\dagger = \sum_k\boldsymbol{v}^{(k)}\boldsymbol{v}^{(k)\dagger} = I\) は完全性そのものです。`, s: '本書 問7.2.4.c 改題', lv: 1 },
            { t: 'order', q: R`本書 問7.2.4.e：\(\langle\boldsymbol{b}, \boldsymbol{a}\rangle = 1\) のとき \(P = \boldsymbol{a}\boldsymbol{b}^\dagger\) が射影行列であることの証明を、正しい順に並べてください。`, items: [R`\(P^2 = \boldsymbol{a}\boldsymbol{b}^\dagger\boldsymbol{a}\boldsymbol{b}^\dagger\)`, R`結合法則で \(= \boldsymbol{a}(\boldsymbol{b}^\dagger\boldsymbol{a})\boldsymbol{b}^\dagger\)`, R`\(\boldsymbol{b}^\dagger\boldsymbol{a} = \langle\boldsymbol{b}, \boldsymbol{a}\rangle = 1\)（数）`, R`よって \(P^2 = \boldsymbol{a}\boldsymbol{b}^\dagger = P\)`], e: R`\(P^\dagger = \boldsymbol{b}\boldsymbol{a}^\dagger\) なので、直交射影（エルミート）になるのは a = b のとき。`, s: '本書 問7.2.4.e 改題', lv: 2 },
            { t: 'order', q: R`本書 問7.2.5.b：\(\mathrm{Tr}[AB] = \mathrm{Tr}[BA]\) の証明を、正しい順に並べてください。`, items: [R`\(\mathrm{Tr}[AB] = \sum_i(AB)_{i,i} = \sum_i\sum_ka_{i,k}b_{k,i}\)`, R`数の積は交換するので \(= \sum_k\sum_ib_{k,i}a_{i,k}\)（和の順序も入れ替える）`, R`内側の和は \((BA)_{k,k}\)`, R`よって \(= \sum_k(BA)_{k,k} = \mathrm{Tr}[BA]\)`], e: '行列としては AB ≠ BA でも、対角和をとると等しくなります。', s: '本書 問7.2.5.b 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.2.5.c：列ベクトル a, b について \(\mathrm{Tr}[\boldsymbol{a}\boldsymbol{b}^\dagger]\) はどれですか。`, o: [R`\(\langle\boldsymbol{b}, \boldsymbol{a}\rangle\)`, R`\(\langle\boldsymbol{a}, \boldsymbol{b}\rangle\)`, R`\(|\boldsymbol{a}||\boldsymbol{b}|\)`, R`\(\sum_ia_ib_i\)`], a: 0, e: R`\(\sum_ia_i(b_i)^* = \sum_i(b_i)^*a_i = \langle\boldsymbol{b}, \boldsymbol{a}\rangle\)。共役がつくのは b の方です。`, s: '本書 問7.2.5.c 改題', lv: 1 },
          ] },
        ],
      },
      /* ================= T7.3 ================= */
      {
        id: 'T7.3', title: '二次の正方行列の逆行列とディターミナント', pages: '413–418',
        goals: ['二次の正方行列の逆行列を ad − bc を使って求められる', '連立一次方程式を行列で表して逆行列で解ける', 'det[AB] = det[A]det[B] を二次の場合に確かめられる'],
        lessons: [
          { k: 'learn', title: '二次の逆行列', items: [
            { p: '連立方程式と逆行列', h: R`<p>連立方程式 \(ax + by = p\)、\(cx + dy = q\) は \(A\boldsymbol{x} = \boldsymbol{p}\)（\(A = ${pm('a & b \\ c & d')}\)）と書けます。\(A^{-1}A = AA^{-1} = I\) となる<b>逆行列</b>があれば \(\boldsymbol{x} = A^{-1}\boldsymbol{p}\)。</p>
              <div class="box key"><span class="tag">二次の逆行列（本書 (7.3.10)）</span>\[A^{-1} = \frac{1}{ad - bc}${pm('d & -b \\ -c & a')} \qquad (ad - bc \ne 0)\]</div>
              <p>\(\det[A] := ad - bc\) が<b>ディターミナント</b>（行列式）です。det[A] = 0 なら逆行列はなく、連立方程式は解がないか無数にあります。二つの列ベクトルが平行（線形従属）になっている場合です。</p>
              <p>成分を書き下して計算すると \(\det[AB] = \det[A]\det[B]\)。左辺のややこしい式が、右辺のように因数分解されるとも見られます（本書 問7.3.2.a）。</p>` },
            { t: 'num', q: R`本書 問7.3.1.a：鶴亀算 x + y = 8（頭の数）、2x + 4y = 22（足の数）を逆行列で解いたとき、亀の数 y は？`, a: 3, tol: 0.0001, e: R`\(A = ${pm('1 & 1 \\ 2 & 4')}\)、det = 2、\(A^{-1} = \frac12${pm('4 & -1 \\ -2 & 1')}\)。\(y = \frac12(-2 \cdot 8 + 22) = 3\)、x = 5。「もちろん普通に解いた方が早い」と本書も書いています。`, s: '本書 問7.3.1.a 改題' },
            { t: 'mc', q: R`本書 問7.3.1.b：\(${pm('1 & 2 \\ 3 & 4')}^{-1}\) はどれですか。`, o: [M('-2 & 1 \\ 3/2 & -1/2'), M('4 & -2 \\ -3 & 1'), M('-2 & 3/2 \\ 1 & -1/2'), M('1/4 & 1/3 \\ 1/2 & 1')], a: 0, e: R`det = 4 − 6 = −2。\(-\frac12${pm('4 & -2 \\ -3 & 1')}\)。元の行列に掛けて I になることを確かめましょう。`, s: '本書 問7.3.1.b 改題' },
          ] },
          { k: 'practice', title: '二次の逆行列の練習', items: [
            { t: 'num', q: R`\(\det${pm('2 & 1 \\ 5 & 3')}\) は？`, a: 1, tol: 0.0001, e: R`6 − 5 = 1。逆行列は ${M('3 & -1 \\ -5 & 2')}（整数成分）です。`, s: 'オリジナル', lv: 1 },
            { t: 'mc', q: R`本書 問7.3.1.b：\(M = \frac{1}{\sqrt3}${pm('1 & 1 - i \\ 1 + i & -1')}\) の逆行列はどれですか。`, o: ['M 自身', R`\(M^{\mathrm{t}}\)`, R`−M`, '逆行列はない'], a: 0, e: R`\(M^2 = \frac13${pm('1 + 2 & 0 \\ 0 & 2 + 1')} = I\)。M はエルミートかつユニタリーなので \(M^{-1} = M^\dagger = M\)。`, s: '本書 問7.3.1.b 改題', lv: 2 },
            { t: 'tf', q: R`\(${pm('1 & 2 \\ 2 & 4')}\boldsymbol{x} = \boldsymbol{p}\) は、どんな p に対してもただ一つの解をもつ。`, a: false, e: 'det = 4 − 4 = 0 なので逆行列がありません。p によって、解がないか、無数にあるかのどちらかです。', s: '本書 7.3節より', lv: 1 },
            { t: 'num', q: R`det[A] = 3、det[B] = −2 の二次正方行列について det[AB] は？`, a: -6, tol: 0.0001, e: R`\(\det[AB] = \det[A]\det[B] = -6\)。`, s: '本書 (7.3.24)', lv: 1 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'order', q: R`本書 問7.3.1.c：二次の逆行列の公式から \((A^{-1})^{-1} = A\) を直接示す手順を、正しい順に並べてください（\(A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}\)、Δ = ad − bc ≠ 0）。`, items: [R`\(A^{-1} = \begin{pmatrix} d/\Delta & -b/\Delta \\ -c/\Delta & a/\Delta \end{pmatrix}\)`, R`そのディターミナントは \((ad - bc)/\Delta^2 = 1/\Delta\)`, R`もう一度公式を使うと \((A^{-1})^{-1} = \Delta\begin{pmatrix} a/\Delta & b/\Delta \\ c/\Delta & d/\Delta \end{pmatrix}\)（対角を入れ替え、非対角の符号を変える）`, R`これは \(\begin{pmatrix} a & b \\ c & d \end{pmatrix} = A\) に等しい`], e: '意味を考えれば明らかなことを、成分の計算でも確かめる練習です。', s: '本書 問7.3.1.c 改題', lv: 1 },
          ] },
        ],
      },
      /* ================= T7.4 ================= */
      {
        id: 'T7.4', title: 'ディターミナント', pages: '418–457',
        goals: ['二次・三次のディターミナントを面積・体積として理解し、計算できる', '置換とそのパリティー（偶奇）を判定できる', '一般の d 次のディターミナントの定義と基本的な性質を説明できる', '行の基本変形や三角行列化でディターミナントを計算できる', 'ディターミナントでベクトルの線形独立性を判定できる'],
        lessons: [
          { k: 'learn', title: '面積・体積としてのディターミナント', items: [
            { p: '二次と三次', h: R`<p>二次の \(\det[\boldsymbol{a}_1, \boldsymbol{a}_2] = a_{1,1}a_{2,2} - a_{1,2}a_{2,1}\) は、2本の列ベクトルが張る平行四辺形の<b>符号つき面積</b>です（向きが逆なら負）。三次のディターミナントは3本のベクトルが張る平行六面体の符号つき体積で、第6章のスカラー三重積そのもの。レヴィ・チビタ記号を使えば</p>
              \[\det[A] = \sum_{i,j,k=1}^{3}\epsilon_{i,j,k}\,a_{i,1}a_{j,2}a_{k,3}\]
              <p>と書けます。2本（3本）のベクトルが線形従属なら、面積（体積）は0です。</p>
              <p class="q-note">3×3 は「サラスの方法」（斜めに掛けて足し引きする）でも計算できますが、4×4 以上には使えないので注意。</p>` },
            { t: 'num', q: R`\(\det\begin{pmatrix} 1 & 2 & 3 \\ 2 & 3 & 1 \\ 3 & 1 & 2 \end{pmatrix}\) は？`, a: -18, tol: 0.0001, e: R`第1行で展開：\(1(6 - 1) - 2(4 - 3) + 3(2 - 9) = 5 - 2 - 21 = -18\)。`, s: 'オリジナル' },
            { t: 'num', q: R`ベクトル (3, 1) と (1, 2) が張る平行四辺形の面積は？`, a: 5, tol: 0.0001, e: R`\(\det\begin{pmatrix} 3 & 1 \\ 1 & 2 \end{pmatrix} = 6 - 1 = 5\)。`, s: '本書 7.4.1節より' },
          ] },
          { k: 'learn', title: '置換と一般のディターミナント', items: [
            { p: '置換とパリティー', h: R`<p>1, 2, …, d を並べ替える操作を<b>置換</b>といい、全部で d! 個あります。2つだけを入れ替える<b>互換</b>を何回か組み合わせればどんな置換も作れます。その回数の偶奇は作り方によらず決まり、これを置換の<b>パリティー</b>（偶置換なら sgn = +1、奇置換なら −1）と呼びます。</p>
              <p>例：(1, 2, 3) → (2, 3, 1) は互換2回なので偶置換、(3, 2, 1) は1回で奇置換。レヴィ・チビタ記号は三次の置換のパリティーそのものです。</p>
              <div class="box def"><span class="tag">d 次のディターミナント（本書 (7.4.53)）</span>\[\det[A] = \sum_{\sigma}\mathrm{sgn}(\sigma)\,a_{\sigma(1),1}a_{\sigma(2),2}\cdots a_{\sigma(d),d}\]<p>和はすべての置換 σ（d! 個）にわたる。</p></div>
              <p>d = 4 なら 24 項、d = 10 なら 3628800 項。定義どおりに計算するのは現実的でなく、次の性質を使って計算します。</p>` },
            { p: '基本的な性質', h: R`<ul><li>各列について線形（多重線形性）。</li><li>2つの列を入れ替えると符号が変わる（交代性）。よって同じ列が2つあれば0。</li><li>\(\det[I] = 1\)。</li><li>\(\det[A^{\mathrm{t}}] = \det[A]\)（行についても同じ性質が成り立つ）。</li><li>\(\det[AB] = \det[A]\det[B]\)。</li><li>\(\det[\alpha A] = \alpha^d\det[A]\)（本書 問7.4.5.a）。</li><li>三角行列のディターミナントは対角成分の積。</li></ul>
              <p>多重線形性・交代性・det[I] = 1 の3つで、ディターミナントは一つに決まってしまいます。</p>` },
            { t: 'mc', q: '置換 (1, 2, 3, 4) → (2, 1, 4, 3) のパリティーはどれですか。', o: ['偶置換（+1）', '奇置換（−1）', '置換ではない', '定まらない'], a: 0, e: '1と2の入れ替え、3と4の入れ替えの2回の互換なので偶置換。', s: '本書 7.4.3節より' },
            { t: 'num', q: R`3次の正方行列 A について det[A] = 5 のとき、det[2A] は？`, a: 40, tol: 0.0001, e: R`\(\det[\alpha A] = \alpha^d\det[A] = 2^3 \times 5 = 40\)。各列が2倍になるので、2が3回かかる。`, s: '本書 問7.4.5.a 改題' },
            { t: 'num', q: '5次の置換は全部で何個ありますか。', a: 120, tol: 0.0001, e: '5! = 120。5次のディターミナントを定義どおりに書くと120項。', s: '本書 7.4.3節より' },
          ] },
          { k: 'learn', title: '計算法と線形独立の判定', items: [
            { p: '基本変形で三角行列に', h: R`<p>実際の計算では、次の変形で三角行列に持ち込みます。</p>
              <ul><li>ある行（列）の定数倍を別の行（列）に足しても、ディターミナントは変わらない。</li><li>2つの行（列）を入れ替えると符号が変わる。</li><li>ある行（列）を c 倍すると、ディターミナントも c 倍になる。</li></ul>
              <p>例：\(\begin{pmatrix} 1 & 1 & 1 & 1 \\ -1 & 1 & 1 & 1 \\ -1 & -1 & 1 & 1 \\ -1 & -1 & -1 & 1 \end{pmatrix}\) は、第1行を第2〜4行に足すと上三角行列（対角成分 1, 2, 2, 2）になり、ディターミナントは8（本書 問7.4.6.c）。</p>
              <p><b>余因子展開</b>：ある行（列）の各成分に、その行と列を除いた小行列のディターミナント（符号 \((-1)^{i+j}\) つき）を掛けて足す。0の多い行で展開すると楽になります。</p>` },
            { p: '線形独立性の判定', h: R`<div class="box key"><span class="tag">判定法（7.4.7節）</span><p>d 本の d 次元ベクトルを並べた行列のディターミナントが0でない ⇔ ベクトルは線形独立。</p></div>
              <p>この判定法を使って、7.1節で後回しにしていた定理 7.6（次元より少ない本数では展開できない）も短く証明されます。</p>` },
            { t: 'num', q: R`本書 問7.4.6.c 改題：\(\det\begin{pmatrix} 2 & 3 & 4 \\ 5 & 6 & 7 \\ 2 & 4 & 3 \end{pmatrix}\) は？`, a: 9, tol: 0.0001, e: R`第1行で展開：\(2(18 - 28) - 3(15 - 14) + 4(20 - 12) = -20 - 3 + 32 = 9\)。`, s: '本書 問7.4.6.c 改題' },
            { t: 'tf', q: R`ベクトル (1, 0, 1)、(0, 1, 1)、(1, 1, 0) は線形独立である。`, a: true, e: R`並べた行列のディターミナントは \(1(0 - 1) - 0 + 1(0 - 1) = -2 \ne 0\)。`, s: '本書 7.4.7節より' },
          ] },
          { k: 'practice', title: 'ディターミナントの練習', items: [
            { t: 'num', q: R`\(\det\begin{pmatrix} 2 & 0 & 0 \\ 7 & 3 & 0 \\ -1 & 5 & 4 \end{pmatrix}\) は？`, a: 24, tol: 0.0001, e: '下三角行列なので対角成分の積 2 × 3 × 4 = 24。', s: '本書 (7.4.79)', lv: 1 },
            { t: 'tf', q: R`ベクトル (1, 2, 3)、(4, 5, 6)、(7, 8, 9) は線形独立である。`, a: false, e: R`ディターミナントは0です。(7, 8, 9) = 2(4, 5, 6) − (1, 2, 3) と書けます。`, s: '本書 7.4.7節より', lv: 1 },
            { t: 'num', q: R`\(\det\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\) の2つの列を入れ替えた行列のディターミナントは？`, a: 2, tol: 0.0001, e: R`もとは −2。列の入れ替えで符号が変わり +2。直接 \(2 \cdot 3 - 1 \cdot 4 = 2\) でも確かめられます。`, s: '本書 7.4.5節より', lv: 1 },
            { t: 'num', q: R`\(\det\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 4 \\ 2 & 4 & 7 \end{pmatrix}\) を、第1行の −2 倍を第3行に足してから計算してください。`, a: 1, tol: 0.0001, e: R`変形後は \(\begin{pmatrix} 1 & 2 & 3 \\ 0 & 1 & 4 \\ 0 & 0 & 1 \end{pmatrix}\)（上三角）で、対角成分の積は1。`, s: '本書 7.4.6節より', lv: 2 },
            { t: 'mc', q: R`ディターミナントの性質として正しくないものはどれですか。`, o: [R`\(\det[A + B] = \det[A] + \det[B]\)`, R`\(\det[AB] = \det[A]\det[B]\)`, R`\(\det[A^{\mathrm{t}}] = \det[A]\)`, '同じ列が2つあれば0'], a: 0, e: R`和については成り立ちません。例：A = B = I（2次）なら \(\det[2I] = 4 \ne 1 + 1\)。`, s: '本書 7.4.5節より', lv: 1 },
            { t: 'num', q: R`\(\det\begin{pmatrix} 1 & 1 & 1 & 1 \\ -1 & 1 & 1 & 1 \\ -1 & -1 & 1 & 1 \\ -1 & -1 & -1 & 1 \end{pmatrix}\) は？`, a: 8, tol: 0.0001, e: '第1行を第2〜4行に足すと、対角成分 1, 2, 2, 2 の上三角行列になる。', s: '本書 問7.4.6.c 改題', lv: 2 },
          ] },
          { k: 'adv', title: '定義に戻って考える', items: [
            { t: 'order', q: R`\(\det[\alpha A] = \alpha^d\det[A]\)（本書 問7.4.5.a）の証明を、正しい順に並べてください。`, items: [R`定義 \(\det[A] = \sum_\sigma\mathrm{sgn}(\sigma)\prod_{j=1}^{d}a_{\sigma(j),j}\) を書く`, R`αA の成分は \(\alpha a_{i,j}\) なので、各項は d 個の成分の積で \(\alpha^d\) が出る`, R`\(\alpha^d\) を和の外にくくり出す`, R`残りは det[A] そのもので、\(\det[\alpha A] = \alpha^d\det[A]\)`], e: '多重線形性（各列について線形）から、列ごとに α が1つずつ出ると考えても同じです。', s: '本書 問7.4.5.a 改題', lv: 2 },
            { t: 'mc', q: R`本書 問7.4.1.a：二次のディターミナントは \(\det[A] = \sum_{i,j=1}^{2}\epsilon_{i,j}a_{1,i}a_{2,j}\)（\(\epsilon_{1,2} = 1\)、\(\epsilon_{2,1} = -1\)、他は0）とも書けます。これが \(\sum_{i,j}\epsilon_{i,j}a_{i,1}a_{j,2}\) と等しいことは何を意味しますか。`, o: [R`\(\det[A^{\mathrm{t}}] = \det[A]\)`, R`\(\det[AB] = \det[A]\det[B]\)`, R`\(\det[A^{-1}] = 1/\det[A]\)`, '交代性'], a: 0, e: '行で添え字を走らせても列で走らせても同じ値、つまり転置してもディターミナントは変わらないということです。', s: '本書 問7.4.1.a 改題（解答例はAIによる）', lv: 3 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'num', q: R`本書 問7.4.2.a：\(\det\begin{pmatrix} 1 & 2 & 0 \\ 0 & 4 & 3 \\ 5 & 6 & 0 \end{pmatrix}\) は？`, a: 12, tol: 0.0001, e: R`たすきがけ（サラス）で \(0 + 30 + 0 - 0 - 18 - 0 = 12\)。同じ問の \(\begin{pmatrix} 1 & 4 & 7 \\ 2 & 5 & 8 \\ 3 & 6 & 9 \end{pmatrix}\) は0（列が等差数列で線形従属）。`, s: '本書 問7.4.2.a 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.4.2.a：\(\det\begin{pmatrix} 1 & 1 & 1 \\ x & y & z \\ x^2 & y^2 & z^2 \end{pmatrix}\) はどれですか。`, o: [R`\((y - x)(z - x)(z - y)\)`, R`\(xyz\)`, R`\((x + y + z)(xy + yz + zx)\)`, R`\(x^2 + y^2 + z^2 - xy - yz - zx\)`], a: 0, e: R`ヴァンデルモンドの行列式。x = y なら2列が等しくなって0なので (y − x) を因数にもつ、などと考えると覚えやすい。同じ問の \(\begin{pmatrix} x & y & z \\ z & x & y \\ y & z & x \end{pmatrix}\) は \(x^3 + y^3 + z^3 - 3xyz\) です。`, s: '本書 問7.4.2.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'classify', q: R`本書 問7.4.3.a：三次の置換（(1, 2, 3) の並べ替え）をパリティーで分類してください。`, cats: ['偶置換（+1）', '奇置換（−1）'], items: [['(1, 2, 3)', 0], ['(2, 3, 1)', 0], ['(3, 1, 2)', 0], ['(2, 1, 3)', 1], ['(3, 2, 1)', 1], ['(1, 3, 2)', 1]], e: R`偶置換の3つが \(\epsilon_{1,2,3} = \epsilon_{2,3,1} = \epsilon_{3,1,2} = 1\) に、奇置換の3つが −1 に対応します。これで d = 3 の一般の定義 (7.4.53) が、レヴィ・チビタ記号を使った定義と一致することが分かります。`, s: '本書 問7.4.3.a 改題', lv: 1 },
            { t: 'num', q: R`本書 問7.4.6.a：\(\det\begin{pmatrix} 1 & 2 & 3 & 4 \\ 5 & 6 & 7 & 8 \\ 8 & 7 & 5 & 6 \\ 3 & 4 & 2 & 1 \end{pmatrix}\) は？`, a: -32, tol: 0.0001, e: R`第1行の倍数を他の行から引いて第1列を (1, 0, 0, 0) にし、3×3 に帰着させて計算すると −32（数値計算で確認）。同じ問の B は 28 です。`, s: '本書 問7.4.6.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`本書 問7.4.6.b：\(\det\begin{pmatrix} 1 & 2 & 3 & 4 \\ 2 & 3 & 4 & 1 \\ 3 & 4 & 1 & 2 \\ 4 & 1 & 2 & 3 \end{pmatrix}\) は？`, a: 160, tol: 0.0001, e: R`全部の列を第1列に足すと第1列がすべて 10 になり、10 をくくり出せる。あとは行の引き算で三角行列にすると 160（数値計算で確認）。同じ問の C は −96、三次の A は −18 です。`, s: '本書 問7.4.6.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'mc', q: R`本書 問7.4.7.a：4次元のベクトルの組 (i) (1, 0, 0, 1), (0, 1, −1, 1), (0, 0, 1, 1) と (ii) (1, 0, 0, 1), (0, 1, −1, 1), (1, −1, 1, 0) について正しいものはどれですか。`, o: ['(i) は線形独立、(ii) は線形従属', '(i) は線形従属、(ii) は線形独立', 'どちらも線形独立', 'どちらも線形従属'], a: 0, e: R`(ii) は 3本目 = 1本目 − 2本目。本数が次元より少ないので、本書は d×d のディターミナントの代わりに、適当な行を選んだ小行列のディターミナントが0でないかを調べる方法（7.4.7節）を使います。`, s: '本書 問7.4.7.a 改題（解答例はAIによる）', lv: 2 },
          ] },
        ],
      },
      /* ================= T7.5 ================= */
      {
        id: 'T7.5', title: '逆行列と連立一次方程式', pages: '457–470',
        goals: ['逆行列が存在する条件（det ≠ 0）を説明できる', '余因子行列や掃き出し法で逆行列を求められる', '連立一次方程式の解の存在と一意性をディターミナントで判定できる'],
        lessons: [
          { k: 'learn', title: '逆行列の求め方', items: [
            { p: '逆行列の存在と公式', h: R`<div class="box key"><span class="tag">逆行列の存在</span><p>\(AB = I\) となる B が存在する ⇔ \(\det[A] \ne 0\)。このとき B は \(BA = I\) も満たし、ただ一つに決まる。これを \(A^{-1}\) と書く。</p></div>
              <ul><li>余因子を使った公式：\((A^{-1})_{i,j} = \dfrac{(-1)^{i+j}\Delta_{j,i}}{\det[A]}\)（\(\Delta_{j,i}\) は第 j 行・第 i 列を除いた小行列のディターミナント。添え字が入れ替わることに注意）。二次の公式 (7.3.10) はこの特別な場合。</li><li>\((AB)^{-1} = B^{-1}A^{-1}\)、\(\det[A^{-1}] = 1/\det[A]\)。</li></ul>
              <p><b>掃き出し法</b>：行列 A と単位行列 I を横に並べ、行の基本変形で左半分を I にすると、右半分が \(A^{-1}\) になる。行の基本変形は「左からある行列を掛ける」ことなので、全部まとめると \(A^{-1}\) を掛けたことになる、という仕組みです。</p>` },
            { p: '連立一次方程式', h: R`<p>d 個の未知数の連立一次方程式 \(A\boldsymbol{x} = \boldsymbol{c}\) について：</p>
              <ul><li>det[A] ≠ 0 なら、任意の c に対してただ一つの解 \(\boldsymbol{x} = A^{-1}\boldsymbol{c}\)。</li><li>det[A] = 0 なら、解がないか、無数にある。</li><li>右辺が0の \(A\boldsymbol{x} = \boldsymbol{0}\) は、x = 0 以外の解をもつ ⇔ det[A] = 0。これは次の固有値の議論で決定的に重要。</li><li>係数がすべて実数なら、解も実数にとれる。</li></ul>` },
            { t: 'mc', q: R`\(\begin{pmatrix} 1 & 1 & 0 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}^{-1}\) はどれですか。`, o: [M('1 & -1 & 1 \\ 0 & 1 & -1 \\ 0 & 0 & 1'), M('1 & -1 & 0 \\ 0 & 1 & -1 \\ 0 & 0 & 1'), M('1 & 0 & 0 \\ -1 & 1 & 0 \\ 1 & -1 & 1'), M('-1 & 1 & 0 \\ 0 & -1 & 1 \\ 0 & 0 & -1')], a: 0, e: '掛けて I になることを確かめましょう。2つ目は (1,3) 成分が足りず、積の (1,3) 成分が −1 になってしまいます。', s: 'オリジナル' },
            { t: 'num', q: R`連立方程式 x + y + z = 6、x − y + z = 2、2x + y − z = 1 の解の z は？`, a: 3, tol: 0.0001, e: R`1式と2式の差から y = 2、残りから x + z = 4、2x − z = −1 で x = 1、z = 3。係数行列のディターミナントは \(1(1 - 1) - 1(-1 - 2) + 1(1 + 2) = 6 \ne 0\) なので、解はただ一つ。`, s: 'オリジナル' },
          ] },
          { k: 'practice', title: '逆行列の練習', items: [
            { t: 'tf', q: R`\(A\boldsymbol{x} = \boldsymbol{0}\) が x = 0 以外の解をもつのは、det[A] = 0 のときであり、そのときに限る。`, a: true, e: 'det ≠ 0 なら逆行列を掛けて x = 0 しかない。det = 0 なら列ベクトルが線形従属で、0 でない係数の組が解になります。', s: '本書 7.5.3節より', lv: 1 },
            { t: 'num', q: R`det[A] = 4 のとき \(\det[A^{-1}]\) は？`, a: 0.25, tol: 0.0001, e: R`\(\det[A]\det[A^{-1}] = \det[I] = 1\)。`, s: '本書 7.5.1節より', lv: 1 },
            { t: 'mc', q: R`\((AB)^{-1}\) はどれですか（A, B は逆行列をもつ）。`, o: [R`\(B^{-1}A^{-1}\)`, R`\(A^{-1}B^{-1}\)`, R`\(A^{-1} + B^{-1}\)`, R`\((BA)^{-1}\)`], a: 0, e: R`\(AB \cdot B^{-1}A^{-1} = I\)。靴下と靴を脱ぐ順番と同じで、逆順になります。`, s: '本書 7.5.1節より', lv: 1 },
            { t: 'num', q: R`\(\begin{pmatrix} 2 & 0 & 0 \\ 0 & 4 & 0 \\ 0 & 0 & 5 \end{pmatrix}^{-1}\) の (3, 3) 成分は？`, a: 0.2, tol: 0.0001, e: '対角行列の逆行列は、対角成分の逆数を並べたもの。', s: 'オリジナル', lv: 1 },
          ] },
          { k: 'adv', title: '逆行列の論法', items: [
            { t: 'order', q: R`本書 問7.5.1.a：d×d 行列 A, B が AB = A + B を満たすなら AB = BA であることの証明を、正しい順に並べてください。`, items: [R`AB = A + B を \(AB - A - B + I = I\) と書き直す`, R`左辺は \((A - I)(B - I)\) と因数分解できるので \((A - I)(B - I) = I\)`, R`正方行列では片側の逆行列はもう片側の逆行列でもあるので \((B - I)(A - I) = I\)`, R`展開して \(BA - A - B + I = I\)、すなわち BA = A + B = AB`], e: '「機械的に計算すればいいというものではない」と本書が言うとおり、因数分解と逆行列の性質に気づくのが鍵です。', s: '本書 問7.5.1.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'mc', q: '掃き出し法で逆行列が求まる理由として正しいものはどれですか。', o: ['行の基本変形はどれも「左からある正則行列を掛ける」ことなので、A を I にする変形全体は A⁻¹ を掛けることに等しく、同じ変形を I に施すと A⁻¹ になる', '列の基本変形だけを使うから', '行列式が変わらないから', 'A が対称行列だから'], a: 0, e: 'E_k…E_1 A = I なら E_k…E_1 = A⁻¹。同じ操作を I に施した結果 E_k…E_1 I がそのまま A⁻¹ です。', s: '本書 7.5.2節より', lv: 2 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'mc', q: R`本書 問7.5.2.a：\(\begin{pmatrix} 2 & 0 & 5 \\ 0 & 3 & 0 \\ 3 & 2 & 1 \end{pmatrix}^{-1}\) はどれですか。`, o: [R`\(\frac{1}{39}\begin{pmatrix} -3 & -10 & 15 \\ 0 & 13 & 0 \\ 9 & 4 & -6 \end{pmatrix}\)`, R`\(\frac{1}{39}\begin{pmatrix} -3 & 0 & 9 \\ -10 & 13 & 4 \\ 15 & 0 & -6 \end{pmatrix}\)`, R`\(\frac{1}{13}\begin{pmatrix} 1 & 0 & -5 \\ 0 & 13 & 0 \\ -3 & 2 & 2 \end{pmatrix}\)`, R`\(\begin{pmatrix} 1/2 & 0 & 1/5 \\ 0 & 1/3 & 0 \\ 1/3 & 1/2 & 1 \end{pmatrix}\)`], a: 0, e: R`ディターミナントは −39。余因子の行列を転置して −39 で割ります。2つ目は転置を忘れた形。成分ごとに逆数をとる4つ目は典型的な誤りです。元の行列に掛けて I になることを確かめましょう。`, s: '本書 問7.5.2.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`本書 問7.5.2.a：\(\begin{pmatrix} -5 & 1 & 7 \\ 1 & 7 & -5 \\ 7 & -5 & 1 \end{pmatrix}^{-1}\) の (1, 1) 成分を小数第4位まで求めてください。`, a: 0.0556, tol: 0.0002, e: R`ディターミナントは −324、逆行列は \(\frac{1}{324}\begin{pmatrix} 18 & 36 & 54 \\ 36 & 54 & 18 \\ 54 & 18 & 36 \end{pmatrix}\) で、(1, 1) 成分は 1/18 = 0.0556。同じ問の \(\begin{pmatrix} 1 & 4 & 3 \\ 3 & 6 & 7 \\ 4 & 1 & 9 \end{pmatrix}\) はディターミナント −12 です。`, s: '本書 問7.5.2.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'mc', q: R`本書 問7.5.2.a：\(\begin{pmatrix} 0 & 2 & 0 & 0 \\ 1 & 0 & 1 & 0 \\ 0 & 0 & 0 & 4 \\ 0 & 0 & 3 & 0 \end{pmatrix}^{-1}\) はどれですか。`, o: [M('0 & 1 & 0 & -1/3 \\ 1/2 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1/3 \\ 0 & 0 & 1/4 & 0'), M('0 & 1/2 & 0 & 0 \\ 1 & 0 & 1 & 0 \\ 0 & 0 & 0 & 1/4 \\ 0 & 0 & 1/3 & 0'), M('0 & 1 & 0 & 0 \\ 1/2 & 0 & 0 & 0 \\ 0 & 0 & 0 & 1/3 \\ 0 & 0 & 1/4 & 0'), '逆行列はない'], a: 0, e: R`0 の多い行列は、連立方程式として直接解くのが早い。y = (第1式)/2、w と z は第3・4式から、残りの x = (第2式) − z。3つ目は x の式の −z の寄与（(1, 4) 成分の −1/3）を落としています。`, s: '本書 問7.5.2.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'mc', q: R`本書 問7.5.2.b 改題：ディターミナントの計算に使う行の変形（a′ 行の入れ替え、b′ ある行の α 倍を別の行に足す、c′ 行を定数倍する）は、左から行列 X, Y, Z を掛けることにあたります。それぞれのディターミナントの組として正しいものはどれですか。`, o: [R`det X = −1、det Y = 1、det Z = \(\alpha_1\cdots\alpha_d\)`, 'det X = 1、det Y = 1、det Z = 1', R`det X = −1、det Y = α、det Z = \(\alpha_1\cdots\alpha_d\)`, 'すべて0'], a: 0, e: R`\(\det[XA] = \det X\det A\) なので、変形の規則「入れ替えで符号反転、足し込みで不変、定数倍で定数倍」がそのまま積の公式で説明できます。`, s: '本書 問7.5.2.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'order', q: R`本書 問7.5.3.a：同次方程式 \(A\boldsymbol{x} = \boldsymbol{0}\) の解 \(\boldsymbol{x}_1, \boldsymbol{x}_2\) の線形結合も解であることの証明を、正しい順に並べてください。`, items: [R`\(A\boldsymbol{x}_1 = \boldsymbol{0}\)、\(A\boldsymbol{x}_2 = \boldsymbol{0}\) を仮定する`, R`行列とベクトルの積の線形性 (7.2.52) より \(A(\alpha\boldsymbol{x}_1 + \beta\boldsymbol{x}_2) = \alpha A\boldsymbol{x}_1 + \beta A\boldsymbol{x}_2\)`, R`仮定を代入すると \(\alpha\boldsymbol{0} + \beta\boldsymbol{0} = \boldsymbol{0}\)`, R`よって \(\alpha\boldsymbol{x}_1 + \beta\boldsymbol{x}_2\) も解`], e: '解全体が線形空間（部分空間）をなす、ということです。非同次方程式の解にはこの性質はありません。', s: '本書 問7.5.3.a 改題', lv: 1 },
          ] },
        ],
      },
      /* ================= T7.6 ================= */
      {
        id: 'T7.6', title: '行列の固有値、固有ベクトル、対角化', pages: '470–504',
        goals: ['特性方程式から固有値を求め、固有ベクトルを計算できる', '固有値の和・積とトレース・ディターミナントの関係を使える', '対角化の条件を理解し、対角化を使って行列のべき乗を計算できる（フィボナッチ数列など）', 'エルミート行列・実対称行列・ユニタリー行列の固有値の性質を説明できる', '二次形式の標準形と主成分分析に対角化を応用できる', '変分原理・極分解・特異値分解の内容を知っている（上級）'],
        lessons: [
          { k: 'learn', title: '固有値と固有ベクトル', items: [
            { p: '定義と特性方程式', h: R`<div class="box def"><span class="tag">固有値・固有ベクトル</span><p>\(A\boldsymbol{v} = \lambda\boldsymbol{v}\) を満たす複素数 λ と、ゼロでないベクトル v を、A の固有値・固有ベクトルという。</p></div>
              <p>\((A - \lambda I)\boldsymbol{v} = \boldsymbol{0}\) がゼロでない解をもつ条件は、7.5節より</p>
              \[\det[A - \lambda I] = 0 \quad\text{（特性方程式）}\]
              <p>これは λ の d 次方程式なので、代数学の基本定理により（重複を込めて）ちょうど d 個の複素数解をもちます。<b>実行列でも固有値は一般に複素数</b>です（回転行列が典型例）。</p>
              <ul><li>固有値の和はトレース：\(\sum_i\lambda_i = \mathrm{Tr}[A]\)。</li><li>固有値の積はディターミナント：\(\prod_i\lambda_i = \det[A]\)。</li><li>二次なら特性方程式は \(\lambda^2 - (\mathrm{Tr}A)\lambda + \det A = 0\)。</li><li>射影行列（\(P^2 = P\)）の固有値は0か1（本書 問7.6.1.b）。</li></ul>` },
            { p: 'シューア分解', h: R`<div class="box key"><span class="tag">定理 7.38（シューア分解）</span><p>任意の正方行列 A に対し、\(U^{-1}AU\) が上三角行列になるユニタリー行列 U が存在する。対角成分は A の固有値。</p></div>
              <p>上三角行列のトレースとディターミナントは対角成分の和と積なので、上の「和＝トレース、積＝ディターミナント」がすぐに出ます。対角化できない行列にも使えるのが強みです。</p>` },
            { t: 'mc', q: R`本書 問7.6.2.a より：\(\begin{pmatrix} -1 & 1 \\ 10 & 2 \end{pmatrix}\) の固有値はどれですか。`, o: ['−3 と 4', '−1 と 2', '3 と −4', '1 と 10'], a: 0, e: R`特性方程式 \(\lambda^2 - \lambda - 12 = 0\)（トレース1、ディターミナント −2 − 10 = −12）。\((\lambda - 4)(\lambda + 3) = 0\)。`, s: '本書 問7.6.2.a 改題' },
            { t: 'num', q: R`本書 問7.6.2.a より：\(\begin{pmatrix} 1 & -1 & 0 \\ 1 & 2 & 1 \\ -2 & 1 & -1 \end{pmatrix}\) の固有値は −1, 1, 2 です。この行列のディターミナントは？`, a: -2, tol: 0.0001, e: R`固有値の積 (−1)(1)(2) = −2。直接計算しても \(1(-2 - 1) + 1(-1 + 2) + 0 = -2\)。固有値の和 2 もトレース 1 + 2 − 1 = 2 と一致します。`, s: '本書 問7.6.2.a 改題' },
            { t: 'order', q: R`本書 問7.6.1.b：射影行列（\(P^2 = P\)）の固有値が0か1であることの証明を、正しい順に並べてください。`, items: [R`λ を固有値、v ≠ 0 を固有ベクトルとして \(P\boldsymbol{v} = \lambda\boldsymbol{v}\)`, R`もう一度 P を掛けて \(P^2\boldsymbol{v} = \lambda^2\boldsymbol{v}\)`, R`\(P^2 = P\) なので \(\lambda^2\boldsymbol{v} = \lambda\boldsymbol{v}\)`, R`v ≠ 0 より \(\lambda^2 = \lambda\)、すなわち λ = 0 または 1`], e: '「行列が満たす多項式の関係は、固有値も満たす」という論法です。', s: '本書 問7.6.1.b 改題' },
          ] },
          { k: 'learn', title: '対角化と行列のべき乗', items: [
            { p: '対角化', h: R`<p>d 本の線形独立な固有ベクトル \(\boldsymbol{v}_1, \ldots, \boldsymbol{v}_d\) があれば、それを並べた \(P = (\boldsymbol{v}_1, \ldots, \boldsymbol{v}_d)\) は正則で</p>
              \[P^{-1}AP = \begin{pmatrix} \lambda_1 & & \\ & \ddots & \\ & & \lambda_d \end{pmatrix} =: D\]
              <p>と<b>対角化</b>できます。固有値がすべて異なれば、固有ベクトルは自動的に線形独立なので対角化できます。すると</p>
              \[A^n = PD^nP^{-1}, \qquad D^n = \mathrm{diag}(\lambda_1^n, \ldots, \lambda_d^n)\]
              <p>と、べき乗が一気に計算できます。</p>
              <div class="box warn"><span class="tag">注意</span><p>\(\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\) は固有値1が二重で、固有ベクトルは (1, 0) の方向しかない。対角化できない行列も存在します（それでもシューア分解はできる）。</p></div>` },
            { p: '回転行列とフィボナッチ数列', h: R`<ul><li>回転行列 \(O_\theta\) の固有値は \(e^{\pm i\theta}\)、固有ベクトルは \(\frac{1}{\sqrt2}(1, \mp i)^{\mathrm{t}}\)（本書 問7.6.2.b）。\(O_\theta O_\varphi = O_{\theta+\varphi}\) は、対角化した表示では \(e^{i\theta}e^{i\varphi} = e^{i(\theta+\varphi)}\) という指数法則にすぎません。</li><li>フィボナッチ数列 \(f_n = f_{n-1} + f_{n-2}\) は \(\begin{pmatrix} f_n \\ f_{n-1} \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} f_{n-1} \\ f_{n-2} \end{pmatrix}\) と書けるので、行列のべき乗の問題。固有値 \(\phi = \frac{1 + \sqrt5}{2}\)、\(\psi = \frac{1 - \sqrt5}{2}\) を使って \(f_n = \frac{\phi^n - \psi^n}{\sqrt5}\)（本書 問7.6.2.c）。|ψ| が1より小さいので、\(f_{n+1}/f_n \to \phi \approx 1.618\)（黄金比）。</li></ul>` },
            { t: 'mc', q: R`本書 問7.6.2.b：回転行列 \(O_\theta = \begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}\) の固有値はどれですか。`, o: [R`\(e^{i\theta}\) と \(e^{-i\theta}\)`, R`\(\cos\theta\) と \(\sin\theta\)`, '1 と −1', R`\(\theta\) と \(-\theta\)`], a: 0, e: R`特性方程式 \(\lambda^2 - 2\cos\theta\,\lambda + 1 = 0\) の解は \(\cos\theta \pm i\sin\theta = e^{\pm i\theta}\)。θ が π の整数倍でなければ実固有値はありません（実平面で向きを変えないベクトルがないのだから当然）。`, s: '本書 問7.6.2.b 改題' },
            { t: 'num', q: R`本書 問7.6.2.c：フィボナッチ数列（\(f_1 = f_2 = 1\)）の \(f_{20}\) は？`, a: 6765, tol: 0.5, e: R`\(f_n = (\phi^n - \psi^n)/\sqrt5\) で n = 20 とすると 6765。\(\psi^{20}\) は非常に小さいので、\(\phi^{20}/\sqrt5 \approx 6765.00003\) を丸めるだけでも求まります。`, s: '本書 問7.6.2.c 改題' },
            { t: 'mc', q: R`\(\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}^5\) はどれですか（固有値3, 1 で対角化してください）。`, o: [M('122 & 121 \\ 121 & 122'), M('32 & 1 \\ 1 & 32'), M('243 & 0 \\ 0 & 1'), M('122 & 120 \\ 120 & 122')], a: 0, e: R`固有ベクトル (1, 1)/√2 と (1, −1)/√2 で \(A^5 = \frac12${pm('3^5 + 1 & 3^5 - 1 \\ 3^5 - 1 & 3^5 + 1')}\)。\(3^5 = 243\) なので (243 + 1)/2 = 122、(243 − 1)/2 = 121。`, s: 'オリジナル' },
          ] },
          { k: 'practice', title: '固有値と対角化の練習', items: [
            { t: 'mc', q: R`本書 問7.6.2.a より：\(\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}\) の固有値はどれですか。`, o: ['2 + i と 2 − i', '1 と 3', '2 と −1', '実数の固有値 2（二重）'], a: 0, e: R`\(\lambda^2 - 4\lambda + 5 = 0\) より \(\lambda = 2 \pm i\)。この行列は \(\sqrt5\) 倍の回転行列（回転角 \(\arctan(1/2)\)）です。`, s: '本書 問7.6.2.a 改題', lv: 1 },
            { t: 'num', q: R`本書 問7.6.2.a より：\(\begin{pmatrix} -1 & 1 \\ -2 & -4 \end{pmatrix}\) の2つの固有値のうち、大きい方は？`, a: -2, tol: 0.0001, e: R`トレース −5、ディターミナント 4 + 2 = 6 なので \(\lambda^2 + 5\lambda + 6 = 0\)、λ = −2, −3。`, s: '本書 問7.6.2.a 改題', lv: 1 },
            { t: 'tf', q: R`\(\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\) は対角化できる。`, a: false, e: R`固有値は1（二重）だけで、\((A - I)\boldsymbol{v} = \boldsymbol{0}\) の解は (1, 0) の定数倍しかない。線形独立な固有ベクトルが2本とれないので対角化できません。`, s: '本書 7.6.2節より', lv: 1 },
            { t: 'num', q: R`\(f_{n+1}/f_n\)（フィボナッチ数列の隣り合う項の比）の極限を小数第3位まで答えてください。`, a: 1.618, tol: 0.0006, e: R`\(\phi = (1 + \sqrt5)/2 = 1.6180\ldots\)。`, s: '本書 問7.6.2.c 改題', lv: 1 },
            { t: 'tf', q: '実数を成分にもつ行列の固有値は、すべて実数である。', a: false, e: '回転行列のように、実行列でも複素数の固有値をもつことがあります。複素固有値は共役な対で現れます。', s: '本書 7.6.1節より', lv: 1 },
          ] },
          { k: 'learn', title: 'エルミート行列と実対称行列', items: [
            { p: 'エルミート行列の対角化', h: R`<div class="box key"><span class="tag">エルミート行列（\(A^\dagger = A\)）</span><ul><li>固有値はすべて実数。</li><li>異なる固有値に対応する固有ベクトルは直交する。</li><li>ユニタリー行列 U で対角化できる：\(U^\dagger AU = D\)（縮退があってもよい）。</li></ul></div>
              <p>証明の要：\(\lambda\langle\boldsymbol{v}, \boldsymbol{v}\rangle = \langle\boldsymbol{v}, A\boldsymbol{v}\rangle = \langle A\boldsymbol{v}, \boldsymbol{v}\rangle = \lambda^*\langle\boldsymbol{v}, \boldsymbol{v}\rangle\)。量子力学で物理量がエルミート行列で表されるのは、測定値（固有値）が実数であるべきだからです。</p>
              <p>実対称行列はエルミート行列の特別な場合で、固有ベクトルを実にとれ、<b>直交行列</b>で対角化できます：\(O^{\mathrm{t}}AO = D\)。縮退した固有値では、その固有空間の中で直交する固有ベクトルを選び直します（本書 問7.6.4.a）。</p>` },
            { p: '二次形式の標準形', h: R`<p>\(ax^2 + 2bxy + cy^2 = \langle\boldsymbol{x}, A\boldsymbol{x}\rangle\)、\(A = \begin{pmatrix} a & b \\ b & c \end{pmatrix}\)。A を直交行列（回転）で対角化し、新しい座標 (X, Y) をとると</p>
              \[\lambda_1X^2 + \lambda_2Y^2\]
              <p>と交差項が消えます（<b>標準形</b>）。固有値が両方正なら楕円、符号が異なれば双曲線です。</p>
              ${FIG.plot({ fns: [{ f: (x) => (-x + Math.sqrt(Math.max(0, 12 - 3 * x * x))) / 2, xr: [-2, 2], n: 400, cls: 'fg-curve' }, { f: (x) => (-x - Math.sqrt(Math.max(0, 12 - 3 * x * x))) / 2, xr: [-2, 2], n: 400, cls: 'fg-curve' }, { f: (x) => x, cls: 'fg-c2', dash: true, lab: '短軸（固有値 3/2）', labx: -2.55, anchor: 'start' }, { f: (x) => -x, cls: 'fg-c3', dash: true, lab: '長軸（固有値 1/2）', labx: -2.9, anchor: 'start' }], xr: [-3, 3], yr: [-2.8, 2.8], xlab: 'x', ylab: 'y', h: 300, label: '二次形式 x²+xy+y²=3 の楕円と主軸' })}
              <p class="figcap">\(x^2 + xy + y^2 = 3\)。主軸は y = ±x の方向で、標準形は \(\frac32X^2 + \frac12Y^2 = 3\)（本書 問7.6.4.c）。</p>` },
            { p: '主成分分析', h: R`<p>平均を0にそろえた d 成分のデータ \(\boldsymbol{x}^{(1)}, \ldots, \boldsymbol{x}^{(N)}\) を、単位ベクトル e 方向の成分 \(\langle\boldsymbol{e}, \boldsymbol{x}^{(n)}\rangle\) 一つで特徴づけたい。そのばらつき</p>
              \[V(\boldsymbol{e}) = \frac1N\sum_{n=1}^{N}\langle\boldsymbol{e}, \boldsymbol{x}^{(n)}\rangle^2 = \langle\boldsymbol{e}, C\boldsymbol{e}\rangle, \qquad (C)_{i,j} = \frac1N\sum_{n}x_i^{(n)}x_j^{(n)}\]
              <p>を最大にする e は、分散共分散行列 C（実対称）の<b>最大固有値の固有ベクトル</b>で、最大値はその固有値です。これが第1主成分。C の固有値はすべて0以上です（固有値 = V(e) ≥ 0）。</p>
              <p class="q-note">統計コースの「散布図と相関」とつながる話題です。データの図形が「最も伸びている方向」を探していることになります。</p>` },
            { t: 'mc', q: R`本書 問7.6.3.a より：エルミート行列 \(\begin{pmatrix} 1 & -i \\ i & 1 \end{pmatrix}\) の固有値はどれですか。`, o: ['0 と 2', '1 + i と 1 − i', '1 と 1', '−1 と 1'], a: 0, e: R`トレース2、ディターミナント 1 − (−i)(i) = 1 − 1 = 0 なので、λ = 0, 2。エルミート行列らしく実数です。固有ベクトルは \((1, i)^{\mathrm{t}}/\sqrt2\)（固有値2）と \((1, -i)^{\mathrm{t}}/\sqrt2\)（固有値0）。実際に掛けて確かめましょう。`, s: '本書 問7.6.3.a 改題' },
            { t: 'mc', q: R`本書 問7.6.4.c：\(3x^2 + 4\sqrt3\,xy - y^2 = 15\) はどんな図形ですか。`, o: ['双曲線', '楕円', '放物線', '2本の直線'], a: 0, e: R`\(A = \begin{pmatrix} 3 & 2\sqrt3 \\ 2\sqrt3 & -1 \end{pmatrix}\) の固有値は 5 と −3（トレース2、ディターミナント −3 − 12 = −15）。標準形 \(5X^2 - 3Y^2 = 15\)、すなわち \(\frac{X^2}{3} - \frac{Y^2}{5} = 1\)。`, s: '本書 問7.6.4.c 改題' },
          ] },
          { k: 'practice', title: 'エルミート行列・実対称行列の練習', items: [
            { t: 'num', q: R`本書 問7.6.4.b より：実対称行列 \(\begin{pmatrix} 7 & 6 \\ 6 & 2 \end{pmatrix}\) の大きい方の固有値は？`, a: 11, tol: 0.0001, e: R`\(\lambda^2 - 9\lambda - 22 = 0\)、\((\lambda - 11)(\lambda + 2) = 0\)。固有ベクトル (3, 2) と (2, −3) は直交しています。`, s: '本書 問7.6.4.b 改題', lv: 1 },
            { t: 'mc', q: R`本書 問7.6.4.b より：\(E = \begin{pmatrix} 2 & 1 & 1 \\ 1 & 2 & 1 \\ 1 & 1 & 2 \end{pmatrix}\) の固有値はどれですか。`, o: ['4, 1, 1', '2, 2, 2', '3, 2, 1', '4, 2, 0'], a: 0, e: R`E = I + J（J は全成分1の行列）。J の固有値は 3, 0, 0 なので E は 4, 1, 1。固有値1は縮退していて、(1, 1, 1) に直交する平面の中から直交する2本を選んで直交行列を作ります。`, s: '本書 問7.6.4.b 改題', lv: 2 },
            { t: 'mc', q: R`本書 問7.6.4.b より：\(D = \begin{pmatrix} 6 & 2 & -2 \\ 2 & 5 & 0 \\ -2 & 0 & 7 \end{pmatrix}\) の固有値はどれですか。`, o: ['3, 6, 9', '2, 5, 7', '1, 8, 9', '6, 6, 6'], a: 0, e: R`トレース18 = 3 + 6 + 9、ディターミナント 162 = 3·6·9 で整合します。ヒントにあるとおり、特性方程式は展開する前に整理すると因数分解しやすくなります。`, s: '本書 問7.6.4.b 改題', lv: 2 },
            { t: 'mc', q: R`本書 問7.6.4.c：\(x^2 + xy + y^2 = 3\) はどんな図形ですか。`, o: ['主軸が y = ±x 方向の楕円', '双曲線', '円', '主軸が x 軸・y 軸方向の楕円'], a: 0, e: R`固有値 3/2（(1, 1) 方向）と 1/2（(1, −1) 方向）が両方正なので楕円。標準形 \(\frac{X^2}{2} + \frac{Y^2}{6} = 1\) で、(1, −1) 方向に長い。`, s: '本書 問7.6.4.c 改題', lv: 1 },
            { t: 'tf', q: R`データの分散共分散行列 C の固有値は、すべて0以上である。`, a: true, e: R`規格化した固有ベクトル e について \(\lambda = \langle\boldsymbol{e}, C\boldsymbol{e}\rangle = V(\boldsymbol{e}) \ge 0\)。`, s: '本書 (7.6.104)', lv: 1 },
            { t: 'mc', q: R`主成分分析で、ばらつき \(V(\boldsymbol{e}) = \langle\boldsymbol{e}, C\boldsymbol{e}\rangle\) を最大にする単位ベクトル e はどれですか。`, o: ['C の最大固有値に対応する固有ベクトル', 'C の最小固有値に対応する固有ベクトル', 'データの平均ベクトルの方向', 'C の第1列の方向'], a: 0, e: R`e を C の正規直交な固有ベクトルで展開すると \(V = \sum\lambda_i|c_i|^2\)（\(\sum|c_i|^2 = 1\)）。最大固有値に全部の重みを置いたときが最大です。`, s: '本書 7.6.4節より', lv: 2 },
          ] },
          { k: 'learn', title: 'ユニタリー行列と上級の話題', items: [
            { p: 'ユニタリー行列の固有値', h: R`<ul><li>ユニタリー行列 U の固有値は絶対値1：\(|\lambda| = 1\)。U は長さを変えないので、\(|U\boldsymbol{v}| = |\lambda||\boldsymbol{v}| = |\boldsymbol{v}|\)。</li><li>異なる固有値の固有ベクトルは直交する（本書 問7.6.5.a）。</li><li>ユニタリー行列もユニタリー行列で対角化できる。</li></ul>
              <p>エルミート行列もユニタリー行列も、\(AA^\dagger = A^\dagger A\) を満たす「正規行列」の仲間で、ユニタリー対角化できるのは正規行列の特徴です。</p>` },
            { p: '交換するエルミート行列・変分原理', h: R`<ul><li>交換するエルミート行列 A, B（[A, B] = 0）は、同じユニタリー行列で同時に対角化できる。A の固有値が縮退していなければ、A の固有ベクトルはそのまま B の固有ベクトル（本書 問7.6.6.a）。量子力学の「同時に確定する物理量」です。</li><li>変分原理：エルミート行列の最大固有値は \(\max_{|\boldsymbol{v}| = 1}\langle\boldsymbol{v}, A\boldsymbol{v}\rangle\)、最小固有値は min。うまく選んだ v で ⟨v, Av⟩ を計算すれば、固有値の評価が得られます。</li><li>ミニマックス原理から、エルミート行列の大小関係 A ≥ B（任意の v で ⟨v, Av⟩ ≥ ⟨v, Bv⟩）は、大きい順に並べた固有値の大小関係 \(a_i \ge b_i\) を意味する（定理 7.53）。当たり前そうだが証明は当たり前ではない、と本書は強調しています。</li></ul>` },
            { p: '極分解と特異値分解', h: R`<div class="box key"><span class="tag">定理 7.55・7.56</span><ul><li>極分解：任意の正方行列は \(A = WC\)（W ユニタリー、C は非負のエルミート行列 \(\sqrt{A^\dagger A}\)）。複素数の \(z = e^{i\theta}r\) の行列版。</li><li>特異値分解：\(A = UDV^\dagger\)（U, V ユニタリー、D は成分が非負の対角行列）。D の対角成分（特異値）は \(A^\dagger A\) の固有値の平方根。</li></ul><p>A が実行列なら W, U, V は直交行列にとれる。</p></div>
              <p>エルミート行列でも正規行列でもない、<b>任意の</b>行列に使えるのがポイントです。</p>` },
            { t: 'mc', q: R`本書 問7.6.6.a 改題：\(A = \begin{pmatrix} 1 & 1 & 0 \\ 1 & 2 & i \\ 0 & -i & 1 \end{pmatrix}\)（固有値 3, 1, 0）と \(B = \begin{pmatrix} 2 & 8 & 0 \\ 8 & 10 & 8i \\ 0 & -8i & 2 \end{pmatrix}\) について [A, B] = O です。B の固有値はどれですか。`, o: ['18, 2, −6', '3, 1, 0', '24, 8, 0', '14, 2, 2'], a: 0, e: R`A の固有値は縮退していないので、A の固有ベクトルはそのまま B の固有ベクトル。それぞれに B を掛けると 18, 2, −6 が得られます。実は B = 8A − 6I なので、8 × (3, 1, 0) − 6 と考えても同じです。`, s: '本書 問7.6.6.a 改題（解答例はAIによる）' },
          ] },
          { k: 'adv', title: '固有値の上級演習', items: [
            { t: 'order', q: R`本書 問7.6.5.a：ユニタリー行列 U の異なる固有値 λ, μ の固有ベクトル u, v が直交することの証明を、正しい順に並べてください。`, items: [R`U はユニタリーなので \(\langle U\boldsymbol{u}, U\boldsymbol{v}\rangle = \langle\boldsymbol{u}, U^\dagger U\boldsymbol{v}\rangle = \langle\boldsymbol{u}, \boldsymbol{v}\rangle\)`, R`左辺は \(\langle\lambda\boldsymbol{u}, \mu\boldsymbol{v}\rangle = \lambda^*\mu\langle\boldsymbol{u}, \boldsymbol{v}\rangle\)`, R`|λ| = 1 より \(\lambda^* = 1/\lambda\) なので \((\mu/\lambda - 1)\langle\boldsymbol{u}, \boldsymbol{v}\rangle = 0\)`, R`λ ≠ μ なので \(\langle\boldsymbol{u}, \boldsymbol{v}\rangle = 0\)`], e: 'エルミート行列の場合の証明と同じ型です。', s: '本書 問7.6.5.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`\(A = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}\) の特異値のうち大きい方を小数第3位まで求めてください。`, a: 6.708, tol: 0.0006, e: R`\(A^{\mathrm{t}}A = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}\) の固有値は 45 と 5。特異値は \(\sqrt{45} = 6.708\) と \(\sqrt5 = 2.236\)。積 \(\sqrt{225} = 15\) は |det A| = 15 と一致します。A の固有値（3 と 5）とは別物であることに注意。`, s: 'オリジナル', lv: 3 },
            { t: 'mc', q: R`本書 問7.6.3.a より：\(C = \begin{pmatrix} 2 & -i & 1 \\ i & 2 & -i \\ 1 & i & 2 \end{pmatrix}\) の固有値はどれですか。`, o: ['3, 3, 0', '2, 2, 2', '4, 1, 1', '3, 2, 1'], a: 0, e: R`トレース6、固有値の一つが0（(1, −i, −1) に掛けると0になる）。残りは縮退した3で、その固有空間から直交する2本を選んでユニタリー行列を作ります。`, s: '本書 問7.6.3.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'tf', q: '変分原理によると、エルミート行列 A の最大固有値は、単位ベクトル v についての ⟨v, Av⟩ の最大値に等しい。', a: true, e: R`v を正規直交な固有ベクトルで展開すれば \(\langle\boldsymbol{v}, A\boldsymbol{v}\rangle = \sum\lambda_i|c_i|^2\) で、最大値は最大固有値。どんな v を試しても、得られるのは最大固有値の下からの評価です。`, s: '本書 7.6.6節より', lv: 2 },
          ] },
          { k: 'practice', title: '本書の演習（補充）', items: [
            { t: 'mc', q: R`本書 問7.6.1.a：(7.2.34) の行列 \(A = \begin{pmatrix} -1/2 & -\sqrt3/2 \\ \sqrt3/2 & -1/2 \end{pmatrix}\) と \(B = \begin{pmatrix} -1/2 & -7/8 \\ 6/7 & -1/2 \end{pmatrix}\) の固有値はどれですか。`, o: [R`どちらも \(e^{\pm2\pi i/3} = -\frac12 \pm \frac{\sqrt3}{2}i\)`, R`A は \(e^{\pm2\pi i/3}\)、B は実数`, 'どちらも 1 と −1', R`A は \(e^{\pm2\pi i/3}\)、B は \(-\frac12 \pm \frac{7}{8}i\)`], a: 0, e: R`どちらもトレース −1、ディターミナント 1 なので、特性方程式は同じ \(\lambda^2 + \lambda + 1 = 0\)。固有値が1の3乗根なので、対角化すれば \(A^3 = B^3 = I\) がすぐ分かります（問7.2.1.d の種明かし）。`, s: '本書 問7.6.1.a 改題', lv: 2 },
          ] },
        ],
      },
      /* ================= T7.7 ================= */
      {
        id: 'T7.7', title: '実行列の固有値と固有ベクトル', pages: '504–537',
        goals: ['ペロン・フロベニウスの定理の条件（実・非対角非負・連結性）を判定できる', '確率行列とマルコフ連鎖の定常分布を求められる', '強い連結性と定常分布への収束の関係を説明できる', '詳細つり合いの条件を理解し、それが成り立たない例を説明できる', 'グーグルのページランクの仕組みを行列で説明できる'],
        lessons: [
          { k: 'learn', title: 'ペロン・フロベニウスの定理', items: [
            { p: '三つの条件', h: R`<p>d×d 行列 A について：</p><ol><li>(i) 実行列。</li><li>(ii) 非対角成分が非負（i ≠ j で \((A)_{i,j} \ge 0\)）。</li><li>(iii) 連結性：\((A)_{i,j} \ne 0\) のとき「j → i」とつながるとして、どの番号からどの番号へも矢印をたどって行ける（標準的な用語では「既約性」）。</li></ol>
              <div class="box key"><span class="tag">定理 7.57（ペロン・フロベニウスの定理）</span><p>(i)(ii)(iii) を満たす行列には、実数の固有値 \(\lambda_{\mathrm{pf}}\) があり、その固有ベクトルは全成分を正にとれる。\(\lambda_{\mathrm{pf}}\) は縮退しておらず、他の固有値 λ は \(\mathrm{Re}\,\lambda < \lambda_{\mathrm{pf}}\) を満たす。</p></div>
              <ul><li>対角成分も非負なら（定理 7.61）、\(|\lambda| \le \lambda_{\mathrm{pf}}\)。さらに<b>強い連結性</b>（iii'）（ある n で \(A^n\) の全成分が正）があれば \(|\lambda| < \lambda_{\mathrm{pf}}\)。</li><li>成分がすべて正の固有ベクトルは、ペロン・フロベニウス固有ベクトルしかない（定理 7.58）。</li><li>実対称行列版は、量子力学で「基底状態が縮退せず、波動関数が正にとれる」ことにつながる。</li></ul>
              <p class="q-note">これまでの多くの性質と違い、\(P^{-1}AP\) で保たれない性質だという点で異色の定理です。</p>` },
            { t: 'mc', q: R`次の行列のうち、ペロン・フロベニウスの定理の条件 (i)(ii)(iii) を<b>満たさない</b>ものはどれですか。`, o: [M('4 & 5 & 0 \\ 2 & -4 & 0 \\ 3 & 7 & 6'), M('7 & 0 & 0 & 3 \\ 8 & -5 & 0 & 0 \\ 0 & 4 & 2 & 0 \\ 0 & 0 & 3 & -4'), M('0 & 1 \\ 1 & 0'), M('-1 & 2 \\ 3 & -5')], a: 0, e: R`一つ目は、第3列の非対角成分が0なので3から1・2への矢印がなく、連結性 (iii) が成り立ちません（本書 (7.7.2) の B）。二つ目は 1→2→3→4→1 と一周つながっています（本書 (7.7.1) の A）。対角成分が負でも (ii) には関係しません。`, s: '本書 (7.7.1)(7.7.2) より' },
          ] },
          { k: 'learn', title: '確率行列とマルコフ連鎖', items: [
            { p: '確率行列', h: R`<p>Ω 個の状態をとる系で、状態 j から i へ1ステップで移る確率を \(T_{i,j}\) とします（本書の流儀では<b>列</b>が「移る前」）。</p>
              \[T_{i,j} \ge 0, \qquad \sum_{i=1}^{\Omega}T_{i,j} = 1 \quad\text{（各列の和が1）}\]
              <p>を満たす行列が<b>確率行列</b>。確率分布（成分の和が1の非負ベクトル）は \(\boldsymbol{p}(t + 1) = T\boldsymbol{p}(t)\) と時間発展します（マルコフ連鎖）。</p>
              <ul><li>行ベクトル (1, …, 1) が左から掛けて変わらないので、<b>1 はいつも固有値</b>（定理 7.62）。</li><li>任意の固有値は |λ| ≤ 1（本書 問7.7.2.a）。</li><li>連結性があれば、ペロン・フロベニウス固有値は1で、その正の固有ベクトルを規格化したものが<b>定常分布</b> \(\boldsymbol{p}^{(s)}\)（\(T\boldsymbol{p}^{(s)} = \boldsymbol{p}^{(s)}\)）。</li></ul>
              <div class="box key"><span class="tag">定理 7.64（収束定理）</span><p>強い連結性 (iii') をもつ確率行列では、どんな初期分布から出発しても \(\lim_{N\to\infty}\boldsymbol{p}(N) = \boldsymbol{p}^{(s)}\)。</p></div>
              <p>強い連結性がないと収束しないことがあります：\(T = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\)（2つの状態を毎回行き来する）は連結だが、固有値 −1 があり、分布は振動し続けます。</p>` },
            { p: '詳細つり合い', h: R`<p>すべての i, j について</p>
              \[T_{i,j}\,p_j^{(s)} = T_{j,i}\,p_i^{(s)}\]
              <p>が成り立つとき、詳細つり合いの条件を満たすといいます（i から j への確率の流れと、j から i への流れが個別につり合う）。j で和をとれば \(T\boldsymbol{p}^{(s)} = \boldsymbol{p}^{(s)}\) が出るので、<b>詳細つり合い ⇒ 定常分布</b>。逆は成り立ちません。統計力学のモンテカルロ法では、カノニカル分布について詳細つり合いを満たす T を作って使います（規格化定数 Z が不要になるのが利点）。</p>` },
            { t: 'num', q: R`確率行列 \(T = \begin{pmatrix} 0.9 & 0.3 \\ 0.1 & 0.7 \end{pmatrix}\) の定常分布の第1成分 \(p_1^{(s)}\) は？`, a: 0.75, tol: 0.0001, e: R`\(0.1p_1 = 0.3p_2\)（1→2 の流れと 2→1 の流れのつり合い）と \(p_1 + p_2 = 1\) から \(p_1 = 3/4\)。`, s: 'オリジナル' },
            { t: 'tf', q: R`確率行列 \(\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}\) では、どんな初期分布から始めても定常分布 (1/2, 1/2) に収束する。`, a: false, e: R`(1, 0) から始めると (0, 1), (1, 0), … と振動し続けます。連結性はあるが強い連結性（ある n で \(T^n\) の全成分が正）がないため、収束定理が使えない例です。`, s: '本書 7.7.2節より' },
          ] },
          { k: 'learn', title: 'グーグルのページランク', items: [
            { p: 'リンク行列とグーグル行列', h: R`<p>Ω 個のページがあり、ページ j が \(\ell_j\) 個のページにリンクを張っているとき、リンク先 i について \(L_{i,j} = 1/\ell_j\)、それ以外は0とするのが<b>リンク行列</b>（確率行列）。「多くの、重要なページからリンクされるページほど重要」という考えで決まる重要度 r は、\(L\boldsymbol{r} = \boldsymbol{r}\)、つまり固有値1の固有ベクトルです（ランダムにリンクをたどる閲覧者の定常分布）。</p>
              <p>現実のネットワークでは、(1) 連結性がない、(2) 辛うじて連結でも、1以外で絶対値最大の固有値が1に近く、収束が極めて遅い、という問題があります。そこで<b>グーグル行列</b></p>
              \[G = \alpha L + \frac{1 - \alpha}{\Omega}\begin{pmatrix} 1 & \cdots & 1 \\ \vdots & & \vdots \\ 1 & \cdots & 1 \end{pmatrix} \qquad (0 < \alpha < 1)\]
              <p>を使います。確率 α でリンクをたどり、1 − α でランダムなページに飛ぶ閲覧者のモデルです。G は全成分が正なので強い連結性をもち、L の1以外の固有値 λ（固有ベクトルの成分和が0）は G では αλ になるので、収束は少なくとも \(\alpha^N\) の速さ（本書 問7.7.3.c）。グーグルでは α = 0.85 を使っているといいます。</p>` },
            { t: 'num', q: R`ページ数 Ω = 4、α = 0.85 のとき、グーグル行列の「ランダムに飛ぶ」部分の各成分 \((1 - \alpha)/\Omega\) は？`, a: 0.0375, tol: 0.00001, e: '0.15 / 4 = 0.0375。', s: '本書 7.7.3節より' },
            { t: 'mc', q: R`本書 問7.7.3.c 改題：L の固有値 λ（≠1）の固有ベクトル v の成分の和が0のとき、v はグーグル行列 G のどんな固有値の固有ベクトルですか。`, o: [R`αλ`, 'λ', R`\(\alpha\lambda + 1 - \alpha\)`, '1'], a: 0, e: R`全成分1の行列を v に掛けると、各成分が v の成分の和（= 0）になるので消える。残るのは \(\alpha L\boldsymbol{v} = \alpha\lambda\boldsymbol{v}\)。|αλ| ≤ α < 1 なので、ページランクの計算（G を次々に掛ける）が速く収束します。`, s: '本書 問7.7.3.c 改題（解答例はAIによる）' },
          ] },
          { k: 'practice', title: 'マルコフ連鎖とページランクの練習', items: [
            { t: 'order', q: R`本書 問7.7.2.a：確率行列 T の任意の固有値が |λ| ≤ 1 を満たすことの証明を、正しい順に並べてください。`, items: [R`固有値 λ と固有ベクトル u（成分 \(u_i\)）をとり、\(\lambda u_i = \sum_jT_{i,j}u_j\)`, R`絶対値をとり三角不等式と \(T_{i,j} \ge 0\) を使って \(|\lambda||u_i| \le \sum_jT_{i,j}|u_j|\)`, R`i について和をとり、列の和が1であることから \(|\lambda|\sum_i|u_i| \le \sum_j|u_j|\)`, R`\(\sum_i|u_i| > 0\) で割って \(|\lambda| \le 1\)`], e: '「列の和が1」という確率行列の性質を、和の順序を入れ替えて使うのが鍵です。', s: '本書 問7.7.2.a 改題（解答例はAIによる）', lv: 2 },
            { t: 'mc', q: R`本書 問7.7.2.b 改題：状態 1, …, Ω を一列に並べ、粒子が確率 α で右隣へ、確率 β で左隣へ移り、端では外に出られない（その分とどまる）ランダムウォーク（α + β < 1）。定常分布の隣り合う成分の比 \(p_{i+1}^{(s)}/p_i^{(s)}\) はどれですか。`, o: ['α/β', 'β/α', '1', 'α + β'], a: 0, e: R`詳細つり合い \(\alpha p_i = \beta p_{i+1}\)（i から右へ行く流れ ＝ i + 1 から左へ戻る流れ）を満たす分布を探すと \(p_i \propto (\alpha/\beta)^i\)。詳細つり合いを満たせば定常分布です。α > β なら右端に偏ります。`, s: '本書 問7.7.2.b 改題（解答例はAIによる）', lv: 2 },
            { t: 'multi', q: R`本書 問7.7.2.c 改題：\(T = \begin{pmatrix} 1 - \alpha & 0 & \alpha \\ \alpha & 1 - \alpha & 0 \\ 0 & \alpha & 1 - \alpha \end{pmatrix}\)（0 < α < 1）について正しいものをすべて選んでください。`, o: ['定常分布は (1/3, 1/3, 1/3)', '詳細つり合いの条件を満たす分布は存在しない', '確率の流れは 1→2→3→1 と一方向に循環してつり合っている', '詳細つり合いを満たすので定常分布が存在する'], a: [0, 1, 2], e: R`各行の和も1なので一様分布が定常。\(T_{2,1} = \alpha\) だが \(T_{1,2} = 0\) なので、\(T_{2,1}p_1 = T_{1,2}p_2\) は \(p_1 = 0\) を要求し、正の分布では成り立たない。各状態から次の状態へ α p の流れが出て、前の状態から同じだけ入ってくる「循環的なつり合い」です。`, s: '本書 問7.7.2.c 改題（解答例はAIによる）', lv: 2 },
            { t: 'num', q: R`本書 7.7.3節の4ページの例（グーグル行列、α = 0.85）では、ページ1のページランクは約 0.3246 です。リンク行列 L だけで求めた値（約 0.3333）との差を小数第4位まで答えてください（L の値 − G の値）。`, a: 0.0087, tol: 0.0002, e: R`0.3333 − 0.3246 = 0.0087。ランダムに飛ぶ効果で、重要度が少し「平らに」なります。α を小さくしすぎるとリンク構造の情報が失われるので、兼ね合いで α を決めます。`, s: '本書 7.7.3節の例より', lv: 1 },
            { t: 'tf', q: '詳細つり合いの条件を満たす分布は、必ずその確率行列の定常分布である。', a: true, e: R`\(T_{i,j}p_j = T_{j,i}p_i\) を j について足すと、左辺は \((T\boldsymbol{p})_i\)、右辺は列の和が1なので \(p_i\)。`, s: '本書 (7.7.55)', lv: 1 },
          ] },
          { k: 'adv', title: 'ページランクの難点', items: [
            { t: 'mc', q: R`本書 問7.7.3.a 改題：任意のネットワークに「完全インデックスページ」（全ページからリンクされ、自身を含む全ページにリンクを張る仮想ページ）を加えると、リンク行列が強い連結性をもつ理由として適切なものはどれですか。`, o: ['どのページからもインデックスページ経由で2ステップでどのページにも行け、インデックスページは自分自身にもリンクしているので、ある n で全成分が正になる', 'リンクの総数が増えるから', 'インデックスページの重要度が1になるから', 'リンク行列が対称になるから'], a: 0, e: R`i → index → j の2ステップで全ての組がつながり、index → index のループのおかげで長さを調整でき、たとえば \(L^3\) は全成分正になります（自己ループがないと周期性が残りうる）。`, s: '本書 問7.7.3.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'mc', q: R`本書 問7.7.3.b 改題：互いにリンクし合う2つのグループ（各 Ω/2 ページ、グループ間のリンクなし）にインデックスページを加えた場合、L の1以外で絶対値最大の固有値はどうなりますか。`, o: ['1 に非常に近くなり、定常分布への収束が遅い', '0 になる', '−1 になり、振動する', 'α に等しくなる'], a: 0, e: R`数値計算では、Ω = 10 で 0.8、Ω = 100 で 0.98、Ω = 1000 で 0.998（1 − 2/Ω に一致）でした。グループ間を移るにはインデックスページを経由するしかなく、ほとんどの時間を一方のグループで過ごすからです。インデックスページでは問題点(2)が解決しない例です。`, s: '本書 問7.7.3.b 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
      /* ================= T7.8 ================= */
      {
        id: 'T7.8', title: '行列の指数関数', pages: '538–552',
        goals: ['行列の指数関数をべき級数で定義し、対角化を使って計算できる', 'det e^A = e^{Tr A} を使える', '交換しない行列では e^{A+B} ≠ e^A e^B であることと、トロッター公式の意味を説明できる', '連立線形微分方程式 dx/dt = Ax の解を e^{tA} で書ける', '連続時間のマルコフ連鎖を遷移率行列で記述できる'],
        lessons: [
          { k: 'learn', title: '行列の指数関数の定義と性質', items: [
            { p: '定義', h: R`<div class="box def"><span class="tag">行列の指数関数</span>\[e^A = \exp(A) := \sum_{n=0}^{\infty}\frac{A^n}{n!} = I + A + \frac{A^2}{2!} + \cdots\]<p>任意の正方行列で各成分が収束する。</p></div>
              <ul><li>対角化できれば \(e^A = Pe^DP^{-1}\)、\(e^D = \mathrm{diag}(e^{\lambda_1}, \ldots, e^{\lambda_d})\)。A の固有ベクトルは \(e^A\) の固有ベクトルで固有値は \(e^\lambda\)（本書 問7.8.1.a）。</li><li>\(\det[e^A] = e^{\mathrm{Tr}[A]}\)（定理 7.66）。固有値の積 \(\prod e^{\lambda_i} = e^{\sum\lambda_i}\)。よって \(e^A\) は必ず正則。</li><li>[A, B] = 0 なら \(e^{A+B} = e^Ae^B\)。<b>交換しなければ一般に成り立たない</b>。\(e^{\varepsilon A}e^{\varepsilon B} = e^{\varepsilon(A+B) + \frac{\varepsilon^2}{2}[A, B] + O(\varepsilon^3)}\)。</li><li>\(\lim_{N\to\infty}(I + A/N)^N = e^A\)、\(\frac{d}{dt}e^{tA} = Ae^{tA} = e^{tA}A\)。</li></ul>
              <p>例：\(J = \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}\) は \(J^2 = -I\) なので、\(e^{tJ} = I\cos t + J\sin t = \begin{pmatrix} \cos t & \sin t \\ -\sin t & \cos t \end{pmatrix}\)。オイラーの公式 \(e^{it} = \cos t + i\sin t\) の行列版です。</p>` },
            { p: '対角化できない場合', h: R`<p>\(A = \begin{pmatrix} \lambda & a \\ 0 & \lambda \end{pmatrix} = \lambda I + N\)（\(N = \begin{pmatrix} 0 & a \\ 0 & 0 \end{pmatrix}\)、\(N^2 = O\)）は対角化できませんが、λI と N は交換するので</p>
              \[e^A = e^{\lambda}e^N = e^{\lambda}(I + N) = e^\lambda\begin{pmatrix} 1 & a \\ 0 & 1 \end{pmatrix}\]
              <p>と計算できます（本書 問7.8.1.b。本書は \(A^n\) の形を推測して証明する道を勧めています）。</p>` },
            { t: 'expr', q: R`\(\exp\!\left(t\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}\right)\) の (1, 2) 成分を t の式で答えてください。`, a: 'sin(t)', vars: ['t'], dom: [0, 3], lhs: R`\((e^{tJ})_{1,2} =\)`, ph: '例：sin(t)', e: R`\(J^2 = -I\) より偶数次が cos、奇数次が sin にまとまり、\(e^{tJ} = \begin{pmatrix} \cos t & \sin t \\ -\sin t & \cos t \end{pmatrix}\)。`, s: '本書 7.8.1節より' },
            { t: 'num', q: R`\(A = \begin{pmatrix} 1 & 5 \\ -2 & 2 \end{pmatrix}\) のとき \(\det[e^A]\) を小数第2位まで求めてください。`, a: 20.09, tol: 0.006, e: R`\(\det[e^A] = e^{\mathrm{Tr}A} = e^3 = 20.0855\)。A の固有値を求めなくてもよいのが定理 7.66 の便利なところ。`, s: '本書 定理 7.66 より' },
          ] },
          { k: 'learn', title: '微分方程式とトロッター公式', items: [
            { p: '連立線形微分方程式', h: R`<p>\(\frac{d}{dt}\boldsymbol{x}(t) = A\boldsymbol{x}(t)\)（A は定数行列）の解は</p>
              \[\boldsymbol{x}(t) = e^{tA}\boldsymbol{x}(0)\]
              <p>一変数の \(\dot{x} = ax\) の解 \(x(t) = e^{at}x(0)\) とまったく同じ形です。第8章の定数係数の線形微分方程式は、この形に書き直して理解できます。</p>` },
            { p: '交換しない行列と積公式', h: R`<p>交換しない A, B でも</p>
              \[e^{A+B} = \lim_{N\to\infty}\left(e^{A/N}e^{B/N}\right)^N \quad\text{（リー・トロッターの積公式）}\]
              <p>が成り立ちます。細かく刻むと交換子の効果は \(1/N^2\) のオーダーで、それが N 回で \(1/N\) になって消えるからです。量子力学の経路積分や数値計算の基礎です。</p>
              <p>B を小さな摂動 εB とすると、積公式を展開して</p>
              \[e^{A+\varepsilon B} = e^A + \varepsilon\int_0^1 ds\, e^{sA}Be^{(1-s)A} + O(\varepsilon^2)\]
              <p>が得られます。交換しないために積分が自然に出てくるのが面白いところで、量子統計力学では自由エネルギーの h 微分が \(\langle M\rangle\) を与えることの導出に使われます（本書 (7.8.33)–(7.8.36)）。</p>` },
            { t: 'expr', q: R`\(\exp\!\left(t\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}\right)\) の (1, 2) 成分を t の式で答えてください。`, a: 't*exp(2*t)', vars: ['t'], dom: [0, 1.5], lhs: R`\((e^{tA})_{1,2} =\)`, ph: '例：t e^(2t)', e: R`tA = 2tI + tN（\(N^2 = O\)）なので \(e^{tA} = e^{2t}(I + tN) = e^{2t}\begin{pmatrix} 1 & t \\ 0 & 1 \end{pmatrix}\)。微分方程式でいえば、重根のときに現れる \(te^{2t}\) の項です（第8章）。`, s: '本書 問7.8.1.b 改題' },
            { t: 'tf', q: R`任意の正方行列 A, B について \(e^{A+B} = e^Ae^B\) が成り立つ。`, a: false, e: R`[A, B] = 0 のときだけ一般に保証されます。二次まで展開すると \(e^Ae^B - e^{A+B}\) の主要部分は \(\frac12[A, B]\)。`, s: '本書 7.8.2節より' },
          ] },
          { k: 'learn', title: '連続時間のマルコフ連鎖', items: [
            { p: '遷移率行列', h: R`<p>時間が連続に流れ、状態がある瞬間に一瞬でジャンプする系を考えます。状態 j にいるとき、短い時間 Δt の後に別の状態 i にいる確率が \(\Delta t\,R_{i,j} + O((\Delta t)^2)\)。\(R_{i,j} \ge 0\)（i ≠ j）を<b>遷移率</b>、対角成分を \(R_{j,j} = -\sum_{i \ne j}R_{i,j}\) と定めた \(R\) を<b>遷移率行列</b>と呼びます。各列の和は0です。</p>
              \[\frac{d}{dt}\boldsymbol{p}(t) = R\boldsymbol{p}(t), \qquad \boldsymbol{p}(t) = e^{tR}\boldsymbol{p}(0)\]
              <p>\(e^{tR}\)（t > 0）は確率行列になり、離散時間の結果（ペロン・フロベニウスの定理など）が使えます。定常分布は \(R\boldsymbol{p}^{(s)} = \boldsymbol{0}\)。</p>` },
            { t: 'expr', q: R`2状態の連続時間マルコフ連鎖で、1→2 の遷移率が1、2→1 の遷移率が3とします（\(R = \begin{pmatrix} -1 & 3 \\ 1 & -3 \end{pmatrix}\)）。t = 0 で確実に状態1にいるとき、時刻 t に状態1にいる確率 \(p_1(t)\) を答えてください。`, a: '3/4 + exp(-4*t)/4', vars: ['t'], dom: [0, 2], lhs: R`\(p_1(t) =\)`, ph: '例：3/4 + (1/4)e^(-4t)', e: R`\(\dot p_1 = -p_1 + 3p_2 = 3 - 4p_1\)。解は \(p_1 = \frac34 + \frac14e^{-4t}\)。R の固有値は 0 と −4 で、0 の固有ベクトル (3/4, 1/4) が定常分布です。`, s: 'オリジナル' },
          ] },
          { k: 'practice', title: '行列の指数関数の練習', items: [
            { t: 'mc', q: R`本書 問7.8.1.b：\(\exp\begin{pmatrix} \lambda & a \\ 0 & \lambda \end{pmatrix}\) はどれですか。`, o: [R`\(e^\lambda${pm('1 & a \\ 0 & 1')}\)`, R`\(${pm('e^\\lambda & e^a \\\\ 0 & e^\\lambda')}\)`, R`\(${pm('e^\\lambda & a \\\\ 0 & e^\\lambda')}\)`, R`\(e^\lambda${pm('1 & e^a \\ 0 & 1')}\)`], a: 0, e: R`\(A^n = \begin{pmatrix} \lambda^n & n\lambda^{n-1}a \\ 0 & \lambda^n \end{pmatrix}\) と推測でき（帰納法で証明）、\(\sum_n n\lambda^{n-1}a/n! = ae^\lambda\)。`, s: '本書 問7.8.1.b 改題', lv: 2 },
            { t: 'tf', q: R`本書 問7.8.1.a：A の固有値 λ の固有ベクトル v は、\(e^A\) の固有値 \(e^\lambda\) の固有ベクトルである。`, a: true, e: R`\(A^n\boldsymbol{v} = \lambda^n\boldsymbol{v}\) を級数に入れると \(e^A\boldsymbol{v} = \sum\frac{\lambda^n}{n!}\boldsymbol{v} = e^\lambda\boldsymbol{v}\)。`, s: '本書 問7.8.1.a 改題', lv: 1 },
            { t: 'num', q: R`\(\det[e^{A}]\)、\(A = \begin{pmatrix} 3 & 7 \\ 2 & -3 \end{pmatrix}\) は？`, a: 1, tol: 0.0001, e: 'Tr A = 0 なので e⁰ = 1。トレースが0の行列の指数関数はディターミナント1です。', s: '本書 定理 7.66 より', lv: 1 },
            { t: 'tf', q: R`遷移率行列 R の各列の成分の和は0である。`, a: true, e: R`対角成分を \(R_{j,j} = -\sum_{i \ne j}R_{i,j}\) と定めたので。確率の総和が保存される（\(\frac{d}{dt}\sum_ip_i = 0\)）ことに対応します。`, s: '本書 (7.8.37)', lv: 1 },
            { t: 'mc', q: R`\(\lim_{N\to\infty}\left(I + \frac{A}{N}\right)^N\) は何に等しいですか。`, o: [R`\(e^A\)`, 'I', R`\(A^N\)`, '収束しない'], a: 0, e: R`数の場合の \(\lim(1 + a/N)^N = e^a\) と同じ。A は自分自身と交換するので、数と同じ計算が通ります。`, s: '本書 7.8.1節より', lv: 1 },
          ] },
          { k: 'adv', title: '指数関数の上級演習', items: [
            { t: 'mc', q: R`本書 問7.8.2.a：(7.8.33) を \(O(\varepsilon^2)\) まで拡張したときの \(\varepsilon^2\) の項はどれですか（解答例はAIによる）。`, o: [R`\(\varepsilon^2\displaystyle\iint_{s_1, s_2 \ge 0,\ s_1 + s_2 \le 1}ds_1ds_2\,e^{s_1A}Be^{s_2A}Be^{(1 - s_1 - s_2)A}\)`, R`\(\frac{\varepsilon^2}{2}B^2e^A\)`, R`\(\frac{\varepsilon^2}{2}[A, B]\)`, R`\(\varepsilon^2\displaystyle\int_0^1ds\,e^{sA}B^2e^{(1-s)A}\)`], a: 0, e: R`ε の n 次の項は、和が1の n + 1 個の区間に \(e^{sA}\) を割り振り、その間に B を n 個はさんで積分したもの（いわゆるダイソン展開）。A = O とすると単体の面積 1/2 が出て \(\frac{\varepsilon^2}{2}B^2\) となり、\(e^{\varepsilon B}\) の展開と一致します。ランダムな行列で数値的にも確かめました。`, s: '本書 問7.8.2.a 改題（解答例はAIによる）', lv: 3 },
            { t: 'order', q: R`\(\det[e^A] = e^{\mathrm{Tr}[A]}\)（定理 7.66）の証明を、正しい順に並べてください。`, items: ['シューア分解で A = UTU⁻¹（T は上三角、対角成分は固有値）と書く', R`\(e^A = Ue^TU^{-1}\) であり、上三角行列のべきは上三角なので \(e^T\) も上三角で対角成分は \(e^{\lambda_i}\)`, R`\(\det[e^A] = \det[e^T] = \prod_ie^{\lambda_i}\)`, R`\(= e^{\sum\lambda_i} = e^{\mathrm{Tr}[A]}\)`], e: '対角化できない行列にも通用するよう、シューア分解を使うのがポイントです。', s: '本書 定理 7.66 より（証明の筋はAIによる整理）', lv: 2 },
          ] },
          { k: 'adv', title: '本書の演習（補充）', items: [
            { t: 'mc', q: R`本書 問7.8.2.b（統計力学を知っている人向け）：\(F(\beta, h) = -\frac1\beta\log\mathrm{Tr}\,e^{-\beta(H - hM)}\) の \(\left.\partial^2F/\partial h^2\right|_{h=0}\) はどれですか（\(\langle X\rangle := \mathrm{Tr}[Xe^{-\beta H}]/\mathrm{Tr}[e^{-\beta H}]\)）。`, o: [R`\(-\beta\left\{\int_0^1ds\,\langle e^{s\beta H}Me^{-s\beta H}M\rangle - \langle M\rangle^2\right\}\)`, R`\(-\beta\{\langle M^2\rangle - \langle M\rangle^2\}\)（H と M が交換しなくても常に）`, R`\(\beta\langle M\rangle\)`, R`\(-\beta^2\langle[H, M]^2\rangle\)`], a: 0, e: R`問7.8.2.a の二次の項にトレースの巡回性を使うと、\(\langle M^2\rangle\) の代わりに s で平均した「正準相関」が現れます。H と M が交換すれば \(\langle M^2\rangle\) に戻り、古典統計力学の「感受率 = β × ゆらぎ」になります。交換しない量子系ではこれが違ってくる、というのが本書の言う「古典統計力学とは異なった結果」です。`, s: '本書 問7.8.2.b 改題（解答例はAIによる）', lv: 3 },
          ] },
        ],
      },
    ],
    formulas: [
      ['複素ベクトルの内積', R`\(\langle\boldsymbol{a}, \boldsymbol{b}\rangle = \boldsymbol{a}^\dagger\boldsymbol{b} = \sum_i a_i^*b_i\)`, '一つ目の成分の共役をとる'],
      ['正規直交基底による展開', R`\(\boldsymbol{v} = \sum_i\langle\boldsymbol{v}^{(i)}, \boldsymbol{v}\rangle\boldsymbol{v}^{(i)}\)`, ''],
      ['行列の積', R`\((AB)_{i,j} = \sum_k a_{i,k}b_{k,j}\)`, '一般に AB ≠ BA'],
      ['エルミート共役', R`\((AB)^\dagger = B^\dagger A^\dagger\)、\(\langle\boldsymbol{u}, A\boldsymbol{v}\rangle = \langle A^\dagger\boldsymbol{u}, \boldsymbol{v}\rangle\)`, ''],
      ['トレース', R`\(\mathrm{Tr}[AB] = \mathrm{Tr}[BA]\)`, ''],
      ['二次の逆行列', R`\(\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\)`, 'ad − bc ≠ 0'],
      ['ディターミナントの定義', R`\(\det[A] = \sum_\sigma\mathrm{sgn}(\sigma)\prod_{j}a_{\sigma(j),j}\)`, '置換 σ について和'],
      ['ディターミナントの性質', R`\(\det[AB] = \det A\det B\)、\(\det[A^{\mathrm{t}}] = \det A\)、\(\det[\alpha A] = \alpha^d\det A\)`, ''],
      ['特性方程式', R`\(\det[A - \lambda I] = 0\)`, ''],
      ['固有値とトレース・ディターミナント', R`\(\sum_i\lambda_i = \mathrm{Tr}A\)、\(\prod_i\lambda_i = \det A\)`, ''],
      ['対角化とべき乗', R`\(A^n = PD^nP^{-1}\)`, ''],
      ['フィボナッチ数列', R`\(f_n = \frac{\phi^n - \psi^n}{\sqrt5}\)、\(\phi, \psi = \frac{1 \pm \sqrt5}{2}\)`, ''],
      ['主成分分析', R`\(V(\boldsymbol{e}) = \langle\boldsymbol{e}, C\boldsymbol{e}\rangle\)`, '最大固有値の固有ベクトルが第1主成分'],
      ['特異値分解', R`\(A = UDV^\dagger\)`, ''],
      ['確率行列', R`\(T_{i,j} \ge 0\)、\(\sum_iT_{i,j} = 1\)、\(\boldsymbol{p}(t+1) = T\boldsymbol{p}(t)\)`, ''],
      ['詳細つり合い', R`\(T_{i,j}p_j^{(s)} = T_{j,i}p_i^{(s)}\)`, ''],
      ['グーグル行列', R`\(G = \alpha L + \frac{1 - \alpha}{\Omega}(\text{全成分1の行列})\)`, ''],
      ['行列の指数関数', R`\(e^A = \sum_{n=0}^\infty A^n/n!\)`, ''],
      ['ディターミナントとトレース', R`\(\det[e^A] = e^{\mathrm{Tr}A}\)`, ''],
      ['線形微分方程式', R`\(\dot{\boldsymbol{x}} = A\boldsymbol{x} \Rightarrow \boldsymbol{x}(t) = e^{tA}\boldsymbol{x}(0)\)`, ''],
      ['トロッター公式', R`\(e^{A+B} = \lim_{N\to\infty}(e^{A/N}e^{B/N})^N\)`, ''],
    ],
    terms: [
      ['代数ベクトル', '数（複素数）を並べたベクトル。矢印として描けなくてもよい。', 'T7.1'],
      ['エルミート共役', '転置して複素共役をとること。† で表す。', 'T7.1'],
      ['交換子', '[A, B] = AB − BA。0なら A と B は可換。', 'T7.2'],
      ['パウリ行列', 'σx, σy, σz。2乗すると I、[σx, σy] = 2iσz。', 'T7.2'],
      ['ユニタリー行列', 'U†U = UU† = I を満たす行列。内積を保つ。', 'T7.2'],
      ['エルミート行列', 'A† = A を満たす行列。固有値は実数。', 'T7.2'],
      ['射影行列', 'P² = P を満たす行列。固有値は0か1。', 'T7.2'],
      ['トレース', '対角成分の和。Tr[AB] = Tr[BA]。', 'T7.2'],
      ['ディターミナント', '行列式。列ベクトルが張る図形の符号つき体積。', 'T7.4'],
      ['置換のパリティー', '置換を互換の積で表したときの回数の偶奇。sgn = ±1。', 'T7.4'],
      ['余因子展開', 'ある行（列）について、小行列のディターミナントを使って展開する計算法。', 'T7.4'],
      ['掃き出し法', '行の基本変形で A を I にして逆行列を得る方法。', 'T7.5'],
      ['固有値・固有ベクトル', 'Av = λv を満たす数 λ とゼロでないベクトル v。', 'T7.6'],
      ['特性方程式', 'det[A − λI] = 0。固有値を決める d 次方程式。', 'T7.6'],
      ['シューア分解', 'ユニタリー行列で上三角化すること。任意の正方行列で可能。', 'T7.6'],
      ['対角化', 'P⁻¹AP を対角行列にすること。線形独立な固有ベクトルが d 本必要。', 'T7.6'],
      ['二次形式の標準形', '直交変換で交差項を消した λ₁X² + λ₂Y² の形。', 'T7.6'],
      ['主成分分析', '分散共分散行列の最大固有値の固有ベクトル方向でデータを要約する手法。', 'T7.6'],
      ['特異値分解', '任意の行列を A = UDV† と分解すること。', 'T7.6'],
      ['ペロン・フロベニウスの定理', '非対角成分が非負で連結な実行列は、成分が正の固有ベクトルをもつ縮退しない実固有値をもつ。', 'T7.7'],
      ['確率行列', '成分が非負で各列の和が1の行列。マルコフ連鎖の遷移を表す。', 'T7.7'],
      ['定常分布', 'Tp = p を満たす確率分布。', 'T7.7'],
      ['詳細つり合い', 'T_{i,j}p_j = T_{j,i}p_i がすべての組で成り立つこと。定常性より強い。', 'T7.7'],
      ['ページランク', 'グーグル行列の定常分布として決めるページの重要度。', 'T7.7'],
      ['行列の指数関数', 'e^A = Σ Aⁿ/n!。dx/dt = Ax の解を与える。', 'T7.8'],
      ['遷移率行列', '連続時間マルコフ連鎖の dp/dt = Rp を定める行列。各列の和は0。', 'T7.8'],
    ],
  });
})();
