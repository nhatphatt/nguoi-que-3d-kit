  // --- xưởng (tập 8) ---
  if (sh.set === 'xuong') {
    SITLEG.visible = false;
    CLKM.rotation.z = -(1.2 + t * 0.105); CLKH.rotation.z = -(5.4 + t * 0.105 / 12); PEND.rotation.z = 0.2 * Math.sin(t * 3.14);
    FLY.rotation.x = t * 0.9;
    const lk = ST.lampK ?? 1; LAMPS.forEach((l, i) => { const k = lk * (1 + 0.035 * Math.sin(t * 23 + i * 5) + 0.02 * Math.sin(t * 61 + i)); l.fm.color.set('#ffd98a').multiplyScalar(1.5 * k); l.L.intensity = l.k * k; l.gw.material.opacity = 0.3 * k; if (i === 1) { SPOT.intensity = 75 * k; CONE.material.opacity = 0.075 * k; } l.g.rotation.z = 0.012 * Math.sin(t * 1.3 + i * 2); });
    BULBS.forEach(([b, fm], i) => { const k = 0.85 + 0.15 * Math.sin(t * 17 + i * 3); fm.color.set('#ffd27a').multiplyScalar(2.4 * k); b.material.emissiveIntensity = 1.4 * k; });
    LAMPF[0].scale.set(1 + 0.1 * Math.sin(t * 19), 1.7 + 0.25 * Math.sin(t * 13), 1); LAMPF[1].material.opacity = 0.36 + 0.06 * Math.sin(t * 13);
    STOVEF[0].color.set('#ff7a1a').multiplyScalar(2.0 + 0.4 * Math.sin(t * 7) + 0.2 * Math.sin(t * 19)); STOVEF[2].intensity = 9 + 2 * Math.sin(t * 7);
    // hai viên bi: nằm trong tay, tay lỏng thì rơi xuống đĩa, nảy vài lần
    const B = ST.balls, HP = globalThis.HANDP;
    BALLS.forEach((b, i) => { const sd = i ? 'R' : 'L'; b.visible = !!(B && HP && HP[sd] && (B.show || 'LR').includes(sd)); if (!b.visible) return;
      B.c.m.updateWorldMatrix(true, false); const h = B.c.m.localToWorld(new THREE.Vector3((HP[sd][0] - 750) / 1400 * B.c.Hc, (840 - HP[sd][1]) / 1400 * B.c.Hc, 0.04)); const pl = PLATES[h.x < CHX ? 0 : 1].position;
      const tau = B.drop && B.drop[sd] != null ? B.drop[sd] : -1; if (tau < 0) { b.position.copy(h); return; }
      const fy = pl.y + 0.03 + BALLR; let y = h.y, vy = 0, n = 0, tl = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; if (vy < -0.5) { vy = -vy * 0.42; n++; tl = k * dt; } else vy = 0; } }
      const kx = smooth(tau / 0.3), roll = n > 2 ? Math.min(1, (tau - tl) / 1.2) : 0; b.position.set(lerp(h.x, pl.x, kx) + 0.1 * roll * (i ? 1 : -1), y, lerp(h.z, pl.z, kx) + 0.06 * roll); b.rotation.x = tau * 6; });
    // tia sáng "choang"
    CLANG.forEach((s, i) => { const k = ST.clang ?? 0, pl = PLATES[i % 2].position, a = i * 0.9; if (k <= 0 || k >= 1) { s.material.opacity = 0; return; } s.position.set(pl.x + Math.cos(a) * (0.3 + k * 0.9), 0.25 + Math.abs(Math.sin(a * 1.7)) * k * 1.1, pl.z + Math.sin(a) * 0.3 + 0.2); s.scale.setScalar(0.34 * (1 - k * 0.5)); s.material.opacity = 0.95 * (1 - k); });
    // quãng lơ mơ: ý tưởng trôi quanh đầu, nối nhau bằng vệt sáng
    const dk = ST.dream ?? 0, P = DLINE.geometry.attributes.position, hp = ST.head || [0, 3.0, 0.3], pts = [];
    DICON.forEach((s, i) => { const a = i / 8 * 6.283 + t * 0.35, r = 1.45 + 0.2 * Math.sin(t * 0.7 + i * 1.3), k = smooth(dk * 1.6 - i * 0.07); s.position.set(hp[0] + Math.cos(a) * r * 1.1 * k, hp[1] + 1.95 * k + Math.sin(a) * r * 0.36 * k + 0.1 * Math.sin(t * 1.9 + i), hp[2] + 0.5 + 0.4 * Math.sin(a * 2)); s.scale.setScalar(0.62 * k * (1 + 0.08 * Math.sin(t * 3 + i))); s.material.opacity = k; s.material.rotation = 0.2 * Math.sin(t * 1.1 + i); pts.push(s.position); });
    const link = ST.link ?? 0; for (let i = 0; i < 8; i++) { const a2 = pts[i], b2 = pts[(i + 3) % 8], on = link * 8 > i ? 1 : 0; P.setXYZ(i * 2, a2.x, a2.y, a2.z); P.setXYZ(i * 2 + 1, on ? b2.x : a2.x, on ? b2.y : a2.y, on ? b2.z : a2.z); } P.needsUpdate = true; DLINE.material.opacity = 0.9 * dk * Math.min(1, link * 3);
    DGLOW.forEach((s, i) => { const a = i * 0.63 + t * 0.2; s.position.set(hp[0] + Math.cos(a) * 2.4, hp[1] + 0.8 + Math.sin(a * 1.3) * 1.2, hp[2] - 0.3); s.scale.setScalar(2.6 + Math.sin(t + i)); s.material.opacity = 0.16 * dk; });
    ZZZ.forEach((s, i) => { const k = ST.zzz ?? 0, u = (t * 0.45 + i / 4) % 1; s.position.set(hp[0] + 0.75 + u * 0.7 + 0.12 * Math.sin(u * 9), hp[1] + 0.5 + u * 1.5, hp[2] + 0.3); s.scale.setScalar(0.22 + u * 0.4); s.material.opacity = 0.9 * k * Math.sin(u * Math.PI); });
    { const k = ST.idea ?? 0, ip = ST.ideaAt || hp; IDEA.position.set(ip[0], ip[1] + 1.25 + 0.06 * Math.sin(t * 5), ip[2] + 0.3); IDEA.scale.setScalar(0.95 * easeBack(k)); IDEA.material.opacity = Math.min(1, k * 3); IDEAG.position.copy(IDEA.position); IDEAG.scale.setScalar(2.6 * k * (1 + 0.1 * Math.sin(t * 9))); IDEAG.material.opacity = 0.5 * k; }
    DUSTX.forEach((s, i) => { const u = (t * 0.03 + hash(i, 61)) % 1; s.position.set((hash(i, 62) - 0.5) * 11, 0.6 + hash(i, 63) * 4.6 - u * 0.8, (hash(i, 64) - 0.5) * 8 + 0.5); s.scale.setScalar(0.04 + hash(i, 65) * 0.06); s.material.opacity = 0.35 * Math.sin(u * Math.PI); });
  }
  // --- phòng nghiên cứu (tập 8) ---
  if (sh.set === 'lab') {
    drawTimer(ST.timer || '20:00', ST.timerSub || 'NGHỈ'); SCR.forEach((_, i) => drawEEG(i, t, (ST.eeg || [0, 0, 0])[i]));
    WBHI[0].material.opacity = 0.45 * (ST.hi ?? 0);
    BARS.visible = !!ST.bar; if (ST.bar) BAR.forEach((o, i) => { const k = easeOut(ST.bar[i] ?? 0), h = Math.max(0.02, o.v * HMAX * k); o.b.scale.y = h; o.b.position.y = 0.12 + h / 2; o.pt.position.set(o.x, 0.12 + h + 0.5, 0); o.pt.material.opacity = Math.min(1, (ST.bar[i] ?? 0) * 3); });
    BOTS.forEach((g, i) => { const d = ST.bot && ST.bot[i]; g.visible = !!d; if (!d) return; const tau = d.tau, fy = 0.075; let y = d.p[1], vy = 0; const dt = 1 / 240; for (let k = 0; k < tau / dt; k++) { vy -= 9.8 * dt; y += vy * dt; if (y < fy) { y = fy; vy = vy < -0.6 ? -vy * 0.35 : 0; } } const lay = smooth(tau / 0.45); g.position.set(d.p[0] + 0.25 * lay, y, d.p[2] + 0.1 * lay); g.rotation.z = -1.5708 * lay; g.rotation.y = tau * 1.5 * (1 - smooth(tau / 1.5)); });
  }
