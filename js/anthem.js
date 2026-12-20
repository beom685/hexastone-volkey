/* ============================================================
   HEXASTONE · VOLKEY 기업 로고송 미니 플레이어 — index.html / en/index.html 전용
   · 페이지 진입 시 자동재생 시도 → 브라우저가 막으면 첫 클릭·터치·키 입력에 재생 시작
   · AI 쇼츠 팝업에서 '소리 켜기'로 유음 재생 중에는 자동 일시정지,
     쇼츠 팝업이 닫히거나 무음으로 돌아오면 이어서 재생
   · 첫 입력이 쇼츠 '소리 켜기' 버튼이면 로고송 시작을 보류
   · 미니 플레이어에서 직접 일시정지하면 sessionStorage 로 기억해 다시 강제 재생하지 않음
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var LANG = (doc.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  var EN = LANG.indexOf('en') === 0;
  var SRC = EN ? '../assets/audio/anthem_en.mp3' : 'assets/audio/anthem_ko.mp3';
  var OFF_KEY = 'volkey_anthem_off';
  var T = EN ? {
    title: '🎵 HEXASTONE Anthem',
    play: 'Play',
    pause: 'Pause',
    ariaPlay: 'Play HEXASTONE Anthem',
    ariaPause: 'Pause HEXASTONE Anthem'
  } : {
    title: '🎵 헥사스톤 로고송',
    play: '재생',
    pause: '일시정지',
    ariaPlay: '헥사스톤 로고송 재생',
    ariaPause: '헥사스톤 로고송 일시정지'
  };
  var ICON_PLAY = '<svg viewBox="0 0 10 12" width="9" height="11" aria-hidden="true"><path d="M0.5 0.5 9.5 6 0.5 11.5Z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 10 12" width="9" height="11" aria-hidden="true"><rect x="0.5" y="0.5" width="3.2" height="11" rx="0.6" fill="currentColor"/><rect x="6.3" y="0.5" width="3.2" height="11" rx="0.6" fill="currentColor"/></svg>';

  if (!doc.body) return;

  /* ---------- 미니 플레이어 DOM ---------- */
  var player = doc.createElement('div');
  player.className = 'anthem-player';
  player.id = 'anthemPlayer';

  var btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'anthem-toggle';
  btn.id = 'anthemToggle';
  btn.setAttribute('aria-label', T.ariaPlay);
  btn.setAttribute('aria-pressed', 'false');

  var eq = doc.createElement('span');
  eq.className = 'anthem-eq';
  eq.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 4; i++) eq.appendChild(doc.createElement('i'));

  var title = doc.createElement('span');
  title.className = 'anthem-title';
  title.textContent = T.title;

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

  btn.appendChild(eq);
  btn.appendChild(title);
  btn.appendChild(action);
  player.appendChild(btn);
  doc.body.appendChild(player);

  /* ---------- 오디오 ---------- */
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

  function setUI() {
    var playing = !audio.paused && !ended;
    player.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing ? T.ariaPause : T.ariaPlay);
    actionIco.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    actionTxt.textContent = playing ? T.pause : T.play;
  }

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
    try { p = audio.play(); } catch (e) { setUI(); return; }
    if (p && p.catch) p.catch(function () { setUI(); });
  }

  function resumeAutomatically() {
    if (manualOff || ended || !activated) return;
    if (shortsSoundActive()) return;
    playAnthem();
  }

  /* ---------- 쇼츠 상태 연동 ---------- */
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

  /* ---------- 자동재생 차단 시 첫 입력 폴백 ---------- */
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

    if (closest('#anthemPlayer')) {
      /* 미니 플레이어 자체 클릭은 아래 버튼 핸들러가 처리 */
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

  /* ---------- 미니 플레이어 토글 ---------- */
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (audio.paused) {
      manualOff = false;
      try { sessionStorage.removeItem(OFF_KEY); } catch (err) {}
      activated = true;
      if (ended) {
        ended = false;
        try { audio.currentTime = 0; } catch (err) {}
      }
      playAnthem();
    } else {
      manualOff = true;
      try { sessionStorage.setItem(OFF_KEY, '1'); } catch (err) {}
      audio.pause();
    }
    setUI();
  });

  audio.addEventListener('play', function () { ended = false; setUI(); });
  audio.addEventListener('pause', function () { setUI(); });
  audio.addEventListener('ended', function () { ended = true; setUI(); });

  setUI();

  /* ---------- 페이지 진입 시 자동재생 시도 ---------- */
  if (!manualOff && !shortsSoundActive()) {
    var p = null;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && p.then) {
      p.then(function () { activated = true; setUI(); })
       .catch(function () { setUI(); armGesture(); });
    } else if (p) {
      activated = true;
    } else {
      armGesture();
    }
  }
})();
