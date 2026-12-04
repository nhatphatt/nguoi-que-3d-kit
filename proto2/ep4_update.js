  // --- làng ban đêm ---
  if (sh.set === 'lang') {
    const night = M.lamp > 0;
    RICE_U.uT.value = t; RICE_U.uCam.value.copy(camera.position); RICE_U.uEat.value = 0;
    bladeM.userData.u.uTint.value.set(RICE_TINT[1][0]); earM.userData.u.uTint.value.set(RICE_TINT[1][1]); earM.userData.u.uEar.value = 0.55;
    grainP.visible = grainS.visible = true; SACKS.visible = true;
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.5 + i + j) * 0.05; }));
    // 40 ngọn đèn nhà (LIT = số ngọn đang sáng; OFF = nhà tắt đèn riêng)
    LAMPS.forEach((L, i) => { const on = night && i < LIT && i !== OFF, f = 1 + 0.07 * Math.sin(t * 7 + i * 2.1) + 0.04 * Math.sin(t * 13 + i);
      L.core.visible = L.spr.visible = on; L.spr.scale.setScalar(3.4 * f * LS); L.spr.material.depthTest = LS <= 1; if (L.pl) L.pl.intensity = on ? 7 * f : 0; WINS[i].color.setRGB(...(on ? [2.4, 1.6, 0.6] : night ? [0.03, 0.04, 0.07] : [0.2, 0.25, 0.31])); });
    // ngọn thứ 41
    GH.visible = !!G41; ghSh.visible = !!(G41 && G41.sh);
    if (G41) { const f = 1 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7), k = G41.k ?? 1; GH.position.set(G41.p[0], G41.p[1] + 0.05 * Math.sin(t * 1.3), G41.p[2]); ghSpr.scale.setScalar((G41.s || 3.4) * f * k); ghCore.scale.setScalar(k); ghL.intensity = 9 * f * k;
      if (G41.sh) { const dx = G41.p[0] - camera.position.x, dz = G41.p[2] - camera.position.z, d = Math.hypot(dx, dz) || 1; ghSh.position.set(G41.p[0] + dx / d * 0.45 + 0.28, land(G41.p[0], G41.p[2]) + 1.9, G41.p[2] + dz / d * 0.45); ghSh.rotation.y = Math.atan2(-dx, -dz); ghSh.material.opacity = G41.sh; } }
    // đèn lồng ông mõ
    ML_G.visible = !!ML; if (ML) { const f = 1 + 0.08 * Math.sin(t * 8) + 0.05 * Math.sin(t * 15.3); if (Array.isArray(ML)) ML_G.position.set(...ML); else { const r = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), c = ML.c; ML_G.position.set(c.x + r.x * ML.s * 0.58, c.y + 1.12 * c.Hc / 2.9, c.z + r.z * ML.s * 0.58); } mlL.intensity = 10 * f; mlSpr.scale.setScalar(1.5 * f); }
    moonM.visible = moonGlow.visible = night; if (night) { const mp = new THREE.Vector3(Math.cos(MOONAZ) * 0.86, 0.5, Math.sin(MOONAZ) * 0.86).multiplyScalar(820).add(camera.position); moonM.position.copy(mp); moonGlow.position.copy(mp); }
  } else { moonM.visible = moonGlow.visible = false; }
