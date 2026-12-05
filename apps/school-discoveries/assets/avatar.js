/* Личный персонаж ребёнка: кожа, причёска, цвет волос, одежда, аксессуар, фон.
   Всё нарисовано в SVG в стиле персонажей платформы. ART.kid(look, mood) -> SVG. ART.KID — каталог вещей. */
(function () {
  var ART = window.ART;
  var K = ART.KID = {
    skin: [
      { id: 'sk1', t: 'Светлая', c: '#FFE3CC', cost: 0 }, { id: 'sk2', t: 'Персиковая', c: '#F7CDA8', cost: 0 },
      { id: 'sk3', t: 'Смуглая', c: '#E2AC82', cost: 0 }, { id: 'sk4', t: 'Тёплая', c: '#C88C62', cost: 0 }, { id: 'sk5', t: 'Тёмная', c: '#9A6845', cost: 0 }
    ],
    hair: [
      { id: 'h1', t: 'Короткая', cost: 0 }, { id: 'h2', t: 'Каре', cost: 0 }, { id: 'h3', t: 'Два хвостика', cost: 0 },
      { id: 'h6', t: 'Ёжик', cost: 6 }, { id: 'h4', t: 'Длинные волосы', cost: 8 }, { id: 'h5', t: 'Кудряшки', cost: 10 },
      { id: 'h7', t: 'Пучок', cost: 10 }, { id: 'h8', t: 'Косичка', cost: 12 }
    ],
    hairc: [
      { id: 'hc1', t: 'Каштановые', c: '#6B4226', cost: 0 }, { id: 'hc2', t: 'Тёмные', c: '#2F2338', cost: 0 }, { id: 'hc3', t: 'Светлые', c: '#E9B949', cost: 0 },
      { id: 'hc4', t: 'Рыжие', c: '#D9682B', cost: 0 }, { id: 'hc5', t: 'Розовые', c: '#FF8FB8', cost: 15 }, { id: 'hc6', t: 'Голубые', c: '#5BA4FF', cost: 15 }, { id: 'hc7', t: 'Сиреневые', c: '#A983FF', cost: 15 }, { id: 'hc8', t: 'Серебристые', c: '#C9CBD6', cost: 10 }
    ],
    outfit: [
      { id: 'o1', t: 'Оранжевая футболка', cost: 0 }, { id: 'o2', t: 'Синяя футболка', cost: 0 }, { id: 'o3', t: 'Зелёная толстовка', cost: 10 },
      { id: 'o4', t: 'Платье в горошек', cost: 12 }, { id: 'o9', t: 'Школьная форма', cost: 12 }, { id: 'o5', t: 'Жилет исследователя', cost: 18 },
      { id: 'o7', t: 'Плащ супергероя', cost: 25 }, { id: 'o6', t: 'Скафандр', cost: 35 }, { id: 'o8', t: 'Новогодний свитер', cost: 20, ny: true }
    ],
    acc: [
      { id: '', t: 'Без аксессуара', cost: 0 }, { id: 'a1', t: 'Очки', cost: 6 }, { id: 'a2', t: 'Бантик', cost: 6 }, { id: 'a3', t: 'Кепка', cost: 8 },
      { id: 'a4', t: 'Цветок', cost: 8 }, { id: 'a5', t: 'Наушники', cost: 14 }, { id: 'a6', t: 'Звёздная заколка', cost: 14 },
      { id: 'a7', t: 'Шляпа волшебника', cost: 22 }, { id: 'a8', t: 'Корона', cost: 30 }, { id: 'a9', t: 'Новогодний колпак', cost: 15, ny: true }, { id: 'a10', t: 'Шарф', cost: 10, ny: true }
    ],
    bg: [
      { id: 'b1', t: 'Небо', cost: 0 }, { id: 'b2', t: 'Луг', cost: 0 }, { id: 'b3', t: 'Море', cost: 8 }, { id: 'b5', t: 'Лес', cost: 8 },
      { id: 'b7', t: 'Радуга', cost: 14 }, { id: 'b4', t: 'Космос', cost: 20 }, { id: 'b6', t: 'Зимний вечер', cost: 15, ny: true }
    ]
  };
  K.slots = [{ k: 'skin', t: 'Кожа', icon: 'user' }, { k: 'hair', t: 'Причёска', icon: 'user' }, { k: 'hairc', t: 'Цвет волос', icon: 'pencil' }, { k: 'outfit', t: 'Одежда', icon: 'shirt' }, { k: 'acc', t: 'Аксессуары', icon: 'gift' }, { k: 'bg', t: 'Фон', icon: 'map' }];
  K.find = function (slot, id) { var a = K[slot] || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; };
  function col(slot, id, def) { var x = K.find(slot, id); return (x && x.c) || def; }
  function darker(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; k = k || 0.8;
    return '#' + [r, g, b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v * k))); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }

  /* ---------- фоны ---------- */
  function bg(id) {
    var s = '';
    if (id === 'b2') s = '<rect width="200" height="240" fill="#BFE9FF"/><circle cx="160" cy="40" r="20" fill="#FFE07A"/><path d="M0 170 Q60 140 120 165 T200 155 V240 H0Z" fill="#8FD86A"/><path d="M0 195 Q70 175 200 195 V240 H0Z" fill="#6CC24A"/><circle cx="30" cy="200" r="5" fill="#FF8FB8"/><circle cx="170" cy="210" r="5" fill="#FFE07A"/>';
    else if (id === 'b3') s = '<rect width="200" height="240" fill="#AEE3FF"/><circle cx="40" cy="44" r="18" fill="#FFE07A"/><rect y="150" width="200" height="90" fill="#3FA8E8"/><path d="M0 160 q12 -8 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/><path d="M0 205 Q100 185 200 205 V240 H0Z" fill="#F6DA9A"/>';
    else if (id === 'b4') { s = '<rect width="200" height="240" fill="#1E2550"/><circle cx="160" cy="50" r="22" fill="#FF9D6C"/><path d="M134 54 Q160 40 186 46" stroke="#FFD0B5" stroke-width="5" fill="none"/>'; [[20, 30], [60, 60], [100, 20], [30, 120], [180, 130], [140, 100], [80, 140], [10, 200], [190, 210]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#fff"/>'; }); s += '<path d="M40 90 l3 8 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill="#FFE07A"/>'; }
    else if (id === 'b5') s = '<rect width="200" height="240" fill="#D7F3D0"/><path d="M20 60 L45 140 H-5Z" fill="#3E9E5F"/><path d="M170 50 L200 140 H140Z" fill="#3E9E5F"/><path d="M60 90 L80 150 H40Z" fill="#57B874"/><rect y="180" width="200" height="60" fill="#7FCB6B"/>';
    else if (id === 'b6') { s = '<rect width="200" height="240" fill="#2C3E7A"/><circle cx="40" cy="40" r="16" fill="#FFF6C9"/><path d="M0 185 Q100 160 200 185 V240 H0Z" fill="#EAF4FF"/><path d="M160 90 L180 140 H140Z M160 70 L176 110 H144Z" fill="#2E8B57"/><circle cx="160" cy="68" r="5" fill="#FFE07A"/>'; [[90, 30], [120, 60], [70, 80], [20, 120], [130, 120], [190, 40]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="#fff" opacity=".9"/>'; }); }
    else if (id === 'b7') s = '<rect width="200" height="240" fill="#E6F4FF"/><path d="M-10 180 A110 110 0 0 1 210 180" stroke="#FF6B8B" stroke-width="12" fill="none"/><path d="M2 180 A98 98 0 0 1 198 180" stroke="#FFC531" stroke-width="12" fill="none"/><path d="M14 180 A86 86 0 0 1 186 180" stroke="#3FD0B4" stroke-width="12" fill="none"/><path d="M26 180 A74 74 0 0 1 174 180" stroke="#5B6CFF" stroke-width="12" fill="none"/><ellipse cx="30" cy="186" rx="34" ry="16" fill="#fff"/><ellipse cx="172" cy="186" rx="34" ry="16" fill="#fff"/>';
    else s = '<rect width="200" height="240" fill="#CDEBFF"/><ellipse cx="50" cy="50" rx="30" ry="12" fill="#fff"/><ellipse cx="150" cy="80" rx="26" ry="10" fill="#fff"/><rect y="200" width="200" height="40" fill="#B5DDF7"/>';
    return s;
  }

  /* ---------- волосы: сзади и спереди ---------- */
  function hairBack(id, c) {
    if (id === 'h4') return '<path d="M44 92 C40 150 52 176 70 182 H130 C148 176 160 150 156 92Z" fill="' + c + '"/>';
    if (id === 'h2') return '<path d="M42 90 C40 126 46 142 58 146 H142 C154 142 160 126 158 90Z" fill="' + c + '"/>';
    if (id === 'h3') return '<ellipse cx="38" cy="118" rx="16" ry="30" fill="' + c + '" transform="rotate(16 38 118)"/><ellipse cx="162" cy="118" rx="16" ry="30" fill="' + c + '" transform="rotate(-16 162 118)"/><circle cx="48" cy="92" r="7" fill="#FF6B8B"/><circle cx="152" cy="92" r="7" fill="#FF6B8B"/>';
    if (id === 'h5') { var s = ''; [[46, 80], [42, 104], [48, 128], [154, 80], [158, 104], [152, 128]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" fill="' + c + '"/>'; }); return s; }
    if (id === 'h7') return '<circle cx="100" cy="30" r="22" fill="' + c + '"/>';
    if (id === 'h8') return '<path d="M140 110 C160 130 156 160 146 186" stroke="' + c + '" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="146" cy="190" r="7" fill="#5B6CFF"/>';
    return '';
  }
  function hairFront(id, c) {
    var d = darker(c, 0.85);
    if (id === 'h1') return '<path d="M44 92 C40 50 70 32 100 32 C132 32 162 50 156 92 C150 74 136 64 120 62 C110 72 86 74 70 66 C58 72 50 80 44 92Z" fill="' + c + '"/>';
    if (id === 'h2' || id === 'h4' || id === 'h8') return '<path d="M42 96 C38 48 70 30 100 30 C132 30 164 48 158 96 C150 76 140 66 128 62 C118 74 92 76 76 64 C62 70 50 80 42 96Z" fill="' + c + '"/><path d="M100 34 C96 48 88 58 76 64" stroke="' + d + '" stroke-width="3" fill="none"/>';
    if (id === 'h3') return '<path d="M44 92 C40 50 70 32 100 32 C132 32 162 50 156 92 C146 70 126 60 100 60 C74 60 54 70 44 92Z" fill="' + c + '"/><path d="M100 34 V60" stroke="' + d + '" stroke-width="3"/>';
    if (id === 'h5') { var s = '<path d="M44 92 C40 50 70 32 100 32 C132 32 162 50 156 92 C146 70 126 62 100 62 C74 62 54 70 44 92Z" fill="' + c + '"/>'; [[60, 50], [80, 38], [100, 34], [120, 38], [140, 50], [70, 62], [130, 62]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="' + c + '"/>'; }); return s; }
    if (id === 'h6') return '<path d="M46 86 L50 52 L62 62 L66 34 L80 52 L90 26 L100 48 L112 26 L122 50 L136 34 L140 60 L152 52 L154 86 C140 70 120 64 100 64 C80 64 60 70 46 86Z" fill="' + c + '"/>';
    if (id === 'h7') return '<path d="M44 92 C40 50 70 36 100 36 C132 36 162 50 156 92 C148 72 128 62 100 62 C72 62 52 72 44 92Z" fill="' + c + '"/><path d="M84 34 Q100 44 116 34" stroke="#FF6B8B" stroke-width="7" fill="none" stroke-linecap="round"/>';
    return '';
  }

  /* ---------- одежда ---------- */
  function outfit(id, skin) {
    var arms = function (c) { return '<path d="M58 168 C44 176 40 194 44 206" stroke="' + c + '" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M142 168 C156 176 160 194 156 206" stroke="' + c + '" stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="44" cy="210" r="9" fill="' + skin + '"/><circle cx="156" cy="210" r="9" fill="' + skin + '"/>'; };
    var torso = function (c) { return '<path d="M60 162 C70 152 130 152 140 162 L146 214 H54Z" fill="' + c + '"/>'; };
    var legs = '<rect x="70" y="210" width="22" height="20" rx="6" fill="#3B4A7A"/><rect x="108" y="210" width="22" height="20" rx="6" fill="#3B4A7A"/><ellipse cx="80" cy="230" rx="15" ry="7" fill="#2B2140"/><ellipse cx="120" cy="230" rx="15" ry="7" fill="#2B2140"/>';
    var s = '';
    if (id === 'o2') s = legs + torso('#4C7BFF') + arms('#4C7BFF') + '<path d="M84 156 Q100 168 116 156" stroke="#2F56D6" stroke-width="5" fill="none"/><circle cx="100" cy="188" r="10" fill="#FFE07A"/>';
    else if (id === 'o3') s = legs + torso('#3BB273') + arms('#3BB273') + '<path d="M74 156 Q100 176 126 156" fill="#2E9460"/><rect x="80" y="190" width="40" height="16" rx="6" fill="#2E9460"/><path d="M92 160 V176 M108 160 V176" stroke="#fff" stroke-width="3"/>';
    else if (id === 'o4') { s = '<rect x="72" y="214" width="14" height="14" rx="5" fill="' + skin + '"/><rect x="114" y="214" width="14" height="14" rx="5" fill="' + skin + '"/><ellipse cx="80" cy="230" rx="14" ry="6" fill="#E0457B"/><ellipse cx="120" cy="230" rx="14" ry="6" fill="#E0457B"/><path d="M64 160 C76 152 124 152 136 160 L156 220 H44Z" fill="#FF7FA8"/>' + arms('#FF7FA8'); [[80, 180], [104, 172], [118, 196], [92, 204], [130, 210], [70, 210], [112, 214]].forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="#fff"/>'; }); }
    else if (id === 'o5') s = legs + torso('#F2E2C4') + arms('#F2E2C4') + '<path d="M62 162 L80 156 L86 214 H56Z M138 162 L120 156 L114 214 H144Z" fill="#1FA39A"/><rect x="62" y="186" width="18" height="14" rx="3" fill="#178178"/><rect x="120" y="186" width="18" height="14" rx="3" fill="#178178"/><path d="M90 158 L100 172 L110 158" fill="#FFC531"/>';
    else if (id === 'o6') s = '<rect x="70" y="206" width="24" height="24" rx="8" fill="#E8ECF8"/><rect x="106" y="206" width="24" height="24" rx="8" fill="#E8ECF8"/><ellipse cx="82" cy="231" rx="16" ry="6" fill="#8C96B8"/><ellipse cx="118" cy="231" rx="16" ry="6" fill="#8C96B8"/>' + torso('#F4F6FF') + arms('#F4F6FF') + '<rect x="80" y="176" width="40" height="26" rx="8" fill="#C8D0EE"/><circle cx="92" cy="189" r="5" fill="#FF6B8B"/><circle cx="108" cy="189" r="5" fill="#3FD0B4"/><path d="M60 162 C70 152 130 152 140 162" stroke="#8C96B8" stroke-width="6" fill="none"/>';
    else if (id === 'o7') s = '<path d="M60 160 L30 226 H170 L140 160Z" fill="#E8344E"/>' + legs + torso('#3B5BDB') + arms('#3B5BDB') + '<path d="M100 170 l8 14 h-16z M100 198 l-8 -14 h16z" fill="#FFC531"/><rect x="60" y="202" width="80" height="8" fill="#FFC531"/>';
    else if (id === 'o8') { s = legs + torso('#D93A4A') + arms('#D93A4A') + '<rect x="56" y="182" width="88" height="14" fill="#fff"/>'; for (var i = 0; i < 6; i++) s += '<path d="M' + (62 + i * 14) + ' 196 l6 -8 6 8z" fill="#2E8B57"/>'; s += '<circle cx="100" cy="168" r="6" fill="#FFE07A"/>'; }
    else if (id === 'o9') s = legs + torso('#2F3F73') + arms('#2F3F73') + '<path d="M84 156 L100 178 L116 156Z" fill="#fff"/><path d="M96 162 L100 186 L104 162Z" fill="#E8344E"/><rect x="66" y="190" width="14" height="4" fill="#FFC531"/>';
    else s = legs + torso('#FF8A3D') + arms('#FF8A3D') + '<path d="M84 156 Q100 168 116 156" stroke="#E06A20" stroke-width="5" fill="none"/><path d="M92 184 l8 -10 8 10 -8 10z" fill="#fff" opacity=".9"/>';
    return s;
  }

  /* ---------- аксессуары ---------- */
  function acc(id, hc) {
    if (id === 'a1') return '<g fill="none" stroke="#2B2140" stroke-width="4"><circle cx="78" cy="100" r="14" fill="#fff" fill-opacity=".25"/><circle cx="122" cy="100" r="14" fill="#fff" fill-opacity=".25"/><path d="M92 100 H108 M64 98 L50 94 M136 98 L150 94"/></g>';
    if (id === 'a2') return '<path d="M120 46 L146 34 L144 62Z M120 46 L98 32 L100 60Z" fill="#FF6B8B"/><circle cx="121" cy="47" r="7" fill="#E0457B"/>';
    if (id === 'a3') return '<path d="M44 74 C44 36 156 36 156 74Z" fill="#4C7BFF"/><path d="M40 74 H186 C186 84 160 86 150 80 H40Z" fill="#2F56D6"/><circle cx="100" cy="40" r="5" fill="#2F56D6"/>';
    if (id === 'a4') return '<g transform="translate(138 52)"><circle r="8" fill="#FFE07A"/><circle cx="0" cy="-12" r="8" fill="#FF8FB8"/><circle cx="12" cy="-3" r="8" fill="#FF8FB8"/><circle cx="7" cy="10" r="8" fill="#FF8FB8"/><circle cx="-7" cy="10" r="8" fill="#FF8FB8"/><circle cx="-12" cy="-3" r="8" fill="#FF8FB8"/><circle r="7" fill="#FFC531"/></g>';
    if (id === 'a5') return '<path d="M42 100 C38 40 162 40 158 100" stroke="#2B2140" stroke-width="9" fill="none"/><rect x="30" y="88" width="20" height="32" rx="8" fill="#5B6CFF"/><rect x="150" y="88" width="20" height="32" rx="8" fill="#5B6CFF"/>';
    if (id === 'a6') return '<path d="M136 44 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#FFC531" stroke="#E89B12" stroke-width="2"/>';
    if (id === 'a7') return '<path d="M52 62 L100 -6 L148 62Z" fill="#6A4CC7"/><ellipse cx="100" cy="62" rx="62" ry="10" fill="#4F37A0"/><path d="M96 20 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z M118 40 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" fill="#FFE07A"/>';
    if (id === 'a8') return '<path d="M62 54 L62 22 L80 40 L100 14 L120 40 L138 22 L138 54Z" fill="#FFC531" stroke="#E89B12" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="40" r="5" fill="#FF6B8B"/><circle cx="76" cy="46" r="4" fill="#3FD0B4"/><circle cx="124" cy="46" r="4" fill="#5B6CFF"/>';
    if (id === 'a9') return '<path d="M48 64 C60 20 110 0 150 30 L160 60Z" fill="#E8344E"/><circle cx="154" cy="28" r="12" fill="#fff"/><rect x="40" y="56" width="124" height="18" rx="9" fill="#fff"/>';
    if (id === 'a10') return '<path d="M62 150 C80 162 120 162 138 150 L140 164 C120 176 80 176 60 164Z" fill="#3FD0B4"/><rect x="112" y="160" width="16" height="38" rx="5" fill="#3FD0B4"/><path d="M112 190 h16 M112 182 h16" stroke="#fff" stroke-width="3"/>';
    return '';
  }

  /* ---------- лицо ---------- */
  function face(mood) {
    var s = '';
    if (mood === 'cheer') s += '<path d="M70 100 q8 -10 16 0 M114 100 q8 -10 16 0" stroke="#2B2140" stroke-width="5" fill="none" stroke-linecap="round"/>';
    else s += '<g class="blink" style="transform-origin:100px 100px"><ellipse cx="78" cy="100" rx="7.5" ry="9" fill="#2B2140"/><ellipse cx="122" cy="100" rx="7.5" ry="9" fill="#2B2140"/><circle cx="81" cy="96" r="3" fill="#fff"/><circle cx="125" cy="96" r="3" fill="#fff"/></g>';
    s += '<path d="M70 84 q8 -5 16 0 M114 84 q8 -5 16 0" stroke="#2B2140" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".7"/>';
    s += '<ellipse cx="66" cy="116" rx="9" ry="5.5" fill="#FF8A9B" opacity=".55"/><ellipse cx="134" cy="116" rx="9" ry="5.5" fill="#FF8A9B" opacity=".55"/>';
    if (mood === 'cheer') s += '<path d="M88 118 q12 16 24 0z" fill="#7A2335"/>';
    else s += '<path d="M90 120 q10 9 20 0" stroke="#7A2335" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    return s;
  }

  ART.kid = function (look, opt) {
    look = look || {}; opt = opt || {};
    var skin = col('skin', look.skin, '#F7CDA8'), hc = col('hairc', look.hairc, '#6B4226');
    var hair = look.hair || 'h1';
    var s = '<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">';
    if (!opt.noBg) s += '<g>' + bg(look.bg || 'b1') + '</g>';
    s += '<ellipse cx="100" cy="232" rx="58" ry="7" fill="#000" opacity=".12"/>';
    s += hairBack(hair, hc);
    s += outfit(look.outfit || 'o1', skin);
    s += '<rect x="90" y="140" width="20" height="18" rx="6" fill="' + darker(skin, 0.92) + '"/>';
    s += '<ellipse cx="44" cy="104" rx="10" ry="13" fill="' + skin + '"/><ellipse cx="156" cy="104" rx="10" ry="13" fill="' + skin + '"/>';
    s += '<ellipse cx="100" cy="96" rx="56" ry="54" fill="' + skin + '"/>';
    s += face(opt.mood || 'happy');
    s += hairFront(hair, hc);
    if (look.acc) s += acc(look.acc, hc);
    s += '</svg>';
    return s;
  };
  // значок вещи для магазина
  ART.kidItem = function (slot, id, look) {
    var l = Object.assign({}, look || {});
    if (slot === 'bg') return '<svg viewBox="0 0 200 240">' + bg(id) + '</svg>';
    if (slot === 'skin') { var c = col('skin', id, '#F7CDA8'); return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="' + c + '"/><circle cx="38" cy="46" r="5" fill="#2B2140"/><circle cx="62" cy="46" r="5" fill="#2B2140"/><path d="M40 62 q10 8 20 0" stroke="#7A2335" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'; }
    if (slot === 'hairc') { var h = col('hairc', id, '#6B4226'); return '<svg viewBox="0 0 100 100"><path d="M20 70 C10 30 40 14 50 14 C60 14 90 30 80 70 C70 50 30 50 20 70Z" fill="' + h + '"/><circle cx="50" cy="66" r="18" fill="#F7CDA8"/></svg>'; }
    l[slot] = id; l.bg = slot === 'bg' ? id : 'none';
    return ART.kid(l, { noBg: true });
  };
})();
