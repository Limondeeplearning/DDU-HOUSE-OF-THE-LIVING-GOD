(function () {
  'use strict';
  var d = document, S = window.SITE || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? esc(u) : ''; }

  /* ---------- nav: mobile menu + active link ---------- */
  var nav = $('#nav'), toggle = $('#nav-toggle'), links = $('#nav-links');
  function setMenu(open) { links.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  d.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });

  /* ---------- the moving parts ---------- */
  var hero = $('#home'), wins = $$('.win'), reelPin = $('#reel-pin'), reel = $('#reel'), slides = $$('.slide', reel);
  var bar = $('#reel-bar'), heroOn = true;

  // Recent events: give the pinned area one screen of scrolling per event
  function sizeReel() { if (!reduce) reelPin.style.height = (100 + Math.max(1, slides.length - 1) * 90) + 'vh'; }

  function pinProgress(el) {
    var r = el.getBoundingClientRect(), span = el.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  }

  function frame() {
    ticking = false;
    var vh = window.innerHeight;

    // 1. header: switch from message A to message B part-way through the pinned scroll
    var hp = pinProgress(hero);
    hero.classList.toggle('show-b', hp > 0.42);

    // expanding window (Who We Are, Talk To Us photo band)
    wins.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > vh + 60 || r.bottom < -60) return;
      el.style.setProperty('--e', clamp((vh - r.top) / (vh * 0.8)).toFixed(3));
    });

    // 4. recent events: slide the reel sideways and tilt each card by its distance from the centre
    var rr = reelPin.getBoundingClientRect();
    if (rr.bottom > -50 && rr.top < vh + 50 && slides.length) {
      var p = pinProgress(reelPin);
      var step = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 0;
      var pad = (window.innerWidth - slides[0].offsetWidth) / 2;
      var x = pad - p * step * (slides.length - 1);
      reel.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      bar.parentNode.style.setProperty('--rp', p.toFixed(3));
      bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      var vw = window.innerWidth;
      slides.forEach(function (s) {
        var c = x + s.offsetLeft + s.offsetWidth / 2;
        var k = Math.max(-1, Math.min(1, (c - vw / 2) / vw));
        var img = s.firstElementChild;
        img.style.transform = 'rotateY(' + (k * -28).toFixed(2) + 'deg) scale(' + (1 - Math.abs(k) * 0.12).toFixed(3) + ')';
        s.style.opacity = (1 - Math.abs(k) * 0.55).toFixed(3);
      });
    }
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  if (!reduce) {
    sizeReel();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { sizeReel(); onScroll(); });
    frame();
    setTimeout(function () { hero.classList.add('ready'); }, 150);
  } else {
    hero.classList.add('ready', 'show-b');
  }

  // reel arrows jump to the previous / next event
  function goSlide(dir) {
    var n = slides.length; if (n < 2) return;
    var p = reduce ? 0 : pinProgress(reelPin);
    var i = Math.max(0, Math.min(n - 1, Math.round(p * (n - 1)) + dir));
    var top = reelPin.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: top + (i / (n - 1)) * (reelPin.offsetHeight - window.innerHeight) + 2, behavior: 'smooth' });
  }
  $('#reel-prev').addEventListener('click', function () { goSlide(-1); });
  $('#reel-next').addEventListener('click', function () { goSlide(1); });

  /* ---------- reveals, active nav link, counters, upcoming photo swap ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in'); ro.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    $$('.reveal, .reveal-fade, .stage').forEach(function (el) { ro.observe(el); });

    new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; hero.classList.toggle('off', !heroOn); }).observe(hero);
  } else {
    $$('.reveal, .reveal-fade, .stage').forEach(function (el) { el.classList.add('in'); });
  }

  if ('IntersectionObserver' in window) {
    var map = {}, cur = null;
    $$('.nav__links a').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) { if (cur) cur.classList.remove('on'); cur = map[e.target.id]; cur.classList.add('on'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });

    // upcoming: the sticky photo wipes to the event in the middle of the screen
    var stages = $$('.stage'), frameImgs = $$('#up-frame img'), label = $('#up-label'), shown = 0;
    if (stages.length) stages[0].classList.add('on');
    var uo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        stages.forEach(function (s) { s.classList.toggle('on', s === e.target); });
        var i = parseInt(e.target.getAttribute('data-img'), 10) || 0;
        if (i !== shown && frameImgs[i]) {
          var prev = shown, img = frameImgs[i];
          shown = i;
          var swap = function () {
            if (shown !== i) return;
            frameImgs.forEach(function (im, j) { im.classList.remove('was', 'on'); im.style.zIndex = 0; if (j === prev) im.classList.add('was'); });
            img.style.zIndex = 1; img.classList.add('on');
          };
          if (img.complete) swap(); else { img.loading = 'eager'; img.addEventListener('load', swap, { once: true }); }
        }
        label.textContent = $('h3', e.target).textContent;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    stages.forEach(function (s) { uo.observe(s); });
  }

  /* ---------- contact details from js/config.js, with icons ---------- */
  var ICON = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    facebook: '<path class="fill" d="M13.5 21v-7.2h2.4l.4-2.9h-2.8V9.1c0-.8.3-1.4 1.4-1.4h1.5V5.1c-.3 0-1.1-.1-2.2-.1-2.2 0-3.6 1.3-3.6 3.7v2.2H8.2v2.9h2.4V21Z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="fill" cx="17.3" cy="6.7" r="1.1"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path class="fill" d="M10 9v6l5-3Z"/>'
  };
  function svg(name) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + '</svg>'; }
  var reach = $('#reach'), soc = $('#foot-social');
  function addReach(key, label, href, text, ext) {
    var li = d.createElement('li');
    li.innerHTML = '<span class="reach__ico" aria-hidden="true">' + svg(key) + '</span><div><span class="kicker">' + label + '</span><a href="' + href + '"' +
      (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(text) + '</a></div>';
    reach.appendChild(li);
  }
  if (S.phone) addReach('phone', 'Phone', 'tel:' + esc(S.phone.replace(/[^+\d]/g, '')), S.phone);
  if (S.email) addReach('email', 'Email', 'mailto:' + esc(S.email), S.email);
  [['facebook', 'Facebook', 'Facebook page'], ['instagram', 'Instagram', 'Instagram'], ['youtube', 'YouTube', 'YouTube channel']].forEach(function (p) {
    var u = safeUrl(S[p[0]]); if (!u) return;
    addReach(p[0], p[1], u, S[p[0] + 'Label'] || p[2], true);
    var li = d.createElement('li');
    li.innerHTML = '<a href="' + u + '" target="_blank" rel="noopener" aria-label="' + p[1] + '">' + svg(p[0]) + '<span>' + p[1] + '</span></a>';
    soc.appendChild(li);
  });
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- gallery: see more + full-screen viewer ---------- */
  var gal = $('#gal'), moreBtn = $('#gal-more'), extra = $$('.extra', gal);
  if (!extra.length) moreBtn.parentNode.hidden = true;
  $('#gal-more-count').textContent = '(+' + extra.length + ')';
  moreBtn.addEventListener('click', function () {
    var open = !gal.classList.contains('open');
    gal.classList.toggle('open', open);
    moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    $('#gal-more-label').textContent = open ? 'Show fewer photos' : 'See more photos';
    $('#gal-more-count').style.display = open ? 'none' : '';
    if (!open) gal.scrollIntoView({ block: 'start' });
  });
  var lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), shots = $$('button[data-full]', gal), idx = 0, opener = null, tx = null;
  function show(i) { idx = (i + shots.length) % shots.length; var b = shots[idx], im = $('img', b); lbImg.src = b.getAttribute('data-full'); lbImg.alt = im.alt; lbCap.textContent = im.alt; }
  function openLb(i, from) { opener = from; show(i); lb.hidden = false; d.documentElement.style.overflow = 'hidden'; $('#lb-close').focus(); }
  function closeLb() { lb.hidden = true; d.documentElement.style.overflow = ''; lbImg.removeAttribute('src'); if (opener) opener.focus(); }
  shots.forEach(function (b, i) { b.addEventListener('click', function () { openLb(i, b); }); });
  $('#lb-close').addEventListener('click', closeLb);
  $('#lb-prev').addEventListener('click', function () { show(idx - 1); });
  $('#lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  d.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1);
  });
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });

  /* ---------- Talk To Us form -> Google Sheet ---------- */
  var form = $('#contact-form'), status = $('#f-status'), send = $('#f-send');
  function say(msg, cls) { status.textContent = msg; status.className = 'form__status ' + (cls || ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    ['name', 'contact', 'message'].forEach(function (n) { var bad = !f[n].value.trim(); f[n].parentNode.classList.toggle('bad', bad); if (bad) ok = false; });
    if (!ok) { say('Please fill in your name, how to reach you and a message.', 'err'); return; }
    if (!$('#f-consent').checked) { say('Please tick the box so we may store your details to reply.', 'err'); return; }
    var data = { name: f.name.value.trim(), contact: f.contact.value.trim(), topic: f.topic.value, message: f.message.value.trim(), website: f.website.value };
    send.disabled = true; say('Sending…');
    function done() { form.reset(); send.disabled = false; say('Thank you! Your message was sent. God bless you.', 'ok'); }
    if (!S.CONTACT_ENDPOINT) { setTimeout(done, 600); return; } // preview mode: nothing is sent
    fetch(S.CONTACT_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(done).catch(function () { send.disabled = false; say('Sorry, we could not send that. Please check your connection and try again.', 'err'); });
  });

  /* ---------- gold dust: a few slow, twinkling specks over the whole page ---------- */
  (function dust() {
    var cv = $('#dust');
    if (!cv || reduce || !cv.getContext) { if (cv) cv.remove(); return; }
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), parts = [], lastY = window.pageYOffset, drift = 0;
    function spawn(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: 0.6 + Math.random() * 1.7, vy: 0.08 + Math.random() * 0.22,
        sway: Math.random() * 6.28, sp: 0.004 + Math.random() * 0.01, tw: Math.random() * 6.28, depth: 0.3 + Math.random() * 0.7 };
    }
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.round(Math.min(32, Math.max(14, W * H / 36000))); // kept light
      while (parts.length < want) parts.push(spawn(true));
      parts.length = want;
    }
    window.addEventListener('scroll', function () { var y = window.pageYOffset; drift += y - lastY; lastY = y; }, { passive: true });
    window.addEventListener('resize', size);
    size();
    var last = 0, slow = 0, on = true;
    function tick(now) {
      if (!on) return;
      requestAnimationFrame(tick);
      if (now - last < 33) return;
      var dt = now - last; last = now;
      if (dt > 80 && dt < 1000) { if (++slow > 40) { on = false; cv.remove(); return; } } else if (slow > 0) slow--;
      ctx.clearRect(0, 0, W, H);
      var push = drift * 0.25; drift = 0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy + push * p.depth * 0.1; p.sway += p.sp; p.tw += 0.05;
        var x = p.x + Math.sin(p.sway) * 14;
        if (p.y < -12 || p.y > H + 14) { parts[i] = spawn(false); if (push < 0) parts[i].y = -10; continue; }
        var a = (0.3 + 0.35 * Math.sin(p.tw)) * p.depth;
        if (a <= 0.02) continue;
        ctx.globalAlpha = a; ctx.fillStyle = '#c9973a';
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#f1d48a';
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 2.6, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(tick);
    d.addEventListener('visibilitychange', function () {
      if (d.hidden) on = false; else if (!on && cv.isConnected) { on = true; last = 0; requestAnimationFrame(tick); }
    });
  })();
})();
