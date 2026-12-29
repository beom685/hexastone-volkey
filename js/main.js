/* HEXASTONE VOLKEY — site interactions (no external libraries) */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var lang = (doc.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  var TXT = ({
    ko: {
      prevPhoto: '이전 사진',
      nextPhoto: '다음 사진',
      mailPrefix: '[홈페이지 문의] ',
      noName: '이름 없음',
      general: '일반 문의',
      lName: '성함',
      lPhone: '연락처',
      lEmail: '이메일',
      lTopic: '문의 분야',
      closeLb: 'CLOSE'
    },
    en: {
      prevPhoto: 'Previous image',
      nextPhoto: 'Next image',
      mailPrefix: '[Website inquiry] ',
      noName: 'No name',
      general: 'General inquiry',
      lName: 'Name',
      lPhone: 'Phone',
      lEmail: 'Email',
      lTopic: 'Topic',
      closeLb: 'CLOSE'
    },
    de: {
      prevPhoto: 'Vorheriges Bild',
      nextPhoto: 'Nächstes Bild',
      mailPrefix: '[Website-Anfrage] ',
      noName: 'Kein Name',
      general: 'Allgemeine Anfrage',
      lName: 'Name',
      lPhone: 'Telefon',
      lEmail: 'E-Mail',
      lTopic: 'Thema',
      closeLb: 'SCHLIESSEN'
    },
    sv: {
      prevPhoto: 'Föregående bild',
      nextPhoto: 'Nästa bild',
      mailPrefix: '[Webbplatsförfrågan] ',
      noName: 'Inget namn',
      general: 'Allmän förfrågan',
      lName: 'Namn',
      lPhone: 'Telefon',
      lEmail: 'E-post',
      lTopic: 'Ämne',
      closeLb: 'STÄNG'
    }
  });
  TXT = TXT[lang.indexOf('de') === 0 ? 'de' : lang.indexOf('sv') === 0 ? 'sv' : lang.indexOf('en') === 0 ? 'en' : 'ko']; 

  /* ---------- header state ---------- */
  var header = doc.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 20) header.classList.add('is-solid');
    else header.classList.remove('is-solid');
    var tt = doc.querySelector('.to-top');
    if (tt) tt.classList.toggle('show', window.scrollY > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  var burger = doc.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      body.classList.toggle('drawer-open');
      burger.setAttribute('aria-expanded', body.classList.contains('drawer-open') ? 'true' : 'false');
    });
    doc.querySelectorAll('.drawer a').forEach(function (a) {
      a.addEventListener('click', function () {
        body.classList.remove('drawer-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }
  doc.querySelectorAll('.d-head').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var panel = item.querySelector('.d-body');
      var open = item.classList.contains('open');
      item.classList.toggle('open', !open);
      panel.style.maxHeight = open ? '0px' : panel.scrollHeight + 40 + 'px';
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- home hero slider ---------- */
  var track = doc.querySelector('.hero-track');
  if (track) {
    var slides = Array.prototype.slice.call(track.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(doc.querySelectorAll('.hero-dots button'));
    var cur = 0, timer = null, DURATION = 7000;
    var countEl = doc.querySelector('.hero-count b');

    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === cur); });
      dots.forEach(function (d, k) {
        d.classList.toggle('on', k === cur);
        d.setAttribute('aria-selected', k === cur ? 'true' : 'false');
      });
      if (countEl) countEl.textContent = ('0' + (cur + 1)).slice(-2);
    }
    function next() { go(cur + 1); }
    function start() { stop(); timer = setInterval(next, DURATION); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { go(k); start(); });
    });
    var prevBtn = doc.querySelector('.hero-prev');
    var nextBtn = doc.querySelector('.hero-next');
    if (prevBtn) prevBtn.addEventListener('click', function () { go(cur - 1); start(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); start(); });

    var hero = doc.querySelector('.hero');
    if (hero) {
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', start);
      hero.addEventListener('focusin', stop);
    }
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stop(); else start();
    });
    if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) start();
    go(0);
  }

  /* ---------- reveal on scroll ---------- */
  var rvs = doc.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- number counters ---------- */
  var counters = doc.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-dec') || '0') | 0;
    var dur = 1100, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(dec);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- lightbox ---------- */
  var lb = doc.createElement('div');
  lb.className = 'lb';
  lb.innerHTML = '<button class="lb-close" type="button">' + TXT.closeLb + '</button>' +
    '<button class="nav prev" type="button" aria-label="' + TXT.prevPhoto + '">&#10094;</button>' +
    '<button class="nav next" type="button" aria-label="' + TXT.nextPhoto + '">&#10095;</button>' +
    '<img alt=""><div class="lb-cap"></div>';
  doc.body.appendChild(lb);
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('.lb-cap');
  var items = [], idx = 0;

  function openLb(list, i) {
    items = list; idx = i;
    render();
    lb.classList.add('open');
    body.style.overflow = 'hidden';
  }
  function render() {
    var it = items[idx];
    lbImg.src = it.src;
    lbImg.alt = it.cap || '';
    lbCap.textContent = it.cap || '';
  }
  function closeLb() { lb.classList.remove('open'); body.style.overflow = ''; }

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lightbox]');
    if (!t) return;
    e.preventDefault();
    var group = t.getAttribute('data-group') || 'default';
    var list = Array.prototype.slice.call(doc.querySelectorAll('[data-lightbox][data-group="' + group + '"]'))
      .map(function (el) { return { src: el.getAttribute('href'), cap: el.getAttribute('data-cap') || '' }; });
    var i = Array.prototype.slice.call(doc.querySelectorAll('[data-lightbox][data-group="' + group + '"]')).indexOf(t);
    openLb(list, i < 0 ? 0 : i);
  });
  lb.querySelector('.lb-close').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  lb.querySelector('.prev').addEventListener('click', function () { idx = (idx - 1 + items.length) % items.length; render(); });
  lb.querySelector('.next').addEventListener('click', function () { idx = (idx + 1) % items.length; render(); });
  doc.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') { idx = (idx - 1 + items.length) % items.length; render(); }
    if (e.key === 'ArrowRight') { idx = (idx + 1) % items.length; render(); }
  });

  /* ---------- subnav active on scroll ---------- */
  var subLinks = doc.querySelectorAll('.subnav a[href^="#"]');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var secs = Array.prototype.map.call(subLinks, function (a) {
      return doc.querySelector(a.getAttribute('href'));
    });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = secs.indexOf(e.target);
        if (i < 0) return;
        subLinks.forEach(function (a, k) { a.classList.toggle('on', k === i); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { if (s) so.observe(s); });
  }

  /* ---------- contact form -> mailto ---------- */
  var form = doc.querySelector('form[data-mailto]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var to = form.getAttribute('data-mailto');
      var get = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var subject = TXT.mailPrefix + (get('name') || TXT.noName) + ' · ' + (get('topic') || TXT.general);
      var bodyTxt = TXT.lName + ': ' + get('name') + '\n' + TXT.lPhone + ': ' + get('phone') + '\n' + TXT.lEmail + ': ' + get('email') +
        '\n' + TXT.lTopic + ': ' + get('topic') + '\n\n' + get('message') + '\n';
      window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyTxt);
    });
  }

  /* ---------- prefill topic from ?topic= ---------- */
  var sel = doc.querySelector('select[name="topic"]');
  if (sel && window.location.search) {
    var q = new URLSearchParams(window.location.search).get('topic');
    if (q) {
      Array.prototype.forEach.call(sel.options, function (o) {
        if (o.text === q || o.value === q) sel.value = o.value;
      });
    }
  }

  /* ---------- year ---------- */
  doc.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- home hero in-view flag (floating buttons / anthem pill yield to hero on mobile) ---------- */
  var heroEl = doc.querySelector('.hero');
  if (heroEl && body.classList.contains('home')) {
    var setHeroInView = function (v) { body.classList.toggle('hero-in-view', !!v); };
    if ('IntersectionObserver' in window) {
      var ho = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { setHeroInView(e.isIntersecting); });
      }, { threshold: 0.08 });
      ho.observe(heroEl);
    } else {
      var heroFlag = function () {
        var r = heroEl.getBoundingClientRect();
        setHeroInView(r.bottom > 120 && r.top < window.innerHeight);
      };
      window.addEventListener('scroll', heroFlag, { passive: true });
      heroFlag();
    }
  }

  /* ---------- brand opening intro (HEXASTONE stencil cutout · plays on EVERY visit, click to skip) ---------- */
  var intro = doc.getElementById('siteIntro');
  if (intro && !doc.documentElement.classList.contains('intro-off')) {
    /* 뒤에 비치는 슬라이드 1 사진을 실제 히어로 배경(.hero-slide.s1 .hs-bg)과 같은 위치·높이로 맞춘다
       (웹폰트 로딩 등으로 히어로 높이가 바뀌어도 인트로가 끝나기 전까지 계속 동기화) */
    var introBg = intro.querySelector('.site-intro-bg');
    var heroBg = doc.querySelector('.hero-slide.s1 .hs-bg');
    var syncIntroBg = function () {
      if (!introBg || !heroBg) return;
      var hr = heroBg.getBoundingClientRect();
      var scrollTop = window.pageYOffset || doc.documentElement.scrollTop || 0;
      if (hr.height > 0) {
        introBg.style.top = (hr.top + scrollTop) + 'px';
        introBg.style.height = hr.height + 'px';
      }
    };
    if (introBg && heroBg) {
      var introSyncStart = performance.now();
      var introSync = function () {
        if (intro.classList.contains('is-done')) return;
        syncIntroBg();
        if (performance.now() - introSyncStart < 2700) window.requestAnimationFrame(introSync);
      };
      window.requestAnimationFrame(introSync);
    }
    var introHide = function () {
      intro.classList.add('is-done');
      intro.setAttribute('aria-hidden', 'true');
    };
    intro.addEventListener('click', function () {
      intro.classList.add('is-skip');
      setTimeout(introHide, 420);
    });
    intro.addEventListener('animationend', function (e) {
      if (e.target === intro) introHide();
    });
    setTimeout(function () {
      if (!intro.classList.contains('is-done')) introHide();
    }, 3400);
  }
})();

/* ---------- PWA service worker (network-first, see /sw.js) ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
