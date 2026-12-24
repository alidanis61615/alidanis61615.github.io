'use strict'
/* Rüzgâr Postası: kuş rüzgârda mektup toplar */
;(() => {
  const tuval = document.querySelector('#tuval'), c = tuval.getContext('2d'), W = 720, H = 1080, el = s => document.querySelector(s)
  let acik = false, t = 0, kalan = 45, puan = 0, can = 3, x = W / 2, hedef = null, tus = 0, nesne = [], sonra = 0, parla = 0, yazilar = [], once = 0, gorunur = true, rekor = 0
  try { rekor = +localStorage.getItem('ruzgar-rekor') || 0 } catch {} el('#rekor').textContent = rekor
  const Y = H * .74, ruzgar = () => Math.sin(t * .85) * 170 + Math.sin(t * .37 + 1) * 70
  const sekil = (renk, f) => { c.fillStyle = renk; c.beginPath(); f(); c.fill() }
  function bulut(bx, by, s, renk) { sekil(renk, () => { c.ellipse(bx, by, 90 * s, 34 * s, 0, 0, 7); c.moveTo(bx, by); c.ellipse(bx - 34 * s, by - 26 * s, 44 * s, 38 * s, 0, 0, 7); c.moveTo(bx, by); c.ellipse(bx + 30 * s, by - 34 * s, 52 * s, 46 * s, 0, 0, 7) }) }
  function sehir() {
    sekil('#2f98a5', () => { c.moveTo(0, 930); c.quadraticCurveTo(180, 840, 360, 915); c.quadraticCurveTo(540, 850, 720, 905); c.lineTo(720, H); c.lineTo(0, H) })
    sekil('#1d7c8a', () => {
      c.rect(120, 830, 62, 180); c.moveTo(108, 832); c.lineTo(151, 752); c.lineTo(194, 832)
      for (const [a, g, y] of [[0, 60, 950], [60, 56, 920], [190, 70, 940], [262, 48, 915], [312, 80, 955], [396, 50, 930], [640, 80, 940]]) c.rect(a, y, g, H - y)
      c.moveTo(610, 940); c.arc(548, 940, 62, 0, Math.PI, true); c.rect(470, 940, 156, 140)
      for (const m of [462, 624]) { c.rect(m, 850, 12, 200); c.moveTo(m - 3, 850); c.lineTo(m + 6, 812); c.lineTo(m + 15, 850) }
    })
    sekil('#0f5663', () => c.rect(0, 1010, W, 70))
  }
  function kus(kx, ky, e) {
    c.save(); c.translate(kx, ky); c.rotate(e); const k = Math.sin(t * 13) * 30
    sekil('#e8622a', () => { c.moveTo(-34, 6); c.lineTo(-96, -16); c.lineTo(-84, 22) })
    sekil('#ff7a3c', () => c.ellipse(0, 0, 58, 40, 0, 0, 7))
    sekil('#ffe3c7', () => c.ellipse(10, 14, 38, 22, 0, 0, 7))
    sekil('#ffd27a', () => { c.moveTo(52, -10); c.lineTo(88, 2); c.lineTo(52, 12) })
    sekil('#102a33', () => c.arc(32, -12, 6, 0, 7))
    sekil('#d9531f', () => { c.moveTo(-28, -8); c.quadraticCurveTo(-30, -64 - k, -62, -70 - k); c.quadraticCurveTo(6, -62 - k * .5, 20, -4) })
    sekil('#7a4a2a', () => c.roundRect(-22, 22, 40, 28, 6)); sekil('#ffd27a', () => c.rect(-6, 30, 8, 8)); c.restore()
  }
  function mektup(n) {
    c.save(); c.translate(n.x, n.y); c.rotate(Math.sin(t * 2 + n.f) * .22); sekil('#fff6e4', () => c.roundRect(-36, -25, 72, 50, 6))
    c.strokeStyle = '#d9a877'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-32, -21); c.lineTo(0, 6); c.lineTo(32, -21); c.stroke(); sekil('#e0453a', () => c.arc(0, 6, 8, 0, 7)); c.restore()
  }
  function firtina(n) { sekil('#ffd23f', () => { c.moveTo(n.x + 6, n.y + 14); c.lineTo(n.x - 22, n.y + 58); c.lineTo(n.x - 2, n.y + 56); c.lineTo(n.x - 12, n.y + 92); c.lineTo(n.x + 24, n.y + 44); c.lineTo(n.x + 4, n.y + 46); c.lineTo(n.x + 22, n.y + 14) }); bulut(n.x, n.y, .78, '#33415c') }
  function ciz() {
    c.setTransform(tuval.width / W, 0, 0, tuval.height / H, 0, 0)
    c.fillStyle = '#7fd4d4'; c.fillRect(0, 0, W, H); sekil('#a5e2dc', () => c.rect(0, 520, W, 560)); sekil('#ffe9b8', () => c.arc(560, 250, 78, 0, 7))
    const r = ruzgar()
    for (let i = 0; i < 4; i++) bulut(((i * 260 + t * 16 * (1 + i % 2)) % 1000) - 140, 150 + i * 150, .8 + i % 2 * .35, '#ffffffb0')
    sehir()
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.lineCap = 'round'; c.globalAlpha = Math.min(.8, Math.abs(r) / 200)
    for (let i = 0; i < 9; i++) { const u = r * .5, px = ((i * 137 + t * r * 1.6) % 800 + 800) % 800 - 40, py = 210 + i * 83; c.beginPath(); c.moveTo(px, py); c.lineTo(px + u, py); c.stroke() } c.globalAlpha = 1
    for (const n of nesne) n.kotu ? firtina(n) : mektup(n)
    if (parla <= 0 || Math.floor(parla * 12) % 2) kus(x, (acik ? Y : H * .4) + Math.sin(t * 5) * 8, Math.max(-.3, Math.min(.3, r / 900)))
    c.textAlign = 'center'; for (const y of yazilar) { c.globalAlpha = Math.min(1, y.o * 2); c.fillStyle = y.r; c.font = '800 54px Gabarito,sans-serif'; c.fillText(y.s, y.x, y.y) } c.globalAlpha = 1
    if (acik) {
      c.fillStyle = '#123b45'; c.font = '800 60px Gabarito,sans-serif'; c.textAlign = 'left'; c.fillText(puan, 104, 82); c.save(); c.translate(56, 62); c.scale(.8, .8); mektup({ x: 0, y: 0, f: -t * 2 }); c.restore()
      c.textAlign = 'center'; c.fillText(Math.ceil(kalan), W / 2, 82)
      for (let i = 0; i < 3; i++) sekil(i < can ? '#e0453a' : '#ffffff80', () => { const hx = 690 - i * 58, hy = 56; c.moveTo(hx - 20, hy + 26); c.bezierCurveTo(hx - 58, hy, hx - 36, hy - 32, hx - 20, hy - 12); c.bezierCurveTo(hx - 4, hy - 32, hx + 18, hy, hx - 20, hy + 26) })
    }
  }
  function adim(dt) {
    t += dt; if (!acik) return
    kalan -= dt; parla -= dt; const hiz = 1 + (45 - kalan) / 55
    if (hedef !== null) x += (hedef - x) * Math.min(1, dt * 9); x += tus * 560 * dt + ruzgar() * dt; x = Math.max(60, Math.min(W - 60, x))
    if ((sonra -= dt) <= 0) { sonra = .62 / hiz; const kotu = Math.random() < .3 + (45 - kalan) / 260; nesne.push({ x: 70 + Math.random() * (W - 140), y: -80, f: Math.random() * 6, kotu, v: (kotu ? 330 : 290) * hiz }) }
    nesne = nesne.filter(n => {
      n.y += n.v * dt; n.x += ruzgar() * .25 * dt; const d = Math.hypot(n.x - x, (n.y + (n.kotu ? 18 : 0)) - Y)
      if (d < (n.kotu ? 78 : 92)) {
        if (!n.kotu) { puan++; yazilar.push({ s: '+1', x: n.x, y: n.y - 40, o: .8, r: '#123b45' }); return false }
        if (parla <= 0) { can--; parla = 1.1; yazilar.push({ s: 'Ay!', x, y: Y - 90, o: .9, r: '#e0453a' }); navigator.vibrate?.(60); return false }
      } return n.y < H + 100
    })
    yazilar = yazilar.filter(y => { y.y -= 90 * dt; return (y.o -= dt) > 0 }); if (can <= 0 || kalan <= 0) son()
  }
  function basla() { acik = true; t = 0; kalan = 45; puan = 0; can = 3; x = W / 2; hedef = null; tus = 0; nesne = []; yazilar = []; sonra = .3; parla = 0; tuval.className = ''; el('#perde').hidden = true; el('#paylasdurum').textContent = '' }
  function son() {
    acik = false; tuval.className = 'bekle'; const yeni = puan > rekor; if (yeni) { rekor = puan; try { localStorage.setItem('ruzgar-rekor', rekor) } catch {} el('#rekor').textContent = rekor }
    el('#perde').hidden = false; el('#perdebas').textContent = `${puan} mektup`; el('#perdeyazi').textContent = yeni && puan ? 'Yeni rekorun bu. Daha iyisi gelir mi?' : can <= 0 ? 'Fırtına kazandı. Rövanş ister misin?' : 'Süre bitti. Bir tur daha?'; el('#oyna').textContent = 'Yeniden oyna'; el('#paylas').hidden = !puan
  }
  function dongu(s) { requestAnimationFrame(dongu); const dt = Math.min(.05, (s - once) / 1000); once = s; if (!gorunur || document.hidden) return; if (!acik && sakin && t) return; adim(dt); ciz() }
  const yer = e => { const r = tuval.getBoundingClientRect(); hedef = (e.clientX - r.left) / r.width * W }
  tuval.addEventListener('pointerdown', e => { if (acik) { tuval.setPointerCapture(e.pointerId); yer(e) } })
  tuval.addEventListener('pointermove', e => { if (acik && (e.pointerType === 'mouse' || e.buttons)) yer(e) })
  for (const o of ['pointerup', 'pointercancel']) tuval.addEventListener(o, e => { if (e.pointerType !== 'mouse') hedef = null })
  addEventListener('keydown', e => { if (!acik || !gorunur) return; const y = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (y) { tus = y; hedef = null; e.preventDefault() } })
  addEventListener('keyup', e => { if ((e.key === 'ArrowLeft' && tus < 0) || (e.key === 'ArrowRight' && tus > 0)) tus = 0 })
  el('#oyna').onclick = basla
  el('#paylas').onclick = () => meydanOku(`Rüzgâr Postası’nda ${puan} mektup topladım. Geçebilir misin?`, y => { el('#paylasdurum').textContent = y })
  new IntersectionObserver(g => { gorunur = g[0].isIntersecting }).observe(tuval)
  tuval.className = 'bekle'; document.fonts?.load('800 40px Gabarito').catch(() => {}); requestAnimationFrame(dongu)
  window.oyunTest = { durum: () => ({ acik, puan, can, kalan, x }), hizli: s => { kalan = s } }
})()
