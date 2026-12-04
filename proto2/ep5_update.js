  // --- làng ban ngày (tập 5) ---
  if (sh.set === 'lang') {
    RICE_U.uT.value = t; RICE_U.uCam.value.copy(camera.position); RICE_U.uEat.value = 0;
    bladeM.userData.u.uTint.value.set(RICE_TINT[1][0]); earM.userData.u.uTint.value.set(RICE_TINT[1][1]); earM.userData.u.uEar.value = 0.55;
    grainP.visible = grainS.visible = true; SACKS.visible = true;
    WINS.forEach((m) => m.color.setRGB(0.2, 0.25, 0.31));
    PALMS.forEach((p, i) => p.leaves.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.5 + i + j) * 0.05; }));
    // ấm nước: KET = 0 trên bếp, 1 = đổ dưới sân (kèm vũng nước + hơi nóng), 2 = đổ nhưng đã nguội
    KET_ON.visible = !KET; KET_DN.visible = PUD.visible = !!KET;
    STEAM.forEach((s, i) => { const src = STEAM_AT[KET ? 0 : 1], u = (t * 0.45 + i / STEAM.length) % 1, a = i * 2.4;
      s.position.set(src[0] + Math.cos(a) * (KET ? 0.42 : 0.05) + Math.sin(t + i) * 0.08 * u, src[1] + u * (KET ? 1.5 : 1.0), src[2] + Math.sin(a) * (KET ? 0.3 : 0.05));
      s.scale.setScalar((KET ? 0.3 : 0.28) + u * (KET ? 0.4 : 0.6)); s.material.opacity = (KET ? 0.3 : 0.35) * Math.sin(u * Math.PI) * (KET === 2 ? 0 : 1); });
    // giọt nước ở vòi
    const tw = new THREE.Vector3(camera.position.x - TAPW.x, 0, camera.position.z - TAPW.z).normalize();
    DROPS.forEach((s, i) => { const u = (t * 1.7 + i / DROPS.length) % 1, sp = i % 3 === 0, a = i * 2.1;
      if (sp) { const v = (t * 2.3 + i * 0.37) % 1; s.position.set(TAPW.x + tw.x * 0.3 + Math.cos(a) * 0.3 * v, TAPW.y - 1.2 + 0.3 * Math.sin(v * Math.PI), TAPW.z + tw.z * 0.3 + Math.sin(a) * 0.3 * v); s.scale.setScalar(0.09); s.material.opacity = TAPON ? 0.9 * (1 - v) : 0; }
      else { s.position.set(TAPW.x + tw.x * 0.22 + Math.sin(i * 5.1) * 0.012, TAPW.y - 0.1 - u * 1.12, TAPW.z + tw.z * 0.22); s.scale.set(0.06, 0.16, 1); s.material.opacity = TAPON ? 0.85 : 0; } });
  }
  fxDraw(t, lt, sh);
