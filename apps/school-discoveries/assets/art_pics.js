/* Предметные картинки (оригинальные SVG, viewBox 0 0 100 100). ART.pic(key) */
(function () {
  var ART = window.ART;
  function sv(inner) { return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }
  var sh = '<ellipse cx="50" cy="93" rx="30" ry="4" fill="#000" opacity=".1"/>';
  function eye(x, y, r) { r = r || 3.2; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#2B2140"/><circle cx="' + (x + r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .35) + '" fill="#fff"/>'; }
  var P = {};

  P.kot = sh + '<path d="M70 88 C92 84 94 62 84 56 C80 54 78 58 82 62 C86 70 80 80 66 82Z" fill="#7E8AA6"/>' +
    '<path d="M28 90 C24 64 34 50 50 50 C66 50 76 64 72 90Z" fill="#9AA6C0"/>' +
    '<path d="M40 90 C38 74 44 66 50 66 C56 66 62 74 60 90Z" fill="#EEF1F7"/>' +
    '<path d="M24 22 L30 46 L44 32Z M76 22 L70 46 L56 32Z" fill="#9AA6C0"/><path d="M28 28 L32 42 L40 34Z M72 28 L68 42 L60 34Z" fill="#F6B8C4"/>' +
    '<ellipse cx="50" cy="42" rx="27" ry="22" fill="#9AA6C0"/>' +
    '<path d="M44 22 l2 8 M50 21 v9 M56 22 l-2 8" stroke="#7E8AA6" stroke-width="2.5" stroke-linecap="round"/>' +
    eye(40, 40, 3.6) + eye(60, 40, 3.6) + '<path d="M47 48 h6 l-3 3z" fill="#F27A8A"/><path d="M44 53 q3 3 6 0 q3 3 6 0" stroke="#4A3B5C" stroke-width="1.6" fill="none"/>' +
    '<path d="M30 48 h-12 M30 52 l-11 3 M70 48 h12 M70 52 l11 3" stroke="#4A3B5C" stroke-width="1.2"/>';

  P.kit = '<path d="M8 84 q10 -6 20 0 t20 0 t20 0 t20 0" stroke="#7CC8F2" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M50 26 c-4 -8 -12 -8 -14 -14 M50 26 c4 -8 12 -8 14 -14 M50 26 v-12" stroke="#7CC8F2" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M12 56 C12 36 30 28 52 28 C76 28 86 44 86 56 C92 52 96 44 98 38 C100 50 96 62 86 66 C80 78 64 82 48 82 C26 82 12 72 12 56Z" fill="#3D7FD6"/>' +
    '<path d="M16 62 C26 76 46 80 66 74 C58 82 30 82 16 62Z" fill="#BFE2FF"/>' + eye(30, 52, 3.8) +
    '<path d="M22 64 q8 4 14 0" stroke="#1F3F7A" stroke-width="2" fill="none"/><path d="M44 62 q8 10 16 0" fill="#2F66B3"/>';

  P.dom = sh + '<rect x="20" y="46" width="60" height="44" rx="3" fill="#FFD9A0"/><path d="M12 50 L50 16 L88 50Z" fill="#E8574A"/><path d="M12 50 L50 16 L52 18 L18 52Z" fill="#C9433A"/>' +
    '<rect x="64" y="20" width="10" height="20" fill="#9C6B4E"/><rect x="42" y="62" width="16" height="28" rx="2" fill="#8B5A3C"/><circle cx="54" cy="77" r="1.6" fill="#FFD166"/>' +
    '<rect x="26" y="58" width="12" height="12" rx="1.5" fill="#7FD1FF" stroke="#fff" stroke-width="2"/><rect x="64" y="58" width="12" height="12" rx="1.5" fill="#7FD1FF" stroke="#fff" stroke-width="2"/>';

  P.mak = sh + '<path d="M50 92 C50 76 48 64 50 50" stroke="#3F9E4D" stroke-width="4" fill="none"/><path d="M50 78 C38 74 30 66 30 58 C40 60 48 66 50 76Z M50 72 C62 70 70 62 72 54 C62 56 54 62 50 70Z" fill="#4DB35E"/>' +
    '<path d="M50 50 C30 52 18 38 24 24 C30 12 44 16 50 26 C56 16 70 12 76 24 C82 38 70 52 50 50Z" fill="#E8333F"/>' +
    '<path d="M50 50 C38 48 30 40 32 30 C38 34 44 40 50 48 C56 40 62 34 68 30 C70 40 62 48 50 50Z" fill="#C21F2D"/>' +
    '<circle cx="50" cy="34" r="8" fill="#2A1F2E"/><path d="M44 34 h12 M50 28 v12" stroke="#4E3B57" stroke-width="1.6"/>';

  P.som = '<path d="M10 52 C18 34 44 30 66 38 L84 26 C86 40 86 60 84 74 L66 62 C44 72 18 70 10 52Z" fill="#6E8C6A"/>' +
    '<path d="M14 56 C26 66 46 68 64 60 C48 70 22 70 14 56Z" fill="#B9CFA8"/><path d="M38 36 L48 24 L54 38Z" fill="#56704F"/>' + eye(24, 47, 3.4) +
    '<path d="M12 54 C4 58 2 66 4 72 M14 56 C10 62 10 70 14 76 M16 50 C8 48 4 42 4 36" stroke="#3E5240" stroke-width="2" fill="none" stroke-linecap="round"/>';

  P.ryba = '<path d="M12 50 C22 30 48 28 66 42 L86 28 C84 42 84 58 86 72 L66 58 C48 72 22 70 12 50Z" fill="#FF9E3D"/>' +
    '<path d="M16 54 C28 64 48 66 62 58 C48 70 24 68 16 54Z" fill="#FFD29E"/><path d="M40 34 L52 22 L56 40Z" fill="#F07F1D"/>' + eye(26, 46, 3.6) +
    '<path d="M42 44 q4 6 0 12 M50 42 q4 8 0 16" stroke="#F07F1D" stroke-width="2.4" fill="none"/>';

  P.luk = sh + '<path d="M44 26 C40 14 42 6 46 4 C48 12 48 20 48 28Z M52 28 C54 18 58 10 64 8 C62 18 58 24 56 30Z" fill="#5DBB55"/>' +
    '<path d="M50 28 C28 34 18 52 22 68 C26 84 40 92 50 92 C60 92 74 84 78 68 C82 52 72 34 50 28Z" fill="#D9A33E"/>' +
    '<path d="M50 30 C40 40 36 60 40 88 M50 30 C60 40 64 60 60 88 M50 30 V90" stroke="#B57F22" stroke-width="2" fill="none"/>' +
    '<path d="M46 92 l-4 4 M50 92 v5 M54 92 l4 4" stroke="#8B6A3C" stroke-width="2" stroke-linecap="round"/>';

  P.sok = sh + '<path d="M28 30 L72 30 L66 90 L34 90Z" fill="#E6F4FF" stroke="#BFD8EE" stroke-width="2"/><path d="M31 46 L69 46 L66 88 L34 88Z" fill="#FFA41B"/>' +
    '<path d="M56 10 L60 50" stroke="#4BC3A8" stroke-width="5" stroke-linecap="round"/><path d="M56 10 L66 6" stroke="#4BC3A8" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="74" cy="34" r="12" fill="#FF8A00"/><circle cx="74" cy="34" r="9" fill="#FFC164"/><path d="M74 25 v18 M65 34 h18 M68 28 l12 12 M80 28 l-12 12" stroke="#FF9E2E" stroke-width="1.4"/>' +
    '<path d="M36 54 q2 14 0 28" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>';

  P.rak = '<path d="M50 34 C38 34 32 46 34 60 C36 72 42 84 50 90 C58 84 64 72 66 60 C68 46 62 34 50 34Z" fill="#E8463A"/>' +
    '<path d="M38 52 h24 M37 62 h26 M39 72 h22" stroke="#B9302A" stroke-width="2"/>' +
    '<path d="M36 40 C24 36 16 28 14 18 M64 40 C76 36 84 28 86 18" stroke="#E8463A" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M6 18 C6 6 22 4 22 14 C16 12 14 16 18 22 C10 24 6 22 6 18Z M94 18 C94 6 78 4 78 14 C84 12 86 16 82 22 C90 24 94 22 94 18Z" fill="#F05A4C"/>' +
    '<path d="M36 56 l-12 6 M36 64 l-12 8 M64 56 l12 6 M64 64 l12 8" stroke="#C93A30" stroke-width="3" stroke-linecap="round"/>' +
    eye(44, 40, 3) + eye(56, 40, 3) + '<path d="M46 30 q-6 -14 -16 -16 M54 30 q6 -14 16 -16" stroke="#C93A30" stroke-width="1.6" fill="none"/>';

  P.syr = sh + '<path d="M12 56 L74 30 L90 58 L90 84 L12 84Z" fill="#FFCB3D"/><path d="M12 56 L74 30 L90 58Z" fill="#FFE07A"/><path d="M12 56 L90 58 L90 62 L12 60Z" fill="#E8B020" opacity=".5"/>' +
    '<circle cx="30" cy="70" r="6" fill="#E8AE1E"/><circle cx="56" cy="74" r="4" fill="#E8AE1E"/><circle cx="74" cy="68" r="7" fill="#E8AE1E"/><circle cx="62" cy="46" r="4" fill="#F2C440"/><circle cx="42" cy="52" r="3" fill="#F2C440"/>';

  P.lisa = sh + '<path d="M60 74 C86 80 98 60 92 40 C88 52 80 58 70 60Z" fill="#F5893A"/><path d="M92 40 C88 52 84 54 80 56 C86 50 90 46 92 40Z" fill="#fff"/>' +
    '<path d="M24 88 C22 70 32 58 50 58 C66 58 74 70 72 88Z" fill="#F5893A"/><path d="M38 88 C38 76 42 70 48 70 C54 70 58 76 58 88Z" fill="#FFF3E2"/>' +
    '<path d="M22 14 L28 40 L40 28Z M66 14 L62 40 L50 28Z" fill="#F5893A"/><path d="M22 14 L25 24 L30 20Z M66 14 L64 24 L59 20Z" fill="#4A2E25"/>' +
    '<path d="M44 26 C62 26 70 38 68 48 C66 56 56 62 44 62 C32 62 22 56 20 48 C18 38 26 26 44 26Z" fill="#F5893A"/>' +
    '<path d="M44 44 C36 44 26 50 22 52 C28 60 38 62 44 62 C50 62 60 60 66 52 C62 50 52 44 44 44Z" fill="#FFF3E2"/>' + eye(36, 42, 3.2) + eye(52, 42, 3.2) + '<ellipse cx="44" cy="52" rx="3.4" ry="2.6" fill="#4A2E25"/>';

  P.luna = '<circle cx="50" cy="50" r="46" fill="#2B3A78"/><path d="M60 16 C40 18 26 34 26 52 C26 72 42 86 62 86 C70 86 76 84 82 80 C60 80 44 66 44 48 C44 34 52 22 60 16Z" fill="#FFE27A"/>' +
    '<circle cx="40" cy="60" r="4" fill="#F2CC55"/><circle cx="36" cy="44" r="2.5" fill="#F2CC55"/>' +
    '<path d="M72 30 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z M80 56 l1.5 3.5 l3.5 1.5 l-3.5 1.5 l-1.5 3.5 l-1.5 -3.5 l-3.5 -1.5 l3.5 -1.5z" fill="#fff"/>';

  P.ruka = '<path d="M30 92 L30 56 C30 50 22 40 16 36 C12 32 16 26 22 30 L34 40 L34 18 C34 12 42 12 42 18 L42 40 L42 12 C42 6 50 6 50 12 L50 40 L50 14 C50 8 58 8 58 14 L58 42 L58 22 C58 16 66 16 66 22 L66 62 C66 76 60 84 56 92Z" fill="#FFC9A3" stroke="#E8A27A" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M42 40 v8 M50 40 v8 M58 42 v6" stroke="#E8A27A" stroke-width="1.8" stroke-linecap="round"/>';

  P.noty = '<path d="M34 76 V22 L80 12 V64" stroke="#5B3E8C" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M34 22 L80 12 V24 L34 34Z" fill="#5B3E8C"/>' +
    '<ellipse cx="24" cy="78" rx="12" ry="9" transform="rotate(-20 24 78)" fill="#7A54B5"/><ellipse cx="70" cy="68" rx="12" ry="9" transform="rotate(-20 70 68)" fill="#7A54B5"/>';

  P.mylo = sh + '<rect x="16" y="46" width="68" height="38" rx="14" fill="#8FD8F0"/><rect x="16" y="46" width="68" height="18" rx="9" fill="#B6E9F8"/>' +
    '<ellipse cx="50" cy="56" rx="20" ry="5" fill="#fff" opacity=".6"/>' +
    '<circle cx="30" cy="34" r="9" fill="#fff" stroke="#A8E3F5" stroke-width="2"/><circle cx="50" cy="22" r="12" fill="#fff" stroke="#A8E3F5" stroke-width="2"/><circle cx="70" cy="34" r="7" fill="#fff" stroke="#A8E3F5" stroke-width="2"/>' +
    '<circle cx="46" cy="18" r="3" fill="#E0F6FF"/>';

  P.lama = sh + '<g transform="translate(6 10) scale(.88)"><rect x="30" y="66" width="8" height="24" rx="3" fill="#E9DFD0"/><rect x="62" y="66" width="8" height="24" rx="3" fill="#E9DFD0"/><rect x="42" y="68" width="8" height="22" rx="3" fill="#DCCFBC"/><rect x="72" y="68" width="8" height="22" rx="3" fill="#DCCFBC"/>' +
    '<path d="M26 58 C26 46 38 44 50 46 L70 46 C82 46 86 54 84 64 C82 72 72 74 60 74 L38 74 C30 74 26 68 26 58Z" fill="#F7EFE2"/>' +
    '<path d="M24 60 C20 40 22 26 24 18 L36 18 C38 30 38 44 38 54Z" fill="#F7EFE2"/>' +
    '<path d="M18 22 C16 12 22 6 30 6 C40 6 44 12 42 22 C40 28 22 28 18 22Z" fill="#F7EFE2"/>' +
    '<path d="M22 8 L20 -2 L27 6Z M36 8 L40 -2 L41 8Z" fill="#E9DFD0"/>' + eye(26, 14, 2.6) + eye(36, 14, 2.6) +
    '<path d="M28 22 q3 3 6 0" stroke="#6B5A48" stroke-width="1.6" fill="none"/>' +
    '<path d="M28 36 h12 M44 58 h20" stroke="#E86A5A" stroke-width="5"/><path d="M44 54 h20" stroke="#FFC531" stroke-width="3"/>' + '</g>';

  P.limon = sh + '<path d="M12 56 C12 36 30 26 50 26 C70 26 88 36 88 56 C88 74 70 84 50 84 C30 84 12 74 12 56Z" fill="#FFE03D"/>' +
    '<path d="M12 56 C8 54 6 58 8 60 C10 62 12 60 12 56Z M88 56 C92 54 94 58 92 60 C90 62 88 60 88 56Z" fill="#F2C800"/>' +
    '<path d="M50 26 C52 16 60 10 72 10 C70 20 62 26 50 26Z" fill="#4DB35E"/><ellipse cx="34" cy="44" rx="10" ry="5" fill="#fff" opacity=".45" transform="rotate(-20 34 44)"/>';

  P.kukla = sh + '<path d="M30 92 L38 56 L62 56 L70 92Z" fill="#FF7AA2"/><path d="M34 76 h32" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/>' +
    '<path d="M38 60 L26 74 M62 60 L74 74" stroke="#FFD2B8" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="50" cy="38" r="20" fill="#FFD9C2"/><path d="M28 38 C28 16 72 16 72 38 C66 28 56 24 50 24 C44 24 34 28 28 38Z" fill="#8B4A2B"/>' +
    '<path d="M28 34 C18 40 18 54 24 60 M72 34 C82 40 82 54 76 60" stroke="#8B4A2B" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="24" cy="62" r="4" fill="#FF7AA2"/><circle cx="76" cy="62" r="4" fill="#FF7AA2"/>' +
    eye(42, 38, 3) + eye(58, 38, 3) + '<path d="M45 47 q5 4 10 0" stroke="#C94A6A" stroke-width="2" fill="none"/><circle cx="37" cy="45" r="3" fill="#FF9AB0" opacity=".6"/><circle cx="63" cy="45" r="3" fill="#FF9AB0" opacity=".6"/>';

  P.lodka = '<path d="M4 82 q12 -6 24 0 t24 0 t24 0 t24 0" stroke="#5DB8E8" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M10 58 L90 58 C86 72 76 78 66 78 L32 78 C22 78 14 72 10 58Z" fill="#C9773D"/><path d="M10 58 L90 58 L88 64 L12 64Z" fill="#A85E2C"/>' +
    '<path d="M50 58 V10" stroke="#7A4A2A" stroke-width="3.5"/><path d="M52 12 L80 52 L52 52Z" fill="#fff" stroke="#E6E1D8" stroke-width="1.5"/><path d="M48 18 L26 52 L48 52Z" fill="#FF6B5B"/>';

  P.stol = sh + '<rect x="10" y="34" width="80" height="10" rx="4" fill="#B9773F"/><rect x="10" y="34" width="80" height="4" rx="2" fill="#D08C4F"/>' +
    '<rect x="18" y="44" width="8" height="46" rx="3" fill="#9A5F2E"/><rect x="74" y="44" width="8" height="46" rx="3" fill="#9A5F2E"/><rect x="26" y="50" width="48" height="5" fill="#9A5F2E"/>';

  P.slon = sh + '<path d="M32 90 V70 M44 90 V72 M62 90 V72 M74 90 V70" stroke="#8C97AE" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M28 66 C24 44 42 34 60 34 C80 34 90 46 88 62 C86 74 74 78 58 78 L40 78 C32 78 28 74 28 66Z" fill="#A8B3C9"/>' +
    '<path d="M86 60 C92 62 94 70 90 72" stroke="#A8B3C9" stroke-width="3" fill="none"/>' +
    '<path d="M36 38 C22 30 10 36 10 50 C10 60 18 64 26 62 L22 76 C20 84 26 90 32 86 C30 80 30 74 34 66Z" fill="#A8B3C9"/>' +
    '<path d="M40 32 C26 24 30 52 44 56 C52 56 54 40 40 32Z" fill="#95A1BA"/><path d="M40 36 C32 34 34 50 42 52" fill="#F4B6C2" opacity=".7"/>' +
    eye(24, 44, 3.2) + '<path d="M28 58 l6 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';

  P.tort = sh + '<rect x="16" y="52" width="68" height="36" rx="6" fill="#FFB7C9"/><rect x="16" y="52" width="68" height="12" rx="6" fill="#fff"/>' +
    '<path d="M18 62 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0" fill="#fff"/><rect x="16" y="74" width="68" height="5" fill="#FF8FAE"/>' +
    '<rect x="30" y="34" width="6" height="18" rx="2" fill="#7FC8F8"/><rect x="47" y="30" width="6" height="22" rx="2" fill="#B9F06B"/><rect x="64" y="34" width="6" height="18" rx="2" fill="#FFD166"/>' +
    '<path d="M33 26 c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8Z M50 22 c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8Z M67 26 c-3 4 -3 7 0 8 c3 -1 3 -4 0 -8Z" fill="#FF8A1F"/>' +
    '<circle cx="28" cy="58" r="3" fill="#E8333F"/><circle cx="50" cy="56" r="3" fill="#E8333F"/><circle cx="72" cy="58" r="3" fill="#E8333F"/>';

  P.krot = sh + '<path d="M18 86 C14 60 28 40 50 40 C72 40 86 60 82 86Z" fill="#4E4A5E"/>' +
    '<ellipse cx="50" cy="52" rx="20" ry="14" fill="#6A6580"/>' +
    '<ellipse cx="50" cy="60" rx="7" ry="5" fill="#FF8FAE"/>' + '<path d="M40 48 q3 -3 6 0 M54 48 q3 -3 6 0" stroke="#1E1B28" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M22 76 C12 74 8 82 14 86 C18 88 24 84 26 80Z M78 76 C88 74 92 82 86 86 C82 88 76 84 74 80Z" fill="#FFB3C6"/>' +
    '<path d="M42 62 h-14 M42 64 l-12 4 M58 62 h14 M58 64 l12 4" stroke="#C8C3D8" stroke-width="1.2"/>';

  P.most = '<path d="M2 84 q12 -6 24 0 t24 0 t24 0 t24 0" stroke="#5DB8E8" stroke-width="5" fill="none"/><rect x="0" y="86" width="100" height="14" fill="#BFE6FA"/>' +
    '<path d="M4 50 H96 V58 H4Z" fill="#B9773F"/><path d="M14 58 C30 30 70 30 86 58" stroke="#9A5F2E" stroke-width="6" fill="none"/>' +
    '<path d="M14 58 V84 M86 58 V84" stroke="#8A5530" stroke-width="7"/><path d="M28 46 V40 M42 46 V36 M58 46 V36 M72 46 V40" stroke="#9A5F2E" stroke-width="3"/><path d="M10 40 H90" stroke="#9A5F2E" stroke-width="3"/>';

  P.sani = sh + '<path d="M12 74 H76 C86 74 90 66 88 60" stroke="#5B6C8F" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 74 V62 M66 74 V62" stroke="#5B6C8F" stroke-width="5"/><rect x="14" y="50" width="62" height="12" rx="5" fill="#E8574A"/>' +
    '<path d="M14 50 C14 40 20 36 26 36" stroke="#C9433A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 36 C14 30 10 20 16 14" stroke="#FFD166" stroke-width="3" fill="none"/>';

  P.mama = '<circle cx="50" cy="50" r="48" fill="#FFE6EE"/><path d="M18 92 C20 72 34 66 50 66 C66 66 80 72 82 92Z" fill="#7C6FE0"/>' +
    '<path d="M24 56 C18 30 30 14 50 14 C70 14 82 30 76 56 C72 66 28 66 24 56Z" fill="#7A4A2B"/>' +
    '<ellipse cx="50" cy="44" rx="20" ry="22" fill="#FFD3B6"/><path d="M30 38 C34 22 66 22 70 38 C62 30 40 28 30 38Z" fill="#7A4A2B"/>' +
    eye(42, 44, 3) + eye(58, 44, 3) + '<path d="M43 54 q7 6 14 0" stroke="#C94A6A" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="36" cy="51" r="3.4" fill="#FF9AB0" opacity=".6"/><circle cx="64" cy="51" r="3.4" fill="#FF9AB0" opacity=".6"/><circle cx="31" cy="54" r="2.6" fill="#FFD166"/><circle cx="69" cy="54" r="2.6" fill="#FFD166"/>';

  P.arbuz = sh + '<path d="M8 40 H92 C92 66 74 86 50 86 C26 86 8 66 8 40Z" fill="#2F9E4F"/><path d="M14 40 H86 C86 62 70 78 50 78 C30 78 14 62 14 40Z" fill="#F2F7E0"/>' +
    '<path d="M18 40 H82 C82 60 68 74 50 74 C32 74 18 60 18 40Z" fill="#F2465A"/>' +
    '<ellipse cx="34" cy="50" rx="2" ry="3.4" fill="#2B2140"/><ellipse cx="50" cy="58" rx="2" ry="3.4" fill="#2B2140"/><ellipse cx="66" cy="50" rx="2" ry="3.4" fill="#2B2140"/><ellipse cx="42" cy="64" rx="2" ry="3.4" fill="#2B2140"/><ellipse cx="58" cy="66" rx="2" ry="3.4" fill="#2B2140"/>';

  P.oblako = '<path d="M22 76 C8 76 4 62 12 54 C10 42 22 34 32 38 C36 24 52 18 64 26 C74 22 88 30 86 44 C96 48 96 66 84 72 C82 76 78 76 76 76Z" fill="#fff" stroke="#BFD8EE" stroke-width="3"/>' +
    '<path d="M20 66 C30 70 70 72 84 64" stroke="#E2EEF8" stroke-width="5" fill="none" stroke-linecap="round"/>';

  P.utka = '<path d="M4 86 q12 -6 24 0 t24 0 t24 0 t24 0" stroke="#5DB8E8" stroke-width="5" fill="none"/>' +
    '<path d="M20 62 C20 48 34 44 50 48 L72 52 C86 54 90 64 84 74 C78 82 62 84 46 84 C30 84 20 76 20 62Z" fill="#fff" stroke="#DDE3EA" stroke-width="2"/>' +
    '<path d="M42 60 C52 56 66 60 70 70 C58 72 48 70 42 60Z" fill="#E6EBF1"/>' +
    '<circle cx="30" cy="36" r="16" fill="#fff" stroke="#DDE3EA" stroke-width="2"/><path d="M14 36 C6 36 2 40 4 44 C10 46 16 44 18 40Z" fill="#FF9E2E"/>' + eye(26, 32, 3) +
    '<path d="M22 52 C24 50 30 50 34 52" stroke="#DDE3EA" stroke-width="2" fill="none"/>';

  P.igla = '<path d="M20 86 L80 14" stroke="#9AA6B8" stroke-width="5" stroke-linecap="round"/><path d="M20 86 L80 14" stroke="#D8DEE8" stroke-width="2" stroke-linecap="round"/>' +
    '<ellipse cx="74" cy="21" rx="2" ry="5" transform="rotate(40 74 21)" fill="#fff" stroke="#7A8698" stroke-width="1.4"/>' +
    '<path d="M74 21 C90 28 92 50 78 58 C64 66 62 82 76 92" stroke="#E8333F" stroke-width="3" fill="none" stroke-linecap="round"/>';

  P.zayac = sh + '<path d="M36 34 C30 14 32 2 38 2 C46 2 46 18 44 34Z M56 34 C58 14 62 2 68 4 C74 6 68 20 62 36Z" fill="#E9E5EF"/><path d="M38 30 C35 16 36 8 39 8 C42 10 42 20 41 30Z M59 32 C61 18 64 10 66 10 C68 12 64 22 61 32Z" fill="#FFC2D1"/>' +
    '<path d="M24 88 C20 64 32 54 50 54 C68 54 80 64 76 88Z" fill="#E9E5EF"/><circle cx="76" cy="80" r="7" fill="#fff"/>' +
    '<ellipse cx="50" cy="46" rx="22" ry="19" fill="#F4F1F8"/>' + eye(42, 44, 3.2) + eye(58, 44, 3.2) +
    '<path d="M48 52 h4 l-2 2.6z" fill="#F27A8A"/><path d="M46 56 q4 3 8 0" stroke="#6B5A7A" stroke-width="1.6" fill="none"/><circle cx="36" cy="52" r="3" fill="#FFB3C6" opacity=".7"/><circle cx="64" cy="52" r="3" fill="#FFB3C6" opacity=".7"/>';

  P.yabloko = sh + '<path d="M50 30 C36 20 14 26 14 52 C14 74 32 92 44 88 C48 86 52 86 56 88 C68 92 86 74 86 52 C86 26 64 20 50 30Z" fill="#E8333F"/>' +
    '<path d="M50 30 C50 22 52 14 56 10" stroke="#7A4A2A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54 18 C62 8 76 10 78 16 C70 22 60 22 54 18Z" fill="#4DB35E"/>' +
    '<ellipse cx="30" cy="46" rx="6" ry="10" fill="#fff" opacity=".35" transform="rotate(20 30 46)"/>';

  P.grusha = sh + '<path d="M50 20 C40 20 38 34 36 44 C24 52 20 66 24 76 C30 90 70 90 76 76 C80 66 76 52 64 44 C62 34 60 20 50 20Z" fill="#B9D94A"/>' +
    '<path d="M50 20 C50 14 52 8 56 6" stroke="#7A4A2A" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M54 12 C60 4 72 6 72 12 C66 16 58 16 54 12Z" fill="#4DB35E"/>' +
    '<ellipse cx="38" cy="66" rx="5" ry="9" fill="#fff" opacity=".3"/>';

  P.banan = sh + '<path d="M16 30 C20 64 48 84 84 72 C88 70 88 64 84 64 C54 70 32 56 26 30 C24 24 16 24 16 30Z" fill="#FFD93D"/>' +
    '<path d="M22 32 C28 60 52 74 82 68" stroke="#E8BD1E" stroke-width="3" fill="none"/><path d="M14 26 l6 -6 l6 6z" fill="#7A5A2A"/>';

  P.mashina = sh + '<path d="M8 70 V58 C8 52 12 50 18 50 L28 50 L38 34 C40 31 43 30 46 30 L66 30 C70 30 72 32 74 35 L82 50 L86 50 C90 50 92 54 92 58 V70Z" fill="#3D86E8"/>' +
    '<path d="M40 48 L46 36 H56 V48Z M60 36 H66 L72 48 H60Z" fill="#BFE6FF"/><circle cx="28" cy="72" r="10" fill="#2B2B3A"/><circle cx="28" cy="72" r="4" fill="#C9CED8"/><circle cx="72" cy="72" r="10" fill="#2B2B3A"/><circle cx="72" cy="72" r="4" fill="#C9CED8"/>' +
    '<rect x="86" y="56" width="6" height="5" rx="2" fill="#FFD166"/>';

  P.myach = sh + '<circle cx="50" cy="52" r="36" fill="#FF6B5B"/><path d="M16 46 C34 54 66 54 84 46 M50 16 C38 30 38 74 50 88" stroke="#fff" stroke-width="6" fill="none"/>' +
    '<path d="M24 30 C34 42 34 64 24 76" stroke="#FFD166" stroke-width="5" fill="none"/><circle cx="36" cy="34" r="6" fill="#fff" opacity=".4"/>';

  P.korzina = '<path d="M14 46 C14 26 86 26 86 46" stroke="#A86A34" stroke-width="5" fill="none"/><path d="M8 46 H92 L82 88 H18Z" fill="#D9934A"/>' +
    '<path d="M10 56 H90 M12 66 H88 M15 76 H85" stroke="#B5743A" stroke-width="3"/><path d="M30 46 L34 88 M50 46 V88 M70 46 L66 88" stroke="#B5743A" stroke-width="3"/><rect x="6" y="42" width="88" height="8" rx="4" fill="#C07B3B"/>';

  P.podarok = sh + '<rect x="16" y="42" width="68" height="48" rx="5" fill="#7C6FE0"/><rect x="12" y="32" width="76" height="16" rx="4" fill="#9387F0"/>' +
    '<rect x="44" y="32" width="12" height="58" fill="#FFD166"/><path d="M50 32 C38 14 22 22 30 30 C34 34 44 32 50 32Z M50 32 C62 14 78 22 70 30 C66 34 56 32 50 32Z" fill="#FFC531"/>';

  P.zvezda = '<path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="#FFD13D" stroke="#F2A900" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M50 20 L57 38 L40 40Z" fill="#fff" opacity=".45"/>';

  P.yozh = sh + '<path d="M18 74 C12 50 30 30 54 32 C74 34 84 50 82 70Z" fill="#7B5A4A"/><path d="M22 70 l-8 -8 M28 50 l-10 -6 M38 38 l-6 -10 M52 34 l0 -10 M66 38 l8 -8 M76 50 l10 -4" stroke="#5E4232" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M60 52 C76 50 92 60 94 70 C92 80 70 82 56 78Z" fill="#F4D7B8"/><circle cx="94" cy="70" r="4" fill="#2B2140"/>' + eye(74, 62, 3) +
    '<ellipse cx="34" cy="80" rx="8" ry="5" fill="#5E4232"/><ellipse cx="62" cy="82" rx="8" ry="5" fill="#5E4232"/>';

  P.belka = sh + '<path d="M54 84 C90 90 98 54 84 30 C76 16 60 18 62 32 C64 46 78 52 72 66 C68 74 58 76 54 84Z" fill="#E07B2E"/><path d="M84 30 C78 22 68 22 66 30 C72 36 80 36 84 30Z" fill="#F5A35E"/>' +
    '<path d="M24 88 C20 66 30 52 46 52 C60 52 66 66 62 88Z" fill="#E8893A"/><path d="M34 88 C34 74 38 68 44 68 C50 68 54 74 52 88Z" fill="#FFE6CC"/>' +
    '<path d="M24 22 L26 36 L34 30Z M48 22 L46 36 L38 30Z" fill="#E8893A"/><circle cx="36" cy="42" r="15" fill="#E8893A"/>' + eye(30, 40, 2.8) + eye(42, 40, 2.8) + '<circle cx="36" cy="47" r="2" fill="#4A2E25"/>' +
    '<path d="M40 70 C48 68 52 74 48 78 C44 80 40 76 40 70Z" fill="#8B5A3C"/>';

  P.grib = sh + '<path d="M38 56 C36 70 36 82 40 90 H60 C64 82 64 70 62 56Z" fill="#F6EBD9"/>' +
    '<path d="M10 58 C10 30 30 14 50 14 C70 14 90 30 90 58 C70 62 30 62 10 58Z" fill="#B5582E"/><ellipse cx="34" cy="34" rx="8" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 34 34)"/>';

  P.kniga = sh + '<path d="M50 24 C40 18 22 16 10 20 V82 C22 78 40 80 50 86 C60 80 78 78 90 82 V20 C78 16 60 18 50 24Z" fill="#fff" stroke="#5B6CFF" stroke-width="3"/>' +
    '<path d="M50 24 V86" stroke="#5B6CFF" stroke-width="3"/><path d="M18 34 h22 M18 44 h22 M18 54 h18 M60 34 h22 M60 44 h22 M60 54 h16" stroke="#B9C2FF" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M70 12 V40 L76 34 L82 40 V12Z" fill="#FF6B8B"/>';

  P.klyuch = '<circle cx="30" cy="50" r="18" fill="none" stroke="#F2B233" stroke-width="9"/><path d="M46 50 H90 M78 50 V64 M88 50 V60" stroke="#F2B233" stroke-width="9" stroke-linecap="round"/><circle cx="30" cy="50" r="6" fill="#FFE07A"/>';

  P.sunduk = sh + '<rect x="12" y="44" width="76" height="44" rx="6" fill="#B9773F"/><path d="M12 48 C12 26 88 26 88 48Z" fill="#C9884C"/>' +
    '<path d="M12 46 H88 M24 30 V88 M76 30 V88" stroke="#7A4A2A" stroke-width="5"/><rect x="42" y="42" width="16" height="18" rx="3" fill="#FFD166" stroke="#C9952A" stroke-width="2"/><circle cx="50" cy="51" r="3" fill="#7A4A2A"/>';

  P.raketa = '<path d="M50 6 C66 18 72 40 68 64 H32 C28 40 34 18 50 6Z" fill="#F4F6FB" stroke="#C9D3EE" stroke-width="2"/><circle cx="50" cy="34" r="9" fill="#5B6CFF" stroke="#fff" stroke-width="3"/>' +
    '<path d="M32 50 L18 70 L32 66Z M68 50 L82 70 L68 66Z" fill="#E8574A"/><path d="M38 64 H62 L58 74 H42Z" fill="#9AA6CC"/><path d="M42 76 C42 88 50 96 50 96 C50 96 58 88 58 76Z" fill="#FFB547"/><path d="M46 76 C46 84 50 90 50 90 C50 90 54 84 54 76Z" fill="#FFE07A"/>';

  P.mayak = '<path d="M0 86 q12 -6 25 0 t25 0 t25 0 t25 0 V100 H0Z" fill="#5DB8E8"/><path d="M36 86 L42 30 H58 L64 86Z" fill="#fff"/>' +
    '<path d="M38 70 L62 70 L63 80 L37 80Z M40 48 H60 L61 58 H39Z" fill="#E8574A"/><rect x="38" y="20" width="24" height="12" rx="3" fill="#2B3A78"/><rect x="42" y="22" width="16" height="8" fill="#FFE27A"/>' +
    '<path d="M36 20 L50 8 L64 20Z" fill="#E8574A"/><path d="M58 24 L96 12 V36Z M42 24 L4 12 V36Z" fill="#FFE27A" opacity=".45"/>';

  P.derevo = sh + '<rect x="44" y="56" width="12" height="36" rx="3" fill="#8B5A3C"/><circle cx="50" cy="38" r="26" fill="#4DB35E"/><circle cx="32" cy="50" r="16" fill="#3F9E4D"/><circle cx="68" cy="50" r="16" fill="#3F9E4D"/><circle cx="42" cy="28" r="8" fill="#6CCB6B"/>';

  P.snegovik = sh + '<circle cx="50" cy="72" r="22" fill="#fff" stroke="#D5E3F0" stroke-width="2"/><circle cx="50" cy="38" r="16" fill="#fff" stroke="#D5E3F0" stroke-width="2"/>' +
    eye(44, 34, 2.4) + eye(56, 34, 2.4) + '<path d="M50 40 L64 43 L50 45Z" fill="#FF8A1F"/><path d="M36 22 H64 L60 6 H40Z" fill="#E8574A"/><rect x="34" y="20" width="32" height="5" rx="2" fill="#C9433A"/>' +
    '<circle cx="50" cy="66" r="2.4" fill="#2B2140"/><circle cx="50" cy="76" r="2.4" fill="#2B2140"/><path d="M30 64 L12 52 M70 64 L88 52" stroke="#8B5A3C" stroke-width="3" stroke-linecap="round"/>';

  P.zont = '<path d="M50 16 C26 16 8 32 8 52 C14 46 22 46 28 52 C34 46 42 46 50 52 C58 46 66 46 72 52 C78 46 86 46 92 52 C92 32 74 16 50 16Z" fill="#7C6FE0"/>' +
    '<path d="M50 16 C40 26 36 40 36 50 M50 16 C60 26 64 40 64 50" stroke="#6A5ED0" stroke-width="2" fill="none"/><path d="M50 12 V80 C50 88 38 88 38 80" stroke="#4A3B5C" stroke-width="4" fill="none" stroke-linecap="round"/>';

  P.solnce = '<circle cx="50" cy="50" r="22" fill="#FFC531"/><g stroke="#FFC531" stroke-width="6" stroke-linecap="round"><path d="M50 6 V18 M50 82 V94 M6 50 H18 M82 50 H94 M19 19 L27 27 M73 73 L81 81 M19 81 L27 73 M73 27 L81 19"/></g>' +
    eye(42, 46, 2.6) + eye(58, 46, 2.6) + '<path d="M42 56 q8 7 16 0" stroke="#C9771E" stroke-width="2.6" fill="none" stroke-linecap="round"/>';

  P.dozhd = '<path d="M22 56 C8 56 6 40 16 36 C16 24 30 18 38 24 C44 12 64 12 70 24 C82 22 92 32 86 44 C94 48 90 56 82 56Z" fill="#9FB3CC"/>' +
    '<path d="M28 66 l-4 10 M44 64 l-4 10 M60 66 l-4 10 M76 64 l-4 10 M36 82 l-4 10 M68 82 l-4 10" stroke="#3D86E8" stroke-width="4" stroke-linecap="round"/>';

  P.semya = '<rect x="0" y="62" width="100" height="38" fill="#9C6B4E"/><rect x="0" y="62" width="100" height="6" fill="#7A4F38"/><ellipse cx="50" cy="80" rx="8" ry="5.5" fill="#E8C27A" stroke="#B88E44" stroke-width="2"/>';
  P.rostok = '<rect x="0" y="62" width="100" height="38" fill="#9C6B4E"/><rect x="0" y="62" width="100" height="6" fill="#7A4F38"/><path d="M50 64 V38" stroke="#3F9E4D" stroke-width="4"/><path d="M50 46 C40 36 30 38 28 44 C36 50 44 50 50 46Z M50 40 C58 30 70 32 72 38 C64 44 56 44 50 40Z" fill="#5DBB55"/>';
  P.cvetok = '<rect x="0" y="62" width="100" height="38" fill="#9C6B4E"/><rect x="0" y="62" width="100" height="6" fill="#7A4F38"/><path d="M50 64 V30" stroke="#3F9E4D" stroke-width="4"/><path d="M50 52 C40 44 30 46 28 52 C36 58 44 58 50 52Z" fill="#5DBB55"/>' +
    '<g fill="#FF7AA2"><circle cx="50" cy="14" r="9"/><circle cx="64" cy="24" r="9"/><circle cx="58" cy="40" r="9"/><circle cx="42" cy="40" r="9"/><circle cx="36" cy="24" r="9"/></g><circle cx="50" cy="28" r="8" fill="#FFD166"/>';
  P.yaico = sh + '<path d="M50 14 C66 14 78 40 78 60 C78 78 66 90 50 90 C34 90 22 78 22 60 C22 40 34 14 50 14Z" fill="#FFF6E6" stroke="#E8D5B5" stroke-width="2"/><ellipse cx="38" cy="46" rx="5" ry="10" fill="#fff"/>';
  P.treshchina = sh + '<path d="M50 14 C66 14 78 40 78 60 C78 78 66 90 50 90 C34 90 22 78 22 60 C22 40 34 14 50 14Z" fill="#FFF6E6" stroke="#E8D5B5" stroke-width="2"/><path d="M26 52 L36 46 L42 56 L52 44 L58 54 L66 46 L74 52" stroke="#8B6A3C" stroke-width="2.6" fill="none"/>' +
    '<path d="M44 40 q6 -6 12 0" stroke="#FFC531" stroke-width="3" fill="none"/>';
  P.cyplenok = sh + '<path d="M24 74 C22 82 30 90 50 90 C70 90 78 82 76 74 L68 80 L60 72 L50 80 L40 72 L32 80Z" fill="#FFF6E6" stroke="#E8D5B5" stroke-width="2"/>' +
    '<circle cx="50" cy="52" r="24" fill="#FFD93D"/><path d="M46 28 C44 20 52 18 52 26" stroke="#F2B800" stroke-width="3" fill="none"/>' + eye(42, 48, 3) + eye(58, 48, 3) + '<path d="M46 56 L54 56 L50 62Z" fill="#FF8A1F"/>';
  P.gusenica = sh + '<g fill="#7BCB4A"><circle cx="20" cy="70" r="11"/><circle cx="36" cy="66" r="12"/><circle cx="52" cy="66" r="12"/><circle cx="68" cy="68" r="12"/></g><circle cx="82" cy="60" r="13" fill="#9ADB5E"/>' + eye(84, 58, 2.6) +
    '<path d="M80 48 L76 38 M86 48 L90 38" stroke="#4E8B2E" stroke-width="2.4" stroke-linecap="round"/><path d="M80 66 q4 3 8 0" stroke="#4E8B2E" stroke-width="2" fill="none"/>';
  P.kokon = '<path d="M50 4 V18" stroke="#7A5A3C" stroke-width="3"/><path d="M10 6 H90" stroke="#8B5A3C" stroke-width="6" stroke-linecap="round"/><path d="M50 18 C64 22 68 46 64 68 C60 86 54 92 50 92 C46 92 40 86 36 68 C32 46 36 22 50 18Z" fill="#C9B07A"/>' +
    '<path d="M38 36 q12 6 24 0 M36 52 q14 6 28 0 M38 68 q12 6 24 0" stroke="#A88E58" stroke-width="2.4" fill="none"/>';
  P.babochka = '<path d="M50 30 C36 6 6 10 10 34 C12 48 30 52 48 48Z M50 30 C64 6 94 10 90 34 C88 48 70 52 52 48Z" fill="#7C6FE0"/><path d="M48 50 C30 52 16 64 22 78 C28 88 42 80 48 64Z M52 50 C70 52 84 64 78 78 C72 88 58 80 52 64Z" fill="#FF7AA2"/>' +
    '<circle cx="26" cy="30" r="6" fill="#FFD166"/><circle cx="74" cy="30" r="6" fill="#FFD166"/><rect x="47" y="26" width="6" height="50" rx="3" fill="#3B2A55"/><path d="M48 28 C44 18 40 14 36 12 M52 28 C56 18 60 14 64 12" stroke="#3B2A55" stroke-width="2" fill="none"/>';
  P.lupa = '<circle cx="42" cy="42" r="26" fill="#CFF3FF" stroke="#2B3A78" stroke-width="7"/><path d="M60 60 L88 88" stroke="#8B5A3C" stroke-width="11" stroke-linecap="round"/><path d="M30 30 q8 -8 18 -6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>';
  P.kompas = '<circle cx="50" cy="50" r="40" fill="#FFF6E6" stroke="#B9773F" stroke-width="7"/><path d="M50 18 L58 50 L50 82 L42 50Z" fill="#E8574A"/><path d="M50 50 L58 50 L50 82 L42 50Z" fill="#5B6C8F"/><circle cx="50" cy="50" r="5" fill="#2B2140"/>' +
    '<text x="50" y="16" font-size="10" text-anchor="middle" font-family="Montserrat" font-weight="800" fill="#7A4A2A">С</text>';
  P.medved = sh + '<circle cx="28" cy="26" r="11" fill="#8B5A3C"/><circle cx="72" cy="26" r="11" fill="#8B5A3C"/><circle cx="28" cy="26" r="5" fill="#C9884C"/><circle cx="72" cy="26" r="5" fill="#C9884C"/>' +
    '<path d="M18 90 C16 66 30 58 50 58 C70 58 84 66 82 90Z" fill="#8B5A3C"/><circle cx="50" cy="42" r="26" fill="#9C6B4E"/><ellipse cx="50" cy="52" rx="12" ry="9" fill="#E8C49A"/>' + eye(40, 38, 3) + eye(60, 38, 3) + '<ellipse cx="50" cy="48" rx="4" ry="3" fill="#2B2140"/>';
  P.volk = sh + '<path d="M22 12 L30 38 L42 26Z M70 12 L62 38 L50 26Z" fill="#8C97AE"/><path d="M46 22 C66 22 76 36 74 50 C72 64 60 70 46 70 C32 70 20 64 18 50 C16 36 26 22 46 22Z" fill="#A8B3C9"/>' +
    '<path d="M46 44 C38 44 28 52 26 56 C32 66 42 68 46 68 C50 68 60 66 66 56 C64 52 54 44 46 44Z" fill="#EEF1F7"/>' + eye(38, 40, 3) + eye(54, 40, 3) + '<ellipse cx="46" cy="52" rx="4" ry="3" fill="#2B2140"/><path d="M24 90 C22 76 32 68 46 68 C60 68 70 76 68 90Z" fill="#A8B3C9"/>';
  P.ptica = '<path d="M20 56 C20 38 36 30 50 32 C62 34 70 42 72 52 L92 46 L80 60 C76 74 62 80 48 80 C32 80 20 70 20 56Z" fill="#3D9CE8"/><path d="M34 58 C44 50 58 54 62 64 C52 70 40 68 34 58Z" fill="#2A7FC9"/>' +
    '<circle cx="34" cy="42" r="14" fill="#3D9CE8"/><path d="M20 42 L10 46 L20 48Z" fill="#FFB547"/>' + eye(32, 40, 2.8) + '<path d="M40 80 L38 90 M50 80 L52 90" stroke="#FFB547" stroke-width="3" stroke-linecap="round"/>';
  P.karandash = '<g transform="rotate(-35 50 50)"><rect x="40" y="10" width="20" height="60" fill="#FFC531"/><rect x="40" y="10" width="7" height="60" fill="#FFD966"/><rect x="40" y="4" width="20" height="10" rx="3" fill="#FF8FAE"/><rect x="40" y="13" width="20" height="4" fill="#B9C2D6"/><path d="M40 70 L50 92 L60 70Z" fill="#F3D6B1"/><path d="M46 84 L50 92 L54 84Z" fill="#3B2A55"/></g>';
  P.chasy = '<circle cx="50" cy="52" r="38" fill="#fff" stroke="#5B6CFF" stroke-width="7"/><path d="M50 52 V28 M50 52 L66 60" stroke="#2B2140" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="52" r="4" fill="#E8574A"/>' +
    '<g fill="#5B6CFF"><circle cx="50" cy="20" r="3"/><circle cx="82" cy="52" r="3"/><circle cx="50" cy="84" r="3"/><circle cx="18" cy="52" r="3"/></g>';

  /* правила безопасности и поведения */
  var laptopMini = '<rect x="22" y="22" width="56" height="38" rx="4" fill="#2B3A78"/><rect x="26" y="26" width="48" height="30" rx="2" fill="#7FD1FF"/><path d="M14 64 H86 L80 72 H20Z" fill="#9AA6CC"/><rect x="14" y="60" width="72" height="5" rx="2" fill="#C9D3EE"/>';
  P.r_drink = laptopMini + '<path d="M66 40 h18 l-3 22 h-12z" fill="#fff" stroke="#9AA6CC" stroke-width="2"/><path d="M67 46 h16 l-2 16 h-12z" fill="#8B5A3C"/><path d="M70 62 C66 70 58 70 52 66 C48 64 44 68 48 72 C56 76 70 74 74 66Z" fill="#8B5A3C" opacity=".85"/>';
  P.r_food = laptopMini + '<path d="M58 70 C58 58 92 58 92 70Z" fill="#E8B05A"/><rect x="58" y="70" width="34" height="6" rx="2" fill="#4DB35E"/><rect x="58" y="76" width="34" height="5" rx="2" fill="#E8574A"/><path d="M58 81 H92 C92 88 58 88 58 81Z" fill="#E8B05A"/><circle cx="48" cy="80" r="1.6" fill="#E8B05A"/><circle cx="52" cy="84" r="1.2" fill="#E8B05A"/>';
  P.r_wires = '<path d="M6 70 C30 70 30 40 54 40" stroke="#4A4A5A" stroke-width="5" fill="none"/><rect x="52" y="32" width="18" height="16" rx="3" fill="#E8EBF2" stroke="#9AA6CC" stroke-width="2"/><path d="M70 36 h10 M70 44 h10" stroke="#9AA6CC" stroke-width="3"/>' +
    '<rect x="82" y="26" width="14" height="28" rx="3" fill="#fff" stroke="#9AA6CC" stroke-width="2"/><path d="M40 6 L28 30 H40 L30 54 L56 22 H44 L52 6Z" fill="#FFC531" stroke="#F2A900" stroke-width="2"/>' +
    '<path d="M36 84 C40 72 52 72 56 84" stroke="#FFC9A3" stroke-width="9" fill="none" stroke-linecap="round"/>';
  P.r_hit = '<rect x="8" y="58" width="84" height="26" rx="4" fill="#C9D3EE"/><g fill="#fff">' + (function () { var s = ''; for (var i = 0; i < 8; i++) { s += '<rect x="' + (12 + i * 10) + '" y="62" width="8" height="8" rx="1.5"/><rect x="' + (12 + i * 10) + '" y="72" width="8" height="8" rx="1.5"/>'; } return s; })() + '</g>' +
    '<path d="M34 50 C30 36 34 24 46 22 L64 22 C72 22 74 30 70 34 L68 50Z" fill="#FFC9A3" stroke="#E8A27A" stroke-width="2"/><path d="M44 30 h22 M44 38 h22" stroke="#E8A27A" stroke-width="2"/>' +
    '<path d="M18 40 L26 46 M14 54 L24 54 M82 40 L74 46 M86 54 L76 54" stroke="#E8574A" stroke-width="4" stroke-linecap="round"/>';
  P.r_buttons = laptopMini + '<circle cx="80" cy="24" r="12" fill="#FFD166" stroke="#F2A900" stroke-width="2"/><text x="80" y="30" font-size="16" text-anchor="middle" font-family="Montserrat" font-weight="900" fill="#7A4A2A">?</text><circle cx="72" cy="63" r="3" fill="#E8574A"/>';
  P.r_settings = laptopMini + '<g transform="translate(50 41)"><circle r="9" fill="none" stroke="#2B3A78" stroke-width="5"/><g stroke="#2B3A78" stroke-width="5" stroke-linecap="round"><path d="M0 -14 V-11 M0 14 V11 M-14 0 H-11 M14 0 H11 M-10 -10 l2 2 M10 10 l-2 -2 M-10 10 l2 -2 M10 -10 l-2 2"/></g></g>';
  P.r_close = laptopMini + '<rect x="62" y="26" width="12" height="9" rx="2" fill="#E8574A"/><path d="M65 28 l6 5 M71 28 l-6 5" stroke="#fff" stroke-width="2"/><path d="M76 40 L70 30 L82 34Z" fill="#fff" stroke="#2B2140" stroke-width="1.6"/>';
  P.r_posture = '<rect x="58" y="56" width="40" height="5" rx="2" fill="#B9773F"/><rect x="92" y="61" width="5" height="32" fill="#9A5F2E"/>' + '<rect x="64" y="42" width="26" height="14" rx="2" fill="#2B3A78"/><rect x="62" y="54" width="30" height="3" fill="#9AA6CC"/>' +
    '<rect x="14" y="62" width="30" height="5" rx="2" fill="#7C6FE0"/><rect x="16" y="67" width="4" height="26" fill="#6A5ED0"/><rect x="38" y="67" width="4" height="26" fill="#6A5ED0"/><rect x="12" y="30" width="5" height="36" rx="2" fill="#7C6FE0"/>' +
    '<path d="M24 62 V34" stroke="#3D86E8" stroke-width="12" stroke-linecap="round"/><circle cx="25" cy="20" r="10" fill="#FFD3B6"/><path d="M15 18 C15 8 35 8 35 18 C30 12 20 12 15 18Z" fill="#7A4A2B"/>' +
    '<path d="M28 40 L50 50 L60 52" stroke="#FFD3B6" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M26 64 H42 V90" stroke="#4A4A6A" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<path d="M6 30 L6 60" stroke="#3FBF7F" stroke-width="3" stroke-dasharray="3 3"/>';
  P.r_teacher = '<path d="M36 92 V64 C36 56 30 50 30 44 L30 18 C30 12 38 12 38 18 V40 V10 C38 4 46 4 46 10 V40 V8 C46 2 54 2 54 8 V40 V12 C54 6 62 6 62 12 V44 V26 C62 20 70 20 70 26 V62 C70 76 64 84 60 92Z" fill="#FFC9A3" stroke="#E8A27A" stroke-width="2"/>' +
    '<path d="M80 18 l4 -8 M86 28 l8 -4 M82 40 l8 2" stroke="#FFC531" stroke-width="4" stroke-linecap="round"/>';
  P.r_gentle = '<rect x="10" y="60" width="80" height="26" rx="4" fill="#C9D3EE"/><g fill="#fff">' + (function () { var s = ''; for (var i = 0; i < 7; i++) { s += '<rect x="' + (14 + i * 11) + '" y="64" width="9" height="8" rx="1.5"/><rect x="' + (14 + i * 11) + '" y="74" width="9" height="8" rx="1.5"/>'; } return s; })() + '</g>' +
    '<rect x="47" y="64" width="9" height="8" rx="1.5" fill="#3FBF7F"/><path d="M52 62 V30 C52 24 60 24 60 30 V46 C64 42 70 44 70 50 V56 C70 62 64 66 58 66 H52" fill="#FFC9A3" stroke="#E8A27A" stroke-width="2"/>' +
    '<path d="M40 30 c-4 -4 -10 -2 -10 3 c0 5 10 10 10 10 c0 0 10 -5 10 -10 c0 -5 -6 -7 -10 -3Z" fill="#FF7AA2"/>';
  P.r_break = '<circle cx="50" cy="16" r="10" fill="#FFD3B6"/><path d="M40 14 C40 4 60 4 60 14 C55 8 45 8 40 14Z" fill="#7A4A2B"/><path d="M50 26 V62" stroke="#FF8A1F" stroke-width="13" stroke-linecap="round"/>' +
    '<path d="M46 32 L24 10 M54 32 L76 10" stroke="#FFD3B6" stroke-width="6" stroke-linecap="round"/><path d="M46 62 L38 92 M54 62 L62 92" stroke="#4A4A6A" stroke-width="8" stroke-linecap="round"/>' +
    '<path d="M14 40 q4 -6 8 0 M78 40 q4 -6 8 0" stroke="#3FBF7F" stroke-width="3" fill="none"/>';
  P.r_clean = '<path d="M30 30 H70 V40 H30Z" fill="#9AA6CC"/><path d="M60 30 V22 H80 V28" stroke="#9AA6CC" stroke-width="5" fill="none"/><path d="M78 30 v8 M74 40 v6 M80 44 v6" stroke="#3D9CE8" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M26 60 C26 50 44 46 50 52 C56 46 74 50 74 60 C74 74 60 80 50 80 C40 80 26 74 26 60Z" fill="#FFC9A3" stroke="#E8A27A" stroke-width="2"/>' +
    '<circle cx="34" cy="48" r="5" fill="#fff" stroke="#BFE6FF"/><circle cx="66" cy="46" r="6" fill="#fff" stroke="#BFE6FF"/><circle cx="56" cy="40" r="3.5" fill="#fff" stroke="#BFE6FF"/>';

  ART.pic = function (key) { return P[key] ? sv(P[key]) : sv('<rect x="10" y="10" width="80" height="80" rx="12" fill="#eee"/><text x="50" y="58" font-size="14" text-anchor="middle">' + key + '</text>'); };
  ART.hasPic = function (key) { return !!P[key]; };
  ART.picKeys = function () { return Object.keys(P); };
  ART.addPic = function (k, inner, name) { P[k] = inner; if (name) { ART.picName = ART.picName || {}; ART.picName[k] = name; } };

  /* Подписи картинок (для отчёта и проверки соответствия) */
  ART.picName = {
    kot: 'кот', kit: 'кит', dom: 'дом', mak: 'мак', som: 'сом', ryba: 'рыба', luk: 'лук', sok: 'сок', rak: 'рак', syr: 'сыр', lisa: 'лиса', luna: 'луна',
    ruka: 'рука', noty: 'ноты', mylo: 'мыло', lama: 'лама', limon: 'лимон', kukla: 'кукла', lodka: 'лодка', stol: 'стол', slon: 'слон', tort: 'торт',
    krot: 'крот', most: 'мост', sani: 'сани', mama: 'мама', arbuz: 'арбуз', oblako: 'облако', utka: 'утка', igla: 'иголка', zayac: 'заяц',
    yabloko: 'яблоко', grusha: 'груша', banan: 'банан', mashina: 'машина', myach: 'мяч', korzina: 'корзина', podarok: 'подарок', zvezda: 'звезда',
    yozh: 'ёж', belka: 'белка', grib: 'гриб', kniga: 'книга', klyuch: 'ключ', sunduk: 'сундук', raketa: 'ракета', mayak: 'маяк', derevo: 'дерево',
    snegovik: 'снеговик', zont: 'зонт', solnce: 'солнце', dozhd: 'дождь', semya: 'семечко', rostok: 'росток', cvetok: 'цветок', yaico: 'яйцо',
    treshchina: 'яйцо треснуло', cyplenok: 'цыплёнок', gusenica: 'гусеница', kokon: 'кокон', babochka: 'бабочка', lupa: 'лупа', kompas: 'компас',
    medved: 'медведь', volk: 'волк', ptica: 'птица', karandash: 'карандаш', chasy: 'часы'
  };

  /* Геометрические фигуры для логических заданий: форма + узор (не только цвет) */
  ART.shape = function (type, color, opts) {
    opts = opts || {};
    var c = color || '#5B6CFF', s = '', st = ' stroke="#2B2140" stroke-width="3" stroke-linejoin="round"';
    var fill = opts.empty ? 'none' : c;
    var dot = opts.dot ? '<circle cx="50" cy="56" r="7" fill="#2B2140"/>' : '';
    switch (type) {
      case 'circle': s = '<circle cx="50" cy="52" r="34" fill="' + fill + '"' + st + '/>'; break;
      case 'square': s = '<rect x="18" y="20" width="64" height="64" rx="6" fill="' + fill + '"' + st + '/>'; break;
      case 'triangle': s = '<path d="M50 14 L88 84 H12Z" fill="' + fill + '"' + st + '/>'; break;
      case 'star': s = '<path d="M50 10 L61 38 L91 40 L68 59 L76 89 L50 72 L24 89 L32 59 L9 40 L39 38Z" fill="' + fill + '"' + st + '/>'; break;
      case 'heart': s = '<path d="M50 86 C20 64 10 46 14 32 C18 18 38 14 50 30 C62 14 82 18 86 32 C90 46 80 64 50 86Z" fill="' + fill + '"' + st + '/>'; break;
      case 'diamond': s = '<path d="M50 10 L86 50 L50 90 L14 50Z" fill="' + fill + '"' + st + '/>'; break;
      case 'moon': s = '<path d="M62 12 C38 14 20 32 20 52 C20 74 40 90 64 88 C46 80 38 66 38 50 C38 34 48 20 62 12Z" fill="' + fill + '"' + st + '/>'; break;
      case 'hex': s = '<path d="M30 16 H70 L90 52 L70 88 H30 L10 52Z" fill="' + fill + '"' + st + '/>'; break;
      case 'arrowU': s = '<path d="M50 12 L84 48 H62 V88 H38 V48 H16Z" fill="' + fill + '"' + st + '/>'; break;
      case 'arrowR': s = '<path d="M88 50 L52 84 V62 H12 V38 H52 V16Z" fill="' + fill + '"' + st + '/>'; break;
      case 'arrowD': s = '<path d="M50 88 L16 52 H38 V12 H62 V52 H84Z" fill="' + fill + '"' + st + '/>'; break;
      case 'arrowL': s = '<path d="M12 50 L48 16 V38 H88 V62 H48 V84Z" fill="' + fill + '"' + st + '/>'; break;
      case 'dots': s = ''; for (var i = 0; i < (opts.n || 1); i++) { s += '<circle cx="' + (opts.pos[i][0]) + '" cy="' + (opts.pos[i][1]) + '" r="9" fill="' + c + '" stroke="#2B2140" stroke-width="2.5"/>'; } break;
    }
    return sv(s + dot);
  };
  ART.diceFace = function (n) {
    var P6 = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] };
    var s = '<rect x="8" y="8" width="84" height="84" rx="16" fill="#fff" stroke="#2B2140" stroke-width="3"/>';
    (P6[n] || []).forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#2B2140"/>'; });
    return sv(s);
  };
})();
