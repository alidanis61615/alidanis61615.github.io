/* Ofis: kişi kartı her cihazda çalışır, 3D sahne destekleniyorsa sonradan yüklenir */
const ekip = {
  Fikriye: ['İşi planlıyor', 'Sabah herkese iş dağıtırım. Kim boş duruyor, hemen görürüm.'],
  Atlas: ['İçerik fikri buluyor', 'Bugün ne konuşuluyor? On fikir getiririm, dokuzu elenir.'],
  Pusula: ['Rakip planı hazırlıyor', 'Başkaları ne yapmış, biz neyi farklı yaparız, ona bakarım.'],
  Kalem: ['Senaryo yazıyor', 'İlk üç saniye sıkıcıysa hepsini silip baştan yazarım.'],
  Pixel: ['Kapağı tarif ediyor', 'Kapak küçücük ekranda okunmuyorsa olmamıştır.'],
  Kare: ['Kurgu planı çıkarıyor', 'Hangi saniyede ne görünecek, ben söylerim.'],
  Rota: ['Instagram metnini yazıyor', 'Açıklama kısa olsun, ilk cümle okutsun.'],
  Viral: ['Kısa video fikri üretiyor', 'Adım iddialı, farkındayım. Deneye deneye.'],
  Bağ: ['LinkedIn yazısı hazırlıyor', 'Aynı işi bir de takım elbiseyle anlatırım.'],
  Echo: ['Yorumlara yanıt taslağı yazıyor', 'Her soru cevap bekler. Taslağı ben yazarım, Ali bakar.'],
  Metrik: ['Ölçüm planı yapıyor', 'Tuttu mu, tutmadı mı? Rakam konuşsun.'],
  Zirve: ['Arama kelimelerini seçiyor', 'İnsanlar ne yazıp arıyor, onu bulurum.'],
  Denge: ['Maliyeti not ediyor', 'Güzel fikir. Peki kaça patlar?'],
  Marka: ['Marka notu hazırlıyor', 'İş birliği gelirse önce bize uyuyor mu, ona bakarım.'],
  Dev: ['Teknik planı yazıyor', 'Çalışıyorsa dokunma derler. Ben yine de bakarım.'],
  Kontrol: ['İşi kontrol ediyor', 'Kusura bakma, bu olmamış. Geri gönderiyorum.'],
  Ritim: ['Müzik ve ses planı yapıyor', 'Kesme vuruşa denk gelsin, gerisi kolay.'],
  Takvim: ['Yayın saati öneriyor', 'İyi iş yanlış saatte kaybolur.'],
  Ali: ['Ofisin tek insanı', 'Onlar hazırlar, ben test ederim. Son karar bende.'] }
const q = s => document.querySelector(s), sahne = q('#sahne'), cubuk = q('#ekip')
let ofis = null, secili = null
const dugmeler = {}
for (const ad of Object.keys(ekip)) { if (ad === 'Ali') continue; const b = document.createElement('button'); b.type = 'button'; b.textContent = ad; b.setAttribute('aria-pressed', 'false'); b.onclick = () => sec(secili === ad ? null : ad); cubuk.append(b); dugmeler[ad] = b }
function sec(ad) {
  secili = ad
  for (const n in dugmeler) dugmeler[n].setAttribute('aria-pressed', n === ad)
  q('#kartipucu').hidden = !!ad; q('#kartkisi').hidden = q('#geri').hidden = !ad; q('#sonraki').textContent = ad ? 'Sıradaki' : 'Biriyle tanış'
  if (!ad) { ofis?.home(); return }
  q('#kisiad').textContent = ad; q('#kisigorev').textContent = ekip[ad][0]; q('#kisisoz').textContent = `“${ekip[ad][1]}”`
  const b = dugmeler[ad]; if (b) cubuk.scrollTo({ left: b.offsetLeft - cubuk.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' })
  ofis?.focus(ad)
}
q('#geri').onclick = () => sec(null)
q('#sonraki').onclick = () => { const a = Object.keys(ekip); sec(secili ? a[(a.indexOf(secili) + 1) % a.length] : a[Math.floor(Math.random() * 18)]) }

const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }
async function yukle() {
  if (!webgl() || navigator.connection?.saveData) return
  try {
    const { mount } = await import('./ofis.js')
    ofis = mount(sahne, { onPick: sec, onReady: () => sahne.classList.add('hazir') })
    ofis.light(window.SAAT ?? 12); if (secili) ofis.focus(secili); window.ofis = ofis
  } catch (e) { console.warn('3D ofis açılmadı, resim gösteriliyor', e) }
}
document.readyState === 'complete' ? yukle() : addEventListener('load', yukle)
