/* engine.js — 統計学習ルート: course map, lesson player, question types, textbook mode, review, notes, tools */
(function () {
  'use strict';
  const STAT = (window.STAT = window.STAT || {});
  STAT.chapters = [];
  STAT.addChapter = (ch) => STAT.chapters.push(ch);
  STAT.placements = {};
  STAT.addPlacement = (p) => (STAT.placements[p.course] = p);
  STAT.R = String.raw;

  /* ---------------- utilities ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = (h) => String(h).replace(/<[^>]+>/g, ' ').replace(/\\\(|\\\)|\\\[|\\\]/g, '').replace(/\s+/g, ' ').trim();
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const isQ = (it) => it && typeof it.t === 'string';
  const KIND = { learn: '解説', practice: '練習', drill: 'ドリル', chk: '腕試し', adv: '発展', test: 'まとめテスト', review: '復習', place: '診断テスト', rv3: 'おさらい' };
  const XPQ = { learn: 10, practice: 10, adv: 20, test: 10, review: 10, mix: 10, place: 5 };
  const XPDONE = { learn: 10, practice: 10, adv: 15, test: 20, review: 5, mix: 5, place: 20 };

  const ICON = {
    chk: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
    drill: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6M20 12a8 8 0 0 1-13.7 5.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M18.2 2.8v4h-4M5.8 21.2v-4h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    learn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.3-5.5-1.3-9 .7-3.5-2-6.5-2-9-.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6v13.7" stroke="currentColor" stroke-width="1.8"/></svg>',
    practice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.6L16.5 4.1a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.5 6.1l3.4 3.4" stroke="currentColor" stroke-width="1.8"/></svg>',
    adv: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 20 9 8.5l4 6.5 2.5-3.8L21.5 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5V3.5l4 1.6-4 1.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    test: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 6H4.5a2.5 2.5 0 0 0 2.6 3.4M17 6h2.5a2.5 2.5 0 0 1-2.6 3.4M12 13v3.5M8.5 20h7l-1-3.5h-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.8 3.4 4.8 5.6 4.8 10.4a4.8 4.8 0 0 1-9.6 0c0-2.2 1-3.6 2.1-4.6.1 1.7.8 2.8 2 3.3-.6-3.4-.2-6.3.7-9.1z" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4.5 13.5h6L9.5 22l10-12.5h-6.2z" fill="currentColor"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  };

  /* ---------------- math ---------------- */
  const KOPT = { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false, strict: false };
  let pendingMath = [];
  /* 画面が狭いときは、別行立ての数式を \qquad の位置で複数行に分ける（横スクロールを減らす） */
  function splitWide(src) {
    const parts = []; let depth = 0, env = 0, last = 0;
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (c === '\\') {
        if (src.startsWith('\\begin{', i)) env++;
        else if (src.startsWith('\\end{', i)) env--;
        else if (!depth && !env && src.startsWith('\\qquad', i) && !/[a-zA-Z]/.test(src[i + 6] || '')) { parts.push(src.slice(last, i)); last = i + 6; i += 5; continue; }
        i++; continue;
      }
      if (c === '{') depth++; else if (c === '}') depth--;
    }
    parts.push(src.slice(last));
    const out = parts.map((x) => x.trim().replace(/,$/, '').trim()).filter(Boolean);
    return out.length > 1 ? out : null;
  }
  function narrowMath(el) {
    if (window.innerWidth >= 760 || !el || !el.ownerDocument) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) if (w.currentNode.data.includes('\\[') && w.currentNode.data.includes('\\qquad')) nodes.push(w.currentNode);
    nodes.forEach((n) => {
      n.data = n.data.replace(/\\\[([\s\S]*?)\\\]/g, (m, body) => { const sp = splitWide(body); return sp ? sp.map((x) => `\\[${x}\\]`).join('') : m; });
    });
  }
  function typeset(el) {
    if (!el) return;
    narrowMath(el);
    if (window.renderMathInElement) { try { window.renderMathInElement(el, KOPT); } catch (e) { /* keep raw */ } }
    else pendingMath.push(el);
  }
  function flushMath() { if (!window.renderMathInElement) return; const p = pendingMath; pendingMath = []; p.forEach((el) => el.isConnected && typeset(el)); }
  document.addEventListener('DOMContentLoaded', flushMath);
  window.addEventListener('load', flushMath);

  function mountLabs(el) {
    $$('[data-lab]', el).forEach((n) => {
      if (n.dataset.ready) return;
      n.dataset.ready = '1';
      const f = window.LAB && window.LAB[n.dataset.lab];
      let args;
      try { args = n.dataset.args ? JSON.parse(n.dataset.args) : undefined; } catch (e) { args = undefined; }
      if (f) { try { f(n, args); typeset(n); } catch (e) { n.textContent = 'この実験は表示できませんでした。'; } }
    });
  }
  function enhance(el) { typeset(el); mountLabs(el); mountWidgets(el); mountSteps(el); }

  /* ---------------- 手を動かす・さわってみる・豆知識（解説カード用の部品） ---------------- */
  const WG = {}; let wgN = 0;
  /* スライダーで値を変えると図と説明が変わる部品。spec = { sl:[{k, lab, min, max, step, v}], fig:(v)=>svg, out:(v)=>html } */
  STAT.W = (spec) => { const id = 'w' + ++wgN; WG[id] = spec; return `<div class="wg" data-wid="${id}"><p class="wg-h">${spec.title || 'さわってみよう'}</p></div>`; };
  /* 紙に書いてから答えを1つずつ開く部品。list = [[問い, 答え], ...] */
  STAT.steps = (list, opt) => {
    const o = opt || {};
    return `<div class="stp"><p class="stp-h">${o.title || '手を動かそう'}</p>${o.intro ? `<div class="stp-in">${o.intro}</div>` : ''}<ol>${list.map((x, i) => `<li class="stp-i"${i ? ' hidden' : ''}><div class="stp-q">${x[0]}</div><div class="stp-a" hidden>${x[1]}</div><button type="button" class="btn sm stp-b">${o.btn || '答えを見る'}</button></li>`).join('')}</ol>${o.end ? `<div class="stp-end" hidden>${o.end}</div>` : ''}</div>`;
  };
  STAT.tip = (h, t) => `<aside class="tip"><span class="tag">${t || 'おもしろ豆知識'}</span><div>${h}</div></aside>`;
  STAT.why = (h, t) => `<div class="box why"><span class="tag">${t || 'なぜそうなる？'}</span>${h}</div>`;
  const wfmt = (x, st) => { const d = String(st).includes('.') ? String(st).split('.')[1].length : 0; return Number(x).toFixed(d).replace('-', '−'); };
  function mountWidgets(el) {
    if (!el || !el.querySelectorAll) return;
    $$('.wg[data-wid]:not(.on)', el).forEach((box) => {
      const spec = WG[box.dataset.wid]; if (!spec) return;
      box.classList.add('on');
      const v = {};
      (spec.sl || []).forEach((x) => (v[x.k] = x.v));
      box.insertAdjacentHTML('beforeend', `${spec.intro ? `<div class="wg-in">${spec.intro}</div>` : ''}<div class="wg-fig"></div><div class="wg-ctl">${(spec.sl || []).map((x) => `<label class="wg-s"><span class="wg-l">${x.lab}</span><input type="range" min="${x.min}" max="${x.max}" step="${x.step}" value="${x.v}" data-k="${x.k}" aria-label="${esc(strip(x.lab))}"><b data-v="${x.k}">${wfmt(x.v, x.step)}</b></label>`).join('')}</div><div class="wg-out"></div>`);
      const fig = $('.wg-fig', box), out = $('.wg-out', box);
      let raf = 0;
      const draw = () => {
        raf = 0;
        try { fig.innerHTML = spec.fig ? spec.fig(v) : ''; } catch (e) { fig.innerHTML = ''; }
        if (spec.out) { try { out.innerHTML = spec.out(v); typeset(out); } catch (e) { out.innerHTML = ''; } }
      };
      $$('input[type=range]', box).forEach((inp) => inp.addEventListener('input', () => {
        const k = inp.dataset.k, x = (spec.sl || []).find((y) => y.k === k);
        v[k] = +inp.value; $(`[data-v="${k}"]`, box).textContent = wfmt(v[k], x.step);
        if (!raf) raf = requestAnimationFrame(draw);
      }));
      typeset($('.wg-ctl', box)); if (spec.intro) typeset($('.wg-in', box));
      draw();
    });
  }
  function mountSteps(el) {
    if (!el || !el.querySelectorAll) return;
    $$('.stp:not(.on)', el).forEach((box) => {
      box.classList.add('on');
      const items = $$('.stp-i', box);
      items.forEach((li, i) => $('.stp-b', li).addEventListener('click', (e) => {
        e.preventDefault();
        $('.stp-a', li).hidden = false; e.currentTarget.remove();
        if (items[i + 1]) items[i + 1].hidden = false;
        else { const en = $('.stp-end', box); if (en) en.hidden = false; }
      }));
    });
  }
  /* 豆知識：節（なければ章）の tips から1つ */
  function pickTip(sec, ch) {
    let pool = sec && sec.tips && sec.tips.length ? sec.tips : [];
    if (!pool.length && ch && ch.sections) pool = ch.sections.flatMap((x) => x.tips || []);
    if (!pool.length) return '';
    if (pool.length > 1) pool = pool.filter((t) => t !== pickTip.last);
    return (pickTip.last = pool[Math.floor(Math.random() * pool.length)]);
  }
  /* 既存の節に、あとから解説カード・豆知識・くわしい解説を足すための入口 */
  STAT.extras = [];
  STAT.addExtra = (x) => STAT.extras.push(x);
  const PRE = {};
  STAT.prereq = (m) => Object.assign(PRE, m);
  function preLinks(sec) {
    const ps = (PRE[sec.id] || []).map((id) => SIDX[id]).filter(Boolean);
    return ps.map((p) => `<a class="pre-a" href="${readHref(p.id)}">${esc(secLab(p))} ${esc(p.title)}</a>`).join('');
  }
  STAT.secAdds = [];
  STAT.addSections = (x) => STAT.secAdds.push(x);
  function applyExtras() {
    STAT.secAdds.forEach((x) => {
      const ch = STAT.chapters.find((c) => (c.course || 'stat') === (x.course || 're') && c.no === x.no);
      if (!ch) { console.error('addSections: chapter not found', x.no); return; }
      x.sections.forEach((sec) => sec.lessons.forEach((L) => (L.items = L.items || [])));
      ch.sections.unshift(...x.sections);
    });
    const secs = {};
    STAT.chapters.forEach((ch) => ch.sections.forEach((sec) => (secs[(ch.course || 'stat') + ':' + sec.id] = sec)));
    const plain = (t) => String(t || '').replace(/<\/?[a-zA-Z][^>]*>/g, '');
    STAT.extras.forEach((x) => {
      const sec = secs[(x.course || 're') + ':' + x.sec];
      if (!sec) { console.error('extra: section not found', x.sec); return; }
      (x.add || []).forEach((a) => {
        const m = /^([a-z]+)(\d+)$/.exec(a.to || 'learn1');
        const L = m && sec.lessons.filter((l) => l.k === m[1])[+m[2] - 1];
        if (!L) { console.error('extra: lesson not found', x.sec, a.to); return; }
        let at = a.at == null ? 'q' : a.at;
        if (at === 'q') { at = L.items.findIndex(isQ); if (at < 0) at = L.items.length; }
        else if (at === 'end') at = L.items.length;
        else if (at === 'start') at = 0;
        L.items.splice(at, 0, ...a.items);
      });
      (x.lessons || []).forEach((nl) => { nl.items = nl.items || []; if (nl.pos === 'start') { sec.lessons.unshift(nl); return; } const i = nl.pos === 'end' ? -1 : sec.lessons.findIndex((l) => l.k === 'adv'); sec.lessons.splice(i < 0 ? sec.lessons.length : i, 0, nl); });
      if (x.tips) sec.tips = (sec.tips || []).concat(x.tips);
      (x.ex || []).forEach(([frag, e]) => {
        const qs = sec.lessons.flatMap((l) => l.items.filter(isQ)).filter((q) => plain(q.q || q.text).includes(frag));
        if (qs.length !== 1) { console.error('extra: ex match', x.sec, frag, qs.length); return; }
        qs[0].e = e;
      });
    });
  }

  /* ---------------- outline & index ---------------- */
  const COURSES = [
    { key: 'stat', name: '統計学', short: '統計', sub: 'OpenIntro Statistics 準拠', pre: '', src: '教科書',
      note: 'OpenIntro Statistics（日本語版）準拠。各節は「解説（確認問題つき）→ 練習 → 発展」の順。' },
    { key: 're', name: '数学の学び直し', short: '学び直し', sub: '中学から高校数学までを順に', pre: 'R', src: '', place: true,
      note: '中学の計算から高校の微分・積分（数Ⅲまで）、ベクトル・行列、確率分布と統計的な推測まで、統計と数学そのものに必要な内容を小さな段差で積み上げます。各節は「解説（読む→確認問題）→ 練習 → ドリル（数字が毎回変わる計算練習）→ 発展」。第2〜7章は、中学の範囲（x.0a などの節）から始まります。最初に診断テストを受けると、どこから始めればよいかが分かります。' },
    { key: 'base', name: '数学の基礎', short: '基礎', sub: '統計を学ぶための数学', pre: 'B', src: '',
      note: '統計を学ぶための数学の準備。高校数学（数II・Bまで）の内容を、統計コースのどこで使うかとセットで整理します。' },
    { key: 'tsk', name: '田崎『数学』', short: '田崎', sub: '物理を学び楽しむために', pre: 'T', src: '本書',
      note: '田崎晴明『数学 — 物理を学び楽しむために』（2026年4月暫定版）の章・節に沿った解説と問題。解説はこのアプリ独自の文章で、本の該当ページを添えています。' },
  ];
  const CIDX = Object.fromEntries(COURSES.map((c) => [c.key, c]));
  const OUTLINE = {
    stat: [
      [1, 'データ分析への誘い', ['1.1 事例研究：ステントで脳卒中を防げるか', '1.2 データの形式', '1.3 サンプリングの原理と方法', '1.4 統計的実験']],
      [2, '統計データの記述', ['2.1 数値データの記述', '2.2 カテゴリカル・データ', '2.3 事例研究：マラリア・ワクチン']],
      [3, '確率', ['3.1 確率を定義する', '3.2 条件付き確率', '3.3 有限母集団からの抽出', '3.4 確率変数', '3.5 連続分布']],
      [4, '確率変数の分布', ['4.1 正規分布', '4.2 幾何分布', '4.3 二項分布', '4.4 負の二項分布', '4.5 ポアソン分布']],
      [5, '統計的推測の基本', ['5.1 点推定と標本による推測の変動性', '5.2 比率の信頼区間', '5.3 比率の仮説検定']],
      [6, 'カテゴリカル・データの統計的推測', ['6.1 母比率の推測', '6.2 母比率の差', '6.3 カイ二乗分布を用いた適合度検定', '6.4 二元配置での独立性検定']],
      [7, '量的データに対する推測', ['7.1 1標本の平均とt分布', '7.2 対応のあるデータ', '7.3 2標本の平均の差', '7.4 平均の差に対する検出力の計算', '7.5 ANOVAによる多くの平均の比較']],
      [8, '線形回帰への入門', ['8.1 直線の当てはめ・残差・相関', '8.2 最小二乗回帰', '8.3 線形回帰における外れ値', '8.4 線形回帰の推測']],
      [9, '重回帰とロジスティック回帰', ['9.1 重回帰への入門', '9.2 モデル選択', '9.3 グラフを用いるモデル診断', '9.4 重回帰のケース：マリオカート', '9.5 ロジスティック回帰入門']],
    ],
    re: [
      [1, '数と計算', ['1.1 正負の数と計算の順序', '1.2 分数・小数・割合', '1.3 文字式']],
      [2, '式の計算', ['2.1 指数法則と多項式', '2.2 乗法公式と因数分解', '2.3 平方根']],
      [3, '方程式と不等式', ['3.1 一次方程式と連立方程式', '3.2 二次方程式', '3.3 不等式']],
      [4, '関数とグラフ', ['4.1 座標と一次関数', '4.2 二次関数のグラフ', '4.3 二次関数の最大・最小と二次不等式']],
      [5, '図形と三角比', ['5.1 平面図形の基本', '5.2 三角比', '5.3 正弦定理・余弦定理と面積', '5.4 座標と図形']],
      [6, '集合・論理と確率', ['6.1 集合と命題', '6.2 場合の数', '6.3 確率']],
      [7, 'データの分析', ['7.1 代表値と四分位数', '7.2 分散と標準偏差', '7.3 散布図と相関係数']],
      [8, '数列とΣ', ['8.1 等差数列と等比数列', '8.2 Σ記号と和の公式', '8.3 漸化式と数学的帰納法']],
      [9, '指数・対数・三角関数', ['9.1 指数の拡張と指数関数', '9.2 対数と対数関数', '9.3 弧度法と三角関数']],
      [10, '微分と積分', ['10.1 極限と微分係数', '10.2 導関数とグラフ', '10.3 積分と面積']],
      [11, '式と証明・複素数', ['11.1 二項定理と整式の割り算', '11.2 恒等式と不等式の証明', '11.3 複素数と方程式']],
      [12, '関数と極限', ['12.1 いろいろな関数', '12.2 数列の極限と無限級数', '12.3 関数の極限と e']],
      [13, '微分法', ['13.1 積・商・合成関数の微分', '13.2 指数・対数・三角関数の微分', '13.3 微分の応用']],
      [14, '積分法', ['14.1 いろいろな関数の積分と置換積分', '14.2 部分積分と定積分の計算', '14.3 積分の応用（面積・体積・確率）']],
      [15, 'ベクトル', ['15.1 ベクトルとその演算', '15.2 内積', '15.3 空間ベクトルと n 次元']],
      [16, '行列', ['16.1 行列とその演算', '16.2 逆行列と連立方程式', '16.3 統計で使う行列']],
      [17, '確率分布と統計的な推測', ['17.1 確率変数と期待値・分散', '17.2 二項分布と正規分布', '17.3 推定と検定']],
    ],
    base: [
      [1, '数と式', ['1.1 割合・百分率・オッズ', '1.2 累乗と平方根', '1.3 式の変形と不等式', '1.4 丸めと概算']],
      [2, 'Σ記号と平均・分散', ['2.1 Σ記号の読み書き', '2.2 平均・偏差・分散', '2.3 データの変換', '2.4 確率変数の期待値と分散']],
      [3, '関数とグラフ', ['3.1 座標と直線', '3.2 関数のグラフと形', '3.3 指数関数と対数関数']],
      [4, '数え上げと確率の記号', ['4.1 集合と事象の記号', '4.2 場合の数', '4.3 確率の計算']],
      [5, '面積としての確率', ['5.1 面積で確率を表す', '5.2 定積分の基礎', '5.3 正規分布の式と面積']],
    ],
    tsk: [
      [1, 'はじめに', ['1.1 物理で数学を使うことについて', '1.2 物理と数学', '1.3 基本的なことがら']],
      [2, '論理、集合、数、関数', ['2.1 論理と集合', '2.2 数と数列', '2.3 無限級数', '2.4 関数と連続性']],
      [3, '関数と微分', ['3.1 微分法', '3.2 様々な関数と微分', '3.3 高階の導関数とテイラー展開']],
      [4, '一変数関数の積分', ['4.1 積分の基礎', '4.2 積分の計算']],
      [5, '微分方程式 — 入門と初等的な解法', ['5.1 微分方程式とその解', '5.2 指数減衰の微分方程式とその変形', '5.3 一次元での運動', '5.4 電気回路', '5.5 微分方程式に関する用語や概念', '5.6 積分を用いた一階の常微分方程式の解法', '5.7 一階の方程式になおせる二階の常微分方程式']],
      [6, '座標とベクトル', ['6.1 二次元空間の座標', '6.2 三次元空間の座標', '6.3 三次元空間のベクトル', '6.4 三次元空間の中の運動']],
      [7, '行列とベクトル', ['7.1 代数ベクトルの基本', '7.2 行列の定義と基本', '7.3 二次の正方行列の逆行列とディターミナント', '7.4 ディターミナント', '7.5 逆行列と連立一次方程式', '7.6 行列の固有値、固有ベクトル、対角化', '7.7 実行列の固有値と固有ベクトル', '7.8 行列の指数関数']],
      [8, '常微分方程式の理論と解法', ['8.1 常微分方程式の解の存在と一意性', '8.2 線形常微分方程式の一般論', '8.3 定数係数の線形常微分方程式']],
      [9, '多変数関数の微分と積分（予定地）', ['9.1 偏微分', '9.2 多変数関数の積分']],
      [10, '場の量の微分と積分', ['10.1 場とその表わし方', '10.2 ベクトル場の線積分', '10.3 スカラー場のグラディエント', '10.4 ベクトル場のローテーション', '10.5 ベクトル場の面積分', '10.6 ストークスの定理', '10.7 ダイバージェンスとガウスの定理', '10.8 ラプラシアンとポテンシャル', '10.9 極座標表示', '10.10 まとめといくつかの便利な公式']],
    ],
  };
  const chLab = (ch) => (ch.course === 'base' ? `基礎${ch.no}` : `第${ch.no}章`);
  const chLabG = (ch) => (ch.course === 'stat' ? chLab(ch) : `${CIDX[ch.course].short} ${chLab(ch)}`);
  const secLab = (sec) => sec.num || sec.id;
  const secLabG = (sec) => (sec.ch.course === 'stat' ? secLab(sec) : `${CIDX[sec.ch.course].short} ${secLab(sec)}`);
  const dispSid = (sid) => String(sid).replace(/^[A-Z]+/, '');
  const readHref = (sid) => `#read-${String(sid).replace('.', '-')}`;
  const PREF = 'statroute:course';
  let curCourse = 'stat';
  try { const v = localStorage.getItem(PREF); if (v && CIDX[v]) curCourse = v; } catch (e) {}
  function setCourse(c) { if (!CIDX[c]) return; curCourse = c; try { localStorage.setItem(PREF, c); } catch (e) {} }
  let ORDER = [], LIDX = {}, QIDX = {}, SIDX = {}, CH = {};
  function buildIndex() {
    const corder = (c) => COURSES.findIndex((x) => x.key === c.course);
    STAT.chapters.forEach((ch) => (ch.course = CIDX[ch.course] ? ch.course : 'stat'));
    STAT.chapters.sort((a, b) => corder(a) - corder(b) || a.no - b.no);
    STAT.chapters.forEach((ch) => {
      try {
        CH[ch.course + ':' + ch.no] = ch;
        const tpre = 'c' + CIDX[ch.course].pre + ch.no;
        const pool = [];
        ch.sections.forEach((sec) => {
          sec.ch = ch; SIDX[sec.id] = sec; sec.num = dispSid(sec.id);
          const cnt = {};
          sec.lessons.forEach((L) => {
            cnt[L.k] = (cnt[L.k] || 0) + 1;
            L.id = `${sec.id}-${L.k}${cnt[L.k]}`; L.sec = sec; L.ch = ch;
            if (L.k === 'drill') { L.n = L.n || 8; L.items = L.items || []; L.sub = L.sub || (L.mix ? 'いろいろな節の問題が混ざって出ます。どの解き方を使うかを自分で決める練習です。' : '数字は毎回変わります。何度やってもかまいません。'); }
            if (L.k === 'chk') { L.n = L.n || 5; L.items = L.items || []; L.sub = L.sub || 'この節の内容がすでに身についているかを確かめます。全問正解なら、この節は完了扱いにして先へ進めます（あとで「おさらい」に出ます）。'; }
            ORDER.push(L); LIDX[L.id] = L;
            L.items.forEach((it) => {
              if (!isQ(it)) return;
              it.id = it.id || `${sec.id}:${hash(it.t + '|' + (it.q || '') + '|' + (it.text || '') + '|' + JSON.stringify(it.o || it.items || it.pairs || ''))}`;
              it._L = L;
              if (QIDX[it.id]) it.id += 'b';
              QIDX[it.id] = it;
              if (L.k !== 'learn') pool.push(it);
            });
          });
        });
        (ch.extra || []).forEach((it) => { it.id = it.id || `${tpre}x:${hash(it.t + (it.q || ''))}`; it._L = null; QIDX[it.id] = it; pool.push(it); });
        const T = { k: 'test', id: `${tpre}-test1`, title: `${chLab(ch)} まとめテスト`, sub: `${chLab(ch)}の練習・発展問題から${Math.min(12, pool.length)}問をランダムに出題`, pool, ch, sec: null, items: [] };
        ch.testLesson = T; ORDER.push(T); LIDX[T.id] = T;
      } catch (e) { console.error('chapter load error', ch && ch.no, e); }
    });
  }
  const qCount = (L) => (L.k === 'test' ? Math.min(12, L.pool.length) : L.k === 'drill' || L.k === 'chk' ? L.qn || L.n : L.items.filter((x) => isQ(x) && !x.fb).length);
  const pageCount = (L) => L.items.filter((x) => !isQ(x)).length;

  /* ---------------- state & persistence ---------------- */
  const KEY = 'statroute:v1';
  const fresh = () => ({ v: 1, xp: {}, L: {}, Q: {}, P: {}, R: {}, goal: 30, upd: 0 });
  let S = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (e) { /* no storage */ }
  let sync = 'local', remote = null, busy = false, dirty = false, pushT = null;

  function merge(a, b) {
    const o = fresh();
    o.goal = (b.upd || 0) > (a.upd || 0) ? b.goal || a.goal : a.goal || b.goal;
    o.upd = Math.max(a.upd || 0, b.upd || 0);
    for (const src of [a, b]) {
      for (const [d, v] of Object.entries(src.xp || {})) o.xp[d] = Math.max(o.xp[d] || 0, v);
      for (const [k, v] of Object.entries(src.L || {})) { const c = o.L[k]; o.L[k] = c ? { d: Math.max(c.d || 0, v.d || 0), b: Math.max(c.b || 0, v.b || 0), n: Math.max(c.n || 0, v.n || 0), t: Math.max(c.t || 0, v.t || 0) } : Object.assign({}, v); }
      for (const [k, v] of Object.entries(src.Q || {})) { const c = o.Q[k]; o.Q[k] = !c || (v.t || 0) > (c.t || 0) ? Object.assign({}, v) : c; }
      for (const [k, v] of Object.entries(src.P || {})) { const c = o.P[k]; o.P[k] = !c || (v.t || 0) > (c.t || 0) ? JSON.parse(JSON.stringify(v)) : c; }
      for (const [k, v] of Object.entries(src.R || {})) { const c = o.R[k]; o.R[k] = !c || (v.t || 0) > (c.t || 0) ? Object.assign({}, v) : c; }
    }
    return o;
  }
  function save(now) {
    S.upd = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    if (!remote) return;
    clearTimeout(pushT);
    pushT = setTimeout(push, now ? 50 : 2500);
  }
  async function push() {
    if (!remote) return;
    if (busy) { dirty = true; return; }
    busy = true;
    try { await remote.set(JSON.parse(JSON.stringify(S))); setSync('cloud'); }
    catch (e) { setSync('error'); }
    busy = false;
    if (dirty) { dirty = false; pushT = setTimeout(push, 1500); }
  }
  function setSync(s) { sync = s; const el = $('#syncState'); if (el) el.textContent = SYNCTXT[s]; }
  const SYNCTXT = { local: 'このブラウザに保存中', cloud: 'Claude に保存済み（他の端末でも共有）', loading: '保存先に接続中…', error: '保存先に接続できませんでした（このブラウザには保存されています）' };
  async function initRemote() {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    setSync('loading');
    try {
      const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]);
      if (!db || !user) return setSync('local');
      const uid = await user.id();
      if (!uid) return setSync('local');
      const ref = db.doc('data/users/' + uid + '/progress');
      const snap = await timeout(ref.get(), 10000);
      if (snap && snap.exists) {
        const r = JSON.parse(JSON.stringify(snap.data() || {}));
        const before = JSON.stringify(S);
        S = merge(S, r);
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
        remote = ref; setSync('cloud');
        if (JSON.stringify(S) !== before) route();
        if (JSON.stringify(S) !== JSON.stringify(merge(r, fresh()))) push();
      } else { remote = ref; setSync('cloud'); push(); }
    } catch (e) { setSync('error'); }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && remote) push(); });

  const totalXP = () => Object.values(S.xp).reduce((s, v) => s + v, 0);
  const todayXP = () => S.xp[today()] || 0;
  function addXP(n) { const d = today(); S.xp[d] = (S.xp[d] || 0) + n; }
  function streak() {
    const d = new Date(); let k = 0;
    const has = (x) => (S.xp[ymd(x)] || 0) > 0;
    if (!has(d)) d.setDate(d.getDate() - 1);
    while (has(d)) { k++; d.setDate(d.getDate() - 1); }
    return k;
  }
  function record(q, ok) {
    if (q.gen && ok && !S.Q[q.id]) return;
    const r = S.Q[q.id] || (S.Q[q.id] = { n: 0, ok: 0, st: 0, w: 0 });
    r.n++; r.t = Date.now(); r.last = ok ? 1 : 0;
    if (ok) { r.ok++; r.st++; if (r.w && r.st >= 2) r.w = 0; } else { r.st = 0; r.w = 1; }
  }
  const done = (L) => !!(S.L[L.id] && S.L[L.id].d) || (L.k === 'chk' && !!L.sec && L.sec.lessons.some((x) => x !== L && S.L[x.id] && S.L[x.id].d));
  const placedPass = (c) => new Set((S.P && S.P[c] && S.P[c].pass) || []);
  const nextLesson = (c) => {
    const k = c || curCourse, pass = placedPass(k);
    return ORDER.find((L) => L.ch.course === k && !done(L) && !pass.has(L.ch.no)) || ORDER.find((L) => L.ch.course === k && !done(L)) || null;
  };
  const courseLessons = (c) => ORDER.filter((L) => L.ch.course === c);

  /* ---------------- ドリル（自動生成の練習問題） ---------------- */
  const GEN = {};
  STAT.gen = (name, fn) => { GEN[name] = fn; };
  const RNG = (seed) => {
    let a = seed >>> 0;
    const r = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.nz = (lo, hi) => { let v; do v = r.int(lo, hi); while (v === 0); return v; };
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.sh = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    return r;
  };
  STAT.RNG = RNG;
  const newSeed = () => 1 + Math.floor(Math.random() * 2e9);
  function makeQ(L, name, seed) {
    if (!GEN[name]) return null;
    let q;
    try { q = GEN[name](RNG(seed)); } catch (e) { console.error('gen error', name, seed, e); return null; }
    if (!q) return null;
    q.id = `g|${L.id}|${name}|${seed}`; q._L = L; q.gen = name;
    QIDX[q.id] = q;
    if (q.setup && !q._setup) {
      /* 文章題の2段階：① 式を立てる（選択）→ ② 解く（立てた式を示す） */
      const su = q.setup, base = q.q;
      const sq = { t: 'mc', o: su.o, a: su.a || 0, ow: su.ow, e: su.e || '', fix: su.fix,
        q: `${base}<p class="stg"><span class="stg-n">1 / 2</span>式を立てる</p><p>${su.q || 'この問題を解くための式として、正しいものはどれですか。'}</p>` };
      sq.id = q.id + '|s'; sq._L = L; sq.gen = name; sq.stage = 's'; sq._main = q;
      QIDX[sq.id] = sq; q._setup = sq;
      q.q = `${base}<p class="stg"><span class="stg-n">2 / 2</span>解く</p><p>${su.given || '式'}：<br>\\(\\displaystyle ${su.eq}\\)</p>`;
    }
    return q;
  }
  const getQ = (id) => { if (QIDX[id]) return QIDX[id]; const m = /^g\|([^|]+)\|([^|]+)\|(\d+)(\|s)?$/.exec(id); if (!m || !LIDX[m[1]]) return null; const q = makeQ(LIDX[m[1]], m[2], +m[3]); return q && m[4] ? q._setup || null : q; };
  function makeDrill(L) {
    const gens = (L.gen || []).filter((g) => GEN[g]), n = L.n || 8, out = [], seen = new Set();
    if (!gens.length) return out;
    for (let i = 0; i < n; i++) {
      let g = gens[Math.min(gens.length - 1, Math.floor((i * gens.length) / n))];
      if (L.mix) { do g = gens[Math.floor(Math.random() * gens.length)]; while (gens.length > 1 && out.length && out[out.length - 1].gen === g); }
      let q = null;
      for (let k = 0; k < 8; k++) { q = makeQ(L, g, newSeed()); if (q && !seen.has(q.q + '|' + (q.text || ''))) break; }
      if (q) { seen.add(q.q + '|' + (q.text || '')); if (q._setup) out.push(q._setup); out.push(q); }
    }
    return out;
  }
  const secDrills = (sec) => sec.lessons.filter((L) => L.k === 'drill' && (L.gen || []).some((g) => GEN[g]));

  /* ---------------- おさらい（間隔をあけた復習。数字は出さない） ---------------- */
  const DAY = 86400000, IV = [1, 3, 7, 14, 30, 60], SLACK = 3 * 3600000;
  function rvSecs(c) {
    const now = Date.now(), out = [];
    const secs = ORDER.filter((L) => L.sec && L.ch.course === c).map((L) => L.sec).filter((x, i, a) => a.indexOf(x) === i);
    secs.forEach((sec) => {
      let r = S.R[sec.id];
      if (!r) {
        const ds = sec.lessons.filter((L) => (L.k === 'practice' || L.k === 'drill') && done(L));
        if (!ds.length) return;
        r = { due: Math.max(...ds.map((L) => S.L[L.id].t || 0)) + DAY - SLACK };
      }
      if (r.due <= now) out.push([sec, r.due]);
    });
    return out.sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  }
  function rvQuestion(sec) {
    const ds = secDrills(sec);
    if (ds.length) { const L = ds[Math.floor(Math.random() * ds.length)], g = L.gen.filter((x) => GEN[x]), q = makeQ(L, g[Math.floor(Math.random() * g.length)], newSeed()); return q && q._setup && Math.random() < 0.5 ? q._setup : q; }
    const pool = sec.lessons.filter((L) => L.k === 'practice').flatMap((L) => L.items.filter((it) => isQ(it) && !it.fb));
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  function startRv3(c) {
    const items = [];
    rvSecs(c).slice(0, 3).forEach((sec) => { const q = rvQuestion(sec); if (q) items.push([q, sec.id]); });
    if (!items.length) return;
    startLesson(null, { k: 'rv3', id: null, title: 'おさらい', items: items.map((x) => x[0]), rvs: items.map((x) => x[1]), sec: null, ch: null });
  }
  function rvMark(sid, ok) {
    const now = Date.now(), r = S.R[sid] || { s: 0 };
    if (ok) { r.s = Math.min((r.s || 0) + 1, IV.length - 1); r.due = now + IV[r.s] * DAY - SLACK; }
    else { r.s = 0; r.due = now + DAY - SLACK; }
    r.t = now; S.R[sid] = r;
  }
  function rvStart(sec) { if (sec && !S.R[sec.id]) S.R[sec.id] = { s: 0, due: Date.now() + DAY - SLACK, t: Date.now() }; }

  /* ---------------- header ---------------- */
  /* 連続日数・XP・正答率は表示しない（進み具合だけを記録する方針） */
  function renderHeader() {}

  /* ---------------- router ---------------- */
  const VIEWS = { course: viewCourse, review: viewReview, notes: viewNotes, tools: viewTools, me: viewMe };
  function route() {
    const h = (location.hash || '#course').slice(1);
    const view = $('#view');
    renderHeader();
    $$('.tabs a').forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === '#' + (h.startsWith('read-') ? 'course' : h) ? 'page' : 'false'));
    if (h.startsWith('read-')) { viewRead(h.slice(5).replace(/-/g, '.'), view); }
    else (VIEWS[h] || viewCourse)(view);
    enhance(view);
  }
  window.addEventListener('hashchange', () => { route(); window.scrollTo(0, 0); });

  /* ---------------- course view ---------------- */
  function nodeHTML(L, i, cur) {
    const st = S.L[L.id];
    const cls = done(L) ? 'done' : L === cur ? 'current' : 'todo';
    const x = [0, 1, 1.6, 1, 0, -1, -1.6, -1][i % 8];
    const lab = L.k === 'learn' ? `解説${L.title ? '' : ''}${countKind(L) > 1 ? L.id.slice(-1) : ''}` : KIND[L.k];
    return `<div class="node-w" style="--x:${x}">${L === cur ? '<span class="bubble">ここから</span>' : ''}
      <button class="node ${cls} k-${L.k}" data-lesson="${L.id}" aria-label="${esc(KIND[L.k] + '：' + L.title)}${done(L) ? '（完了）' : ''}">${ICON[L.k]}${done(L) ? `<span class="tick">${ICON.check}</span>` : ''}</button>
      <span class="node-cap">${esc(lab)}</span></div>`;
  }
  const countKind = (L) => L.sec.lessons.filter((x) => x.k === L.k).length;
  function courseNav() {
    return `<nav class="courses" aria-label="コースの切り替え">${COURSES.map((c) => {
      const ls = courseLessons(c.key), nd = ls.filter(done).length;
      return `<button class="crs${c.key === curCourse ? ' on' : ''}" data-course="${c.key}" aria-pressed="${c.key === curCourse}"><b>${esc(c.name)}</b><span>${esc(c.sub)}</span><i class="crs-m" style="--p:${ls.length ? nd / ls.length : 0}"></i><em>${nd}/${ls.length}</em></button>`;
    }).join('')}</nav>`;
  }
  function viewCourse(el) {
    const C = CIDX[curCourse];
    const cur = nextLesson();
    const cls = courseLessons(curCourse), cnd = cls.filter(done).length;
    const tipSec = cur && cur.sec ? cur.sec : null, tip = pickTip(tipSec, cur && cur.ch);
    const meta = cur ? (cur.k === 'learn' ? `解説カード${pageCount(cur)}枚・確認問題${qCount(cur)}問` : `問題${qCount(cur)}問`) : '';
    const hasPlace = !!(C.place && PLACE[curCourse]), pr = hasPlace && S.P ? S.P[curCourse] : null;
    const needPlace = hasPlace && !pr && cur && !courseLessons(curCourse).some(done);
    const rvN = Math.min(3, rvSecs(curCourse).length);
    const rvBox = rvN ? `<div class="rv3-box"><p><span>おさらい</span>前に終えた節から${rvN}問。少し間をあけて思い出すと、忘れにくくなります。やらなくても何も起きません。</p><button class="btn" data-rv3="${curCourse}">おさらいする</button></div>` : '';
    const placeLine = hasPlace && !needPlace ? `<p class="place-line">${pr ? `診断テスト：${pr.start ? `第${pr.start}章から` : 'テストした章はすべて合格'}（${new Date(pr.t).toLocaleDateString('ja-JP')}）` : '診断テストで、どこから始めればよいかを確かめられます。'} <button class="linkbtn" data-place="${curCourse}">${pr ? 'やり直す' : '診断テストを受ける'}</button></p>` : '';
    let h = `<section class="today band">
      <div class="today-main">
        <div class="ring" style="--g:${cls.length ? cnd / cls.length : 0}" role="img" aria-label="完了 ${cnd} / ${cls.length} レッスン"><b>${cnd}</b><span>/ ${cls.length}</span></div>
        <div class="today-txt"><p class="today-k">${esc(C.name)} ・ ${cnd ? `${cnd}レッスン完了` : 'これから'}</p>
          ${needPlace ? `<h1>まずは診断テストから</h1><p>最大${PLACE[curCourse].items.length}問（多くの場合は途中で終わります）。できるところは飛ばして、ちょうどよい所から始められます。</p>
          <div class="hero-act"><button class="btn primary big" data-place="${curCourse}">診断テストを受ける</button><button class="btn big" data-lesson="${cur.id}" data-direct="1">最初から始める</button></div>` : cur ? `<h1>${esc(cur.title)}</h1><p>${esc(cur.sec ? secLab(cur.sec) + ' ' + cur.sec.title : chLab(cur.ch))} ・ ${KIND[cur.k]} ・ ${meta}</p>
          <button class="btn primary big" data-lesson="${cur.id}" data-direct="1">${courseLessons(curCourse).some(done) ? 'つづける' : 'はじめる'}</button>${placeLine}` : `<h1>${courseLessons(curCourse).length ? '公開中のレッスンはすべて完了' : 'このコースは準備中です'}</h1><p>${courseLessons(curCourse).length ? '復習ノートとまとめテストで仕上げましょう。' : '順次追加していきます。'}</p>`}
        </div></div>
      ${rvBox}
      ${tip ? `<p class="today-tip"><span>豆知識</span>${tip}</p>` : ''}
      <p class="today-note">${esc(C.note)}</p></section>`;
    h = courseNav() + h;
    OUTLINE[curCourse].forEach(([no, title, secs]) => {
      const ch = CH[curCourse + ':' + no];
      if (!ch) {
        h += `<section class="unit soon"><div class="unit-head band"><div class="unit-no">${curCourse === 'base' ? '<span class="un-pre">基礎</span>' + no : no}</div><div class="unit-t"><h2>${esc(title)}</h2><p class="soon-tag">${ICON.lock} 次回以降に追加予定</p></div></div>
          <ol class="soon-list">${secs.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>`;
        return;
      }
      const ls = ORDER.filter((L) => L.ch === ch), nd = ls.filter(done).length;
      h += `<section class="unit" id="unit-${curCourse}-${no}"><div class="unit-head band"><div class="unit-no">${curCourse === 'base' ? '<span class="un-pre">基礎</span>' + no : no}</div><div class="unit-t"><h2>${esc(ch.title)}</h2>${placedPass(curCourse).has(no) ? `<p class="placed-tag">${ICON.check} 診断テストで合格（飛ばしてもOK）</p>` : ''}<p>${esc(ch.intro || '')}</p>
        <div class="meter" aria-label="進捗 ${nd}/${ls.length}"><i style="width:${(100 * nd) / ls.length}%"></i></div><p class="meter-t">${nd} / ${ls.length} レッスン完了</p></div></div><div class="map">`;
      let i = 0;
      ch.sections.forEach((sec) => {
        h += `<div class="sec"><div class="sec-lab"><span class="sec-no">${esc(secLab(sec))}</span><span class="sec-t">${esc(sec.title)}</span>
          <a class="read-link" href="${readHref(sec.id)}">教科書モードで読む</a></div><div class="path">`;
        sec.lessons.forEach((L) => (h += nodeHTML(L, i++, cur)));
        h += '</div></div>';
      });
      h += `<div class="sec"><div class="sec-lab"><span class="sec-no">章末</span><span class="sec-t">まとめテスト</span></div><div class="path">${nodeHTML(ch.testLesson, i, cur)}</div></div></div></section>`;
    });
    el.innerHTML = h;
  }

  /* lesson sheet */
  function openSheet(id) {
    const L = LIDX[id]; if (!L) return;
    const st = S.L[id];
    const meta = [];
    if (L.k === 'learn') meta.push(`解説カード ${pageCount(L)}枚`, `確認問題 ${qCount(L)}問`);
    else meta.push(`問題 ${qCount(L)}問`);
    if (st && st.d) meta.push('完了済み');
    const sheet = $('#sheet');
    sheet.innerHTML = `<div class="sheet-bg" data-close="1"></div><div class="sheet-card" role="dialog" aria-modal="true" aria-labelledby="shT">
      <p class="kicker">${esc(L.sec ? secLabG(L.sec) + ' ' + L.sec.title : chLabG(L.ch))} ・ ${KIND[L.k]}</p>
      <h3 id="shT">${esc(L.title)}</h3>${L.sub ? `<p>${L.sub}</p>` : ''}
      <ul class="meta">${meta.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
      <div class="sheet-act"><button class="btn primary" data-start="${L.id}">${st && st.d ? 'もう一度やる' : 'はじめる'}</button>
      ${L.sec ? `<a class="btn" href="${readHref(L.sec.id)}" data-close="1">教科書モードで読む</a>` : ''}
      <button class="btn ghost" data-close="1">閉じる</button></div></div>`;
    sheet.hidden = false;
    typeset(sheet);
    $('[data-start]', sheet).focus();
  }
  const closeSheet = () => { $('#sheet').hidden = true; };

  /* ---------------- dialogs & toast ---------------- */
  function confirmDlg(msg, ok, cancel) {
    return new Promise((res) => {
      const d = $('#dialog');
      d.innerHTML = `<div class="sheet-bg"></div><div class="dlg" role="alertdialog" aria-modal="true"><p>${msg}</p><div class="sheet-act"><button class="btn primary" data-v="1">${esc(ok || 'OK')}</button><button class="btn ghost" data-v="0">${esc(cancel || 'キャンセル')}</button></div></div>`;
      d.hidden = false;
      $$('button', d).forEach((b) => b.addEventListener('click', () => { d.hidden = true; res(b.dataset.v === '1'); }));
      $('button', d).focus();
    });
  }
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
  }

  /* ---------------- question renderers ---------------- */
  const numParse = (s) => {
    let t = String(s).trim().replace(/[０-９．－＋／％，]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[−–ー]/g, '-').replace(/[,\s]/g, '');
    if (!t) return NaN;
    let pct = false;
    if (t.endsWith('%')) { pct = true; t = t.slice(0, -1); }
    let v;
    if (/^[-+]?\d*\.?\d+\/[-+]?\d*\.?\d+$/.test(t)) { const [a, b] = t.split('/'); v = parseFloat(a) / parseFloat(b); }
    else if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) v = parseFloat(t);
    else return NaN;
    return pct ? v / 100 : v;
  };
  const fmtAns = (q) => (q.show != null ? q.show : String(q.a)) + (q.u ? ' ' + q.u : '');

  /* ---------------- 資料（問題の前提になる表・前の問題の設定） ---------------- */
  const CTX_SEL = '.tbl-wrap';
  const CHAIN = /^\s*(同じ|前問|前の)/;
  function dataOf(card, full) {
    if (full) return card.h || '';
    const t = document.createElement('template'); t.innerHTML = card.h || '';
    const all = [...t.content.querySelectorAll(CTX_SEL)];
    return all.length ? all.map((n) => n.outerHTML).join('') : card.h || '';
  }
  function ctxHTML(q) {
    if (!q.ctx) return '';
    const items = q._L ? q._L.items : [], idx = items.indexOf(q), parts = [];
    for (const spec of [].concat(q.ctx)) {
      if (typeof spec === 'string' && /^card(full)?(:|$)/.test(spec)) {
        let card = null;
        const m = spec.split(':');
        if (m.length === 1) { for (let i = idx - 1; i >= 0; i--) { const it = items[i]; if (!isQ(it) && /<table/.test(it.h || '')) { card = it; break; } } }
        else { const L2 = LIDX[m[1]]; card = L2 && L2.items[+m[2]]; }
        if (card && !isQ(card)) parts.push(`<p class="q-ctx-h">資料：${esc(strip(card.p || ''))}</p>${dataOf(card, m[0] === 'cardfull')}`);
        else console.error('ctx: card not found', q.id, spec);
      } else if (spec === 'prev') {
        const chain = [];
        for (let i = idx - 1; i >= 0; i--) { const it = items[i]; if (!isQ(it)) break; chain.unshift(it); if (!CHAIN.test(strip(it.q || it.text || ''))) break; }
        if (chain.length) parts.push(`<p class="q-ctx-h">前の問題の設定</p>${chain.map((it) => `<div class="q-ctx-q">${it.q || it.text || ''}</div>`).join('')}`);
        else console.error('ctx: prev not found', q.id);
      } else if (spec && typeof spec === 'object') parts.push(`${spec.t ? `<p class="q-ctx-h">${spec.t}</p>` : ''}${spec.h || ''}`);
      else if (spec) parts.push(String(spec));
    }
    return parts.length ? `<div class="q-ctx">${parts.join('')}</div>` : '';
  }
  /* 解説を見返す：その問題より前にある、同じレッスンの解説カードを重ねて表示 */
  function peekCards(q) {
    const L = q._L; if (!L) return [];
    if (L.k !== 'learn' && L.sec) return L.sec.lessons.filter((x) => x.k === 'learn').flatMap((x) => x.items.filter((it) => !isQ(it)));
    const idx = L.items.indexOf(q);
    return L.items.slice(0, idx < 0 ? L.items.length : idx).filter((it) => !isQ(it));
  }
  function openPeek(q) {
    const cards = peekCards(q); if (!cards.length) return;
    const L = q._L, sheet = $('#sheet');
    sheet.innerHTML = `<div class="sheet-bg" data-close="1"></div><div class="sheet-card peek" role="dialog" aria-modal="true" aria-labelledby="pkT">
      <p class="kicker">${esc(L.sec ? secLabG(L.sec) + ' ' + L.sec.title : chLabG(L.ch))}</p><h3 id="pkT">${esc(L.k === 'learn' ? L.title : 'この節の解説')}</h3>
      <div class="peek-body">${cards.map((c) => `<section class="bk-p">${c.p ? `<h4>${c.p}</h4>` : ''}${c.h || ''}</section>`).join('')}</div>
      <div class="sheet-act"><button class="btn primary" data-close="1">問題に戻る</button></div></div>`;
    sheet.hidden = false;
    enhance(sheet);
    $('.peek-body', sheet).scrollTop = 0;
    $('[data-close].btn', sheet).focus();
  }

  function mountQ(q, host, onReady, opt) {
    const book = opt && opt.book;
    let html = '';
    if (!book && peekCards(q).length) html += `<div class="q-tools"><button type="button" class="q-peek">解説を見返す</button></div>`;
    if (!book) html += ctxHTML(q);
    html += `<div class="q-prompt">${q.q || ''}</div>`;
    if (q.fig) html += `<div class="q-fig">${q.fig}</div>`;
    html += '<div class="q-ui"></div>';
    host.innerHTML = html;
    const pk = $('.q-peek', host); if (pk) pk.addEventListener('click', () => openPeek(q));
    const ui = $('.q-ui', host);
    const R = (RENDER[q.t] || RENDER.mc)(q, ui, onReady || (() => {}));
    enhance(host);
    return R;
  }
  /* ---------------- expression input (式を入力する問題) ---------------- */
  const EXPR = (() => {
    const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs,
      arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh };
    const FTEX = { sin: '\\sin', cos: '\\cos', tan: '\\tan', exp: '\\exp', ln: '\\ln', log: '\\log', log10: '\\log_{10}', arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan',
      asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', sinh: '\\sinh', cosh: '\\cosh', tanh: '\\tanh' };
    const NAMES = Object.keys(FN).sort((a, b) => b.length - a.length);
    const norm = (s) => String(s).normalize('NFKC').replace(/[×✕·・∙]/g, '*').replace(/÷/g, '/').replace(/[−–—‐ー]/g, '-').replace(/π/g, ' pi ').replace(/√/g, ' sqrt ').replace(/\*\*/g, '^');
    function lex(src, vars) {
      const s = norm(src), out = [];
      let i = 0;
      while (i < s.length) {
        const c = s[i];
        if (/\s/.test(c)) { i++; continue; }
        if (/[0-9.]/.test(c)) {
          let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
          const w = s.slice(i, j);
          if (!/^(\d+\.?\d*|\.\d+)$/.test(w)) throw new Error(`数「${w}」の書き方が正しくありません`);
          out.push({ k: 'n', v: parseFloat(w) }); i = j; continue;
        }
        if (/[a-zA-Z]/.test(c)) {
          let j = i; while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
          const w = s.slice(i, j);
          if (w === 'log' && s.slice(j, j + 2) === '10') { out.push({ k: 'f', v: 'log10' }); i = j + 2; continue; }
          let p = 0;
          while (p < w.length) {
            const r = w.slice(p), f = NAMES.find((n) => r.startsWith(n));
            if (f) { out.push({ k: 'f', v: f }); p += f.length; continue; }
            if (r.startsWith('pi')) { out.push({ k: 'c', v: Math.PI, tex: '\\pi' }); p += 2; continue; }
            const ch = r[0];
            if (vars.includes(ch)) { out.push({ k: 'v', v: ch }); p++; continue; }
            if (ch === 'e') { out.push({ k: 'c', v: Math.E, tex: 'e' }); p++; continue; }
            throw new Error(`「${ch}」は使えない文字です（使える変数：${vars.join('、')}）`);
          }
          i = j; continue;
        }
        if ('+-*/^()'.includes(c)) { out.push({ k: c }); i++; continue; }
        if ('[{'.includes(c)) { out.push({ k: '(' }); i++; continue; }
        if (']}'.includes(c)) { out.push({ k: ')' }); i++; continue; }
        throw new Error(`記号「${c}」は使えません`);
      }
      return out;
    }
    function parse(src, vars) {
      const T = lex(src, vars);
      if (!T.length) throw new Error('式が空です');
      let i = 0;
      const peek = () => T[i], next = () => T[i++];
      const prim = (t) => t && (t.k === 'n' || t.k === 'v' || t.k === 'c' || t.k === 'f' || t.k === '(');
      const close = () => { if (!peek() || peek().k !== ')') throw new Error('かっこが閉じていません'); next(); };
      function expr() { let a = term(); while (peek() && (peek().k === '+' || peek().k === '-')) { const op = next().k; a = { op, a, b: term() }; } return a; }
      function term() {
        let a = unary();
        for (;;) {
          const t = peek();
          if (t && (t.k === '*' || t.k === '/')) { next(); a = { op: t.k, a, b: unary() }; }
          else if (prim(t)) a = { op: '*', a, b: power(), imp: 1 };
          else break;
        }
        return a;
      }
      function unary() { const t = peek(); if (t && (t.k === '-' || t.k === '+')) { next(); const a = unary(); return t.k === '-' ? { op: 'neg', a } : a; } return power(); }
      function power() { const b = primary(); if (peek() && peek().k === '^') { next(); return { op: '^', a: b, b: unary() }; } return b; }
      function primary() {
        const t = next();
        if (!t) throw new Error('式が途中で終わっています');
        if (t.k === 'n') return { op: 'num', v: t.v };
        if (t.k === 'c') return { op: 'num', v: t.v, tex: t.tex };
        if (t.k === 'v') return { op: 'var', v: t.v };
        if (t.k === '(') { const a = expr(); close(); return { op: 'par', a }; }
        if (t.k === 'f') {
          let pw = null, arg;
          if (peek() && peek().k === '^') { next(); pw = unary(); }
          if (peek() && peek().k === '(') { next(); arg = expr(); close(); }
          else {
            if (!prim(peek()) || peek().k === 'f') throw new Error(`${t.v} の後に、かっこで引数を書いてください`);
            arg = power();
            while (prim(peek()) && peek().k !== 'f') arg = { op: '*', a: arg, b: power(), imp: 1 };
          }
          const node = { op: 'fn', f: t.v, a: arg };
          return pw ? { op: '^', a: node, b: pw, fpow: 1 } : node;
        }
        throw new Error(`「${t.k}」の位置が正しくありません`);
      }
      const tree = expr();
      if (i < T.length) { const t = T[i]; throw new Error(`「${t.k === 'n' ? t.v : t.k === 'v' || t.k === 'f' ? t.v : t.k}」のあたりが読み取れません`); }
      return tree;
    }
    function ev(n, E) {
      switch (n.op) {
        case 'num': return n.v;
        case 'var': return E[n.v];
        case 'par': return ev(n.a, E);
        case 'neg': return -ev(n.a, E);
        case '+': return ev(n.a, E) + ev(n.b, E);
        case '-': return ev(n.a, E) - ev(n.b, E);
        case '*': return ev(n.a, E) * ev(n.b, E);
        case '/': return ev(n.a, E) / ev(n.b, E);
        case '^': return Math.pow(ev(n.a, E), ev(n.b, E));
        case 'fn': return FN[n.f](ev(n.a, E));
      }
      return NaN;
    }
    const prec = (n) => ({ '+': 1, '-': 1, '*': 2, '/': 2, neg: 2, '^': 3 }[n.op] || 4);
    const unpar = (n) => (n.op === 'par' ? unpar(n.a) : n);
    const fmtN = (v) => (Number.isInteger(v) ? String(v) : String(+v.toFixed(8)));
    const wrap = (n, p) => (prec(n) < p ? `\\left(${tex(n)}\\right)` : tex(n));
    function tex(n) {
      switch (n.op) {
        case 'num': return n.tex || fmtN(n.v);
        case 'var': return n.v;
        case 'par': return `\\left(${tex(n.a)}\\right)`;
        case 'neg': return `-${wrap(n.a, 2)}`;
        case '+': return `${tex(n.a)} + ${tex(n.b)}`;
        case '-': return `${tex(n.a)} - ${wrap(n.b, 2)}`;
        case '*': { const A = wrap(n.a, 2), B = wrap(n.b, 2); return `${A}${/^[0-9.]/.test(B) || /[0-9.]$/.test(A) && /^[0-9.]/.test(B) ? ' \\cdot ' : ' '}${B}`; }
        case '/': return `\\frac{${tex(unpar(n.a))}}{${tex(unpar(n.b))}}`;
        case '^': if (n.fpow) return `${FTEX[n.a.f] || n.a.f}^{${tex(unpar(n.b))}}\\left(${tex(unpar(n.a.a))}\\right)`; return `{${wrap(n.a, 4)}}^{${tex(unpar(n.b))}}`;
        case 'fn': if (n.f === 'sqrt') return `\\sqrt{${tex(unpar(n.a))}}`; if (n.f === 'abs') return `\\left|${tex(unpar(n.a))}\\right|`; return `${FTEX[n.f]}\\left(${tex(unpar(n.a))}\\right)`;
      }
      return '?';
    }
    function same(u, a, q) {
      const vars = q.vars || ['x'], [lo, hi] = q.dom || [0.3, 2.7];
      let used = 0, d0 = null;
      for (let k = 0; k < 11; k++) {
        const E = {};
        vars.forEach((v, j) => { const fr = (k * 0.6180339 + j * 0.3710527 + 0.1234) % 1; E[v] = q.fix && q.fix[v] != null ? q.fix[v] : lo + (hi - lo) * fr; });
        const x = ev(u, E), y = ev(a, E);
        if (!isFinite(y)) continue;
        if (!isFinite(x)) return false;
        let d = x - y;
        if (q.c) { if (d0 === null) { d0 = d; used++; continue; } d -= d0; }
        if (Math.abs(d) > 1e-6 * Math.max(1, Math.abs(y))) return false;
        used++;
      }
      return used >= 4;
    }
    return { parse, tex, ev, same };
  })();
  STAT.EXPR = EXPR;
  /* 自動生成の問題で使う、数と式の書き方（LaTeX 文字列を返す） */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = {
    gcd,
    p: (v) => (v < 0 ? `(${v})` : String(v)),
    s: (v) => (v < 0 ? ` - ${-v}` : ` + ${v}`),
    fr(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}`; },
    frs(n, d) { if (d < 0) { n = -n; d = -d; } return n < 0 ? ` - ${F.fr(-n, d)}` : ` + ${F.fr(n, d)}`; },
    frp(n, d) { const t = F.fr(n, d); return n * d < 0 ? `\\left(${t}\\right)` : t; },
    frt(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; },
    poly(cs, v) {
      v = v || 'x'; const deg = cs.length - 1; let out = '';
      cs.forEach((c, i) => {
        if (!c) return;
        const k = deg - i, a = Math.abs(c), body = k === 0 ? String(a) : `${a === 1 ? '' : a}${v}${k > 1 ? '^' + k : ''}`;
        out += out ? (c < 0 ? ` - ${body}` : ` + ${body}`) : (c < 0 ? `-${body}` : body);
      });
      return out || '0';
    },
    term: (c, v) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`),
    xp: (a, v) => (a === 0 ? v || 'x' : `(${v || 'x'}${F.s(a)})`),
    /* 空欄問題の本文用（Unicode。− と ² を使う） */
    us: (v) => (v < 0 ? ` − ${-v}` : ` + ${v}`),
    un: (v) => (v < 0 ? `−${-v}` : String(v)),
    upoly(cs, v) {
      v = v || 'x'; const deg = cs.length - 1, sup = ['', '', '²', '³', '⁴']; let out = '';
      cs.forEach((c, i) => {
        if (!c) return;
        const k = deg - i, a = Math.abs(c), body = k === 0 ? String(a) : `${a === 1 ? '' : a}${v}${k === 1 ? '' : sup[k] || '^' + k}`;
        out += out ? (c < 0 ? ` − ${body}` : ` + ${body}`) : (c < 0 ? `−${body}` : body);
      });
      return out || '0';
    },
  };
  STAT.F = F;
  const EXKEY = { '*': '×', '/': '÷', 'sin(': 'sin', 'cos(': 'cos', 'tan(': 'tan', 'e^(': 'e^( )', 'ln(': 'ln', 'sqrt(': '√', pi: 'π', 'exp(': 'exp', 'arctan(': 'arctan', 'arcsin(': 'arcsin', 'sinh(': 'sinh', 'cosh(': 'cosh' };
  function formOK(tree, q) {
    const u = (n) => (n && n.op === 'par' ? u(n.a) : n);
    const hasVar = (n) => !!n && typeof n === 'object' && (n.op === 'var' || hasVar(n.a) || hasVar(n.b));
    if (q.form === 'sum') {
      let bad = false;
      const walk = (n) => { if (!n || typeof n !== 'object') return; if (n.op === 'par' && hasVar(n.a) && ['+', '-'].includes(u(n.a).op)) bad = true; walk(n.a); walk(n.b); };
      walk(tree); return !bad;
    }
    if (q.form === 'prod') {
      let t = u(tree); if (t.op === 'neg') t = u(t.a);
      if (!['*', '^'].includes(t.op)) return false;
      const cnt = (n) => { n = u(n); if (n.op === '*') return cnt(n.a) + cnt(n.b); if (n.op === 'neg') return cnt(n.a); if (n.op === '^' && u(n.b).op === 'num') return cnt(n.a) * u(n.b).v; return hasVar(n) ? 1 : 0; };
      return cnt(t) >= (q.nf || 2);
    }
    return true;
  }
  const FORMMSG = { sum: '式の値は合っていますが、かっこが残っています。かっこを外して、同類項をまとめた形にしてください。', prod: '式の値は合っていますが、因数分解した形（かけ算の形）になっていません。' };
  const numTxt = (v) => (Number.isInteger(v) ? String(v) : String(+(+v).toFixed(8)));
  function latticeSVG(q, picks, opt) {
    const [x0, x1] = q.xr || [-5, 5], [y0, y1] = q.yr || [-5, 5];
    const W = 300, pad = 24, sx = (W - 2 * pad) / (x1 - x0), H = Math.round(2 * pad + (y1 - y0) * sx);
    const X = (x) => (pad + (x - x0) * sx).toFixed(1), Y = (y) => (H - pad - (y - y0) * sx).toFixed(1);
    let g = '';
    for (let x = Math.ceil(x0); x <= x1; x++) g += `<line class="lt-g${x === 0 ? ' ax' : ''}" x1="${X(x)}" y1="${Y(y0)}" x2="${X(x)}" y2="${Y(y1)}"/>`;
    for (let y = Math.ceil(y0); y <= y1; y++) g += `<line class="lt-g${y === 0 ? ' ax' : ''}" x1="${X(x0)}" y1="${Y(y)}" x2="${X(x1)}" y2="${Y(y)}"/>`;
    const step = x1 - x0 > 12 ? 2 : 1;
    if (y0 <= 0 && y1 >= 0) for (let x = Math.ceil(x0); x <= x1; x++) if (x && x % step === 0) g += `<text class="lt-t" x="${X(x)}" y="${(+Y(0) + 13).toFixed(1)}" text-anchor="middle">${x}</text>`;
    if (x0 <= 0 && x1 >= 0) for (let y = Math.ceil(y0); y <= y1; y++) if (y && y % step === 0) g += `<text class="lt-t" x="${(+X(0) - 5).toFixed(1)}" y="${(+Y(y) + 4).toFixed(1)}" text-anchor="end">${y}</text>`;
    if (x0 <= 0 && x1 >= 0 && y0 <= 0 && y1 >= 0) g += `<text class="lt-t" x="${(+X(0) - 5).toFixed(1)}" y="${(+Y(0) + 13).toFixed(1)}" text-anchor="end">O</text>`;
    g += `<text class="lt-l" x="${W - 8}" y="${(+Y(Math.max(y0, Math.min(0, y1))) - 6).toFixed(1)}" text-anchor="end">x</text><text class="lt-l" x="${(+X(Math.max(x0, Math.min(0, x1))) + 7).toFixed(1)}" y="${pad - 8}">y</text>`;
    if (opt && opt.f) {
      let d = '', pen = false;
      const cid = 'lc' + Math.random().toString(36).slice(2, 9), ym = (y1 - y0) * 2;
      for (let i = 0; i <= 240; i++) { const x = x0 + ((x1 - x0) * i) / 240, y = opt.f(x); if (!isFinite(y) || y < y0 - ym || y > y1 + ym) { pen = false; continue; } d += (pen ? 'L' : 'M') + X(x) + ' ' + Y(y); pen = true; }
      g += `<clipPath id="${cid}"><rect x="${X(x0)}" y="${Y(y1)}" width="${(+X(x1) - +X(x0)).toFixed(1)}" height="${(+Y(y0) - +Y(y1)).toFixed(1)}"/></clipPath><path class="lt-f" clip-path="url(#${cid})" d="${d}"/>`;
    }
    if (opt && opt.hit) for (let x = Math.ceil(x0); x <= x1; x++) for (let y = Math.ceil(y0); y <= y1; y++) g += `<circle class="pl-hit" data-x="${x}" data-y="${y}" cx="${X(x)}" cy="${Y(y)}" r="${(sx * 0.46).toFixed(1)}"/>`;
    (picks || []).forEach(([x, y, c, lab]) => (g += `<circle class="lt-p${c ? ' ' + c : ''}" cx="${X(x)}" cy="${Y(y)}" r="6"/>${lab ? `<text class="lt-pl" x="${(+X(x) + 9).toFixed(1)}" y="${(+Y(y) - 8).toFixed(1)}">${lab}</text>` : ''}`));
    return `<svg class="lattice" viewBox="0 0 ${W} ${H}" role="img" aria-label="座標平面">${g}</svg>`;
  }
  STAT.lattice = latticeSVG;
  const RENDER = {
    fill(q, ui, ready) {
      const txt = q.text.replace(/\{(\d)\}/g, (_, d) => `<input class="fill-in" data-k="${d}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="空欄${+d + 1}" style="width:${q.w || 3.4}em">`);
      ui.innerHTML = `<div class="fill-text">${txt}</div><p class="q-note">${q.note || '空欄に数を入れてください。負の数は -3、分数は 5/2 のように入力できます。'}</p>`;
      const ins = $$('.fill-in', ui).sort((a, b) => a.dataset.k - b.dataset.k);
      const vals = () => ins.map((i) => numParse(i.value));
      const okAll = () => vals().every((v) => !isNaN(v));
      ins.forEach((inp, j) => {
        inp.addEventListener('input', () => ready(okAll()));
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && j < ins.length - 1 && !okAll()) { e.preventDefault(); e.stopPropagation(); ins[j + 1].focus(); } });
      });
      setTimeout(() => ins[0] && ins[0].focus({ preventScroll: true }), 60);
      const eq = (v, a) => Math.abs(v - a) <= 1e-9 * Math.max(1, Math.abs(a));
      return {
        ready: okAll,
        grade() {
          const v = vals(), res = q.a.map((a, k) => eq(v[k], a));
          (q.set || []).forEach((grp) => {
            const want = grp.map((k) => q.a[k]), used = [];
            const allOk = grp.every((k) => { const i = want.findIndex((w, j) => !used.includes(j) && eq(v[k], w)); if (i < 0) return false; used.push(i); return true; });
            grp.forEach((k) => (res[k] = allOk));
          });
          ins.forEach((inp, k) => { inp.disabled = true; inp.classList.add(res[k] ? 'ok' : 'ng'); });
          return res.every(Boolean);
        },
        val: vals,
        answer: () => q.text.replace(/\{(\d)\}/g, (_, d) => `<b class="hl">${q.sa ? q.sa[+d] : numTxt(q.a[+d])}</b>`),
      };
    },
    plot(q, ui, ready) {
      const need = q.pts ? q.pts.length : q.need || 1, max = q.max || (q.pts ? q.pts.length + 2 : need + 3);
      let picks = [], locked = false, marks = null;
      ui.innerHTML = `<div class="lt-wrap"></div><div class="lt-bar"><span class="lt-list"></span><button type="button" class="btn sm ghost lt-undo">1つ戻す</button></div><p class="q-note">${q.note || `格子点（線が交わる点）をタップして点を打ちます。もう一度タップすると消えます。${q.pts ? '' : `${need}個以上打ってください。`}`}</p>`;
      const wrap = $('.lt-wrap', ui), list = $('.lt-list', ui);
      const draw = () => {
        wrap.innerHTML = latticeSVG(q, marks || picks, { hit: !locked, f: locked && q.f ? q.f : null });
        list.textContent = picks.length ? '打った点：' + picks.map(([x, y]) => `(${x}, ${y})`).join('、') : 'まだ点がありません';
        $$('.pl-hit', wrap).forEach((c) => c.addEventListener('click', () => {
          if (locked) return;
          const x = +c.dataset.x, y = +c.dataset.y, i = picks.findIndex((p) => p[0] === x && p[1] === y);
          if (i >= 0) picks.splice(i, 1); else if (picks.length < max) picks.push([x, y]); else return;
          draw(); ready(picks.length >= need);
        }));
      };
      $('.lt-undo', ui).addEventListener('click', () => { if (locked || !picks.length) return; picks.pop(); draw(); ready(picks.length >= need); });
      draw();
      const has = (arr, x, y) => arr.some((p) => p[0] === x && p[1] === y);
      return {
        ready: () => picks.length >= need,
        grade() {
          locked = true; $('.lt-undo', ui).hidden = true;
          let ok;
          if (q.pts) { marks = picks.map(([x, y]) => [x, y, has(q.pts, x, y) ? 'ok' : 'ng']); ok = picks.length === q.pts.length && picks.every(([x, y]) => has(q.pts, x, y)); }
          else { marks = picks.map(([x, y]) => [x, y, q.on(x, y) ? 'ok' : 'ng']); ok = picks.length >= need && picks.every(([x, y]) => q.on(x, y)); }
          draw(); return ok;
        },
        answer: () => (q.ans || '') + latticeSVG(q, (q.pts || q.sol || []).map(([x, y]) => [x, y, 'ok']), { f: q.f }),
      };
    },
    mc(q, ui, ready) {
      const n = q.o.length, order = q.fix ? [...Array(n).keys()] : shuffle([...Array(n).keys()]);
      ui.innerHTML = `<div class="opts">${order.map((oi, k) => `<button class="opt" data-i="${oi}"><span class="key">${k + 1}</span><span class="ot">${q.o[oi]}</span></button>`).join('')}</div>`;
      let sel = null, locked = false;
      const bs = $$('.opt', ui);
      bs.forEach((b) => b.addEventListener('click', () => { if (locked) return; sel = +b.dataset.i; bs.forEach((x) => x.classList.toggle('sel', x === b)); ready(true); }));
      return {
        ready: () => sel !== null,
        key: (k) => { const b = bs[k - 1]; if (b) b.click(); },
        grade() { locked = true; bs.forEach((b) => { const i = +b.dataset.i; if (i === q.a) b.classList.add('ok'); else if (i === sel) b.classList.add('ng'); b.disabled = true; }); return sel === q.a; },
        val: () => sel,
        answer: () => q.o[q.a],
      };
    },
    tf(q, ui, ready) { return RENDER.mc(Object.assign({}, q, { o: ['正しい', '誤り'], a: q.a ? 0 : 1, fix: true }), ui, ready); },
    multi(q, ui, ready) {
      const n = q.o.length, order = q.fix ? [...Array(n).keys()] : shuffle([...Array(n).keys()]);
      ui.innerHTML = `<p class="q-note">当てはまるものをすべて選んでください。</p><div class="opts">${order.map((oi) => `<button class="opt chk" data-i="${oi}" aria-pressed="false"><span class="cbx"></span><span class="ot">${q.o[oi]}</span></button>`).join('')}</div>`;
      const sel = new Set(); let locked = false;
      const bs = $$('.opt', ui);
      bs.forEach((b) => b.addEventListener('click', () => { if (locked) return; const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); b.classList.toggle('sel', sel.has(i)); b.setAttribute('aria-pressed', sel.has(i)); ready(sel.size > 0); }));
      return {
        ready: () => sel.size > 0,
        key: (k) => { const b = bs[k - 1]; if (b) b.click(); },
        grade() {
          locked = true; const A = new Set(q.a);
          bs.forEach((b) => { const i = +b.dataset.i; b.disabled = true; if (A.has(i)) b.classList.add(sel.has(i) ? 'ok' : 'miss'); else if (sel.has(i)) b.classList.add('ng'); });
          return A.size === sel.size && [...A].every((i) => sel.has(i));
        },
        answer: () => '<ul class="ans-list">' + q.a.map((i) => `<li>${q.o[i]}</li>`).join('') + '</ul>',
      };
    },
    expr(q, ui, ready) {
      const vars = q.vars || ['x'];
      const keys = q.keys || [vars[0], '^', '(', ')', '*', '/', 'sin(', 'cos(', 'e^(', 'ln(', 'sqrt(', 'pi'];
      ui.innerHTML = `<div class="ex-row">${q.lhs ? `<span class="ex-lhs">${q.lhs}</span>` : ''}<input class="num-in ex-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="式を入力" placeholder="${esc(q.ph || '例：3x^2 + 2sin(x)')}"></div>
        <div class="ex-keys" aria-label="入力の補助">${keys.map((k) => `<button type="button" class="chip ex-k" data-k="${esc(k)}">${esc(EXKEY[k] || k)}</button>`).join('')}</div>
        <div class="ex-prev" aria-live="polite"></div>
        <p class="q-note">かけ算は「*」か省略、累乗は「^」、関数の引数はかっこで（例：${vars[0]}^2 sin(${vars[0]})、e^(2${vars[0]})、ln(${vars[0]})、sqrt(${vars[0]})）。使える変数は ${vars.join('、')} です。${q.c ? '積分定数 C は入力しなくてかまいません（定数だけの違いは正解として扱います）。' : ''}読み取った式が上に表示されます。</p>`;
      const inp = $('input', ui), prev = $('.ex-prev', ui);
      let tree = null;
      const upd = () => {
        const v = inp.value.trim();
        if (!v) { tree = null; prev.innerHTML = ''; prev.classList.remove('err'); ready(false); return; }
        try { tree = EXPR.parse(v, vars); prev.classList.remove('err'); prev.innerHTML = `\\(${q.lhs2 || ''}${EXPR.tex(tree)}\\)`; typeset(prev); ready(true); }
        catch (e) { tree = null; prev.classList.add('err'); prev.textContent = '読み取れません：' + e.message; ready(false); }
      };
      inp.addEventListener('input', upd);
      $$('.ex-k', ui).forEach((b) => b.addEventListener('click', () => {
        if (inp.disabled) return;
        const k = b.dataset.k, s0 = inp.selectionStart != null ? inp.selectionStart : inp.value.length, s1 = inp.selectionEnd != null ? inp.selectionEnd : s0;
        inp.setRangeText(k, s0, s1, 'end'); inp.focus({ preventScroll: true }); upd();
      }));
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
      let formBad = false;
      const ansTex = () => q.show || `\\(${q.lhs2 || ''}${EXPR.tex(EXPR.parse(q.a, vars))}\\)`;
      return {
        ready: () => !!tree,
        grade() {
          inp.disabled = true;
          let ok = false;
          try { ok = !!tree && EXPR.same(tree, EXPR.parse(q.a, vars), q); } catch (e) { ok = false; }
          if (ok && q.form && !formOK(tree, q)) { ok = false; formBad = true; }
          inp.classList.add(ok ? 'ok' : 'ng');
          return ok;
        },
        val: () => tree,
        answer: () => ansTex() + (formBad ? `<p class="q-note">${FORMMSG[q.form]}</p>` : ''),
      };
    },
    num(q, ui, ready) {
      ui.innerHTML = `<div class="num-row"><input class="num-in" type="text" inputmode="decimal" autocomplete="off" aria-label="答えを入力" placeholder="${esc(q.ph || '数値を入力')}">${q.u ? `<span class="unit">${esc(q.u)}</span>` : ''}</div><p class="q-note">${q.note || '分数（例 3/8）や % 表記でも入力できます。'}</p>`;
      const inp = $('input', ui);
      inp.addEventListener('input', () => ready(!isNaN(numParse(inp.value))));
      setTimeout(() => inp.focus({ preventScroll: true }), 60);
      return {
        ready: () => !isNaN(numParse(inp.value)),
        grade() {
          const v = numParse(inp.value); inp.disabled = true;
          const tol = q.tol != null ? q.tol : Number.isInteger(q.a) ? 1e-9 : Math.abs(q.a) * 0.01 + 1e-9;
          const ok = Math.abs(v - q.a) <= tol;
          inp.classList.add(ok ? 'ok' : 'ng');
          return ok;
        },
        val: () => numParse(inp.value),
        answer: () => fmtAns(q),
      };
    },
    order(q, ui, ready) {
      const items = q.items.map((t, i) => ({ t, i }));
      let bank = shuffle(items.slice());
      if (bank.every((x, k) => x.i === k) && bank.length > 1) bank.reverse();
      let ans = [], locked = false;
      ui.innerHTML = `<p class="q-note">タップして正しい順に並べてください（もう一度タップで戻せます）。</p><ol class="ord-ans"></ol><div class="ord-bank"></div>`;
      const A = $('.ord-ans', ui), B = $('.ord-bank', ui);
      const draw = () => {
        A.innerHTML = ans.map((x, k) => `<li><button class="chip on" data-k="${k}">${x.t}</button></li>`).join('') || '<li class="ph">ここに並びます</li>';
        B.innerHTML = bank.map((x, k) => `<button class="chip" data-b="${k}" data-i="${x.i}">${x.t}</button>`).join('');
        $$('[data-k]', A).forEach((b) => b.addEventListener('click', () => { if (locked) return; bank.push(ans.splice(+b.dataset.k, 1)[0]); draw(); }));
        $$('[data-b]', B).forEach((b) => b.addEventListener('click', () => { if (locked) return; ans.push(bank.splice(+b.dataset.b, 1)[0]); draw(); }));
        typeset(ui); ready(bank.length === 0);
      };
      draw();
      return {
        ready: () => bank.length === 0,
        grade() { locked = true; $$('[data-k]', A).forEach((b, k) => b.classList.add(ans[k].i === k ? 'ok' : 'ng')); return ans.every((x, k) => x.i === k); },
        answer: () => '<ol class="ans-list">' + q.items.map((t) => `<li>${t}</li>`).join('') + '</ol>',
      };
    },
    classify(q, ui, ready) {
      const order = shuffle(q.items.map((_, i) => i));
      const pick = {}; let locked = false;
      ui.innerHTML = `<div class="cls">${order.map((i) => `<div class="cls-row" data-i="${i}"><div class="cls-item">${q.items[i][0]}</div><div class="cls-chips">${q.cats.map((c, j) => `<button class="chip" data-j="${j}">${c}</button>`).join('')}</div></div>`).join('')}</div>`;
      $$('.cls-row', ui).forEach((row) => {
        const i = +row.dataset.i;
        $$('.chip', row).forEach((b) => b.addEventListener('click', () => { if (locked) return; pick[i] = +b.dataset.j; $$('.chip', row).forEach((x) => x.classList.toggle('on', x === b)); ready(Object.keys(pick).length === q.items.length); }));
      });
      return {
        ready: () => Object.keys(pick).length === q.items.length,
        grade() {
          locked = true; let all = true;
          $$('.cls-row', ui).forEach((row) => { const i = +row.dataset.i, ok = pick[i] === q.items[i][1]; all = all && ok; row.classList.add(ok ? 'ok' : 'ng'); if (!ok) $$('.chip', row)[q.items[i][1]].classList.add('want'); });
          return all;
        },
        answer: () => '<ul class="ans-list">' + q.items.map((x) => `<li>${x[0]} → <b>${q.cats[x[1]]}</b></li>`).join('') + '</ul>',
      };
    },
    cloze(q, ui, ready) {
      const mk = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];
      const txt = q.text.replace(/\{(\d)\}/g, (_, d) => `<span class="blank" data-b="${d}">（${mk[d]}）</span>`);
      const pick = {}; let locked = false;
      ui.innerHTML = `<div class="cloze-text">${txt}</div>${q.b.map((b, k) => `<div class="cloze-row" data-k="${k}"><span class="cloze-k">（${mk[k]}）</span><div class="cls-chips">${b.o.map((o, j) => `<button class="chip" data-j="${j}">${o}</button>`).join('')}</div></div>`).join('')}`;
      $$('.cloze-row', ui).forEach((row) => {
        const k = +row.dataset.k;
        $$('.chip', row).forEach((b) => b.addEventListener('click', () => {
          if (locked) return; pick[k] = +b.dataset.j;
          $$('.chip', row).forEach((x) => x.classList.toggle('on', x === b));
          const sp = $(`.blank[data-b="${k}"]`, ui); sp.innerHTML = q.b[k].o[pick[k]]; sp.classList.add('filled'); typeset(sp);
          ready(Object.keys(pick).length === q.b.length);
        }));
      });
      return {
        ready: () => Object.keys(pick).length === q.b.length,
        grade() {
          locked = true; let all = true;
          q.b.forEach((b, k) => { const ok = pick[k] === b.a; all = all && ok; $(`.blank[data-b="${k}"]`, ui).classList.add(ok ? 'ok' : 'ng'); });
          return all;
        },
        answer: () => q.text.replace(/\{(\d)\}/g, (_, d) => `<b class="hl">${q.b[+d].o[q.b[+d].a]}</b>`),
      };
    },
    match(q, ui, ready) {
      const L = shuffle(q.pairs.map((p, i) => ({ t: p[0], i }))), Rr = shuffle(q.pairs.map((p, i) => ({ t: p[1], i })));
      let sel = null, matched = 0, miss = 0;
      ui.innerHTML = `<p class="q-note">左右で対応するものを順にタップしてください。</p><div class="match"><div class="mcol">${L.map((x) => `<button class="chip" data-s="L" data-i="${x.i}">${x.t}</button>`).join('')}</div><div class="mcol">${Rr.map((x) => `<button class="chip" data-s="R" data-i="${x.i}">${x.t}</button>`).join('')}</div></div>`;
      $$('.match .chip', ui).forEach((b) => b.addEventListener('click', () => {
        if (b.classList.contains('done')) return;
        if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('on'); sel = b; b.classList.add('on'); return; }
        if (sel.dataset.i === b.dataset.i) { sel.classList.remove('on'); sel.classList.add('done'); b.classList.add('done'); sel.disabled = b.disabled = true; matched++; }
        else { miss++; const a = sel; a.classList.remove('on'); [a, b].forEach((x) => { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 420); }); }
        sel = null; ready(matched === q.pairs.length);
      }));
      return {
        ready: () => matched === q.pairs.length,
        grade: () => miss === 0,
        answer: () => '<ul class="ans-list">' + q.pairs.map((p) => `<li>${p[0]} ↔ ${p[1]}</li>`).join('') + '</ul>' + (miss ? `<p class="q-note">組み合わせのミス：${miss}回</p>` : ''),
      };
    },
  };

  /* よくある間違いの診断：q.mis = [[答え, メッセージ], …]、mc は q.ow[選択肢] */
  function diagMsg(q, R) {
    if (!R || !R.val) return '';
    let v; try { v = R.val(); } catch (e) { return ''; }
    if (v == null) return '';
    if (q.t === 'mc') return (q.ow && q.ow[v]) || '';
    if (!q.mis) return '';
    const eq = (a, b) => typeof a === 'number' && isFinite(a) && typeof b === 'number' && isFinite(b) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    const vars = q.vars || ['x'];
    for (const [m, msg] of q.mis) {
      if (typeof m === 'function') { try { if (m(v)) return msg; } catch (e) { /* ignore */ } continue; }
      if (q.t === 'num' && typeof m === 'number' && !eq(q.a, m) && eq(v, m)) return msg;
      if (q.t === 'fill' && Array.isArray(m) && Array.isArray(v)) {
        if (Array.isArray(q.a) && m.every((x, k) => x == null || eq(q.a[k], x))) continue; /* 指定した欄がすべて正解と同じなら、その間違いには当たらない */
        if (m.every((x, k) => x == null || eq(v[k], x))) return msg;
        if (q.set && q.set.length) { const sv = v.slice().sort((a, b) => a - b), sm = m.slice().sort((a, b) => a - b); if (!m.includes(null) && sm.every((x, k) => eq(sv[k], x))) return msg; }
      }
      if (q.t === 'expr' && typeof m === 'string') { try { if (EXPR.same(v, EXPR.parse(m, vars), q)) return msg; } catch (e) { /* ignore */ } }
    }
    return '';
  }
  function feedbackHTML(q, ok, R, dm) {
    return `<div class="fbx ${ok ? 'ok' : 'ng'}">
      <p class="fbx-h">${ok ? ICON.check + ' 正解' : ICON.cross + ' 不正解'}</p>
      ${dm ? `<div class="fbx-m"><span class="lbl">よくある間違い</span><div>${dm}</div></div>` : ''}
      ${!ok || q.t === 'match' ? `<div class="fbx-a"><span class="lbl">正解</span><div>${R.answer()}</div></div>` : ''}
      ${q.e ? `<div class="fbx-e"><span class="lbl">解説</span><div>${q.e}</div></div>` : ''}
      ${q.s ? `<p class="fbx-s">${esc(q.s)}</p>` : ''}</div>`;
  }

  /* ---------------- player ---------------- */
  let P = null;
  /* 前の節の練習問題から「おさらい」を1問（間違えたもの・久しぶりのものを優先） */
  function warmUp(L) {
    const idx = ORDER.indexOf(L);
    const c = Object.values(QIDX).filter((q) => q._L && q._L.ch.course === L.ch.course && q._L.k === 'practice' && !q.fb && q._L.sec !== L.sec && ORDER.indexOf(q._L) < idx && S.Q[q.id]);
    if (!c.length) return null;
    c.sort((a, b) => (S.Q[b.id].w || 0) - (S.Q[a.id].w || 0) || (S.Q[a.id].t || 0) - (S.Q[b.id].t || 0));
    return c[0];
  }
  /* 診断テスト：章ごとの合否と、2章続けて不合格なら途中で終える */
  function placeChapters(L) { const o = []; L.items.forEach((it) => { if (!o.includes(it.ch)) o.push(it.ch); }); return o; }
  function placeStatus() {
    const L = P.L, res = {};
    for (const no of placeChapters(L)) res[no] = { tot: L.items.filter((it) => it.ch === no).length, n: 0, ok: 0 };
    P.q.forEach((c) => { if (c.done) { const r = res[c.it.ch]; r.n++; if (c.ok) r.ok++; } });
    return res;
  }
  function placeShouldStop() {
    const res = placeStatus(); let fails = 0;
    for (const no of placeChapters(P.L)) {
      const r = res[no];
      if (r.n < r.tot) break;
      if (r.ok < r.tot) { if (++fails >= 2) return true; } else fails = 0;
    }
    return false;
  }
  const chTitle = (c, no) => { const o = (OUTLINE[c] || []).find((x) => x[0] === no); return o ? o[1] : ''; };
  function startPlacement(c) { if (PLACE[c]) startLesson(null, PLACE[c]); }
  function placeFinish() {
    const pl = $('#player'), L = P.L, c = L.course, res = placeStatus(), chs = placeChapters(L);
    const pass = chs.filter((no) => res[no].n === res[no].tot && res[no].ok === res[no].tot);
    const start = chs.find((no) => res[no].n > 0 && res[no].ok < res[no].tot) || null;
    S.P[c] = { t: Date.now(), pass, start, res: Object.fromEntries(chs.map((no) => [no, [res[no].ok, res[no].tot, res[no].n]])) };
    save(true);
    const first = start ? ORDER.find((x) => x.ch.course === c && x.ch.no === start) : nextLesson(c);
    const lab = (no) => { const r = res[no]; return r.n === 0 ? ['un', '未判定'] : r.ok === r.tot ? ['ok', '合格'] : r.ok > 0 ? ['mid', 'あやふや'] : ['ng', 'これから']; };
    $('.pl-bar i', pl).style.width = '100%';
    $('.pl-card', pl).innerHTML = `<div class="fin">
      <p class="kicker">診断テスト 完了</p><h2>${start ? `第${start}章「${esc(chTitle(c, start))}」から始めましょう` : 'テストした章はすべて合格でした'}</h2>
      <ul class="place-res">${chs.map((no) => { const [k, t] = lab(no); return `<li class="pr-${k}"><span class="pr-no">第${no}章</span><span class="pr-t">${esc(chTitle(c, no))}</span><span class="pr-s">${t}</span></li>`; }).join('')}</ul>
      <p class="q-note">「合格」の章は飛ばして構いません（コースの地図に印が付きます）。あとから解き直すこともできます。「未判定」は、途中で診断を終えたためにテストしていない章です。</p>
      ${first ? `<button class="btn" data-next="${first.id}">${start ? `第${start}章を始める` : '次のレッスンへ'}</button>` : ''}</div>`;
    const foot = $('.pl-foot', pl); foot.className = 'pl-foot';
    $('.pl-hint', pl).hidden = $('.pl-skip', pl).hidden = true;
    const go = $('.pl-go', pl); go.textContent = 'コースに戻る'; go.disabled = false; go.focus();
    $$('[data-next]', pl).forEach((b) => b.addEventListener('click', () => { const id = b.dataset.next; P = null; startLesson(id); }));
  }
  function startLesson(id, custom) {
    const L = custom || LIDX[id]; if (!L) return;
    closeSheet();
    let items = L.k === 'test' ? shuffle(L.pool.slice()).slice(0, 12) : L.k === 'drill' || L.k === 'chk' ? makeDrill(L) : L.items.filter((it) => !it.fb);
    if (!items.length) return;
    const fbs = L.k === 'test' ? [] : L.items.filter((it) => it.fb);
    const q0 = items.map((it, k) => ({ it, retry: 0, rvs: L.rvs ? L.rvs[k] : null }));
    const w = L.k === 'practice' && L.ch && CIDX[L.ch.course] && CIDX[L.ch.course].place ? warmUp(L) : null;
    if (w) q0.unshift({ it: w, retry: 0, warm: 1 });
    P = { L, q: q0, i: 0, nQ: q0.filter((c) => isQ(c.it)).length, first: 0, xp: 0, missed: [], t0: Date.now(), retry: L.k !== 'learn' && L.k !== 'place' && L.k !== 'chk', R: null, state: 'idle', fb: fbs, miss: 0 };
    const pl = $('#player');
    pl.hidden = false; document.body.classList.add('playing');
    pl.innerHTML = `<div class="pl-top"><button class="pl-x" aria-label="レッスンを閉じる">${ICON.cross}</button><div class="pl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div></div>
      <div class="pl-body"><div class="pl-card"></div></div>
      <div class="pl-foot"><div class="pl-foot-in"><button class="btn ghost pl-hint" hidden>ヒント</button><button class="btn ghost pl-skip" hidden>わからない</button><button class="btn primary pl-go">つづける</button></div></div>`;
    $('.pl-x', pl).addEventListener('click', quitLesson);
    $('.pl-go', pl).addEventListener('click', primary);
    $('.pl-hint', pl).addEventListener('click', showHint);
    $('.pl-skip', pl).addEventListener('click', () => { if (P && P.state === 'ask') check(true); });
    step();
  }
  async function quitLesson() {
    if (!P) return;
    if (P.state !== 'end' && P.i > 0) { const ok = await confirmDlg('レッスンを中断しますか？<br>解いた問題の記録は保存されます。', '中断する', '続ける'); if (!ok) return; }
    closePlayer();
  }
  function closePlayer() { P = null; $('#player').hidden = true; $('#player').innerHTML = ''; document.body.classList.remove('playing'); save(true); route(); }
  function setBar() {
    const pl = $('#player'), tot = P.q.length, f = Math.min(1, P.i / tot);
    $('.pl-bar i', pl).style.width = (f * 100).toFixed(1) + '%';
    $('.pl-bar', pl).setAttribute('aria-valuenow', Math.round(f * 100));
  }
  function step() {
    const pl = $('#player'), card = $('.pl-card', pl), body = $('.pl-body', pl), cur = P.q[P.i];
    setBar();
    const go = $('.pl-go', pl), hint = $('.pl-hint', pl), skip = $('.pl-skip', pl), foot = $('.pl-foot', pl);
    foot.className = 'pl-foot';
    if (!cur) return finish();
    body.scrollTop = 0;
    if (!isQ(cur.it)) {
      P.state = 'page';
      card.innerHTML = `<p class="kicker">${esc(P.L.sec ? secLabG(P.L.sec) + ' ' + P.L.sec.title : '')}</p><h2 class="pg-h">${cur.it.p || ''}</h2><div class="pg">${cur.it.h || ''}</div>`;
      enhance(card);
      hint.hidden = skip.hidden = true; go.disabled = false; go.textContent = 'つづける';
    } else {
      P.state = 'ask';
      const q = cur.it;
      const kick = P.L.k === 'place' ? `診断テスト ・ 第${q.ch}章 ${esc(chTitle(P.L.course, q.ch))}` : cur.fb ? 'ひと休み：基本の確認' : cur.warm || (cur.rvs && !cur.retry) ? `おさらい（${esc(q._L && q._L.sec ? secLab(q._L.sec) + ' ' + q._L.sec.title : '')}）` : cur.sim ? '数字を変えてもう1問' : cur.retry ? 'もう一度' : KIND[q._L ? q._L.k : P.L.k] === '解説' ? '確認問題' : (q._L ? KIND[q._L.k] + '問題' : '問題');
      card.innerHTML = `<p class="kicker">${kick}${q.lv && P.L.k !== 'place' ? ' ・ ' + '★'.repeat(q.lv) : ''}</p><div class="q"></div><div class="q-hint" hidden></div><div class="q-fb"></div>`;
      go.textContent = 'チェック'; go.disabled = true;
      hint.hidden = !q.h; skip.hidden = false;
      P.R = mountQ(q, $('.q', card), (r) => { if (P && P.state === 'ask') go.disabled = !r; });
    }
    go.focus({ preventScroll: true });
  }
  function showHint() {
    const cur = P && P.q[P.i]; if (!cur || !cur.it.h) return;
    const hb = $('#player .q-hint'); hb.innerHTML = '<span class="lbl">ヒント</span> ' + cur.it.h; hb.hidden = false; typeset(hb);
    $('#player .pl-hint').hidden = true;
  }
  function primary() {
    if (!P) return;
    if (P.state === 'page' || P.state === 'shown') { P.i++; step(); return; }
    if (P.state === 'ask') { if (P.R && P.R.ready()) check(false); return; }
    if (P.state === 'end') closePlayer();
  }
  function check(gaveUp) {
    const pl = $('#player'), cur = P.q[P.i], q = cur.it;
    let ok = false;
    try { ok = gaveUp ? (P.R.grade(), false) : P.R.grade(); } catch (e) { ok = false; }
    if (gaveUp) ok = false;
    cur.done = 1; cur.ok = ok;
    const place = P.L.k === 'place';
    if (!place) record(q, ok);
    if (cur.rvs && !cur.retry) rvMark(cur.rvs, ok);
    if (ok) { if (!cur.retry && !cur.fb) P.first++; }
    else { if (!cur.retry && !place) P.missed.push(q); if (P.retry && !cur.retry) { let sim = q.gen && q._L ? makeQ(q._L, q.gen, newSeed()) : null; if (sim && q.stage === 's') sim = sim._setup || sim; P.q.push(sim ? { it: sim, retry: 1, sim: 1 } : { it: q, retry: 1 }); } }
    let extra = '';
    if (!cur.retry && !cur.fb && !place) { P.miss = ok ? 0 : P.miss + 1; }
    if (P.miss >= 2 && P.fb && P.fb.length) { P.q.splice(P.i + 1, 0, { it: P.fb.shift(), retry: 0, fb: 1 }); P.miss = 0; extra += '<p class="q-note">続けて間違えたので、次に基本の確認問題を1問はさみます。</p>'; }
    if (place && placeShouldStop()) { P.q = P.q.slice(0, P.i + 1); extra += '<p class="q-note">診断はここまでです。「つづける」で結果を表示します。</p>'; }
    const fb = $('.q-fb', pl);
    const dm = ok || gaveUp ? '' : diagMsg(q, P.R);
    fb.innerHTML = feedbackHTML(q, ok, P.R, dm) + (!ok && !place && peekCards(q).length ? '<p class="fb-peek"><button type="button" class="btn sm">解説カードを見返す</button></p>' : '') + (!ok && P.retry && !cur.retry ? `<p class="q-note">${q.gen ? '最後に、数字を変えた似た問題がもう1問出ます。' : 'この問題はレッスンの最後にもう一度出題されます。'}</p>` : '') + extra;
    const fp = $('.fb-peek button', fb); if (fp) fp.addEventListener('click', () => openPeek(q));
    enhance(fb);
    const foot = $('.pl-foot', pl);
    foot.className = 'pl-foot ' + (ok ? 'is-ok' : 'is-ng');
    $('.pl-hint', pl).hidden = $('.pl-skip', pl).hidden = true;
    const go = $('.pl-go', pl); go.textContent = 'つづける'; go.disabled = false;
    P.state = 'shown';
    setBar(); save();
    setTimeout(() => { const b = $('.pl-body', pl); if (b && fb.offsetTop > b.clientHeight * 0.45) fb.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, 30);
  }
  function finish() {
    const pl = $('#player'), L = P.L;
    P.state = 'end';
    if (L.k === 'place') return placeFinish();
    if (L.id && LIDX[L.id]) { const o = S.L[L.id] || { n: 0 }; S.L[L.id] = { d: 1, n: (o.n || 0) + 1, t: Date.now() }; }
    if (L.sec && (L.k === 'practice' || L.k === 'drill')) rvStart(L.sec);
    save(true);
    let chkMsg = '';
    if (L.k === 'chk' && L.sec) {
      if (!P.missed.length && P.first > 0) {
        L.sec.lessons.forEach((x) => { if (x.id && !(S.L[x.id] && S.L[x.id].d)) S.L[x.id] = { d: 1, n: 0, t: Date.now(), s: 1 }; });
        rvStart(L.sec); save(true);
        chkMsg = `<div class="chk-res pass"><b>全問正解です。</b>この節（${esc(secLab(L.sec))} ${esc(L.sec.title)}）は完了扱いにしました。数日後の「おさらい」に出るので、そこで忘れていないか確かめられます。解説やドリルは、あとからいつでも開けます。</div>`;
      } else chkMsg = `<div class="chk-res"><b>${P.missed.length}問間違えました。</b>この節は、最初の解説から進めるのがおすすめです。下のボタンから始められます。</div>`;
    }
    const preBox = L.sec && (L.k === 'practice' || L.k === 'drill') && P.missed.length >= 2 && (PRE[L.sec.id] || []).length ? `<div class="pre-box"><p>うまくいかないときは、この節のもとになっている節に戻ると近道になることがあります。</p><p class="pre-links">${preLinks(L.sec)}</p></div>` : '';
    const tip = pickTip(L.sec, L.ch);
    $('.pl-bar i', pl).style.width = '100%';
    $('.pl-card', pl).innerHTML = `<div class="fin">
      <div class="burst" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
      <p class="kicker">${esc(KIND[L.k])} おわり</p><h2>${esc(L.title)}</h2>
      ${chkMsg}${preBox}
      ${tip ? `<aside class="tip fin-tip"><span class="tag">ひとこと豆知識</span><div>${tip}</div></aside>` : ''}
      ${P.missed.length ? `<div class="fin-miss"><h3>あとで見直すとよい問題（復習ノートに入れました）</h3><ul>${P.missed.map((q) => `<li>${esc(strip(q.q || q.text || '').slice(0, 70))}…</li>`).join('')}</ul></div>` : ''}
      ${(L.k === 'learn' || (L.k === 'chk' && P.missed.length)) && L.sec ? nextHint(L) : ''}</div>`;
    enhance($('.pl-card', pl));
    const foot = $('.pl-foot', pl); foot.className = 'pl-foot';
    $('.pl-hint', pl).hidden = $('.pl-skip', pl).hidden = true;
    const go = $('.pl-go', pl); go.textContent = 'コースに戻る'; go.disabled = false; go.focus();
    $$('[data-next]', pl).forEach((b) => b.addEventListener('click', () => { const id = b.dataset.next; P = null; startLesson(id); }));
  }
  function nextHint(L) {
    const i = ORDER.indexOf(L), n = ORDER[i + 1];
    return n && n.ch.course === L.ch.course ? `<button class="btn" data-next="${n.id}">次へ：${esc(KIND[n.k])}「${esc(n.title)}」</button>` : '';
  }

  /* ---------------- textbook (reading) view ---------------- */
  function viewRead(sid, el) {
    const sec = SIDX[sid];
    if (!sec) { el.innerHTML = '<section class="band"><p>この節はまだ公開されていません。</p><a class="btn" href="#course">コースに戻る</a></section>'; return; }
    setCourse(sec.ch.course);
    const C = CIDX[sec.ch.course];
    const secs = ORDER.filter((L) => L.sec && L.ch.course === sec.ch.course).map((L) => L.sec).filter((x, i, a) => a.indexOf(x) === i);
    const k = secs.indexOf(sec), prev = secs[k - 1], next = secs[k + 1];
    let h = `<article class="book"><nav class="crumbs"><a href="#course">${esc(C.name)}</a> › ${chLab(sec.ch)} ${esc(sec.ch.title)}</nav>
      <h1><span class="sec-no">${esc(secLab(sec))}</span>${esc(sec.title)}</h1>
      ${sec.pages ? `<p class="src">${C.src || '教科書'} p.${esc(sec.pages)}</p>` : ''}
      ${sec.uses ? `<p class="src">統計コースでの出番：${sec.uses}</p>` : ''}
      ${(PRE[sec.id] || []).length ? `<p class="src pre-links">この節のもとになる節：${preLinks(sec)}</p>` : ''}
      ${sec.goals ? `<div class="goals"><h2>この節のねらい</h2><ul>${sec.goals.map((g) => `<li>${g}</li>`).join('')}</ul></div>` : ''}`;
    let qi = 0;
    sec.lessons.filter((L) => L.k === 'learn').forEach((L) => {
      h += `<h2 class="bk-l">${esc(L.title)}</h2>`;
      L.items.forEach((it) => {
        if (isQ(it)) h += `<div class="bk-q" data-qid="${esc(it.id)}"><p class="kicker">確認問題 ${++qi}</p><div class="q"></div><div class="q-fb"></div><div class="bk-act"><button class="btn sm primary" disabled>チェック</button></div></div>`;
        else h += `<section class="bk-p">${it.p ? `<h3>${it.p}</h3>` : ''}${it.h || ''}</section>`;
      });
    });
    const pr = sec.lessons.filter((L) => L.k !== 'learn');
    h += `<div class="bk-next"><h2>問題に進む</h2><div class="sheet-act">${pr.map((L) => `<button class="btn primary" data-start="${L.id}">${KIND[L.k]}（${qCount(L)}問）</button>`).join('')}</div>
      <div class="pager">${prev ? `<a class="btn ghost" href="${readHref(prev.id)}">← ${esc(secLab(prev))} ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="${readHref(next.id)}">${esc(secLab(next))} ${esc(next.title)} →</a>` : ''}</div></div></article>`;
    el.innerHTML = h;
    $$('.bk-q', el).forEach((box) => {
      const q = QIDX[box.dataset.qid], btn = $('.bk-act button', box);
      const R = mountQ(q, $('.q', box), (r) => (btn.disabled = !r), { book: true });
      btn.addEventListener('click', () => {
        if (!R.ready()) return;
        const ok = R.grade(); record(q, ok); save();
        $('.q-fb', box).innerHTML = feedbackHTML(q, ok, R); enhance($('.q-fb', box)); btn.remove();
      });
    });
  }

  /* ---------------- review view ---------------- */
  function viewReview(el) {
    const wrong = Object.entries(S.Q).filter(([id, r]) => r.w && getQ(id)).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)).map(([id]) => getQ(id));
    const doneSecs = new Set(ORDER.filter(done).map((L) => L.sec).filter(Boolean));
    const mixPool = [...doneSecs].flatMap((s) => s.lessons.filter((L) => L.k !== 'learn').flatMap((L) => L.items.filter(isQ)));
    let h = `<section class="band page-h"><h1>復習ノート</h1><p>間違えた問題がここにたまります。同じ問題に<b>2回続けて正解</b>するとノートから外れます。</p>
      <div class="sheet-act"><button class="btn primary" data-review="1" ${wrong.length ? '' : 'disabled'}>まとめて解き直す（${Math.min(10, wrong.length)}問）</button>
      <button class="btn" data-mix="1" ${mixPool.length >= 4 ? '' : 'disabled'}>おまかせ練習（終えた節から10問）</button></div></section><section class="list">`;
    if (!wrong.length) h += '<p class="empty">復習ノートは空です。レッスンで間違えた問題が自動で入ります。</p>';
    wrong.forEach((q) => {
      const sec = q._L && q._L.sec;
      h += `<div class="rv"><div class="rv-t"><p class="kicker">${sec ? esc(secLabG(sec) + ' ' + sec.title) : '章末'}</p><p>${esc(strip(q.q || q.text || '').slice(0, 90))}</p></div><button class="btn sm" data-one="${esc(q.id)}">解く</button></div>`;
    });
    el.innerHTML = h + '</section>';
    const run = (items, title, k) => startLesson(null, { k: k || 'review', id: null, title, items, sec: null, ch: null });
    const rb = $('[data-review]', el); if (rb) rb.addEventListener('click', () => run(wrong.slice(0, 10), '復習ノートの解き直し'));
    const mb = $('[data-mix]', el); if (mb) mb.addEventListener('click', () => run(shuffle(mixPool.slice()).slice(0, 10), 'おまかせ練習', 'mix'));
    $$('[data-one]', el).forEach((b) => b.addEventListener('click', () => run([getQ(b.dataset.one)], '1問だけ解き直し')));
  }

  /* ---------------- notes (formulas & glossary) ---------------- */
  let notesCh = 0, notesQ = '', notesCourse = null;
  function viewNotes(el) {
    const nc = notesCourse || curCourse;
    const chs = STAT.chapters.filter((c) => c.course === nc);
    let h = `<section class="band page-h"><h1>公式・用語</h1><p>各章の公式と用語の一覧です。用語は検索できます（検索はすべてのコースが対象）。</p>
      <div class="chips-row">${COURSES.map((c) => `<button class="chip ${nc === c.key ? 'on' : ''}" data-nc="${c.key}">${esc(c.name)}</button>`).join('')}</div>
      <div class="chips-row"><button class="chip ${notesCh === 0 ? 'on' : ''}" data-c="0">すべて</button>${chs.map((c) => `<button class="chip ${notesCh === c.no ? 'on' : ''}" data-c="${c.no}">${chLab(c)}</button>`).join('')}</div>
      <input class="search" type="search" placeholder="用語を検索（例：中央値、交絡）" value="${esc(notesQ)}" aria-label="用語を検索"></section><div class="notes"></div>`;
    el.innerHTML = h;
    const box = $('.notes', el);
    const draw = () => {
      const qq = notesQ.trim();
      let o = '';
      (qq ? STAT.chapters : chs.filter((c) => !notesCh || c.no === notesCh)).forEach((c) => {
        const terms = (c.terms || []).filter((t) => !qq || (t[0] + t[1]).includes(qq));
        const fs = qq ? [] : c.formulas || [];
        if (!terms.length && !fs.length) return;
        o += `<section class="note-ch"><h2>${esc(chLabG(c))} ${esc(c.title)}</h2>`;
        if (fs.length) o += `<div class="fgrid">${fs.map((f) => `<div class="fcard"><h3>${f[0]}</h3><div class="fm">${f[1]}</div>${f[2] ? `<p>${f[2]}</p>` : ''}</div>`).join('')}</div>`;
        if (terms.length) o += `<dl class="terms">${terms.map((t) => `<div><dt>${t[0]}</dt><dd>${t[1]}${t[2] ? ` <a href="${readHref(t[2])}">→ ${esc(dispSid(t[2]))}</a>` : ''}</dd></div>`).join('')}</dl>`;
        o += '</section>';
      });
      box.innerHTML = o || '<p class="empty">該当する用語はありません。</p>';
      typeset(box);
    };
    $$('.chips-row .chip[data-c]', el).forEach((b) => b.addEventListener('click', () => { notesCh = +b.dataset.c; viewNotes(el); typeset(el); }));
    $$('.chips-row .chip[data-nc]', el).forEach((b) => b.addEventListener('click', () => { notesCourse = b.dataset.nc; notesCh = 0; viewNotes(el); typeset(el); }));
    $('.search', el).addEventListener('input', (e) => { notesQ = e.target.value; draw(); });
    draw();
  }

  /* ---------------- tools ---------------- */
  let toolData = '52, 65, 42, 55, 48, 62, 95, 74, 58, 52', toolTab = 'desc';
  const TOOLTABS = [['desc', '記述統計'], ['norm', '正規分布'], ['t', 't分布'], ['binom', '二項分布'], ['pois', 'ポアソン'], ['chisq', 'カイ二乗'], ['f', 'F分布'], ['table', '数表']];
  const TS = {};
  const tval = (box, k, d) => { const v = numParse(($(`[data-f="${k}"]`, box) || {}).value || ''); return isNaN(v) ? d : v; };
  const f4 = (v) => (Math.abs(v) < 1e-4 && v !== 0 ? v.toExponential(3) : (Math.round(v * 1e4) / 1e4).toFixed(4));
  const fld = (k, lab, v, w) => `<label class="fld"${w ? ` style="max-width:${w}"` : ''}><span>${lab}</span><input data-f="${k}" inputmode="decimal" value="${esc(v)}" aria-label="${esc(lab)}"></label>`;
  const modeChips = (modes, cur) => `<div class="chips-row">${modes.map(([k, l]) => `<button class="chip ${cur === k ? 'on' : ''}" data-mode="${k}">${l}</button>`).join('')}</div>`;
  function viewTools(el) {
    el.innerHTML = `<section class="band page-h"><h1>道具箱</h1><p>問題を解くときの計算用です。教科書の数表や R の代わりに使えます。</p>
      <div class="chips-row">${TOOLTABS.map(([k, l]) => `<button class="chip ${toolTab === k ? 'on' : ''}" data-tt="${k}">${l}</button>`).join('')}</div></section><div class="tool-body"></div>`;
    $$('[data-tt]', el).forEach((b) => b.addEventListener('click', () => { toolTab = b.dataset.tt; viewTools(el); enhance(el); }));
    (TS[toolTab] || TS.desc)($('.tool-body', el));
  }
  function bindTool(box, draw) {
    $$('input,textarea', box).forEach((i) => i.addEventListener('input', draw));
    $$('[data-mode]', box).forEach((b) => b.addEventListener('click', () => { $$('[data-mode]', box).forEach((x) => x.classList.toggle('on', x === b)); box.dataset.mode = b.dataset.mode; draw(); }));
    draw();
  }
  TS.desc = function (box) {
    box.innerHTML = `<section class="tool"><h2>記述統計の電卓</h2><p>数値をカンマ・空白・改行で区切って貼り付けてください。</p><textarea class="tool-in" rows="4" aria-label="データ">${esc(toolData)}</textarea>
      <div class="tool-out"></div><p class="q-note">四分位数は R の既定（type 7）と同じ方法で計算しています。手計算の方法（下半分・上半分の中央値）とは小数点以下が少し異なることがあります。分散・標準偏差は n−1 で割る標本分散です。</p></section>`;
    const inp = $('.tool-in', box), out = $('.tool-out', box), F = window.FIG, S2 = F.stats;
    bindTool(box, () => {
      toolData = inp.value;
      const d = inp.value.split(/[\s,、，;]+/).map(numParse).filter((v) => !isNaN(v));
      if (d.length < 2) { out.innerHTML = '<p class="empty">2個以上の数値を入力してください。</p>'; return; }
      const q1 = S2.q(d, 0.25), q3 = S2.q(d, 0.75), f = (v) => (Math.round(v * 10000) / 10000).toString();
      const rows = [['個数 n', d.length], ['合計', f(S2.sum(d))], ['平均', f(S2.mean(d))], ['中央値', f(S2.median(d))], ['最小値', f(Math.min(...d))], ['第1四分位数 Q1', f(q1)], ['第3四分位数 Q3', f(q3)], ['最大値', f(Math.max(...d))], ['四分位範囲 IQR', f(q3 - q1)], ['分散（n−1）', f(S2.variance(d))], ['標準偏差（n−1）', f(S2.sd(d))]];
      const span = Math.max(...d) - Math.min(...d) || 1, raw = span / Math.min(12, Math.max(4, Math.round(Math.sqrt(d.length))));
      const mag = Math.pow(10, Math.floor(Math.log10(raw))), bw = [1, 2, 5, 10].map((x) => x * mag).find((x) => x >= raw) || raw;
      out.innerHTML = `<div class="tool-grid">${F.table([['統計量', '値']].concat(rows), { cls: 'kv' })}<div>${F.box({ data: d })}${F.hist({ data: d, binw: bw })}</div></div>`;
    });
  };
  TS.norm = function (box) {
    box.dataset.mode = 'lower';
    box.innerHTML = `<section class="tool"><h2>正規分布の確率と分位点</h2>
      <div class="flds">${fld('mu', '平均 μ', '0')}${fld('sd', '標準偏差 σ', '1')}</div>
      ${modeChips([['lower', '下側 P(X < x)'], ['upper', '上側 P(X > x)'], ['between', '区間 P(a < X < b)'], ['two', '両側 P(|Z| > |z|)'], ['inv', '下側確率 → x']], 'lower')}
      <div class="flds">${fld('x', 'x（区間なら a）', '1')}${fld('b', 'b（区間の上端）', '2')}${fld('p', '下側確率（分位点用）', '0.975')}</div>
      <div class="tool-res"></div><p class="q-note">R の <code>pnorm(x, μ, σ)</code>・<code>qnorm(p, μ, σ)</code>、エクセルの NORM.DIST・NORM.INV と同じ計算です。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const mu = tval(box, 'mu', 0), sd = Math.max(1e-9, tval(box, 'sd', 1)), x = tval(box, 'x', 0), b = tval(box, 'b', 1), p = Math.min(0.999999, Math.max(0.000001, tval(box, 'p', 0.5))), m = box.dataset.mode;
      const z = (v) => (v - mu) / sd;
      let P, shade, txt;
      if (m === 'lower') { P = D.pnorm(x, mu, sd); shade = [[-Infinity, x]]; txt = `P(X < ${x}) = <b>${f4(P)}</b>　（Z = ${z(x).toFixed(3)}）`; }
      else if (m === 'upper') { P = 1 - D.pnorm(x, mu, sd); shade = [[x, Infinity]]; txt = `P(X > ${x}) = <b>${f4(P)}</b>　（Z = ${z(x).toFixed(3)}）`; }
      else if (m === 'between') { const lo = Math.min(x, b), hi = Math.max(x, b); P = D.pnorm(hi, mu, sd) - D.pnorm(lo, mu, sd); shade = [[lo, hi]]; txt = `P(${lo} < X < ${hi}) = <b>${f4(P)}</b>　（Z = ${z(lo).toFixed(3)} 〜 ${z(hi).toFixed(3)}）`; }
      else if (m === 'two') { const zz = Math.abs(z(x)); P = 2 * (1 - D.pnorm(zz)); shade = [[-Infinity, mu - zz * sd], [mu + zz * sd, Infinity]]; txt = `|Z| = ${zz.toFixed(3)} より外側の両側確率 = <b>${f4(P)}</b>（両側検定の p値）`; }
      else { const q = D.qnorm(p, mu, sd); P = p; shade = [[-Infinity, q]]; txt = `下側確率 ${p} に対応する値 x = <b>${(Math.round(q * 1e4) / 1e4).toFixed(4)}</b>　（Z = ${D.qnorm(p).toFixed(4)}）`; }
      res.innerHTML = `<p class="tool-big">${txt}</p>${window.FIG.normal({ mu, sd, shade, xlab: 'x', h: 190, xfmt: (v) => String(Math.round(v * 1000) / 1000) })}`;
    });
  };
  TS.binom = function (box) {
    box.dataset.mode = 'eq';
    box.innerHTML = `<section class="tool"><h2>二項分布の確率</h2>
      <div class="flds">${fld('n', '試行回数 n', '8')}${fld('p', '成功確率 p', '0.7')}</div>
      ${modeChips([['eq', 'P(X = k)'], ['le', 'P(X ≤ k)'], ['ge', 'P(X ≥ k)'], ['bt', 'P(a ≤ X ≤ b)']], 'eq')}
      <div class="flds">${fld('k', 'k（区間なら a）', '5')}${fld('b', 'b（区間の上端）', '6')}</div>
      <div class="tool-res"></div><p class="q-note">R の <code>dbinom(k, n, p)</code>・<code>pbinom(k, n, p)</code> と同じ計算です（正確な二項確率）。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const n = Math.max(1, Math.min(5000, Math.round(tval(box, 'n', 10)))), p = Math.min(1, Math.max(0, tval(box, 'p', 0.5))), k = Math.round(tval(box, 'k', 0)), b = Math.round(tval(box, 'b', 0)), m = box.dataset.mode;
      let lo = k, hi = k;
      if (m === 'le') { lo = 0; hi = k; } else if (m === 'ge') { lo = k; hi = n; } else if (m === 'bt') { lo = Math.min(k, b); hi = Math.max(k, b); }
      lo = Math.max(0, lo); hi = Math.min(n, hi);
      let P = 0; for (let i = lo; i <= hi; i++) P += D.dbinom(i, n, p);
      const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
      const a0 = Math.max(0, Math.floor(mu - 4.5 * sd - 2)), a1 = Math.min(n, Math.ceil(mu + 4.5 * sd + 2));
      const xs = [], ps = [], hl = []; for (let i = a0; i <= a1; i++) { xs.push(i); ps.push(D.dbinom(i, n, p)); if (i >= lo && i <= hi) hl.push(i); }
      const ok = n * p >= 10 && n * (1 - p) >= 10;
      const approx = sd > 0 ? D.pnorm(hi + 0.5, mu, sd) - D.pnorm(lo - 0.5, mu, sd) : NaN;
      res.innerHTML = `<p class="tool-big">確率 = <b>${f4(Math.min(1, P))}</b>　（X = ${lo}${hi > lo ? '〜' + hi : ''}）</p>
        <p>平均 np = ${(Math.round(mu * 1e4) / 1e4)}、標準偏差 √(np(1−p)) = ${sd.toFixed(4)}。成功・失敗条件 ${ok ? '○' : '×'}（np = ${mu.toFixed(1)}, n(1−p) = ${(n - mu).toFixed(1)}）。正規近似（0.5 の補正つき）= ${isNaN(approx) ? '—' : f4(approx)}</p>
        ${window.FIG.pmf({ xs, ps, hl, xlab: '成功回数 k', h: 190 })}`;
    });
  };
  TS.pois = function (box) {
    box.dataset.mode = 'eq';
    box.innerHTML = `<section class="tool"><h2>ポアソン分布の確率</h2>
      <div class="flds">${fld('l', '平均 λ', '4.4')}${fld('k', 'k', '4')}</div>
      ${modeChips([['eq', 'P(X = k)'], ['le', 'P(X ≤ k)'], ['ge', 'P(X ≥ k)']], 'eq')}
      <div class="tool-res"></div><p class="q-note">R の <code>dpois(k, λ)</code>・<code>ppois(k, λ)</code> と同じ計算です。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const l = Math.max(1e-6, Math.min(500, tval(box, 'l', 1))), k = Math.max(0, Math.round(tval(box, 'k', 0))), m = box.dataset.mode;
      const P = m === 'eq' ? D.dpois(k, l) : m === 'le' ? D.ppois(k, l) : 1 - D.ppois(k - 1, l);
      const top = Math.ceil(l + 4.5 * Math.sqrt(l) + 2), xs = [], ps = [], hl = [];
      for (let i = 0; i <= Math.max(top, k); i++) { xs.push(i); ps.push(D.dpois(i, l)); if ((m === 'eq' && i === k) || (m === 'le' && i <= k) || (m === 'ge' && i >= k)) hl.push(i); }
      res.innerHTML = `<p class="tool-big">確率 = <b>${f4(Math.min(1, Math.max(0, P)))}</b></p><p>平均 λ = ${l}、標準偏差 √λ = ${Math.sqrt(l).toFixed(4)}</p>${window.FIG.pmf({ xs, ps, hl, xlab: '回数 k', h: 190 })}`;
    });
  };
  TS.chisq = function (box) {
    box.innerHTML = `<section class="tool"><h2>カイ二乗分布の p値と臨界値</h2>
      <div class="flds">${fld('x', '検定統計量 X²', '5.89')}${fld('df', '自由度 df', '3')}${fld('a', '有意水準 α（臨界値用）', '0.05')}</div>
      <div class="tool-res"></div><p class="q-note">R の <code>pchisq(X2, df, lower.tail = FALSE)</code>・<code>qchisq(1 − α, df)</code> と同じ計算です。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const x = Math.max(0, tval(box, 'x', 0)), df = Math.max(1, Math.min(100, Math.round(tval(box, 'df', 1)))), a = Math.min(0.5, Math.max(1e-6, tval(box, 'a', 0.05)));
      const P = D.pchisqUpper(x, df), crit = D.qchisqUpper(a, df);
      const top = Math.max(12, df + 5 * Math.sqrt(2 * df), x + 2), fx = (t) => Math.min(D.dchisq(Math.max(t, 0.02), df), 0.6);
      const ym = Math.min(0.62, Math.max(...Array.from({ length: 60 }, (_, i) => fx(0.05 + (top * i) / 60))) * 1.15);
      res.innerHTML = `<p class="tool-big">p値 = P(χ² > ${x}) = <b>${f4(P)}</b></p><p>有意水準 ${a} の臨界値（上側）= ${crit.toFixed(3)}。X² ${x > crit ? '>' : '≤'} 臨界値 なので、帰無仮説を${x > crit ? '<b>棄却する</b>' : '棄却しない'}。</p>${window.FIG.curve({ f: fx, xr: [0, top], shade: [x, top], ymax: ym, xlab: 'X²（自由度 ' + df + '）', h: 180 })}`;
    });
  };
  TS.t = function (box) {
    box.dataset.mode = 'two';
    box.innerHTML = `<section class="tool"><h2>t分布の p値と臨界値</h2>
      <div class="flds">${fld('t', '検定統計量 T', '2.37')}${fld('df', '自由度 df', '99')}${fld('cl', '信頼水準（t* 用）', '0.95')}</div>
      ${modeChips([['two', '両側 p値'], ['upper', '上側 P(T > t)'], ['lower', '下側 P(T < t)']], 'two')}
      <div class="tool-res"></div><p class="q-note">R の <code>2 * pt(-abs(t), df)</code>・<code>qt(0.975, df)</code>、エクセルの T.DIST.2T・T.INV.2T と同じ計算です。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const t = tval(box, 't', 0), df = Math.max(1, Math.min(10000, tval(box, 'df', 10))), cl = Math.min(0.9999, Math.max(0.5, tval(box, 'cl', 0.95))), m = box.dataset.mode;
      let P, shade;
      if (m === 'two') { P = 2 * D.ptUpper(Math.abs(t), df); shade = [[-Infinity, -Math.abs(t)], [Math.abs(t), Infinity]]; }
      else if (m === 'upper') { P = D.ptUpper(t, df); shade = [[t, Infinity]]; }
      else { P = D.pt(t, df); shade = [[-Infinity, t]]; }
      const ts = D.qt(1 - (1 - cl) / 2, df);
      res.innerHTML = `<p class="tool-big">p値 = <b>${f4(Math.min(1, P))}</b></p><p>信頼水準 ${cl} の t*（自由度 ${df}）= <b>${ts.toFixed(3)}</b>（標準正規分布なら ${D.qnorm(1 - (1 - cl) / 2).toFixed(3)}）</p>${window.FIG.tcurve({ df, shade, normal: true, marks: [{ x: t, lab: 'T = ' + t }], xr: [-Math.max(4.5, Math.abs(t) + 0.5), Math.max(4.5, Math.abs(t) + 0.5)], h: 180 })}<p class="q-note">実線：t分布、破線：標準正規分布</p>`;
    });
  };
  TS.f = function (box) {
    box.innerHTML = `<section class="tool"><h2>F分布の p値</h2>
      <div class="flds">${fld('f', 'F 統計量', '3.5')}${fld('d1', '分子の自由度 df₁', '2')}${fld('d2', '分母の自由度 df₂', '30')}</div>
      <div class="tool-res"></div><p class="q-note">R の <code>pf(F, df1, df2, lower.tail = FALSE)</code> と同じ計算です。ANOVA（分散分析）の p値に使います。</p></section>`;
    const D = window.FIG.dist, res = $('.tool-res', box);
    bindTool(box, () => {
      const F = Math.max(0, tval(box, 'f', 1)), d1 = Math.max(1, tval(box, 'd1', 1)), d2 = Math.max(1, tval(box, 'd2', 1));
      const P = D.pfUpper(F, d1, d2), top = Math.max(5, F + 1.5), fx = (x) => Math.min(D.df(Math.max(x, 0.01), d1, d2), 2.5);
      const ym = Math.min(2.6, Math.max(...Array.from({ length: 60 }, (_, i) => fx(0.02 + (top * i) / 60))) * 1.15);
      res.innerHTML = `<p class="tool-big">p値 = P(F > ${F}) = <b>${f4(P)}</b></p><p>有意水準0.05の臨界値 = ${D.qfUpper(0.05, d1, d2).toFixed(3)}</p>${window.FIG.curve({ f: fx, xr: [0, top], shade: [F, top], marks: [{ x: F, lab: 'F = ' + F }], ymax: ym, xlab: 'F（自由度 ' + d1 + ', ' + d2 + '）', h: 180 })}`;
    });
  };
  TS.table = function (box) {
    const D = window.FIG.dist, cols = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const zrow = (r, neg) => { const lab = (neg ? '−' : '') + (r / 10).toFixed(1); return [lab].concat(cols.map((c) => { const z = neg ? -(r / 10 + c / 100) : r / 10 + c / 100; return D.pnorm(z).toFixed(4); })); };
    const neg = [['Z', ...cols.map((c) => '0.0' + c)]].concat(Array.from({ length: 35 }, (_, i) => zrow(34 - i, true)));
    const pos = [['Z', ...cols.map((c) => '0.0' + c)]].concat(Array.from({ length: 35 }, (_, i) => zrow(i, false)));
    const ups = [0.3, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.001];
    const tails = [0.1, 0.05, 0.025, 0.01, 0.005], dfs = [...Array(30).keys()].map((i) => i + 1).concat([40, 50, 60, 80, 100, 200]);
    const tt = [['片側', ...tails.map(String)], ['両側', ...tails.map((v) => String(+(2 * v).toFixed(3)))]].concat(dfs.map((d) => [String(d)].concat(tails.map((u) => D.qt(1 - u, d).toFixed(2))))).concat([['∞'].concat(tails.map((u) => D.qnorm(1 - u).toFixed(2)))]);
    const chi = [['df', ...ups.map(String)]].concat(Array.from({ length: 20 }, (_, i) => [String(i + 1)].concat(ups.map((u) => D.qchisqUpper(u, i + 1).toFixed(2)))));
    box.innerHTML = `<section class="tool"><h2>標準正規分布表（下側確率）</h2><p>表の値は P(Z < z)。行が z の小数第1位まで、列が小数第2位。負の z は「行の値 − 列の値」（例：行 −1.0・列 0.05 → z = −1.05）。</p>
      <h3>z が負のとき</h3>${window.FIG.table(neg, { cls: 'ztab', rowhead: 1 })}<h3>z が正のとき</h3>${window.FIG.table(pos, { cls: 'ztab', rowhead: 1 })}</section>
      <section class="tool"><h2>t分布表（臨界値）</h2><p>上側の面積（片側）または両側の面積がその列の値になる t の値。最後の行（∞）は標準正規分布。</p>${window.FIG.table(tt, { cls: 'ztab', rowhead: 1 })}</section>
      <section class="tool"><h2>カイ二乗分布表（上側確率）</h2><p>表の値は、自由度 df のカイ二乗分布で上側の面積がその列の値になる点（臨界値）。</p>${window.FIG.table(chi, { cls: 'ztab', rowhead: 1 })}</section>`;
  };

  /* ---------------- me (record & settings) ---------------- */
  function viewMe(el) {
    const where = (c) => {
      const ls = courseLessons(c), dn = ls.filter(done);
      if (!dn.length) return 'まだ始めていません';
      const last = dn.slice().sort((a, b) => ((S.L[b.id] || {}).t || 0) - ((S.L[a.id] || {}).t || 0))[0];
      const nx = nextLesson(c);
      return `最後に終えたレッスン：${esc(last.sec ? secLab(last.sec) + ' ' + last.sec.title : chLab(last.ch))}「${esc(last.title)}」${nx ? `<br>次：${esc(nx.sec ? secLab(nx.sec) + ' ' + nx.sec.title : chLab(nx.ch))}「${esc(nx.title)}」` : '<br>公開中のレッスンはすべて終えました'}`;
    };
    el.innerHTML = `<section class="band page-h"><h1>学習の記録</h1><p>どこまで進んだかだけを記録しています。</p></section>
      <section class="tool"><h2>コース別の進み具合</h2>${COURSES.map((c) => { const ls = courseLessons(c.key), n2 = ls.filter(done).length; return `<div class="cprog"><span>${esc(c.name)}</span><div class="meter"><i style="width:${ls.length ? (100 * n2) / ls.length : 0}%"></i></div><b>${n2}/${ls.length}</b></div><p class="cwhere">${where(c.key)}</p>`; }).join('')}</section>
      <section class="tool"><h2>保存</h2><p>状態：<b id="syncState">${SYNCTXT[sync]}</b></p>
      <div class="sheet-act"><button class="btn" data-export="1">進捗データをコピー</button><button class="btn" data-import="1">進捗データを貼り付けて復元</button><button class="btn ghost danger" data-reset="1">記録をすべて消す</button></div>
      <textarea class="tool-in" rows="3" hidden aria-label="進捗データ"></textarea></section>`;
    const ta = $('textarea', el);
    $('[data-export]', el).addEventListener('click', async () => { ta.hidden = false; ta.value = JSON.stringify(S); try { await navigator.clipboard.writeText(ta.value); toast('コピーしました'); } catch (e) { ta.select(); toast('テキストを選択しました。コピーしてください'); } });
    $('[data-import]', el).addEventListener('click', async () => {
      if (ta.hidden) { ta.hidden = false; ta.value = ''; ta.placeholder = 'コピーした進捗データを貼り付けて、もう一度ボタンを押してください'; ta.focus(); return; }
      try { const o = JSON.parse(ta.value); if (!o || typeof o !== 'object' || !(o.L || o.xp)) throw 0; S = merge(S, o); save(true); toast('復元しました'); route(); } catch (e) { toast('読み込めませんでした'); }
    });
    $('[data-reset]', el).addEventListener('click', async () => { if (await confirmDlg('完了記録・復習ノート・診断テストの結果をすべて消します。元に戻せません。', '消す', 'やめる')) { S = fresh(); save(true); route(); toast('記録を消しました'); } });
  }

  /* ---------------- global events ---------------- */
  document.addEventListener('click', (e) => {
    const cb = e.target.closest('[data-course]');
    if (cb) { e.preventDefault(); setCourse(cb.dataset.course); if ((location.hash || '#course') === '#course') route(); else location.hash = '#course'; window.scrollTo(0, 0); return; }
    const pb = e.target.closest('[data-place]');
    if (pb) { e.preventDefault(); closeSheet(); startPlacement(pb.dataset.place); return; }
    const pa = e.target.closest('.pre-a');
    if (pa && P) { e.preventDefault(); const h = pa.getAttribute('href'); closePlayer(); location.hash = h; return; }
    const rb3 = e.target.closest('[data-rv3]');
    if (rb3) { e.preventDefault(); startRv3(rb3.dataset.rv3); return; }
    const t = e.target.closest('[data-lesson],[data-start],[data-close]');
    if (!t) return;
    if (t.dataset.close) { closeSheet(); if (t.tagName !== 'A') e.preventDefault(); return; }
    if (t.dataset.start) { e.preventDefault(); startLesson(t.dataset.start); return; }
    if (t.dataset.lesson) { e.preventDefault(); t.dataset.direct ? startLesson(t.dataset.lesson) : openSheet(t.dataset.lesson); }
  });
  document.addEventListener('keydown', (e) => {
    if (!$('#dialog').hidden) { if (e.key === 'Escape') $('#dialog [data-v="0"]').click(); return; }
    if (!$('#sheet').hidden) { if (e.key === 'Escape') closeSheet(); return; }
    if (!P) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (e.key === 'Enter' && !e.isComposing) {
      if (tag === 'button' && !e.target.classList.contains('pl-go')) {
        const inQ = e.target.closest('.q-ui');
        if (!inQ || P.state !== 'ask' || !(P.R && P.R.ready())) return;
      }
      e.preventDefault(); primary(); return;
    }
    if (e.key === 'Escape') { quitLesson(); return; }
    if (P.state === 'ask' && tag !== 'input' && /^[1-9]$/.test(e.key) && P.R && P.R.key) P.R.key(+e.key);
  });

  const PLACE = {};
  function buildPlacements() {
    for (const [c, p] of Object.entries(STAT.placements)) {
      if (!CIDX[c]) continue;
      const L = { k: 'place', id: '', title: `${CIDX[c].name} 診断テスト`, ch: { course: c, no: 0 }, sec: null, items: p.items, course: c };
      p.items.forEach((it) => { it.id = `${c}-place:${hash(it.t + '|' + (it.q || '') + '|' + JSON.stringify(it.o || it.items || ''))}`; it._L = L; });
      PLACE[c] = L;
    }
  }
  STAT.start = function () {
    applyExtras();
    buildIndex();
    buildPlacements();
    route();
    initRemote();
  };
  STAT._debug = () => ({ ORDER, QIDX, LIDX, S });
  STAT._mount = (q, host) => mountQ(q, host);
  STAT._cur = () => { const c = P && P.q[P.i]; if (!c) return P ? { end: true, state: P.state } : null; const q = c.it; return isQ(q) ? { t: q.t, a: q.a, items: q.items, b: q.b && q.b.map((x) => x.a), pairs: q.pairs && q.pairs.length, state: P.state, retry: c.retry, ch: q.ch, fb: q.fb, warm: c.warm, id: q.id, pa: q.pts || q.sol, rvs: c.rvs } : { page: true, state: P.state }; };
  STAT._lessons = () => ORDER.map((L) => ({ id: L.id, k: L.k, c: L.ch.course, n: L.k === 'test' ? 12 : L.items.length }));
  STAT._course = (c) => { setCourse(c); route(); };
  STAT._gens = () => Object.keys(GEN);
  STAT._items = (pre) => ORDER.filter((L) => L.id && L.id.startsWith(pre)).flatMap((L) => L.items.filter(isQ).map((q) => ({ L: L.id, t: q.t, q: q.q, text: q.text, a: q.a, o: q.o, set: q.set, e: q.e, h: q.h, show: q.show })));
  STAT._gen = (name, seed) => GEN[name](RNG(seed));
})();
