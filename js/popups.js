/* ============================================================
   VOLKEY POPUPS — 메인(index.html / en/index.html) 공용
   ① 유럽 7개국 수출계약 & 창립 1주년 기념식 (사진 3장 자동 슬라이드)
   ② 창립 1주년·유럽 수출 축하 영상 통합본 (10분 43초 · controls 재생 · DE/SV 하단 요약 박스)
   ③ VOLKEY AI 쇼츠 8편 (9:16 자동재생·소리 켜기·이어보기 — 최신 추가: HEXACAMP 안전캠핑 쇼츠 v7)
   ④ HEXASTONE · VOLKEY 기업 로고송 (오디오 제어·진행 바·동기화 가사는 js/anthem.js 담당)
   PC(≥1024px): 4개 콤팩트 가로 나란히 / 모바일(<1024px): 스와이프·전환 버튼(4개)·인디케이터(4점)
   각 팝업은 개별 ✕ 닫기 · 오늘 하루 보지 않기를 가진다.
   언어는 <html lang="ko|en|de|sv">을 감지해 국문/영문/독일어/스웨덴어 문구·자산 경로를 자동 분기한다.
   외부(js/anthem.js)에서는 window.VolkeyPopups.openAnthem() / reopen(kind)로 팝업을 연다.
   2026-12-30: PC 팝업 미표시 재발 방지 — 초기화 try/catch + 4.2초 백스톱 + 캐시 무효화(?v=)
   2026-12-30: 축사 영상 영문 자막(EN CC · 커스텀 자막 바, KR/EN/DE/SV 공용)
   ============================================================ */

/* 2026-12-30 · PC 팝업 안전장치(백스톱)
   이 파일의 초기화가 어떤 이유로든(예외·중단) 끝나지 않아도 4.2초 뒤에는
   '깨끗한 화면'(body.stage-clean) 상태를 반드시 해제하고, 보여야 할 팝업이 있으면 연다.
   '오늘 하루 보지 않기'로 숨긴 팝업은 visibleKinds()가 존중하므로 강제로 열지 않는다. */
(function () {
  function backstop() {
    try { document.body.classList.remove('stage-clean'); } catch (e) {}
    try { if (window.VolkeyPopups && window.VolkeyPopups.ensureOpen) window.VolkeyPopups.ensureOpen(); } catch (e) {}
  }
  window.setTimeout(backstop, 4200);
})();

