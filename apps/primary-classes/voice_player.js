/* Встроенный проигрыватель нейросетевого голоса «Брайан» (MP3) для блока «Начальные классы» и презентаций. */
(function () {
  'use strict';

  function stripTags(s) { return String(s || '').replace(/<[^>]+>/g, ''); }
  function prep(text) {
    return stripTags(text)
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, ' и ')
      .replace(/[«»"]/g, '').replace(/—/g, ', ').replace(/…/g, '. ').replace(/́/g, '')
      .replace(/\s+([,.!?;:])/g, '$1').replace(/\s+/g, ' ').trim();
  }
  function hashStr(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }
  function chunkText(text) {
    var t = prep(text);
    if (!t) return [];
    var parts = (t.match(/[^.!?]+[.!?]*/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean);
    var chunks = [], cur = '';
    parts.forEach(function (p) {
      if ((cur + ' ' + p).length > 155 && cur) { chunks.push(cur); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) chunks.push(cur);
    return chunks;
  }

  var seq = 0, audio = null, timer = null;

  function stop() {
    seq++;
    if (timer) { clearTimeout(timer); timer = null; }
    if (audio) { try { audio.pause(); audio.src = ''; } catch (e) { } audio = null; }
    if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) { }
    document.body.classList.remove('talking');
  }

  function say(text, onend) {
    stop();
    if (!text) { if (onend) onend(); return; }
    var my = ++seq;
    var chunks = chunkText(text);
    var pack = window.PRIMARY_VOICE_PACK;
    var i = 0;

    function done() {
      if (my !== seq) return;
      audio = null;
      document.body.classList.remove('talking');
      if (onend) onend();
    }
    function next() {
      if (my !== seq) return;
      if (i >= chunks.length) { done(); return; }
      var ch = chunks[i++];
      var h = hashStr(ch);
      if (pack && pack.map && pack.map[h]) {
        var a = new Audio(pack.base + h + '.mp3');
        audio = a;
        a.onplay = function () { if (my === seq) document.body.classList.add('talking'); };
        a.onended = function () {
          if (my !== seq) return;
          audio = null;
          if (i >= chunks.length) { done(); return; }
          timer = setTimeout(next, 110);
        };
        a.onerror = function () {
          if (my !== seq) return;
          audio = null;
          speakFallback(ch);
        };
        var p = a.play();
        if (p && p.catch) p.catch(function () { if (my === seq) { audio = null; speakFallback(ch); } });
      } else {
        speakFallback(ch);
      }
    }
    function speakFallback(ch) {
      if (my !== seq) return;
      if (!('speechSynthesis' in window)) { next(); return; }
      var u = new SpeechSynthesisUtterance(ch);
      u.lang = 'ru-RU'; u.rate = 0.9; u.pitch = 0.98;
      u.onstart = function () { document.body.classList.add('talking'); };
      u.onend = function () { if (my === seq) timer = setTimeout(next, 120); };
      u.onerror = done;
      speechSynthesis.speak(u);
    }
    if (chunks.length) next(); else done();
  }

  window.PrimaryVoice = { say: say, stop: stop, prep: prep, chunkText: chunkText, hashStr: hashStr };
})();
