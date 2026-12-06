/* Ядро образовательной игры: экраны, прогресс, голос, звуки, достижения, отчёты.
   Работает полностью офлайн, без внешних ресурсов. */
(function () {
  'use strict';
  var P = window.PROGRAM, ART = window.ART;
  var Q = window.Q = window.Q || {};
  var stage, scale = 1;

  /* ================= утилиты ================= */
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function norm(s) { return String(s == null ? '' : s).toUpperCase().replace(/Ё/g, 'Е').replace(/\s+/g, ' ').trim(); }
  function stripTags(s) { return String(s || '').replace(/<[^>]+>/g, ''); }
  function now() { return Date.now(); }
  function fmtDate(t) { if (!t) return '—'; var d = new Date(t); function z(n) { return (n < 10 ? '0' : '') + n; } return z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function fmtMin(sec) { sec = Math.round(sec || 0); var m = Math.floor(sec / 60), s = sec % 60; return m + ' мин ' + (s < 10 ? '0' : '') + s + ' с'; }
  Q.u = { el: el, $: $, $$: $$, esc: esc, shuffle: shuffle, pick: pick, norm: norm, stripTags: stripTags };

  /* ================= голос (встроенная нейросеть Брайан + запасной синтезатор) ================= */
  function fnv1a(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }
  var Voice = Q.Voice = {
    ok: true, synthOk: 'speechSynthesis' in window, list: [], voice: null, localFallback: null, speaking: false, audio: null,
    packEnabled: function () {
      var want = Q.DB().settings.voice || '';
      return !!(window.VOICE_PACK && window.VOICE_PACK.map && (!want || want === 'brian'));
    },
    scoreVoice: function (v) {
      var n = (v && v.name || '').toLowerCase();
      var score = 300;
      if (/svetlana/.test(n) && /natural|online|neural/.test(n)) score = 1000;
      else if (/dariya|daria/.test(n) && /natural|online|neural/.test(n)) score = 960;
      else if (/natural|neural|online/.test(n) && !/dmitry|pavel|male|maxim/.test(n)) score = 920;
      else if (/google/.test(n) && (/рус|ru/.test(n) || /^ru/i.test(v.lang))) score = 890;
      else if (/alisa|yandex|milena|katya|tatyana|elena/.test(n)) score = 840;
      else if (/dmitry/.test(n) && /natural|online|neural/.test(n)) score = 810;
      else if (/svetlana|dariya|daria/.test(n)) score = 700;
      else if (/irina|anna|female/.test(n)) score = 620;
      else if (/pavel|dmitry|maxim/.test(n)) score = 520;
      else if (v && v.localService) score = 450;
      if (/enhanced|premium|natural|neural/.test(n)) score += 30;
      return score;
    },
    isNeural: function (v) {
      if (!v) return false;
      var n = (v.name || '').toLowerCase();
      return /natural|neural|online|google|yandex|alisa|enhanced|premium/.test(n) || !v.localService;
    },
    init: function () {
      if (!this.synthOk) return;
      var self = this;
      function upd() {
        var all = speechSynthesis.getVoices() || [];
        self.list = all.filter(function (v) { return /^ru/i.test(v.lang); }).sort(function (a, b) {
          return self.scoreVoice(b) - self.scoreVoice(a);
        });
        self.choose();
      }
      upd();
      if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', upd); else speechSynthesis.onvoiceschanged = upd;
    },
    choose: function () {
      var want = Q.DB().settings.voice, L = this.list, v = null;
      this.localFallback = L.filter(function (x) { return x.localService; })[0] || L[0] || null;
      if (want && want !== 'brian') v = L.filter(function (x) { return x.name === want; })[0];
      if (!v) {
        var online = typeof navigator === 'undefined' || navigator.onLine !== false;
        if (online) v = L[0] || null;
        if (!v || (!online && !v.localService)) v = this.localFallback;
      }
      this.voice = v;
    },
    /* подготовка текста к чтению: правильное произношение, интонационные паузы, знаки и термины */
    keepCaps: { 'РФ': 'эр эф', 'СССР': 'эс эс эс эр', 'МЧС': 'эм чэ эс', 'ПДД': 'пэ дэ дэ', 'ФГОС': 'фэ гэ о эс' },
    fixes: [
      [/\s[−–-]\s/g, ' минус '],
      [/\s\+\s/g, ' плюс '],
      [/\s=\s/g, ' равно '],
      [/\s[×·]\s/g, ' умножить на '],
      [/\s:\s(?=\d)/g, ' разделить на '],
      [/\s≥\s/g, ' больше или равно '],
      [/\s≤\s/g, ' меньше или равно '],
      [/\s>\s/g, ' больше, чем '],
      [/\s<\s/g, ' меньше, чем '],
      [/\[([а-яё])\]/gi, 'звук $1'],
      [/(\d)\s*см(?![а-яё])/gi, '$1 сантиметров'],
      [/(\d)\s*дм(?![а-яё])/gi, '$1 дециметров'],
      [/(\d)\s*мм(?![а-яё])/gi, '$1 миллиметров'],
      [/(\d)\s*км(?![а-яё])/gi, '$1 километров'],
      [/(\d)\s*кг(?![а-яё])/gi, '$1 килограммов'],
      [/(\d)\s*мин\.?(?![а-яё])/gi, '$1 минут'],
      [/(\d)\s*руб\.?(?![а-яё])/gi, '$1 рублей'],
      [/\bи т\.\s*д\./gi, 'и так далее'],
      [/\bт\.\s*е\./gi, 'то есть'],
      [/\bкл\.(?=\s|$)/gi, 'класс'],
      [/_+/g, ' пропуск '],
      [/\?{1}(?=\s|$)/g, '?']
    ],
    prep: function (text) {
      var self = this;
      var t = stripTags(text)
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, ' и ')
        .replace(/[«»"]/g, '').replace(/—/g, ', ').replace(/…/g, '. ').replace(/́/g, '');
      t = t.replace(/[А-ЯЁ]{2,}/g, function (w) { return self.keepCaps[w] || w.toLowerCase(); });
      this.fixes.forEach(function (f) { t = t.replace(f[0], f[1]); });
      return t.replace(/\s+([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
    },
    say: function (text, onend) {
      if (!text) { if (onend) onend(); return; }
      if (!this.voice && this.list.length) this.choose();
      var self = this, my = ++this.seq;
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      if (this.audio) { try { this.audio.pause(); this.audio.src = ''; } catch (e) { } this.audio = null; }
      if (this.synthOk) try { speechSynthesis.cancel(); } catch (e) { }
      try {
        var t = this.prep(text);
        var parts = (t.match(/[^.!?]+[.!?]*/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean);
        var chunks = [], cur = '';
        parts.forEach(function (p) {
          if ((cur + ' ' + p).length > 155 && cur) { chunks.push(cur); cur = p; }
          else cur = cur ? cur + ' ' + p : p;
        });
        if (cur) chunks.push(cur);
        var i = 0;
        var usePack = this.packEnabled();
        var pack = window.VOICE_PACK;

        function finishAll() {
          if (my !== self.seq) return;
          self.speaking = false;
          self.audio = null;
          document.body.classList.remove('talking');
          if (onend) onend();
        }
        function nextChunk() {
          if (my !== self.seq) return;
          if (i >= chunks.length) { finishAll(); return; }
          var chunk = chunks[i++];
          if (usePack && pack && pack.map) {
            var h = fnv1a(chunk);
            if (pack.map[h]) {
              playAudioFile(pack.base + h + '.mp3', chunk);
              return;
            }
          }
          speakSynth(chunk, false);
        }
        function playAudioFile(src, fallbackChunk) {
          if (my !== self.seq) return;
          var S = Q.DB().settings;
          var a = new Audio(src);
          var r = (S.rate || 0.92) / 0.92;
          a.playbackRate = Math.max(0.75, Math.min(1.25, r));
          self.audio = a;
          a.onplay = function () { if (my === self.seq) { self.speaking = true; document.body.classList.add('talking'); } };
          a.onended = function () {
            if (my !== self.seq) return;
            self.audio = null;
            if (i >= chunks.length) { finishAll(); return; }
            self._timer = setTimeout(nextChunk, 110);
          };
          a.onerror = function () {
            if (my !== self.seq) return;
            self.audio = null;
            speakSynth(fallbackChunk, false);
          };
          var p = a.play();
          if (p && typeof p.catch === 'function') {
            p.catch(function () {
              if (my !== self.seq) return;
              self.audio = null;
              speakSynth(fallbackChunk, false);
            });
          }
        }
        function speakSynth(chunk, useFallback) {
          if (my !== self.seq) return;
          if (!self.synthOk) { nextChunk(); return; }
          var S = Q.DB().settings;
          var u = new SpeechSynthesisUtterance(chunk);
          var chosen = useFallback ? self.localFallback : self.voice;
          u.lang = 'ru-RU';
          if (chosen) u.voice = chosen;
          u.rate = S.rate || 0.92;
          u.pitch = S.pitch || 0.98;
          u.volume = 1;
          u.onstart = function () { self.speaking = true; document.body.classList.add('talking'); };
          u.onend = function () {
            if (my !== self.seq) return;
            if (i >= chunks.length) { finishAll(); return; }
            self._timer = setTimeout(nextChunk, 130);
          };
          u.onerror = function () {
            if (my !== self.seq) return;
            if (!useFallback && self.localFallback && self.localFallback !== chosen) {
              speakSynth(chunk, true);
              return;
            }
            finishAll();
          };
          speechSynthesis.speak(u);
        }
        if (chunks.length) nextChunk();
        else if (onend) onend();
      } catch (e) { if (onend) onend(); }
    },
    seq: 0,
    _timer: null,
    stop: function () {
      this.seq++;
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      if (this.audio) { try { this.audio.pause(); this.audio.src = ''; } catch (e) { } this.audio = null; }
      if (this.synthOk) try { speechSynthesis.cancel(); } catch (e) { }
      this.speaking = false;
      document.body.classList.remove('talking');
    }
  };
  var LETTER_NAME = { 'А': 'а', 'Б': 'бэ', 'В': 'вэ', 'Г': 'гэ', 'Д': 'дэ', 'Е': 'е', 'Ё': 'ё', 'Ж': 'жэ', 'З': 'зэ', 'И': 'и', 'Й': 'и краткое', 'К': 'ка', 'Л': 'эль', 'М': 'эм', 'Н': 'эн', 'О': 'о', 'П': 'пэ', 'Р': 'эр', 'С': 'эс', 'Т': 'тэ', 'У': 'у', 'Ф': 'эф', 'Х': 'ха', 'Ц': 'цэ', 'Ч': 'че', 'Ш': 'ша', 'Щ': 'ща', 'Ъ': 'твёрдый знак', 'Ы': 'ы', 'Ь': 'мягкий знак', 'Э': 'э', 'Ю': 'ю', 'Я': 'я' };
  Q.letterName = function (L) { return LETTER_NAME[String(L).toUpperCase()] || String(L).toLowerCase(); };

  /* ================= звуки (синтез, без файлов) ================= */
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, t0, dur, type, vol) {
    var a = ac(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, a.currentTime + t0);
    g.gain.setValueAtTime(0.0001, a.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, a.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
  }
  var SFX = Q.SFX = {
    play: function (k) {
      if (!Q.DB().settings.sound) return;
      try {
        if (k === 'ok') { tone(784, 0, .18, 'triangle'); tone(988, .09, .2, 'triangle'); tone(1319, .18, .32, 'triangle', .14); }
        else if (k === 'bad') { tone(330, 0, .16, 'sine', .12); tone(262, .12, .24, 'sine', .1); }
        else if (k === 'tick') { tone(1200, 0, .06, 'square', .05); }
        else if (k === 'pop') { tone(660, 0, .08, 'sine', .14); tone(990, .05, .1, 'sine', .1); }
        else if (k === 'star') { tone(1568, 0, .12, 'triangle', .1); tone(2093, .08, .18, 'triangle', .08); }
        else if (k === 'win') { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .11, .26, 'triangle', .13); }); }
        else if (k === 'whoosh') { tone(400, 0, .25, 'sawtooth', .03); tone(800, .05, .2, 'sine', .05); }
      } catch (e) { }
    }
  };

  /* ================= сцена и масштаб ================= */
  function fit() {
    var w = window.innerWidth, h = window.innerHeight;
    scale = Math.min(w / 1600, h / 900);
    stage.style.transform = 'scale(' + scale + ')';
    stage.style.left = ((w - 1600 * scale) / 2) + 'px';
    stage.style.top = ((h - 900 * scale) / 2) + 'px';
  }
  Q.toStage = function (cx, cy) { var r = stage.getBoundingClientRect(); return { x: (cx - r.left) / scale, y: (cy - r.top) / scale }; };
  Q.rectIn = function (e) { var r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: (r.left - s.left) / scale, y: (r.top - s.top) / scale, w: r.width / scale, h: r.height / scale }; };
  Q.stage = function () { return stage; };
  Q.scale = function () { return scale; };

  /* ================= эффекты ================= */
  var COLORS = ['#FF6B8B', '#FFC531', '#3FD0B4', '#5B6CFF', '#FF8A3D', '#B98CFF'];
  function fx() { return $('.fx-layer', stage) || stage.appendChild(el('<div class="fx-layer"></div>')); }
  Q.sparkle = function (target, n) {
    var r = target ? Q.rectIn(target) : { x: 760, y: 420, w: 80, h: 80 };
    var L = fx(), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    for (var i = 0; i < (n || 14); i++) {
      var s = el('<div class="spark"></div>'), a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 90;
      s.style.left = cx + 'px'; s.style.top = cy + 'px'; s.style.background = pick(COLORS);
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.animation = 'spark .8s ease-out forwards'; if (i % 3 === 0) s.style.borderRadius = '50%';
      L.appendChild(s); setTimeout(function (x) { x.remove(); }.bind(null, s), 900);
    }
  };
  Q.confetti = function (n) {
    var L = fx();
    for (var i = 0; i < (n || 70); i++) {
      var c = el('<div class="confetti"></div>');
      c.style.left = Math.random() * 1600 + 'px'; c.style.background = pick(COLORS);
      c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; c.style.animationDelay = (Math.random() * .5) + 's';
      L.appendChild(c); setTimeout(function (x) { x.remove(); }.bind(null, c), 3800);
    }
  };
  Q.flyStar = function (from) {
    var box = $('.starbox', stage); if (!box) return;
    var a = from ? Q.rectIn(from) : { x: 760, y: 400, w: 60, h: 60 }, b = Q.rectIn(box);
    var s = el('<div class="flystar">' + ART.icon('star') + '</div>');
    s.style.left = (a.x + a.w / 2 - 35) + 'px'; s.style.top = (a.y + a.h / 2 - 35) + 'px';
    fx().appendChild(s);
    requestAnimationFrame(function () { requestAnimationFrame(function () { s.style.left = (b.x + 8) + 'px'; s.style.top = (b.y + 4) + 'px'; s.style.transform = 'scale(.6)'; }); });
    setTimeout(function () { s.remove(); box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump'); SFX.play('star'); }, 950);
  };
  Q.toast = function (t, ms) {
    var x = el('<div class="toast">' + esc(t) + '</div>'); stage.appendChild(x);
    setTimeout(function () { x.remove(); }, ms || 2200);
  };

  /* ================= навигация экранов ================= */
  Q.clearStage = function () { clearStage(); };
  function clearStage() { var tp = document.querySelector('.panel'); if (tp) tp.remove(); Voice.stop(); Q.stopLesson && Q.stopLesson(); stage.innerHTML = ''; }

  /* ================= запуск занятия ================= */
  function startLesson(idx, mode) {
    var p = Q.prof(); if (!p) { Q.showProfiles(); return; }
    var L = P.lessons[idx], st = Q.lstate(p, L.id);
    if (mode === 'restart' || st.status !== 'progress') {
      // повторное прохождение: старые результаты сохраняются в истории
      if (st.status === 'done') { p.log.push({ lesson: L.id, finished: st.finished, firstRate: st.firstRate, time: st.time }); if (p.log.length > 300) p.log = p.log.slice(-300); }
      st.status = 'progress'; st.pos = 0; st.res = {}; st.started = now(); st.finished = 0; st.time = 0; st.stars = 0; st.hints = 0; st.clues = []; st.runs = (st.runs || 0) + 1;
      if (idx > 0) adaptLevel(p, idx);
    }
    if (L.passages || P.basePassages) P.passages = Object.assign({}, P.basePassages || {}, L.passages || {});
    Q.save();
    clearStage();
    Q.runLesson(idx);
  }
  Q.startLesson = startLesson;
  function adaptLevel(p, idx) {
    var prev = p.lessons[P.lessons[idx - 1].id];
    if (!prev || !(prev.status === 'done' || prev.everDone) || p.levelLocked || P.noAdapt) return;
    var r = prev.firstRate || 0;
    if (r > .85 && p.level < 3) p.level++;
    else if (r < .5 && p.level > 1) p.level--;
  }

  /* ================= итоги, медали ================= */
  function skillStats(res) {
    var sk = {};
    Object.keys(res || {}).forEach(function (k) {
      var r = res[k]; if (!r || !r.skill || r.info || r.diag) return;
      (Array.isArray(r.skill) ? r.skill : [r.skill]).forEach(function (s) {
        var o = sk[s] = sk[s] || { n: 0, ft: 0, e: 0, h: 0, steps: 0 };
        o.n += r.n || 0; o.ft += r.ft || 0; o.e += r.e || 0; o.h += r.h || 0; o.steps++;
      });
    });
    return sk;
  }
  Q.skillStats = skillStats;
  function lessonRate(res) { var n = 0, ft = 0; Object.keys(res || {}).forEach(function (k) { var r = res[k]; if (r && !r.info && !r.diag) { n += r.n || 0; ft += r.ft || 0; } }); return n ? ft / n : 0; }
  Q.lessonRate = lessonRate;
  Q.awardMedal = function (p, id) { if (!p.medals[id]) { p.medals[id] = now(); return true; } return false; };
  Q.checkMedals = function (p, st) {
    var got = [];
    if (p.persist >= 5 && Q.awardMedal(p, 'persist')) got.push('persist');
    if (p.bestStreak >= 8 && Q.awardMedal(p, 'attentive')) got.push('attentive');
    if (st && st.status === 'done' && (st.hints || 0) <= 1 && Q.awardMedal(p, 'independent')) got.push('independent');
    if (p.stars >= 50 && Q.awardMedal(p, 'stars50')) got.push('stars50');
    if (p.stars >= 150 && Q.awardMedal(p, 'stars150')) got.push('stars150');
    return got;
  };

  function download(name, text, type) {
    try {
      var b = new Blob([text], { type: type || 'text/html;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    } catch (e) { Q.toast('Не удалось сохранить файл'); }
  }
  Q.download = download;
  Q.safeName = function (s) { return String(s).replace(/[\\/:*?"<>|]+/g, '_'); };

  /* ---------- Диплом ---------- */
  Q.diplomaHtml = function (p) {
    var sk = {}; P.lessons.forEach(function (L) { var st = p.lessons[L.id]; if (st) Object.keys(st.res || {}).forEach(function (k) { sk[L.id + k] = st.res[k]; }); });
    var ss = skillStats(sk), good = Object.keys(ss).filter(function (k) { return ss[k].n && ss[k].ft / ss[k].n >= .7; }).map(function (k) { return P.skillsKid[k] || P.skills[k]; }).filter(Boolean);
    return '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Диплом — ' + esc(p.name) + '</title><style>body{font-family:Arial,sans-serif;margin:0;display:flex;justify-content:center}.d{width:1000px;height:700px;margin:20px;border:14px double #333;border-radius:30px;padding:40px;text-align:center;box-sizing:border-box;position:relative}h1{font-size:64px;margin:10px 0}h2{font-size:44px;margin:10px 0}p{font-size:24px}.s{position:absolute;bottom:40px;left:0;right:0;font-size:18px}.m{width:160px;height:160px;margin:0 auto}@media print{button{display:none}.d{margin:0}}</style></head><body><div><button onclick="print()" style="font-size:18px;padding:8px 18px;margin:10px">Печать</button><div class="d"><div class="m">' + ART.medal('#FFC531', 'trophy', true) + '</div><h1>ДИПЛОМ</h1><p>вручается</p><h2>' + esc(p.name) + '</h2><p>за прохождение приключения<br><b>«' + esc(P.title) + '»</b></p>' + (good.length ? '<p>Особенно хорошо получается: ' + esc(good.slice(0, 4).join(', ')) + '.</p>' : '') + '<p>Собрано звёзд: ' + p.stars + ' &nbsp; Медалей: ' + Object.keys(p.medals).length + '</p><div class="s">' + new Date().toLocaleDateString('ru-RU') + ' &nbsp;&nbsp;&nbsp; Учитель: ____________________</div></div></div></body></html>';
  };

  /* ================= старт ================= */
  function boot() {
    stage = document.getElementById('stage');
    fit(); window.addEventListener('resize', fit);
    Voice.init();
    document.addEventListener('pointerdown', function () { ac(); }, { once: true });
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.title = P.title;
    Q.showHome();
  }
  Q.fmtMin = fmtMin; Q.fmtDate = fmtDate;
  Q.boot = boot;
  if (!window.ClassroomBootManaged) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
  }
})();
