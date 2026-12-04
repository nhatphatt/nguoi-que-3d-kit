  // --- hẻm núi + đường ray (tập 6) ---
  if (sh.set === 'ray') {
    // bóng nắng đi theo máy quay (hai bờ vực cách nhau 128 đơn vị)
    { const fw = camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize(); sun.target.position.set(camera.position.x + fw.x * 12, camera.position.x < -60 ? RYB : 0, camera.position.z + fw.z * 12); sun.position.copy(sun.target.position).addScaledVector(sdir, 60); sun.target.updateMatrixWorld(); }
    FLAGS.forEach((f, i) => { f.rotation.y = 0.35 * Math.sin(t * 5 + i * 1.7) + 0.15 * Math.sin(t * 11 + i); });
    if (GAPW !== LASTG) { setGap(GAPW); LASTG = GAPW; }
    const bkv = BUCK + (HEAT > 0 && BUCK < 0.02 ? 0.014 * HEAT * Math.sin(t * 47) : 0); if (bkv !== LASTB) { setBuck(bkv); LASTB = bkv; }
    RIVRAILM.emissiveIntensity = HEAT * 0.5;
    setTrain(RT, RTZ, -1); setTrain(OT, OTZ, 1);
    const chY = RY + RAILH + 5.65 * TSC;
    SMOKE.forEach((s, i) => { const u = (t * 0.3 + i / SMOKE.length) % 1; s.position.set(RX + u * 2, RYB + chY + u * (10 + 6 * (1 - Math.min(1, Math.abs(RTV) / 20))), RTZ - 3.65 * TSC + u * Math.abs(RTV) * 0.9); s.scale.setScalar(1.3 + u * 7); s.material.opacity = 0.75 * (1 - u) * Math.min(1, u * 8); });
    SMOKE2.forEach((s, i) => { const u = (t * 0.3 + i / SMOKE2.length) % 1; s.position.set(u * 1.5, chY + u * (10 + 6 * (1 - Math.min(1, Math.abs(OTV) / 20))), OTZ + 3.65 * TSC - u * Math.abs(OTV) * 0.9); s.scale.setScalar(1.3 + u * 7); s.material.opacity = 0.75 * (1 - u) * Math.min(1, u * 8); });
    const cx = camera.position.x, cz = camera.position.z, gy = cx < -60 ? RYB : 0;
    DUST.forEach((s, i) => { const u = (t * 0.05 + hash(i, 61)) % 1; s.position.set(cx + (hash(i, 62) - 0.5) * 10 + Math.sin(t * 0.4 + i) * 0.4, gy + 0.3 + hash(i, 63) * 3.4 + Math.sin(t * 0.6 + i * 2) * 0.15, cz + 6 - u * 16); s.scale.setScalar(0.05 + hash(i, 64) * 0.09); s.material.opacity = 0.3 * Math.sin(u * Math.PI); });
    ANGER.forEach((s, i) => { if (!ANG) { s.material.opacity = 0; return; } const u = (t * 1.5 + i / ANGER.length) % 1, sd = i % 2 ? 1 : -1; s.position.set(ANG.x + sd * (0.62 + u * 0.5), ANG.y + 0.1 + u * 0.75, ANG.z + 0.02); s.scale.setScalar(0.16 + u * 0.4); s.material.opacity = 0.9 * ANG.k * (1 - u); });
    SAWD.forEach((s, i) => { const u = (t * 3.2 + i / SAWD.length) % 1, a = i * 2.4; s.position.set(GAUGE + Math.cos(a) * 0.3 * u, RY + RAILH + 0.03 + 0.34 * Math.sin(u * Math.PI) * (0.5 + hash(i, 71)), 0.02 + Math.sin(a) * 0.3 * u); s.scale.setScalar(0.05); s.material.opacity = SAWK ? 0.95 * (1 - u) : 0; });
    // tia lửa: bánh tàu mình lăn qua khe (z = 0), hàn ray (ST.weld), tàu bên kia phanh gấp (ST.brake)
    let ns = 0; const sparkAt = (x, y, z, k, seed, spread = 0.3, up = 0.3) => { for (let j = 0; j < 4 && ns < SPARK.length; j++, ns++) { const s = SPARK[ns], a = (seed + j) * 2.4, u = 1 - k; s.position.set(x + Math.cos(a) * spread * u, y + up * Math.sin(u * Math.PI) * (0.4 + hash(seed + j, 73)), z + Math.sin(a) * spread * u); s.scale.setScalar(0.07 * (0.6 + k)); s.material.opacity = 0.95 * k; } };
    if (GAPW > 0.004) WJ.forEach((a, i) => { const d = (OTZ - a) / Math.max(1, Math.abs(OTV)); if (d > 0 && d < 0.13) sparkAt(GAUGE, RY + RAILH + 0.02, 0, 1 - d / 0.13, i * 7); });
    if (ST.weld) for (let j = 0; j < 5; j++) { const u = (t * 5.3 + j / 5) % 1; sparkAt(GAUGE, RY + RAILH + 0.03, 0, (1 - u) * ST.weld, j * 13 + Math.floor(t * 5.3 + j / 5) * 5, 0.55, 0.6); }
    if (ST.brake) WJ.slice(2, 5).forEach((a, i) => { const u = (t * 6 + i / 3) % 1; [-1, 1].forEach((sd) => sparkAt(RX + sd * GAUGE, RYB + RY + RAILH + 0.04, RTZ + a + u * 0.6, (1 - u) * ST.brake, i * 9 + sd * 3 + Math.floor(t * 6 + i / 3), 0.25, 0.25)); });
    for (; ns < SPARK.length; ns++) SPARK[ns].material.opacity = 0;
    // hơi nóng lung linh trên ray bên kia
    HAZE.forEach((s, i) => { const u = (t * 0.35 + i / HAZE.length) % 1; s.position.set(RX + (i % 2 ? 1 : -1) * GAUGE + Math.sin(t * 2 + i) * 0.1, RYB + RY + RAILH + 0.1 + u * 1.4, BZC - 22 + (i / HAZE.length) * 44); s.scale.set(0.9 + u * 1.2, 0.5 + u * 1.5, 1); s.material.opacity = 0.2 * HEAT * Math.sin(u * Math.PI); });
    // bàn thí nghiệm
    if (DEM) setDemo(DEM.len, DEM.bow, DEM.hot, DEM.blocked); else if (LASTD) setDemo(1, 0, 0, false); LASTD = !!DEM;
    FLAME.forEach((s, i) => { const u = (t * 2.2 + i / FLAME.length) % 1; s.position.set(DEMO.position.x + (hash(i, 81) - 0.5) * 0.34, 0.2 + u * 0.55, DEMO.position.z + (hash(i, 82) - 0.5) * 1.5); s.scale.set(0.2 * (1 - u * 0.5), 0.42 * (1 - u * 0.4), 1); s.material.color.set(u < 0.5 ? '#ffd24a' : '#ff6a1a'); s.material.opacity = DEM ? 0.9 * (1 - u) * (DEM.fire ?? 1) : 0; });
    // đạo cụ ở mối nối
    const vis = (m, k) => { m.visible = k > 0.01; if (m.visible) m.scale.setScalar(easeBack(k)); };
    COIN.visible = ST.coin !== undefined; if (COIN.visible) { COIN.position.set(GAUGE + (ST.coinX || 0), RY + RAILH + ST.coin, 0); COIN.rotation.z = ST.coinR || 0; }
    PAPER.visible = ST.paper !== undefined; if (PAPER.visible) { PAPER.position.set(GAUGE, RY + RAILH + ST.paper, 0); PAPER.rotation.z = 0.12 * Math.sin(t * 3) * Math.max(0, ST.paper - 0.12) * 3; }
    vis(B12, ST.b12 || 0); vis(B40, ST.b40 || 0); vis(B6, ST.b6 || 0); vis(THERM, ST.therm || 0); MERC.scale.y = 0.12 + 0.95 * (ST.merc || 0); MERC.position.y = 0.45 + MERC.scale.y / 2;
    const pulse = 0.5 + 0.5 * Math.sin(t * 9);
    ARW.forEach((a, i) => { const inK = i < 2 ? (ST.arrIn || 0) : 0, outK = i >= 2 ? (ST.arrOut || 0) : 0, k = inK || outK; a.visible = k > 0.01; if (!a.visible) return; const sd = i % 2 ? 1 : -1, zc = i < 2 ? 0 : (ST.arrZ ?? 0), d = i < 2 ? 0.46 - 0.12 * pulse : (ST.arrS < 1 && ST.arrZ > 0 ? 1.75 : 1.0) + 0.16 * pulse; a.position.set(i < 2 ? GAUGE : (ST.arrX ?? GAUGE), (ST.arrY ?? RY + RAILH + 0.2), zc + sd * d); a.rotation.y = (i < 2 ? (sd > 0 ? Math.PI : 0) : (sd > 0 ? 0 : Math.PI)); a.scale.setScalar(easeBack(k) * (ST.arrS || 1)); });
    WELD.visible = (ST.bead || 0) > 0.01; if (WELD.visible) { WELD.scale.set(1, 1, Math.max(0.05, GAPW / 0.1 + 0.25)); WELD.material.color.setRGB(1.6 + 2.4 * (ST.weld || 0), 0.75 + 1.4 * (ST.weld || 0), 0.3 + 0.6 * (ST.weld || 0)); }
    TENS.visible = (ST.tens || 0) > 0.01; if (TENS.visible) { TENS.scale.set(1, 1, 1 + 0.16 * (ST.tensK || 0)); }
  }