(function () {
  'use strict';

  var LANG = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  /* 국문은 루트(''), 영문·독일어·스웨덴어는 하위 폴더(/en/·/de/·/sv/) — 자산 경로는 ../ 접두 */
  var LANGKEY = LANG.indexOf('de') === 0 ? 'de' : LANG.indexOf('sv') === 0 ? 'sv' : LANG.indexOf('en') === 0 ? 'en' : 'ko';
  var EN = LANGKEY !== 'ko';
  var ASSET = EN ? '../' : ''; /* SHORTS의 src/poster는 저장소 루트 기준 'assets/…' 경로 */
  var T = ({
    ko: {
      soundOff: '🔇 소리 끄기',
      soundOn: '🔊 소리 켜기',
      photoDot: function (n) { return '행사 사진 ' + n + ' 보기'; }
    },
    en: {
      soundOff: '🔇 Sound off',
      soundOn: '🔊 Sound on',
      photoDot: function (n) { return 'View event photo ' + n; }
    },
    de: {
      soundOff: '🔇 Ton aus',
      soundOn: '🔊 Ton an',
      photoDot: function (n) { return 'Eventfoto ' + n + ' ansehen'; }
    },
    sv: {
      soundOff: '🔇 Ljud av',
      soundOn: '🔊 Ljud på',
      photoDot: function (n) { return 'Visa eventfoto ' + n; }
    }
  })[LANGKEY];

  /* ▼ 쇼츠 목록 ──────────────────────────────────────────────
     새 편(9·10·11…)은 이 배열에 한 줄만 추가하면 됩니다.
     예) { label: '7. 새 편 제목', src: 'assets/shorts/07_xxx.mp4', poster: 'assets/shorts/07_xxx.jpg', title: '새 편 제목', sub: 'VOLKEY WARMER · 모델명', desc: '한 줄 소개.' }
     ──────────────────────────────────────────────────────── */
  var SHORTS_KO = [
    { label: '1. 통합 쇼츠', src: 'assets/shorts/00_sig_max_healing.mp4', poster: 'assets/shorts/00_sig_max_healing.jpg', title: '시그니처·맥스·힐링 라운지 (통합)', sub: '거실 · 산업현장 · 바디케어', desc: '시그니처의 거실, 맥스의 산업현장, 힐링 라운지의 바디케어 — VOLKEY WARMER가 지키는 세 가지 공간을 한 편에 담았습니다.' },
    { label: '2. 가정용 프라임', src: 'assets/shorts/01_prime.mp4', poster: 'assets/shorts/01_prime.jpg', title: '가정용 프라임', sub: 'VOLKEY PRIME · VK-600S N', desc: '히터 바람도, 먼지도, 소음도 없이 — 볼케이 프라임 복사열로 아침까지 촉촉하고 개운하게.' },
    { label: '3. 임원실 프로', src: 'assets/shorts/02_office.mp4', poster: 'assets/shorts/02_office.jpg', title: '임원실 프로', sub: 'VOLKEY PRO · VK1800N', desc: '건조함도 소음도 없이, 공간 전체를 감싸는 햇살 같은 따뜻함. 품격 있는 난방의 기준.' },
    { label: '4. 병원 회복실', src: 'assets/shorts/03_hospital.mp4', poster: 'assets/shorts/03_hospital.jpg', title: '병원 회복실', sub: 'VOLKEY PRO · VK1800N · 3WIN SYSTEM', desc: '무소음·무연소 복사열로 바람도 냄새도 없이 — 환자와 의료진, 보호자가 모두 만족하는 회복 공간.' },
    { label: '5. 대형카페', src: 'assets/shorts/04_cafe.mp4', poster: 'assets/shorts/04_cafe.jpg', title: '대형카페', sub: 'VOLKEY PRO · VK1800N', desc: '스탠드형·천정형 냉난방기의 바람과 소음 대신, 은은한 온기가 내려오는 쾌적한 카페.' },
    { label: '6. 골프연습장', src: 'assets/shorts/05_golf.mp4', poster: 'assets/shorts/05_golf.jpg', title: '골프연습장', sub: 'VOLKEY PRO · VK1800N', desc: '한겨울 타석 천정에 내려오는 은은한 온기 — 골퍼의 몸도, 운영자의 전기요금도 가볍게.' },
    { label: '7. 스크린골프장', src: 'assets/shorts/06_screengolf.mp4', poster: 'assets/shorts/06_screengolf.jpg', title: '스크린골프장', sub: 'VOLKEY HEALING · CLEAN SYSTEM', desc: '밀폐된 스크린골프장, 바람·소음·미세먼지 없이 쾌적하게 — 헥사스톤 힐링 클린 시스템.' },
    { label: '8. HEXACAMP', src: 'assets/shorts/07_hexacamp.mp4', poster: 'assets/shorts/07_hexacamp.jpg', title: 'HEXACAMP 안전캠핑 쇼츠', sub: '자연과 생명을 보호하는 헥사캠프 워머 · 선택이 아니라 필수!', desc: '무연소·일산화탄소 제로·건조함 없음 — 텐트와 캠핑카에서도 안전한 HEXACAMP 워머. 자연과 생명을 보호하는 헥사캠프, 선택이 아니라 필수입니다.' }
  ];
  var SHORTS_EN = [
    { label: '1. All-in-One', src: 'assets/shorts/00_sig_max_healing.mp4', poster: 'assets/shorts/00_sig_max_healing.jpg', title: 'Signature · Max · Healing Lounge', sub: 'Living · Industrial · Bodycare', desc: 'Signature living rooms, Max industrial sites and Healing Lounge bodycare — three spaces protected by VOLKEY WARMER in one film.' },
    { label: '2. Home Prime', src: 'assets/shorts/01_prime.mp4', poster: 'assets/shorts/01_prime.jpg', title: 'Home Prime', sub: 'VOLKEY PRIME · VK-600S N', desc: 'No heater drafts, no dust, no noise — VOLKEY PRIME radiant warmth keeps you comfortably fresh until morning.' },
    { label: '3. Office Pro', src: 'assets/shorts/02_office.mp4', poster: 'assets/shorts/02_office.jpg', title: 'Executive Office Pro', sub: 'VOLKEY PRO · VK1800N', desc: 'No dryness, no noise — sunlight-like warmth that wraps the whole room. The standard of refined heating.' },
    { label: '4. Hospital', src: 'assets/shorts/03_hospital.mp4', poster: 'assets/shorts/03_hospital.jpg', title: 'Hospital Recovery Room', sub: 'VOLKEY PRO · VK1800N · 3WIN SYSTEM', desc: 'Silent, combustion-free radiant heat with no drafts or odors — a recovery space that satisfies patients, medical staff and visitors alike.' },
    { label: '5. Large Cafe', src: 'assets/shorts/04_cafe.mp4', poster: 'assets/shorts/04_cafe.jpg', title: 'Large Café', sub: 'VOLKEY PRO · VK1800N', desc: 'Instead of the drafts and noise of stand or ceiling air conditioners, a pleasant café with gentle warmth descending from above.' },
    { label: '6. Golf Range', src: 'assets/shorts/05_golf.mp4', poster: 'assets/shorts/05_golf.jpg', title: 'Golf Driving Range', sub: 'VOLKEY PRO · VK1800N', desc: 'Gentle warmth descending onto the tee bays in midwinter — a lighter load on golfers\' bodies and on operators\' power bills.' },
    { label: '7. Screen Golf', src: 'assets/shorts/06_screengolf.mp4', poster: 'assets/shorts/06_screengolf.jpg', title: 'Screen Golf Lounge', sub: 'VOLKEY HEALING · CLEAN SYSTEM', desc: 'A sealed screen-golf venue, comfortable with no drafts, noise or fine dust — the HEXASTONE Healing Clean System.' },
    { label: '8. HEXACAMP', src: 'assets/shorts/07_hexacamp.mp4', poster: 'assets/shorts/07_hexacamp.jpg', title: 'HEXACAMP Safe Camping Shorts', sub: 'HEXACAMP Warmer — Protecting Nature and Life!', desc: 'No flame, zero carbon monoxide, no dryness — the HEXACAMP Warmer built for tents and camping cars. Protecting nature and life: not a choice, a necessity.' }
  ];
  var SHORTS_DE = [
    { label: '1. Integriert', src: 'assets/shorts/00_sig_max_healing.mp4', poster: 'assets/shorts/00_sig_max_healing.jpg', title: 'Signature · Max · Healing Lounge', sub: 'Wohnen · Industrie · Bodycare', desc: 'Signatures Wohnzimmer, Max auf der Industrieanlage, Healing Lounge für Bodycare — drei Räume, geschützt von VOLKEY WARMER, in einem Film.' },
    { label: '2. Home Prime', src: 'assets/shorts/01_prime.mp4', poster: 'assets/shorts/01_prime.jpg', title: 'Home Prime', sub: 'VOLKEY PRIME · VK-600S N', desc: 'Keine Heizungsluft, kein Staub, kein Lärm — VOLKEY PRIME Strahlungswärme sorgt bis zum Morgen für angenehme Frische.' },
    { label: '3. Büro Pro', src: 'assets/shorts/02_office.mp4', poster: 'assets/shorts/02_office.jpg', title: 'Chefbüro Pro', sub: 'VOLKEY PRO · VK1800N', desc: 'Keine Trockenheit, kein Geräusch — sonnenähnliche Wärme, die den ganzen Raum umhüllt. Der Maßstab für edles Heizen.' },
    { label: '4. Krankenhaus', src: 'assets/shorts/03_hospital.mp4', poster: 'assets/shorts/03_hospital.jpg', title: 'Krankenhaus · Genesungszimmer', sub: 'VOLKEY PRO · VK1800N · 3WIN SYSTEM', desc: 'Geräuschlose, emissionsfreie Strahlungswärme ohne Zugluft und Gerüche — ein Genesungsraum, der Patienten, Pflegepersonal und Besucher gleichermaßen zufriedenstellt.' },
    { label: '5. Großes Café', src: 'assets/shorts/04_cafe.mp4', poster: 'assets/shorts/04_cafe.jpg', title: 'Großes Café', sub: 'VOLKEY PRO · VK1800N', desc: 'Statt Zugluft und Lärm von Stand- und Decken-Klimageräten: ein angenehmes Café, in dem sanfte Wärme von oben herabströmt.' },
    { label: '6. Golfanlage', src: 'assets/shorts/05_golf.mp4', poster: 'assets/shorts/05_golf.jpg', title: 'Golf-Driving-Range', sub: 'VOLKEY PRO · VK1800N', desc: 'Sanfte Wärme, die im tiefsten Winter auf die Abschlagplätze herabsinkt — eine Entlastung für den Körper der Golfer und die Stromrechnung des Betreibers.' },
    { label: '7. Screen-Golf', src: 'assets/shorts/06_screengolf.mp4', poster: 'assets/shorts/06_screengolf.jpg', title: 'Screen-Golf-Lounge', sub: 'VOLKEY HEALING · CLEAN SYSTEM', desc: 'Ein geschlossener Screen-Golf-Raum, angenehm ohne Zugluft, Lärm und Feinstaub — das HEXASTONE Healing Clean System.' },
    { label: '8. HEXACAMP', src: 'assets/shorts/07_hexacamp.mp4', poster: 'assets/shorts/07_hexacamp.jpg', title: 'HEXACAMP Sicherheits-Camping-Kurzfilm', sub: 'HEXACAMP Warmer — Natur und Leben schützen!', desc: 'Keine Flamme, null Kohlenmonoxid, keine Trockenheit — der HEXACAMP Warmer für Zelte und Campingfahrzeuge. Natur und Leben schützen: keine Wahl, sondern Pflicht.' }
  ];
  var SHORTS_SV = [
    { label: '1. Allt-i-ett', src: 'assets/shorts/00_sig_max_healing.mp4', poster: 'assets/shorts/00_sig_max_healing.jpg', title: 'Signature · Max · Healing Lounge', sub: 'Boende · Industri · Kroppsvård', desc: 'Signatures vardagsrum, Max på industriplatser och Healing Lounge för kroppsvård – tre rum skyddade av VOLKEY WARMER i en film.' },
    { label: '2. Home Prime', src: 'assets/shorts/01_prime.mp4', poster: 'assets/shorts/01_prime.jpg', title: 'Home Prime', sub: 'VOLKEY PRIME · VK-600S N', desc: 'Ingen värmefläkt, inget damm, inget ljud – VOLKEY PRIME strålningsvärme håller dig frisk och bekväm fram till morgonen.' },
    { label: '3. Kontor Pro', src: 'assets/shorts/02_office.mp4', poster: 'assets/shorts/02_office.jpg', title: 'Chefskontor Pro', sub: 'VOLKEY PRO · VK1800N', desc: 'Ingen torrhet, inget ljud – solliknande värme som omsluter hela rummet. Standarden för förfinad uppvärmning.' },
    { label: '4. Sjukhus', src: 'assets/shorts/03_hospital.mp4', poster: 'assets/shorts/03_hospital.jpg', title: 'Sjukhusets återhämtningsrum', sub: 'VOLKEY PRO · VK1800N · 3WIN SYSTEM', desc: 'Ljudlös, förbränningsfri strålningsvärme utan drag eller lukt – ett återhämtningsrum som tillfredsställer patienter, personal och besökare.' },
    { label: '5. Stort kafé', src: 'assets/shorts/04_cafe.mp4', poster: 'assets/shorts/04_cafe.jpg', title: 'Stort kafé', sub: 'VOLKEY PRO · VK1800N', desc: 'I stället för drag och ljud från golv- och takklimatanläggningar: ett behagligt kafé där mild värme strömmar ned ovanifrån.' },
    { label: '6. Golfrange', src: 'assets/shorts/05_golf.mp4', poster: 'assets/shorts/05_golf.jpg', title: 'Golfdrivingrange', sub: 'VOLKEY PRO · VK1800N', desc: 'Mild värme som sänker sig över slagen mitt i vintern – lättare för golfarnas kroppar och för anläggningens elräkning.' },
    { label: '7. Screen Golf', src: 'assets/shorts/06_screengolf.mp4', poster: 'assets/shorts/06_screengolf.jpg', title: 'Screen golf-lounge', sub: 'VOLKEY HEALING · CLEAN SYSTEM', desc: 'En sluten screen golf-anläggning, bekväm utan drag, ljud eller fint damm – HEXASTONE Healing Clean System.' },
    { label: '8. HEXACAMP', src: 'assets/shorts/07_hexacamp.mp4', poster: 'assets/shorts/07_hexacamp.jpg', title: 'HEXACAMP säker camping-kortfilm', sub: 'HEXACAMP Warmer – skyddar natur och liv!', desc: 'Ingen låga, noll kolmonoxid, ingen torrhet – HEXACAMP Warmer för tält och husbilar. Att skydda natur och liv är inte ett val utan ett måste.' }
  ];
  var SHORTS = LANGKEY === 'de' ? SHORTS_DE : LANGKEY === 'sv' ? SHORTS_SV : LANGKEY === 'en' ? SHORTS_EN : SHORTS_KO;

  /* ---------- 독일어·스웨덴어 쇼츠 자막 (WebVTT + 커스텀 오버레이·CC 토글) ----------
     /de/·/sv/ 에서만 동작. 국문(/)·영문(/en/)은 기존과 동일(자막 오버레이 없음).
     자막 파일: assets/shorts/subs/{de|sv}/<쇼츠 파일명>.vtt */
  var SUB_LANG = (LANGKEY === 'de' || LANGKEY === 'sv');
  var SUB_T = SUB_LANG ? ({
    de: { cc: 'CC', ccAria: 'Untertitel ein- oder ausblenden', langName: 'Deutsch' },
    sv: { cc: 'CC', ccAria: 'Växla undertexter', langName: 'Svenska' }
  })[LANGKEY] : null;
  var SUB_STORE_KEY = 'volkey_shorts_cc_v1';

  /* ▼ 행사 팝업 사진 4장 (2026.12.17 유럽 수출 계약식 · 창립 1주년 기념식) */
  var EVENT_PHOTO_SRC = [
    'assets/event/event_popup_1.jpg',
    'assets/event/event_popup_2.jpg',
    'assets/event/event_popup_3.jpg'
  ];
  var EVENT_CAPS = {
    ko: [
      '헥사스톤 전춘식 회장과 NEXT TOP CORPORATION 손상호 대표가 유럽 7개국 수출 계약서를 들어 보이며 기념 촬영을 하고 있습니다.',
      '국내외 주요 인사와 파트너사 관계자들이 창립 1주년·유럽 수출을 축하하며 단체 기념 촬영을 하고 있습니다.',
      '헥사스톤 전춘식 회장이 창립 1주년·유럽 수출 기념 행사에서 연설하고 있습니다.'
    ],
    en: [
      'HEXASTONE Chairman Chun-sik Jeon and NEXT TOP CORPORATION CEO Sang-ho Son pose with the signed export contract for seven European countries.',
      'Key figures and partner representatives from home and abroad celebrate the 1st anniversary and European export with a group photo.',
      'HEXASTONE Chairman Chun-sik Jeon delivers his address at the 1st anniversary and European export ceremony.'
    ],
    de: [
      'HEXASTONE-Vorsitzender Chun-sik Jeon und NEXT TOP CORPORATION-CEO Sang-ho Son posieren mit dem unterzeichneten Exportvertrag für sieben europäische Länder.',
      'Persönlichkeiten und Partnervertreter aus dem In- und Ausland feiern den 1. Jahrestag und den Europa-Export mit einem Gruppenfoto.',
      'HEXASTONE-Vorsitzender Chun-sik Jeon hält bei der Feier zum 1. Jahrestag und Europa-Export eine Ansprache.'
    ],
    sv: [
      'HEXASTONEs ordförande Chun-sik Jeon och NEXT TOP CORPORATIONs vd Sang-ho Son poserar med det undertecknade exportavtalet för sju europeiska länder.',
      'Nyckelpersoner och partnerrepresentanter från hemma och utomlands firar 1-årsjubileet och Europaexporten med ett gruppfoto.',
      'HEXASTONEs ordförande Chun-sik Jeon håller ett anförande vid firandet av 1-årsjubileet och Europaexporten.'
    ]
  };
  var EVENT_PHOTOS = EVENT_PHOTO_SRC.map(function (src, i) { return { src: src, cap: EVENT_CAPS[LANGKEY][i] }; });
  var EVENT_INTERVAL = 3500; /* 3.5초 간격 자동 슬라이드 */

  var HIDE_KEYS = { event: 'volkey_event_hide_until', congrats: 'volkey_congrats_hide_until', shorts: 'volkey_shorts_hide_until', anthem: 'volkey_anthem_popup_hide_until' };
  var DAY_MS = 24 * 60 * 60 * 1000;
  var ORDER = ['event', 'congrats', 'shorts', 'anthem'];

  var doc = document;
  var body = doc.body;
  var modal = doc.getElementById('popupModal');
  if (!modal) return;
  var pair = doc.getElementById('popupPair');
  var viewport = doc.getElementById('popupViewport');
  var tabsBox = doc.getElementById('popupTabs');
  var dotsBox = doc.getElementById('popupDots');
  var eventPop = doc.getElementById('eventPopup');
  var congratsPop = doc.getElementById('congratsPopup');
  var shortsPop = doc.getElementById('shortsPopup');
  var anthemPop = doc.getElementById('anthemPopup');
  var POPS = { event: eventPop, congrats: congratsPop, shorts: shortsPop, anthem: anthemPop };
  var congratsVideo = congratsPop ? congratsPop.querySelector('video') : null;
  function pauseCongrats() { if (congratsVideo && !congratsVideo.paused) { try { congratsVideo.pause(); } catch (e) {} } }
  var eventFab = doc.getElementById('eventFab');
  var shortsFab = doc.getElementById('shortsFab');
  var mq = window.matchMedia('(max-width: 1023px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- 상태 ---------- */
  var state = {
    closed: { event: false, congrats: false, shorts: false, anthem: false }, /* 이번 방문에서 ✕로 닫음 */
    shown: { event: false, congrats: false, shorts: false, anthem: false },  /* 플로팅 버튼으로 강제 다시 열기 */
    active: 0,                               /* 보이는 팝업 중 현재 슬라이드(모바일) */
    layerOpen: false
  };
  var lastFocus = null;

  function pad2(n) { return ('0' + n).slice(-2); }
  function isMobile() { return mq.matches; }

  /* ---------- 오늘 하루 보지 않기 ---------- */
  function hiddenToday(kind) {
    try {
      var until = parseInt(localStorage.getItem(HIDE_KEYS[kind]) || '0', 10);
      return until > Date.now();
    } catch (e) { return false; }
  }
  function isVisible(kind) {
    if (state.closed[kind]) return false;
    if (state.shown[kind]) return true;
    return !hiddenToday(kind);
  }
  function visibleKinds() {
    return ORDER.filter(isVisible);
  }
  function currentKind() {
    var vis = visibleKinds();
    return vis.length ? vis[Math.min(state.active, vis.length - 1)] : null;
  }

  /* ============================================================
     AI 쇼츠
     ============================================================ */
  var video = doc.getElementById('shortsVideo');
  var dialogShorts = shortsPop;
  var stage = shortsPop ? shortsPop.querySelector('.shorts-stage') : null;
  var soundBtn = doc.getElementById('shortsSound');
  var chipsBox = doc.getElementById('shortsChips');
  var nowNo = doc.getElementById('shortsNowNo');
  var nowTitle = doc.getElementById('shortsNowTitle');
  var nowSub = doc.getElementById('shortsNowSub');
  var descEl = doc.getElementById('shortsDesc');
  var posEl = doc.getElementById('shortsPos');
  var totalEl = doc.getElementById('shortsTotal');
  var badgeTitle = doc.getElementById('shortsBadgeTitle');
  var cur = 0;
  var loaded = false;

  /* ---------- 자막 오버레이 (DE·SV 쇼츠 전용) ---------- */
  var subBox = null;
  var subTextEl = null;
  var ccBtn = null;
  var subCache = {};      /* 쇼츠 인덱스 -> [{s,e,t}] */
  var subCues = [];
  var subShown = -2;      /* 현재 표시 중인 큐 인덱스 (없음: -1, 초기: -2) */
  var ccOn = true;
  var subRaf = 0;

  function subsPathFor(item) {
    if (!SUB_LANG || !item || !item.src) return '';
    return item.src.replace(/^assets\/shorts\//, 'assets/shorts/subs/' + LANGKEY + '/').replace(/\.mp4$/i, '.vtt');
  }

  function parseVTT(txt) {
    var cues = [];
    var blocks = String(txt || '').replace(/\r\n?/g, '\n').replace(/^\ufeff/, '').split(/\n{2,}/);
    blocks.forEach(function (blk) {
      var lines = blk.split('\n');
      var k = 0;
      if (k < lines.length && lines[k].indexOf('WEBVTT') === 0) k++;
      while (k < lines.length && lines[k].indexOf('-->') < 0) k++;
      if (k >= lines.length) return;
      var m = lines[k].match(/(\d{1,2}):(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})\.(\d{3})/);
      if (!m) return;
      var s = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / 1000;
      var e = (+m[5]) * 3600 + (+m[6]) * 60 + (+m[7]) + (+m[8]) / 1000;
      var t = lines.slice(k + 1).join('\n').replace(/<[^>]+>/g, '').trim();
      if (t) cues.push({ s: s, e: e, t: t });
    });
    cues.sort(function (a, b) { return a.s - b.s; });
    return cues;
  }

  function hideSub() {
    if (subBox) subBox.classList.remove('is-on');
    subShown = -1;
  }

  function syncCC() {
    if (!ccBtn) return;
    ccBtn.classList.toggle('is-on', ccOn);
    ccBtn.setAttribute('aria-pressed', ccOn ? 'true' : 'false');
    if (!ccOn) hideSub(); else subShown = -2;
  }

  function setCC(on) {
    ccOn = !!on;
    try { localStorage.setItem(SUB_STORE_KEY, ccOn ? '1' : '0'); } catch (err) {}
    syncCC();
    updateSub();
  }

  function layoutSubs() {
    if (!subBox || !stage || !video) return;
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if (!sw || !sh) return;
    var vw = video.videoWidth || 1080, vh = video.videoHeight || 1920;
    var sc = Math.min(sw / vw, sh / vh);
    var dw = vw * sc, dh = vh * sc;
    subBox.style.left = ((sw - dw) / 2) + 'px';
    subBox.style.top = ((sh - dh) / 2) + 'px';
    subBox.style.width = dw + 'px';
    subBox.style.height = dh + 'px';
    /* 글자 크기는 실제 영상 표시 폭에 비례 (1080px 영상 기준 약 45px) */
    var fs = Math.max(10.5, Math.min(21, dw * 0.0415));
    subBox.style.fontSize = fs.toFixed(2) + 'px';
  }

  function updateSub() {
    if (!SUB_LANG || !subBox) return;
    if (!ccOn || !state.layerOpen) { hideSub(); return; }
    var t = video.currentTime || 0;
    var hit = -1;
    for (var k = 0; k < subCues.length; k++) {
      var c = subCues[k];
      if (c.s > t) break;
      if (t < c.e) { hit = k; break; }
    }
    if (hit === subShown) return;
    subShown = hit;
    if (hit < 0) {
      subBox.classList.remove('is-on');
    } else {
      subTextEl.textContent = subCues[hit].t;
      subBox.classList.add('is-on');
    }
  }

  function subLoop() {
    subRaf = 0;
    if (!SUB_LANG || !state.layerOpen) return;
    updateSub();
    subRaf = window.requestAnimationFrame(subLoop);
  }
  function startSubLoop() {
    if (SUB_LANG && !subRaf) subRaf = window.requestAnimationFrame(subLoop);
  }

  function loadSubs(i) {
    if (!SUB_LANG || !video) return;
    var path = subsPathFor(SHORTS[i]);
    /* 표준 <track> 연결 (접근성·자막 트랙 제공 — 화면 표시는 커스텀 오버레이가 담당) */
    var oldTrack = video.querySelector('track[data-volkey-sub]');
    if (oldTrack && oldTrack.parentNode) oldTrack.parentNode.removeChild(oldTrack);
    if (path) {
      var tr = doc.createElement('track');
      tr.kind = 'subtitles';
      tr.label = SUB_T.langName;
      tr.srclang = LANGKEY;
      tr.src = ASSET + path;
      tr.setAttribute('data-volkey-sub', '1');
      video.appendChild(tr);
    }
    subCues = subCache[i] || [];
    subShown = -2;
    if (subCache[i] || !path) return;
    var idx = i;
    fetch(ASSET + path).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
      subCache[idx] = parseVTT(txt);
      if (idx === cur) { subCues = subCache[idx]; subShown = -2; updateSub(); }
    }).catch(function () { subCache[idx] = []; });
  }

  if (SUB_LANG && stage && video) {
    subBox = doc.createElement('div');
    subBox.className = 'shorts-subs';
    subBox.id = 'shortsSubs';
    subBox.setAttribute('aria-hidden', 'true');
    var subCard = doc.createElement('div');
    subCard.className = 'shorts-subs-card';
    subTextEl = doc.createElement('p');
    subTextEl.className = 'shorts-subs-text';
    subTextEl.id = 'shortsSubsText';
    subCard.appendChild(subTextEl);
    subBox.appendChild(subCard);
    stage.appendChild(subBox);

    ccBtn = doc.createElement('button');
    ccBtn.type = 'button';
    ccBtn.className = 'shorts-cc';
    ccBtn.id = 'shortsCC';
    ccBtn.textContent = SUB_T.cc;
    ccBtn.setAttribute('aria-label', SUB_T.ccAria);
    ccBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setCC(!ccOn);
    });
    stage.appendChild(ccBtn);

    try { if (localStorage.getItem(SUB_STORE_KEY) === '0') ccOn = false; } catch (err) {}
    syncCC();
    layoutSubs();
    if (typeof ResizeObserver !== 'undefined') {
      try { new ResizeObserver(function () { layoutSubs(); }).observe(stage); } catch (err) {}
    }
  }

  /* ============================================================
     축사 영상 영문 자막 (EN CC · 커스텀 자막 바 — KR/EN/DE/SV 공용)
     assets/event/congrats_combined_en.vtt 를 읽어 영상 아래 자막 바에 표시한다.
     <track default>는 표준·접근성용으로 두고 네이티브 렌더링은 hidden으로 꺼서
     영상에 이미 박혀 있는 자막과 겹치지 않게 한다. EN CC 버튼은 기본 ON.
     ============================================================ */
  var CONG_CC_KEY = 'volkey_congrats_cc_v1';
  var CONG_VTT_PATH = 'assets/event/congrats_combined_en.vtt';
  var CONG_CC_LABEL = {
    ko: '영문 자막 켜기/끄기', en: 'Toggle English subtitles',
    de: 'Englische Untertitel ein-/ausblenden', sv: 'Växla engelska undertexter'
  }[LANGKEY];
  var congratsMedia = congratsPop ? congratsPop.querySelector('.congrats-media') : null;
  var congSubBox = null, congSubText = null, congCCBtn = null;
  var congCues = [], congShown = -2, congCCOn = true;

  /* 네이티브 <track> 렌더링은 끄고(hidden) 커스텀 바만 표시 */
  function congHideNativeTrack() {
    if (!congratsVideo || !congratsVideo.textTracks) return;
    var tts = congratsVideo.textTracks;
    for (var i = 0; i < tts.length; i++) {
      if (tts[i].kind === 'subtitles' || tts[i].kind === 'captions') {
        try { tts[i].mode = 'hidden'; } catch (e) {}
      }
    }
  }

  function congUpdate() {
    if (!congSubBox || !congSubText) return;
    if (!congCCOn || !state.layerOpen || !congratsVideo) {
      if (congShown !== -1) { congShown = -1; congSubText.classList.remove('is-on'); }
      return;
    }
    var t = congratsVideo.currentTime || 0;
    var hit = -1;
    for (var k = 0; k < congCues.length; k++) {
      var c = congCues[k];
      if (c.s > t) break;
      if (t < c.e) { hit = k; break; }
    }
    if (hit === congShown) return;
    congShown = hit;
    if (hit < 0) {
      congSubText.classList.remove('is-on');
    } else {
      congSubText.textContent = congCues[hit].t;
      congSubText.classList.add('is-on');
    }
  }

  function congSyncCC() {
    if (!congCCBtn) return;
    congCCBtn.classList.toggle('is-on', congCCOn);
    congCCBtn.setAttribute('aria-pressed', congCCOn ? 'true' : 'false');
    congHideNativeTrack();
    congShown = -2;
    congUpdate();
  }

  /* EN CC 칩 위치: 모바일은 자막 바 왼쪽, PC(≥1024px)는 영상 위 블러 밴드 우상단
     (PC에서 자막 글자가 카드 폭을 꽉 쓸 수 있게 칩을 자막 줄에서 뺀다) */
  function placeCongCC() {
    if (!congCCBtn || !congratsMedia || !congSubBox || !congSubText) return;
    if (!isMobile()) {
      if (congCCBtn.parentNode !== congratsMedia) congratsMedia.insertBefore(congCCBtn, congSubBox);
    } else if (congCCBtn.parentNode !== congSubBox) {
      congSubBox.insertBefore(congCCBtn, congSubText);
    }
  }

  if (congratsVideo && congratsMedia) {
    /* DE/SV 페이지에는 하단 요약 박스가 있다 — CSS가 미디어 영역 최소 높이를 키울 수 있게 표시 */
    if (congratsPop.querySelector('.congrats-summary')) congratsPop.classList.add('has-summary');

    congSubBox = doc.createElement('div');
    congSubBox.className = 'congrats-subs';
    congSubBox.id = 'congratsSubs';
    congCCBtn = doc.createElement('button');
    congCCBtn.type = 'button';
    congCCBtn.className = 'congrats-cc';
    congCCBtn.id = 'congratsCC';
    congCCBtn.textContent = 'EN CC';
    congCCBtn.setAttribute('aria-label', CONG_CC_LABEL);
    congCCBtn.title = CONG_CC_LABEL;
    congSubText = doc.createElement('p');
    congSubText.className = 'congrats-subs-text';
    congSubText.id = 'congratsSubsText';
    congSubBox.appendChild(congCCBtn);
    congSubBox.appendChild(congSubText);
    congratsMedia.appendChild(congSubBox);

    try { if (localStorage.getItem(CONG_CC_KEY) === '0') congCCOn = false; } catch (err) {}
    congCCBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      congCCOn = !congCCOn;
      try { localStorage.setItem(CONG_CC_KEY, congCCOn ? '1' : '0'); } catch (err) {}
      congSyncCC();
    });
    placeCongCC();
    congSyncCC();

    congratsVideo.addEventListener('timeupdate', congUpdate);
    congratsVideo.addEventListener('seeked', congUpdate);
    congratsVideo.addEventListener('play', congUpdate);
    congratsVideo.addEventListener('pause', congUpdate);
    congratsVideo.addEventListener('loadedmetadata', function () { congHideNativeTrack(); congUpdate(); });
    var congTrackEl = congratsVideo.querySelector('track[src*="congrats_combined_en"]');
    if (congTrackEl) congTrackEl.addEventListener('load', congHideNativeTrack);

    fetch(ASSET + CONG_VTT_PATH)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) { congCues = parseVTT(txt); congShown = -2; congUpdate(); })
      .catch(function () { congCues = []; });
  }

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

  function updateShortsUI() {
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
    soundBtn.textContent = on ? T.soundOff : T.soundOn;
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

  function shouldPlayShorts() {
    if (!state.layerOpen || !isVisible('shorts')) return false;
    if (isMobile() && currentKind() !== 'shorts') return false;
    return true;
  }

  function switchTo(i) {
    if (!SHORTS.length) return;
    cur = ((i % SHORTS.length) + SHORTS.length) % SHORTS.length;
    var s = SHORTS[cur];
    loaded = true;
    try { video.pause(); } catch (e) {}
    video.src = ASSET + s.src;
    if (s.poster) video.poster = ASSET + s.poster;
    try { video.load(); } catch (e) {}
    if (stage) stage.classList.remove('is-paused');
    updateShortsUI();
    loadSubs(cur);
    if (shouldPlayShorts()) tryPlay();
  }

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
    if (!state.layerOpen) return;
    if (video.paused) tryPlay(); else video.pause();
  });
  video.addEventListener('play', function () { if (stage) stage.classList.remove('is-paused'); });
  video.addEventListener('pause', function () { if (state.layerOpen && stage) stage.classList.add('is-paused'); });
  video.addEventListener('loadedmetadata', function () { layoutSubs(); updateSub(); });
  video.addEventListener('resize', function () { layoutSubs(); });
  video.addEventListener('seeked', function () { updateSub(); });

  /* ============================================================
     행사 팝업 — 사진 4장 자동 슬라이드 (3.5초)
     ============================================================ */
  var evSlides = eventPop ? Array.prototype.slice.call(eventPop.querySelectorAll('.event-slide')) : [];
  var evCap = doc.getElementById('eventCap');
  var evDotsBox = doc.getElementById('eventDots');
  var evPrev = eventPop ? eventPop.querySelector('.event-arrow.prev') : null;
  var evNext = eventPop ? eventPop.querySelector('.event-arrow.next') : null;
  var evIdx = 0;
  var evTimer = null;
  var evDotEls = [];

  if (evDotsBox) {
    EVENT_PHOTOS.forEach(function (p, i) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', T.photoDot(i + 1));
      b.addEventListener('click', function () { evGo(i); evRestart(); });
      evDotsBox.appendChild(b);
      evDotEls.push(b);
    });
  }

  function evGo(i) {
    if (!evSlides.length) return;
    evIdx = ((i % evSlides.length) + evSlides.length) % evSlides.length;
    evSlides.forEach(function (sl, k) {
      var on = k === evIdx;
      sl.classList.toggle('is-active', on);
      sl.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    evDotEls.forEach(function (d, k) { d.classList.toggle('is-active', k === evIdx); });
    if (evCap && EVENT_PHOTOS[evIdx]) evCap.textContent = EVENT_PHOTOS[evIdx].cap;
  }
  function evStop() { if (evTimer) { clearInterval(evTimer); evTimer = null; } }
  function evStart() {
    if (evTimer || reduceMotion.matches || evSlides.length < 2) return;
    evTimer = setInterval(function () { evGo(evIdx + 1); }, EVENT_INTERVAL);
  }
  function evRestart() { evStop(); if (shouldRunEvent()) evStart(); }
  function shouldRunEvent() {
    if (!state.layerOpen || !isVisible('event')) return false;
    if (isMobile() && currentKind() !== 'event') return false;
    return true;
  }
  if (evPrev) evPrev.addEventListener('click', function () { evGo(evIdx - 1); evRestart(); });
  if (evNext) evNext.addEventListener('click', function () { evGo(evIdx + 1); evRestart(); });
  evGo(0);

  /* ============================================================
     레이어 · 가시성 · 슬라이드 전환
     ============================================================ */
  var closeBtns = modal.querySelectorAll('[data-popup-close]');
  var hideBtns = modal.querySelectorAll('[data-popup-hide]');
  var goBtns = modal.querySelectorAll('[data-popup-go]');

  function updateSlide() {
    var vis = visibleKinds();
    if (!vis.length) { state.active = 0; return; }
    state.active = Math.max(0, Math.min(state.active, vis.length - 1));
    if (pair) {
      pair.style.setProperty('--slide', String(state.active));
      /* 드래그 중 인라인 변환이 남아 있으면 정리 */
      pair.style.transform = '';
      pair.classList.remove('is-dragging');
    }
    goBtns.forEach(function (b) {
      var kind = ORDER[parseInt(b.getAttribute('data-popup-go'), 10)];
      var pos = vis.indexOf(kind);
      var on = pos === state.active;
      b.classList.toggle('is-active', on);
      b.classList.toggle('is-gone', pos < 0);
      if (b.getAttribute('role') === 'tab') b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (dotsBox) dotsBox.classList.toggle('is-single', vis.length < 2);
    /* 모바일에서 화면 밖으로 밀려난 팝업은 포커스·보조기기 접근에서 제외 */
    ORDER.forEach(function (kind) {
      var el = POPS[kind];
      if (!el || !('inert' in el)) return;
      el.inert = isMobile() && (vis.indexOf(kind) < 0 || kind !== vis[state.active]);
    });
  }

  function applyVisibility() {
    var vis = visibleKinds();
    if (eventPop) eventPop.classList.toggle('is-hidden', vis.indexOf('event') < 0);
    if (congratsPop) congratsPop.classList.toggle('is-hidden', vis.indexOf('congrats') < 0);
    if (shortsPop) shortsPop.classList.toggle('is-hidden', vis.indexOf('shorts') < 0);
    if (anthemPop) anthemPop.classList.toggle('is-hidden', vis.indexOf('anthem') < 0);
    if (pair) {
      pair.classList.toggle('only-event', vis.length === 1 && vis[0] === 'event');
      pair.classList.toggle('only-congrats', vis.length === 1 && vis[0] === 'congrats');
      pair.classList.toggle('only-shorts', vis.length === 1 && vis[0] === 'shorts');
      pair.classList.toggle('only-anthem', vis.length === 1 && vis[0] === 'anthem');
    }
    updateSlide();
    if (!vis.length) { closeLayer(); return; }
    syncMedia();
  }

  function syncMedia() {
    if (shouldPlayShorts()) {
      if (!loaded) switchTo(cur);
      else if (video.paused) tryPlay();
    } else {
      try { video.pause(); } catch (e) {}
    }
    if (shouldRunEvent()) evStart(); else evStop();
    if (isMobile() && currentKind() !== 'congrats') pauseCongrats();
    if (SUB_LANG) layoutSubs();
  }

  function openLayer() {
    if (state.layerOpen) { applyVisibility(); return; }
    if (!visibleKinds().length) return;
    state.layerOpen = true;
    lastFocus = doc.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('popup-open');
    applyVisibility();
    if (SUB_LANG) { layoutSubs(); startSubLoop(); }
    congUpdate();
  }

  function closeLayer() {
    if (!state.layerOpen) return;
    state.layerOpen = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('popup-open');
    try { video.pause(); } catch (e) {}
    pauseCongrats();
    evStop();
    congUpdate();
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function closeOne(kind) {
    state.closed[kind] = true;
    state.shown[kind] = false;
    applyVisibility();
  }

  function hideToday(kind) {
    try { localStorage.setItem(HIDE_KEYS[kind], String(Date.now() + DAY_MS)); } catch (e) {}
    state.shown[kind] = false;
    state.closed[kind] = true;
    applyVisibility();
  }

  function reopen(kind) {
    state.closed[kind] = false;
    state.shown[kind] = true;
    var vis = visibleKinds();
    state.active = Math.max(0, vis.indexOf(kind));
    openLayer();
    if (pair) {
      pair.style.transform = '';
      pair.classList.remove('is-dragging');
    }
    updateSlide();
    syncMedia();
  }

  closeBtns.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      closeOne(b.getAttribute('data-popup-close'));
    });
  });
  hideBtns.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      hideToday(b.getAttribute('data-popup-hide'));
    });
  });
  goBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var kind = ORDER[parseInt(b.getAttribute('data-popup-go'), 10)];
      var vis = visibleKinds();
      var pos = vis.indexOf(kind);
      if (pos < 0) return;
      state.active = pos;
      updateSlide();
      syncMedia();
    });
  });

  modal.addEventListener('click', function (e) { if (e.target === modal) closeLayer(); });
  if (eventFab) eventFab.addEventListener('click', function () { reopen('event'); });
  if (shortsFab) shortsFab.addEventListener('click', function () { reopen('shorts'); });

  /* 외부(js/anthem.js 미니 플레이어 등)에서 팝업을 열 때 사용하는 공용 API */
  window.VolkeyPopups = {
    reopen: reopen,
    openAnthem: function () { reopen('anthem'); },
    close: closeLayer,
    ensureOpen: ensureOpen
  };

  /* ============================================================
     모바일 스와이프 (Pointer Events — 터치·마우스 겸용)
     ============================================================ */
  var drag = { active: false, id: null, startX: 0, startY: 0, dx: 0, lock: null, moved: false };
  var suppressClick = false;

  function onDown(e) {
    if (!isMobile() || !state.layerOpen) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (visibleKinds().length < 2) return;
    drag.active = true; drag.id = e.pointerId;
    drag.startX = e.clientX; drag.startY = e.clientY;
    drag.dx = 0; drag.lock = null; drag.moved = false;
  }
  function onMove(e) {
    if (!drag.active || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.startX;
    var dy = e.clientY - drag.startY;
    if (drag.lock === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.lock = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      if (drag.lock === 'h') {
        pair.classList.add('is-dragging');
        try { viewport.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }
    if (drag.lock !== 'h') return;
    drag.moved = true;
    drag.dx = dx;
    pair.style.transform = 'translate3d(calc(' + (-state.active * 100) + '% + ' + dx + 'px),0,0)';
    if (e.cancelable) e.preventDefault();
  }
  function onUp(e) {
    if (!drag.active || e.pointerId !== drag.id) return;
    drag.active = false;
    if (drag.lock !== 'h') { drag.lock = null; return; }
    var w = viewport.clientWidth || 1;
    var threshold = Math.max(40, w * 0.16);
    var vis = visibleKinds();
    var next = state.active;
    if (drag.dx < -threshold) next = Math.min(vis.length - 1, state.active + 1);
    else if (drag.dx > threshold) next = Math.max(0, state.active - 1);
    pair.classList.remove('is-dragging');
    state.active = next;
    updateSlide();
    syncMedia();
    drag.lock = null; drag.dx = 0;
    if (drag.moved) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 350);
    }
  }
  if (viewport) {
    viewport.addEventListener('pointerdown', onDown);
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerup', onUp);
    viewport.addEventListener('pointercancel', function (e) {
      if (!drag.active) return;
      drag.active = false; drag.lock = null;
      if (pair) { pair.classList.remove('is-dragging'); updateSlide(); }
    });
    viewport.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
    }, true);
  }

  /* ---------- 키보드 ---------- */
  doc.addEventListener('keydown', function (e) {
    if (!state.layerOpen) return;
    if (e.key === 'Escape') { closeLayer(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var vis = visibleKinds();
      if (isMobile() && vis.length > 1) {
        var next = e.key === 'ArrowRight' ? Math.min(vis.length - 1, state.active + 1) : Math.max(0, state.active - 1);
        if (next !== state.active) { state.active = next; updateSlide(); syncMedia(); }
        e.preventDefault();
      }
      return;
    }
    if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(modal.querySelectorAll('a[href], button, video, [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null && !el.hasAttribute('disabled'); });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- 브레이크포인트·화면 크기 변경 ---------- */
  function onBreakpointChange() {
    if (pair) {
      pair.classList.remove('is-dragging');
      pair.style.transform = '';
    }
    placeCongCC();
    updateSlide();
    syncMedia();
  }
  if (mq.addEventListener) mq.addEventListener('change', onBreakpointChange);
  else if (mq.addListener) mq.addListener(onBreakpointChange);
  window.addEventListener('resize', function () {
    if (drag.active) return;
    onBreakpointChange();
    if (SUB_LANG) layoutSubs();
  });

  /* ---------- 초기화 · 안전장치 ----------
     2026-12-30: 인트로·초기화 도중 예외가 나더라도 3.8초 시점에 반드시 stage-clean이 풀리고
     openLayer()가 호출되도록 초기화 전체를 try/catch로 감싸고, 실패 시 즉시 연다.
     (파일 최상단의 4.2초 백스톱이 이 블록조차 실행되지 못한 경우까지 받는다.) */
  function revealPopups() {
    try { body.classList.remove('stage-clean'); } catch (e) {}
    try { openLayer(); } catch (e) {}
  }
  function ensureOpen() {
    try {
      body.classList.remove('stage-clean');
      if (!state.layerOpen && visibleKinds().length) openLayer();
    } catch (e) {}
  }
  try {
    video.muted = true; /* 자동재생은 무음으로 시작, 버튼으로 소리 켜기 */
    syncSound();
    updateShortsUI();
    state.active = 0;
    applyVisibility();
    /* 2026-12-30 · 3단계 순차 등장: ① 인트로(0~2.6s) → ② 팝업 없는 깨끗한 슬라이드 1(2.6~3.8s) → ③ 팝업 페이드인(3.8s~)
       · 홈(4개 언어 index.html)에 타공 인트로가 재생되는 경우에만 3.8s 지연, 그 외엔 기존처럼 바로 열림
       · prefers-reduced-motion / html.intro-off 면 지연 없음, '오늘 하루 보지 않기'는 기존대로 visibleKinds()가 존중 */
    var introEl = doc.getElementById('siteIntro');
    var introPlaying = !!introEl && !doc.documentElement.classList.contains('intro-off') && !reduceMotion.matches;
    if (visibleKinds().length) {
      if (introPlaying) {
        body.classList.add('stage-clean'); /* 2단계(깨끗한 슬라이드 1) 동안 팝업 진입용 플로팅 버튼·로고송 플레이어 숨김 */
        window.setTimeout(revealPopups, 3800);
      } else {
        openLayer();
      }
    }
  } catch (err) {
    revealPopups();
  }
})();
