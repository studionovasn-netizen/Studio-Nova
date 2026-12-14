(() => {
  'use strict';
  const PHONE = '94763107707';            // WhatsApp number, international format
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('#header')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); }
  });

  /* Header shadow and current section in the menu */
  const links = $$('.nav-list a');
  const sections = links.map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    $('#header').classList.toggle('scrolled', scrollY > 8);
    let current = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    links.forEach((a, i) => a.setAttribute('aria-current', String(i === current)));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Aperture: show the service name in the centre */
  const apName = $('#apName');
  $$('.aperture a').forEach(a => {
    const show = () => { apName.textContent = a.getAttribute('aria-label').replace(/ (&|Editing|Services).*$/, ''); };
    const reset = () => { apName.textContent = 'Six services'; };
    a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
    a.addEventListener('mouseleave', reset); a.addEventListener('blur', reset);
  });

  /* "Use the form" links preselect the service */
  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    const sel = $('#service');
    sel.value = a.dataset.service;
    sel.removeAttribute('aria-invalid');
    $('#service-err').hidden = true;
  }));

  /* Enquiry form -> WhatsApp message */
  const form = $('#enquiry');
  const fields = ['name', 'service', 'details'].map(id => $('#' + id));
  const check = f => {
    const ok = f.value.trim() !== '';
    f.setAttribute('aria-invalid', String(!ok));
    $('#' + f.id + '-err').hidden = ok;
    return ok;
  };
  fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(f => !check(f));
    if (bad.length) { bad[0].focus(); return; }
    const [name, service, details] = fields.map(f => f.value.trim());
    const phone = $('#phone').value.trim();
    const message = [
      'Hello Studio Nova, I have an enquiry.', '',
      'Name: ' + name,
      phone ? 'Phone: ' + phone : null,
      'Service: ' + service, '',
      'Project: ' + details
    ].filter(l => l !== null).join('\n');
    const url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message);
    $('#fallback').href = url;
    $('#status').hidden = false;
    // A real link click opens a new tab without being treated as a pop-up
    const a = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener noreferrer' });
    document.body.append(a); a.click(); a.remove();
  });

  /* Portfolio filter */
  const tiles = $$('.tile');
  $$('.filters button').forEach(btn => btn.addEventListener('click', () => {
    $$('.filters button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    tiles.forEach(t => { t.hidden = btn.dataset.filter !== 'all' && t.dataset.cat !== btn.dataset.filter; });
  }));

  /* Lightbox */
  const box = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap');
  let list = [], index = 0;
  const show = i => {
    index = (i + list.length) % list.length;
    img.src = list[index].dataset.full;
    img.alt = $('img', list[index]).alt;
    cap.textContent = list[index].dataset.caption;
  };
  tiles.forEach(t => $('button', t).addEventListener('click', e => {
    list = tiles.filter(x => !x.hidden).map(x => $('button', x));
    show(list.indexOf(e.currentTarget));
    box.showModal();
  }));
  $('#lbClose').addEventListener('click', () => box.close());
  $('#lbPrev').addEventListener('click', () => show(index - 1));
  $('#lbNext').addEventListener('click', () => show(index + 1));
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  /* Intro loader: remove when finished; a tap, key or scroll skips it */
  const root = document.documentElement, loader = $('#loader');
  if (loader && root.classList.contains('intro')) {
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      events.forEach(n => removeEventListener(n, skip));
      loader.remove();
    };
    const skip = () => { loader.classList.add('is-done'); root.classList.remove('intro'); setTimeout(finish, 260); };
    events.forEach(n => addEventListener(n, skip, { passive: true }));
    loader.addEventListener('animationend', e => { if (e.target === loader) finish(); });
    setTimeout(finish, Math.max(0, 2500 - performance.now()));
  } else if (loader) {
    loader.remove();
  }

  /* Hearts from the S and N of the logo */
  const HEART = 'M12 21s-7.5-4.7-9.600-9.300C.9 8.400 3 4.500 6.600 4.500c2.200 0 3.900 1.200 5.400 3.100 1.500-1.900 3.200-3.100 5.400-3.100 3.600 0 5.700 3.900 4.200 7.200C19.500 16.300 12 21 12 21z';
  const COLOURS = ['#E8203A', '#FF4D80', '#FF86AC', '#F47B16', '#FF2E63'];
  const rand = (a, b) => a + Math.random() * (b - a);
  const burst = (x, y) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const room = y > 190;                 // is there space to float straight up?
    const count = calm ? 3 : 11;
    for (let i = 0; i < count && $$('.heart').length < 90; i++) {
      const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      heart.setAttribute('viewBox', '0 0 24 24');
      heart.setAttribute('class', 'heart');
      heart.setAttribute('aria-hidden', 'true');
      heart.innerHTML = '<path d="' + HEART + '"/>';
      const dx = rand(-60, 60), turn = rand(-35, 35), dur = rand(1.3, 2);
      // Near the top edge (header logo) hearts spill downwards first, then drift back up
      const y1 = calm ? rand(-30, 30) : room ? rand(-80, -30) : rand(30, 110);
      const y2 = room ? y1 - rand(60, 130) : y1 - rand(50, 100);
      const vars = {
        '--size': rand(11, 24) + 'px', '--c': COLOURS[i % COLOURS.length],
        '--x1': (calm ? dx / 2 : dx) + 'px', '--y1': y1 + 'px',
        '--x2': dx * rand(1.1, 1.7) + 'px', '--y2': y2 + 'px',
        '--r1': turn + 'deg', '--r2': -turn + 'deg',
        '--dur': dur + 's', '--delay': (calm ? 0 : i * 0.035) + 's'
      };
      Object.entries(vars).forEach(([k, v]) => heart.style.setProperty(k, v));
      heart.style.left = x + 'px';
      heart.style.top = y + 'px';
      document.body.append(heart);
      const remove = () => heart.remove();
      heart.addEventListener('animationend', remove);
      setTimeout(remove, 2800);           // fallback clean-up
    }
  };
  $$('.letter').forEach(letter => {
    const fire = (x, y) => {
      burst(x, y);
      letter.classList.add('tapped');
      setTimeout(() => letter.classList.remove('tapped'), 220);
    };
    const centre = () => { const r = letter.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    letter.addEventListener('click', e => {
      e.preventDefault();
      if (e.clientX || e.clientY) fire(e.clientX, e.clientY); else fire(...centre());
    });
    letter.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) fire(...centre());
    });
  });

  /* No save menu or dragging on the logo and artwork */
  ['contextmenu', 'dragstart', 'selectstart'].forEach(type => document.addEventListener(type, e => {
    const el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (el && el.closest('.logo-wrap, .gallery, #lightbox, .hero-art, .fab, .socials')) e.preventDefault();
  }));

  $('#year').textContent = new Date().getFullYear();
})();
