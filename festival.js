/* Studio Nova festival layer. Delete the two festival lines in index.html to remove it completely. */
(() => {
  'use strict';
  const ENABLED = true;                       // false = switch all festival themes off

  // Dates are month-day (Sri Lanka time) and repeat every year
  const FESTIVALS = [
    { name: 'christmas', from: '12-20', to: '12-27',
      text: () => 'Merry Christmas from Studio Nova', button: 'Book a festive photo shoot',
      message: 'I would like to book a festive photo shoot.' },
    { name: 'newyear', from: '12-31', to: '01-02',
      text: year => 'Happy New Year ' + year + ' from Studio Nova', button: 'Plan your new year designs',
      message: 'I would like to plan my new year designs.' },
    { name: 'pongal', from: '01-13', to: '01-16',
      text: () => 'இனிய தைப்பொங்கல் நல்வாழ்த்துக்கள்', button: 'Book a Pongal photo shoot',
      message: 'I would like to book a Pongal photo shoot.' }
  ];

  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date()).split('-');
  const today = parts[1] + '-' + parts[2];
  const inRange = f => f.from <= f.to ? today >= f.from && today <= f.to : today >= f.from || today <= f.to;

  // Preview on any day: add ?festival=christmas, ?festival=newyear, ?festival=pongal or ?festival=off
  const asked = new URLSearchParams(location.search).get('festival');
  const festival = asked ? FESTIVALS.find(f => f.name === asked) : ENABLED && FESTIVALS.find(inRange);
  const hero = document.querySelector('.hero');
  if (!festival || !hero) return;

  document.documentElement.dataset.festival = festival.name;
  const year = Number(parts[0]) + (parts[1] === '12' ? 1 : 0);
  const ICONS = {
    christmas: '<path d="M24 4l11 14h-6l9 11h-7l9 11H8l9-11h-7l9-11h-6z" fill="#3FBF7F"/><rect x="21" y="40" width="6" height="6" fill="#B9773F"/><circle cx="24" cy="6" r="3.500" fill="#FFD25A"/><circle cx="19" cy="27" r="2.500" fill="#FF5A5F"/><circle cx="29" cy="35" r="2.500" fill="#FFD25A"/>',
    newyear: '<g stroke="#FFD25A" stroke-width="3" stroke-linecap="round"><path d="M24 6v10M24 32v10M6 24h10M32 24h10M11 11l7 7M30 30l7 7M37 11l-7 7M18 30l-7 7"/></g><circle cx="24" cy="24" r="3.500" fill="#F47B16"/>',
    pongal: '<path d="M7 44L15 6M41 44L33 6" stroke="#6FAE3B" stroke-width="3.500" stroke-linecap="round"/><path d="M12 24h24c5 8 2 20-12 20S7 32 12 24z" fill="#C8642D"/><rect x="11" y="20" width="26" height="6" rx="3" fill="#E08A45"/><path d="M14 20c0-6 5-5 6-9 3 4 5 1 8-1 0 5 7 3 6 10z" fill="#FFF8E7"/><path d="M13 33h22" stroke="#FFD25A" stroke-width="3" stroke-dasharray="3 3"/>'
  };

  const banner = document.createElement('div');
  banner.className = 'fest-banner';
  banner.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true">' + ICONS[festival.name] + '</svg>' +
    '<p></p><a target="_blank" rel="noopener noreferrer"></a>';
  banner.querySelector('p').textContent = festival.text(year);
  const link = banner.querySelector('a');
  link.textContent = festival.button;
  link.href = 'https://wa.me/94763107707?text=' + encodeURIComponent('Hello Studio Nova, ' + festival.message);

  // Decorations sit behind the text and never catch taps
  const layer = document.createElement('div');
  layer.className = 'fest-layer';
  layer.setAttribute('aria-hidden', 'true');
  const count = { christmas: 36, newyear: 7, pongal: 0 }[festival.name];
  const rand = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = '--x:' + rand(2, 98) + '%;--y:' + rand(6, 75) + '%;--s:' + rand(3, 8) + 'px;--t:' + rand(6, 13) + 's;--d:-' + rand(0, 12) + 's;--dx:' + rand(-40, 40) + 'px';
    layer.append(bit);
  }
  const garland = document.createElement('div');
  garland.className = 'fest-garland';
  garland.setAttribute('aria-hidden', 'true');

  hero.prepend(layer, garland, banner);
})();
