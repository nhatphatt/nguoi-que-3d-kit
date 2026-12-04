  // --- tập 12: độ nghiêng tháp, số tầng, đạo cụ theo thời kỳ, bàn cà phê, mặt cắt ---
  { const tl = ST.tilt ?? TILT0; TOWER.piv.rotation.z = -tl; CAT.T.piv.rotation.z = -tl; const ns = ST.stories ?? 8; TOWER.ST.forEach((s, i) => { s.visible = i < ns; });
    const on = (ST.era || 'modern').split(' '); Object.entries(ERA).forEach(([k, g]) => { g.visible = on.includes(k); }); LEADG.visible = !!ST.lead;
    if (globalThis.WATER38) WATER38.material.opacity = (ST.water ?? 0.85) * (0.8 + 0.1 * Math.sin(t * 2));
    if (globalThis.DRUM34) DRUM34.rotation.y = t * 3;
    const ct = ST.cafeTilt ?? 0; CAFE.top.rotation.z = ct; CAFE.top.position.y = Math.abs(ct) * 1.0; if (CAFE.cup) CAFE.cup.position.x = Math.max(-0.6, Math.min(0.6, -ct * 6)); CAFE.legs[1].scale.y = CAFE.legs[3].scale.y = 1 - (ST.cut ?? 0) * 0.08; CAFE.shav.visible = (ST.cut ?? 0) > 0.05;
    CAT.drills.forEach((d, i) => { d.visible = (ST.drill ?? 0) > i * 0.15; }); CAT.cav.forEach((c, i) => { const k = Math.max(0.001, (ST.cav ?? 0) - i * 0.1); c.scale.set(1.4 * k, 0.7 * k, 1); c.visible = k > 0.01; }); CAT.lead.visible = !!ST.lead; }
  { const lk = ST.leadK ?? 1; LEADG.children.forEach((c, i) => { c.visible = i === 0 || i / LEADG.children.length <= lk; });
    PLUMB.visible = !!ST.plumb; if (ST.plumb) { const top = TOWER.TW.localToWorld(new THREE.Vector3(0, 48.8, 0)), base = TOWER.TW.localToWorld(new THREE.Vector3(0, 0, 0)), U = PLUMB.userData; const h = top.y; top.z += 9.5; base.z += 9.5;
      U.ln.position.set(top.x, h / 2 + 0.5, top.z); U.ln.scale.y = h - 1; U.bob.position.set(top.x, 0.9, top.z); const dx = top.x - base.x; U.ar.position.set(base.x + dx / 2, 2.2, top.z); U.ar.scale.x = Math.max(0.01, dx); U.lb.position.set(top.x + 6, 10, top.z + 2); U.lb.scale.set(10, 3.2, 1); U.lb.material.opacity = Math.min(1, ST.plumb * 3); U.lb.visible = !ST.plumbNoLbl; }
    if (globalThis.MOUNDL) MOUNDL.material.opacity = ST.moundL ? Math.min(1, ST.moundL * 3) : 0; }
