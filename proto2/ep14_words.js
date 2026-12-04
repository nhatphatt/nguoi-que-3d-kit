(W0) => { // chữ phụ đề: giọng đọc theo phiên âm, màn hình hiện tên thật và năm bằng số
  const NAME = { 'rít': 'Reed', 'ri-chợt': 'Richards', 'sờ-cơ-run': 'Skrull' }, YEARS = [['một nghìn chín trăm sáu mươi hai', '1962'], ['một nghìn chín trăm tám mươi ba', '1983']];
  const cl = (s) => s.toLowerCase().replace(/[.,:!?]+$/, ''), tail = (s) => (s.match(/[.,:!?]+$/) || [''])[0], out = [];
  for (let i = 0; i < W0.length; i++) { let hit = null; if (cl(W0[i].w) === 'một') for (const [p, y] of YEARS) { const n = p.split(' ').length; if (W0.slice(i, i + n).map((x) => cl(x.w)).join(' ') === p) { hit = [n, y]; break; } }
    if (hit) { const z = W0[i + hit[0] - 1]; out.push({ ...W0[i], w: hit[1] + tail(z.w), end: z.end }); i += hit[0] - 1; continue; }
    out.push(NAME[cl(W0[i].w)] ? { ...W0[i], w: NAME[cl(W0[i].w)] + tail(W0[i].w) } : W0[i]); }
  return out; }
