  // --- hẻm núi + đường ray (tập 6) ---
  if (sh.set === 'ray') {
    FLAGS.forEach((f, i) => { f.rotation.y = 0.35 * Math.sin(t * 5 + i * 1.7) + 0.15 * Math.sin(t * 11 + i); });
    TRAIN.position.z = 12 - t * 9; const trav = t * 9 / 1.3; WHEELS.forEach((w) => { w.g.rotation.x = -trav / w.r; }); RODS.forEach((r) => { const a = -trav / 1.0; r.m.position.y = 1.0 - 0.42 * Math.cos(a + (r.sd > 0 ? 0 : 1.57)); r.m.position.z = (r.z ?? 1.25) + 0.42 * Math.sin(a + (r.sd > 0 ? 0 : 1.57)); });
    SMOKE.forEach((s, i) => { const u = (t * 0.22 + i / SMOKE.length) % 1; s.position.set(RIV.position.x + u * 5, RIV.position.y + 8.4 + u * 24, TRAIN.position.z - 4.7 + u * 40); s.scale.setScalar(2.2 + u * 15); s.material.opacity = 0.75 * (1 - u) * Math.min(1, u * 8); });
    DUST.forEach((s, i) => { const u = (t * 0.05 + hash(i, 61)) % 1; s.position.set((hash(i, 62) - 0.5) * 9 + Math.sin(t * 0.4 + i) * 0.4, 0.3 + hash(i, 63) * 3.4 + Math.sin(t * 0.6 + i * 2) * 0.15, 6 - u * 16); s.scale.setScalar(0.05 + hash(i, 64) * 0.09); s.material.opacity = 0.34 * Math.sin(u * Math.PI); });
    // khói tức trên đầu ông chủ
    ANGER.forEach((s, i) => { if (!ANG) { s.material.opacity = 0; return; } const u = (t * 1.5 + i / ANGER.length) % 1, sd = i % 2 ? 1 : -1; s.position.set(ANG.x + sd * (0.62 + u * 0.5), ANG.y + 0.1 + u * 0.75, ANG.z + 0.02); s.scale.setScalar(0.16 + u * 0.4); s.material.opacity = 0.9 * ANG.k * (1 - u); });
    // mạt sắt bắn ra khi cưa
    SAWD.forEach((s, i) => { const u = (t * 3.2 + i / SAWD.length) % 1, a = i * 2.4; s.position.set(GAUGE + Math.cos(a) * 0.3 * u, RY + RAILH + 0.03 + 0.34 * Math.sin(u * Math.PI) * (0.5 + hash(i, 71)), 0.02 + Math.sin(a) * 0.3 * u); s.scale.setScalar(0.05); s.material.opacity = SAWK ? 0.95 * (1 - u) : 0; });
  }
