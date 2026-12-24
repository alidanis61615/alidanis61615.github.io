'use strict'
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const SITE = 'https://alidanis61615.github.io'
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches

async function kopyala(yazi) {
  try { await navigator.clipboard.writeText(yazi); return true } catch {}
  const t = document.createElement('textarea'); t.value = yazi; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select()
  let oldu = false; try { oldu = document.execCommand('copy') } catch {} t.remove(); return oldu
}
async function meydanOku(yazi, durum) {
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: yazi, url: SITE }); return } catch (e) { if (e.name === 'AbortError') return } }
  durum(await kopyala(yazi + ' ' + SITE) ? 'Kopyalandı, arkadaşına yapıştır.' : yazi + ' ' + SITE)
}

/* Üst çubuk */
const menu = $('#menu'), menuDugme = $('#menudugme')
const menuAc = a => { menu.classList.toggle('acik', a); menuDugme.setAttribute('aria-expanded', a) }
menuDugme.onclick = () => menuAc(!menu.classList.contains('acik'))
menu.onclick = e => { if (e.target.closest('a')) menuAc(false) }
addEventListener('keydown', e => { if (e.key === 'Escape') menuAc(false) })
const bolumler = $$('main>section,footer')
let simdiki
function cubuk() {
  const b = bolumler.findLast(x => x.getBoundingClientRect().top <= 65) || bolumler[0]
  if (b === simdiki) return; simdiki = b
  const s = getComputedStyle(b), k = document.documentElement.style
  k.setProperty('--cubuk', s.backgroundColor); k.setProperty('--cubukyazi', s.color)
  $('meta[name=theme-color]').content = s.backgroundColor
  $('.yaz').style.cssText = b.id === 'python' ? 'background:#2a1207;color:#ffe3d3' : ''
  menu.querySelectorAll('a').forEach(a => a.hash === '#' + b.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
}
addEventListener('scroll', cubuk, { passive: true }); cubuk()

/* Hatayı bul: üç kod da çalışır, sonucu yanlıştır */
const turlar = [
  { dosya: 'sepet.py', beklenen: '120 TL', cikan: '240 TL', hata: 3, dogru: '        t += urun["tutar"]',
    kod: 'def toplam(sepet):\n    t = 0\n    for urun in sepet:\n        t += urun["tutar"] * urun["adet"]\n    return t\n\nsepet = [{"ad": "Kahve", "adet": 2, "tutar": 120}]\nprint(toplam(sepet), "TL")',
    neden: 'Tutar zaten iki kahvenin parası. Adetle bir daha çarpınca müşteri iki kat öder.', ipucu: 'İki kahve toplam 120 TL. Adet kaç kere hesaba girmiş?' },
  { dosya: 'indirim.py', beklenen: '180 TL', cikan: '190 TL', hata: 3, dogru: '    indirim = fiyat * yuzde // 100',
    kod: 'def indirimli(fiyat, yuzde):\n    if yuzde > 100:\n        return 0\n    indirim = yuzde\n    return fiyat - indirim\n\nprint(indirimli(200, 10), "TL")',
    neden: 'Yüzde 10 yerine 10 lira düşmüş. 200 liranın yüzde 10’u 20 lira eder.', ipucu: '200 liranın yüzde 10’u kaç lira?' },
  { dosya: 'not.py', beklenen: 'Geçti', cikan: 'Kaldı', hata: 3, dogru: '    if ortalama >= 50:',
    kod: 'def gecti_mi(notlar):\n    toplam = sum(notlar)\n    ortalama = toplam / len(notlar)\n    if ortalama > 50:\n        return "Geçti"\n    return "Kaldı"\n\nprint(gecti_mi([40, 60]))',
    neden: 'Geçme notu 50. Büyüktür işareti tam 50 alanı bırakıyor, eşittir de gerekiyordu.', ipucu: '40 ile 60’ın ortalaması tam 50. Geçme notu da 50.' }]
const boya = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/("[^"]*")|\b(def|for|in|return|if)\b|\b(\d+)\b|\b([a-zçğıöşü_]+)(?=\()/g, (m, a, k, n, f) => `<span class="${a ? 's' : k ? 'k' : n ? 'n' : 'f'}">${m}</span>`)
let tur = 0, sayac = 0, basla = 0, saat = 0, yanlis = 0, bitti = false
const sureYaz = () => { $('#sure').textContent = Math.floor(sayac + (basla ? (performance.now() - basla) / 1000 : 0)) + ' sn' }
const saatiAc = () => { if (basla || bitti) return; basla = performance.now(); saat = setInterval(sureYaz, 250) }
const saatiDur = () => { if (basla) sayac += (performance.now() - basla) / 1000; basla = 0; clearInterval(saat); sureYaz() }
function satirYap(yazi, no) {
  const girinti = yazi.length - yazi.trimStart().length, b = document.createElement(yazi.trim() ? 'button' : 'div')
  b.className = 'satir'; if (yazi.trim()) b.type = 'button'
  b.innerHTML = `<i aria-hidden="true">${no}</i><code class="gir" style="--gir:${girinti * .55}em">${boya(yazi.trim())}</code>`; return b
}
function turKur() {
  const t = turlar[tur], kutu = $('#satirlar'); yanlis = 0; bitti = false; kutu.replaceChildren()
  $('#dosya').textContent = t.dosya; $('#beklenen').textContent = t.beklenen; $('#cikan').textContent = t.cikan
  $('#cikan').parentNode.className = 'kotu'; $('#yorum').textContent = 'Hangi satır yanlış?'; $('#ilerle').hidden = true
  $$('#turlar li').forEach((l, i) => { l.className = i < tur ? 'tamam' : ''; i === tur ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current') })
  t.kod.split('\n').forEach((y, i) => {
    const b = satirYap(y, i + 1); kutu.append(b); if (b.tagName !== 'BUTTON') return
    b.onclick = () => {
      saatiAc()
      if (i !== t.hata) { yanlis++; b.classList.remove('yanlis'); void b.offsetWidth; b.classList.add('yanlis'); setTimeout(() => b.classList.remove('yanlis'), 900); $('#yorum').textContent = yanlis > 1 ? 'İpucu: ' + t.ipucu : 'Bu satır doğru çalışıyor. Bir daha bak.'; return }
      saatiDur(); bitti = true; b.classList.add('buldu')
      const d = satirYap(t.dogru, '✓'); d.classList.add('duzelt'); d.disabled = true; b.after(d)
      kutu.querySelectorAll('button').forEach(x => { x.disabled = true })
      $('#cikan').textContent = t.beklenen; $('#cikan').parentNode.className = 'iyi'
      const son = tur === 2; $$('#turlar li')[tur].classList.add('tamam')
      $('#yorum').textContent = 'Buldun! ' + t.neden + (son ? ` Üçünü ${Math.max(1, Math.floor(sayac))} saniyede bitirdin.` : '')
      $('#ilerle').hidden = false; $('#ilerle').textContent = son ? 'Arkadaşına meydan oku' : 'Sıradaki kod'
    }
  })
}
$('#ilerle').onclick = () => {
  if (tur < 2) { tur++; turKur(); $('#satirlar button').focus({ preventScroll: true }); saatiAc(); return }
  meydanOku(`Üç koddaki hatayı ${Math.max(1, Math.floor(sayac))} saniyede buldum. Sen kaç saniyede bulursun?`, y => { $('#yorum').textContent = y })
}
turKur()
new IntersectionObserver(x => { if (bitti) return; if (x[0].isIntersecting) saatiAc(); else saatiDur() }, { threshold: .7 }).observe($('#satirlar'))

/* Doyakal: logodan ısır */
const isirik = [[80, 22], [84, 42], [78, 66], [62, 82], [58, 26], [60, 52], [40, 80], [34, 24], [38, 52], [24, 70], [22, 40]]
const sozler = ['Isır', 'Afiyet olsun', 'Bir lokma daha', 'Yavaş ye', 'Çok acıkmışsın', 'Bana da bırak', 'Az kaldı', 'Son lokmalar', 'Tabağı sıyır', 'Bitiyor', 'Son lokma', 'Doydun mu? Bir daha']
let lokma = 0
$('#isir').onclick = () => {
  const g = $('#lokmalar'); if (lokma === isirik.length) { g.replaceChildren(); lokma = 0; $('#isirsoz').textContent = sozler[0]; return }
  const [x, y] = isirik[lokma++]
  for (const [a, b, r] of [[0, 0, 15], [-9, -9, 9], [9, 9, 9], [-11, 6, 9], [6, -12, 9]]) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x + a); c.setAttribute('cy', y + b); c.setAttribute('r', r); g.append(c) }
  $('#isirsoz').textContent = sozler[lokma]; if (sakin) return
  const kutu = $('#isir'), w = kutu.clientWidth
  for (let i = 0; i < 9; i++) {
    const k = document.createElement('span'); k.className = 'kirinti'; k.style.left = (x - 8) / 88 * w + 'px'; k.style.top = (y - 6) / 88 * w + 'px'; kutu.append(k)
    const a = Math.random() * 6.3, u = 40 + Math.random() * 60
    k.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * u}px,${Math.sin(a) * u - 30}px) rotate(200deg)`, offset: .4 }, { transform: `translate(${Math.cos(a) * u * 1.3}px,${190 + Math.random() * 60}px) rotate(500deg) scale(.4)`, opacity: 0 }], { duration: 850, easing: 'ease-out' }).onfinish = () => k.remove()
  }
}

/* İletişim */
const mesajlar = {
  fikir: 'Merhaba Ali, siteni gezdim. Bir uygulama fikrim var: \n\nKısaca şunu yapmasını istiyorum: ',
  marka: 'Merhaba Ali, Code With Ali’yi takip ediyorum. Birlikte içerik yapmak isteriz.\n\nMarkamız: \nAklımızdaki içerik: ',
  is: 'Merhaba Ali, projelerini inceledim. Sana bir iş teklifimiz var.\n\nŞirket: \nPozisyon: ',
  isletme: 'Merhaba Ali, işletmem Doyakal’da olsun isterim, yayına çıkınca haber ver.\n\nİşletme adı: \nSemt: ',
  selam: 'Selam Ali, siteni gezdim, çok beğendim. En çok şunu sevdim: ' }
const konular = { fikir: 'Uygulama fikrim var', marka: 'İçerik iş birliği', is: 'İş teklifi', isletme: 'İşletmem Doyakal’da olsun', selam: 'Selam' }
let konu = 'fikir'
const mesaj = $('#mesaj'), postala = () => { $('#gonder').href = `mailto:alidanis61615@gmail.com?subject=${encodeURIComponent(konular[konu])}&body=${encodeURIComponent(mesaj.value)}` }
function konuSec(k) { konu = k; mesaj.value = mesajlar[k]; $$('#konular button').forEach(b => b.setAttribute('aria-pressed', b.dataset.konu === k)); $('#durum').textContent = ''; postala() }
$('#konular').onclick = e => { const b = e.target.closest('button'); if (b) konuSec(b.dataset.konu) }
$$('a[data-konu]').forEach(a => a.addEventListener('click', () => konuSec(a.dataset.konu)))
mesaj.oninput = postala; konuSec('fikir')
$('#dm').onclick = async () => {
  const oldu = await kopyala(mesaj.value)
  $('#durum').innerHTML = (oldu ? 'Mesaj kopyalandı. ' : 'Kopyalanamadı, mesajı elle seçip kopyala. ') + '<a href="https://ig.me/m/thecodewithali_">Instagram’da sohbeti aç</a> ve yapıştır.'
}
