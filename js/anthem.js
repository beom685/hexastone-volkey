/* ============================================================
   HEXASTONE · VOLKEY 기업 로고송 — 미니 플레이어 + 뮤직·가사 팝업 연동
   index.html / en/index.html 전용 (js/popups.js 다음에 로드)
   · 페이지 진입 시 자동재생 시도 → 브라우저가 막으면 첫 클릭·터치·키 입력에 재생 시작
   · AI 쇼츠 팝업에서 '소리 켜기'로 유음 재생 중에는 자동 일시정지,
     쇼츠 팝업이 닫히거나 무음으로 돌아오면 이어서 재생
   · 첫 입력이 쇼츠 '소리 켜기' 버튼이면 로고송 시작을 보류
   · 미니 플레이어/로고송 팝업에서 직접 일시정지하면 sessionStorage 로 기억해 다시 강제 재생하지 않음
   · 좌측 하단 미니 플레이어의 라벨·음파 영역을 누르면 기업 로고송 팝업(모바일 3번째 탭)이 열리고,
     미니 플레이어의 재생/일시정지 버튼·팝업의 ▶/⏸ 버튼은 모두 같은 <audio> 인스턴스를 제어해
     상태·재생 위치가 100% 동기화된다.
   · 기업 로고송 팝업: 뮤직 플레이어(로고·음파·진행 바) + 오디오 시간에 맞춘
     구간(1절/후렴/2절/브릿지·피날레) 골드 하이라이트·자동 스크롤 가사 자막
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var LANG = (doc.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  /* 국문은 루트(''), 영문·독일어·스웨덴어는 하위 폴더(/en/·/de/·/sv/) — 독일어·스웨덴어는 영문 음원을 사용한다 */
  var LANGKEY = LANG.indexOf('de') === 0 ? 'de' : LANG.indexOf('sv') === 0 ? 'sv' : LANG.indexOf('en') === 0 ? 'en' : 'ko';
  var EN = LANGKEY !== 'ko';
  var SRC = EN ? '../assets/audio/anthem_en.mp3' : 'assets/audio/anthem_ko.mp3';
  var OFF_KEY = 'volkey_anthem_off';
  var DEFAULT_DUR = LANGKEY === 'ko' ? 138 : 134;

  var T = ({
    ko: {
      title: '🎵 헥사스톤 로고송',
      hint: '가사 보기',
      play: '재생',
      pause: '일시정지',
      ariaPlay: '헥사스톤 로고송 재생',
      ariaPause: '헥사스톤 로고송 일시정지',
      openAria: '헥사스톤 로고송 뮤직·가사 화면 열기',
      openTitle: '뮤직·가사 화면 열기',
      popupPlay: '로고송 듣기',
      popupPause: '일시정지',
      popupAriaPlay: '헥사스톤 기업 로고송 듣기',
      popupAriaPause: '헥사스톤 기업 로고송 일시정지'
    },
    en: {
      title: '🎵 HEXASTONE Anthem',
      hint: 'Lyrics',
      play: 'Play',
      pause: 'Pause',
      ariaPlay: 'Play HEXASTONE Anthem',
      ariaPause: 'Pause HEXASTONE Anthem',
      openAria: 'Open HEXASTONE Anthem music and lyrics',
      openTitle: 'Open music & lyrics',
      popupPlay: 'Play Anthem',
      popupPause: 'Pause',
      popupAriaPlay: 'Play HEXASTONE Corporate Anthem',
      popupAriaPause: 'Pause HEXASTONE Corporate Anthem'
    },
    de: {
      title: '🎵 HEXASTONE Hymne',
      hint: 'Text',
      play: 'Abspielen',
      pause: 'Pause',
      ariaPlay: 'HEXASTONE Hymne abspielen',
      ariaPause: 'HEXASTONE Hymne pausieren',
      openAria: 'HEXASTONE Hymne mit Musik und Text öffnen',
      openTitle: 'Musik & Text öffnen',
      popupPlay: 'Hymne abspielen',
      popupPause: 'Pause',
      popupAriaPlay: 'HEXASTONE Unternehmenshymne abspielen',
      popupAriaPause: 'HEXASTONE Unternehmenshymne pausieren'
    },
    sv: {
      title: '🎵 HEXASTONE hymn',
      hint: 'Text',
      play: 'Spela',
      pause: 'Pausa',
      ariaPlay: 'Spela HEXASTONE-hymnen',
      ariaPause: 'Pausa HEXASTONE-hymnen',
      openAria: 'Öppna HEXASTONE-hymnen med musik och text',
      openTitle: 'Öppna musik & text',
      popupPlay: 'Spela hymn',
      popupPause: 'Pausa',
      popupAriaPlay: 'Spela HEXASTONE företagshymn',
      popupAriaPause: 'Pausa HEXASTONE företagshymn'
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

  if (!doc.body) return;

  /* ============================================================
     1) 좌측 하단 미니 플레이어 DOM
     ============================================================ */
  var player = doc.createElement('div');
  player.className = 'anthem-player';
  player.id = 'anthemPlayer';

  var pill = doc.createElement('div');
  pill.className = 'anthem-pill';

  /* 라벨·음파 영역 → 클릭 시 기업 로고송 팝업(뮤직·가사 화면) 열기 */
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
  btn.id = 'anthemToggle';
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
  doc.body.appendChild(player);

  /* ============================================================
     2) 오디오 (미니 플레이어·팝업 공용 단일 인스턴스)
     ============================================================ */
  var audio = new Audio(SRC);
  audio.id = 'anthemAudio';
  audio.hidden = true;
  audio.preload = 'auto';
  audio.volume = 0.85;
  doc.body.appendChild(audio);

  var manualOff = false;
  try { manualOff = sessionStorage.getItem(OFF_KEY) === '1'; } catch (e) {}
  var activated = false;   /* 자동재생 성공 또는 첫 사용자 입력을 받았는지 */
  var ended = false;
  var gestureArmed = false;
  var resumeTimer = null;

  var shortsVideo = doc.getElementById('shortsVideo');
  var popupModal = doc.getElementById('popupModal');
  var shortsPopup = doc.getElementById('shortsPopup');

  /* ---------- 로고송 팝업(뮤직·가사 화면) 요소 ---------- */
  var popDialog = doc.getElementById('anthemPopup');
  var popToggle = doc.getElementById('anthemPopupToggle');
  var popLabel = doc.getElementById('anthemPopupLabel');
  var popIco = popToggle ? popToggle.querySelector('.anthem-pop-ico') : null;
  var progressEl = doc.getElementById('anthemProgress');
  var progressFill = doc.getElementById('anthemProgressFill');
  var curEl = doc.getElementById('anthemCur');
  var durEl = doc.getElementById('anthemDur');
  var nowEl = doc.getElementById('anthemNow');
  var wavesEl = doc.getElementById('anthemWaves');
  var lyricsEl = doc.getElementById('anthemLyrics');
  var secEls = lyricsEl ? Array.prototype.slice.call(lyricsEl.querySelectorAll('.anthem-sec')) : [];

  /* 음파 바 생성 (뮤직 화면 시각화) */
  if (wavesEl) {
    for (var w = 0; w < 28; w++) {
      var bar = doc.createElement('i');
      var v = Math.abs(Math.sin((w + 1) * 0.61) * 0.62 + Math.cos((w + 1) * 0.227) * 0.38);
      v = Math.max(0.28, Math.min(1, 0.28 + v * 0.78));
      bar.style.setProperty('--h', v.toFixed(2));
      bar.style.setProperty('--d', String((w * 67) % 520));
      wavesEl.appendChild(bar);
    }
  }

  /* ---------- 공용 UI 갱신 (미니 플레이어 + 팝업 버튼/진행 바) ---------- */
  function fmtTime(sec, round) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var total = round ? Math.round(sec) : Math.floor(sec);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' + s : String(s));
  }

  function updateProgress() {
    if (!progressEl && !progressFill && !curEl && !durEl) return;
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
    /* 로고송 팝업 */
    if (popDialog) popDialog.classList.toggle('is-playing', playing);
    if (popToggle) {
      popToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
      popToggle.setAttribute('aria-label', playing ? T.popupAriaPause : T.popupAriaPlay);
    }
    if (popIco) popIco.textContent = playing ? '⏸' : '▶';
    if (popLabel) popLabel.textContent = playing ? T.popupPause : T.popupPlay;
    updateProgress();
  }

  /* ---------- 가사 구간 동기화 (골드 하이라이트 + 부드러운 자동 스크롤) ---------- */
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
    var b = el ? el.querySelector('.anthem-sec-btn') : null;
    return b ? b.textContent.replace(/^\s*\d+\s*/, '').replace(/[\[\]]/g, '').replace(/\s+/g, ' ').trim() : '';
  }

  function centerSection(idx, smooth) {
    if (!lyricsEl || !secEls[idx]) return;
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

  /* 구간 제목 버튼 클릭 → 해당 구간으로 이동하고 재생 */
  secEls.forEach(function (el, idx) {
    var b = el.querySelector('.anthem-sec-btn');
    if (!b) return;
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var start = SECTIONS[idx] ? SECTIONS[idx].start : 0;
      manualOff = false;
      try { sessionStorage.removeItem(OFF_KEY); } catch (err) {}
      activated = true;
      ended = false;
      try { audio.currentTime = start + 0.01; } catch (err) {}
      setActiveSection(idx, { scroll: true });
      if (audio.paused) playAnthem();
      updateUI();
    });
  });

  /* ============================================================
     3) 재생 제어 로직
     ============================================================ */
  function shortsSoundActive() {
    if (!shortsVideo || shortsVideo.muted) return false;
    if (popupModal && !popupModal.classList.contains('open')) return false;
    return !shortsVideo.paused;
  }

  function playAnthem() {
    if (manualOff || !audio.paused) return;
    if (ended) {
      ended = false;
      try { audio.currentTime = 0; } catch (e) {}
    }
    var p;
    try { p = audio.play(); } catch (e) { updateUI(); return; }
    if (p && p.catch) p.catch(function () { updateUI(); });
  }

  function resumeAutomatically() {
    if (manualOff || ended || !activated) return;
    if (shortsSoundActive()) return;
    playAnthem();
  }

  /* 미니 플레이어 재생/일시정지 버튼, 팝업 ▶/⏸ 버튼 — 같은 함수를 사용해 100% 동기화 */
  function userToggle() {
    if (audio.paused) {
      manualOff = false;
      try { sessionStorage.removeItem(OFF_KEY); } catch (err) {}
      activated = true;
      playAnthem();
    } else {
      manualOff = true;
      try { sessionStorage.setItem(OFF_KEY, '1'); } catch (err) {}
      audio.pause();
    }
    updateUI();
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    userToggle();
  });

  if (popToggle) {
    popToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      userToggle();
    });
  }

  /* 미니 플레이어 라벨·음파 영역 → 기업 로고송 팝업(모바일 3번째 탭) 열기 */
  openBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (window.VolkeyPopups && typeof window.VolkeyPopups.openAnthem === 'function') {
      window.VolkeyPopups.openAnthem();
    } else if (window.VolkeyPopups && typeof window.VolkeyPopups.reopen === 'function') {
      window.VolkeyPopups.reopen('anthem');
    }
  });

  /* ---------- 오디오 이벤트 ---------- */
  audio.addEventListener('play', function () { ended = false; updateUI(); });
  audio.addEventListener('pause', function () { updateUI(); });
  audio.addEventListener('ended', function () { ended = true; updateUI(); });
  audio.addEventListener('timeupdate', function () { updateProgress(); syncSection(); });
  audio.addEventListener('loadedmetadata', function () { updateProgress(); });
  audio.addEventListener('durationchange', function () { updateProgress(); });
  audio.addEventListener('seeked', function () { updateProgress(); syncSection(); });

  /* ============================================================
     4) AI 쇼츠 상태 연동 (소리 켜기 → 자동 일시정지 / 해제·닫힘 → 이어 재생)
     ============================================================ */
  function onShortsChange() {
    if (shortsSoundActive()) {
      if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
      if (!audio.paused) audio.pause();  /* 자동 일시정지 (수동 정지 아님) */
      return;
    }
    if (resumeTimer) clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () {
      resumeTimer = null;
      resumeAutomatically();
    }, 160);
  }

  if (shortsVideo) {
    ['play', 'pause', 'volumechange', 'ended'].forEach(function (ev) {
      shortsVideo.addEventListener(ev, onShortsChange);
    });
  }
  if (window.MutationObserver) {
    var mo = new MutationObserver(onShortsChange);
    if (popupModal) mo.observe(popupModal, { attributes: true, attributeFilter: ['class'] });
    if (shortsPopup) mo.observe(shortsPopup, { attributes: true, attributeFilter: ['class'] });
  }

  /* 팝업(레이어)이 열리면 현재 재생 구간이 바로 보이도록 가사를 맞춰 둔다 */
  if (popupModal && window.MutationObserver) {
    var wasOpen = popupModal.classList.contains('open');
    new MutationObserver(function () {
      var isOpen = popupModal.classList.contains('open');
      if (isOpen && !wasOpen) {
        setTimeout(function () {
          if (activeSec < 0) setActiveSection(sectionIndexAt(audio.currentTime || 0), { scroll: false });
          userScrollHoldUntil = 0;
          centerSection(activeSec < 0 ? 0 : activeSec, false);
        }, 380);
      }
      wasOpen = isOpen;
    }).observe(popupModal, { attributes: true, attributeFilter: ['class'] });
  }

  /* ============================================================
     5) 자동재생 차단 시 첫 입력 폴백
     ============================================================ */
  function disarmGesture() {
    if (!gestureArmed) return;
    gestureArmed = false;
    doc.removeEventListener('pointerdown', onFirstGesture, true);
    doc.removeEventListener('touchstart', onFirstGesture, true);
    doc.removeEventListener('keydown', onFirstGesture, true);
    doc.removeEventListener('click', onFirstGesture, true);
  }

  function onFirstGesture(e) {
    var t = e.target;
    var closest = (t && t.closest) ? function (sel) { return t.closest(sel); } : function () { return null; };

    if (closest('#anthemToggle') || closest('#anthemPopupToggle')) {
      /* 재생/일시정지 버튼은 각 버튼의 클릭 핸들러가 처리 (여기서 미리 재생하면 토글이 반대로 동작) */
      disarmGesture();
      activated = true;
      return;
    }
    var onSoundBtn = !!closest('#shortsSound');
    var wouldUnmute = !!(onSoundBtn && shortsVideo && shortsVideo.muted);

    disarmGesture();
    activated = true;

    /* 첫 클릭이 쇼츠 '소리 켜기'면 겹치지 않게 보류 → 쇼츠가 무음/닫힘으로 바뀔 때 재생 */
    if (wouldUnmute) return;
    resumeAutomatically();
  }

  function armGesture() {
    if (gestureArmed || activated || manualOff) return;
    gestureArmed = true;
    doc.addEventListener('pointerdown', onFirstGesture, true);
    doc.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
    doc.addEventListener('keydown', onFirstGesture, true);
    doc.addEventListener('click', onFirstGesture, true);
  }

  /* ---------- 초기화 ---------- */
  /* 로고송 팝업 배경 영상(무음 루프): 모션 최소화 설정이면 멈추고, 아니면 재생 보장 */
  var bgVideo = doc.getElementById('anthemBgVideo');
  var bgReduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function bgVideoPlay() {
    if (!bgVideo || bgReduce) return;
    if (bgVideo.paused) {
      var bgPlay = null;
      try { bgPlay = bgVideo.play(); } catch (e) { bgPlay = null; }
      if (bgPlay && bgPlay.catch) bgPlay.catch(function () {});
    }
  }
  if (bgVideo) {
    bgVideo.muted = true;
    if (bgReduce) { try { bgVideo.pause(); } catch (e) {} }
    else bgVideoPlay();
  }
  /* 팝업 레이어가 닫혀 있는 동안에는 배경 영상도 멈춰 배터리·CPU를 아끼고, 다시 열리면 재생한다 */
  if (bgVideo && popupModal && window.MutationObserver) {
    new MutationObserver(function () {
      if (bgReduce) return;
      if (popupModal.classList.contains('open')) bgVideoPlay();
      else if (!bgVideo.paused) { try { bgVideo.pause(); } catch (e) {} }
    }).observe(popupModal, { attributes: true, attributeFilter: ['class'] });
  }

  /* 초기 가사 하이라이트: 1절 */
  if (secEls.length) setActiveSection(0, { scroll: false });
  updateUI();

  /* ---------- 페이지 진입 시 자동재생 시도 ---------- */
  if (!manualOff && !shortsSoundActive()) {
    var p = null;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && p.then) {
      p.then(function () { activated = true; updateUI(); })
       .catch(function () { updateUI(); armGesture(); });
    } else if (p) {
      activated = true;
      updateUI();
    } else {
      armGesture();
    }
  }
})();
