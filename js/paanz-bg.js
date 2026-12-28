// Latar gradasi bertekstur per karakter (tanpa three.js): marmer neon / bramble merah-hitam,
// palet & tekstur unik tiap karakter, crossfade halus saat karakter berganti.
(function () {
  if (window.__paanzBgInit) return; window.__paanzBgInit = true;
  const layer = document.createElement('div'); layer.id = 'paanzBgLayer';
  const a = document.createElement('div'); a.className = 'pb';
  const b = document.createElement('div'); b.className = 'pb';
  layer.appendChild(a); layer.appendChild(b); document.body.appendChild(layer);
  let front = a, back = b, curV = -1, curId = null;
  const S = 720, H = 450;

  function hsv(h, s, v) {
    h = ((h % 360) + 360) % 360; const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
    let r = 0, g = 0, bl = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; bl = x; }
    else if (h < 240) { g = x; bl = c; } else if (h < 300) { r = x; bl = c; } else { r = c; bl = x; }
    return 'rgb(' + Math.round((r + m) * 255) + ',' + Math.round((g + m) * 255) + ',' + Math.round((bl + m) * 255) + ')';
  }
  function palette(v) {
    const h0 = (v * 137.508 + 18) % 360, cols = [];
    for (let i = 0; i < 6; i++) cols.push(hsv(h0 + i * 58 + Math.sin(v * 1.7 + i) * 14, 0.82 + 0.12 * Math.sin(v + i), 0.96));
    return cols;
  }
  function bramblePal(v) {
    const hue = [352, 22, 318, 186, 274, 8][v % 6] + (v * 7) % 12;
    return { base: hsv(hue, 0.9, 0.55), dark: hsv(hue, 0.92, 0.22), edge: hsv(hue, 0.9, 0.07),
      streaks: [hsv(hue - 6, 0.85, 1), hsv(hue + 8, 0.9, 0.75), hsv(hue - 18, 0.8, 1)] };
  }
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function grain(ctx, R) {
    // tekstur halus: serat diagonal + bintik
    ctx.save(); ctx.globalAlpha = 0.06;
    for (let i = 0; i < 140; i++) {
      const x = R() * S, y = R() * H; ctx.strokeStyle = R() > 0.5 ? '#fff' : '#000';
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + R() * 26, y + 4 + R() * 10); ctx.stroke();
    }
    ctx.restore(); ctx.save(); ctx.globalAlpha = 0.05;
    for (let i = 0; i < 900; i++) { ctx.fillStyle = R() > 0.5 ? '#fff' : '#000'; ctx.fillRect(R() * S, R() * H, 1.3, 1.3); }
    ctx.restore();
  }

  function neon(v, cv) {
    const R = rng(1000 + v * 7919), cols = palette(v), g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, S, H);
    gr.addColorStop(0, cols[0]); gr.addColorStop(0.35, cols[2]); gr.addColorStop(0.7, cols[4]); gr.addColorStop(1, cols[1]);
    g.fillStyle = gr; g.fillRect(0, 0, S, H);
    for (let i = 0; i < 26; i++) {
      const amp = 18 + R() * 70, f = 1.2 + R() * 2.8, ph = R() * 6.28, y0 = R() * H;
      g.globalCompositeOperation = i % 4 === 0 ? 'lighter' : 'source-over';
      g.strokeStyle = cols[(i + 1) % cols.length]; g.globalAlpha = 0.2 + R() * 0.22; g.lineWidth = 4 + R() * 40;
      g.lineCap = 'round'; g.beginPath();
      for (let x = -20; x <= S + 20; x += 18) { const y = y0 + Math.sin(x / S * 6.28 * f * 0.5 + ph) * amp + Math.sin(x * 0.013 + i) * 22; x === -20 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = 'rgba(22,8,46,0.24)'; g.fillRect(0, 0, S, H);
    grain(g, R);
  }
  function bramble(v, cv) {
    const R = rng(5000 + v * 6151), p = bramblePal(v), g = cv.getContext('2d');
    const rg = g.createRadialGradient(S / 2, H / 2, 40, S / 2, H / 2, S * 0.72);
    rg.addColorStop(0, p.base); rg.addColorStop(0.55, p.dark); rg.addColorStop(1, p.edge);
    g.fillStyle = rg; g.fillRect(0, 0, S, H);
    for (let i = 0; i < 18; i++) {
      const x0 = R() * S; g.strokeStyle = p.streaks[i % 3]; g.globalAlpha = 0.35 + R() * 0.3; g.lineWidth = 6 + R() * 26; g.lineCap = 'round';
      g.beginPath();
      for (let y = H + 20; y >= -20; y -= 24) { const x = x0 + Math.sin(y * 0.017 + i * 1.3) * 44 + (R() - 0.5) * 14; y === H + 20 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
    function branch(x0, y0, ang, ln, w, d) {
      if (d <= 0 || ln < 10) return;
      const x1 = x0 + Math.cos(ang) * ln, y1 = y0 + Math.sin(ang) * ln;
      g.strokeStyle = '#08030c'; g.lineWidth = Math.max(1, w); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = Math.sin(ang), ny = -Math.cos(ang), tl = 6 + w * 2.2;
      g.fillStyle = '#08030c'; g.beginPath(); g.moveTo(mx - nx * tl, my - ny * tl); g.lineTo(mx + Math.cos(ang) * tl, my + Math.sin(ang) * tl); g.lineTo(mx + nx * tl, my + ny * tl); g.closePath(); g.fill();
      for (let k = 0; k < 2; k++) branch(x1, y1, ang + (k ? 1 : -1) * (0.35 + R() * 0.5), ln * (0.6 + R() * 0.18), Math.max(1.5, w * 0.62), d - 1);
    }
    for (let i = 0; i < 9; i++) {
      if (i % 2 === 0) branch(-12, 60 + R() * (H - 120), (R() - 0.5), 110 + R() * 70, 7 + R() * 6, 5);
      else branch(S + 12, 60 + R() * (H - 120), Math.PI + (R() - 0.5), 110 + R() * 70, 7 + R() * 6, 5);
    }
    for (let i = 0; i < 6; i++) branch(R() * S, -12, Math.PI / 2 + (R() - 0.5), 90 + R() * 70, 6 + R() * 5, 4);
    grain(g, R);
  }

  function paint(v) {
    const cv = document.createElement('canvas'); cv.width = S; cv.height = H;
    if (v % 2 === 0) neon(v, cv); else bramble(v, cv);
    return cv.toDataURL('image/jpeg', 0.9);
  }
  function show(v) {
    if (v === curV) return; curV = v;
    const url = paint(v);
    back.style.backgroundImage = 'url(' + url + ')';
    back.classList.add('on'); front.classList.remove('on');
    const t = front; front = back; back = t;
  }
  function tick() {
    const pl = window.aboutPlaylistInstance;
    if (pl && pl.getCurrent) {
      const id = String(pl.getCurrent());
      if (id !== curId && id) { curId = id; const n = parseInt(id, 10); show(isNaN(n) ? 0 : (n % 18)); }
    }
    requestAnimationFrame(tick);
  }
  show(0); requestAnimationFrame(tick);
})();
