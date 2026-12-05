/* Иконки интерфейса, фоны локаций, карты, медали. Всё оригинальное SVG. */
(function () {
  var ART = window.ART;
  function sv(inner, vb) { return '<svg viewBox="' + (vb || '0 0 100 100') + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }

  /* ---------- Иконки ---------- */
  var I = {};
  var W = 'stroke="currentColor" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  I.home = '<path d="M16 48 L50 18 L84 48" ' + W + '/><path d="M26 42 V82 H74 V42" ' + W + '/><rect x="42" y="58" width="16" height="24" rx="3" fill="currentColor"/>';
  I.back = '<path d="M60 18 L28 50 L60 82" ' + W + '/>';
  I.next = '<path d="M40 18 L72 50 L40 82" ' + W + '/>';
  I.speaker = '<path d="M14 38 H32 L54 18 V82 L32 62 H14Z" fill="currentColor"/><path d="M66 34 C74 42 74 58 66 66 M76 24 C90 38 90 62 76 76" ' + W + '/>';
  I.mute = '<path d="M14 38 H32 L54 18 V82 L32 62 H14Z" fill="currentColor"/><path d="M68 38 L88 62 M88 38 L68 62" ' + W + '/>';
  I.lamp = '<path d="M50 10 C30 10 18 26 20 42 C22 56 34 62 36 72 H64 C66 62 78 56 80 42 C82 26 70 10 50 10Z" fill="currentColor"/><rect x="36" y="76" width="28" height="8" rx="3" fill="currentColor"/><rect x="40" y="86" width="20" height="7" rx="3" fill="currentColor"/>';
  I.star = '<path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="currentColor" stroke-linejoin="round"/>';
  I.check = '<path d="M18 52 L40 74 L84 28" ' + W + '/>';
  I.lock = '<rect x="20" y="44" width="60" height="44" rx="10" fill="currentColor"/><path d="M32 44 V32 C32 14 68 14 68 32 V44" ' + W + '/>';
  I.play = '<path d="M30 16 L84 50 L30 84Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>';
  I.trophy = '<path d="M28 12 H72 V40 C72 56 62 64 50 64 C38 64 28 56 28 40Z" fill="currentColor"/><path d="M28 22 H12 C12 40 22 46 30 46 M72 22 H88 C88 40 78 46 70 46" ' + W + '/><rect x="44" y="62" width="12" height="16" fill="currentColor"/><rect x="30" y="78" width="40" height="10" rx="4" fill="currentColor"/>';
  I.medal = '<path d="M30 6 L44 40 M70 6 L56 40" stroke="currentColor" stroke-width="10"/><circle cx="50" cy="62" r="28" fill="currentColor"/><path d="M50 46 L55 57 L67 58 L58 66 L61 78 L50 71 L39 78 L42 66 L33 58 L45 57Z" fill="#fff" opacity=".85"/>';
  I.teacher = '<circle cx="50" cy="30" r="16" fill="currentColor"/><path d="M18 88 C18 62 32 52 50 52 C68 52 82 62 82 88Z" fill="currentColor"/><path d="M60 64 L66 88" stroke="#fff" stroke-width="5"/>';
  I.user = '<circle cx="50" cy="34" r="18" fill="currentColor"/><path d="M14 90 C14 64 30 56 50 56 C70 56 86 64 86 90Z" fill="currentColor"/>';
  I.map = '<path d="M10 22 L36 12 L64 24 L90 14 V78 L64 88 L36 76 L10 86Z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M36 12 V76 M64 24 V88" stroke="currentColor" stroke-width="7"/>';
  I.book = '<path d="M50 24 C40 16 22 16 10 20 V82 C22 78 40 78 50 86 C60 78 78 78 90 82 V20 C78 16 60 16 50 24Z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M50 24 V86" stroke="currentColor" stroke-width="7"/>';
  I.refresh = '<path d="M80 50 A30 30 0 1 1 70 28" ' + W + '/><path d="M72 10 V30 H52" ' + W + '/>';
  I.full = '<path d="M14 36 V14 H36 M64 14 H86 V36 M86 64 V86 H64 M36 86 H14 V64" ' + W + '/>';
  I.download = '<path d="M50 12 V62 M30 44 L50 64 L70 44" ' + W + '/><path d="M14 72 V86 H86 V72" ' + W + '/>';
  I.upload = '<path d="M50 64 V14 M30 32 L50 12 L70 32" ' + W + '/><path d="M14 72 V86 H86 V72" ' + W + '/>';
  I.gift = '<rect x="14" y="42" width="72" height="46" rx="6" fill="currentColor"/><rect x="10" y="28" width="80" height="16" rx="5" fill="currentColor"/><path d="M50 28 C40 10 24 14 30 26 M50 28 C60 10 76 14 70 26" ' + W + '/><rect x="45" y="28" width="10" height="60" fill="#fff" opacity=".5"/>';
  I.close = '<path d="M24 24 L76 76 M76 24 L24 76" ' + W + '/>';
  I.pencil = '<path d="M20 80 L24 62 L68 18 L82 32 L38 76Z" fill="currentColor"/><path d="M20 80 L38 76 L24 62Z" fill="#fff" opacity=".6"/>';
  I.notebook = '<rect x="22" y="10" width="60" height="80" rx="8" fill="currentColor"/><path d="M14 26 H30 M14 44 H30 M14 62 H30 M14 80 H30" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M40 30 H70 M40 46 H70 M40 62 H62" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>';
  I.ear = '<path d="M34 70 C24 58 22 40 32 26 C44 10 72 14 76 36 C80 56 60 60 58 74 C56 86 42 90 34 70Z" fill="none" stroke="currentColor" stroke-width="8"/><path d="M46 42 C48 30 64 30 62 44 C60 52 52 52 52 60" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>';
  I.eye = '<path d="M6 50 C26 20 74 20 94 50 C74 80 26 80 6 50Z" fill="none" stroke="currentColor" stroke-width="8"/><circle cx="50" cy="50" r="14" fill="currentColor"/>';
  I.hand = '<path d="M34 92 V60 C34 54 26 46 22 40 C18 34 24 28 30 34 L38 42 V16 C38 10 46 10 46 16 V44 V12 C46 6 54 6 54 12 V44 V16 C54 10 62 10 62 16 V46 V28 C62 22 70 22 70 28 V64 C70 78 64 86 60 92Z" fill="currentColor"/>';
  I.run = '<circle cx="58" cy="16" r="10" fill="currentColor"/><path d="M52 32 L40 58 L56 70 L50 92 M44 44 L26 48 M52 34 L70 46 L84 40 M40 58 L22 76" ' + W + '/>';
  I.puzzle = '<path d="M14 30 H36 C34 18 52 18 50 30 H72 V52 C84 50 84 68 72 66 V88 H50 C52 76 34 76 36 88 H14 V66 C26 68 26 50 14 52Z" fill="currentColor"/>';

  I.save = '<path d="M14 14 H70 L86 30 V86 H14Z" fill="currentColor"/><rect x="28" y="14" width="34" height="22" rx="3" fill="#fff" opacity=".85"/><rect x="26" y="52" width="48" height="30" rx="4" fill="#fff" opacity=".85"/>';
  I.shirt = '<path d="M34 12 L14 24 L6 46 L22 52 L24 88 H76 L78 52 L94 46 L86 24 L66 12 C62 22 38 22 34 12Z" fill="currentColor"/>';
  I.calendar = '<rect x="10" y="18" width="80" height="72" rx="10" fill="none" stroke="currentColor" stroke-width="8"/><path d="M10 40 H90" stroke="currentColor" stroke-width="8"/><path d="M30 8 V26 M70 8 V26" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><rect x="24" y="52" width="14" height="12" rx="2" fill="currentColor"/><rect x="44" y="52" width="14" height="12" rx="2" fill="currentColor"/><rect x="64" y="52" width="14" height="12" rx="2" fill="currentColor"/><rect x="24" y="70" width="14" height="12" rx="2" fill="currentColor"/>';
  I.abc = '<text x="50" y="68" font-size="52" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Montserrat,Arial">Аа</text>';
  I.math = '<text x="50" y="70" font-size="56" font-weight="900" text-anchor="middle" fill="currentColor" font-family="Montserrat,Arial">2+3</text>';
  I.globe = '<circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="8"/><path d="M12 50 H88 M50 12 C30 30 30 70 50 88 M50 12 C70 30 70 70 50 88" stroke="currentColor" stroke-width="6" fill="none"/>';

  ART.icon = function (name) { return sv(I[name] || ''); };

  /* ---------- Медали и коллекционные предметы ---------- */
  ART.medal = function (color, symbol, earned) {
    var c = earned === false ? '#D5D8E2' : color;
    var rib = earned === false ? '#C2C6D3' : '#5B6CFF';
    var rib2 = earned === false ? '#B5BAC9' : '#FF6B8B';
    var s = '<path d="M30 4 L46 44 L36 48 L20 10Z" fill="' + rib + '"/><path d="M70 4 L54 44 L64 48 L80 10Z" fill="' + rib2 + '"/>';
    s += '<circle cx="50" cy="64" r="32" fill="' + c + '"/><circle cx="50" cy="64" r="25" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>';
    s += '<g transform="translate(28 42) scale(.44)" fill="#fff" color="#fff" opacity="' + (earned === false ? .7 : 1) + '">' + (I[symbol] || I.star) + '</g>';
    return sv(s);
  };
  ART.gem = function (color, earned) {
    var c = earned === false ? '#D5D8E2' : color;
    return sv('<path d="M24 20 H76 L94 42 L50 92 L6 42Z" fill="' + c + '"/><path d="M6 42 H94 M24 20 L36 42 L50 92 L64 42 L76 20 M36 42 L50 20 L64 42" stroke="#fff" stroke-width="3" fill="none" opacity=".55"/><path d="M28 26 L36 38" stroke="#fff" stroke-width="5" opacity=".8" stroke-linecap="round"/>');
  };

  /* ---------- Дополнительные картинки для карты ---------- */
  var extra = {
    noutbuk: '<rect x="18" y="18" width="64" height="44" rx="6" fill="#2B3A78"/><rect x="23" y="23" width="54" height="34" rx="3" fill="#7FD1FF"/><circle cx="50" cy="40" r="9" fill="#FFD166"/><path d="M8 66 H92 L84 78 H16Z" fill="#9AA6CC"/><rect x="8" y="62" width="84" height="6" rx="3" fill="#C9D3EE"/>',
    fabrika: '<rect x="10" y="44" width="80" height="44" rx="4" fill="#FF8FAE"/><path d="M10 44 L30 30 V44 L50 30 V44 L70 30 V44Z" fill="#FF6B8B"/><rect x="70" y="14" width="12" height="32" fill="#9AA6CC"/><circle cx="80" cy="10" r="7" fill="#fff"/><circle cx="90" cy="6" r="5" fill="#fff"/>' +
      '<rect x="20" y="56" width="14" height="12" rx="2" fill="#FFF3C4"/><rect x="44" y="56" width="14" height="12" rx="2" fill="#FFF3C4"/><rect x="66" y="64" width="14" height="24" rx="2" fill="#8B5A3C"/>',
    gorod: '<rect x="8" y="40" width="26" height="48" fill="#7FC8F8"/><path d="M6 42 L21 24 L36 42Z" fill="#3D86E8"/><rect x="36" y="28" width="28" height="60" fill="#FFD166"/><path d="M34 30 L50 12 L66 30Z" fill="#E8574A"/><rect x="66" y="46" width="26" height="42" fill="#B9F06B"/><path d="M64 48 L79 32 L94 48Z" fill="#3F9E4D"/>' +
      '<rect x="44" y="40" width="12" height="10" fill="#fff"/><rect x="44" y="60" width="12" height="28" fill="#8B5A3C"/><rect x="14" y="52" width="12" height="10" fill="#fff"/><rect x="72" y="58" width="12" height="10" fill="#fff"/>',
    zamok: '<rect x="18" y="40" width="64" height="50" fill="#C9B6F2"/><rect x="8" y="26" width="20" height="64" fill="#B39DE8"/><rect x="72" y="26" width="20" height="64" fill="#B39DE8"/><path d="M6 28 L18 10 L30 28Z M70 28 L82 10 L94 28Z" fill="#7C6FE0"/>' +
      '<path d="M18 40 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h8" fill="#C9B6F2"/><path d="M40 90 V66 C40 56 60 56 60 66 V90Z" fill="#6A4A92"/><path d="M18 10 V2 L28 5 L18 8" fill="#FF6B8B"/><path d="M82 10 V2 L92 5 L82 8" fill="#FFD166"/><circle cx="50" cy="48" r="5" fill="#FFE27A"/>',
    kolba: '<path d="M38 10 H62 M42 10 V40 L18 80 C14 88 20 92 26 92 H74 C80 92 86 88 82 80 L58 40 V10" fill="#E9F7FF" stroke="#5B6CFF" stroke-width="5" stroke-linejoin="round"/><path d="M28 70 H72 L80 84 C82 88 78 90 74 90 H26 C22 90 18 88 20 84Z" fill="#3FD0B4"/><circle cx="40" cy="78" r="4" fill="#fff"/><circle cx="56" cy="62" r="3" fill="#3FD0B4"/><circle cx="50" cy="52" r="2.5" fill="#3FD0B4"/>',
    shapka: '<path d="M6 40 L50 20 L94 40 L50 60Z" fill="#2E2140"/><path d="M24 50 V70 C24 78 76 78 76 70 V50 L50 62Z" fill="#3B2A55"/><path d="M90 42 V66" stroke="#F2C230" stroke-width="4"/><circle cx="90" cy="70" r="6" fill="#F2C230"/>',
    masterskaya: '<rect x="12" y="50" width="76" height="12" rx="3" fill="#B9773F"/><rect x="18" y="62" width="8" height="28" fill="#9A5F2E"/><rect x="74" y="62" width="8" height="28" fill="#9A5F2E"/>' +
      '<rect x="20" y="28" width="22" height="22" rx="4" fill="#FF8FAE"/><text x="31" y="46" font-size="18" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#fff">А</text><rect x="46" y="22" width="22" height="28" rx="4" fill="#7FC8F8"/><text x="57" y="43" font-size="18" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#fff">Б</text>' +
      '<g transform="rotate(30 78 30)"><rect x="74" y="14" width="8" height="34" rx="3" fill="#8B5A3C"/><rect x="66" y="10" width="24" height="10" rx="3" fill="#9AA6CC"/></g>'
  };
  Object.keys(extra).forEach(function (k) { ART._extra = ART._extra || {}; ART._extra[k] = extra[k]; });
  var basePic = ART.pic;
  ART.pic = function (k) { return extra[k] ? sv(extra[k]) : basePic(k); };
  var baseHas = ART.hasPic; ART.hasPic = function (k) { return !!extra[k] || baseHas(k); };

  /* ---------- Фоны локаций (1600×900) ---------- */
  function sky(a, b, id) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="1600" height="900" fill="url(#' + id + ')"/>'; }
  function cloud(x, y, s, o) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + (o || .9) + '"><ellipse cx="0" cy="0" rx="70" ry="34" fill="#fff"/><ellipse cx="-50" cy="12" rx="44" ry="26" fill="#fff"/><ellipse cx="54" cy="12" rx="50" ry="28" fill="#fff"/></g>'; }
  function hills(c1, c2, c3) {
    return '<path d="M0 620 C200 540 380 600 560 560 C760 516 940 600 1120 560 C1300 520 1460 560 1600 540 V900 H0Z" fill="' + c1 + '"/>' +
      '<path d="M0 700 C240 650 420 720 640 680 C860 640 1040 720 1260 690 C1420 668 1520 680 1600 670 V900 H0Z" fill="' + c2 + '"/>' +
      '<path d="M0 800 C300 770 520 820 800 800 C1080 780 1300 820 1600 800 V900 H0Z" fill="' + c3 + '"/>';
  }
  function tree(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-8" y="0" width="16" height="50" rx="5" fill="#9A6A48"/><circle cx="0" cy="-20" r="44" fill="' + (c || '#5CC27A') + '"/><circle cx="-26" cy="0" r="28" fill="' + (c || '#5CC27A') + '"/><circle cx="26" cy="0" r="28" fill="' + (c || '#5CC27A') + '"/><circle cx="-12" cy="-36" r="12" fill="#fff" opacity=".18"/></g>'; }
  function flower(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0 V24" stroke="#3F9E4D" stroke-width="4"/><g fill="' + c + '"><circle cx="0" cy="-8" r="7"/><circle cx="8" cy="0" r="7"/><circle cx="-8" cy="0" r="7"/><circle cx="0" cy="7" r="7"/></g><circle cx="0" cy="0" r="5" fill="#FFE27A"/></g>'; }
  function stars(n, seed) { var s = '', r = seed || 7; for (var i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * 1600; r = (r * 9301 + 49297) % 233280; var y = r / 233280 * 480; s += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (1.5 + (i % 3)) + '" fill="#fff" opacity="' + (0.4 + (i % 5) / 8) + '"/>'; } return s; }

  var S = {};
  S.meadow = function () {
    return sky('#8FD3FF', '#E4F6FF', 'skm') + '<circle cx="1380" cy="140" r="70" fill="#FFE27A"/><circle cx="1380" cy="140" r="100" fill="#FFE27A" opacity=".25"/>' + cloud(260, 150, 1.2) + cloud(820, 100, .9) + cloud(1120, 230, .7) +
      hills('#B8E6A0', '#8FD47E', '#6CC26A') + tree(120, 600, 1.3) + tree(1480, 620, 1.1, '#4DB35E') + flower(300, 760, '#FF7AA2') + flower(1200, 770, '#FFD166') + flower(1340, 790, '#7C6FE0') + flower(520, 800, '#FF9E3D');
  };
  S.forest = function () {
    var s = sky('#A6E3C8', '#F1FFF4', 'skf') + cloud(400, 120, 1) + cloud(1200, 90, .8) + hills('#9BD98F', '#73C27A', '#58AE66');
    var L = ['А', 'О', 'У', 'М', 'С', 'Л', 'К', 'Т'];
    [[100, 560, 1.6], [330, 620, 1.2], [1280, 600, 1.4], [1500, 560, 1.7], [760, 640, .9]].forEach(function (t, i) {
      s += tree(t[0], t[1], t[2], i % 2 ? '#3FA95E' : '#4DB35E');
      s += '<g transform="translate(' + t[0] + ' ' + (t[1] - 30 * t[2]) + ')"><circle r="' + (16 * t[2]) + '" fill="#FFF3C4"/><text y="' + (7 * t[2]) + '" font-size="' + (22 * t[2]) + '" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#E8574A">' + L[i] + '</text></g>';
    });
    return s + flower(560, 800, '#FF7AA2') + flower(1060, 790, '#FFD166');
  };
  S.factory = function () {
    var s = sky('#FFD6E7', '#FFF6EA', 'skr') + cloud(300, 120, 1) + cloud(1300, 140, .9);
    s += '<path d="M0 640 H1600 V900 H0Z" fill="#F7C9D9"/><path d="M0 720 H1600 V900 H0Z" fill="#F2B5CA"/>';
    s += '<g opacity=".85"><rect x="80" y="380" width="360" height="270" rx="16" fill="#FFB0C8"/><path d="M80 380 L170 300 V380 L260 300 V380 L350 300 V380Z" fill="#FF8FAE"/><rect x="380" y="200" width="44" height="190" fill="#C9D3EE"/>' +
      cloud(410, 170, .6, 1) + '<rect x="130" y="460" width="70" height="60" rx="8" fill="#FFF3C4"/><rect x="250" y="460" width="70" height="60" rx="8" fill="#FFF3C4"/></g>';
    s += '<g opacity=".85"><rect x="1180" y="420" width="320" height="230" rx="16" fill="#C9B6F2"/><rect x="1220" y="300" width="40" height="130" fill="#C9D3EE"/>' + cloud(1240, 270, .5, 1) + '<circle cx="1340" cy="520" r="50" fill="#B39DE8"/><circle cx="1340" cy="520" r="20" fill="#7C6FE0"/></g>';
    s += '<rect x="0" y="690" width="1600" height="26" fill="#9AA6CC"/>';
    for (var i = 0; i < 16; i++) s += '<circle cx="' + (50 + i * 100) + '" cy="703" r="9" fill="#7D89B0"/>';
    return s;
  };
  S.town = function () {
    var s = sky('#9FD8FF', '#F2FBFF', 'skt') + '<circle cx="200" cy="140" r="60" fill="#FFE27A"/>' + cloud(700, 120, 1) + cloud(1300, 170, .8);
    var cols = [['#FFD166', '#E8574A'], ['#7FC8F8', '#3D86E8'], ['#B9F06B', '#3F9E4D'], ['#FFB0C8', '#C9433A'], ['#C9B6F2', '#7C6FE0']];
    for (var i = 0; i < 9; i++) {
      var x = i * 180 - 20, h = 180 + (i * 37 % 90), c = cols[i % 5];
      s += '<g opacity=".9"><rect x="' + x + '" y="' + (700 - h) + '" width="150" height="' + h + '" fill="' + c[0] + '"/><path d="M' + (x - 14) + ' ' + (704 - h) + ' L' + (x + 75) + ' ' + (630 - h) + ' L' + (x + 164) + ' ' + (704 - h) + 'Z" fill="' + c[1] + '"/>' +
        '<rect x="' + (x + 25) + '" y="' + (740 - h) + '" width="36" height="34" rx="4" fill="#fff" opacity=".85"/><rect x="' + (x + 90) + '" y="' + (740 - h) + '" width="36" height="34" rx="4" fill="#fff" opacity=".85"/></g>';
    }
    return s + '<path d="M0 700 H1600 V900 H0Z" fill="#9ED98A"/><path d="M0 760 H1600 V820 H0Z" fill="#C9C3D8"/><path d="M0 790 H1600" stroke="#fff" stroke-width="6" stroke-dasharray="40 30"/>';
  };
  S.castle = function () {
    var s = sky('#C7B8FF', '#FFF0F6', 'skc') + cloud(200, 140, 1.1) + cloud(1350, 110, .9) + cloud(900, 220, .6);
    s += '<path d="M400 640 C600 520 1000 520 1200 640Z" fill="#A9DB8F"/>';
    s += '<g transform="translate(800 380)" opacity=".95"><rect x="-200" y="20" width="400" height="250" fill="#E3D8FF"/><rect x="-260" y="-40" width="90" height="310" fill="#D4C6FF"/><rect x="170" y="-40" width="90" height="310" fill="#D4C6FF"/>' +
      '<path d="M-270 -40 L-215 -130 L-160 -40Z M160 -40 L215 -130 L270 -40Z" fill="#7C6FE0"/><rect x="-60" y="-90" width="120" height="120" fill="#D4C6FF"/><path d="M-70 -90 L0 -190 L70 -90Z" fill="#9387F0"/>' +
      '<path d="M-50 270 V170 C-50 120 50 120 50 170 V270Z" fill="#6A4A92"/><path d="M-215 -130 V-170 L-180 -158 L-215 -146" fill="#FF6B8B"/><path d="M215 -130 V-170 L250 -158 L215 -146" fill="#FFD166"/><path d="M0 -190 V-235 L40 -220 L0 -205" fill="#3FD0B4"/>' +
      '<circle cx="0" cy="-30" r="22" fill="#FFE27A"/></g>';
    return s + hills('#B8E6A0', '#8FD47E', '#6CC26A').replace(/M0 620[^Z]*Z/, '') + flower(300, 780, '#FF7AA2') + flower(1300, 780, '#FFD166');
  };
  S.lab = function () {
    var s = sky('#DDE9FF', '#F6F9FF', 'skl');
    s += '<rect x="0" y="700" width="1600" height="200" fill="#C9D6F2"/><rect x="0" y="690" width="1600" height="14" fill="#AFC0E8"/>';
    s += '<rect x="80" y="170" width="380" height="16" rx="6" fill="#B9C6E8"/><rect x="80" y="330" width="380" height="16" rx="6" fill="#B9C6E8"/>';
    [[110, '#3FD0B4'], [200, '#FF8FAE'], [290, '#FFD166'], [380, '#7C6FE0']].forEach(function (f, i) { s += '<g transform="translate(' + f[0] + ' ' + (i % 2 ? 268 : 108) + ') scale(.6)"><path d="M38 10 H62 M42 10 V40 L18 80 C14 88 20 92 26 92 H74 C80 92 86 88 82 80 L58 40 V10" fill="#fff" stroke="#9AA6CC" stroke-width="5"/><path d="M28 70 H72 L80 84 C82 88 78 90 74 90 H26 C22 90 18 88 20 84Z" fill="' + f[1] + '"/></g>'; });
    s += '<rect x="1120" y="140" width="400" height="260" rx="24" fill="#1E2550"/><path d="M1160 340 L1230 280 L1290 310 L1360 220 L1420 250 L1480 180" stroke="#7DF0FF" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="1480" cy="180" r="10" fill="#FF6B8B"/>';
    s += '<g opacity=".5"><circle cx="760" cy="160" r="40" fill="none" stroke="#9AA6CC" stroke-width="6"/><circle cx="760" cy="160" r="12" fill="#9AA6CC"/><ellipse cx="760" cy="160" rx="90" ry="30" fill="none" stroke="#9AA6CC" stroke-width="4"/></g>';
    return s;
  };
  S.bureau = function () {
    var s = sky('#F3E6D3', '#FBF5EC', 'skb') + '<rect x="0" y="720" width="1600" height="180" fill="#C79A6B"/><rect x="0" y="712" width="1600" height="14" fill="#A87E54"/>';
    s += '<rect x="1060" y="110" width="460" height="320" rx="14" fill="#D6A97A"/><rect x="1076" y="126" width="428" height="288" rx="8" fill="#E8C397"/>';
    [[1110, 160, '#FFF3C4'], [1280, 150, '#CFF3FF'], [1400, 250, '#FFD6E7'], [1150, 300, '#E6FFD6'], [1310, 320, '#FFF3C4']].forEach(function (n) { s += '<rect x="' + n[0] + '" y="' + n[1] + '" width="90" height="70" rx="4" fill="' + n[2] + '" transform="rotate(' + ((n[0] % 7) - 3) + ' ' + n[0] + ' ' + n[1] + ')"/><circle cx="' + (n[0] + 45) + '" cy="' + (n[1] + 6) + '" r="7" fill="#E8574A"/>'; });
    s += '<path d="M1155 166 L1325 156 L1445 256 L1195 306 L1355 326" stroke="#E8574A" stroke-width="3" fill="none"/>';
    s += '<path d="M120 120 L200 260 H40Z" fill="#FFD166" opacity=".9"/><rect x="114" y="60" width="12" height="70" fill="#5E6478"/><path d="M60 260 C60 300 180 300 180 260" fill="#FFE27A" opacity=".35"/>';
    return s;
  };
  S.academy = function () {
    var s = sky('#2B2F6B', '#7C6FE0', 'ska') + stars(70, 11) + '<circle cx="1360" cy="150" r="56" fill="#FFF3C4"/><circle cx="1384" cy="136" r="50" fill="#5E5AB3"/>';
    s += '<path d="M0 680 C300 620 600 660 900 640 C1200 620 1400 660 1600 640 V900 H0Z" fill="#3E3A86"/><path d="M0 760 C400 730 900 780 1600 750 V900 H0Z" fill="#2E2A6E"/>';
    s += '<g transform="translate(220 520)"><rect x="-90" y="0" width="180" height="160" fill="#C9B6F2"/><path d="M-110 4 C-110 -110 110 -110 110 4Z" fill="#E3D8FF"/><rect x="-14" y="-110" width="28" height="70" fill="#5E6478" transform="rotate(30)"/><rect x="-30" y="80" width="60" height="80" rx="30" fill="#6A4A92"/></g>';
    return s;
  };
  S.workshop = function () {
    var s = sky('#F7E3C6', '#FFF6EA', 'skw');
    for (var i = 0; i < 9; i++) s += '<rect x="' + (i * 180) + '" y="0" width="176" height="700" fill="' + (i % 2 ? '#EFD3AE' : '#F3DBB9') + '"/>';
    s += '<rect x="0" y="700" width="1600" height="200" fill="#B9773F"/><rect x="0" y="690" width="1600" height="16" fill="#9A5F2E"/>';
    s += '<rect x="100" y="160" width="420" height="14" rx="5" fill="#9A5F2E"/>';
    ['А', 'Б', 'В', 'Г'].forEach(function (L, i) { s += '<rect x="' + (120 + i * 98) + '" y="80" width="80" height="80" rx="12" fill="' + ['#FF8FAE', '#7FC8F8', '#B9F06B', '#FFD166'][i] + '"/><text x="' + (160 + i * 98) + '" y="140" font-size="52" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#fff">' + L + '</text>'; });
    s += '<g transform="translate(1340 120)" opacity=".8"><rect x="-10" y="0" width="20" height="200" rx="6" fill="#8B5A3C"/><rect x="-60" y="-10" width="120" height="40" rx="8" fill="#9AA6CC"/></g><g transform="translate(1460 140) rotate(20)" opacity=".8"><rect x="-8" y="0" width="16" height="180" rx="6" fill="#8B5A3C"/><path d="M-30 -10 C-30 -40 30 -40 30 -10 L8 20 H-8Z" fill="#9AA6CC"/></g>';
    return s;
  };
  S.lighthouse = function () {
    var s = sky('#FFB88C', '#FFE9C9', 'skh') + '<circle cx="1200" cy="560" r="120" fill="#FFE27A" opacity=".9"/>' + cloud(300, 160, 1, .7) + cloud(900, 110, .8, .7);
    s += '<path d="M0 580 H1600 V900 H0Z" fill="#4FA3D9"/><path d="M0 640 q60 -14 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" stroke="#8FD0F5" stroke-width="6" fill="none"/>';
    s += '<path d="M60 600 C120 520 260 520 340 600Z" fill="#7A6A6A"/><g transform="translate(200 250)"><path d="M-40 330 L-26 60 H26 L40 330Z" fill="#fff"/><path d="M-36 260 H36 L38 300 H-38Z M-31 160 H31 L33 200 H-33Z" fill="#E8574A"/><rect x="-34" y="20" width="68" height="44" rx="6" fill="#2B3A78"/><rect x="-22" y="28" width="44" height="28" fill="#FFE27A"/><path d="M-40 20 L0 -16 L40 20Z" fill="#E8574A"/><path d="M30 30 L330 -40 V110Z" fill="#FFE27A" opacity=".35"/></g>';
    return s;
  };
  S.home1 = function () { return S.meadow(); };
  S.home2 = function () { return S.academy(); };
  ART.scene = function (name) { return '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' + (S[name] ? S[name]() : S.meadow()) + '</svg>'; };

  /* ---------- Карты путешествий (1000×780) ---------- */
  ART.mapBg = function (kind) {
    var s = '';
    if (kind === 'island') {
      s += '<defs><radialGradient id="sea" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#7FD6F5"/><stop offset="1" stop-color="#3FA8E0"/></radialGradient></defs>';
      s += '<rect width="1000" height="780" rx="40" fill="url(#sea)"/>';
      for (var i = 0; i < 14; i++) s += '<path d="M' + (40 + (i * 137) % 900) + ' ' + (40 + (i * 211) % 700) + ' q12 -8 24 0 t24 0" stroke="#BDEBFF" stroke-width="4" fill="none" stroke-linecap="round"/>';
      s += '<path d="M120 640 C40 560 60 400 140 330 C200 270 170 170 270 120 C380 66 520 110 620 90 C760 62 900 130 900 250 C900 340 820 380 850 470 C880 570 800 680 660 700 C520 720 420 680 320 700 C220 720 170 690 120 640Z" fill="#F6E3A8"/>';
      s += '<path d="M150 610 C80 540 100 410 170 350 C226 302 200 200 290 156 C390 106 520 140 620 122 C744 100 862 160 862 256 C862 336 790 374 816 460 C842 548 772 650 652 668 C522 688 420 650 324 668 C232 686 190 660 150 610Z" fill="#9FDB7E"/>';
      s += tree(220, 520, .5) + tree(760, 230, .55, '#4DB35E') + tree(560, 600, .45) + tree(330, 230, .5, '#4DB35E') + tree(800, 540, .45);
      s += '<g transform="translate(900 680)"><circle r="44" fill="#fff" opacity=".9"/><path d="M0 -34 L8 0 L0 34 L-8 0Z" fill="#E8574A"/><text y="-12" x="0" font-size="16" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#2B2140" dy="-26">С</text></g>';
    } else {
      s += '<defs><linearGradient id="parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF4DD"/><stop offset="1" stop-color="#F3DDB4"/></linearGradient></defs>';
      s += '<rect width="1000" height="780" rx="40" fill="url(#parch)" stroke="#C99D62" stroke-width="10"/>';
      s += '<path d="M60 700 C120 640 100 560 180 520 C260 480 240 380 320 340 M700 120 C760 180 860 160 920 220" stroke="#E8CFA2" stroke-width="22" fill="none" stroke-linecap="round"/>';
      s += '<path d="M600 720 C680 660 780 680 840 620 C900 560 960 600 980 560 V760 H600Z" fill="#9FD3F0" opacity=".7"/>';
      for (var j = 0; j < 6; j++) s += '<path d="M' + (90 + j * 150) + ' ' + (110 + (j % 3) * 30) + ' l30 -50 l30 50Z" fill="#D9BE8F" opacity=".7"/>';
      s += '<g transform="translate(110 110)"><circle r="52" fill="#FFF8EA" stroke="#C99D62" stroke-width="5"/><path d="M0 -42 L10 0 L0 42 L-10 0Z" fill="#E8574A"/><path d="M-42 0 L0 -8 L42 0 L0 8Z" fill="#5B6C8F"/></g>';
    }
    return '<svg viewBox="0 0 1000 780" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  };

  /* ---------- Ноутбук с зонами (для знакомства с компьютером) ---------- */
  ART.laptopBig = function () {
    var keys = '';
    for (var r = 0; r < 4; r++) for (var c = 0; c < 12; c++) keys += '<rect x="' + (128 + c * 46 + (r % 2) * 10) + '" y="' + (420 + r * 34) + '" width="38" height="26" rx="5" fill="#F4F6FB"/>';
    keys += '<rect x="250" y="556" width="300" height="26" rx="5" fill="#F4F6FB"/>';
    return '<svg viewBox="0 0 800 680" xmlns="http://www.w3.org/2000/svg">' +
      '<rect id="hs-screen-art" x="110" y="30" width="580" height="360" rx="26" fill="#2B3A78"/><rect x="132" y="52" width="536" height="316" rx="12" fill="#7FD1FF"/>' +
      '<circle cx="400" cy="200" r="70" fill="#FFE27A"/><path d="M132 330 C260 260 380 330 520 280 C600 250 640 290 668 280 V368 H132Z" fill="#7BCB4A"/>' +
      '<path d="M40 400 H760 L720 640 H80Z" fill="#C9D3EE"/><path d="M40 400 H760 L756 420 H44Z" fill="#AFBCDF"/>' + keys +
      '<rect x="300" y="592" width="200" height="40" rx="10" fill="#AFBCDF"/>' +
      '<circle cx="700" cy="420" r="9" fill="#E8574A"/></svg>';
  };
  ART.mouseBig = function (hl) {
    return '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg"><path d="M100 10 V60" stroke="#5E6478" stroke-width="6" fill="none"/><path d="M100 10 C100 -10 160 -10 170 10" stroke="#5E6478" stroke-width="6" fill="none"/>' +
      '<path d="M30 120 C30 70 60 54 100 54 C140 54 170 70 170 120 V190 C170 240 140 266 100 266 C60 266 30 240 30 190Z" fill="#E9EDF7" stroke="#9AA6CC" stroke-width="5"/>' +
      '<path d="M30 120 C30 70 60 54 100 54 V130 H30Z" fill="' + (hl ? '#3FD0B4' : '#E9EDF7') + '" stroke="#9AA6CC" stroke-width="5"/><path d="M100 54 C140 54 170 70 170 120 V130 H100Z" fill="#E9EDF7" stroke="#9AA6CC" stroke-width="5"/>' +
      '<rect x="92" y="78" width="16" height="34" rx="8" fill="#9AA6CC"/>' + (hl ? '<text x="66" y="104" font-size="15" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#fff">ЛЕВАЯ</text>' : '') + '</svg>';
  };
})();
