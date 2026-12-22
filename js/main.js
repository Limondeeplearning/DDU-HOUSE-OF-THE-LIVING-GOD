(function () {
  'use strict';
  var d = document, S = window.SITE || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }


  var gal = $('#gal');

  /* ---- nav: glass on scroll, mobile menu, active link ---- */
  var nav = $('#nav'), toggle = $('#nav-toggle'), links = $('#nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', links).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  d.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });


  /* ---- one scroll effect, used on chosen sections: the "expanding window" ----
     The section starts as a rounded card with a margin, grows to full width as it
     scrolls into view, and its content rises in. Add class "win" to a section to use it. */
  var wins = $$('.win');
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function motion() {
    var vh = window.innerHeight;
    wins.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > vh + 50 || r.bottom < -50) return;
      el.style.setProperty('--e', clamp((vh - r.top) / (vh * 0.75)).toFixed(3));
    });
  }
  var bar = $('#progress'), ticking = false, pars = $$('[data-parallax]');
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset, max = d.documentElement.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-glass', y > 40);
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (!reduce) motion();
    if (!reduce) pars.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > window.innerHeight + 50) return;
      var k = parseFloat(el.getAttribute('data-parallax')) || 0.05;
      el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - window.innerHeight / 2) * -k).toFixed(1) + 'px,0)';
    });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var map = {};
  $$('.nav__links a').forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var cur = null;
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          if (cur) cur.classList.remove('on');
          cur = map[e.target.id]; cur.classList.add('on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) so.observe(s); });

    /* ---- scroll reveal ---- */
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal]').forEach(function (el) { ro.observe(el); });

    /* ---- pause hero animation when off-screen ---- */
    var hero = $('.hero');
    new IntersectionObserver(function (es) { hero.classList.toggle('paused', !es[0].isIntersecting); }).observe(hero);
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- contacts from config ---- */
  var reach = $('#reach'), soc = $('#foot-social');
  function row(icon, label, html) {
    var li = d.createElement('li');
    li.innerHTML = '<span class="ico" aria-hidden="true">' + icon + '</span><div><b>' + label + '</b>' + html + '</div>';
    reach.appendChild(li);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? esc(u) : ''; }
  if (S.phone) row('✆', 'Phone', '<a href="tel:' + esc(S.phone.replace(/[^+\d]/g, '')) + '">' + esc(S.phone) + '</a>');
  if (S.email) row('✉', 'Email', '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + '</a>');
  [['facebook', 'Facebook'], ['youtube', 'YouTube'], ['instagram', 'Instagram']].forEach(function (p) {
    var u = S[p[0]] && safeUrl(S[p[0]]);
    if (u) {
      var li = d.createElement('li'); li.innerHTML = '<a href="' + u + '" target="_blank" rel="noopener">' + p[1] + '</a>';
      soc.appendChild(li);
    }
  });
  $('#yr').textContent = new Date().getFullYear();

  /* ---- gallery: see more + lightbox ---- */
  var moreBtn = $('#gal-more'), extra = $$('.extra', gal);
  if (!extra.length) { moreBtn.parentNode.hidden = true; }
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
  function show(i) {
    idx = (i + shots.length) % shots.length;
    var b = shots[idx], im = $('img', b);
    lbImg.src = b.getAttribute('data-full'); lbImg.alt = im.alt; lbCap.textContent = im.alt;
  }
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
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  /* ---- Talk To Us form -> Google Sheet ---- */
  var form = $('#contact-form'), status = $('#f-status'), send = $('#f-send');
  function say(msg, cls) { status.textContent = msg; status.className = 'form__status ' + (cls || ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    ['name', 'contact', 'message'].forEach(function (n) {
      var bad = !f[n].value.trim(); f[n].parentNode.classList.toggle('bad', bad); if (bad) ok = false;
    });
    if (!ok) { say('Please fill in your name, how to reach you and a message.', 'err'); return; }
    if (!$('#f-consent').checked) { say('Please tick the box so we may store your details to reply.', 'err'); return; }
    var data = { name: f.name.value.trim(), contact: f.contact.value.trim(), topic: f.topic.value, message: f.message.value.trim(), website: f.website.value };
    send.disabled = true; say('Sending…');
    function done() { form.reset(); send.disabled = false; say('Thank you! Your message was sent. God bless you.', 'ok'); }
    if (!S.CONTACT_ENDPOINT) { setTimeout(done, 600); return; } /* preview mode: nothing is sent */
    fetch(S.CONTACT_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(done)
      .catch(function () { send.disabled = false; say('Sorry, we could not send that. Please check your connection and try again.', 'err'); });
  });

  /* ---- pause mist in sections that are off screen ---- */
  if ('IntersectionObserver' in window) {
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('paused-anim', !e.isIntersecting); });
    }, { rootMargin: '100px 0px' });
    $$('.mist').forEach(function (m) { mo.observe(m.parentNode); });
  }

  /* ---- gold dust: a few slow, twinkling specks over the whole page ---- */
  (function dust() {
    var cv = $('#dust');
    if (!cv || reduce || !cv.getContext) { if (cv) cv.remove(); return; }
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), parts = [], lastY = window.pageYOffset, drift = 0;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.round(Math.min(55, Math.max(22, W * H / 22000)));
      while (parts.length < want) parts.push(spawn(true));
      parts.length = want;
    }
    function spawn(any) {
      return { x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: 0.6 + Math.random() * 1.7,
        vy: 0.08 + Math.random() * 0.22, sway: Math.random() * 6.28, sp: 0.004 + Math.random() * 0.01,
        tw: Math.random() * 6.28, depth: 0.3 + Math.random() * 0.7 };
    }
    window.addEventListener('scroll', function () { var y = window.pageYOffset; drift += (y - lastY); lastY = y; }, { passive: true });
    window.addEventListener('resize', size);
    size();
    var last = 0, slow = 0, on = true;
    function frame(now) {
      if (!on) return;
      requestAnimationFrame(frame);
      if (now - last < 33) return;
      var dt = now - last; last = now;
      if (dt > 80 && dt < 1000) { if (++slow > 40) { on = false; cv.remove(); return; } } else if (slow > 0) slow--;
      ctx.clearRect(0, 0, W, H);
      var push = drift * 0.25; drift *= 0.0;
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy + push * p.depth * 0.1; p.sway += p.sp; p.tw += 0.05;
        var x = p.x + Math.sin(p.sway) * 14;
        if (p.y < -12 || p.y > H + 14) { parts[i] = spawn(false); if (push < 0) parts[i].y = -10; continue; }
        var a = (0.35 + 0.45 * Math.sin(p.tw)) * p.depth;
        if (a <= 0.02) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = '#c9973a';
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
        ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#f1d48a';
        ctx.beginPath(); ctx.arc(x, p.y, p.r * 2.6, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) on = false; else if (!on && cv.isConnected) { on = true; last = 0; requestAnimationFrame(frame); }
    });
  })();
})();
