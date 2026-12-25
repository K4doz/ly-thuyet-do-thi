// Soạn lời giải từ thuật toán, dùng chung cho trang web và file PDF.
const SOL = (() => {
  const f = G.fmt, tb = (h, r) => `<table><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('')}</table>`;
  const nm = (g, i) => g.e[i][0] + g.e[i][1], u = x => x.u ? ' ' + x.u : '';
  function grid() {
    const bad = new Set(['4,2-4,3', '4,3-4,4', '3,3-4,3', '4,3-5,3', '6,1-6,2']), W = {}; const rows = [];
    for (let y = 0; y < 6; y++) { const r = []; for (let x = 0; x < 10; x++) { W[x + ',' + y] = x + y ? [[x - 1, y], [x, y - 1]].reduce((s, a) => s + (bad.has(a + '-' + [x, y]) ? 0 : W[a] || 0), 0) : 1; r.push(W[x + ',' + y]); } rows.push(r); }
    return `<div class="scroll"><table class="gr">${rows.map((r, y) => `<tr>${r.map((v, x) => `<td${y === 5 && x === 9 ? ' style="font-weight:800"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</table></div>`;
  }
  function fig(x, st) {
    if (x.g) return G.draw(x.g, st);
    const L = [];
    if (x.pic === 'grid') {
      const s = 46, X = i => 34 + i * s, Y = i => 40 + i * s;
      L.push(`<rect class="mud" x="${X(3)}" y="${Y(2)}" width="${2 * s}" height="${2 * s}"/><rect class="mud" x="${X(5)}" y="${Y(1)}" width="${2 * s}" height="${s}"/>`);
      for (let i = 0; i < 10; i++) L.push(`<path class="g" d="M${X(i)} ${Y(0)}V${Y(5)}"/>`); for (let i = 0; i < 6; i++) L.push(`<path class="g" d="M${X(0)} ${Y(i)}H${X(9)}"/>`);
      L.push(`<text class="wl" x="${X(0) - 12}" y="${Y(0) - 12}">A</text><text class="wl" x="${X(9) + 12}" y="${Y(5) + 18}">B</text>`);
      return `<svg viewBox="0 0 480 310" role="img" aria-label="Lưới 9 cột 5 hàng, bãi bùn 2×2 ở cột 4–5 hàng 3–4 và 2×1 ở cột 6–7 hàng 2">${L.join('')}</svg>`;
    }
    const c = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]];
    return `<svg viewBox="0 0 480 290" role="img" aria-label="11 ô vuông">${c.map(([a, b], i) => `<rect class="cell" x="${112 + a * 64}" y="${16 + b * 64}" width="64" height="64"/><text class="wl" x="${144 + a * 64}" y="${48 + b * 64}" dy=".35em">${i + 1}</text>`).join('')}</svg>`;
  }
  function text(x) {
    let h = x.pre ? `<p>${x.pre}</p>` : ''; const g = x.g;
    if (x.sol) return x.sol.replace('@GRID@', x.pic === 'grid' ? grid() : '') + (x.note ? `<p><b>Lưu ý.</b> ${x.note}</p>` : '');
    if (x.m === 'postman') {
      const r = G.postman(g, x.s), d = G.deg(g);
      h += `<p><b>Bước 1. Tìm đỉnh bậc lẻ.</b> Bậc các đỉnh: ${Object.entries(d).map(([a, b]) => `${a} (${b})`).join(', ')}. Đỉnh bậc lẻ: ${r.T.join(', ')}.</p><p><b>Bước 2. Tổng độ dài các đường.</b> ${g.e.map(e => f(e[2])).join(' + ')} = ${f(G.total(g))}.</p>`;
      const pth = (a, b) => { const p = G.dijkstra(g, a, b); return `${p.path.join('–')} dài ${f(p.len)}`; };
      h += `<p><b>Bước 3. Phần phải đi lặp.</b> Muốn khép kín thì mọi đỉnh phải có bậc chẵn, nên phải đi lặp các đường nối những đỉnh lẻ theo từng cặp. `;
      h += r.all.length === 1 ? `Chỉ có một cặp ${r.T.join(', ')}. Đường ngắn nhất: ${pth(...r.T)}.</p>` : `Có ${r.all.length} cách ghép:</p>` + tb(['Cách ghép', 'Đường ngắn nhất từng cặp', 'Đi thêm'], r.all.map(y => [y.p.map(q => q.join('–')).join(' và '), y.p.map(q => pth(...q)).join('; '), f(y.c)]));
      h += `<p><b>Kết luận.</b> ${f(G.total(g))} + ${f(r.all[0].c)} = <b>${f(r.len)}${u(x)}</b>. Một lộ trình: ${r.route.join(' → ')}.</p>`;
    } else if (x.m === 'salesman') {
      const r = G.salesman(g, x.s), show = r.all.slice(0, 12), n = G.names(g).length;
      h += `<p>Cần tìm chu trình Hamilton có tổng nhỏ nhất. Chu trình khép kín nên có thể coi xuất phát từ ${x.s}. ${g.e.length === n * (n - 1) / 2 ? `Đồ thị đầy đủ ${n} đỉnh có (${n} − 1)!/2 = ${r.all.length} chu trình` : `Chỉ đi theo các cạnh có trong hình, ta được ${r.all.length} chu trình`} (không tính chiều ngược):</p>`;
      h += tb(['Chu trình', 'Tổng'], show.map((y, i) => [y.V.join('–'), `${y.E.map(j => f(g.e[j][2])).join(' + ')} = ${i ? f(y.c) : `<b>${f(y.c)}</b>`}`]));
      h += `<p>Giá trị nhỏ nhất là <b>${f(r.len)}${x.post || x.slug.includes('long-an') ? '' : u(x)}</b>, đi theo ${r.route.join(' → ')}.</p>`;
      if (x.slug.includes('long-an')) h += `<p>Số tiền thấp nhất: ${r.len} × 15 000 = <b>${(r.len * 15)} 000 đồng</b>.</p>`;
    } else if (x.m === 'hampath') {
      const r = G.hamPath(g, x.s), show = r.all.slice(0, 8);
      h += `<p>Cần tìm đường đi Hamilton ngắn nhất bắt đầu từ ${x.s}, không quay về. Có ${r.all.length} thứ tự đi được. Bảng ghi ${show.length} thứ tự ngắn nhất:</p>` + tb(['Thứ tự', 'Tổng'], show.map((y, i) => [y.V.join('–'), `${y.E.map(j => f(g.e[j][2])).join(' + ')} = ${i ? f(y.c) : `<b>${f(y.c)}</b>`}`])) + `<p>Ngắn nhất: ${r.route.join(' → ')}, dài <b>${f(r.len)}${u(x)}</b>.</p>`;
    } else if (x.m === 'path') {
      const r = G.dijkstra(g, x.s, x.t), n = G.names(g).filter(a => a !== x.s), st = r.steps.slice(1, -1);
      let fixed = new Set([x.s]);
      h += `<p>Dùng thuật toán Dijkstra từ ${x.s}. Mỗi dòng cố định đỉnh có nhãn nhỏ nhất rồi cập nhật các đỉnh kề. Nhãn in đậm là nhãn vừa cố định, dấu – là đỉnh đã xong.</p>`;
      const rows = [], prevL = [r.steps[0], ...st]; st.forEach((s, k) => { const cur = Object.keys(s.V).find(a => s.V[a] === 'cur'), before = prevL[k].L; rows.push([cur, ...n.map(a => a === cur ? `<b>${before[a]}</b>` : fixed.has(a) ? '–' : s.L[a])]); fixed.add(cur); });
      h += `<div class="scroll">${tb(['Cố định', ...n], rows)}</div><p>Lần ngược từ ${x.t}: ${r.path.join(' → ')}, tổng ${r.E.map(i => f(g.e[i][2])).join(' + ')} = <b>${f(r.len)}${x.post ? '' : u(x)}</b>.</p>`;
    } else if (x.m === 'count') {
      const r = G.count(g, x.s, x.t);
      h += `<p>Gọi số ghi ở mỗi đỉnh là số cách đi từ ${x.s} đến đỉnh đó. Số này bằng tổng các số ở những đỉnh có mũi tên đi vào nó.</p><ul>${r.steps.slice(1, -1).map(s => `<li>${s.t}</li>`).join('')}</ul><p>Vậy có <b>${r.len}</b> đường đi hợp lệ.</p>`;
    }
    if (x.post) h += `<p>${x.post}</p>`; if (x.note) h += `<p><b>Lưu ý.</b> ${x.note}</p>`;
    return h;
  }
  const status = x => x.key ? `Đáp án công bố: ${x.key}.` : 'File đề không kèm đáp án. Đáp số do người soạn tự giải và kiểm tra bằng chương trình.';
  return { text, fig, status };
})();
if (typeof module !== 'undefined') module.exports = SOL;
