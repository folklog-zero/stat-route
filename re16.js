/* 数学の学び直し 第16章 行列（数C「数学的な表現の工夫」＋統計への橋渡し） */
(function () {
  const R = String.raw, T = FIG.table, G = FIG.geo;

  STAT.addChapter({
    course: 're', no: 16, title: '行列',
    intro: '数を長方形に並べた「行列」の計算（和・積・逆行列）と、連立方程式・一次変換への使い方。高校の数学Cでは紹介程度の扱いですが、統計ではデータの表そのものが行列で、分散共分散行列や回帰の「正規方程式」も行列で書かれます。統計の教科書の式を読むための章として、少し先まで進みます。',
    sections: [
      /* ================= R16.1 ================= */
      {
        id: 'R16.1', title: '行列とその演算',
        goals: ['行列の型と成分の読み方が分かる', '行列の和・実数倍・積を計算できる', '積の順序で結果が変わること（AB ≠ BA）が分かる', '行列とベクトルの積を一次変換として読める'],
        uses: 'データ行列、推移行列（マルコフ連鎖）、一次変換。',
        lessons: [
          { k: 'learn', title: '行列とは', items: [
            { p: '数の表', h: R`<p>数を長方形に並べてかっこでくくったものを<b>行列</b>といいます。横の並びが<b>行</b>、縦の並びが<b>列</b>。m 行 n 列の行列を <b>m × n 行列</b>、i 行目 j 列目の数を <b>(i, j) 成分</b>と呼びます。</p>
              \[A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \quad (2 \times 2 \text{ 行列、(2, 1) 成分は } 3)\]
              <ul><li>和と実数倍は<b>成分ごと</b>：\(\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} + \begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} = \begin{pmatrix} 6 & 8 \\ 10 & 12 \end{pmatrix}\)、\(2A = \begin{pmatrix} 2 & 4 \\ 6 & 8 \end{pmatrix}\)。</li><li>型が同じ行列どうしでないと足せない。</li></ul>
              <p>統計のデータの表（行 = 人、列 = 変数）は、そのまま行列です。</p>` },
            { t: 'num', q: R`\(A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\) の (2, 1) 成分は？`, a: 3, tol: 0.0001, e: '2行目・1列目。行が先、列が後。', lv: 1 },
          ] },
          { k: 'learn', title: '行列の積', items: [
            { p: '行 × 列', h: R`<p>積 AB の (i, j) 成分は、<b>A の i 行目と B の j 列目の内積</b>です。</p>
              \[\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}, \qquad \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix} = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix}\]
              <ul><li>(m × n) と (n × p) の積は (m × p)。A の列の数と B の行の数がそろっていないと掛けられない。</li><li>一般に <b>AB ≠ BA</b>（順序を変えると結果が変わる）。</li><li><b>単位行列</b> \(E = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}\) は、数の1の役：AE = EA = A。</li></ul>
              ${G({ pts: { O: [0, 0], P: [1, 0], Q: [0, 1] }, vecs: [['O', 'P', 'n', '(1, 0)', [0, 15]], ['O', 'Q', 'm', '(0, 1)', [-24, 0]]], angs: [['O', 'P', 'Q', '90°', 22]], axes: true, extra: [[-0.4, -0.3], [1.3, 1.2]], nolab: ['P', 'Q'], lab: { O: ['O', -8, 14, 'middle'] }, w: 240, h: 170, label: '回転の一次変換' })}
              <p>行列 × ベクトル は、平面の点を別の点に移す規則（<b>一次変換</b>）とみられます。\(\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\) は90°回転で、(1, 0) を (0, 1) に移します。</p>` },
            { t: 'num', q: R`\(\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 \\ 6 \end{pmatrix}\) の上の成分は？`, a: 17, tol: 0.0001, e: R`1行目 (1, 2) と (5, 6) の内積：5 + 12 = 17。下の成分は 15 + 24 = 39。`, lv: 1 },
          ] },
          { k: 'practice', title: '行列の計算の練習', items: [
            { t: 'num', q: R`\(\begin{pmatrix} 2 & -1 \\ 0 & 3 \end{pmatrix} + \begin{pmatrix} 1 & 4 \\ -2 & 5 \end{pmatrix}\) の (1, 2) 成分は？`, a: 3, tol: 0.0001, e: '−1 + 4。', lv: 1 },
            { t: 'num', q: R`\(\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 5 & 6 \\ 7 & 8 \end{pmatrix}\) の (2, 2) 成分は？`, a: 50, tol: 0.0001, e: R`2行目 (3, 4) と2列目 (6, 8) の内積：18 + 32。`, lv: 1 },
            { t: 'mc', q: '2 × 3 行列と 3 × 4 行列の積は、何行何列の行列ですか。', o: ['2 × 4', '3 × 3', '4 × 2', '計算できない'], a: 0, e: '内側の3がそろっていれば掛けられて、外側の 2 と 4 が残る。', lv: 1 },
            { t: 'tf', q: R`\(A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\)、\(B = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}\) のとき、AB = BA である。`, a: false, e: R`\(AB = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}\)、\(BA = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}\)。`, lv: 2 },
            { t: 'mc', q: R`\(\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 3 \\ 1 \end{pmatrix}\) はどれですか。`, o: [R`\(\begin{pmatrix} -1 \\ 3 \end{pmatrix}\)`, R`\(\begin{pmatrix} 1 \\ -3 \end{pmatrix}\)`, R`\(\begin{pmatrix} 3 \\ -1 \end{pmatrix}\)`, R`\(\begin{pmatrix} 0 \\ 3 \end{pmatrix}\)`], a: 0, e: '(0·3 − 1·1, 1·3 + 0·1) = (−1, 3)。点 (3, 1) を原点のまわりに90°回転した点です。', lv: 2 },
            { t: 'mc', q: R`2 × 3 行列 A の行と列を入れ替えた<b>転置行列</b> \(A^{\mathsf T}\) は、何行何列ですか。`, o: ['3 × 2', '2 × 3', '3 × 3', '2 × 2'], a: 0, e: '(i, j) 成分と (j, i) 成分を入れ替える。統計の式でよく出てくる記号です。', lv: 1 },
            { t: 'num', q: R`\(\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}\begin{pmatrix} 4 \\ 5 \end{pmatrix}\) の下の成分は？`, a: 15, tol: 0.0001, e: 'x 方向に2倍、y 方向に3倍する拡大の変換。', lv: 1 },
            { fb: 1, t: 'num', q: R`\(\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 3 \\ 5 \end{pmatrix}\) の上の成分は？`, a: 3, tol: 0.0001, e: '単位行列を掛けても変わらない。', lv: 1 },
            { fb: 1, t: 'num', q: R`\(3\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\) の (1, 2) 成分は？`, a: 6, tol: 0.0001, e: '全成分を3倍。', lv: 1 },
          ] },
          { k: 'adv', title: '推移行列', items: [
            { t: 'tf', q: R`\(A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}\) は零行列ではないが、\(A^2\) は零行列になる。`, a: true, e: R`\(A^2 = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}\)。数と違い「AB = O なら A = O か B = O」は成り立ちません。`, lv: 2 },
            { t: 'num', q: '晴れの翌日が晴れの確率0.8・雨0.2、雨の翌日が晴れ0.4・雨0.6 とします。今日が晴れのとき、あさってが雨の確率は？', a: 0.28, tol: 0.0001, e: R`明日晴れ→あさって雨 \(0.8 \times 0.2\)、明日雨→あさって雨 \(0.2 \times 0.6\)。合計0.28。この計算は推移行列 \(\begin{pmatrix} 0.8 & 0.2 \\ 0.4 & 0.6 \end{pmatrix}\) の2乗の成分そのもの（マルコフ連鎖）です。`, lv: 2 },
            { t: 'num', q: '前の問題の天気のモデルで、長い期間で見たときの晴れの日の割合 π は、π = 0.8π + 0.4(1 − π) を満たします。π を小数第3位まで求めてください。', a: 2 / 3, tol: 0.0006, e: R`\(0.6\pi = 0.4\) より \(\pi = \frac23\)。何日たっても変わらない割合を<b>定常分布</b>といいます（第8章の漸化式の極限と同じ考え方）。`, lv: 3 },
          ] },
        ],
      },
      /* ================= R16.2 ================= */
      {
        id: 'R16.2', title: '逆行列と連立方程式',
        goals: ['2 × 2 行列の行列式と逆行列を求められる', '逆行列を使って連立方程式を解ける', '行列式が0のときの意味（逆行列がない・解が決まらない）が分かる'],
        uses: '回帰係数の計算（正規方程式）、多重共線性。',
        lessons: [
          { k: 'learn', title: '逆行列', items: [
            { p: '行列の割り算', h: R`<p>AX = XA = E となる行列 X を A の<b>逆行列</b>といい、\(A^{-1}\) と書きます。数の「逆数」に当たります。</p>
              <div class="box key"><span class="tag">2 × 2 行列の逆行列</span>\[A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}, \qquad \det A = ad - bc, \qquad A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\]</div>
              <ul><li>\(\det A = ad - bc\) を<b>行列式</b>という。<b>det A = 0 なら逆行列はない</b>。</li><li>|det A| は、A による変換で面積が何倍になるか（単位正方形が移った平行四辺形の面積）。det = 0 は「平面がつぶれて直線（か点）になる」ことで、つぶれたものは元に戻せない、というのが逆行列がない理由です。</li><li>\((AB)^{-1} = B^{-1}A^{-1}\)（順序が逆になる）。</li></ul>` },
            { t: 'num', q: R`\(\det\begin{pmatrix} 3 & 1 \\ 4 & 2 \end{pmatrix}\) は？`, a: 2, tol: 0.0001, e: R`\(3 \times 2 - 1 \times 4\)。`, lv: 1 },
          ] },
          { k: 'learn', title: '連立方程式を行列で', items: [
            { p: 'Ax = b', h: R`<p>連立方程式 \(\begin{cases} 2x + y = 5 \\ x + y = 3 \end{cases}\) は \(\begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 5 \\ 3 \end{pmatrix}\) と書けます。</p>
              <p>両辺に左から \(A^{-1}\) を掛けると \(\begin{pmatrix} x \\ y \end{pmatrix} = A^{-1}\begin{pmatrix} 5 \\ 3 \end{pmatrix} = \frac11\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 5 \\ 3 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}\)。</p>
              <p>det = 0 のときは、2本の直線が平行で、解がない（交わらない）か、無数にある（重なる）かのどちらかです。</p>` },
            { t: 'num', q: R`\(\begin{cases} 2x + y = 5 \\ x + y = 3 \end{cases}\) の解の x は？`, a: 2, tol: 0.0001, e: R`逆行列を使っても、加減法（引き算で x = 2）でも同じ。`, lv: 1 },
          ] },
          { k: 'practice', title: '逆行列の練習', items: [
            { t: 'num', q: R`\(\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}\) の逆行列の (1, 2) 成分は？`, a: -1, tol: 0.0001, e: R`det = 6 − 5 = 1。逆行列は \(\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}\)。`, lv: 1 },
            { t: 'tf', q: R`\(\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}\) は逆行列をもつ。`, a: false, e: 'det = 4 − 4 = 0。2行目が1行目の2倍で、情報が重なっています。', lv: 1 },
            { t: 'num', q: R`逆行列を使って \(\begin{cases} 3x + 2y = 7 \\ x + y = 3 \end{cases}\) を解いたときの y は？`, a: 2, tol: 0.0001, e: R`det = 3 − 2 = 1。\(\begin{pmatrix} 1 & -2 \\ -1 & 3 \end{pmatrix}\begin{pmatrix} 7 \\ 3 \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}\)。`, lv: 2 },
            { t: 'num', q: R`\(\begin{pmatrix} a & 1 \\ 4 & a \end{pmatrix}\) が逆行列をもたないような正の a は？`, a: 2, tol: 0.0001, e: R`\(a^2 - 4 = 0\)。`, lv: 2 },
            { t: 'num', q: R`ベクトル (3, 1) と (1, 2) を2辺とする平行四辺形の面積は？`, a: 5, tol: 0.0001, e: R`\(\left|\det\begin{pmatrix} 3 & 1 \\ 1 & 2 \end{pmatrix}\right| = |6 - 1|\)。第15章の三角形の面積の2倍です。`, lv: 2 },
            { t: 'mc', q: R`\((AB)^{-1}\) と等しいものはどれですか（A, B は逆行列をもつ）。`, o: [R`\(B^{-1}A^{-1}\)`, R`\(A^{-1}B^{-1}\)`, R`\(AB\)`, R`\(\frac{1}{AB}\)`], a: 0, e: R`\(AB \cdot B^{-1}A^{-1} = A(BB^{-1})A^{-1} = E\)。靴下をはいてから靴をはいたら、脱ぐのは靴が先。`, lv: 2 },
            { fb: 1, t: 'num', q: R`\(\det\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}\) は？`, a: 1, tol: 0.0001, e: '1 × 1 − 0 × 0。', lv: 1 },
            { fb: 1, t: 'num', q: R`\(\det\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}\) は？`, a: 6, tol: 0.0001, e: '縦2倍・横3倍なら面積は6倍。', lv: 1 },
          ] },
          { k: 'adv', title: '回帰係数を行列で求める', items: [
            { t: 'num', q: R`x: 1, 2, 3、y: 2, 3, 5 のデータに直線 \(y = b_0 + b_1x\) を当てはめる最小二乗法の式（正規方程式）は \(\begin{pmatrix} 3 & 6 \\ 6 & 14 \end{pmatrix}\begin{pmatrix} b_0 \\ b_1 \end{pmatrix} = \begin{pmatrix} 10 \\ 23 \end{pmatrix}\) です。\(b_1\) は？`, a: 1.5, tol: 0.0001, e: R`det = 42 − 36 = 6。\(b_1 = \frac{3 \times 23 - 6 \times 10}{6} = 1.5\)、\(b_0 = \frac{14 \times 10 - 6 \times 23}{6} = \frac13\)。行列の成分は n、Σx、Σx²、右辺は Σy、Σxy。`, lv: 3 },
            { t: 'mc', q: R`重回帰で、2つの説明変数がほとんど比例している（多重共線性）とき、正規方程式の行列について言えることはどれですか。`, o: ['行列式が0に近く、逆行列が不安定になる', '行列式が非常に大きくなる', '単位行列になる', '行列の積が交換可能になる'], a: 0, e: '列どうしがほぼ比例すると det ≈ 0。逆行列で割る量が0に近いので、係数の推定値が大きくぶれます。', lv: 3 },
            { t: 'num', q: R`行列 \(\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}\) で一次変換すると、面積が1の図形は面積いくつの図形に移りますか。`, a: 5, tol: 0.0001, e: R`|det| = |6 − 1| = 5 倍。`, lv: 2 },
          ] },
        ],
      },
      /* ================= R16.3 ================= */
      {
        id: 'R16.3', title: '統計で使う行列',
        goals: ['データ行列・偏差行列の意味が分かる', '分散共分散行列を作り、相関係数を読み取れる', '重み付きの和の分散を wᵀSw で計算できる', '回帰の式 β = (XᵀX)⁻¹Xᵀy の形が読める'],
        uses: '多変量データの要約、ポートフォリオ、重回帰、主成分分析への入口。',
        lessons: [
          { k: 'learn', title: '分散共分散行列', items: [
            { p: 'データを行列で要約する', h: R`<p>3人の2つの変数（x, y）を n × 2 の<b>データ行列</b>にし、各列から平均を引いた<b>偏差行列</b> D を作ります。</p>
              ${T([['', 'x', 'y', 'x の偏差', 'y の偏差'], ['1人目', '1', '2', '−2', '−1'], ['2人目', '3', '2', '0', '−1'], ['3人目', '5', '5', '2', '2'], ['平均', '3', '3', '', '']], { cap: 'データと偏差' })}
              <div class="box key"><span class="tag">分散共分散行列</span>\[S = \frac1n D^{\mathsf T}D = \begin{pmatrix} s_x^2 & s_{xy} \\ s_{xy} & s_y^2 \end{pmatrix}\]</div>
              <p>\(D^{\mathsf T}D\) の成分は偏差ベクトルどうしの内積なので、対角に<b>分散</b>、対角以外に<b>共分散</b>が並びます。この例では \(S = \begin{pmatrix} 8/3 & 2 \\ 2 & 2 \end{pmatrix}\)（n で割る方式）。<b>対称行列</b>（\(S^{\mathsf T} = S\)）です。</p>
              <p>相関係数は \(r = \frac{s_{xy}}{s_xs_y}\) なので、S から直接読み取れます。各変数を標準化してから作ると、対角がすべて1の<b>相関行列</b>になります。</p>` },
            { t: 'num', q: R`分散共分散行列が \(S = \begin{pmatrix} 4 & 3 \\ 3 & 9 \end{pmatrix}\) のとき、相関係数は？`, a: 0.5, tol: 0.0001, e: R`\(s_x = 2\)、\(s_y = 3\)、\(r = \frac{3}{2 \times 3}\)。`, lv: 1 },
          ] },
          { k: 'learn', title: '行列で書く統計の式', items: [
            { p: '重み付きの和と回帰', h: R`<ul><li>2つの変数の重み付きの和 \(w_1x + w_2y\) の分散は \(w_1^2s_x^2 + 2w_1w_2s_{xy} + w_2^2s_y^2\)。行列で書くと \(\vec w^{\mathsf T}S\vec w\)（\(\vec w = (w_1, w_2)\)）。特に \(V[X + Y] = V[X] + V[Y] + 2\,\mathrm{Cov}(X, Y)\)。</li><li>重回帰 \(y = \beta_0 + \beta_1x_1 + \cdots + \beta_px_p\) は、1列目がすべて1のデータ行列 X を使って \(\vec y \approx X\vec\beta\) と書け、最小二乗法の答えは</li></ul>
              \[\vec\beta = (X^{\mathsf T}X)^{-1}X^{\mathsf T}\vec y\]
              <p>前の節の正規方程式 \(X^{\mathsf T}X\vec\beta = X^{\mathsf T}\vec y\) を逆行列で解いた形です。統計ソフトの中ではこの計算が行われています。</p>
              <p class="q-note">分散共分散行列の「固有ベクトル」を使うと主成分分析ができますが、それは大学の線形代数の内容です（田崎『数学』コース第7章が近い）。</p>` },
            { t: 'mc', q: R`データ行列 X が 100 × 3（100人、切片を含め3列）のとき、\(X^{\mathsf T}X\) は何行何列ですか。`, o: ['3 × 3', '100 × 100', '100 × 3', '3 × 100'], a: 0, e: R`\((3 \times 100)(100 \times 3) = 3 \times 3\)。人数がどれだけ多くても、解く連立方程式は変数の数の大きさで済みます。`, lv: 2 },
          ] },
          { k: 'practice', title: '統計の行列の練習', items: [
            { t: 'num', q: 'x: 1, 3, 5、y: 2, 2, 5 の共分散（n で割る）は？', a: 2, tol: 0.0001, e: R`偏差は x: (−2, 0, 2)、y: (−1, −1, 2)。内積 2 + 0 + 4 = 6、3で割って2。`, lv: 2 },
            { t: 'num', q: R`分散共分散行列が \(\begin{pmatrix} 9 & -6 \\ -6 & 16 \end{pmatrix}\) のとき、相関係数は？`, a: -0.5, tol: 0.0001, e: R`\(\frac{-6}{3 \times 4}\)。`, lv: 1 },
            { t: 'num', q: R`分散共分散行列が \(\begin{pmatrix} 4 & 3 \\ 3 & 9 \end{pmatrix}\) のとき、x + y の分散は？`, a: 19, tol: 0.0001, e: R`\(4 + 9 + 2 \times 3\)。\(\vec w = (1, 1)\) で \(\vec w^{\mathsf T}S\vec w\)。`, lv: 2 },
            { t: 'num', q: R`分散共分散行列が \(\begin{pmatrix} 4 & 3 \\ 3 & 9 \end{pmatrix}\) のとき、x − y の分散は？`, a: 7, tol: 0.0001, e: R`\(4 + 9 - 2 \times 3\)。正の相関があると、差の分散は小さくなります。`, lv: 2 },
            { t: 'tf', q: '分散共分散行列は、(i, j) 成分と (j, i) 成分が等しい対称行列である。', a: true, e: 'x と y の共分散と、y と x の共分散は同じ。', lv: 1 },
            { t: 'mc', q: '分散共分散行列の対角成分は何を表していますか。', o: ['各変数の分散', '各変数の平均', '相関係数', '各変数の最大値'], a: 0, e: '自分自身との共分散は分散。', lv: 1 },
            { t: 'tf', q: '相関行列の対角成分はすべて1である。', a: true, e: '自分自身との相関係数は1。', lv: 1 },
            { fb: 1, t: 'num', q: R`分散共分散行列の (1, 1) 成分が4のとき、1つ目の変数の標準偏差は？`, a: 2, tol: 0.0001, e: '分散4の平方根。', lv: 1 },
            { fb: 1, t: 'mc', q: R`\(\begin{pmatrix} 1 & 2 & 3 \end{pmatrix}\) の転置行列はどの形ですか。`, o: ['3行1列（縦に並ぶ）', '1行3列（横に並ぶ）', '3行3列', '1行1列'], a: 0, e: '行と列が入れ替わる。', lv: 1 },
          ] },
          { k: 'adv', title: 'ポートフォリオと回帰', items: [
            { t: 'num', q: R`2つの資産の収益率の分散共分散行列が \(\begin{pmatrix} 0.04 & 0.01 \\ 0.01 & 0.09 \end{pmatrix}\) です。半分ずつ持つ（\(\vec w = (0.5, 0.5)\)）ときの収益率の分散 \(\vec w^{\mathsf T}S\vec w\) を小数第4位まで求めてください。`, a: 0.0375, tol: 0.00006, e: R`\(0.25 \times 0.04 + 2 \times 0.25 \times 0.01 + 0.25 \times 0.09 = 0.0375\)。標準偏差は約0.19で、2つの平均（0.2と0.3の平均0.25）より小さい。分散投資でリスクが下がる理由です。`, lv: 3 },
            { t: 'num', q: '分散共分散行列の対角成分の和（トレース）は、全変数の分散の合計です。分散が 2, 5, 3 の3変数ならトレースは？', a: 10, tol: 0.0001, e: '主成分分析では、この「全体の分散」を各主成分がどれだけ説明するかで、主成分の重要さを測ります。', lv: 2 },
            { t: 'mc', q: R`\(\vec\beta = (X^{\mathsf T}X)^{-1}X^{\mathsf T}\vec y\) が計算できなくなるのはどんなときですか。`, o: [R`\(X^{\mathsf T}X\) の行列式が0のとき（ある説明変数が他の変数の組み合わせで書けるとき）`, '人数が多すぎるとき', 'y の平均が0のとき', '説明変数が2つ以上あるとき'], a: 0, e: '例えば「身長（cm）」と「身長（m）」を両方入れると列が比例し、逆行列がなくなります。', lv: 3 },
          ] },
        ],
      },
    ],
    formulas: [
      ['行列の積', R`(AB) の (i, j) 成分 = A の i 行目と B の j 列目の内積`, '(m × n)(n × p) = (m × p)'],
      ['単位行列', R`\(E = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}\)`, ''],
      ['行列式', R`\(\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc\)`, ''],
      ['逆行列', R`\(A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\)`, 'det ≠ 0 のとき'],
      ['分散共分散行列', R`\(S = \frac1nD^{\mathsf T}D\)`, 'D は偏差行列'],
      ['和の分散', R`\(V[X + Y] = V[X] + V[Y] + 2\,\mathrm{Cov}(X, Y)\)`, ''],
      ['最小二乗法', R`\(\vec\beta = (X^{\mathsf T}X)^{-1}X^{\mathsf T}\vec y\)`, ''],
    ],
    terms: [
      ['行列', '数を長方形に並べたもの。', 'R16.1'],
      ['転置行列', '行と列を入れ替えた行列 Aᵀ。', 'R16.1'],
      ['単位行列', '対角が1、他が0の行列。', 'R16.1'],
      ['一次変換', '行列を掛けて点を移す変換。', 'R16.1'],
      ['推移行列', '状態が移る確率を並べた行列（マルコフ連鎖）。', 'R16.1'],
      ['行列式', '2 × 2 なら ad − bc。面積の拡大率。', 'R16.2'],
      ['逆行列', 'AX = XA = E となる X。', 'R16.2'],
      ['分散共分散行列', '対角に分散、他に共分散を並べた行列。', 'R16.3'],
      ['相関行列', '相関係数を並べた行列。対角は1。', 'R16.3'],
    ],
  });
})();
