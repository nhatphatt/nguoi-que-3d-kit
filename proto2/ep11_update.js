  // --- tập 11: sông gợn + váng trôi, khí hôi bốc lên, khói ống khói bay, ống xả chảy, rèm tẩm vôi ---
  if (sh.set === 'song') { RIVERTEX.offset.set(t * 0.006, t * 0.01); const sk = ST.stink ?? 0.55;
    if (globalThis.RIVERGEO) { const a = RIVERGEO.attributes.position.array; for (let k = 0; k < a.length; k += 3) { const x = RIVER0[k], y = RIVER0[k + 1]; a[k + 2] = 0.12 * Math.sin(x * 0.35 + t * 1.6) + 0.08 * Math.sin(y * 0.5 - t * 1.1 + x * 0.1); } RIVERGEO.attributes.position.needsUpdate = true; RIVERGEO.computeVertexNormals(); }
    STEAMER.position.x = -60 + ((t * 1.2) % 140); (globalThis.BUOYS || []).forEach((b, i) => { b.rotation.z = 0.12 * Math.sin(t * 1.5 + i); b.position.y = -2.3 + 0.08 * Math.sin(t * 1.3 + i); });
    FUMES.forEach((f, i) => { const [x0, z0, ph] = f.userData.base, u = ((t * 0.18 + ph * 0.1) % 1 + 1) % 1; f.position.set(x0 + Math.sin(t * 0.6 + ph) * 1.5, -1.6 + u * 7, z0); f.scale.set(4 + u * 5, 2 + u * 4, 1); f.material.opacity = sk * 0.5 * Math.sin(u * Math.PI); });
    OUTFALL.forEach((s, i) => { s.scale.set(1 + 0.08 * Math.sin(t * 9 + i), 1, 1); s.visible = (ST.outfall ?? 1) > 0; }); }
  SMOKES.forEach((s) => { const [x0, y0, ph] = s.userData.base; if (s.userData.stack) { s.position.x = s.userData.stack.position.x + x0 + ((t * 0.8 + ph) % 6); s.position.y = y0 - 2.2 + ((t * 0.6 + ph) % 4); return; } s.position.x = x0 + Math.sin(t * 0.2 + ph) * 2 + t * 0.3; s.position.y = y0 + ((t * 0.4 + ph) % 4); });
  if (sh.set === 'cong' && globalThis.FLYW) FLYW.rotation.z = t * 2.4;
  if (sh.set === 'hop') CURT.forEach((c) => { c.material.color.set(ST.limeCurt ? '#e8e4cc' : '#7a1f2a'); c.rotation.z = 0.02 * Math.sin(t * 0.8 + c.position.z); });
  ACT.visible = !!ST.act; if (ST.act) ACT.scale.setScalar(Math.min(1, ST.act * 4));
  GERMS.forEach((g, i) => { if (!ST.germs) { g.material.opacity = 0; return; } const u = ((t * 0.5 + i / 8) % 1); g.position.set(3.4 + Math.sin(i * 2.1 + t) * 0.9, 1.6 + u * 3.0, 5.4 + Math.cos(i * 1.3) * 0.5); g.scale.setScalar(0.45 + 0.2 * Math.sin(t * 3 + i)); g.material.opacity = Math.min(1, ST.germs * 3) * Math.sin(u * Math.PI); });
  LIME.forEach((p, i) => { if (!ST.lime) { p.material.opacity = 0; return; } const u = ((t * 0.9 + i / 14) % 1); p.position.set(-6.6 + i * 0.12, -1.2 - u * 1.6, -8.4 + u * 1.2); p.scale.setScalar(0.6 + u * 1.8); p.material.opacity = 0.85 * (1 - u); });
  MIAS.forEach((m, i) => { if (!ST.mias) { m.material.opacity = 0; return; } const ph = m.userData.ph; m.position.set(-20 + ((t * 1.4 + i * 3.1 + ph) % 40), 1.5 + (i % 4) * 0.8 + Math.sin(t + ph) * 0.4, -1 + (i % 5) * 2.2); m.scale.set(5, 2.6, 1); m.material.opacity = ST.mias * 0.35; });
  LIMEBOAT.visible = !!ST.boat; if (ST.boat) { LIMEBOAT.position.y = -2.2 + 0.06 * Math.sin(t * 1.4); LIMEBOAT.rotation.z = 0.04 * Math.sin(t * 1.1); }
  STINKICON.material.opacity = 0; SUNICON.material.opacity = 0;
