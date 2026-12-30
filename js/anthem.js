/* ============================================================
   HEXASTONE · VOLKEY 기업 로고송 — 히어로 하단 로고송 바 + 좌측 하단 미니 플레이어
   index.html / en/index.html / de/index.html / sv/index.html 전용 (js/popups.js 다음에 로드)
   · 100% 수동 재생: 페이지 진입·스크롤·첫 클릭·팝업 닫힘 등 어떤 경우에도 자동재생하지 않는다.
     오직 사용자가 '▶ 로고송 듣기' 버튼(또는 가사 구간 버튼)을 누를 때만 재생된다.
   · 히어로 슬라이드 바로 아래 .anthem-bar: 재생/일시정지 · 진행 바(클릭 이동) · 현재 구간 · '가사 보기' 펼치기
   · 히어로 로고송 바가 화면에 보이는 동안은 좌측 하단 미니 플레이어를 숨기고,
     스크롤해서 바가 화면 밖으로 나가면 미니 플레이어가 나타난다 (같은 <audio>를 제어해 100% 동기화).
   · AI 쇼츠 팝업에서 '소리 켜기'로 유음 재생 중이면 로고송을 잠시 멈춘다(자동 재개 없음 — 다시 듣기 원하면 버튼 클릭).
   · 기업 로고송 가사: 오디오 시간에 맞춘 구간(1절/후렴/2절/브릿지·피날레) 골드 하이라이트 + 자동 스크롤
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  if (!body) return;
  var LANG = (doc.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  /* 국문은 루트(''), 영문·독일어·스웨덴어는 하위 폴더(/en/·/de/·/sv/) — 독일어·스웨덴어는 영문 음원을 사용한다 */
  var LANGKEY = LANG.indexOf('de') === 0 ? 'de' : LANG.indexOf('sv') === 0 ? 'sv' : LANG.indexOf('en') === 0 ? 'en' : 'ko';
  var EN = LANGKEY !== 'ko';
  var SRC = EN ? '../assets/audio/anthem_en.mp3' : 'assets/audio/anthem_ko.mp3';
  var DEFAULT_DUR = LANGKEY === 'ko' ? 138 : 134;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var T = ({
    ko: {
      title: '🎵 헥사스톤 로고송',
      hint: '가사 보기',
      play: '로고송 듣기',
      pause: '일시정지',
      ariaPlay: '헥사스톤 기업 로고송 듣기',
      ariaPause: '헥사스톤 기업 로고송 일시정지',
      lyrics: '가사 보기',
      lyricsHide: '가사 접기',
      openAria: '헥사스톤 로고송 바(재생·가사) 위치로 이동',
      openTitle: '로고송 바 보기'
    },
    en: {
      title: '🎵 HEXASTONE Anthem',
      hint: 'Lyrics',
      play: 'Play Anthem',
      pause: 'Pause',
      ariaPlay: 'Play HEXASTONE Corporate Anthem',
      ariaPause: 'Pause HEXASTONE Corporate Anthem',
      lyrics: 'Lyrics',
      lyricsHide: 'Hide lyrics',
      openAria: 'Go to the anthem bar (play · lyrics)',
      openTitle: 'View anthem bar'
    },
    de: {
      title: '🎵 HEXASTONE Hymne',
      hint: 'Text',
      play: 'Hymne abspielen',
      pause: 'Pause',
      ariaPlay: 'HEXASTONE Unternehmenshymne abspielen',
      ariaPause: 'HEXASTONE Unternehmenshymne pausieren',
      lyrics: 'Text',
      lyricsHide: 'Text ausblenden',
      openAria: 'Zur Hymnen-Leiste (Wiedergabe · Text) springen',
      openTitle: 'Hymnen-Leiste ansehen'
    },
    sv: {
      title: '🎵 HEXASTONE hymn',
      hint: 'Text',
      play: 'Spela hymn',
      pause: 'Pausa',
      ariaPlay: 'Spela HEXASTONE företagshymn',
      ariaPause: 'Pausa HEXASTONE företagshymn',
      lyrics: 'Text',
      lyricsHide: 'Dölj text',
      openAria: 'Gå till hymnremsan (uppspelning · text)',
      openTitle: 'Visa hymnremsan'
    }
  })[LANGKEY];

  /* ▼ 가사 구간 시작 시각(초) — 오디오 RMS 에너지 구조(인트로→후렴 상승→간주 하강→피날레) 분석 기반 추정
     가사 18행: 1절 5행 / 후렴 5행 / 2절 2행 / 브릿지·피날레 6행 ([1절] · [후렴] · [2절] · [브릿지 · 피날레]) */
  var SECTIONS = EN ? [
    { start: 0 },
    { start: 42 },
    { start: 71.5 },
    { start: 86 }
  ] : [
    { start: 0 },
    { start: 40 },
    { start: 77 },
    { start: 88.5 }
  ];
  var FALLBACK_LABELS = ({
    ko: ['1절', '후렴', '2절', '브릿지 · 피날레'],
    en: ['Verse 1', 'Chorus', 'Verse 2', 'Bridge & Finale'],
    de: ['Strophe 1', 'Refrain', 'Strophe 2', 'Bridge & Finale'],
    sv: ['Vers 1', 'Refräng', 'Vers 2', 'Brygga & final']
  })[LANGKEY];

  var ICON_PLAY = '<svg viewBox="0 0 10 12" width="9" height="11" aria-hidden="true"><path d="M0.5 0.5 9.5 6 0.5 11.5Z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 10 12" width="9" height="11" aria-hidden="true"><rect x="0.5" y="0.5" width="3.2" height="11" rx="0.6" fill="currentColor"/><rect x="6.3" y="0.5" width="3.2" height="11" rx="0.6" fill="currentColor"/></svg>';

  /* ============================================================
     1) 히어로 하단 로고송 바(.anthem-bar) 요소
     ============================================================ */
  var barEl = doc.getElementById('anthemBar');
  var barToggle = doc.getElementById('anthemToggle');
  var barToggleIco = doc.getElementById('anthemToggleIco');
  var barToggleLabel = doc.getElementById('anthemToggleLabel');
  var progressEl = doc.getElementById('anthemProgress');
  var progressFill = doc.getElementById('anthemProgressFill');
  var curEl = doc.getElementById('anthemCur');
  var durEl = doc.getElementById('anthemDur');
  var nowEl = doc.getElementById('anthemNow');
  var lyricsEl = doc.getElementById('anthemLyrics');
  var lyricsToggle = doc.getElementById('anthemLyricsToggle');
  var lyricsToggleLabel = doc.getElementById('anthemLyricsToggleLabel');
  var secEls = lyricsEl ? Array.prototype.slice.call(lyricsEl.querySelectorAll('.ab-sec')) : [];

  /* ============================================================
     2) 좌측 하단 미니 플레이어 DOM (히어로 바가 화면 밖일 때만 보임)
     ============================================================ */
  var player = doc.createElement('div');
  player.className = 'anthem-player';
  player.id = 'anthemPlayer';

  var pill = doc.createElement('div');
  pill.className = 'anthem-pill';

  /* 라벨·음파 영역 → 클릭 시 히어로 하단 로고송 바 위치로 스크롤 */
  var openBtn = doc.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'anthem-open';
  openBtn.id = 'anthemOpen';
  openBtn.setAttribute('aria-label', T.openAria);
  openBtn.title = T.openTitle;

  var eq = doc.createElement('span');
  eq.className = 'anthem-eq';
  eq.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 4; i++) eq.appendChild(doc.createElement('i'));

  var title = doc.createElement('span');
  title.className = 'anthem-title';
  title.textContent = T.title;

  var hint = doc.createElement('span');
  hint.className = 'anthem-hint';
  hint.textContent = T.hint;
  hint.setAttribute('aria-hidden', 'true');

  openBtn.appendChild(eq);
  openBtn.appendChild(title);
  openBtn.appendChild(hint);

  /* 재생/일시정지 버튼 (미니 플레이어) */
  var btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'anthem-toggle';
  btn.id = 'anthemToggleMini';
  btn.setAttribute('aria-label', T.ariaPlay);
  btn.setAttribute('aria-pressed', 'false');

  var action = doc.createElement('span');
  action.className = 'anthem-action';
  var actionIco = doc.createElement('span');
  actionIco.className = 'anthem-action-ico';
  actionIco.innerHTML = ICON_PLAY;
  var actionTxt = doc.createElement('span');
  actionTxt.className = 'anthem-action-txt';
  actionTxt.textContent = T.play;
  action.appendChild(actionIco);
  action.appendChild(actionTxt);
  btn.appendChild(action);

  pill.appendChild(openBtn);
  pill.appendChild(btn);
  player.appendChild(pill);
  body.appendChild(player);

  /* ============================================================
     3) 오디오 (히어로 바·미니 플레이어 공용 단일 인스턴스 — 자동재생 없음)
     ============================================================ */
  var audio = new Audio();
  audio.id = 'anthemAudio';
  audio.hidden = true;
  audio.preload = 'auto';
  audio.volume = 0.85;
  audio.src = SRC;
  body.appendChild(audio);

  var ended = false;

  var shortsVideo = doc.getElementById('shortsVideo');
  var popupModal = doc.getElementById('popupModal');
  var soundBtn = doc.getElementById('shortsSound');

  /* ---------- 공용 UI 갱신 ---------- */
  function fmtTime(sec, round) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var total = round ? Math.round(sec) : Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' + s : String(s));
  }

  function updateProgress() {
    var dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : DEFAULT_DUR;
    var cur = Math.max(0, Math.min(dur, audio.currentTime || 0));
    var pct = dur > 0 ? (cur / dur) * 100 : 0;
    if (progressFill) progressFill.style.width = pct.toFixed(2) + '%';
    if (curEl) curEl.textContent = fmtTime(cur, false);
    if (durEl) durEl.textContent = fmtTime(dur, true);
    if (progressEl) {
      progressEl.setAttribute('aria-valuemax', String(Math.round(dur)));
      progressEl.setAttribute('aria-valuenow', String(Math.round(cur * 10) / 10));
      progressEl.setAttribute('aria-valuetext', fmtTime(cur, false) + ' / ' + fmtTime(dur, true));
    }
  }

  function updateUI() {
    var playing = !audio.paused && !ended;
    /* 미니 플레이어 */
    player.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing ? T.ariaPause : T.ariaPlay);
    actionIco.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    actionTxt.textContent = playing ? T.pause : T.play;
    /* 히어로 하단 로고송 바 */
    if (barEl) barEl.classList.toggle('is-playing', playing);
    if (barToggle) {
      barToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      barToggle.setAttribute('aria-label', playing ? T.ariaPause : T.ariaPlay);
    }
    if (barToggleIco) barToggleIco.textContent = playing ? '⏸' : '▶';
    if (barToggleLabel) barToggleLabel.textContent = playing ? T.pause : T.play;
    updateProgress();
  }

  /* ---------- 가사 구간 동기화 (골드 하이라이트 + 자동 스크롤) ---------- */
  var activeSec = -1;
  var programmaticUntil = 0;
  var userScrollHoldUntil = 0;

  function sectionIndexAt(t) {
    var idx = 0;
    for (var s = 0; s < SECTIONS.length; s++) {
      if (t >= SECTIONS[s].start) idx = s;
    }
    return Math.min(idx, Math.max(0, secEls.length - 1));
  }

  function sectionLabel(el, idx) {
    if (FALLBACK_LABELS[idx]) return FALLBACK_LABELS[idx];
    var b = el ? el.querySelector('.ab-sec-btn') : null;
    return b ? b.textContent.replace(/^\s*\d+\s*/, '').replace(/[\[\]]/g, '').replace(/\s+/g, ' ').trim() : '';
  }

  function centerSection(idx, smooth) {
    if (!lyricsEl || lyricsEl.hidden || !secEls[idx]) return;
    if (Date.now() < userScrollHoldUntil) return;
    var box = lyricsEl.getBoundingClientRect();
    var el = secEls[idx].getBoundingClientRect();
    var top = el.top - box.top + lyricsEl.scrollTop - 6;
    top = Math.max(0, top);
    programmaticUntil = Date.now() + 900;
    if (smooth && lyricsEl.scrollTo) {
      try { lyricsEl.scrollTo({ top: top, behavior: 'smooth' }); return; } catch (e) {}
    }
    lyricsEl.scrollTop = top;
  }

  function setActiveSection(idx, opts) {
    if (!secEls.length) return;
    if (idx < 0) idx = 0;
    if (idx >= secEls.length) idx = secEls.length - 1;
    var changed = idx !== activeSec;
    activeSec = idx;
    secEls.forEach(function (el, k) {
      var on = k === idx;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-current', on ? 'true' : 'false');
    });
    if (nowEl) nowEl.textContent = sectionLabel(secEls[idx], idx);
    if (changed && opts && opts.scroll) centerSection(idx, true);
  }

  function syncSection() {
    if (!secEls.length) return;
    var idx = sectionIndexAt(audio.currentTime || 0);
    if (idx !== activeSec) setActiveSection(idx, { scroll: true });
  }

  /* 사용자가 가사를 직접 스크롤하면 6초 동안 자동 스크롤을 잠시 멈춤 (하이라이트는 계속) */
  if (lyricsEl) {
    lyricsEl.addEventListener('scroll', function () {
      if (Date.now() < programmaticUntil) return;
      userScrollHoldUntil = Date.now() + 6000;
    }, { passive: true });
    ['wheel', 'touchmove'].forEach(function (ev) {
      lyricsEl.addEventListener(ev, function () { userScrollHoldUntil = Date.now() + 6000; }, { passive: true });
    });
  }

  /* 구간 제목 버튼 클릭 → 해당 구간으로 이동하고 재생 (사용자가 직접 누른 경우에만) */
  secEls.forEach(function (el, idx) {
    var b = el.querySelector('.ab-sec-btn');
    if (!b) return;
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var start = SECTIONS[idx] ? SECTIONS[idx].start : 0;
      ended = false;
      try { audio.currentTime = start + 0.01; } catch (err) {}
      setActiveSection(idx, { scroll: true });
      if (audio.paused) playAnthem();
      updateUI();
    });
  });

  /* ---------- 가사 펼치기/접기 ---------- */
  function setLyricsOpen(open) {
    if (!lyricsEl || !lyricsToggle) return;
    lyricsEl.hidden = !open;
    body.classList.toggle('anthem-lyrics-open', open);
    lyricsToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    lyricsToggle.classList.toggle('is-open', open);
    if (lyricsToggleLabel) lyricsToggleLabel.textContent = open ? T.lyricsHide : T.lyrics;
    if (open) {
      window.setTimeout(function () {
        setActiveSection(sectionIndexAt(audio.currentTime || 0), { scroll: false });
        centerSection(activeSec < 0 ? 0 : activeSec, false);
      }, 30);
    }
  }
  if (lyricsToggle) {
    lyricsToggle.addEventListener('click', function () {
      setLyricsOpen(lyricsEl ? lyricsEl.hidden : false);
    });
  }

  /* ============================================================
     4) 재생 제어 — 수동 전용 (자동재생·첫 입력 폴백·자동 재개 없음)
     ============================================================ */
  function shortsSoundActive() {
    if (!shortsVideo || shortsVideo.muted) return false;
    if (popupModal && !popupModal.classList.contains('open')) return false;
    return !shortsVideo.paused;
  }

  function playAnthem() {
    if (!audio.paused) return;
    if (ended) {
      ended = false;
      try { audio.currentTime = 0; } catch (e) {}
    }
    /* 쇼츠 소리가 켜져 재생 중이면 겹치지 않게 쇼츠를 음소거(버튼 상태 포함) */
    if (shortsSoundActive() && soundBtn) {
      try { soundBtn.click(); } catch (e) {}
    }
    var p = null;
    try { p = audio.play(); } catch (e) { updateUI(); return; }
    if (p && p.catch) p.catch(function () { updateUI(); });
    updateUI();
  }

  function userToggle() {
    if (audio.paused) playAnthem(); else audio.pause();
    updateUI();
  }

  if (barToggle) barToggle.addEventListener('click', function (e) { e.stopPropagation(); userToggle(); });
  btn.addEventListener('click', function (e) { e.stopPropagation(); userToggle(); });

  /* 미니 플레이어 라벨 영역 → 히어로 하단 로고송 바 위치로 이동 */
  openBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!barEl) return;
    try { barEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); }
    catch (err) { barEl.scrollIntoView(); }
  });

  /* 진행 바 클릭·키보드로 재생 위치 이동 (재생은 시작하지 않음) */
  function seekRatio(ratio) {
    var dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 0;
    if (!dur) return;
    ratio = Math.max(0, Math.min(1, ratio));
    try { audio.currentTime = ratio * dur; } catch (e) {}
    if (ended && ratio < 1) ended = false;
    updateProgress();
    syncSection();
  }
  if (progressEl) {
    progressEl.addEventListener('click', function (e) {
      e.stopPropagation();
      var r = progressEl.getBoundingClientRect();
      if (!r.width) return;
      seekRatio((e.clientX - r.left) / r.width);
    });
    progressEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var dur = (isFinite(audio.duration) && audio.duration > 0) ? audio.duration : 0;
        if (!dur) return;
        e.preventDefault();
        var step = (e.key === 'ArrowRight' ? 5 : -5) / dur;
        seekRatio((audio.currentTime || 0) / dur + step);
        updateUI();
      }
    });
  }

  /* ---------- 오디오 이벤트 ---------- */
  audio.addEventListener('play', function () { ended = false; updateUI(); });
  audio.addEventListener('pause', function () { updateUI(); });
  audio.addEventListener('ended', function () {
    ended = true;
    try { audio.currentTime = 0; } catch (e) {}
    updateUI();
  });
  audio.addEventListener('timeupdate', function () { updateProgress(); syncSection(); });
  audio.addEventListener('loadedmetadata', function () { updateProgress(); });
  audio.addEventListener('durationchange', function () { updateProgress(); });
  audio.addEventListener('seeked', function () { updateProgress(); syncSection(); });

  /* ============================================================
     5) AI 쇼츠 상태 연동 — 쇼츠 유음 재생 중에는 로고송만 잠시 멈춤 (자동 재개 없음)
     ============================================================ */
  function onShortsChange() {
    if (shortsSoundActive() && !audio.paused) audio.pause();
  }
  if (shortsVideo) {
    ['play', 'pause', 'volumechange', 'ended'].forEach(function (ev) {
      shortsVideo.addEventListener(ev, onShortsChange);
    });
  }
  if (window.MutationObserver && popupModal) {
    new MutationObserver(onShortsChange).observe(popupModal, { attributes: true, attributeFilter: ['class'] });
  }

  /* ============================================================
     6) 초기화 — 자동재생 시도 없음. 페이지 진입 시 완전히 정지 상태(0:00)
     ============================================================ */
  /* 히어로 하단 로고송 바가 화면에 보이는 동안 좌측 하단 미니 플레이어 숨김 */
  if (barEl && 'IntersectionObserver' in window) {
    var barIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { body.classList.toggle('anthem-bar-inview', !!en.isIntersecting); });
    }, { threshold: 0.04 });
    barIO.observe(barEl);
  } else if (barEl) {
    body.classList.add('anthem-bar-inview');
  }

  /* 초기 가사 하이라이트: 1절 */
  if (secEls.length) setActiveSection(0, { scroll: false });
  updateUI();
})();
