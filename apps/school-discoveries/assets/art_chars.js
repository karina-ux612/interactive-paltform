/* Оригинальные персонажи. Все изображения нарисованы вручную в SVG специально для этих программ.
   ART.char(name, mood) -> строка SVG. mood: happy | wow | think | cheer */
var ART = window.ART || {};
window.ART = ART;
(function () {
  var uid = 0;
  function U(p) { uid++; return p + uid; }

  // Общие части лица
  function eyes(mood, x1, x2, y, r, col, opt) {
    opt = opt || {};
    col = col || '#2B2140';
    var s = '';
    if (mood === 'cheer') {
      // счастливые закрытые глаза-дужки
      s += '<path d="M' + (x1 - r) + ' ' + (y + 2) + ' q' + r + ' -' + (r * 1.5) + ' ' + (2 * r) + ' 0" stroke="' + col + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      s += '<path d="M' + (x2 - r) + ' ' + (y + 2) + ' q' + r + ' -' + (r * 1.5) + ' ' + (2 * r) + ' 0" stroke="' + col + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      return s;
    }
    var ry = r * 1.18, rx = r;
    if (mood === 'wow') { ry = r * 1.35; rx = r * 1.1; }
    var dx = mood === 'think' ? r * 0.35 : 0, dy = mood === 'think' ? -r * 0.35 : 0;
    s += '<g class="blink" style="transform-origin:' + ((x1 + x2) / 2) + 'px ' + y + 'px">';
    [x1, x2].forEach(function (x) {
      if (opt.white) s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (rx * 1.45) + '" ry="' + (ry * 1.35) + '" fill="#fff"/>';
      s += '<ellipse cx="' + (x + dx) + '" cy="' + (y + dy) + '" rx="' + rx + '" ry="' + ry + '" fill="' + col + '"/>';
      s += '<circle cx="' + (x + dx + rx * 0.35) + '" cy="' + (y + dy - ry * 0.4) + '" r="' + (rx * 0.38) + '" fill="#fff"/>';
      s += '<circle cx="' + (x + dx - rx * 0.35) + '" cy="' + (y + dy + ry * 0.35) + '" r="' + (rx * 0.16) + '" fill="#fff" opacity=".85"/>';
    });
    s += '</g>';
    return s;
  }
  function brows(mood, x1, x2, y, col, w) {
    col = col || '#5A3A2A'; w = w || 12;
    var lift = mood === 'wow' ? -7 : mood === 'think' ? -3 : 0;
    var s = '';
    if (mood === 'think') {
      s += '<path d="M' + (x1 - w / 2) + ' ' + (y + lift + 2) + ' l' + w + ' -4" stroke="' + col + '" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M' + (x2 - w / 2) + ' ' + (y + lift - 4) + ' q' + (w / 2) + ' -4 ' + w + ' 0" stroke="' + col + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    } else {
      s += '<path d="M' + (x1 - w / 2) + ' ' + (y + lift) + ' q' + (w / 2) + ' -5 ' + w + ' 0" stroke="' + col + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
      s += '<path d="M' + (x2 - w / 2) + ' ' + (y + lift) + ' q' + (w / 2) + ' -5 ' + w + ' 0" stroke="' + col + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }
  function mouth(mood, x, y, w) {
    w = w || 18;
    var s = '';
    if (mood === 'wow') return '<ellipse cx="' + x + '" cy="' + (y + 4) + '" rx="' + (w * 0.32) + '" ry="' + (w * 0.42) + '" fill="#7A2335"/><ellipse cx="' + x + '" cy="' + (y + 8) + '" rx="' + (w * 0.2) + '" ry="' + (w * 0.15) + '" fill="#F27A8A"/>';
    if (mood === 'think') return '<path d="M' + (x - w * 0.3) + ' ' + (y + 4) + ' q' + (w * 0.3) + ' 3 ' + (w * 0.6) + ' -2" stroke="#7A2335" stroke-width="4" fill="none" stroke-linecap="round"/>';
    if (mood === 'cheer') return '<path d="M' + (x - w * 0.6) + ' ' + y + ' q' + (w * 0.6) + ' ' + (w * 1.1) + ' ' + (w * 1.2) + ' 0 z" fill="#7A2335"/><path d="M' + (x - w * 0.32) + ' ' + (y + w * 0.42) + ' q' + (w * 0.32) + ' ' + (-w * 0.25) + ' ' + (w * 0.64) + ' 0 q' + (-w * 0.32) + ' ' + (w * 0.2) + ' ' + (-w * 0.64) + ' 0" fill="#F27A8A"/>';
    // happy: закрытая улыбка + открытый рот для анимации речи
    s += '<g class="mc"><path d="M' + (x - w * 0.5) + ' ' + y + ' q' + (w * 0.5) + ' ' + (w * 0.55) + ' ' + w + ' 0" stroke="#7A2335" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>';
    s += '<g class="mo"><path d="M' + (x - w * 0.45) + ' ' + y + ' q' + (w * 0.45) + ' ' + (w * 0.9) + ' ' + (w * 0.9) + ' 0 z" fill="#7A2335"/><ellipse cx="' + x + '" cy="' + (y + w * 0.33) + '" rx="' + (w * 0.22) + '" ry="' + (w * 0.12) + '" fill="#F27A8A"/></g>';
    return s;
  }
  function blush(x1, x2, y, c) {
    c = c || '#FF8A9B';
    return '<ellipse cx="' + x1 + '" cy="' + y + '" rx="9" ry="5.5" fill="' + c + '" opacity=".55"/><ellipse cx="' + x2 + '" cy="' + y + '" rx="9" ry="5.5" fill="' + c + '" opacity=".55"/>';
  }
  function arm(x, y, ang, len, col, hand) {
    return '<g transform="rotate(' + ang + ' ' + x + ' ' + y + ')"><rect x="' + (x - 8) + '" y="' + y + '" width="16" height="' + len + '" rx="8" fill="' + col + '"/><circle cx="' + x + '" cy="' + (y + len) + '" r="9" fill="' + (hand || col) + '"/></g>';
  }
  function arms(mood, lx, rx, y, col, hand, len) {
    len = len || 34;
    if (mood === 'cheer') return arm(lx, y, 140, len, col, hand) + arm(rx, y, -140, len, col, hand);
    if (mood === 'think') return arm(lx, y, 20, len, col, hand) + arm(rx, y, 150, len * 0.9, col, hand);
    if (mood === 'wow') return arm(lx, y, 60, len, col, hand) + arm(rx, y, -60, len, col, hand);
    return arm(lx, y, 18, len, col, hand) + arm(rx, y, -130, len, col, hand); // happy: машет рукой
  }
  function shadow() { return '<ellipse cx="100" cy="222" rx="52" ry="7" fill="#000" opacity=".12"/>'; }
  function wrap(name, mood, inner, vb) {
    return '<svg class="char char-' + name + ' mood-' + mood + '" viewBox="' + (vb || '0 0 200 230') + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  }

  /* ---------- ЛИСЁНОК ТИМ (проводник, 1 класс) ---------- */
  function fox(mood) {
    var g = U('fx');
    var O = '#F5893A', OD = '#DB6A22', C = '#FFF3E2', D = '#4A2E25';
    var s = '<defs><radialGradient id="' + g + 'h" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#FFA65C"/><stop offset="1" stop-color="' + O + '"/></radialGradient></defs>';
    s += shadow();
    // хвост
    s += '<path d="M128 190 C175 196 192 160 178 128 C170 112 158 118 160 134 C162 158 150 172 126 172 Z" fill="' + O + '"/>';
    s += '<path d="M178 128 C172 114 160 118 161 132 C170 136 176 134 178 128Z" fill="' + C + '"/>';
    // ноги
    s += '<ellipse cx="82" cy="214" rx="15" ry="9" fill="' + D + '"/><ellipse cx="118" cy="214" rx="15" ry="9" fill="' + D + '"/>';
    // тело
    s += arms(mood, 70, 130, 160, O, D, 32);
    s += '<path d="M64 200 C60 160 74 146 100 146 C126 146 140 160 136 200 C136 212 64 212 64 200Z" fill="' + O + '"/>';
    s += '<path d="M80 205 C78 178 86 166 100 166 C114 166 122 178 120 205Z" fill="' + C + '"/>';
    // лямка рюкзака
    s += '<path d="M72 160 L96 206" stroke="#8B5A3C" stroke-width="7" stroke-linecap="round"/>';
    // шарф
    s += '<path d="M70 148 C85 160 115 160 130 148 L132 158 C115 170 85 170 68 158Z" fill="#22B07D"/>';
    s += '<path d="M118 160 L130 188 L118 186 L112 162Z" fill="#1A9468"/>';
    // уши
    s += '<path d="M48 70 L44 14 C46 8 52 8 56 12 L92 46Z" fill="' + O + '"/><path d="M53 56 L50 24 L78 48Z" fill="#FFD9C4"/><path d="M44 14 C46 8 52 8 56 12 L50 26 L45 24Z" fill="' + D + '"/>';
    s += '<path d="M152 70 L156 14 C154 8 148 8 144 12 L108 46Z" fill="' + O + '"/><path d="M147 56 L150 24 L122 48Z" fill="#FFD9C4"/><path d="M156 14 C154 8 148 8 144 12 L150 26 L155 24Z" fill="' + D + '"/>';
    // голова
    s += '<path d="M100 32 C140 32 166 58 166 92 C166 104 162 112 172 122 C152 124 146 140 100 142 C54 140 48 124 28 122 C38 112 34 104 34 92 C34 58 60 32 100 32Z" fill="url(#' + g + 'h)"/>';
    // мордочка
    s += '<path d="M100 92 C80 92 58 104 50 122 C64 136 84 142 100 142 C116 142 136 136 150 122 C142 104 120 92 100 92Z" fill="' + C + '"/>';
    s += '<path d="M100 40 C92 52 92 66 100 74 C108 66 108 52 100 40Z" fill="' + C + '" opacity=".55"/>';
    s += eyes(mood, 76, 124, 88, 9);
    s += brows(mood, 76, 124, 68, D, 14);
    s += '<ellipse cx="100" cy="108" rx="9" ry="6.5" fill="' + D + '"/><ellipse cx="97" cy="106" rx="3" ry="2" fill="#fff" opacity=".7"/>';
    s += mouth(mood, 100, 120, 20);
    s += blush(64, 136, 112);
    return wrap('fox', mood, s);
  }

  /* ---------- ЁЖИК СЛОГОША ---------- */
  function hedgehog(mood) {
    var s = shadow();
    var spikes = '';
    var cx = 100, cy = 130, R1 = 70, R2 = 88, n = 22;
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var a = Math.PI * (0.95 + 1.1 * i / n);
      var r = i % 2 ? R2 : R1;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a) * 0.95).toFixed(1));
    }
    spikes = '<path d="M' + pts.join(' L') + ' Z" fill="#7B5A4A"/>';
    s += spikes;
    s += '<path d="M' + pts.map(function (p, i) { var q = p.split(' '); return ((+q[0] - cx) * 0.8 + cx).toFixed(1) + ' ' + ((+q[1] - cy) * 0.8 + cy).toFixed(1); }).join(' L') + ' Z" fill="#9A7462"/>';
    // кроссовки
    s += '<path d="M66 206 q0 -14 16 -14 q16 0 18 14 z" fill="#E8414E"/><rect x="64" y="204" width="38" height="7" rx="3" fill="#fff"/>';
    s += '<path d="M104 206 q0 -14 16 -14 q16 0 18 14 z" fill="#E8414E"/><rect x="102" y="204" width="38" height="7" rx="3" fill="#fff"/>';
    // тело-мордочка
    s += '<path d="M60 150 C58 112 80 92 112 92 C150 92 168 120 160 150 C154 182 130 198 104 198 C78 198 62 180 60 150Z" fill="#F4D7B8"/>';
    s += '<path d="M150 120 C170 118 186 124 188 132 C186 140 170 144 154 142Z" fill="#F4D7B8"/><circle cx="189" cy="131" r="7" fill="#3A2A26"/>';
    s += arms(mood, 82, 140, 160, '#F4D7B8', '#E9C29C', 26);
    s += eyes(mood, 112, 142, 122, 7);
    s += brows(mood, 112, 142, 106, '#6B4A3A', 11);
    s += mouth(mood, 132, 150, 16);
    s += blush(104, 156, 140);
    return wrap('hedgehog', mood, s);
  }

  /* ---------- ЧЕРЕПАШКА НИКА (подсказки) ---------- */
  function turtle(mood) {
    var s = shadow();
    s += '<ellipse cx="62" cy="208" rx="16" ry="11" fill="#8CCB5E"/><ellipse cx="140" cy="208" rx="16" ry="11" fill="#8CCB5E"/>';
    s += '<path d="M30 190 C30 130 64 104 104 104 C146 104 176 132 176 190Z" fill="#2F9E6E"/>';
    s += '<path d="M44 190 C46 140 72 118 104 118 C138 118 160 140 162 190Z" fill="#46B884"/>';
    s += '<path d="M104 128 l18 12 l-6 22 h-24 l-6 -22z M66 160 l16 -10 l12 16 l-6 20 h-20z M142 160 l-16 -10 l-12 16 l6 20 h20z" fill="#2F9E6E" opacity=".55"/>';
    s += '<rect x="26" y="184" width="154" height="14" rx="7" fill="#F3C969"/>';
    // голова
    s += '<ellipse cx="104" cy="74" rx="52" ry="48" fill="#9AD46B"/>';
    s += eyes(mood, 84, 124, 72, 7.5);
    // очки
    s += '<circle cx="84" cy="72" r="15" fill="none" stroke="#5B3E8C" stroke-width="4"/><circle cx="124" cy="72" r="15" fill="none" stroke="#5B3E8C" stroke-width="4"/><path d="M99 70 q5 -4 10 0" stroke="#5B3E8C" stroke-width="4" fill="none"/>';
    s += mouth(mood, 104, 96, 18);
    s += blush(72, 136, 92);
    s += arms(mood, 60, 150, 150, '#9AD46B', '#8CCB5E', 26);
    return wrap('turtle', mood, s);
  }

  /* ---------- ЕНОТКА КИРА (проводник, 2 класс) ---------- */
  function raccoon(mood) {
    var g = U('rc');
    var G = '#8E95A8', GD = '#5E6478', L = '#E9ECF3', D = '#2E3142';
    var s = '<defs><radialGradient id="' + g + '" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#A9AFC0"/><stop offset="1" stop-color="' + G + '"/></radialGradient></defs>';
    s += shadow();
    // хвост полосатый
    s += '<g transform="rotate(-25 150 180)"><rect x="132" y="120" width="34" height="82" rx="17" fill="' + G + '"/><rect x="132" y="130" width="34" height="11" fill="' + D + '"/><rect x="132" y="152" width="34" height="11" fill="' + D + '"/><rect x="132" y="174" width="34" height="11" fill="' + D + '"/><path d="M132 137 a17 17 0 0 1 34 0 v-0 h-34z" fill="' + D + '"/></g>';
    s += '<ellipse cx="82" cy="214" rx="15" ry="9" fill="' + D + '"/><ellipse cx="118" cy="214" rx="15" ry="9" fill="' + D + '"/>';
    // тело: куртка исследователя
    s += '<path d="M64 202 C60 162 74 146 100 146 C126 146 140 162 136 202 C136 212 64 212 64 202Z" fill="#1FA6A0"/>';
    s += '<path d="M100 150 L100 206" stroke="#168A85" stroke-width="3"/><rect x="74" y="176" width="16" height="12" rx="3" fill="#168A85"/><rect x="110" y="176" width="16" height="12" rx="3" fill="#168A85"/>';
    s += '<path d="M84 148 L100 166 L116 148Z" fill="#FFD166"/>';
    // руки + лупа
    if (mood === 'cheer') s += arm(70, 160, 140, 32, '#1FA6A0', G) + arm(130, 160, -140, 32, '#1FA6A0', G);
    else if (mood === 'think') s += arm(70, 160, 20, 32, '#1FA6A0', G) + arm(130, 160, 150, 30, '#1FA6A0', G);
    else {
      s += arm(70, 160, 25, 32, '#1FA6A0', G) + arm(130, 160, -45, 30, '#1FA6A0', G);
      s += '<g transform="translate(150 150) rotate(-20)"><rect x="-4" y="6" width="8" height="30" rx="4" fill="#8B5A3C"/><circle cx="0" cy="-8" r="17" fill="#CFF3FF" stroke="#F2B233" stroke-width="6"/><path d="M-8 -14 q4 -6 10 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
    }
    // уши
    s += '<path d="M44 66 C38 34 50 18 70 30 L82 46Z" fill="' + G + '"/><path d="M50 58 C48 38 56 30 68 38 L76 48Z" fill="' + D + '"/>';
    s += '<path d="M156 66 C162 34 150 18 130 30 L118 46Z" fill="' + G + '"/><path d="M150 58 C152 38 144 30 132 38 L124 48Z" fill="' + D + '"/>';
    // голова
    s += '<path d="M100 34 C142 34 164 60 164 94 C164 104 170 112 176 118 C156 126 140 142 100 142 C60 142 44 126 24 118 C30 112 36 104 36 94 C36 60 58 34 100 34Z" fill="url(#' + g + ')"/>';
    // маска
    s += '<path d="M40 92 C46 72 66 70 86 82 C94 86 106 86 114 82 C134 70 154 72 160 92 C156 108 140 110 124 104 C114 100 86 100 76 104 C60 110 44 108 40 92Z" fill="' + D + '"/>';
    s += '<path d="M100 92 C82 96 66 108 62 122 C76 136 90 140 100 140 C110 140 124 136 138 122 C134 108 118 96 100 92Z" fill="' + L + '"/>';
    s += '<path d="M100 40 C94 54 94 68 100 80 C106 68 106 54 100 40Z" fill="' + L + '" opacity=".6"/>';
    s += eyes(mood, 76, 124, 90, 8.5, mood === 'cheer' ? '#FFFFFF' : '#2E3142', { white: true });
    s += brows(mood, 76, 124, 66, L, 14);
    s += '<ellipse cx="100" cy="110" rx="8.5" ry="6" fill="' + D + '"/>';
    s += mouth(mood, 100, 121, 18);
    s += blush(68, 132, 116);
    // берет
    s += '<path d="M60 44 C70 18 128 14 146 36 C150 44 140 48 128 44 C110 38 84 40 70 48 C62 52 56 50 60 44Z" fill="#E8574A"/><circle cx="104" cy="20" r="6" fill="#E8574A"/>';
    return wrap('raccoon', mood, s);
  }

  /* ---------- РОБОТ БИТ ---------- */
  function robot(mood) {
    var g = U('rb');
    var s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F7FF"/><stop offset="1" stop-color="#C9D3EE"/></linearGradient></defs>';
    s += shadow();
    s += '<rect x="72" y="200" width="20" height="18" rx="6" fill="#7D89B0"/><rect x="108" y="200" width="20" height="18" rx="6" fill="#7D89B0"/>';
    s += arms(mood, 62, 138, 152, '#9AA6CC', '#FFB547', 30);
    s += '<rect x="58" y="138" width="84" height="70" rx="26" fill="url(#' + g + ')"/>';
    s += '<circle cx="100" cy="172" r="14" fill="#5B6CFF"/><circle cx="100" cy="172" r="7" fill="#9FE6FF"/>';
    s += '<rect x="92" y="122" width="16" height="20" rx="5" fill="#9AA6CC"/>';
    s += '<path d="M100 40 V22" stroke="#9AA6CC" stroke-width="5"/><circle cx="100" cy="18" r="9" fill="#FF6B8B"/><circle cx="97" cy="15" r="3" fill="#fff" opacity=".7"/>';
    s += '<rect x="34" y="38" width="132" height="92" rx="38" fill="url(#' + g + ')"/>';
    s += '<rect x="24" y="68" width="14" height="30" rx="7" fill="#9AA6CC"/><rect x="162" y="68" width="14" height="30" rx="7" fill="#9AA6CC"/>';
    s += '<rect x="48" y="52" width="104" height="66" rx="28" fill="#1E2550"/>';
    // глаза-экран
    var ec = '#7DF0FF';
    if (mood === 'cheer') s += '<path d="M66 88 q10 -14 20 0 M114 88 q10 -14 20 0" stroke="' + ec + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    else if (mood === 'wow') s += '<circle cx="76" cy="82" r="11" fill="' + ec + '"/><circle cx="124" cy="82" r="11" fill="' + ec + '"/>';
    else if (mood === 'think') s += '<g class="blink" style="transform-origin:100px 80px"><rect x="66" y="76" width="22" height="10" rx="5" fill="' + ec + '"/><circle cx="124" cy="80" r="9" fill="' + ec + '"/></g>';
    else s += '<g class="blink" style="transform-origin:100px 80px"><ellipse cx="76" cy="80" rx="9" ry="11" fill="' + ec + '"/><ellipse cx="124" cy="80" rx="9" ry="11" fill="' + ec + '"/></g>';
    if (mood === 'wow') s += '<ellipse cx="100" cy="104" rx="6" ry="7" fill="' + ec + '"/>';
    else if (mood === 'think') s += '<path d="M92 104 h16" stroke="' + ec + '" stroke-width="5" stroke-linecap="round"/>';
    else s += '<g class="mc"><path d="M88 100 q12 10 24 0" stroke="' + ec + '" stroke-width="5" fill="none" stroke-linecap="round"/></g><g class="mo"><rect x="90" y="98" width="20" height="10" rx="5" fill="' + ec + '"/></g>';
    s += '<ellipse cx="62" cy="102" rx="7" ry="4" fill="#FF8AB3" opacity=".6"/><ellipse cx="138" cy="102" rx="7" ry="4" fill="#FF8AB3" opacity=".6"/>';
    return wrap('robot', mood, s);
  }

  /* ---------- СОВЁНОК-ПРОФЕССОР (глянцевый 3D-стиль с анимацией клюва) ---------- */
  function owl(mood) {
    var g = U('ow');
    var s = '<defs>' +
      '<radialGradient id="' + g + 'b" cx=".38" cy=".28" r=".72"><stop offset="0" stop-color="#D28E5D"/><stop offset=".55" stop-color="#A66138"/><stop offset="1" stop-color="#763F21"/></radialGradient>' +
      '<radialGradient id="' + g + 'v" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#FFF7E8"/><stop offset="1" stop-color="#F6D5B0"/></radialGradient>' +
      '<linearGradient id="' + g + 'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C67B4B"/><stop offset="1" stop-color="#7B4121"/></linearGradient>' +
      '<linearGradient id="' + g + 'bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE066"/><stop offset="1" stop-color="#F59E0B"/></linearGradient>' +
      '</defs>';
    s += shadow();
    // лапки
    s += '<path d="M80 210 l-6 9 M87 210 l0 10 M94 210 l6 9 M106 210 l-6 9 M113 210 l0 10 M120 210 l6 9" stroke="#F59E0B" stroke-width="5.5" stroke-linecap="round"/>';
    // крылья (левое машет, как на референсе!)
    if (mood === 'cheer') {
      s += '<path d="M44 128 C8 94 12 66 28 60 C42 74 52 100 56 126Z" fill="url(#' + g + 'w)"/>';
      s += '<path d="M156 128 C192 94 188 66 172 60 C158 74 148 100 144 126Z" fill="url(#' + g + 'w)"/>';
    } else {
      s += '<path d="M46 134 C12 114 8 88 22 82 C36 90 50 108 56 128Z" fill="url(#' + g + 'w)"/>';
      s += '<path d="M154 126 C176 150 172 182 154 192 C146 172 144 144 146 126Z" fill="url(#' + g + 'w)"/>';
    }
    // ушки-кисточки
    s += '<path d="M46 72 L36 32 C38 24 46 24 52 30 L80 54Z" fill="url(#' + g + 'b)"/>';
    s += '<path d="M154 72 L164 32 C162 24 154 24 148 30 L120 54Z" fill="url(#' + g + 'b)"/>';
    // пухлое глянцевое тельце
    s += '<path d="M100 42 C148 42 168 80 166 132 C164 178 138 214 100 214 C62 214 36 178 34 132 C32 80 52 42 100 42Z" fill="url(#' + g + 'b)"/>';
    // верхний глянцевый блик
    s += '<ellipse cx="100" cy="60" rx="44" ry="14" fill="#FFFFFF" opacity=".16"/>';
    // пузико с пёрышками
    s += '<path d="M100 124 C128 124 144 148 142 174 C140 198 122 210 100 210 C78 210 60 198 58 174 C56 148 72 124 100 124Z" fill="url(#' + g + 'v)"/>';
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) s += '<path d="M' + (76 + j * 18 + (i % 2) * 6) + ' ' + (152 + i * 16) + ' q6 7 12 0" stroke="#D99B6C" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    // выразительные большие глаза с глянцевыми бликами
    s += '<circle cx="76" cy="94" r="26" fill="#FFF9F0" stroke="#7A4424" stroke-width="2.5"/><circle cx="124" cy="94" r="26" fill="#FFF9F0" stroke="#7A4424" stroke-width="2.5"/>';
    s += eyes(mood, 76, 124, 94, 12.5, '#3A1F12');
    s += blush(52, 148, 114, '#FF8A9B');
    // клюв с анимацией разговора (.mc — закрыт/улыбка, .mo — открыт с язычком)
    s += '<g class="mc"><path d="M90 108 Q100 102 110 108 L100 124 Z" fill="url(#' + g + 'bk)" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/></g>';
    s += '<g class="mo">' +
      '<path d="M90 106 Q100 99 110 106 L100 118 Z" fill="url(#' + g + 'bk)" stroke="#D97706" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<ellipse cx="100" cy="122" rx="9" ry="8" fill="#881337"/>' +
      '<ellipse cx="100" cy="125" rx="5.5" ry="3.5" fill="#FB7185"/>' +
      '<path d="M92 122 Q100 133 108 122 Z" fill="#F59E0B" opacity=".9"/>' +
      '</g>';
    return wrap('owl', mood, s);
  }

  /* ---------- БОБР МАСТЕР БОРЯ ---------- */
  function beaver(mood) {
    var B = '#B9773F', BD = '#8E5528', L = '#F3D6B1';
    var s = shadow();
    s += '<ellipse cx="150" cy="200" rx="34" ry="16" fill="#6B4A2E" transform="rotate(-20 150 200)"/><path d="M128 196 l40 -12 M132 206 l40 -12" stroke="#5A3C24" stroke-width="2" opacity=".6"/>';
    s += '<ellipse cx="82" cy="214" rx="15" ry="9" fill="' + BD + '"/><ellipse cx="118" cy="214" rx="15" ry="9" fill="' + BD + '"/>';
    s += arms(mood, 68, 132, 158, B, BD, 32);
    s += '<path d="M62 204 C58 160 74 144 100 144 C126 144 142 160 138 204 C138 214 62 214 62 204Z" fill="' + B + '"/>';
    s += '<path d="M66 176 h68 v14 h-68z" fill="#4E7DD9"/><rect x="92" y="174" width="16" height="18" rx="3" fill="#F2C230"/>';
    s += '<path d="M78 150 C78 170 122 170 122 150" fill="' + L + '"/>';
    s += '<circle cx="54" cy="56" r="14" fill="' + B + '"/><circle cx="146" cy="56" r="14" fill="' + B + '"/><circle cx="54" cy="56" r="7" fill="' + BD + '"/><circle cx="146" cy="56" r="7" fill="' + BD + '"/>';
    s += '<ellipse cx="100" cy="92" rx="62" ry="56" fill="' + B + '"/>';
    s += '<ellipse cx="100" cy="114" rx="36" ry="26" fill="' + L + '"/>';
    s += eyes(mood, 78, 122, 84, 8.5);
    s += brows(mood, 78, 122, 64, '#5A3418', 14);
    s += '<ellipse cx="100" cy="102" rx="11" ry="7.5" fill="#3A2216"/>';
    s += mouth(mood, 100, 114, 16);
    s += '<rect x="92" y="122" width="7.5" height="11" rx="2" fill="#fff" stroke="#E6D3BC"/><rect x="100.5" y="122" width="7.5" height="11" rx="2" fill="#fff" stroke="#E6D3BC"/>';
    s += blush(66, 134, 108);
    // каска
    s += '<path d="M46 62 C46 24 154 24 154 62Z" fill="#FFC531"/><rect x="40" y="58" width="120" height="10" rx="5" fill="#F2A900"/><rect x="94" y="30" width="12" height="30" rx="5" fill="#F2A900"/>';
    return wrap('beaver', mood, s);
  }

  var MAP = { fox: fox, hedgehog: hedgehog, turtle: turtle, raccoon: raccoon, robot: robot, owl: owl, beaver: beaver };
  ART.char = function (name, mood) { return (MAP[name] || fox)(mood || 'happy'); };
  ART.charNames = {
    fox: 'Лисёнок Тим', hedgehog: 'Ёжик Слогоша', turtle: 'Черепашка Ника',
    raccoon: 'Енотка Кира', robot: 'Робот Бит', owl: 'Профессор Ух', beaver: 'Мастер Боря'
  };
})();
