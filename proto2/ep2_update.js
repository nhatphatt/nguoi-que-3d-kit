  // --- làng biển ---
  if (sh.set === 'bai') {
    const night = M.lamp > 0, storm = sh.mood === 'storm', gone = smooth(GROW * 8);
    SEEDS.forEach((sd, i) => {
      let s, hole = 0;
      if (sd.right) s = RSEED > sd.rk ? easeBack(clamp01((RSEED - sd.rk) * 10)) : 0;
      else { s = SEED >= sd.ord ? 1 : 0; if (sd.pull && PULL > sd.pk) { hole = s; s = 0; } if (i === 0 && HERO >= 0) { s = HERO; hole = HERO > 0 ? 0 : hole; } s *= 1 - gone; hole *= 1 - gone; }
      if (i && Math.hypot(sd.x - camera.position.x, sd.z - camera.position.z) < 2.2) s = 0;   // không để cây con che sát ống kính
      const y = land(sd.x, sd.z);
      DUM.position.set(sd.x, y - 0.02, sd.z); DUM.rotation.set(0, sd.ry, Math.sin(t * (storm ? 7 : 1.6) + sd.ry) * (storm ? 0.2 : 0.04)); DUM.scale.setScalar(Math.max(0.0001, s) * sd.sc); DUM.updateMatrix(); stemI.setMatrixAt(i, DUM.matrix); leafI.setMatrixAt(i, DUM.matrix);
      DUM.position.y = y + 0.014; DUM.rotation.set(0, 0, 0); DUM.scale.setScalar(Math.max(0.0001, hole)); DUM.updateMatrix(); holeI.setMatrixAt(i, DUM.matrix);
    });
    stemI.instanceMatrix.needsUpdate = leafI.instanceMatrix.needsUpdate = holeI.instanceMatrix.needsUpdate = true;
    TREES.forEach((tr) => { const k = smooth(clamp01(GROW * 1.6 - tr.d * 0.6)); tr.g.visible = k > 0.01; tr.g.scale.setScalar(Math.max(0.001, tr.sc * k)); const a = M.wave; tr.g.rotation.z = Math.sin(t * (1.2 + a * 0.5) + tr.ph) * 0.012 * a; tr.lf.rotation.x = Math.sin(t * (1.6 + a * 0.6) + tr.ph * 2) * 0.016 * a; });
    WRM.forEach((m, i) => { const w = WR[i]; m.visible = !!w && w[0] < 70 && w[0] > -46; if (m.visible) { m.position.z = w[0]; m.scale.set(1, w[1], 1.15); } });
    WLM.forEach((m, i) => { const w = WL[i]; m.visible = !!w && w[0] < 70 && w[1] > 0.12; if (m.visible) { m.position.z = w[0]; m.scale.set(1, w[1], 0.6 + 0.55 * w[1] / 4.6); } });
    const fk = WRECK ? 1 : smooth(FLOOD);
    flood.visible = FLOOD > 0 && !WRECK; flood.position.y = lerp(0.5, LY + 0.85, smooth(FLOOD));
    PONDS.visible = !WRECK && FLOOD < 0.85; mudR.visible = DEBR.visible = !!WRECK;
    houseG.rotation.z = 0.36 * fk; houseG.rotation.x = -0.12 * fk; houseG.position.y = LY - 0.85 * fk;
    film.visible = RIP > 0; RINGS.forEach((r, i) => { const a = (t * 0.9 + i / 5) % 1; r.visible = RIP > 0; r.scale.setScalar(0.1 + a * 0.75); r.material.opacity = (1 - a) * 0.55; });
    hmLamp.visible = HML > 0; hmL.intensity = HML > 0 ? 26 * (0.9 + 0.1 * Math.sin(t * 12)) : 0;
    lampA.lm.color.setRGB(...(night ? [3.4, 2.1, 0.8] : [0.5, 0.42, 0.25])); lampAL.intensity = night ? 24 * (0.92 + 0.08 * Math.sin(t * 11)) : 0;
    hutL.win.color.setRGB(...(night ? [2.6, 1.7, 0.6] : [0.2, 0.25, 0.31])); hutR.win.color.setRGB(...(night && !storm ? [2.6, 1.7, 0.6] : [0.2, 0.22, 0.28]));
    HUTS.forEach((h, i) => h.win.color.setRGB(...(night && i % 3 !== 1 ? [2.4, 1.6, 0.6] : [0.2, 0.25, 0.31])));
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * (1.3 + M.wave * 0.6) + i + j) * 0.05 * M.wave; }));
  }
  // --- bảng mặt cắt ---
  if (sh.set === 'cut') {
    const hgt = 2.3 * Math.pow(0.7, Math.max(0, (7.2 - CWX) / 2.4));
    cwave.visible = CWX < 11.5; cwave.position.x = CWX; cwave.scale.set(1, Math.max(0.05, hgt), 0.5);
    ARW.forEach((a, i) => { const k = clamp01((CTX[i] + 1.4 - CWX) / 0.5); a.visible = k > 0; a.scale.setScalar(Math.max(0.001, easeBack(k))); a.position.y = 4.3 + Math.sin(t * 4 + i) * 0.05; });
    [lblRoot, lblPow, lblEnd].forEach((l, i) => { l.visible = CL[i] > 0; l.scale.setScalar(Math.max(0.001, easeBack(CL[i]))); l.quaternion.copy(camera.quaternion); });
  }
