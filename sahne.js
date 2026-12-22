/* 18 ajan = 18 klavye tuşu. Kaydırdıkça beş şekil arasında uçarlar:
   0 yörünge (portre), 1 klavye (Ajans 61), 2 cihaz (projeler), 3 basamak (Python), 4 </> (iletişim)
   Birim pikseldir: z=0 düzleminde 1 birim = ekranda 1 piksel. Böylece şekiller
   sayfadaki .sahne kutularının tam yerine oturur. */
import * as T from './vendor/three.module.min.js';

const kok = document.documentElement;
if (kok.classList.contains('uc')) {
  try { baslat(); } catch (e) { kok.classList.remove('uc', 'hazir'); console.error(e); }
}

function baslat() {
  const N = 18, PI = Math.PI;
  const mobil = matchMedia('(max-width:860px)').matches || matchMedia('(pointer:coarse)').matches;
  const sinir = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const yumus = (a, b, x) => { x = sinir((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const kar = (a, b, t) => a + (b - a) * t;
  const yaklas = (a, b, hiz, dt) => a + (b - a) * (1 - Math.exp(-hiz * dt));

  /* ---------- Kurulum ---------- */
  const tuval = document.getElementById('tuval');
  const cizer = new T.WebGLRenderer({ canvas: tuval, alpha: true, antialias: true, powerPreference: 'high-performance' });
  cizer.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.75 : 2));
  cizer.shadowMap.enabled = true;
  cizer.shadowMap.type = T.PCFShadowMap;
  const sahne = new T.Scene();
  const kamera = new T.PerspectiveCamera(32, 1, 10, 9000);

  /* Yumuşak stüdyo yansımaları: bir kez hesaplanır */
  {
    const oda = new T.Scene(), kutu = new T.BoxGeometry();
    const ekle = (r, g, x, y, z, a, b, c, ic) => {
      const m = new T.Mesh(kutu, new T.MeshBasicMaterial({ color: new T.Color(r).multiplyScalar(g), side: ic ? T.BackSide : T.FrontSide }));
      m.position.set(x, y, z); m.scale.set(a, b, c); oda.add(m);
    };
    ekle('#b9c9c0', .75, 0, 0, 0, 20, 20, 20, true);
    ekle('#ffffff', 9, -4, 8, 5, 8, .4, 6);
    ekle('#eaffd0', 5, 9, 1, 3, .4, 7, 5);
    ekle('#ffffff', 3, 0, -2, 9.5, 9, 3, .3);
    const p = new T.PMREMGenerator(cizer);
    sahne.environment = p.fromScene(oda, .04).texture;
    sahne.environmentIntensity = .62;
    p.dispose();
  }
  const isik = new T.DirectionalLight('#ffffff', 2.1);
  isik.castShadow = true;
  isik.shadow.mapSize.set(mobil ? 1024 : 2048, mobil ? 1024 : 2048);
  isik.shadow.radius = 5; isik.shadow.normalBias = 1.2;
  sahne.add(isik, isik.target);
  const zemin = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ color: '#0b241f', opacity: .12, depthWrite: false }));
  zemin.receiveShadow = true;
  sahne.add(zemin);

  /* ---------- Tuşlar ---------- */
  const yuvarlak = (w, h, r) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5);
    return s;
  };
  const levha = (w, h, d, r, pah = d * .3) => {
    const g = new T.ExtrudeGeometry(yuvarlak(w - 2 * pah, h - 2 * pah, Math.max(.001, r - pah)), { depth: d - 2 * pah, bevelSize: pah, bevelThickness: pah, bevelSegments: 4, curveSegments: 10 });
    g.translate(0, 0, pah);
    return g;
  };
  const BOY = .6;
  const tusG = levha(1, 1, BOY, .24, .1);
  { // üstü daralan gerçek tuş formu
    const p = tusG.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 - .2 * (p.getZ(i) / BOY); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); }
    tusG.computeVertexNormals();
  }
  const isaretG = new T.PlaneGeometry(.56, .56);
  const YAZI = ['{', '?', '}', '(', ')', '#', '[', ']', '+', '"', '*', '&', '<', '/', '>', ':', '=', '_'];
  const yaziDoku = h => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '800 96px Manrope,Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const o = x.measureText(h); x.fillText(h, 64, 64 + (o.actualBoundingBoxAscent - o.actualBoundingBoxDescent) / 2);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  };
  const R = { koyu: new T.Color('#1b5546'), cimen: new T.Color('#b6f556'), krem: new T.Color('#f3f7ec'), cam: new T.Color('#2f8a70'), murekkep: new T.Color('#0d2a24') };
  const palet = [R.koyu, R.cimen, R.krem];
  const tuslar = YAZI.map((h, i) => {
    const m = new T.MeshStandardMaterial({ color: palet[i % 3], roughness: .42, metalness: 0 });
    const g = new T.Mesh(tusG, m); g.castShadow = g.receiveShadow = true;
    const y = new T.Mesh(isaretG, new T.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    y.position.z = BOY + .004; g.add(y); sahne.add(g);
    return { g, m, y, sira: ((i * 7) % N) / (N - 1), eksen: new T.Vector3(Math.sin(i * 2.4), Math.cos(i * 1.7), .35).normalize(), bas: -9, vurgu: 0 };
  });
  const yazilar = () => tuslar.forEach((t, i) => { t.y.material.map?.dispose(); t.y.material.map = yaziDoku(YAZI[i]); t.y.material.needsUpdate = true; });
  yazilar();
  document.fonts?.load('800 96px Manrope').then(() => { yazilar(); kirli = 2; });

  /* ---------- Portre, klavye gövdesi, cihazlar ---------- */
  const yukle = new T.TextureLoader();
  let bekleyen = 1;
  const doku = u => { const t = yukle.load(u, () => { kirli = 2; if (u === 'ali.jpg') bekleyen = 0; }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const parca = (g, renk, puruz = .5) => { const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: renk, roughness: puruz })); m.castShadow = m.receiveShadow = true; return m; };

  const portre = new T.Group();
  {
    const govde = parca(levha(2.2, 2.2, .16, 1.1, .05), '#cdeed2'); govde.geometry.translate(0, 0, -.16);
    const yuz = new T.Mesh(new T.CircleGeometry(.97, 72), new T.MeshBasicMaterial({ map: doku('ali.jpg') })); yuz.position.z = .006;
    portre.add(govde, yuz); sahne.add(portre);
  }
  const kasa = parca(levha(6.9, 3.7, .42, .45, .12), '#12453a', .55); sahne.add(kasa);

  const ekranG = (w, h, r) => {
    const g = new T.ShapeGeometry(yuvarlak(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    return g;
  };
  const cihazlar = [['paket.webp', 0], ['task.webp', 1], ['kalori.webp', 1], ['oku.webp', 0]].map(([u, tel]) => {
    const w = tel ? .86 : 1.8, h = tel ? w * 1320 / 648 : w * .625, k = tel ? .035 : .04, g = new T.Group();
    const govde = parca(levha(w + 2 * k, h + 2 * k, tel ? .1 : .06, tel ? .13 : .07, .02), '#12302a', .35);
    govde.geometry.translate(0, 0, tel ? -.1 : -.06);
    const ekran = new T.Mesh(ekranG(w, h, tel ? .1 : .04), new T.MeshBasicMaterial({ map: doku(u) })); ekran.position.z = .004;
    g.add(govde, ekran); sahne.add(g); return { g, tel };
  });

  /* ---------- Sayfa ölçüleri ---------- */
  const kutu = [...document.querySelectorAll('[data-sahne]')];
  const isler = document.getElementById('isler'), pin = isler.querySelector('.pin');
  let W = 1, H = 1, gor = 1, olcu = [], gecis = [];
  function olc() {
    W = tuval.clientWidth; H = tuval.clientHeight; gor = innerHeight;
    if (!W || !H) return;
    cizer.setSize(W, H, false);
    kamera.aspect = W / H; kamera.position.z = H / 2 / Math.tan(kamera.fov * PI / 360);
    kamera.near = kamera.position.z * .15; kamera.far = kamera.position.z * 4; kamera.updateProjectionMatrix();
    const y0 = scrollY, iT = isler.getBoundingClientRect().top + y0, pT = pin.getBoundingClientRect().top;
    olcu = kutu.map(k => {
      const r = k.getBoundingClientRect(), sabit = pin.contains(k);
      const gir = sabit ? iT + r.top - pT + r.height / 2 : r.top + y0 + r.height / 2;
      return { x: r.left + r.width / 2 - W / 2, w: r.width, h: r.height, gir, cik: sabit ? gir + isler.offsetHeight - pin.offsetHeight : gir, ust: iT, sabit, bas: k.closest('section,footer').getBoundingClientRect().top + y0 };
    });
    const son = kok.scrollHeight - gor;
    gecis = olcu.slice(1).map((b, j) => {
      let a0 = olcu[j].cik - gor * .32, a1 = Math.min(b.gir - gor * (mobil ? .7 : .6), b.bas, son - 4);
      a0 = Math.max(a0, a1 - gor * (mobil ? .55 : .8)); // uçuş kısa sürsün, okunan yazının önünde durmasın
      if (a1 - a0 < gor * .35) { const o = (a0 + a1) / 2; a0 = o - gor * .175; a1 = Math.min(o + gor * .175, son - 4); }
      return [Math.max(a0, 1), a1];
    });
    zemin.scale.set(W * 2.2, H * 2.2, 1); zemin.position.z = -Math.min(W, H) * (mobil ? .13 : .22);
    const yk = Math.max(W, H) * .72;
    isik.position.set(-W * .28, H * .62, H * 1.1); isik.target.position.set(0, 0, 0);
    Object.assign(isik.shadow.camera, { left: -yk, right: yk, top: yk, bottom: -yk, near: 1, far: H * 4 }); isik.shadow.camera.updateProjectionMatrix();
    kirli = 3;
  }
  const merkezY = (o, y) => {
    let e = o.gir - y;
    if (o.sabit) { const uzun = o.cik - o.gir; e = o.gir - y + sinir(y - o.ust, 0, uzun); }
    return H / 2 - e;
  };

  /* ---------- Şekiller: her biri i. tuşun yerini yazar ---------- */
  const E = new T.Euler(), qA = new T.Quaternion(), qB = new T.Quaternion(), v = new T.Vector3();
  const donus = (q, x, y, z = 0) => q.setFromEuler(E.set(x, y, z, 'XYZ'));
  let evre = 0, evreH = 0, proje = 0, projeH = 0, fx = 0, fy = 0, fxH = 0, fyH = 0, sureO = 0, tur = 0;
  let asama = 0, ders = -1;
  const SECILI = [1, 9, 16];
  const SUTUN = [1, 2, 4, 5, 6], sutunu = [], kati = [];
  SUTUN.forEach((n, c) => { for (let k = 0; k < n; k++) { sutunu.push(c); kati.push(k); } });
  const KOD = [[2, 2], [1, 1], [0, 0], [1, -1], [2, -2],
    [3.55, -3], [3.9, -2], [4.25, -1], [4.6, 0], [4.95, 1], [5.3, 2], [5.65, 3],
    [7.2, 2], [8.2, 1], [9.2, 0], [8.2, -1], [7.2, -2], [10.9, -2]];

  /* çıktı: o.p konum, o.q yön, o.s boy; o.n tuşun "yukarı" yönündeki kaldırma */
  const sekil = [
    (i, o, k) => { // portre çevresinde eğik yörünge
      const u = Math.min(k.w, k.h * .98) / 2, a = i / N * 2 * PI + tur, r = u * .96, eg = 1.08 + fyH * .12;
      const x = r * Math.cos(a), y = r * Math.sin(a);
      v.set(x, y * Math.cos(eg), y * -Math.sin(eg)).applyAxisAngle(Z, -.24 + fxH * .06);
      o.p.copy(v); donus(o.q, -.5 + .35 * Math.sin(a * 2 + i), .5 * Math.cos(a) + .2 * Math.sin(i), .3 * Math.sin(a + i * 2)); o.s = u * .2;
    },
    (i, o, k) => { // 3x6 klavye
      const b = Math.min(k.w / 6.9, k.h / 4.3), s = i % 6 - 2.5, r = 1 - Math.floor(i / 6);
      donus(o.q, -.82 + fyH * .1, 0, .3 + fxH * .1);
      o.p.set(s * 1.08 * b, r * 1.08 * b, (.25 + tuslar[i].vurgu * .75) * b).applyQuaternion(o.q); o.s = b;
    },
    (i, o, k) => { // web projesinde klavye, telefonda halka
      const u = cihazBoy(k), t = projeH < 1 ? 1 - projeH : projeH < 2 ? 0 : projeH - 2, e = yumus(0, 1, sinir(t * 1.5 - tuslar[i].sira * .5));
      const a = i / N * 2 * PI + projeH * 2.1 + fxH * .15, r = u * .98;
      v.set(r * Math.cos(a), -u * .5 + r * .34 * Math.sin(a), r * .8 * -Math.sin(a) - u * .1);
      donus(qA, -1.05, 0, a * 2);
      const b = u * .245, s = i % 6 - 2.5, sr = Math.floor(i / 6);
      donus(qB, -1.02 + fyH * .06, 0, 0);
      o.p.set(s * 1.1 * b, -sr * 1.1 * b, 0).applyQuaternion(qB); o.p.y -= u * .44; o.p.z += u * .2;
      o.p.lerpVectors(v, o.p, e); o.q.slerpQuaternions(qA, qB, e); o.s = kar(u * .17, b, e);
    },
    (i, o, k) => { // beş basamak
      const b = Math.min(k.w / 6.3, k.h / 6.2), c = sutunu[i];
      donus(o.q, -1.06 + fyH * .08, 0, .5 + fxH * .12);
      o.p.set((c - 2) * 1.12 * b, 0, (kati[i] * BOY * 1.03 - 1.7 + tuslar[i].vurgu * (.18 + kati[i] * .16)) * b).applyQuaternion(o.q); o.s = b;
    },
    (i, o, k) => { // </> ve imleç
      const b = Math.min(k.w / 12.6, k.h / 7.6), [x, y] = KOD[i];
      donus(qB, .12 + fyH * .16, -.3 + fxH * .22);
      donus(o.q, 0, 0, i > 4 && i < 12 ? -.33 : 0).premultiply(qB);
      o.p.set((x - 5.3) * b, y * b, 0).applyQuaternion(qB); o.s = b * (i === 17 ? (imlec ? 1.05 : .001) : 1.02);
    },
  ];
  const Z = new T.Vector3(0, 0, 1);
  const cihazBoy = k => Math.min(k.w * .5, k.h * .49);
  const renk = (e, i, c) => {
    const vr = tuslar[i].vurgu;
    if (e === 1) return c.copy(i % 3 === 2 ? R.krem : R.cam).lerp(R.cimen, vr);
    if (e === 3) return c.copy(sutunu[i] % 2 ? R.cam : R.koyu).lerp(R.cimen, vr);
    if (e === 4) return c.copy(i === 17 ? R.krem : R.cimen);
    return c.copy(palet[i % 3]);
  };
  const oA = { p: new T.Vector3(), q: new T.Quaternion(), s: 1 }, oB = { p: new T.Vector3(), q: new T.Quaternion(), s: 1 };
  const cA = new T.Color(), cB = new T.Color(), yon = new T.Vector3(), takla = new T.Quaternion();
  let imlec = true;

  /* ---------- Etkileşim ---------- */
  const dalga = (kaynak, t0) => tuslar.forEach((t, i) => { t.bas = t0 + (Math.abs(i % 6 - kaynak % 6) + Math.abs(Math.floor(i / 6) - Math.floor(kaynak / 6))) * .055; });
  document.addEventListener('secim', e => {
    const { tur: t, no } = e.detail;
    if (t === 'asama') { asama = no; dalga(SECILI[no], saat); }
    if (t === 'ders') { ders = no; }
    if (t === 'kopya') tuslar.forEach((k, i) => { k.bas = saat + i * .035; });
    uyan();
  });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { fx = e.clientX / W * 2 - 1; fy = e.clientY / gor * 2 - 1; uyan(); }, { passive: true });
  const isin = new T.Raycaster(), nokta = new T.Vector2();
  addEventListener('pointerdown', e => { // sahnede bir tuşa dokununca basılır
    if (!e.target.closest?.('.sahne')) return;
    nokta.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); isin.setFromCamera(nokta, kamera);
    const v0 = isin.intersectObjects(tuslar.map(t => t.g), false)[0];
    if (!v0) return;
    const no = tuslar.findIndex(t => t.g === v0.object);
    Math.round(evreH) === 1 ? dalga(no, saat) : (tuslar[no].bas = saat);
    uyan();
  }, { passive: true });

  /* ---------- Döngü: yalnızca bir şey kımıldıyorsa çizer ---------- */
  let saat = 0, onceki = 0, sonY = -1, kirli = 3, calisiyor = false;
  function kare(ms) {
    if (document.hidden) { calisiyor = false; return; }
    const dt = Math.min(.05, (ms - onceki) / 1000 || .016); onceki = ms; saat += dt;
    const y = scrollY;
    evre = 0; for (const [a, b] of gecis) evre += sinir((y - a) / (b - a));
    const po = olcu[2], ham = sinir((y - po.ust) / (po.cik - po.gir)) * 3, ta = Math.min(2, Math.floor(ham));
    proje = ta + yumus(.28, .72, ham - ta);
    const e0 = evreH, p0 = projeH;
    evreH = yaklas(evreH, evre, 9, dt); projeH = yaklas(projeH, proje, 10, dt);
    if (Math.abs(evreH - evre) < 5e-4) evreH = evre; if (Math.abs(projeH - proje) < 5e-4) projeH = proje;
    fxH = yaklas(fxH, fx, 5, dt); fyH = yaklas(fyH, fy, 5, dt);
    document.dispatchEvent(new CustomEvent('proje', { detail: Math.round(proje) }));
    const im = evreH > 3 ? saat % 1.2 < .7 : true;

    let hareket = evreH !== e0 || projeH !== p0 || evreH !== evre || projeH !== proje || y !== sonY || Math.abs(fxH - fx) + Math.abs(fyH - fy) > .004 || im !== imlec || evreH < .98;
    tuslar.forEach((t, i) => {
      const h = Math.round(evreH) === 1 ? +(i === SECILI[asama]) : Math.round(evreH) === 3 ? +(sutunu[i] === ders) : 0;
      if (Math.abs(t.vurgu - h) > .002) { t.vurgu = yaklas(t.vurgu, h, 10, dt); hareket = true; } else t.vurgu = h;
      if (saat < t.bas + .6) hareket = true;
    });
    imlec = im; sonY = y;
    if (evreH < 1) tur += dt * .22;
    if (hareket || kirli > 0) { kirli--; ciz(y); }
    if (!kok.classList.contains('hazir') && !bekleyen) kok.classList.add('hazir');
    requestAnimationFrame(kare);
  }
  function ciz(y) {
    const j = Math.min(3, Math.floor(evreH)), f = evreH - j, A = olcu[j], B = olcu[j + 1], yA = merkezY(A, y), yB = merkezY(B, y);
    tuslar.forEach((t, i) => {
      const e = yumus(0, 1, sinir(f * 1.5 - t.sira * .5)), yay = Math.sin(PI * e);
      if (e < 1) { sekil[j](i, oA, A); oA.p.x += A.x; oA.p.y += yA; }
      if (e > 0) { sekil[j + 1](i, oB, B); oB.p.x += B.x; oB.p.y += yB; }
      if (e === 0) { oB.p.copy(oA.p); oB.q.copy(oA.q); oB.s = oA.s; }
      if (e === 1) { oA.p.copy(oB.p); oA.q.copy(oB.q); oA.s = oB.s; }
      const g = t.g;
      g.position.lerpVectors(oA.p, oB.p, e);
      g.position.x += yay * Math.cos(i * 2.4) * Math.min(W * .1, 130);
      g.position.y += yay * Math.sin(i * 2.4) * H * .07;
      g.position.z += yay * H * .16;
      g.quaternion.slerpQuaternions(oA.q, oB.q, e);
      if (yay > .001) g.quaternion.multiply(takla.setFromAxisAngle(t.eksen, e * 2 * PI));
      g.scale.setScalar(kar(oA.s, oB.s, e) * (1 + yay * (mobil ? -.4 : .12)));
      const bt = (saat - t.bas) / .42;
      if (bt > 0 && bt < 1) g.position.addScaledVector(yon.set(0, 0, 1).applyQuaternion(g.quaternion), -Math.sin(PI * bt) * .34 * g.scale.x);
      t.m.color.copy(renk(j, i, cA)).lerp(renk(j + 1, i, cB), e);
      const c = t.m.color, parlak = c.r * .3 + c.g * .6 + c.b * .1;
      t.y.material.color.copy(parlak > .42 ? R.murekkep : R.krem);
    });

    /* portre: madeni para gibi dönerek çıkar */
    const pk = 1 - yumus(.05, .7, evreH); portre.visible = pk > .01;
    if (portre.visible) {
      const u = Math.min(olcu[0].w, olcu[0].h * .98) / 2;
      portre.position.set(olcu[0].x, merkezY(olcu[0], y), 0); portre.scale.setScalar(u * .61 * pk);
      portre.rotation.set(fyH * .16 + Math.sin(tur * 3) * .03, fxH * .24 + Math.sin(tur * 2.2) * .07 + (1 - pk) * PI * 1.5, 0);
    }
    /* klavye gövdesi */
    const kk = yumus(.62, 1, evreH) * (1 - yumus(1.02, 1.4, evreH)); kasa.visible = kk > .01;
    if (kasa.visible) {
      const o = olcu[1], b = Math.min(o.w / 6.9, o.h / 4.3);
      donus(kasa.quaternion, -.82 + fyH * .1, 0, .3 + fxH * .1);
      kasa.position.set(0, 0, (-.42 - (1 - kk) * 3) * b).applyQuaternion(kasa.quaternion); kasa.position.x += o.x; kasa.position.y += merkezY(o, y);
      kasa.scale.setScalar(b * kk);
    }
    /* cihazlar: dikey eksende dönen vitrin */
    const ck = yumus(1.5, 2, evreH) * (1 - yumus(2.02, 2.5, evreH)), o = olcu[2], u = cihazBoy(o), oy = merkezY(o, y);
    cihazlar.forEach((c, n) => {
      const d = n - projeH, b = (1 - yumus(.35, .95, Math.abs(d))) * ck; c.g.visible = b > .01;
      if (!c.g.visible) return;
      const a = d * 2.1;
      c.g.position.set(o.x + Math.sin(a) * u * .9, oy + (c.tel ? u * .06 : u * .4) - (1 - ck) * u * .5, (Math.cos(a) - 1) * u * .9);
      c.g.rotation.set(c.tel ? -.04 + fyH * .1 : -.1 + fyH * .06, a + (c.tel ? -.3 : 0) + fxH * .2 + (1 - ck) * 1.2, c.tel ? .05 : 0);
      c.g.scale.setScalar(u * b);
    });
    cizer.render(sahne, kamera);
  }
  function uyan() { if (!calisiyor && !document.hidden) { calisiyor = true; onceki = performance.now(); requestAnimationFrame(kare); } }

  olc();
  new ResizeObserver(olc).observe(document.body);
  addEventListener('resize', olc);
  document.addEventListener('visibilitychange', uyan);
  tuval.addEventListener('webglcontextlost', () => kok.classList.remove('uc', 'hazir'));
  /* yenilemede doğru şekilden başla */
  for (const [a, b] of gecis) evreH += sinir((scrollY - a) / (b - a));
  uyan();
}
