  // --- biển (tập 7) ---
  if (sh.set === 'bien') {
    { const fw = camera.getWorldDirection(new THREE.Vector3()); fw.y = 0; fw.normalize(); sun.target.position.set(camera.position.x + fw.x * 12, camera.position.z < -600 ? ISY : 1, camera.position.z + fw.z * 12); sun.position.copy(sun.target.position).addScaledVector(sdir, 60); sun.target.updateMatrixWorld(); }
    if (SUBI === 0) updateSea(t, camera.position.x, camera.position.z);   // lưới biển chỉ tính lại ở khung con đầu (trong 1/50 giây mặt biển gần như không đổi)
    CLOUDS.forEach((s, i) => { const u = s.userData; s.position.set(camera.position.x * 0.2 + u.x - (ST.cloudIn || 0) * 250, u.y, u.z + Math.sin(t * 0.1 + i) * 6); s.scale.setScalar(u.s); s.material.opacity = 0.92 * (ST.clouds ?? 1); });
    // bọt quanh mũi thuyền + vệt đuôi
    [S1, S2].forEach((S, si) => { const L = S.userData.len; for (let i = 0; i < 15; i++) { const s = WAKE[si * 15 + i], u = (t * 0.6 + i / 15) % 1, sd = i % 2 ? 1 : -1; _v.set(L * 0.5 - u * L * 1.3, -0.3 + 0.2 * Math.sin(u * 9), sd * (0.6 + u * 3.4)); S.localToWorld(_v); s.position.set(_v.x, seaH(_v.x, _v.z, t) + 0.15, _v.z); s.scale.setScalar(0.7 + u * 1.9); s.material.opacity = S.visible ? 0.5 * (1 - u) * (ST.wake ?? 1) : 0; } });
    // bụi nước ở đỉnh con sóng lớn
    SPRAY.forEach((s, i) => { if (!GW || !(GW.foam > 0.05)) { s.material.opacity = 0; return; } const u = (t * 1.3 + hash(i, 5)) % 1, z = camera.position.z + (hash(i, 6) - 0.5) * 70, x = GW.x - 1.5 - GW.curl * 3 - u * (2 + GW.curl * 8); s.position.set(x, gwH(GW.x) * (0.96 - u * u * GW.curl * 0.9) + AMP * 0.3 + (1 - GW.curl) * u * 2.5, z); s.scale.setScalar(1.6 + u * 3.5 + hash(i, 7) * 2); s.material.opacity = 0.75 * GW.foam * (1 - u) * (1 - oilK(x, z)); });
    // váng dầu vàng lấp lánh quanh thuyền
    { const M = globalThis.OILMOUTH, on = !!(ST.pour && M && OIL), pts = [];
      if (on) { bep.m.updateWorldMatrix(true, false); const p0 = bep.m.localToWorld(new THREE.Vector3((M.x - 750) / 1400 * bep.Hc, (840 - M.y) / 1400 * bep.Hc, 0.02)), dz = new THREE.Vector3(0, 0, 1).applyQuaternion(S1.quaternion); dz.y = 0; dz.normalize();
        const P = (u) => new THREE.Vector3(p0.x + dz.x * 3.1 * u + 0.03 * Math.sin(t * 9 + u * 14) * u, p0.y - 4.9 * u * u, p0.z + dz.z * 3.1 * u); let uE = 0.2; while (uE < 2 && P(uE).y > seaH(P(uE).x, P(uE).z, t) - 0.1) uE += 0.02;
        for (let k = 0; k <= 24; k++) pts.push(P(uE * k / 24)); }
      OILSEG.forEach((m, k) => { m.visible = on; if (!on) return; const a = pts[k], d = pts[k + 1].clone().sub(a), Ln = d.length(), r = 1 + 0.5 * k / 24 + 0.18 * Math.sin(t * 13 - k * 0.65); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, Ln * 1.06, r); m.quaternion.setFromUnitVectors(_v.set(0, 1, 0), d.normalize()); });
      // vệt dầu vàng: loang từ chỗ dòng dầu chạm nước, trôi dần về phía đuôi thuyền
      if (on) ST.oilAt = [pts[24].x, pts[24].z];
      OILSPR.forEach((s, i) => { const O = ST.oilAt; if (!OIL || !O) { s.material.opacity = 0; return; } const u = (i / 12 + t * 0.07) % 1, x = O[0] - u * 9 + 0.5 * Math.sin(i * 2.7), z = O[1] + (hash(i, 8) - 0.35) * (0.6 + u * 3.2); s.position.set(x, seaH(x, z, t) + 0.14, z); s.scale.set(1.5 + u * 3.2, 0.42 + u * 0.3, 1); s.material.opacity = (ST.pour ? 0.9 : 0.55) * smooth(u / 0.08) * (1 - 0.8 * u); }); }
    updateSoup(t, ST.blow || 0); if (camera.position.z < -600) updatePond(t, ST.calm || 0);
  }
