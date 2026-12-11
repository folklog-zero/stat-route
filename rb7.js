/* 数学の学び直し 第7章の土台（中学のデータの活用）＋第7章のドリル */
(function () {
  const R = String.raw, T = FIG.table, F = STAT.F, steps = STAT.steps, why = STAT.why;
  const GN = (name, fn) => STAT.gen(name, (r) => { for (let i = 0; i < 60; i++) { const q = fn(r); if (q) return q; } return null; });
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const med = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const lst = (a) => a.join('、');
  const r2 = (v) => Math.round(v * 1e6) / 1e6;

  /* 縦のヒストグラム（SVG） */
  function hist(labels, freqs, cap) {
    const W = 300, H = 170, L = 28, B = 34, Tp = 10, n = freqs.length, mx = Math.max(...freqs);
    const bw = (W - L - 8) / n, Y = (v) => H - B - ((H - B - Tp) * v) / mx;
    let s = `<svg class="fg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${cap}" style="max-width:340px">`;
    for (let v = 0; v <= mx; v += Math.ceil(mx / 4)) s += `<line class="lt-g" x1="${L}" y1="${Y(v)}" x2="${W - 8}" y2="${Y(v)}"/><text class="fg-tick" x="${L - 4}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    freqs.forEach((f, i) => { s += `<rect x="${L + i * bw}" y="${Y(f)}" width="${bw}" height="${H - B - Y(f)}" style="fill:var(--navy2);fill-opacity:.55;stroke:#fff;stroke-width:1"/>`; });
    labels.forEach((t, i) => (s += `<text class="fg-tick" x="${L + i * bw}" y="${H - B + 14}" text-anchor="middle">${t}</text>`)); /* 階級の境目 */
    s += `<line class="fg-ax" x1="${L}" y1="${H - B}" x2="${W - 8}" y2="${H - B}"/><text class="fg-lab" x="${(L + W) / 2}" y="${H - 4}" text-anchor="middle">${cap}</text>`;
    return s + '</svg>';
  }

  /* ================================================================
     生成問題
     ================================================================ */
  GN('st_mean', (r) => {
    const n = r.int(4, 7), m = r.int(4, 80), dev = [];
    for (let i = 0; i < n - 1; i++) dev.push(r.int(-9, 9));
    dev.push(-sum(dev)); if (Math.abs(dev[n - 1]) > 15) return null;
    const a = dev.map((d) => m + d); if (a.some((v) => v < 0)) return null;
    return { t: 'num', q: `次のデータの平均値は？　${lst(a)}`, a: m, e: R`合計 \(${sum(a)}\) を個数 ${n} で割る：\(${sum(a)} \div ${n} = ${m}\)。` };
  });
  GN('st_median', (r) => {
    const n = r.int(5, 10), a = []; for (let i = 0; i < n; i++) a.push(r.int(1, 30));
    const s = a.slice().sort((x, y) => x - y), md = med(s);
    return { t: 'num', q: `次のデータの中央値は？　${lst(a)}`, a: md, mis: [[n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2, '並べ替える前の真ん中を答えていませんか。小さい順に並べてから真ん中を見ます。'], ...(n % 2 ? [] : [[s[n / 2 - 1], '個数が偶数のときは、真ん中の2つの平均です。'], [s[n / 2], '個数が偶数のときは、真ん中の2つの平均です。']])], e: R`小さい順に並べる：${lst(s)}。${n % 2 ? `${n} 個なので、真ん中は ${(n + 1) / 2} 番目の ${md}。` : `${n} 個（偶数）なので、真ん中の2つ ${s[n / 2 - 1]} と ${s[n / 2]} の平均で ${md}。`}<b>並べ替えてから</b>真ん中を見るのがポイント。` };
  });
  GN('st_mode', (r) => {
    const mo = r.int(1, 9), others = []; for (let i = 0; i < r.int(4, 7); i++) others.push(r.int(0, 9));
    const a = r.sh([mo, mo, mo, ...others]);
    const cnt = {}; a.forEach((v) => (cnt[v] = (cnt[v] || 0) + 1));
    const mx = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter((k) => cnt[k] === mx);
    if (modes.length !== 1 || +modes[0] !== mo) return null;
    if (r() < 0.5) return { t: 'num', q: `次のデータの最頻値（いちばん多く出てくる値）は？　${lst(a)}`, a: mo, e: `${mo} が ${mx} 回で最も多い。` };
    return { t: 'num', q: `次のデータの範囲（最大値 − 最小値）は？　${lst(a)}`, a: Math.max(...a) - Math.min(...a), e: R`最大値 ${Math.max(...a)} − 最小値 ${Math.min(...a)} ＝ ${Math.max(...a) - Math.min(...a)}。` };
  });
  GN('st_relfreq', (r) => {
    const N = r.pick([20, 25, 40, 50]), f = r.int(1, N / 2);
    return { t: 'num', q: `全体 ${N} 人のうち、ある階級の度数が ${f} 人のとき、その階級の相対度数は？（小数で）`, a: f / N, tol: 1e-9, e: R`相対度数 ＝ 度数 ÷ 全体 ＝ \(${f} \div ${N} = ${r2(f / N)}\)。全体を1としたときの割合です。` };
  });
  GN('st_freqmean', (r) => {
    const w = r.pick([10, 5, 20]), start = r.pick([0, 10, 20, 40]), k = 4, mids = [], fs = [];
    for (let i = 0; i < k; i++) { mids.push(start + w * i + w / 2); fs.push(r.int(1, 8)); }
    const N = sum(fs), S = sum(mids.map((m, i) => m * fs[i])), mean = S / N;
    if (![2, 4, 5, 8, 10, 16, 20, 25].includes(N) && !Number.isInteger(mean)) return null;
    const rows = [['階級', '階級値', '度数'], ...mids.map((m, i) => [`${m - w / 2} 以上 ${m + w / 2} 未満`, m, fs[i]]), ['合計', '', N]];
    return { t: 'num', q: `次の度数分布表から、平均値を求めてください（小数で）。${T(rows)}`, a: mean, tol: 1e-9, mis: [[mean - w / 2, '階級値は階級の「真ん中」の値です。階級の下の端を使っていませんか。'], [sum(mids) / k, '各階級値に度数を掛けてから足し、人数で割ります。']],
      e: R`各階級に「階級値」の人が度数の数だけいると考える：\(${mids.map((m, i) => `${m} \\times ${fs[i]}`).join(' + ')} = ${S}\)。人数 ${N} で割って \(${S} \div ${N} = ${r2(mean)}\)。` };
  });
  GN('st_quart', (r) => {
    const n = r.int(7, 11), a = []; for (let i = 0; i < n; i++) a.push(r.int(1, 40));
    const s = a.slice().sort((x, y) => x - y), h = Math.floor(n / 2), lo = s.slice(0, h), hi = s.slice(n - h);
    return { t: 'fill', q: `次のデータの四分位数を求めてください（データを半分に分けて、それぞれの中央値をとる方法で）。　${lst(a)}`, text: '第1四分位数 {0}、中央値 {1}、第3四分位数 {2}', a: [med(lo), med(s), med(hi)], mis: n % 2 ? [[[med(s.slice(0, h + 1)), null, med(s.slice(h))], '個数が奇数のときは、中央値そのものを除いて下半分と上半分に分けます（この問題の方法）。']] : [], w: 3.8,
      e: R`並べ替え：${lst(s)}。中央値は ${med(s)}。${n % 2 ? '個数が奇数なので、中央値そのものは除いて' : ''}下半分 ${lst(lo)} の中央値が第1四分位数 ${med(lo)}、上半分 ${lst(hi)} の中央値が第3四分位数 ${med(hi)}。` };
  });
  GN('st_var', (r) => {
    const n = r.pick([4, 5]), m = r.int(3, 20), dev = []; for (let i = 0; i < n - 1; i++) dev.push(r.int(-5, 5));
    dev.push(-sum(dev)); if (Math.abs(dev[n - 1]) > 7) return null;
    const ss = sum(dev.map((d) => d * d)); if (!ss) return null;
    const v = ss / n, a = dev.map((d) => m + d);
    return { t: 'num', q: `次のデータの分散（偏差の2乗の平均。n で割る）は？　${lst(a)}`, a: v, tol: 1e-9, mis: [[ss / (n - 1), 'この問題は n で割る分散です。n − 1 で割るのは不偏分散です。'], [ss, '偏差の2乗の合計を、個数で割るのを忘れていませんか。'], [Math.sqrt(v), '標準偏差（分散の √）を答えていませんか。この問題は分散です。']],
      e: R`平均 ${m}。偏差：${lst(dev)}。2乗：${lst(dev.map((d) => d * d))}、合計 ${ss}。${n} で割って分散 \(${r2(v)}\)。${Number.isInteger(Math.sqrt(v)) ? `標準偏差は \\(\\sqrt{${v}} = ${Math.sqrt(v)}\\)。` : ''}` };
  });
  GN('st_z', (r) => {
    const m = r.int(40, 70), s = r.pick([5, 8, 10, 12, 15, 20]), z = r.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5]), x = m + z * s;
    if (!Number.isInteger(x)) return null;
    if (r() < 0.5) return { t: 'num', q: `平均 ${m} 点、標準偏差 ${s} 点のテストで ${x} 点をとりました。標準化した値 z は？`, a: z, tol: 1e-9, mis: [[x - m, 'z は「平均との差」を、さらに標準偏差で割った値です。']], e: R`\(z = \frac{x - \bar x}{s} = \frac{${x} - ${m}}{${s}} = ${z}\)。平均より標準偏差 ${Math.abs(z)} 個分${z > 0 ? '上' : '下'}。` };
    return { t: 'num', q: `平均 ${m} 点、標準偏差 ${s} 点のテストで ${x} 点をとりました。偏差値は？`, a: 50 + 10 * z, tol: 1e-9, mis: [[50 + z, '偏差値は 50 + 10z です。10倍を忘れていませんか。'], [50 + (x - m), '平均との差をそのまま足すのではなく、z（差 ÷ 標準偏差）を10倍して足します。']], e: R`\(z = \frac{${x} - ${m}}{${s}} = ${z}\)。偏差値は \(50 + 10z = 50 + 10 \times ${z} = ${50 + 10 * z}\)。` };
  });
  GN('st_cov', (r) => {
    const n = r.pick([4, 5]), mx = r.int(2, 10), my = r.int(2, 10), dx = [], dy = [];
    for (let i = 0; i < n - 1; i++) { dx.push(r.int(-4, 4)); dy.push(r.int(-4, 4)); }
    dx.push(-sum(dx)); dy.push(-sum(dy)); if (Math.abs(dx[n - 1]) > 6 || Math.abs(dy[n - 1]) > 6) return null;
    const sp = sum(dx.map((d, i) => d * dy[i])), c = sp / n;
    const rows = [['x', ...dx.map((d) => mx + d)], ['y', ...dy.map((d) => my + d)]];
    return { t: 'num', q: `次のデータの共分散（偏差の積の平均。n で割る）は？${T(rows, { head: 0, rowhead: true })}`, a: c, tol: 1e-9,
      e: R`x の平均 ${mx}、y の平均 ${my}。偏差の積：${lst(dx.map((d, i) => `${d < 0 ? '(' + d + ')' : d}×${dy[i] < 0 ? '(' + dy[i] + ')' : dy[i]}`))}、合計 ${sp}。${n} で割って共分散 \(${r2(c)}\)。${c > 0 ? '正なので右上がりの傾向。' : c < 0 ? '負なので右下がりの傾向。' : ''}` };
  });

  /* ================================================================
     7.0a 度数分布と代表値（中1）
     ================================================================ */
  const S1 = {
    id: 'R7.0a', title: '度数分布と代表値（中1）',
    goals: ['度数分布表・ヒストグラム・相対度数を読める', '平均値・中央値・最頻値を求められる', '度数分布表から平均値を求められる'],
    uses: '統計コースの第2章（データの要約）の入り口です。',
    lessons: [
      { k: 'learn', title: '度数分布表とヒストグラム', items: [
        { p: '度数分布表', h: R`<p>20人の通学時間（分）を、10分ごとの区間（<b>階級</b>）に分けて人数（<b>度数</b>）を数えた表です。</p>
          ${T([['階級（分）', '階級値', '度数（人）', '相対度数'], ['0 以上 10 未満', 5, 3, '0.15'], ['10 以上 20 未満', 15, 8, '0.40'], ['20 以上 30 未満', 25, 6, '0.30'], ['30 以上 40 未満', 35, 3, '0.15'], ['合計', '', 20, '1.00']])}
          <ul><li><b>階級値</b>：階級の真ん中の値（0〜10 なら 5）</li><li><b>相対度数</b>：度数 ÷ 合計。全体を1としたときの割合で、人数の違う集団どうしを比べるときに使う</li></ul>` },
        { p: 'ヒストグラム', h: R`<p>度数分布表を柱の高さで表したグラフが<b>ヒストグラム</b>です。柱どうしをすき間なく並べます（横軸が連続した量だから）。</p>
          ${hist(['0', '10', '20', '30', '40'], [3, 8, 6, 3], '通学時間（分）')}
          <p>分布の山の位置（どのあたりが多いか）や、かたより（右にすそが長い など）が一目で分かります。</p>` },
        { t: 'num', q: '全体 25 人のうち、ある階級の度数が 5 人のとき、その階級の相対度数は？（小数で）', a: 0.2, tol: 1e-9, e: R`\(5 \div 25 = 0.2\)。` },
        { t: 'num', q: '「40 kg 以上 45 kg 未満」の階級の階級値は？', a: 42.5, tol: 1e-9, u: 'kg', e: R`真ん中の値：\((40 + 45) \div 2 = 42.5\)。` },
      ] },
      { k: 'learn', title: '平均値・中央値・最頻値', items: [
        { p: '3つの代表値', h: R`<p>データ 3、5、5、6、11 で考えます。</p>
          <ul><li><b>平均値</b>：合計 ÷ 個数。\((3 + 5 + 5 + 6 + 11) \div 5 = 6\)</li><li><b>中央値</b>：小さい順に並べて真ん中の値。5個なので3番目の 5（偶数個なら真ん中2つの平均）</li><li><b>最頻値</b>：いちばん多く出てくる値。5</li></ul>
          <p>データの「真ん中」を表す方法が3つあり、目的によって使い分けます。極端に大きい値（外れ値）があると平均値は引っぱられますが、中央値はあまり動きません（7.1 の「さわってみよう」で確かめられます）。</p>` },
        { p: '度数分布表から平均を求める', h: R`<p>個々の値が分からないときは、各階級の人は全員「階級値」だったとみなして計算します。上の通学時間の表なら</p>
          \[\frac{5 \times 3 + 15 \times 8 + 25 \times 6 + 35 \times 3}{20} = \frac{390}{20} = 19.5 \text{ 分}\]
          <p>あくまで近似値で、元のデータから計算した平均とは少しずれることがあります。</p>` },
        { t: 'num', q: '次のデータの中央値は？　8、2、9、4、7、3', a: 5.5, tol: 1e-9, e: R`並べ替え：2、3、4、7、8、9。6個なので真ん中の2つ 4 と 7 の平均で 5.5。` },
        { t: 'num', q: '次のデータの平均値は？　12、15、9、14、10', a: 12, e: R`合計 60 ÷ 5 = 12。` },
      ] },
      { k: 'practice', title: '度数分布と代表値の練習', items: [
        { t: 'num', q: '次のデータの最頻値は？　4、7、7、2、9、7、4', a: 7, e: '7 が3回で最も多い。' },
        { t: 'num', q: '次のデータの中央値は？　15、3、8、11、6', a: 8, e: '並べ替え：3、6、8、11、15。真ん中の 8。' },
        { t: 'num', q: '次のデータの平均値は？　70、85、90、65、80、92', a: 80.333333, tol: 0.01, show: '約 80.3（\\(\\frac{482}{6}\\)）', e: R`合計 482 ÷ 6 ≈ 80.3。割り切れないときは、問題に合わせて四捨五入します。` },
        { t: 'num', q: '次のデータの範囲（最大値 − 最小値）は？　23、41、18、35、29', a: 23, e: R`41 − 18 = 23。` },
        { t: 'num', q: `次の度数分布表から平均値を求めてください。${T([['階級', '階級値', '度数'], ['0 以上 4 未満', 2, 2], ['4 以上 8 未満', 6, 5], ['8 以上 12 未満', 10, 3], ['合計', '', 10]])}`, a: 6.4, tol: 1e-9, e: R`\((2 \times 2 + 6 \times 5 + 10 \times 3) \div 10 = (4 + 30 + 30) \div 10 = 64 \div 10 = 6.4\)。` },
        { t: 'mc', q: '年収のデータのように、ごく一部に極端に大きい値があるとき、「ふつうの人」の目安として適しているのはどれですか。', o: ['中央値', '平均値', '範囲', '最大値'], a: 0, e: '平均値は極端に大きい値に引っぱられて高めに出ます。中央値は真ん中の人の値なので、外れ値の影響を受けにくいです。' },
        { t: 'num', q: '相対度数 0.35 の階級に、全体 40 人のうち何人が入っていますか。', a: 14, u: '人', e: R`\(40 \times 0.35 = 14\)。` },
        { t: 'tf', q: 'データの個数が偶数のとき、中央値はデータの中にある値とは限らない。', a: true, e: '真ん中2つの平均をとるので、たとえば 4 と 7 の間の 5.5 のように、データにない値になることがあります。' },
        { t: 'num', fb: 1, q: '次のデータの平均値は？　2、4、6', a: 4, e: R`\(12 \div 3 = 4\)。` },
        { t: 'num', fb: 1, q: '次のデータの中央値は？　1、5、9', a: 5, e: '小さい順に並んでいるので、真ん中の 5。' },
      ] },
      { k: 'drill', title: 'ドリル：代表値と度数分布', gen: ['st_mean', 'st_median', 'st_mode', 'st_relfreq', 'st_freqmean'], n: 8 },
    ],
  };

  STAT.addSections({ course: 're', no: 7, sections: [S1] });
  STAT.addExtra({ sec: 'R7.0a', tips: [
    R`ヒストグラムを広めたのは、統計学者カール・ピアソン（19世紀末）と言われます。「histogram」という言葉も彼が使い始めたとされています。`,
    R`日本の世帯の貯蓄額は、平均値が中央値よりかなり大きく出ます。ごく一部の大きな値が平均を引き上げるためで、「平均の人」は実は多数派ではありません。`,
  ] });

  /* 既存の節にドリルを足す */
  STAT.addExtra({ sec: 'R7.1', lessons: [{ k: 'drill', title: 'ドリル：代表値と四分位数', gen: ['st_median', 'st_quart'], n: 6 }] });
  STAT.addExtra({ sec: 'R7.2', lessons: [{ k: 'drill', title: 'ドリル：分散と標準化', gen: ['st_var', 'st_z'], n: 6 }] });
  STAT.addExtra({ sec: 'R7.3', lessons: [{ k: 'drill', title: 'ドリル：共分散', gen: ['st_cov'], n: 4 }] });
})();
