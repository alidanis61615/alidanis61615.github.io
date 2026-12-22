/* Sayfanın 3D olmadan da çalışan davranışları.
   3D sahne (sahne.js) buradaki seçimleri "secim" olayından dinler. */
{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const haber = (tur, no) => document.dispatchEvent(new CustomEvent('secim', { detail: { tur, no } }));
  const sec = (liste, no) => liste.forEach((b, i) => b.setAttribute('aria-pressed', String(i === no)));

  /* Ajans 61 örneği */
  const asama = [
    [$('#kim').textContent, $('#ne').textContent, $('#kod').textContent],
    ['Kalem senaryoyu yazıyor', 'Önce listeyi göster. Ardından tek satırlık çözümü çalıştır. Sonuçta yalnızca Python ve SQL kalsın.',
      'list(dict.fromkeys(dersler))\n# ["Python", "SQL"]'],
    ['Kontrol deniyor', 'Sıra gerçekten korunuyor mu? SQL ile başlayan bir listeyle de dene. Sonucun yine SQL ile başladığını ekranda göster.',
      'dersler = ["SQL", "Python", "SQL"]\n# ["SQL", "Python"]'],
  ];
  const asamaD = $$('#asamalar button');
  asamaD.forEach((b, i) => b.addEventListener('click', () => {
    sec(asamaD, i);
    [$('#kim').textContent, $('#ne').textContent, $('#kod').textContent] = asama[i];
    haber('asama', i);
  }));

  /* Proje vitrini: düğmeler sayfayı ilgili projeye kaydırır */
  const isler = $('#isler'), projeD = $$('.secici button'), kart = $$('.kartlar article');
  projeD.forEach((b, i) => b.addEventListener('click', () => {
    const yol = isler.offsetHeight - innerHeight;
    scrollTo({ top: isler.offsetTop + yol * i / (kart.length - 1), behavior: 'smooth' });
  }));
  let acik = 0;
  document.addEventListener('proje', e => {
    if (e.detail === acik) return;
    acik = e.detail;
    isler.dataset.p = acik;
    sec(projeD, acik);
    kart.forEach((k, i) => k.classList.toggle('acik', i === acik));
  });

  /* Python dersleri: biri açılınca diğeri kapanır */
  const ders = $$('#dersler details');
  ders.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) ders.forEach(o => { if (o !== d) o.open = false; });
    haber('ders', ders.findIndex(o => o.open));
  }));

  /* E-posta */
  $('#kopyala').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('alidanis61615@gmail.com');
      $('#durum').textContent = 'Kopyalandı';
      haber('kopya', 0);
    } catch {
      getSelection().selectAllChildren($('.adres'));
      $('#durum').textContent = 'Adres seçildi, kopyalayabilirsin';
    }
  });

  /* Üst çubukta bulunduğun bölüm */
  const bag = $$('nav a'), bolum = bag.map(a => $(a.getAttribute('href')));
  const isaretle = () => {
    const y = innerHeight * .45;
    let no = -1;
    bolum.forEach((b, i) => { if (b.getBoundingClientRect().top <= y) no = i; });
    bag.forEach((a, i) => i === no ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', isaretle, { passive: true });
  isaretle();
}
