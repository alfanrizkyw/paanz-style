// Karakter 3D PAANZ (three.js): kucing chibi ber-jaket, 18 varian + aksesori, ukuran seragam,
// sentuh/drag di semua bagian, reaksi lembut, refleksi lantai, latar gradasi berganti tiap ganti karakter.
(async function () {
  if (window.__paanz3dLoading) return; window.__paanz3dLoading = true;
  let THREE;
  try { THREE = await import('/vendor/three-0.160.0/three.module.js'); } catch (e) { console.warn('[p3d] three gagal', e); return; }

  const PAL = [
    ['#8B5CF6', '#6739C9', '#E8DBFF', '#F7A6D0', '#FFD43B'], ['#EC4899', '#BE2C74', '#FFD9EC', '#FBCFE8', '#FFE066'],
    ['#3B82F6', '#2458B8', '#D6E6FF', '#F9A8D4', '#FFD43B'], ['#14B8A6', '#0C827A', '#CCF5EF', '#F9A8D4', '#FFE066'],
    ['#F97316', '#C4520C', '#FFE4CC', '#F9A8D4', '#FFE066'], ['#EF4444', '#B02626', '#FFD6D6', '#F9A8D4', '#FFE066'],
    ['#F472B6', '#C43A86', '#FFE0F0', '#FDE2F0', '#FFE066'], ['#2DD4BF', '#14917F', '#D2FAF3', '#F9A8D4', '#FFD43B'],
    ['#FACC15', '#C29A06', '#FFF6CC', '#F9A8D4', '#F59E0B'], ['#9CA3AF', '#6B7280', '#ECEEF2', '#F9A8D4', '#FFD43B'],
    ['#312E81', '#1E1B4B', '#C7D2FE', '#F472B6', '#FFD43B'], ['#A16207', '#6E4205', '#F1E0C4', '#F9A8D4', '#FFD43B'],
    ['#84CC16', '#5A8F0E', '#EAF8CE', '#F9A8D4', '#FFE066'], ['#C4B5FD', '#9B86E8', '#F4EEFF', '#FBCFE8', '#FFD43B'],
    ['#22D3EE', '#0F9CB8', '#D4F7FD', '#F9A8D4', '#FFE066'], ['#FB7185', '#C8405A', '#FFDDE3', '#F9A8D4', '#FFE066'],
    ['#6366F1', '#3F41B8', '#DDE0FF', '#F9A8D4', '#FFD43B'], ['#E5E7EB', '#B4BCC6', '#FFFFFF', '#F9A8D4', '#FFD43B']
  ];
  const ACC = ['headphones', 'bow', 'nightcap', 'scarf', 'cap', 'bandana', 'flowercrown', 'starclips', 'halo',
    'beanie', 'partyhat', 'beret', 'sprout', 'bunnyears', 'goggles', 'heartclip', 'crown', 'earmuffs'];
  const ACCOL = ['#FFD654', '#FF6996', '#7E54F0', '#2DD4BF', '#F97316', '#EF4444', '#FB7185', '#FACC15', '#FFE878',
    '#9CA3AF', '#A855F7', '#F472B6', '#4ADE80', '#FFFFFF', '#38BDF8', '#FF406E', '#FFC400', '#FB923C'];
  const LID = [0.52, 0.24, 0.66, 0.46, 0.18, 0.42, 0.3, 0.52, 0.44, 0.62, 0.34, 0.28, 0.42, 0.66, 0.3, 0.5, 0.3, 0.4];
  const NV = 18;
  const C = (h) => new THREE.Color(h);

  function init() {
    const wrap = document.getElementById('shakyChar');
    const img = document.getElementById('shakyimg');
    if (!wrap || !img) return;
    window.__paanz3dActive = true;
    wrap.classList.add('p3d');

    const canvas = document.createElement('canvas');
    canvas.id = 'shaky3dCanvas'; canvas.setAttribute('aria-label', 'PAANZ 3D character');
    wrap.appendChild(canvas);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      window.__paanz3dActive = false; wrap.classList.remove('p3d'); canvas.remove();
      if (bgLayer) bgLayer.remove();
      console.warn('[p3d] WebGL tidak tersedia, pakai sprite 2D', err); return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0.35, 6.6); camera.lookAt(0, 0.02, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x4a3b78, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(3.2, 6.5, 5.5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 1; key.shadow.camera.far = 20;
    key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 3.5; key.shadow.camera.bottom = -1.5;
    key.shadow.bias = -0.0008; key.shadow.radius = 4; scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fd8ff, 1.5); rim.position.set(-4, 3, -4); scene.add(rim);
    const fill = new THREE.PointLight(0xffd9f0, 18, 12, 2); fill.position.set(0.5, 1.2, 3.2); scene.add(fill);

    // lantai: bayangan kontak lembut + penangkap bayangan
    const scv = document.createElement('canvas'); scv.width = scv.height = 256;
    const sctx = scv.getContext('2d'); const gr = sctx.createRadialGradient(128, 128, 8, 128, 128, 120);
    gr.addColorStop(0, 'rgba(0,0,0,0.42)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = gr; sctx.fillRect(0, 0, 256, 256);
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(scv), transparent: true, depthWrite: false, opacity: 0.8 }));
    blob.rotation.x = -Math.PI / 2; blob.position.set(0, -1.235, 0.1); scene.add(blob);
    const shadowCatcher = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.ShadowMaterial({ opacity: 0.22 }));
    shadowCatcher.rotation.x = -Math.PI / 2; shadowCatcher.position.set(0, -1.24, 0); shadowCatcher.receiveShadow = true; scene.add(shadowCatcher);

    const stage = new THREE.Group(); stage.position.y = -1.22; scene.add(stage);

    // ---------- builder kucing 3D ----------
    const mat = (hex, o) => new THREE.MeshStandardMaterial(Object.assign({ color: C(hex), roughness: 0.58, metalness: 0.04 }, o || {}));
    function addMesh(parent, geo, material, x, y, z, part, sx, sy, sz) {
      const m = new THREE.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0);
      if (sx !== undefined) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
      m.castShadow = true; m.receiveShadow = false; if (part) m.userData.part = part;
      parent.add(m); return m;
    }
    const sph = new THREE.SphereGeometry(1, 28, 20);
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 18);
    const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);

    function buildAcc(name, col, headMat, accMat) {
      const g = new THREE.Group(); g.userData.part = 'head';
      const dark = mat('#2b2140');
      const top = 0.62; // radius kepala
      if (name === 'headphones') {
        const band = addMesh(g, new THREE.TorusGeometry(top + 0.06, 0.07, 10, 22, Math.PI), accMat, 0, 0.06, 0, 'head'); band.rotation.z = 0;
        addMesh(g, sph, accMat, -(top + 0.07), 0.0, 0.02, 'head', 0.16, 0.22, 0.16);
        addMesh(g, sph, accMat, (top + 0.07), 0.0, 0.02, 'head', 0.16, 0.22, 0.16);
        addMesh(g, sph, dark, -(top + 0.16), 0.0, 0.04, 'head', 0.07, 0.13, 0.1); addMesh(g, sph, dark, (top + 0.16), 0.0, 0.04, 'head', 0.07, 0.13, 0.1);
      } else if (name === 'bow') {
        const bx = 0.26, by = top + 0.1, bz = 0.12;
        const l = addMesh(g, sph, accMat, bx - 0.16, by, bz, 'head', 0.17, 0.12, 0.09); l.rotation.z = 0.5;
        const r = addMesh(g, sph, accMat, bx + 0.16, by, bz, 'head', 0.17, 0.12, 0.09); r.rotation.z = -0.5;
        addMesh(g, sph, dark, bx, by, bz + 0.04, 'head', 0.08, 0.08, 0.08);
      } else if (name === 'nightcap') {
        const capm = addMesh(g, new THREE.ConeGeometry(0.34, 0.75, 18), accMat, 0.06, top + 0.36, -0.02, 'head'); capm.rotation.z = -0.28;
        addMesh(g, new THREE.TorusGeometry(0.34, 0.07, 10, 20), mat('#fff', { roughness: 0.8 }), 0.05, top + 0.05, -0.02, 'head').rotation.x = Math.PI / 2;
        addMesh(g, sph, mat('#fff', { roughness: 0.8 }), 0.18, top + 0.74, -0.02, 'head', 0.11, 0.11, 0.11);
      } else if (name === 'scarf') {
        const t = addMesh(g, new THREE.TorusGeometry(0.46, 0.13, 12, 24), accMat, 0, -0.6, 0.02, 'head'); t.rotation.x = Math.PI / 2;
        addMesh(g, new THREE.BoxGeometry(0.18, 0.4, 0.09), accMat, 0.26, -0.82, 0.36, 'head').rotation.z = 0.15;
      } else if (name === 'cap') {
        addMesh(g, new THREE.SphereGeometry(0.6, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), accMat, 0, 0.17, 0.02, 'head', 1.0, 0.9, 1.0);
        const brim = addMesh(g, new THREE.CylinderGeometry(0.5, 0.5, 0.05, 22, 1, false, -0.7, 1.4), accMat, 0, 0.2, 0.48, 'head'); brim.rotation.x = 0.12;
        addMesh(g, sph, dark, 0, 0.72, 0.02, 'head', 0.07, 0.05, 0.07);
      } else if (name === 'bandana') {
        const t = addMesh(g, new THREE.TorusGeometry(0.6, 0.07, 10, 26), accMat, 0, 0.2, 0, 'head'); t.rotation.x = Math.PI / 2 - 0.12;
        addMesh(g, sph, accMat, 0.52, 0.14, -0.34, 'head', 0.12, 0.1, 0.08);
      } else if (name === 'flowercrown') {
        for (let i = 0; i < 7; i++) { const a = -1.15 + i * 0.38;
          addMesh(g, sph, mat(i % 2 ? '#FFE066' : '#FF8FB8'), Math.sin(a) * 0.56, top * Math.cos(a) * 0.78 + 0.12, 0.28 * Math.cos(a * 1.4), 'head', 0.09, 0.09, 0.09);
          addMesh(g, sph, mat('#fff'), Math.sin(a) * 0.56, top * Math.cos(a) * 0.78 + 0.12, 0.28 * Math.cos(a * 1.4) + 0.06, 'head', 0.04, 0.04, 0.04); }
      } else if (name === 'starclips') {
        const geo = new THREE.OctahedronGeometry(0.13, 0);
        addMesh(g, geo, accMat, -0.42, 0.42, 0.34, 'head', 1, 1, 0.55).rotation.z = 0.3;
        addMesh(g, geo, accMat, -0.12, 0.56, 0.4, 'head', 0.8, 0.8, 0.5).rotation.z = -0.2;
      } else if (name === 'halo') {
        const h = addMesh(g, new THREE.TorusGeometry(0.36, 0.055, 10, 28), mat('#FFE878', { emissive: C('#FFD43B'), emissiveIntensity: 0.8 }), 0, top + 0.34, 0, 'head'); h.rotation.x = Math.PI / 2;
      } else if (name === 'beanie') {
        addMesh(g, new THREE.SphereGeometry(0.56, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), accMat, 0, 0.16, 0, 'head', 1.04, 0.95, 1.04);
        addMesh(g, new THREE.TorusGeometry(0.54, 0.09, 10, 24), mat('#c9ccd4'), 0, 0.22, 0, 'head').rotation.x = Math.PI / 2;
        addMesh(g, sph, mat('#c9ccd4'), 0, top + 0.36, 0, 'head', 0.14, 0.14, 0.14);
      } else if (name === 'partyhat') {
        addMesh(g, new THREE.ConeGeometry(0.3, 0.62, 18), accMat, 0, top + 0.3, 0, 'head');
        addMesh(g, sph, mat('#FFE066'), 0, top + 0.62, 0, 'head', 0.08, 0.08, 0.08);
        const bt = addMesh(g, new THREE.TorusGeometry(0.29, 0.05, 8, 18), mat('#FFE066'), 0, top + 0.06, 0, 'head'); bt.rotation.x = Math.PI / 2;
      } else if (name === 'beret') {
        const b = addMesh(g, new THREE.SphereGeometry(0.5, 22, 14), accMat, 0.1, top + 0.08, 0, 'head', 1.15, 0.42, 1.08); b.rotation.z = -0.22;
        addMesh(g, cyl, accMat, 0.12, top + 0.28, 0, 'head', 0.035, 0.12, 0.035);
      } else if (name === 'sprout') {
        addMesh(g, cyl, mat('#3f9b3f'), 0, top + 0.2, 0, 'head', 0.035, 0.32, 0.035);
        const l1 = addMesh(g, sph, accMat, -0.16, top + 0.4, 0, 'head', 0.18, 0.07, 0.1); l1.rotation.z = 0.5;
        const l2 = addMesh(g, sph, accMat, 0.16, top + 0.4, 0, 'head', 0.18, 0.07, 0.1); l2.rotation.z = -0.5;
      } else if (name === 'bunnyears') {
        for (const sx of [-1, 1]) {
          const e = addMesh(g, new THREE.CapsuleGeometry(0.11, 0.42, 6, 12), mat('#fff', { roughness: 0.7 }), sx * 0.24, top + 0.34, 0, 'head'); e.rotation.z = -sx * 0.16;
          addMesh(g, new THREE.CapsuleGeometry(0.055, 0.3, 6, 10), mat('#FFB3D1', { roughness: 0.7 }), sx * 0.24, top + 0.33, 0.09, 'head').rotation.z = -sx * 0.16;
        }
      } else if (name === 'goggles') {
        for (const sx of [-1, 1]) { const r = addMesh(g, new THREE.TorusGeometry(0.16, 0.045, 10, 22), accMat, sx * 0.2, 0.07, 0.56, 'head'); r.rotation.y = sx * 0.12;
          addMesh(g, new THREE.CircleGeometry(0.14, 22), mat('#bfe9ff', { roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.85 }), sx * 0.2, 0.07, 0.545, 'head'); }
        const strap = addMesh(g, new THREE.TorusGeometry(0.6, 0.05, 8, 26), dark, 0, 0.08, 0, 'head'); strap.rotation.x = Math.PI / 2;
      } else if (name === 'heartclip') {
        for (const sx of [-1, 1]) addMesh(g, sph, accMat, 0.42 + sx * 0.085, 0.42, 0.32, 'head', 0.1, 0.1, 0.06);
        const tip = addMesh(g, new THREE.ConeGeometry(0.14, 0.2, 14), accMat, 0.42, 0.32, 0.32, 'head'); tip.rotation.z = Math.PI;
      } else if (name === 'crown') {
        addMesh(g, new THREE.CylinderGeometry(0.36, 0.32, 0.18, 18, 1, true), accMat, 0, top + 0.12, 0, 'head', 1, 1, 1);
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; addMesh(g, new THREE.ConeGeometry(0.07, 0.2, 8), accMat, Math.sin(a) * 0.34, top + 0.3, Math.cos(a) * 0.34, 'head'); }
      } else if (name === 'earmuffs') {
        const band = addMesh(g, new THREE.TorusGeometry(top + 0.05, 0.06, 10, 22, Math.PI), accMat, 0, 0.08, 0, 'head');
        for (const sx of [-1, 1]) addMesh(g, sph, accMat, sx * (top + 0.06), -0.06, 0, 'head', 0.2, 0.26, 0.22);
        band.rotation.z = 0;
      }
      return g;
    }

    function buildCat(v) {
      const p = PAL[v % NV]; const furM = mat(p[0]), darkM = mat(p[1]), faceM = mat(p[2], { roughness: 0.7 }), hoodM = mat(p[3], { roughness: 0.5 }), eyeM = mat(p[4], { roughness: 0.3, emissive: C(p[4]), emissiveIntensity: 0.18 });
      const accM = mat(ACCOL[v % NV], { roughness: 0.42, metalness: 0.12 });
      const inkM = mat('#2a2238', { roughness: 0.6 });
      const root = new THREE.Group(); const rig = {};
      const torso = new THREE.Group(); torso.position.y = 0.62; root.add(torso); rig.torso = torso;
      // perut + jaket puffer (3 lapis) + kerah
      addMesh(torso, sph, furM, 0, 0.02, 0, 'belly', 0.44, 0.5, 0.4);
      addMesh(torso, sph, hoodM, 0, 0.24, 0, 'belly', 0.5, 0.3, 0.44);
      addMesh(torso, sph, hoodM, 0, 0.0, 0, 'belly', 0.5, 0.29, 0.45);
      addMesh(torso, sph, hoodM, 0, -0.24, 0, 'belly', 0.49, 0.26, 0.44);
      const collar = addMesh(torso, new THREE.TorusGeometry(0.34, 0.1, 12, 24), hoodM, 0, 0.46, 0, 'belly'); collar.rotation.x = Math.PI / 2;
      addMesh(torso, new THREE.BoxGeometry(0.035, 0.62, 0.03), inkM, 0, 0.02, 0.42, 'belly');
      // kaki + sepatu
      for (const sx of [-1, 1]) {
        const leg = new THREE.Group(); leg.position.set(sx * 0.2, 0.32, 0); root.add(leg);
        addMesh(leg, cap(0.12, 0.16), furM, 0, -0.16, 0, sx < 0 ? 'footL' : 'footR');
        addMesh(leg, sph, darkM, 0, -0.31, 0.06, sx < 0 ? 'footL' : 'footR', 0.17, 0.09, 0.24);
      }
      // pantat 2 lobe (di belakang)
      rig.cheeks = [];
      for (const sx of [-1, 1]) rig.cheeks.push(addMesh(root, sph, furM, sx * 0.17, 0.4, -0.24, 'butt', 0.2, 0.2, 0.2));
      // lengan
      rig.arms = {};
      for (const [name, sx] of [['armL', -1], ['armR', 1]]) {
        const arm = new THREE.Group(); arm.position.set(sx * 0.46, 1.02, 0.02); root.add(arm); rig.arms[name] = arm;
        addMesh(arm, cap(0.11, 0.2), hoodM, sx * 0.1, -0.16, 0.02, name).rotation.z = sx * 0.65;
        addMesh(arm, sph, furM, sx * 0.25, -0.3, 0.06, name, 0.13, 0.13, 0.13);
      }
      // ekor belang
      const tail = new THREE.Group(); tail.position.set(0, 0.42, -0.32); root.add(tail); rig.tail = tail;
      const pts = [[0, 0, 0, 0.13], [0.14, 0.06, -0.06, 0.12], [0.3, 0.18, -0.08, 0.115], [0.42, 0.36, -0.06, 0.105], [0.46, 0.56, -0.02, 0.095]];
      pts.forEach((q, i) => addMesh(tail, sph, i % 2 ? darkM : furM, q[0], q[1], q[2], 'tail', q[3], q[3], q[3]));
      // kepala
      const head = new THREE.Group(); head.position.set(0, 1.62, 0.02); root.add(head); rig.head = head;
      addMesh(head, sph, furM, 0, 0, 0, 'head', 0.62, 0.58, 0.58);
      // pipi bulu
      addMesh(head, sph, faceM, 0, -0.16, 0.34, 'head', 0.32, 0.24, 0.26);
      // telinga
      rig.ears = [];
      for (const sx of [-1, 1]) {
        const ear = new THREE.Group(); ear.position.set(sx * 0.4, 0.4, 0); ear.rotation.z = -sx * 0.28; head.add(ear); rig.ears.push(ear);
        addMesh(ear, new THREE.ConeGeometry(0.21, 0.36, 18), furM, 0, 0.14, 0, 'head');
        addMesh(ear, new THREE.ConeGeometry(0.12, 0.24, 14), mat('#FFB3D1', { roughness: 0.7 }), 0, 0.12, 0.07, 'head');
      }
      // mata kuning + kelopak + pupil + kilau
      rig.lids = [];
      for (const sx of [-1, 1]) {
        const eg = new THREE.Group(); eg.position.set(sx * 0.23, 0.06, 0.5); head.add(eg);
        addMesh(eg, sph, eyeM, 0, 0, 0, 'head', 0.125, 0.14, 0.07);
        addMesh(eg, sph, inkM, 0, -0.01, 0.055, 'head', 0.055, 0.07, 0.04);
        addMesh(eg, sph, mat('#ffffff', { emissive: C('#ffffff'), emissiveIntensity: 0.35 }), -0.03, 0.04, 0.085, 'head', 0.022, 0.026, 0.02);
        const lid = addMesh(eg, sph, furM, 0, 0.15, 0.02, 'head', 0.135, 0.12, 0.09); rig.lids.push(lid);
      }
      // hidung, mulut, kumis
      addMesh(head, sph, mat('#FF8FB8', { roughness: 0.4 }), 0, -0.1, 0.6, 'head', 0.055, 0.04, 0.04);
      const mouth = addMesh(head, new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI), inkM, 0, -0.19, 0.585, 'head'); mouth.rotation.z = Math.PI;
      for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) {
        const w = addMesh(head, cyl, inkM, sx * 0.46, -0.08 - k * 0.08, 0.42, 'head', 0.008, 0.3, 0.008); w.rotation.z = sx * (Math.PI / 2 - 0.12 + k * 0.16); w.rotation.y = sx * -0.35;
      }
      // aksesori khas
      head.add(buildAcc(ACC[v % NV], ACCOL[v % NV], faceM, accM));
      // uniform: semua varian skala 1 (ukuran sama)
      root.scale.setScalar(1);
      root.userData = { v, rig, parts: {} };
      root.traverse(o => { if (o.isMesh && o.userData.part) (root.userData.parts[o.userData.part] = root.userData.parts[o.userData.part] || []).push(o); });
      return root;
    }

    // ---------- state ----------
    let curV = -1, cat = null, mirror = null, pick = [];
    const S = { drag: false, id: 0, sx: 0, sy: 0, lx: 0, lt: 0, vx: 0, dx: 0, dy: 0, part: null, moved: false, dragging: false };
    const react = { part: null, t0: 0, dur: 420, dir: 1, power: 1 };
    const back = { x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
    let jump = 0, baseScale = 1, lastId = -1, blinkT = 0, nextBlink = 1.8, switchT = 0;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function disposeObj(o) { o.traverse(c => { if (c.isMesh) { if (c.geometry && c.geometry !== sph && c.geometry !== cyl) c.geometry.dispose(); if (c.material && c.material.dispose) c.material.dispose(); } }); }
    function setChar(v) {
      v = ((v % NV) + NV) % NV;
      if (v === curV && cat) return;
      curV = v; switchT = performance.now();
      if (cat) { stage.remove(cat); if (mirror) stage.remove(mirror); disposeObj(cat); if (mirror) disposeObj(mirror); }
      cat = buildCat(v); stage.add(cat);
      // cermin lantai
      mirror = cat.clone(true);
      const oldMap = new Map();
      cat.traverse(o => { if (o.isMesh) oldMap.set(o, o.material); });
      const newMap = new Map();
      mirror.traverse(o => {
        if (o.isMesh) {
          const srcM = o.material; const mm = srcM.clone(); mm.transparent = true; mm.opacity = 0.16; mm.depthWrite = false; mm.color = srcM.color.clone().lerp(new THREE.Color('#000000'), 0.25); o.material = mm; o.castShadow = false; o.renderOrder = -1; newMap.set(o, srcM);
        }
      });
      mirror.scale.y = -1; stage.add(mirror);
      pick = []; cat.traverse(o => { if (o.isMesh) pick.push(o); });
      setBackground(v);
      back.x = back.y = back.vx = back.vy = back.rot = 0;
      react.part = null;
    }

    // ---------- latar gradasi per karakter ----------
    let bgLayer = document.getElementById('paanzBgLayer');
    if (!bgLayer) { bgLayer = document.createElement('div'); bgLayer.id = 'paanzBgLayer'; bgLayer.innerHTML = '<div class="pb"></div><div class="pb"></div>'; document.body.insertBefore(bgLayer, document.body.firstChild); }
    const bgEls = bgLayer.querySelectorAll('.pb'); let bgIdx = 0, bgCur = -1;
    const NEON = [['#FF7A00', '#FF2D8A', '#B026FF', '#2D6BFF', '#22D3EE', '#FFE24B'], ['#FF3D8B', '#FF8A3D', '#FFE24B', '#8B5CF6', '#38BDF8', '#00E5A8'], ['#7B2DFF', '#FF3DBE', '#FF7A3D', '#FFE24B', '#2DD4BF', '#2563EB'], ['#00C2FF', '#7C3AED', '#FF2D8A', '#FF7A00', '#FFE24B', '#10B981']];
    function rng(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
    function neonBg(v) {
      const cv = document.createElement('canvas'); cv.width = 720; cv.height = 450; const x = cv.getContext('2d'); const R = rng(v + 11);
      const pal = NEON[(v >> 1) % NEON.length];
      const g = x.createLinearGradient(0, 0, 720, 450); g.addColorStop(0, pal[0]); g.addColorStop(0.45, pal[2]); g.addColorStop(1, pal[4]); x.fillStyle = g; x.fillRect(0, 0, 720, 450);
      for (let i = 0; i < 30; i++) {
        const col = pal[i % pal.length]; const y0 = 40 + R() * 370; const amp = 14 + R() * 46; const f = 0.006 + R() * 0.012; const ph = R() * 6.28; const lw = 8 + R() * 46;
        x.beginPath(); for (let px = -20; px <= 740; px += 12) { const y = y0 + Math.sin(px * f + ph) * amp + Math.sin(px * f * 2.3 + ph * 2) * amp * 0.35; px === -20 ? x.moveTo(px, y) : x.lineTo(px, y); }
        x.globalCompositeOperation = i % 3 === 0 ? 'lighter' : 'source-over'; x.globalAlpha = i % 3 === 0 ? 0.55 : 0.82; x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.stroke();
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      return cv.toDataURL('image/jpeg', 0.9);
    }
    function brambleBg(v) {
      const cv = document.createElement('canvas'); cv.width = 720; cv.height = 450; const x = cv.getContext('2d'); const R = rng(v * 3 + 7);
      const g = x.createRadialGradient(360, 225, 30, 360, 225, 480); g.addColorStop(0, '#7a0a12'); g.addColorStop(0.55, '#3a0409'); g.addColorStop(1, '#120006'); x.fillStyle = g; x.fillRect(0, 0, 720, 450);
      for (let i = 0; i < 16; i++) { // aliran merah menyala
        const col = ['#ff2b3a', '#c81e2c', '#ff5a3c', '#8e0f1f'][i % 4]; const x0 = R() * 720; x.beginPath(); x.moveTo(x0, 470);
        for (let y = 470; y > -20; y -= 22) x.lineTo(x0 + Math.sin(y * 0.03 + i) * 36 + (R() - 0.5) * 26, y);
        x.globalAlpha = 0.35 + R() * 0.35; x.strokeStyle = col; x.lineWidth = 6 + R() * 22; x.lineCap = 'round'; x.stroke();
      }
      x.globalAlpha = 1;
      function branch(x0, y0, ang, len, w, depth) { // sulur hitam berduri
        if (depth <= 0 || len < 8) return;
        const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
        x.strokeStyle = '#07030a'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = Math.sin(ang), ny = -Math.cos(ang), tl = 6 + w * 2.2;
        x.beginPath(); x.moveTo(mx - nx * tl, my - ny * tl); x.lineTo(mx + Math.cos(ang) * tl, my + Math.sin(ang) * tl); x.lineTo(mx + nx * tl, my + ny * tl); x.closePath(); x.fillStyle = '#07030a'; x.fill();
        for (let k = 0; k < 2; k++) branch(x1, y1, ang + (k ? 1 : -1) * (0.35 + R() * 0.5), len * (0.62 + R() * 0.16), Math.max(1.2, w * 0.62), depth - 1);
      }
      for (let i = 0; i < 9; i++) { const side = i % 2 ? -1 : 1; branch(side < 0 ? -10 : 730, 120 + R() * 330, side < 0 ? (R() - 0.4) * 0.7 : Math.PI + (R() - 0.6) * 0.7, 110 + R() * 80, 7 + R() * 5, 5); }
      for (let i = 0; i < 7; i++) { const x0 = R() * 720, y0 = R() * 120; branch(x0, y0, Math.PI / 2 + (R() - 0.5) * 0.8, 80 + R() * 70, 5 + R() * 4, 4); }
      return cv.toDataURL('image/jpeg', 0.9);
    }
    function setBackground(v) {
      if (bgCur === v) return; bgCur = v;
      const url = (v % 2 === 0) ? neonBg(v) : brambleBg(v);
      bgIdx = 1 - bgIdx; const el = bgEls[bgIdx];
      el.style.backgroundImage = 'url("' + url + '")';
      bgEls.forEach((e, i) => e.classList.toggle('on', i === bgIdx));
      try { document.documentElement.style.setProperty('--paanz-hero-color', (v % 2 === 0 ? '#FF6A3D' : '#7a0a12')); } catch (_) { }
    }

    // ---------- ukuran canvas mengikuti img asli ----------
    function fit() {
      const r = img.getBoundingClientRect();
      if (!r.width) return;
      canvas.style.left = img.offsetLeft + 'px'; canvas.style.top = img.offsetTop + 'px';
      canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
      // img rect sudah termasuk transform wrapper; pakai ukuran layout img
      const w = img.offsetWidth || 550, h = img.offsetHeight || 550;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      canvas.style.left = ((wrap.clientWidth - w) / 2) + 'px'; canvas.style.top = ((wrap.clientHeight - h) / 2) + 'px';
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    fit(); window.addEventListener('resize', fit);
    // CSS menimpa ukuran img via media query; ikuti lewat ResizeObserver
    if (window.ResizeObserver) new ResizeObserver(fit).observe(wrap);

    // ---------- pointer: sentuh semua bagian ----------
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
    function pickPart(e) {
      const r = canvas.getBoundingClientRect(); ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1; ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(pick, false);
      if (hits.length) return hits[0].object.userData.part || 'belly';
      const ry = (e.clientY - r.top) / r.height; return ry < 0.42 ? 'head' : ry < 0.62 ? 'belly' : ry < 0.85 ? 'butt' : 'footL';
    }
    function poke(part, dir) {
      react.part = part; react.t0 = performance.now(); react.dir = dir || 1; react.power = 1;
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const part = pickPart(e);
      S.drag = true; S.id = e.pointerId; S.sx = S.lx = e.clientX; S.sy = e.clientY; S.lt = performance.now(); S.vx = 0; S.dx = S.dy = 0; S.part = part; S.moved = false; S.dragging = false;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
      poke(part, 1); canvas.style.cursor = 'grabbing'; e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('pointermove', (e) => {
      if (!S.drag || e.pointerId !== S.id) {
        if (e.pointerType === 'mouse') { canvas.style.cursor = pickPart(e) ? 'grab' : 'default'; }
        return;
      }
      const now = performance.now(); const dt = Math.max(1, now - S.lt);
      S.vx = (e.clientX - S.lx) / dt; S.lx = e.clientX; S.lt = now;
      S.dx = e.clientX - S.sx; S.dy = e.clientY - S.sy;
      if (!S.moved && Math.hypot(S.dx, S.dy) > 4) { S.moved = true; S.dragging = true; }
      if (S.dragging) { if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    function release(e) {
      if (!S.drag || e.pointerId !== S.id) return;
      S.drag = false; canvas.style.cursor = 'grab';
      const dxPx = S.dx, vx = S.vx; const part = S.part; S.dragging = false;
      if (Math.abs(dxPx) > 120 || Math.abs(vx) > 1.15) {
        // geser cepat di bagian mana pun -> ganti karakter (lembut lewat alur smash yang ada)
        const dir = Math.abs(dxPx) > 2 ? Math.sign(dxPx) : (vx >= 0 ? 1 : -1);
        if (window.__paanzArcade && window.__paanzArcade.smash) { window.__paanzArcade.smash(dir * 300); poke(part, dir); }
      } else if (S.moved) { poke(part, S.dx >= 0 ? 1 : -1); }
    }
    canvas.addEventListener('pointerup', release, { passive: true });
    canvas.addEventListener('pointercancel', release, { passive: true });
    canvas.addEventListener('mouseleave', () => { if (!S.drag) canvas.style.cursor = 'default'; });

    // ---------- loop ----------
    const clock = { last: performance.now() };
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - clock.last) / 1000); clock.last = now; const t = now / 1000;
      // deteksi ganti karakter
      if (window.aboutPlaylistInstance && window.aboutPlaylistInstance.getCurrent) {
        const id = window.aboutPlaylistInstance.getCurrent();
        if (id !== lastId) { lastId = id; setChar(typeof id === 'number' ? id : parseInt(String(id).replace(/\D/g, '') || '0', 10)); }
      }
      if (!cat) return;
      // drag offset -> pegas kembali
      if (S.dragging) {
        back.x = Math.max(-0.62, Math.min(0.62, S.dx / (img.offsetWidth || 550) * 1.55));
        back.y = Math.max(-0.22, Math.min(0.22, -S.dy / (img.offsetHeight || 550) * 0.7));
        back.rot = -back.x * 0.12; back.vx = back.vy = 0;
      } else if (back.x || back.y || back.rot) {
        const k = 120, d = 14; back.vx += (-k * back.x - d * back.vx) * dt; back.vy += (-k * back.y - d * back.vy) * dt; back.x += back.vx * dt; back.y += back.vy * dt;
        back.rot += (-back.rot * k - 6 * back.rot) * 0 + (-back.rot) * Math.min(1, dt * 10);
        if (Math.abs(back.x) < 0.001 && Math.abs(back.y) < 0.001 && Math.abs(back.rot) < 0.001) back.x = back.y = back.rot = 0;
      }
      const rig = cat.userData.rig;
      const gent = reduce ? 0.35 : 1;
      // idle lembut (tidak heboh)
      const breathe = 1 + Math.sin(t * 1.9) * 0.012 * gent;
      cat.scale.set(1 / Math.sqrt(breathe), breathe, 1 / Math.sqrt(breathe));
      rig.head.rotation.z = Math.sin(t * 1.25) * 0.035 * gent; rig.head.rotation.x = Math.sin(t * 0.9) * 0.02 * gent;
      rig.head.position.y = 1.62 + Math.sin(t * 1.9 + 0.4) * 0.012 * gent;
      rig.ears.forEach((e, i) => { e.rotation.z = (i ? 1 : -1) * (0.28 + Math.sin(t * 1.6 + i) * 0.03 * gent); });
      rig.tail.rotation.y = Math.sin(t * 2.1) * 0.22 * gent; rig.tail.rotation.x = Math.sin(t * 1.3) * 0.06 * gent;
      rig.arms.armL.rotation.z = 0.05 + Math.sin(t * 1.8) * 0.05 * gent; rig.arms.armR.rotation.z = -0.05 - Math.sin(t * 1.8 + 0.5) * 0.05 * gent;
      // kedip
      if (t > nextBlink) { blinkT = t; nextBlink = t + 2.6 + Math.random() * 2.6; }
      const bl = Math.max(0, 1 - (t - blinkT) / 0.14);
      // kelopak mata sesuai mood
      const lidBase = LID[cat.userData.v % NV];
      rig.lids.forEach(l => { l.position.y = 0.15 * (1 - lidBase * 0.55 + bl * 0.55); });
      // reaksi bagian tubuh
      let hop = 0, sq = 0, headPitch = 0, earKick = 0, armL = 0, armR = 0, tailK = 0, cheek = 0, foot = 0, headRoll = 0;
      if (react.part) {
        const e = Math.max(0, 1 - (now - react.t0) / react.dur); if (e <= 0) react.part = null;
        else { const w = Math.sin((1 - e) * Math.PI * 1.5) * e; const s = w * gent; const d = react.dir || 1;
          if (react.part === 'head') { headPitch = -0.26 * s; earKick = 0.32 * s; headRoll = 0.12 * s * d; }
          else if (react.part === 'armL') { armL = 0.55 * s; headRoll = -0.1 * s; }
          else if (react.part === 'armR') { armR = 0.55 * s; headRoll = 0.1 * s; }
          else if (react.part === 'belly') { sq = 0.075 * s; hop = 0.03 * s; }
          else if (react.part === 'butt') { cheek = 1 * s; hop = 0.09 * s; sq = 0.05 * s; tailK = 0.5 * s * d; }
          else if (react.part === 'tail') { tailK = 0.7 * s * d; headRoll = 0.06 * s * d; }
          else { foot = s; hop = 0.05 * s; earKick = 0.18 * s; }
        }
      }
      rig.head.rotation.x += headPitch; rig.head.rotation.z += headRoll;
      rig.ears.forEach((e, i) => { e.rotation.x = earKick * (i ? 1 : 0.8); });
      rig.arms.armL.rotation.x += armL; rig.arms.armR.rotation.x += armR;
      rig.arms.armL.rotation.z += armL * 0.5; rig.arms.armR.rotation.z -= armR * 0.5;
      rig.tail.rotation.y += tailK; rig.cheeks.forEach(c => { c.scale.set(0.2 * (1 + 0.16 * cheek), 0.2 * (1 + 0.12 * cheek), 0.2 * (1 + 0.16 * cheek)); });
      const sqY = 1 - sq, sqX = 1 + sq * 0.7;
      if (S.dragging) { const k = Math.min(1, Math.abs(back.x) / 0.62); cat.scale.x *= sqX * (1 + 0.08 * k); cat.scale.y *= sqY * (1 - 0.06 * k); cat.scale.z *= sqX; }
      else { cat.scale.y *= sqY; cat.scale.x *= sqX; cat.scale.z *= sqX; }
      // posisi + sedikit tilt saat drag
      const px = back.x, py = back.y + hop + (foot ? Math.abs(Math.sin((1 - Math.max(0, 1 - (now - react.t0) / react.dur)) * Math.PI)) * 0.02 : 0);
      cat.position.set(px, py, 0); cat.rotation.z = back.rot + headRoll * 0.0;
      blob.position.x = px; blob.material.opacity = 0.8 * Math.max(0.35, 1 - py * 1.2); blob.scale.setScalar(1 - py * 0.5);
      // refleksi ikut gerakan (dicerminkan terhadap garis kaki)
      mirror.position.set(px, -py, 0); mirror.rotation.set(0, 0, -cat.rotation.z); mirror.scale.set(cat.scale.x, -cat.scale.y, cat.scale.z);
      // pop masuk lembut saat ganti karakter
      const st = (now - switchT) / 320; if (st < 1) { const p = 1 - Math.pow(1 - st, 3); cat.position.y += (1 - p) * 0.12; cat.scale.multiplyScalar(0.9 + 0.1 * p); mirror.position.y -= (1 - p) * 0.12; mirror.scale.multiplyScalar(0.9 + 0.1 * p); }
      renderer.render(scene, camera);
    }
    setChar(0); requestAnimationFrame(animate);
    // ekspos buat verifikasi
    window.__paanz3d = { renderer, scene, camera, setChar: (v) => setChar(v), getState: () => ({ v: curV, part: react.part, bg: bgCur }) };
    console.log('[p3d] ready');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
