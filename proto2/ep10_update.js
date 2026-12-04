  // --- tập 10: đèn viền chạy, màn máy nhấp nháy, bàn tay trong ô cửa, sơ đồ ba cửa hàng ---
  if (sh.set === 'pho') { LEDS.forEach((s, i) => { const on = (Math.floor(t * 8) + i) % 4 !== 0; s.visible = on; }); NIGHTCLOUD.forEach((c, i) => { c.position.x = [-20, 14][i] + t * 0.2; }); }
  if (sh.set === 'tiem') MACH.forEach((m, i) => { const k = 1.15 + 0.25 * Math.max(0, Math.sin(t * (5 + i % 4) + i * 1.7)) + (ST.jackpot ? 0.4 * Math.max(0, Math.sin(t * 20 + i)) : 0); m.material.color.setScalar(k); });
  TRI.visible = !!ST.tri; if (ST.tri) TRI.children.forEach((c) => { const k = c.name.startsWith('tri') ? clamp01((ST.tri - Number(c.name[3]) * 0.6) / 0.3) : clamp01((ST.tri - 1.6 - Number(c.name[3]) * 0.4) / 0.3); c.material.opacity = k; c.scale.setScalar(0.6 + 0.4 * easeBack(k)); });
  HAND10.visible = ST.hand != null; if (ST.hand != null) { HAND10.position.x = 2.9 - 0.55 * ST.hand; HAND10.children.forEach((c) => { if (c.name === 'bill') c.visible = !!ST.handCash; }); }
  TOKS.forEach((m, i) => { if (ST.toks) { const [x, y, z] = ST.toks; m.position.set(x + i * 0.05, y + i * 0.03, z + (i - 1) * 0.1); } else m.position.y = -5; });
