(W0) => { // chữ phụ đề: giọng đọc theo phiên âm, màn hình hiện tên thật và năm bằng số
  const NAME = { 'si-ca-gô': 'Chicago', 'chét-sbrâu': 'Chesbrough', 'tre-mon': 'Tremont', 'mít-xu-ri': 'Missouri' }, YEARS = [['một nghìn tám trăm sáu mươi', '1860'], ['một nghìn tám trăm năm mươi tư', '1854'], ['một nghìn chín trăm', '1900']];
  const cl = (s) => s.toLowerCase().replace(/[.,:!?]+$/, ''), out = [];
  for (let i = 0; i < W0.length; i++) { let hit = null; if (cl(W0[i].w) === 'một') for (const [p, y] of YEARS) { const n = p.split(' ').length; if (W0.slice(i, i + n).map((x) => cl(x.w)).join(' ') === p) { hit = [n, y]; break; } }
    if (hit) { out.push({ ...W0[i], w: hit[1], end: W0[i + hit[0] - 1].end }); i += hit[0] - 1; continue; }
    out.push(NAME[cl(W0[i].w)] ? { ...W0[i], w: NAME[cl(W0[i].w)] } : W0[i]); }
  return out; }
