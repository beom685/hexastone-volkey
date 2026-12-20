/* ============================================================
   VOLKEY AI SHORTS — 국문 메인(index.html) 최우선 팝업
   · 9:16 세로형 자동재생(무음) + 🔊 소리 켜기/끄기
   · 한 편 종료 시 다음 편 자동 이어보기
   · 오늘 하루 보지 않기(localStorage 24시간) + 우측 하단 플로팅 버튼
   ============================================================ */
(function () {
  'use strict';

  /* ▼ 쇼츠 목록 ──────────────────────────────────────────────
     새 편(7·8·9·10…)은 이 배열에 한 줄만 추가하면 됩니다.
     예) { label: '7. 새 편 제목', src: 'assets/shorts/07_xxx.mp4', poster: 'assets/shorts/07_xxx.jpg', title: '새 편 제목', sub: 'VOLKEY WARMER · 모델명', desc: '한 줄 소개.' },
     ──────────────────────────────────────────────────────── */
  var SHORTS = [
    { label: '1. 가정용 프라임', src: 'assets/shorts/01_prime.mp4', poster: 'assets/shorts/01_prime.jpg', title: '가정용 프라임', sub: 'VOLKEY PRIME · VK-600S N', desc: '히터 바람도, 먼지도, 소음도 없이 — 볼케이 프라임 복사열로 아침까지 촉촉하고 개운하게.' },
    { label: '2. 임원실 프로', src: 'assets/shorts/02_office.mp4', poster: 'assets/shorts/02_office.jpg', title: '임원실 프로', sub: 'VOLKEY PRO · VK1800N', desc: '건조함도 소음도 없이, 공간 전체를 감싸는 햇살 같은 따뜻함. 품격 있는 난방의 기준.' },
    { label: '3. 병원 회복실', src: 'assets/shorts/03_hospital.mp4', poster: 'assets/shorts/03_hospital.jpg', title: '병원 회복실', sub: 'VOLKEY PRO · VK1800N · 3WIN SYSTEM', desc: '무소음·무연소 복사열로 바람도 냄새도 없이 — 환자와 의료진, 보호자가 모두 만족하는 회복 공간.' },
    { label: '4. 대형카페', src: 'assets/shorts/04_cafe.mp4', poster: 'assets/shorts/04_cafe.jpg', title: '대형카페', sub: 'VOLKEY PRO · VK1800N', desc: '스탠드형·천정형 냉난방기의 바람과 소음 대신, 은은한 온기가 내려오는 쾌적한 카페.' },
    { label: '5. 골프연습장', src: 'assets/shorts/05_golf.mp4', poster: 'assets/shorts/05_golf.jpg', title: '골프연습장', sub: 'VOLKEY PRO · VK1800N', desc: '한겨울 타석 천정에 내려오는 은은한 온기 — 골퍼의 몸도, 운영자의 전기요금도 가볍게.' },
    { label: '6. 스크린골프장', src: 'assets/shorts/06_screengolf.mp4', poster: 'assets/shorts/06_screengolf.jpg', title: '스크린골프장', sub: 'VOLKEY HEALING · CLEAN SYSTEM', desc: '밀폐된 스크린골프장, 바람·소음·미세먼지 없이 쾌적하게 — 헥사스톤 힐링 클린 시스템.' }
  ];

  var HIDE_KEY = 'volkey_shorts_hide_until';
  var DAY_MS = 24 * 60 * 60 * 1000;

  var doc = document;
  var body = doc.body;
  var modal = doc.getElementById('shortsModal');
  var video = doc.getElementById('shortsVideo');
  if (!modal || !video) return;
  var dialog = modal.querySelector('.shorts-dialog');
  var stage = modal.querySelector('.shorts-stage');
  var soundBtn = doc.getElementById('shortsSound');
  var chipsBox = doc.getElementById('shortsChips');
  var nowNo = doc.getElementById('shortsNowNo');
  var nowTitle = doc.getElementById('shortsNowTitle');
  var nowSub = doc.getElementById('shortsNowSub');
  var descEl = doc.getElementById('shortsDesc');
  var posEl = doc.getElementById('shortsPos');
  var totalEl = doc.getElementById('shortsTotal');
  var badgeTitle = doc.getElementById('shortsBadgeTitle');
  var closeBtn = modal.querySelector('[data-shorts-close]');
  var hideTodayBtn = doc.getElementById('shortsHideToday');
  var fab = doc.getElementById('shortsFab');

  var cur = 0;
  var isOpen = false;
  var loaded = false;
  var lastFocus = null;

  function pad2(n) { return ('0' + n).slice(-2); }

  /* ---------- 칩 생성 (배열만큼 자동) ---------- */
  var chipEls = [];
  if (chipsBox) {
    SHORTS.forEach(function (item, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'shorts-chip';
      b.textContent = item.label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { switchTo(i); });
      chipsBox.appendChild(b);
      chipEls.push(b);
    });
  }

  /* ---------- 상태 반영 ---------- */
  function updateUI() {
    var s = SHORTS[cur];
    if (s) {
      if (nowNo) nowNo.textContent = pad2(cur + 1);
      if (nowTitle) nowTitle.textContent = s.title || s.label;
      if (nowSub) nowSub.textContent = s.sub || '';
      if (descEl) descEl.textContent = s.desc || '';
      if (posEl) posEl.textContent = pad2(cur + 1);
      if (badgeTitle) badgeTitle.textContent = s.title || s.label;
    }
    if (totalEl) totalEl.textContent = pad2(SHORTS.length);
    chipEls.forEach(function (el, i) {
      var on = i === cur;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function syncSound() {
    if (!soundBtn) return;
    var on = !video.muted;
    soundBtn.textContent = on ? '🔇 소리 끄기' : '🔊 소리 켜기';
    soundBtn.classList.toggle('is-on', on);
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function tryPlay() {
    var p = video.play();
    if (p && p.catch) {
      p.catch(function () {
        /* 소리 켠 상태에서 자동재생이 막히면 무음으로라도 재생 시작 */
        if (!video.muted) {
          video.muted = true;
          syncSound();
          var p2 = video.play();
          if (p2 && p2.catch) p2.catch(function () {});
        }
      });
    }
  }

  function switchTo(i) {
    if (!SHORTS.length) return;
    cur = ((i % SHORTS.length) + SHORTS.length) % SHORTS.length;
    var s = SHORTS[cur];
    loaded = true;
    try { video.pause(); } catch (e) {}
    video.src = s.src;
    if (s.poster) video.poster = s.poster;
    try { video.load(); } catch (e) {}
    if (stage) stage.classList.remove('is-paused');
    updateUI();
    if (isOpen) tryPlay();
  }

  /* ---------- 열기 / 닫기 ---------- */
  function openModal() {
    if (isOpen) return;
    isOpen = true;
    lastFocus = doc.activeElement;
    if (!loaded) switchTo(cur);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('shorts-open');
    if (loaded) tryPlay();
    if (dialog && dialog.focus) {
      try { dialog.focus({ preventScroll: true }); } catch (e) { dialog.focus(); }
    }
  }

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('shorts-open');
    try { video.pause(); } catch (e) {}
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    } else if (fab) {
      try { fab.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /* ---------- 이벤트 ---------- */
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  if (soundBtn) {
    soundBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (video.muted) {
        video.muted = false;
        try { video.volume = 1; } catch (err) {}
        if (video.paused) tryPlay();
      } else {
        video.muted = true;
      }
      syncSound();
    });
  }

  video.addEventListener('ended', function () { switchTo(cur + 1); });

  video.addEventListener('click', function () {
    if (isOpen === false) return;
    if (video.paused) {
      tryPlay();
    } else {
      video.pause();
    }
  });
  video.addEventListener('play', function () { if (stage) stage.classList.remove('is-paused'); });
  video.addEventListener('pause', function () { if (isOpen && stage) stage.classList.add('is-paused'); });

  if (hideTodayBtn) {
    hideTodayBtn.addEventListener('click', function () {
      try { localStorage.setItem(HIDE_KEY, String(Date.now() + DAY_MS)); } catch (e) {}
      closeModal();
    });
  }

  if (fab) fab.addEventListener('click', openModal);

  doc.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'ArrowRight') { switchTo(cur + 1); return; }
    if (e.key === 'ArrowLeft') { switchTo(cur - 1); return; }
    if (e.key === 'Tab') {
      /* 모달 안에서만 포커스 순환 */
      var f = Array.prototype.slice.call(modal.querySelectorAll('button, [href], video, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || doc.activeElement === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function isHiddenToday() {
    try {
      var until = parseInt(localStorage.getItem(HIDE_KEY) || '0', 10);
      return until > Date.now();
    } catch (e) { return false; }
  }

  /* ---------- 초기화 ---------- */
  video.muted = true; /* 자동재생은 무음으로 시작, 버튼으로 소리 켜기 */
  syncSound();
  updateUI();
  if (SHORTS.length && !isHiddenToday()) openModal();
})();
