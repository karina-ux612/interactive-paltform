/* Визуальные материалы для математики и окружающего мира. */
(function () {
  'use strict';
  var ART = window.ART, Q = window.Q;

  /* ---------- помощники для содержания ---------- */
  // ряд одинаковых картинок (для счёта)
  Q.objs = function (pic, n, opt) {
    opt = opt || {};
    var sz = opt.size || (n > 12 ? 56 : n > 8 ? 70 : n > 5 ? 86 : 100);
    var h = '<div class="objs" style="max-width:' + (opt.maxW || 760) + 'px">';
    for (var i = 0; i < n; i++) h += '<span class="ob" style="width:' + sz + 'px;height:' + sz + 'px' + (opt.gapEvery && i && i % opt.gapEvery === 0 ? ';margin-left:' + Math.round(sz / 2) + 'px' : '') + '">' + ART.pic(pic) + '</span>';
    return h + '</div>';
  };
  // десятки (палочки в пучке) и единицы
  Q.tensOnes = function (t, o) {
    var h = '<div class="tens">';
    for (var i = 0; i < t; i++) { h += '<svg viewBox="0 0 40 160" class="ten"><rect x="6" y="4" width="28" height="152" rx="8" fill="#FFC531" stroke="#2B2140" stroke-width="3"/>'; for (var k = 1; k < 10; k++) h += '<line x1="6" x2="34" y1="' + (4 + k * 15.2) + '" y2="' + (4 + k * 15.2) + '" stroke="#2B2140" stroke-width="2"/>'; h += '</svg>'; }
    h += '<span class="sp"></span>';
    for (var j = 0; j < o; j++) h += '<svg viewBox="0 0 40 40" class="one"><rect x="5" y="5" width="30" height="30" rx="7" fill="#3FD0B4" stroke="#2B2140" stroke-width="3"/></svg>';
    return h + '</div>';
  };
  // числовой луч с отметками
  Q.numline = function (from, to, opt) {
    opt = opt || {};
    var n = to - from, W = 900, step = W / n, h = '<svg viewBox="-30 0 ' + (W + 60) + ' 110" class="numline"><line x1="0" y1="50" x2="' + W + '" y2="50" stroke="#2B2140" stroke-width="5"/><path d="M' + (W + 22) + ' 50 l-24 -12 v24z" fill="#2B2140"/>';
    for (var i = 0; i <= n; i++) {
      var x = i * step, v = from + i, hid = opt.hide && opt.hide.indexOf(v) >= 0, mark = opt.mark && opt.mark.indexOf(v) >= 0;
      h += '<line x1="' + x + '" y1="36" x2="' + x + '" y2="64" stroke="#2B2140" stroke-width="4"/>';
      if (mark) h += '<circle cx="' + x + '" cy="50" r="13" fill="#FF8A3D"/>';
      h += '<text x="' + x + '" y="100" font-size="30" font-weight="800" text-anchor="middle" fill="' + (hid ? '#FF8A3D' : '#2B2140') + '">' + (hid ? '?' : v) + '</text>';
    }
    if (opt.jumps) opt.jumps.forEach(function (j) { var x1 = (j[0] - from) * step, x2 = (j[1] - from) * step; h += '<path d="M' + x1 + ' 34 Q' + ((x1 + x2) / 2) + ' ' + (-4) + ' ' + x2 + ' 34" stroke="#5B6CFF" stroke-width="4" fill="none" marker-end=""/><circle cx="' + x2 + '" cy="34" r="6" fill="#5B6CFF"/>'; });
    return h + '</svg>';
  };
  // флаг России (рисунок)
  Q.flagRu = function (w) { return '<svg viewBox="0 0 300 200" style="width:' + (w || 240) + 'px;height:auto;border:3px solid #2B2140;border-radius:6px"><rect width="300" height="67" fill="#fff"/><rect y="67" width="300" height="66" fill="#1C57D6"/><rect y="133" width="300" height="67" fill="#E0262B"/></svg>'; };
  Q.flag = function (cols, w, vertical) {
    var h = '<svg viewBox="0 0 300 200" style="width:' + (w || 200) + 'px;height:auto;border:3px solid #2B2140;border-radius:6px">';
    var n = cols.length;
    cols.forEach(function (c, i) { if (vertical) h += '<rect x="' + (i * 300 / n) + '" width="' + (300 / n + 1) + '" height="200" fill="' + c + '"/>'; else h += '<rect y="' + (i * 200 / n) + '" width="300" height="' + (200 / n + 1) + '" fill="' + c + '"/>'; });
    return h + '</svg>';
  };
})();
