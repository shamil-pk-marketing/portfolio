(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  $('#yr').textContent = new Date().getFullYear();

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#menu');
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu.classList.remove('open'); }); });

  /* Hero headline: split into words, then one staggered reveal on load */
  var h1 = $('#h1');
  h1.innerHTML = h1.textContent.split(' ').map(function (w) {
    return '<span class="word"><i>' + w + '</i></span>';
  }).join(' ');

  if (!reduce && window.anime) {
    anime.timeline({ easing: 'easeOutExpo' })
      .add({ targets: '#h1 .word i', translateY: ['110%', '0%'], duration: 1100, delay: anime.stagger(90) })
      .add({ targets: '.hero .mono, .hero .lead, .hero .row', opacity: [0, 1], translateY: [20, 0], duration: 800, delay: anime.stagger(120) }, '-=700')
      .add({ targets: '.portrait', opacity: [0, 1], scale: [0.94, 1], duration: 1200 }, '-=1200')
      .add({ targets: '.chip, .live', opacity: [0, 1], duration: 700, delay: anime.stagger(150) }, '-=500');
  } else {
    $$('.word i').forEach(function (i) { i.style.transform = 'none'; });
  }

  /* Counters */
  function count(el) {
    var end = +el.dataset.count;
    if (reduce || !window.anime) { el.textContent = end.toLocaleString('en-IN'); return; }
    var o = { v: 0 };
    anime({ targets: o, v: end, round: 1, duration: 1800, easing: 'easeOutExpo',
      update: function () { el.textContent = o.v.toLocaleString('en-IN'); } });
  }

  /* Scroll reveals (one pass, each element once) */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      if (reduce || !window.anime) { el.style.opacity = 1; } else {
        anime({ targets: el, opacity: [0, 1], translateY: [40, 0], duration: 900, easing: 'easeOutCubic' });
      }
      $$('[data-count]', el).forEach(count);
    });
  }, { threshold: 0.15 });
  $$('.rv').forEach(function (el) { io.observe(el); });
  var live = $('.live b'); if (live) { var lo = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { count(live); lo.disconnect(); } }); lo.observe(live); }

  /* Carousel: duplicate cards so the CSS auto-scroll loops seamlessly */
  var car = $('#car');
  $$('figure', car).forEach(function (f) { var c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); car.appendChild(c); });

  /* Contact form: validates, then opens the visitor's email app with the enquiry filled in.
     To receive submissions without an email app, replace this with a Formspree/Web3Forms endpoint. */
  var form = $('#form'), status = $('#status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), ok = true;
    ['name', 'email', 'message'].forEach(function (n) {
      var f = form.elements[n], v = (d.get(n) || '').trim();
      var bad = !v || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      f.classList.toggle('bad', bad); if (bad) ok = false;
    });
    if (!ok) { status.className = 'err'; status.textContent = 'Please fill in your name, a valid email and a message.'; return; }
    var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\nCompany: ' + d.get('company') +
      '\nService: ' + d.get('service') + '\nBudget: ' + d.get('budget') + '\n\n' + d.get('message');
    window.location.href = 'mailto:shamil0pk@gmail.com?subject=' + encodeURIComponent('Website enquiry from ' + d.get('name')) + '&body=' + encodeURIComponent(body);
    status.className = 'ok'; status.textContent = 'Your email app should open with the enquiry ready to send.';
  });
  /* Custom cursor: dot + trailing ring that grows on links and shows a label on video/chat targets (mouse devices only) */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.documentElement.classList.add('has-cur');
    var dot = $('.cur-dot'), ring = $('.cur-ring'), lab = $('span', ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)'; });
    (function loop() { rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16; ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)'; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', function (e) {
      var m = e.target.closest('[data-cursor]');
      ring.classList.toggle('media', !!m);
      if (m) lab.textContent = m.getAttribute('data-cursor');
      ring.classList.toggle('link', !m && !!e.target.closest('a,button,label,input,select,textarea,.card,figure'));
    });
    document.addEventListener('mousedown', function () { ring.classList.add('down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('down'); });
  }
})();
