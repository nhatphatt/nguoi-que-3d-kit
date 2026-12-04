  // --- làng + cánh đồng ---
  if (sh.set === 'lang') {
    const night = M.lamp > 0;
    RICE_U.uT.value = t; RICE_U.uCam.value.copy(camera.position); RICE_U.uEat.value = EAT; const tint = RICE_TINT[RICE ? 1 : 0];
    bladeM.userData.u.uTint.value.set(tint[0]); earM.userData.u.uTint.value.set(tint[1]); earM.userData.u.uEar.value = RICE ? 0.55 : 1;
    grainP.visible = grainS.visible = GRAIN > 0.02; grainP.scale.y = Math.max(0.01, GRAIN); grainP.position.y = 0.94 + 1.28 * GRAIN; grainS.scale.set(1, 0.34 * GRAIN + 0.02, 0.5);
    SACKS.visible = GRAIN > 0.3;
    FEASTG.visible = !!FEAST; FLIGHTS.forEach((l, i) => { l.intensity = FEAST ? 20 * (0.9 + 0.1 * Math.sin(t * 9 + i * 2)) : 0; });
    WINS.forEach((m, i) => m.color.setRGB(...(night && i % 3 !== 1 ? [2.4, 1.6, 0.6] : [0.2, 0.25, 0.31])));
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.5 + i + j) * 0.05; }));
    // đàn chim sẻ
    const cg = [0.4, 1.6, 2.2];   // điểm thả chim (cảnh kết)
    for (let i = 0; i < NB; i++) {
      const h1 = hash(i, 1), h2 = hash(i, 2), h3 = hash(i, 3);
      let gp = BM === 'field' ? FPERCH[i] : BM === 'release' ? cg : PERCH[i % PERCH.length], k = 0, vis = BM !== 'none';
      const air = (tt) => { const sp = 0.55 + h1 * 0.5, a = tt * sp + h2 * 6.283, R = 5 + h3 * 9; return [2 + Math.cos(a) * R + Math.sin(tt * 0.9 + i) * 1.5, (7.5 + h1 * 6 + Math.sin(tt * 1.3 + i * 0.7) * 1.6) * (BM === 'air' ? 1 - 0.55 * BK : 1), 5 + Math.sin(a) * R * 0.8 + Math.cos(tt * 0.7 + i) * 1.5]; };
      if (BM === 'air') { k = 1; if (BK > 0.3 && i % 3) vis = false; } else if (BM === 'rise') k = smooth(BK * 1.4 - h2 * 0.4); else if (BM === 'release') { k = smooth((BK * 1.5 - h2 * 0.5) / 0.6); vis = k > 0.01; }
      else if (BM === 'roof' && i % 9 === 0) k = 0.5 + 0.5 * Math.sin(t * 0.5 + i);
      else if (BM === 'field' && i % 6 === 0) k = 0.12 * Math.max(0, Math.sin(t * 1.4 + i));
      const a0 = air(t), a1 = air(t + 0.06), fly = k > 0.03, hop = fly ? 0 : Math.max(0, Math.sin(t * 5 + i * 1.9)) * 0.03 * (i % 3 === 0 ? 1 : 0);
      DUM.position.set(lerp(gp[0], a0[0], k), lerp(gp[1] + 0.045 * BSC + hop, a0[1], k), lerp(gp[2], a0[2], k));
      const yaw = fly ? Math.atan2(a1[0] - a0[0], a1[2] - a0[2]) : h1 * 6.283 + Math.sin(t * 0.7 + i) * 0.5, peck = fly ? -0.1 : 0.5 * Math.max(0, Math.sin(t * 6 + i * 2.3)) * (BM === 'field' ? 1 : 0.4);
      DUM.rotation.set(peck, yaw, 0, 'YXZ'); DUM.scale.setScalar(vis ? BSC : 0.0001); DUM.updateMatrix(); birdI.setMatrixAt(i, DUM.matrix);
      const fl = fly ? Math.sin(t * 26 + i * 1.7) * 0.95 : -1.25;
      [wingIL, wingIR].forEach((w, s) => { const sg = s ? 1 : -1; DUM.rotation.set(peck, yaw, sg * fl, 'YXZ'); DUM.scale.set(sg * BSC * (vis && fly ? 1 : 0.0001), BSC, BSC); DUM.updateMatrix(); w.setMatrixAt(i, DUM.matrix); });
    }
    birdI.instanceMatrix.needsUpdate = wingIL.instanceMatrix.needsUpdate = wingIR.instanceMatrix.needsUpdate = true;
    // châu chấu
    locI.visible = LM !== 'none';
    if (locI.visible) { for (let i = 0; i < NL; i++) { const h1 = hash(i, 41), h2 = hash(i, 42), h3 = hash(i, 43); let x, y, z, s = 1.7;
        if (LM === 'cloud') { const zc = lerp(150, 18, LK); x = (h1 - 0.5) * 110 + Math.sin(t * 1.7 + i) * 2; y = 2.5 + h2 * h2 * 26 + Math.sin(t * 2.3 + i * 0.6) * 1.2; z = zc + (h3 - 0.5) * 60 + Math.cos(t * 1.9 + i) * 2; s = 4.5; }
        else { const jump = Math.abs(Math.sin(t * (2.5 + h3 * 3) + i)); x = (h1 - 0.5) * 64 + Math.sin(t * 0.8 + i) * 0.6; z = 1.2 + h2 * 45; y = (i % 3 ? 0.45 + jump * (0.3 + h3 * 2.2) : 0.5 + h3 * 0.2); if (i % 16 === 0) { x = HSPOT[0] + (h1 - 0.5) * 3; z = HSPOT[2] - h2 * 2.5; y = 0.5 + h3 * 0.45 + jump * 0.1; s = 1; } }
        if (Math.hypot(x - camera.position.x, z - camera.position.z) < 1.3) s = 0.0001;
        DUM.position.set(x, y, z); DUM.rotation.set(Math.sin(t * 3 + i) * 0.5, h1 * 6.283 + t * (LM === 'cloud' ? 0 : 0.6), 0); DUM.scale.setScalar(s); DUM.updateMatrix(); locI.setMatrixAt(i, DUM.matrix); }
      locI.instanceMatrix.needsUpdate = true; }
    // nhân vật cận
    heroB.visible = !!HB; if (HB) { heroB.scale.setScalar(HB.s || 1); hbWings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (HB.flap ? -0.9 - HB.flap : 0); w.scale.x = HB.flap ? 4.5 : 1; }); heroB.position.set(...HB.p); heroB.rotation.set(0.25 * HB.peck, HB.ry, 0, 'YXZ'); hbHead.rotation.set(0.7 * HB.peck, 0.3 * Math.sin(t * 2.2), 0); }
    FEATH.forEach((f, i) => { f.visible = !!FE; if (FE) { const h1 = hash(i, 61), h2 = hash(i, 62), h3 = hash(i, 63); f.position.set(FE.c[0] + (h1 - 0.5) * 1.5 + Math.sin(FE.lt * 1.6 + i) * 0.14, Math.max(0.5, FE.c[1] + 0.9 + h2 * 1.5 - FE.lt * 0.6), FE.c[2] + (h3 - 0.5) * 1.3); f.rotation.set(Math.sin(FE.lt * 2.1 + i) * 0.7, i * 1.3, Math.sin(FE.lt * 1.7 + i * 2) * 0.9); } });
    ABAC.visible = !!AB;
    heroL.visible = !!HL; if (HL) { heroL.position.set(...HL.p); heroL.rotation.set(HL.rx || 0, HL.ry, 0, 'YXZ'); hlLegs.forEach((l, i) => { l.rotation.x = 0.08 * Math.sin(t * 9 + i); }); }
  }
