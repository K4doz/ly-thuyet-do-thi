// Bộ thuật toán đồ thị dùng chung cho trang web và cho việc kiểm tra đáp án.
// Đồ thị: { v:{A:[x,y],...}, e:[["A","B",trọng số, độ cong?],...] }
const G = (() => {
  const names = g => Object.keys(g.v);
  const w = e => e[2] == null ? 1 : e[2];
  const fmt = x => String(+(+x).toFixed(4)).replace('.', ',');
  const other = (e, a) => e[0] === a ? e[1] : e[0];
  const inc = (g, a) => g.e.map((e, i) => i).filter(i => g.e[i][0] === a || g.e[i][1] === a);
  const deg = g => Object.fromEntries(names(g).map(a => [a, g.e.reduce((s, e) => s + (e[0] === a) + (e[1] === a), 0)]));
  const odd = g => { const d = deg(g); return names(g).filter(a => d[a] % 2); };
  const total = g => g.e.reduce((s, e) => s + w(e), 0);
  const best = (g, a, b) => g.e.map((e, i) => i).filter(i => (g.e[i][0] === a && g.e[i][1] === b) || (g.e[i][5] !== 1 && g.e[i][0] === b && g.e[i][1] === a)).sort((i, j) => w(g.e[i]) - w(g.e[j]))[0];
  const connected = g => {
    const n = names(g); if (!n.length) return true;
    const seen = new Set([n[0]]), q = [n[0]];
    while (q.length) { const a = q.pop(); for (const i of inc(g, a)) { const b = other(g.e[i], a); if (!seen.has(b)) { seen.add(b); q.push(b); } } }
    return n.every(a => seen.has(a));
  };
  const pathTo = (prev, g, t) => { const E = [], V = [t]; let a = t; while (prev[a] != null) { const i = prev[a]; E.unshift(i); a = other(g.e[i], a); V.unshift(a); } return { E, V }; };

  function dijkstra(g, s, t) {
    const n = names(g), d = {}, prev = {}, done = [], steps = [];
    n.forEach(a => d[a] = Infinity); d[s] = 0;
    const lab = () => Object.fromEntries(n.map(a => [a, d[a] === Infinity ? '∞' : fmt(d[a])]));
    const tree = () => Object.fromEntries(Object.values(prev).map(i => [i, 'old']));
    steps.push({ t: `d(${s}) = 0, các đỉnh khác có nhãn ∞.`, L: lab(), V: { [s]: 'cur' }, E: {} });
    while (true) {
      const u = n.filter(a => !done.includes(a) && d[a] < Infinity).sort((a, b) => d[a] - d[b])[0];
      if (!u) break;
      done.push(u);
      const V = Object.fromEntries(done.map(a => [a, 'on'])); V[u] = 'cur';
      if (u === t) { steps.push({ t: `Nhãn nhỏ nhất trong các đỉnh chưa cố định là d(${t}) = ${fmt(d[t])}. Cố định ${t}, thuật toán dừng.`, L: lab(), V, E: tree() }); break; }
      const E = tree(), msg = [];
      for (const i of inc(g, u)) {
        const b = other(g.e[i], u); if (done.includes(b)) continue;
        const nd = d[u] + w(g.e[i]);
        if (nd < d[b] - 1e-9) { msg.push(`${b}: ${d[b] === Infinity ? '∞' : fmt(d[b])} → ${fmt(d[u])} + ${fmt(w(g.e[i]))} = ${fmt(nd)}`); d[b] = nd; prev[b] = i; E[i] = 'on'; }
        else { msg.push(`${b}: giữ ${fmt(d[b])} vì ${fmt(d[u])} + ${fmt(w(g.e[i]))} = ${fmt(nd)} không nhỏ hơn`); if (!E[i]) E[i] = 'try'; }
      }
      steps.push({ t: `Cố định ${u} (nhãn ${fmt(d[u])}). ${msg.length ? 'Cập nhật ' + msg.join('; ') + '.' : 'Không còn đỉnh kề nào cần cập nhật.'}`, L: lab(), V, E });
    }
    if (t == null) return { d, prev, steps };
    if (d[t] === Infinity) { steps.push({ t: `Không có đường đi từ ${s} đến ${t}.`, L: lab(), V: {}, E: {} }); return { d, prev, steps, len: Infinity, path: [], E: [] }; }
    const p = pathTo(prev, g, t);
    steps.push({ t: `<b>Đường ngắn nhất: ${p.V.join(' → ')}, độ dài ${fmt(d[t])}.</b>`, L: lab(), V: Object.fromEntries(p.V.map(a => [a, 'on'])), E: Object.fromEntries(p.E.map(i => [i, 'on'])) });
    return { d, prev, steps, len: d[t], path: p.V, E: p.E };
  }

  // Hierholzer. extra: danh sách chỉ số cạnh đi lặp thêm
  function euler(g, s, extra = []) {
    const left = [...g.e.keys(), ...extra], st = [[s, null]], out = [];
    while (st.length) {
      const a = st[st.length - 1][0], k = left.findIndex(i => g.e[i][0] === a || g.e[i][1] === a);
      if (k < 0) out.push(st.pop()); else { const i = left.splice(k, 1)[0]; st.push([other(g.e[i], a), i]); }
    }
    out.reverse();
    return left.length ? null : { V: out.map(x => x[0]), E: out.slice(1).map((_, k) => out[k][1]) };
  }
  function eulerRoute(g, s, extra) { // chuẩn hoá: trả về dãy đỉnh và dãy cạnh khớp nhau
    const left = [...g.e.keys(), ...extra]; const res = euler(g, s, extra); if (!res) return null;
    const V = res.V, E = [];
    for (let k = 1; k < V.length; k++) { const j = left.findIndex(i => (g.e[i][0] === V[k - 1] && g.e[i][1] === V[k]) || (g.e[i][1] === V[k - 1] && g.e[i][0] === V[k])); if (j < 0) return null; E.push(left.splice(j, 1)[0]); }
    return { V, E };
  }
  const pairings = l => { if (!l.length) return [[]]; const [a, ...r] = l; return r.flatMap((b, i) => pairings(r.filter((_, j) => j !== i)).map(p => [[a, b], ...p])); };

  // Người đưa thư: đi qua mọi cạnh, từ s đến t (t = s: quay về)
  function postman(g, s, t = s) {
    const o = odd(g), sum = total(g), steps = [], d = deg(g);
    let T = o; if (s !== t) T = names(g).filter(a => o.includes(a) !== (a === s || a === t));
    const oddV = Object.fromEntries(o.map(a => [a, 'odd']));
    steps.push({ t: `Tính bậc từng đỉnh. ${o.length ? `Đỉnh bậc lẻ: ${o.join(', ')}.` : 'Mọi đỉnh đều bậc chẵn.'}`, L: d, V: oddV, E: {} });
    steps.push({ t: `Cộng độ dài mọi cạnh: ${g.e.map(e => fmt(w(e))).join(' + ')} = ${fmt(sum)}.`, L: d, V: oddV, E: Object.fromEntries(g.e.map((_, i) => [i, 'old'])) });
    if (!T.length) {
      const r = eulerRoute(g, s, []);
      steps.push({ t: `<b>Đồ thị có đường đi qua mỗi cạnh đúng một lần, không cần đi lặp. Đáp số ${fmt(sum)}: ${r.V.join(' → ')}.</b>`, V: {}, E: Object.fromEntries(g.e.map((_, i) => [i, 'on'])) });
      return { len: sum, extra: [], route: r.V, E: r.E, steps, T, all: [] };
    }
    const D = {}; T.forEach(a => D[a] = dijkstra(g, a));
    const all = pairings(T).map(p => ({ p, c: p.reduce((x, [a, b]) => x + D[a].d[b], 0) })).sort((a, b) => a.c - b.c);
    if (s !== t) steps.push({ t: `Điểm đầu ${s} khác điểm cuối ${t} nên hai đỉnh này cần bậc lẻ, các đỉnh còn lại cần bậc chẵn. Các đỉnh phải sửa bậc: ${T.join(', ')}.`, L: d, V: Object.fromEntries(T.map(a => [a, 'odd'])), E: {} });
    const m = all[0], extra = m.p.flatMap(([a, b]) => pathTo(D[a].prev, g, b).E);
    const tab = all.slice(0, 15).map(x => `${x.p.map(q => q.join('–')).join(', ')}: ${x.p.map(([a, b]) => fmt(D[a].d[b])).join(' + ')}${x.p.length > 1 ? ' = ' + fmt(x.c) : ''}`).join('<br>');
    steps.push({ t: `Chia các đỉnh ${T.join(', ')} thành cặp, độ dài đường đi ngắn nhất giữa hai đỉnh của mỗi cặp:<br>${tab}`, V: Object.fromEntries(T.map(a => [a, 'odd'])), E: {} });
    const tw = Object.fromEntries(extra.map(i => [i, 'twice']));
    steps.push({ t: `Giá trị nhỏ nhất: ${fmt(m.c)}. Các cạnh đi lặp: ${extra.map(i => g.e[i][0] + g.e[i][1]).join(', ')}.`, V: {}, E: tw });
    const r = eulerRoute(g, s, extra);
    steps.push({ t: `<b>Tổng ngắn nhất: ${fmt(sum)} + ${fmt(m.c)} = ${fmt(sum + m.c)}.</b> Một lộ trình: ${r ? r.V.join(' → ') : ''}.`, V: {}, E: { ...Object.fromEntries(g.e.map((_, i) => [i, 'on'])), ...tw } });
    return { len: sum + m.c, extra, route: r && r.V, E: r && r.E, steps, T, all };
  }

  // Mọi đường/chu trình Hamilton. closed: chu trình; t: đỉnh cuối bắt buộc
  function hamiltons(g, s, closed = true, t = null) {
    const n = names(g), out = [];
    const go = (p, E, c) => {
      const a = p[p.length - 1];
      if (p.length === n.length) {
        if (!closed) { if (t == null || a === t) out.push({ V: [...p], E: [...E], c }); return; }
        const i = best(g, a, s); if (i != null && n.length > 2 && p[1] < a) out.push({ V: [...p, s], E: [...E, i], c: c + w(g.e[i]) }); return;
      }
      for (const b of n) if (!p.includes(b)) { const i = best(g, a, b); if (i != null) { p.push(b); E.push(i); go(p, E, c + w(g.e[i])); p.pop(); E.pop(); } }
    };
    go([s], [], 0);
    return out.sort((a, b) => a.c - b.c);
  }
  function salesman(g, s) {
    const n = names(g), steps = [], all = hamiltons(g, s);
    let a = s, p = [s], E = [], c = 0;
    steps.push({ t: `Phương pháp láng giềng gần nhất, đỉnh đầu ${s}.`, V: { [s]: 'cur' }, E: {} });
    while (p.length < n.length) {
      const nx = n.filter(b => !p.includes(b) && best(g, a, b) != null).sort((x, y) => w(g.e[best(g, a, x)]) - w(g.e[best(g, a, y)]))[0];
      if (!nx) break; const i = best(g, a, nx); E.push(i); c += w(g.e[i]); p.push(nx);
      steps.push({ t: `Từ ${a}, đỉnh chưa qua gần nhất là ${nx}, độ dài ${fmt(w(g.e[i]))}. Tổng ${fmt(c)}.`, V: { ...Object.fromEntries(p.map(x => [x, 'on'])), [nx]: 'cur' }, E: Object.fromEntries(E.map(x => [x, 'on'])) }); a = nx;
    }
    const back = p.length === n.length ? best(g, a, s) : null;
    if (back != null) { c += w(g.e[back]); E.push(back); steps.push({ t: `Trở về ${s}: tổng ${fmt(c)}. Đây là kết quả gần đúng.`, V: Object.fromEntries(p.map(x => [x, 'on'])), E: Object.fromEntries(E.map(x => [x, 'on'])) }); }
    else steps.push({ t: `Từ ${a} không có cạnh đến đỉnh chưa qua hoặc về ${s}. Phương pháp láng giềng gần nhất không cho chu trình Hamilton.`, V: { [a]: 'odd' }, E: Object.fromEntries(E.map(x => [x, 'try'])) });
    if (!all.length) { steps.push({ t: '<b>Đồ thị không có chu trình Hamilton.</b>', V: {}, E: {} }); return { steps, all, len: Infinity }; }
    steps.push({ t: `Liệt kê các chu trình Hamilton (bỏ chiều ngược), có ${all.length} chu trình:<br>${all.slice(0, 12).map(x => x.V.join('') + ': ' + fmt(x.c)).join('<br>')}${all.length > 12 ? '<br>…' : ''}`, V: {}, E: {} });
    const b = all[0];
    steps.push({ t: `<b>Nhỏ nhất: ${b.V.join(' → ')}, tổng ${fmt(b.c)}.</b>`, V: Object.fromEntries(n.map(x => [x, 'on'])), E: Object.fromEntries(b.E.map(x => [x, 'on'])) });
    return { steps, all, len: b.c, route: b.V, E: b.E, greedy: back != null ? c : null };
  }
  function kruskal(g) {
    const c = Object.fromEntries(names(g).map(a => [a, a])), f = a => c[a] === a ? a : f(c[a]);
    const ord = [...g.e.keys()].sort((i, j) => w(g.e[i]) - w(g.e[j])), E = {}, pick = [], steps = []; let sum = 0;
    steps.push({ t: `Xếp cạnh tăng dần: ${ord.map(i => g.e[i][0] + g.e[i][1] + ' (' + fmt(w(g.e[i])) + ')').join(', ')}.`, V: {}, E: {} });
    for (const i of ord) {
      if (pick.length === names(g).length - 1) break;
      const [a, b] = g.e[i], x = f(a), y = f(b);
      if (x === y) steps.push({ t: `Bỏ ${a}${b} vì tạo thành chu trình.`, V: {}, E: { ...E, [i]: 'try' } });
      else { c[x] = y; E[i] = 'on'; pick.push(i); sum += w(g.e[i]); steps.push({ t: `Chọn ${a}${b}. Tổng tạm ${fmt(sum)}, đã có ${pick.length} cạnh.`, V: {}, E: { ...E } }); }
    }
    steps.push({ t: pick.length === names(g).length - 1 ? `<b>Đủ ${pick.length} cạnh nối ${names(g).length} đỉnh. Cây khung nhỏ nhất có tổng ${fmt(sum)}.</b>` : '<b>Đồ thị không liên thông nên không có cây khung.</b>', V: {}, E: { ...E } });
    return { len: sum, E: pick, steps };
  }
  function eulerSteps(g, s) {
    const o = odd(g), d = deg(g), steps = [];
    steps.push({ t: `Ghi bậc từng đỉnh. ${o.length ? `Có ${o.length} đỉnh bậc lẻ: ${o.join(', ')}.` : 'Không có đỉnh bậc lẻ.'}`, L: d, V: Object.fromEntries(o.map(a => [a, 'odd'])), E: {} });
    if (!connected(g)) { steps.push({ t: '<b>Đồ thị không liên thông nên không có đường đi Euler.</b>', L: d, V: {}, E: {} }); return { steps, kind: 'none' }; }
    if (o.length > 2) { steps.push({ t: `<b>Có ${o.length} đỉnh bậc lẻ, nhiều hơn 2, nên không có đường đi Euler và cũng không có chu trình Euler.</b>`, L: d, V: Object.fromEntries(o.map(a => [a, 'odd'])), E: {} }); return { steps, kind: 'none' }; }
    const a = o.length ? (o.includes(s) ? s : o[0]) : s, r = eulerRoute(g, a, []);
    steps.push({ t: o.length ? `Có đúng 2 đỉnh bậc lẻ: có đường đi Euler từ ${a} đến ${o.find(x => x !== a)}.` : 'Mọi đỉnh có bậc chẵn: có chu trình Euler, đỉnh đầu tuỳ ý.', L: d, V: { [a]: 'cur' }, E: {} });
    r.E.forEach((_, k) => steps.push({ t: r.V.slice(0, k + 2).join(' → '), V: { [r.V[k + 1]]: 'cur' }, E: Object.fromEntries(r.E.slice(0, k + 1).map(i => [i, 'on'])) }));
    steps[steps.length - 1].t = `<b>Đường đi qua ${r.E.length} cạnh, mỗi cạnh đúng một lần:</b> ${r.V.join(' → ')}`;
    return { steps, kind: o.length ? 'path' : 'cycle', route: r.V };
  }
  function hamiltonSteps(g, s) {
    const all = hamiltons(g, s), n = names(g).length, d = deg(g), mn = Math.min(...Object.values(d)), steps = [];
    steps.push({ t: `n = ${n}, bậc nhỏ nhất là ${mn}, n/2 = ${fmt(n / 2)}. ${mn >= n / 2 && n >= 3 ? 'Theo định lí Dirac, đồ thị có chu trình Hamilton.' : 'Định lí Dirac không áp dụng được. Xét bằng liệt kê.'}`, L: d, V: {}, E: {} });
    if (!all.length) steps.push({ t: '<b>Liệt kê mọi trường hợp: không có chu trình Hamilton.</b>', V: {}, E: {} });
    else { const r = all[0]; r.E.forEach((_, k) => steps.push({ t: r.V.slice(0, k + 2).join(' → '), V: Object.fromEntries(r.V.slice(0, k + 2).map((a, j) => [a, j === k + 1 ? 'cur' : 'on'])), E: Object.fromEntries(r.E.slice(0, k + 1).map(i => [i, 'on'])) })); steps[steps.length - 1].t = `<b>Chu trình Hamilton: ${r.V.join(' → ')}.</b> Đồ thị có ${all.length} chu trình Hamilton (không tính chiều ngược).`; }
    return { steps, all };
  }
  // Đường đi Hamilton ngắn nhất từ s, không quay về
  function hamPath(g, s) {
    const all = hamiltons(g, s, false), n = names(g), steps = [], b = all[0], c = [];
    steps.push({ t: `Xuất phát từ ${s}, qua mỗi đỉnh còn lại đúng một lần. Có ${all.length} đường đi Hamilton. Các đường đi ngắn nhất:<br>${all.slice(0, 5).map(x => x.V.join(' → ') + ': ' + fmt(x.c)).join('<br>')}`, V: { [s]: 'cur' }, E: {} });
    let sum = 0; b.E.forEach((i, k) => { sum += w(g.e[i]); c.push(i); steps.push({ t: `${b.V.slice(0, k + 2).join(' → ')}, tạm tính ${fmt(sum)}`, V: Object.fromEntries(b.V.slice(0, k + 2).map((a, j) => [a, j > k ? 'cur' : 'on'])), E: Object.fromEntries(c.map(x => [x, 'on'])) }); });
    steps[steps.length - 1].t = `<b>Ngắn nhất: ${b.V.join(' → ')}, tổng ${fmt(b.c)}.</b>`;
    return { steps, all, len: b.c, route: b.V, E: b.E };
  }
  // Đếm đường đi trên đồ thị có hướng không chu trình
  function count(g, s, t) {
    const N = { [s]: 1 }, done = [s], steps = [{ t: `Ghi 1 tại ${s}. Số ghi ở mỗi đỉnh là số cách đi từ ${s} đến đỉnh đó.`, L: { [s]: 1 }, V: { [s]: 'cur' }, E: {} }], rest = names(g).filter(a => a !== s);
    for (;;) {
      const a = rest.find(a => !done.includes(a) && g.e.every(e => e[1] !== a || done.includes(e[0]))); if (!a) break;
      const I = g.e.map((_, i) => i).filter(i => g.e[i][1] === a && N[g.e[i][0]]); N[a] = I.reduce((x, i) => x + N[g.e[i][0]], 0); done.push(a);
      if (N[a]) steps.push({ t: `${a}: đi vào từ ${I.map(i => g.e[i][0]).join(', ')} nên có ${I.map(i => N[g.e[i][0]]).join(' + ')}${I.length > 1 ? ' = ' + N[a] : ''} cách.`, L: Object.fromEntries(Object.entries(N).filter(x => x[1])), V: { [a]: 'cur' }, E: Object.fromEntries(I.map(i => [i, 'on'])) });
      if (a === t) break;
    }
    steps.push({ t: `<b>Có ${N[t]} đường đi từ ${s} đến ${t}.</b>`, L: Object.fromEntries(Object.entries(N).filter(x => x[1])), V: { [t]: 'on' }, E: {} });
    return { len: N[t], N, steps };
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
  // Vẽ đồ thị thành SVG. st: { E, V, L, box }
  function draw(g, st = {}) {
    const E = st.E || {}, V = st.V || {}, L = st.L || {}, P = Object.values(g.v), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
    const box = st.box || (P.length ? [Math.min(...xs) - 34, Math.min(...ys, ...g.e.map(e => e[3] ? Math.min(g.v[e[0]][1], g.v[e[1]][1]) - Math.abs(e[3]) * (Math.abs(g.v[e[0]][1] - g.v[e[1]][1]) < 60 ? 1 : 0) : 999)) - 44, Math.max(...xs) - Math.min(...xs) + 68, 0] : [0, 0, 490, 300]);
    if (!box[3]) box[3] = Math.max(...ys) + 32 - box[1];
    const at = (a, b, c, q) => [0, 1].map(i => (1 - q) ** 2 * a[i] + 2 * q * (1 - q) * c[i] + q * q * b[i]);
    const geo = g.e.map(e => { const [a, b] = [g.v[e[0]], g.v[e[1]]], k = e[3] || 0, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, c = [(a[0] + b[0]) / 2 - dy / l * k * 2, (a[1] + b[1]) / 2 + dx / l * k * 2];
      const tri = (q, s) => { const m = at(a, b, c, q), n = at(a, b, c, q + s * .02), t = Math.atan2(n[1] - m[1], n[0] - m[0]) * 180 / Math.PI; return `<path class="ar" d="M9 0L-6 7L-6-7Z" transform="translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${t.toFixed(1)})"/>`; };
      return { d: `M${a}Q${c} ${b}`, m: at(a, b, c, e[4] ?? .5), ar: e[5] ? tri(1 - 26 / l, 1) + (e[5] === 2 ? tri(26 / l, -1) : '') : '' }; });
    geo.forEach((x, i) => { for (let j = 0; j < i; j++) if (g.e[i][4] == null && Math.hypot(x.m[0] - geo[j].m[0], x.m[1] - geo[j].m[1]) < 24) { const a = g.v[g.e[i][0]], b = g.v[g.e[i][1]]; x.m = [a[0] * .7 + b[0] * .3, a[1] * .7 + b[1] * .3]; } });
    return `<svg viewBox="${box.join(' ')}" role="img" aria-label="Đồ thị ${esc(Object.keys(g.v).join(', '))}">` + geo.map((x, i) => `<path class="e ${E[i] || ''}" d="${x.d}"/>${x.ar}`).join('')
      + geo.map((x, i) => { const t = g.e[i][2] == null ? '' : fmt(g.e[i][2]), z = t.length * 9 + 10; return (t ? `<rect class="wb" x="${x.m[0] - z / 2}" y="${x.m[1] - 11}" width="${z}" height="22" rx="4"/><text class="wl" x="${x.m[0]}" y="${x.m[1]}" dy=".35em">${t}</text>` : '') + `<path class="hit" data-e="${i}" d="${x.d}"/>`; }).join('')
      + Object.entries(g.v).map(([a, p]) => `<g class="v" data-v="${esc(a)}"><circle cx="${p[0]}" cy="${p[1]}" r="24" fill="transparent"/><circle class="n ${V[a] || ''}" cx="${p[0]}" cy="${p[1]}" r="17"/><text class="nt ${V[a] || ''}" x="${p[0]}" y="${p[1]}" dy=".35em">${esc(a)}</text>${L[a] != null ? `<text class="lb" x="${p[0]}" y="${p[1] + ((st.below || '').includes(a) ? 35 : -23)}">${L[a]}</text>` : ''}</g>`).join('') + '</svg>';
  }
  return { hamPath, count, draw, esc, names, w, fmt, other, inc, deg, odd, total, best, connected, dijkstra, postman, hamiltons, salesman, kruskal, eulerSteps, hamiltonSteps, eulerRoute };
})();
if (typeof module !== 'undefined') module.exports = G;
