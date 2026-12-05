/* Игровые механики. Каждая функция Q.T.<тип>(m, ctx) строит задание внутри ctx.root. */
(function () {
  'use strict';
  var P = window.PROGRAM, ART = window.ART, Q = window.Q, u = Q.u, T = Q.T = Q.T || {};
  var el = u.el, $ = u.$, $$ = u.$$, esc = u.esc, shuffle = u.shuffle;
  var TICK = '<span class="tick">' + ART.icon('check') + '</span>';

  /* ---------- общие помощники ---------- */
  function optHtml(o) {
    if (o == null) return '';
    if (typeof o !== 'object') return esc(o);
    if (o.pic) return ART.pic(o.pic) + (o.cap ? '<div class="cap">' + esc(o.cap) + '</div>' : '');
    if (o.shape) return ART.shape(o.shape, o.color, o);
    if (o.dice) return ART.diceFace(o.dice);
    if (o.icon) return ART.icon(o.icon);
    if (o.html) return o.html;
    return esc(o.t);
  }
  function optVal(o) { return (o && typeof o === 'object') ? (o.v != null ? o.v : (o.t != null ? o.t : (o.pic ? (ART.picName[o.pic] || o.pic) : (o.shape || o.dice || o.icon || '')))) : o; }
  function optKind(o, m) {
    if (m && m.kind) return m.kind;
    if (o && typeof o === 'object') { if (o.kind) return o.kind; if (o.pic) return o.cap ? 'pic cap' : 'pic'; if (o.shape || o.dice) return 'shape'; if (o.icon) return 'icon'; o = o.t; }
    var s = String(o);
    if (s.length === 1) return /\d/.test(s) ? 'num' : 'letter';
    if (/^\d+$/.test(s)) return 'num';
    if (/^[\d\s+\-−×·:=]+$/.test(s) && s.length <= 12) return 'word';
    if (/^[А-ЯЁ]{2,3}$/.test(s)) return 'syl';
    if (s.length <= 14 && s.indexOf(' ') < 0) return 'word';
    return 'text';
  }
  function fontCls(o) { return (o && typeof o === 'object' && o.font) ? 'font-' + o.font : ''; }
  Q.optHtml = optHtml; Q.optVal = optVal;

  function sampleEl(sm, m) {
    var box = el('<div class="col"></div>');
    [].concat(sm).forEach(function (s) {
      if (!s) return;
      if (s.letter) box.appendChild(el('<div class="sample"><div class="bigletter ' + (s.font ? 'font-' + s.font : '') + '">' + esc(s.letter) + '</div></div>'));
      else if (s.pic) box.appendChild(el('<div class="sample"><div class="bigpic">' + ART.pic(s.pic) + '</div></div>'));
      else if (s.pics) box.appendChild(el('<div class="sample">' + s.pics.map(function (p) { return '<div class="bigpic" style="width:200px;height:200px">' + ART.pic(p) + '</div>'; }).join('') + '</div>'));
      else if (s.word) box.appendChild(el('<div class="sample"><div class="bigword">' + esc(s.word) + '</div></div>'));
      else if (s.text) box.appendChild(el('<div class="sample"><div class="bigtext">' + s.text + '</div></div>'));
      else if (s.seq) {
        var r = el('<div class="seq"></div>');
        s.seq.forEach(function (it, i) { var q = (i === s.q) || it === '?'; r.appendChild(el('<div class="cell' + (q ? ' q' : '') + (typeof it === 'string' && it.length > 2 ? ' wide' : '') + '">' + (q ? '?' : optHtml(it)) + '</div>')); });
        box.appendChild(r);
      } else if (s.grid) {
        var g = el('<div class="grid3"></div>');
        s.grid.forEach(function (it, i) { var q = i === s.q; g.appendChild(el('<div class="cell' + (q ? ' q' : '') + '">' + (q ? '?' : optHtml(it)) + '</div>')); });
        box.appendChild(g);
      } else if (s.listen) {
        var b = el('<button class="btn blue big">' + ART.icon('ear') + 'Послушай</button>');
        b.onclick = function () { Q.SFX.play('tick'); Q.Voice.say(s.listen); };
        box.appendChild(b);
      } else if (s.html) box.appendChild(el('<div>' + s.html + '</div>'));
    });
    return box;
  }
  Q.sampleEl = sampleEl;

  /* ---------- перетаскивание мышью ---------- */
  function draggable(item, opts) {
    item.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || item.classList.contains('used')) return;
      e.preventDefault();
      var start = Q.toStage(e.clientX, e.clientY), moved = false, ghost = null, holder = null, r = Q.rectIn(item), over = null;
      var offX = start.x - r.x, offY = start.y - r.y;
      function hit(p) { var ts = opts.targets(); for (var i = 0; i < ts.length; i++) { var q = Q.rectIn(ts[i]); if (p.x >= q.x && p.x <= q.x + q.w && p.y >= q.y && p.y <= q.y + q.h) return ts[i]; } return null; }
      function move(ev) {
        var p = Q.toStage(ev.clientX, ev.clientY);
        if (!moved && Math.abs(p.x - start.x) + Math.abs(p.y - start.y) > 10) {
          moved = true;
          holder = el('<div class="' + item.parentNode.className + '" style="position:absolute;left:0;top:0;width:0;height:0;min-height:0;padding:0;margin:0;overflow:visible;z-index:120;pointer-events:none;display:block;border:0;background:none"></div>');
          ghost = item.cloneNode(true); ghost.classList.add('drag-ghost'); ghost.classList.remove('sel');
          ghost.style.width = r.w + 'px'; ghost.style.height = r.h + 'px'; ghost.style.margin = 0;
          holder.appendChild(ghost); Q.stage().appendChild(holder); item.classList.add('dragging');
        }
        if (moved) {
          ghost.style.left = (p.x - offX) + 'px'; ghost.style.top = (p.y - offY) + 'px';
          var t = hit(p); if (t !== over) { if (over) over.classList.remove('over'); if (t) t.classList.add('over'); over = t; }
        }
      }
      function up(ev) {
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
        if (!moved) { if (opts.onClick) opts.onClick(); return; }
        if (holder) holder.remove(); item.classList.remove('dragging'); if (over) over.classList.remove('over');
        var t = hit(Q.toStage(ev.clientX, ev.clientY));
        if (opts.onDrop) opts.onDrop(t);
      }
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
    });
  }
  Q.draggable = draggable;

  /* ================= ВЫБОР ОДНОГО ОТВЕТА ================= */
  T.choice = function (m, ctx) {
    var box = ctx.root;
    if (m.sample) box.appendChild(sampleEl(m.sample, m));
    var ans = m.a, opts = m.options.map(function (o, i) { return { o: o, i: i }; });
    if (m.adapt) {
      var max = ctx.level === 1 ? 3 : ctx.level === 2 ? 4 : 99;
      if (opts.length > max) { var wr = shuffle(opts.filter(function (x) { return x.i !== ans; })).slice(0, max - 1); opts = opts.filter(function (x) { return x.i === ans || wr.indexOf(x) >= 0; }); }
    }
    if (!m.keepOrder) opts = shuffle(opts);
    var row = el('<div class="opts"></div>');
    if (m.optsStyle) row.setAttribute('style', m.optsStyle);
    var btns = [];
    opts.forEach(function (x) {
      var hp = (x.o && x.o.hpic) ? '<span class="hpic">' + ART.pic(x.o.hpic) + '</span>' : '';
      var b = el('<button class="opt ' + optKind(x.o, m) + ' ' + fontCls(x.o) + (m.wide ? ' wide' : '') + '">' + optHtml(x.o) + TICK + hp + '</button>');
      b._i = x.i; btns.push(b);
      b.onclick = function () {
        if (m.diag) { b.classList.add('sel'); submitDiagnostic(x.i === ans); return; }
        if (x.i === ans) { b.classList.add('right'); btns.forEach(function (z) { if (z !== b) z.classList.add('dim'); }); if (m.clue != null && m.clueNow) ctx.clue(m.clue); ctx.ok(b, m.okMsg); }
        else { ctx.bad(b, (m.why && m.why[x.i]) || null, optVal(x.o)); if (m.dimWrong !== false) setTimeout(function () { b.classList.add('dim'); }, 550); }
      };
      row.appendChild(b);
    });
    box.appendChild(row);
    if (m.diag) {
      var dn = el('<button class="btn ghost" style="height:70px;font-size:26px">Не знаю</button>');
      dn.onclick = function () { submitDiagnostic(false); };
      box.appendChild(dn);
    }
    function submitDiagnostic(correct) {
      btns.forEach(function (button) { button.disabled = true; });
      dn.disabled = true;
      ctx.diag(correct, String(optVal(m.options[ans])));
    }
    ctx.setHint(function (lv) {
      row.classList.add('showpics');
      var live = btns.filter(function (b) { return b._i !== ans && !b.classList.contains('dim'); });
      if (lv < 2 && live.length > 1) live[0].classList.add('dim');
      else btns.forEach(function (b) { if (b._i === ans) b.classList.add('hinted'); });
    });
  };

  /* ================= ВЫБОР НЕСКОЛЬКИХ ================= */
  T.multi = function (m, ctx) {
    var box = ctx.root;
    if (m.sample) box.appendChild(sampleEl(m.sample, m));
    var ans = m.a, opts = m.options.map(function (o, i) { return { o: o, i: i }; });
    if (!m.keepOrder) opts = shuffle(opts);
    var row = el('<div class="opts"></div>'); if (m.optsStyle) row.setAttribute('style', m.optsStyle);
    var btns = [];
    opts.forEach(function (x) {
      var b = el('<button class="opt ' + optKind(x.o, m) + ' ' + fontCls(x.o) + '">' + optHtml(x.o) + TICK + '</button>');
      b._i = x.i; btns.push(b);
      b.onclick = function () { if (b.classList.contains('right')) return; b.classList.toggle('sel'); Q.SFX.play('tick'); };
      row.appendChild(b);
    });
    box.appendChild(row);
    var chk = el('<button class="btn green">' + ART.icon('check') + 'Проверить</button>');
    chk.onclick = function () {
      var sel = btns.filter(function (b) { return b.classList.contains('sel'); });
      var extra = sel.filter(function (b) { return ans.indexOf(b._i) < 0; });
      var missing = btns.filter(function (b) { return ans.indexOf(b._i) >= 0 && !b.classList.contains('sel') && !b.classList.contains('right'); });
      sel.forEach(function (b) { if (ans.indexOf(b._i) >= 0) { b.classList.remove('sel'); b.classList.add('right'); } });
      if (!extra.length && !missing.length) { btns.forEach(function (b) { if (!b.classList.contains('right')) b.classList.add('dim'); }); ctx.ok(chk); return; }
      if (extra.length) { extra.forEach(function (b) { b.classList.remove('sel'); b.classList.remove('wrongtry'); void b.offsetWidth; b.classList.add('wrongtry'); }); ctx.bad(null, m.extraMsg || 'Есть лишний ответ. Посмотри ещё раз!', extra.map(function (b) { return optVal(m.options[b._i]); }).join('+')); }
      else ctx.bad(null, (m.missMsg || 'Верно, но найди ещё!') + ' Осталось: ' + missing.length + '.', 'не всё');
    };
    box.appendChild(chk);
    ctx.setHint(function () { var mi = btns.filter(function (b) { return ans.indexOf(b._i) >= 0 && !b.classList.contains('right'); }); if (mi[0]) mi[0].classList.add('hinted'); });
  };

  /* ================= СОРТИРОВКА (перетаскивание в группы) ================= */
  T.sort = function (m, ctx) {
    var box = ctx.root;
    var items = shuffle(m.items.map(function (o, i) { return { o: o, i: i }; }));
    var hasPic = m.items.some(function (o) { return o.pic; });
    var longT = m.items.some(function (o) { return o.t && o.t.length > 14; });
    var wordy = !hasPic && !longT && m.items.some(function (o) { return String(o.t).length > 3; });
    var tiles = el('<div class="tiles' + (hasPic ? ' pics' : '') + (wordy ? ' words' : '') + '"></div>');
    var bins = el('<div class="bins"></div>');
    var binEls = m.bins.map(function (b, bi) {
      var e = el('<div class="bin"><div class="bh">' + (b.pic ? '<span class="bi">' + ART.pic(b.pic) + '</span>' : b.icon ? '<span class="bi" style="color:' + (b.color || '#5B6CFF') + '">' + ART.icon(b.icon) + '</span>' : '') + esc(b.t) + '</div><div class="bitems"></div></div>');
      e._b = bi; bins.appendChild(e); return e;
    });
    var selected = null, left = items.length;
    function place(tile, bin) {
      if (!bin) return;
      var it = tile._it;
      if (it.o.b === bin._b) {
        tile.classList.add('used'); tile.classList.remove('sel'); selected = null;
        var mini = el('<div class="mini' + (it.o.pic ? '' : ' txt') + '">' + optHtml(it.o) + '</div>');
        if (!it.o.pic && String(it.o.t).length <= 3) mini.classList.remove('txt');
        $('.bitems', bin).appendChild(mini);
        left--;
        if (left === 0) ctx.ok(bin); else ctx.partial(mini);
      } else {
        tile.classList.remove('sel'); selected = null;
        ctx.bad(tile, (m.why && m.why[it.i]) || null, optVal(it.o) + '→' + m.bins[bin._b].t);
      }
    }
    items.forEach(function (it) {
      var t = el('<div class="tile' + (!it.o.pic && longT ? ' txt' : '') + ' ' + fontCls(it.o) + '">' + optHtml(it.o) + '</div>');
      t._it = it;
      draggable(t, {
        targets: function () { return binEls; },
        onDrop: function (b) { place(t, b); },
        onClick: function () { $$('.tile', tiles).forEach(function (x) { x.classList.remove('sel'); }); t.classList.add('sel'); selected = t; Q.SFX.play('tick'); if (it.o.say) Q.Voice.say(it.o.say); }
      });
      tiles.appendChild(t);
    });
    binEls.forEach(function (b) { b.onclick = function () { if (selected) place(selected, b); }; });
    box.appendChild(tiles); box.appendChild(bins);
    ctx.setHint(function () {
      var t = $$('.tile', tiles).filter(function (x) { return !x.classList.contains('used'); })[0]; if (!t) return;
      t.classList.add('hinted'); var b = binEls[t._it.o.b]; b.classList.add('over'); setTimeout(function () { b.classList.remove('over'); }, 1800);
    });
  };

  /* ================= СОЕДИНЕНИЕ ПАР ================= */
  T.match = function (m, ctx) {
    var box = ctx.root;
    var pairs = m.pairs.map(function (p, i) { return { l: p[0], r: p[1], i: i }; });
    var lefts = m.keepLeft ? pairs : shuffle(pairs), rights = shuffle(pairs);
    var wrap = el('<div class="match' + (pairs.length > 4 ? ' many' : '') + '"><svg class="lines"></svg><div class="mcol left"></div><div class="mcol right"></div></div>');
    var svg = $('svg', wrap), L = $('.left', wrap), Rr = $('.right', wrap);
    var sel = null, left = pairs.length;
    function mk(o, side, i) {
      var txt = (typeof o === 'string' && o.length > 6) || (o && o.t && o.t.length > 6);
      var e = el('<button class="mi' + (txt ? ' txt' : '') + ' ' + fontCls(o) + '">' + optHtml(o) + '<span class="knob"></span></button>');
      e._i = i; e._s = side;
      e.onclick = function () {
        if (e.classList.contains('ok')) return;
        Q.SFX.play('tick');
        if (o && o.say) Q.Voice.say(o.say);
        if (!sel || sel._s === side) { if (sel) sel.classList.remove('sel'); sel = e; e.classList.add('sel'); return; }
        var a = sel, b = e; sel = null; a.classList.remove('sel');
        if (a._i === b._i) {
          a.classList.add('ok'); b.classList.add('ok'); line(a._s === 'l' ? a : b, a._s === 'l' ? b : a);
          left--; if (left === 0) ctx.ok(b); else ctx.partial(b);
        } else {
          [a, b].forEach(function (x) { x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); });
          var lv = a._s === 'l' ? a : b, rv = a._s === 'l' ? b : a;
          ctx.bad(null, null, optVal(pairs[lv._i].l) + '—' + optVal(pairs[rv._i].r));
        }
      };
      return e;
    }
    function line(a, b) {
      var w = Q.rectIn(wrap), ra = Q.rectIn(a), rb = Q.rectIn(b);
      var x1 = ra.x + ra.w - w.x, y1 = ra.y + ra.h / 2 - w.y, x2 = rb.x - w.x, y2 = rb.y + rb.h / 2 - w.y;
      svg.insertAdjacentHTML('beforeend', '<path d="M' + x1 + ' ' + y1 + ' C' + (x1 + 80) + ' ' + y1 + ' ' + (x2 - 80) + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" stroke="#22B07D" stroke-width="7" fill="none" stroke-linecap="round"/>');
    }
    lefts.forEach(function (p) { L.appendChild(mk(p.l, 'l', p.i)); });
    rights.forEach(function (p) { Rr.appendChild(mk(p.r, 'r', p.i)); });
    box.appendChild(wrap);
    ctx.setHint(function () {
      var a = $$('.mi', L).filter(function (x) { return !x.classList.contains('ok'); })[0]; if (!a) return;
      a.classList.add('hinted'); $$('.mi', Rr).forEach(function (x) { if (x._i === a._i) x.classList.add('hinted'); });
    });
  };

  /* ================= СБОРКА (буквы, слоги, слова, порядок) ================= */
  T.build = function (m, ctx) {
    var box = ctx.root;
    if (m.sample) box.appendChild(sampleEl(m.sample, m));
    var target = m.target.slice();
    var extra = (m.extra || []).slice();
    if (m.adapt && ctx.level === 1) extra = extra.slice(0, Math.min(1, extra.length));
    if (m.adapt && ctx.level === 2) extra = extra.slice(0, Math.min(2, extra.length));
    var pieces = target.map(function (v, i) { return { v: v, k: 't' + i }; }).concat(extra.map(function (v, i) { return { v: v, k: 'e' + i }; }));
    var kind = m.kind || (target.every(function (v) { return typeof v === 'object' && v.pic; }) ? 'pics' : target.some(function (v) { return String(optVal(v)).length > 14; }) ? 'vertical' : target.some(function (v) { return String(optVal(v)).length > 3; }) ? 'words' : '');
    var slots = el('<div class="slots ' + kind + '"></div>');
    var tiles = el('<div class="tiles ' + kind + '"></div>');
    var slotEls = target.map(function (v, i) { var s = el('<div class="slot" data-n="' + (i + 1) + '"></div>'); s._i = i; s._tile = null; slots.appendChild(s); return s; });
    var order = shuffle(pieces);
    if (m.noShuffle) order = pieces;
    else { var guard = 0; while (guard++ < 10 && order.length > 1 && order.every(function (p, i) { return p === pieces[i]; })) order = shuffle(pieces); }
    var tileEls = order.map(function (p) {
      var t = el('<div class="tile ' + fontCls(p.v) + '">' + optHtml(p.v) + '</div>'); t._p = p;
      draggable(t, {
        targets: function () { return slotEls.concat([slots]); },
        onDrop: function (s) { if (!s) return; if (s === slots) s = slotEls.filter(function (x) { return !x._tile; })[0]; if (s) put(t, s); },
        onClick: function () { var s = slotEls.filter(function (x) { return !x._tile; })[0]; if (s) put(t, s); }
      });
      tiles.appendChild(t); return t;
    });
    function put(t, s) {
      if (s._tile) unput(s);
      s._tile = t; t.classList.add('used'); s.classList.add('filled'); s.innerHTML = optHtml(t._p.v);
      Q.SFX.play('tick');
      if (t._p.v && t._p.v.say) Q.Voice.say(t._p.v.say);
      else if (m.speakPieces) Q.Voice.say(String(optVal(t._p.v)).toLowerCase());
      if (slotEls.every(function (x) { return x._tile; })) Q.later(check, 350);
    }
    function unput(s) { if (!s._tile || s.classList.contains('ok')) return; s._tile.classList.remove('used'); s._tile = null; s.classList.remove('filled'); s.innerHTML = ''; }
    slotEls.forEach(function (s) { s.onclick = function () { unput(s); Q.SFX.play('tick'); }; });
    function eq(a, b) { return u.norm(optVal(a)) === u.norm(optVal(b)); }
    function check() {
      var bad = [];
      slotEls.forEach(function (s, i) { if (eq(s._tile._p.v, target[i])) s.classList.add('ok'); else bad.push(s); });
      if (!bad.length) { if (m.after) Q.Voice.say(m.after); ctx.ok(slots, m.okMsg); return; }
      var got = slotEls.map(function (s) { return optVal(s._tile._p.v); }).join(m.joiner != null ? m.joiner : '');
      bad.forEach(function (s) { s.classList.remove('bad'); void s.offsetWidth; s.classList.add('bad'); });
      Q.later(function () { bad.forEach(function (s) { s.classList.remove('bad'); unput(s); }); }, 700);
      ctx.bad(null, m.badMsg || null, got);
    }
    if (kind === 'vertical') {
      var vr = el('<div class="row" style="align-items:flex-start;gap:22px;width:100%"></div>');
      tiles.style.flex = '1'; slots.style.flex = '1';
      vr.appendChild(tiles); vr.appendChild(slots); box.appendChild(vr);
    } else { box.appendChild(slots); box.appendChild(tiles); }
    ctx.setHint(function () {
      var s = slotEls.filter(function (x) { return !x.classList.contains('ok'); })[0]; if (!s) return;
      if (s._tile) unput(s);
      var t = tileEls.filter(function (x) { return !x.classList.contains('used') && eq(x._p.v, target[s._i]); })[0];
      if (t) { t.classList.add('hinted'); s.classList.add('target'); setTimeout(function () { s.classList.remove('target'); }, 2000); }
    });
  };
  T.order = function (m, ctx) { m = Object.assign({}, m); m.extra = m.extra || []; T.build(m, ctx); };

  /* ================= ЗАПОЛНЕНИЕ ПРОПУСКОВ ================= */
  T.fill = function (m, ctx) {
    var box = ctx.root;
    if (m.sample) box.appendChild(sampleEl(m.sample, m));
    var line = el('<div class="fillline"></div>');
    var gaps = [];
    m.parts.forEach(function (p) {
      if (typeof p === 'object') { var g = el('<span class="fgap">&nbsp;</span>'); g._k = p.g; g._v = null; gaps.push(g); line.appendChild(g); }
      else line.appendChild(document.createTextNode(p));
    });
    if (m.lineStyle) line.setAttribute('style', m.lineStyle);
    var tiles = el('<div class="tiles words"></div>');
    var opts = m.noShuffle ? m.options.slice() : shuffle(m.options);
    var tEls = opts.map(function (o) {
      var t = el('<div class="tile">' + esc(o) + '</div>'); t._v = o;
      draggable(t, { targets: function () { return gaps; }, onDrop: function (g) { if (g) put(t, g); }, onClick: function () { var g = gaps.filter(function (x) { return !x._v; })[0]; if (g) put(t, g); } });
      tiles.appendChild(t); return t;
    });
    function put(t, g) {
      if (g.classList.contains('ok')) return;
      if (g._t) { g._t.classList.remove('used'); }
      g._v = t._v; g._t = t; t.classList.add('used'); g.textContent = t._v; Q.SFX.play('tick');
      if (gaps.every(function (x) { return x._v; })) Q.later(check, 300);
    }
    gaps.forEach(function (g) { g.onclick = function () { if (g.classList.contains('ok') || !g._t) return; g._t.classList.remove('used'); g._t = null; g._v = null; g.innerHTML = '&nbsp;'; }; });
    function check() {
      var bad = [];
      gaps.forEach(function (g) { if (u.norm(g._v) === u.norm(m.answers[g._k])) g.classList.add('ok'); else bad.push(g); });
      if (!bad.length) { ctx.ok(line); return; }
      var wv = bad.map(function (g) { return g._v; }).join(', ');
      bad.forEach(function (g) { g.classList.remove('bad'); void g.offsetWidth; g.classList.add('bad'); });
      Q.later(function () { bad.forEach(function (g) { g.classList.remove('bad'); if (g._t) g._t.classList.remove('used'); g._t = null; g._v = null; g.innerHTML = '&nbsp;'; }); }, 650);
      ctx.bad(null, m.badMsg || null, wv);
    }
    box.appendChild(line); box.appendChild(tiles);
    ctx.setHint(function () {
      var g = gaps.filter(function (x) { return !x.classList.contains('ok'); })[0]; if (!g) return;
      g.classList.add('target'); tEls.forEach(function (t) { if (!t.classList.contains('used') && u.norm(t._v) === u.norm(m.answers[g._k])) t.classList.add('hinted'); });
    });
  };

  /* ================= ВЫБОР ЧАСТИ ТЕКСТА ================= */
  function splitSentences(t) { return (t.match(/[^.!?…]+[.!?…]+["»]?\s*/g) || [t]).map(function (s) { return s.trim(); }).filter(Boolean); }
  Q.splitSentences = splitSentences;
  T.pick = function (m, ctx) {
    var box = ctx.root;
    var toks = m.tokens || (m.unit === 'word' ? m.textSrc.split(/\s+/) : splitSentences(m.textSrc || (m.passage ? P.passages[m.passage].text.replace(/\n/g, ' ') : '')));
    var ans = [].concat(m.a), need = m.count || ans.length, found = 0;
    var pt = el('<div class="ptext"></div>');
    if (m.ptStyle) pt.setAttribute('style', m.ptStyle);
    var tEls = toks.map(function (t, i) {
      var s = el('<span class="tk">' + esc(t) + '</span>'); s._i = i;
      s.onclick = function () {
        if (s.classList.contains('ok')) return;
        if (ans.indexOf(i) >= 0) { s.classList.add('ok'); found++; if (found >= need) { tEls.forEach(function (x) { x.style.pointerEvents = 'none'; }); ctx.ok(s); } else ctx.partial(s); }
        else { s.classList.remove('bad'); void s.offsetWidth; s.classList.add('bad'); ctx.bad(null, (m.why && m.why[i]) || null, t.slice(0, 40)); }
      };
      pt.appendChild(s); pt.appendChild(document.createTextNode(' '));
      return s;
    });
    box.appendChild(pt);
    if (m.after) box.appendChild(sampleEl(m.after, m));
    ctx.setHint(function () { var t = tEls.filter(function (x) { return ans.indexOf(x._i) >= 0 && !x.classList.contains('ok'); })[0]; if (t) t.classList.add('hinted'); });
  };

  /* ================= ГРАНИЦЫ ПРЕДЛОЖЕНИЙ ================= */
  T.bounds = function (m, ctx) {
    var box = ctx.root;
    var words = m.words, ends = m.ends;
    var pt = el('<div class="ptext" style="font-size:34px"></div>');
    var gEls = [];
    words.forEach(function (w, i) {
      pt.appendChild(el('<span>' + esc(w) + '</span>'));
      if (i < words.length - 1) { var g = el('<span class="gap"></span>'); g._i = i; g.onclick = function () { if (g.classList.contains('ok')) return; g.classList.toggle('sel'); Q.SFX.play('tick'); }; gEls.push(g); pt.appendChild(g); }
      else pt.appendChild(el('<span>.</span>'));
    });
    box.appendChild(pt);
    var chk = el('<button class="btn green">' + ART.icon('check') + 'Проверить</button>');
    chk.onclick = function () {
      var sel = gEls.filter(function (g) { return g.classList.contains('sel'); }).map(function (g) { return g._i; });
      var extra = sel.filter(function (i) { return ends.indexOf(i) < 0; }), miss = ends.filter(function (i) { return sel.indexOf(i) < 0; });
      gEls.forEach(function (g) { if (ends.indexOf(g._i) >= 0 && sel.indexOf(g._i) >= 0) { g.classList.remove('sel'); g.classList.add('ok'); } });
      if (!extra.length && !miss.length) { pt.innerHTML = m.final; ctx.ok(chk); return; }
      gEls.forEach(function (g) { if (extra.indexOf(g._i) >= 0) { g.classList.remove('sel'); g.classList.add('bad'); setTimeout(function () { g.classList.remove('bad'); }, 500); } });
      ctx.bad(null, extra.length ? 'Здесь мысль ещё не закончилась. Прочитай ещё раз.' : 'Найди ещё одну границу! Осталось: ' + miss.length + '.', extra.length ? 'лишняя граница' : 'не все границы');
    };
    box.appendChild(chk);
    ctx.setHint(function () { var g = gEls.filter(function (x) { return ends.indexOf(x._i) >= 0 && !x.classList.contains('ok'); })[0]; if (g) { g.classList.add('sel'); } });
  };

  /* ================= КЛАВИАТУРА ================= */
  var KB = [
    [['Й', 'KeyQ', 'Q'], ['Ц', 'KeyW', 'W'], ['У', 'KeyE', 'E'], ['К', 'KeyR', 'R'], ['Е', 'KeyT', 'T'], ['Н', 'KeyY', 'Y'], ['Г', 'KeyU', 'U'], ['Ш', 'KeyI', 'I'], ['Щ', 'KeyO', 'O'], ['З', 'KeyP', 'P'], ['Х', 'BracketLeft', '['], ['Ъ', 'BracketRight', ']'], ['⌫', 'Backspace', '', 'wide']],
    [['Ф', 'KeyA', 'A'], ['Ы', 'KeyS', 'S'], ['В', 'KeyD', 'D'], ['А', 'KeyF', 'F'], ['П', 'KeyG', 'G'], ['Р', 'KeyH', 'H'], ['О', 'KeyJ', 'J'], ['Л', 'KeyK', 'K'], ['Д', 'KeyL', 'L'], ['Ж', 'Semicolon', ';'], ['Э', 'Quote', "'"], ['Enter', 'Enter', '', 'wide']],
    [['Я', 'KeyZ', 'Z'], ['Ч', 'KeyX', 'X'], ['С', 'KeyC', 'C'], ['М', 'KeyV', 'V'], ['И', 'KeyB', 'B'], ['Т', 'KeyN', 'N'], ['Ь', 'KeyM', 'M'], ['Б', 'Comma', ','], ['Ю', 'Period', '.']],
    [['Пробел', 'Space', '', 'space']]
  ];
  var DIG = [['1', 'Digit1'], ['2', 'Digit2'], ['3', 'Digit3'], ['4', 'Digit4'], ['5', 'Digit5'], ['6', 'Digit6'], ['7', 'Digit7'], ['8', 'Digit8'], ['9', 'Digit9'], ['0', 'Digit0']];
  var CODE2RU = {}; KB.forEach(function (r) { r.forEach(function (k) { if (k[0].length === 1) CODE2RU[k[1]] = k[0]; }); }); CODE2RU.Backquote = 'Ё';
  DIG.forEach(function (d) { CODE2RU[d[1]] = d[0]; });
  CODE2RU.Numpad0 = '0'; for (var nn = 1; nn <= 9; nn++) CODE2RU['Numpad' + nn] = String(nn);
  function keyChar(e) {
    if (e.code && CODE2RU[e.code]) return CODE2RU[e.code];
    if (e.key && e.key.length === 1) return e.key.toUpperCase();
    return null;
  }
  Q.keyChar = keyChar;
  function kbdEl(opts) {
    opts = opts || {};
    var k = el('<div class="kbd' + (opts.small ? ' small' : '') + '"></div>');
    var rows = KB.slice(); if (opts.digits) rows = [DIG.map(function (d) { return [d[0], d[1], '']; })].concat(rows);
    rows.forEach(function (r) {
      var re = el('<div class="kr"></div>');
      r.forEach(function (key) { var b = el('<div class="k ' + (key[3] || '') + '" data-code="' + key[1] + '">' + (key[2] ? '<small>' + esc(key[2]) + '</small>' : '') + esc(key[0]) + '</div>'); re.appendChild(b); });
      k.appendChild(re);
    });
    return k;
  }
  function kbdFlash(k, code, cls) { var b = $('.k[data-code="' + code + '"]', k); if (!b) return; b.classList.add(cls || 'press'); setTimeout(function () { b.classList.remove(cls || 'press'); }, 260); }
  function kbdHl(k, code, on) { $$('.k.hl', k).forEach(function (x) { x.classList.remove('hl'); }); if (on !== false && code) { var b = $('.k[data-code="' + code + '"]', k); if (b) b.classList.add('hl'); } }
  function codeOf(ch) { if (ch === ' ') return 'Space'; for (var c in CODE2RU) if (CODE2RU[c] === ch && c.indexOf('Numpad') < 0) return c; return null; }

  T.keypress = function (m, ctx) {
    var box = ctx.root;
    var code = m.code || codeOf(m.key);
    var kr = el('<div class="kprow"></div>');
    if (m.key && m.key.length === 1) kr.appendChild(el('<div class="sample"><div class="bigletter">' + esc(m.key) + '</div></div>'));
    var k = kbdEl({ digits: m.digits }); kr.appendChild(k); box.appendChild(kr);
    if (m.show) kbdHl(k, code);
    ctx.onKey(function (e) {
      if (e.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].indexOf(e.key) >= 0) return;
      e.preventDefault();
      var c = e.code || '';
      if (c === code || (code === 'Enter' && c === 'NumpadEnter')) { kbdFlash(k, code, 'press'); ctx.onKey(null); ctx.ok($('.k[data-code="' + code + '"]', k)); return; }
      kbdFlash(k, c, 'press');
      var ch = keyChar(e) || e.key;
      ctx.bad(null, (ch && ch.length === 1 ? 'Это «' + ch + '». ' : 'Это другая клавиша. ') + (m.hint || 'Найди нужную клавишу!'), ch);
    });
    ctx.setHint(function () { kbdHl(k, code); });
  };

  T.type = function (m, ctx) {
    var box = ctx.root;
    var answers = [].concat(m.answer).map(function (a) { return u.norm(a); });
    var target = answers[0];
    var boxes = m.boxes !== false && !m.free;
    var longAns = !m.free && target.length > 6;
    var trow = el('<div class="typerow' + ((longAns || m.free) ? ' col' : '') + '"></div>');
    if (m.sample) trow.appendChild(sampleEl(m.sample, m));
    var val = (m.initial || '').toUpperCase();
    var tb = el('<div class="typebox' + (boxes ? '' : ' free') + (longAns ? ' smallch' : '') + '"></div>');
    trow.appendChild(tb); box.appendChild(trow);
    var k = null;
    if (m.kbd !== false) { k = kbdEl({ small: true, digits: m.digits }); box.appendChild(k); }
    var doneBtn = null;
    if (!boxes) {
      doneBtn = el('<button class="btn green">' + ART.icon('check') + 'Готово (Enter)</button>');
      doneBtn.onclick = function () { check(); };
      var drow = el('<div class="typerow"></div>'); tb.parentNode.replaceChild(drow, tb); drow.appendChild(tb); drow.appendChild(doneBtn);
    }
    var maxLen = m.maxLen || (boxes ? target.length : 40);
    function render() {
      if (boxes) {
        var h = ''; for (var i = 0; i < target.length; i++) { var c = val[i] || ''; h += '<div class="ch' + (i === val.length ? ' cur' : '') + '">' + esc(c) + '</div>'; }
        tb.innerHTML = h;
      } else tb.innerHTML = esc(val) + '<span class="caret"></span>';
      if (k && R_hint >= 1) { var nx = target[commonPrefix()]; kbdHl(k, nx ? codeOf(nx) : (val.length > target.length || u.norm(val) !== target ? 'Backspace' : 'Enter')); }
    }
    var R_hint = m.showKeys ? 1 : 0;
    function commonPrefix() { var i = 0; while (i < val.length && val[i] === target[i]) i++; return i; }
    function check() {
      var v = u.norm(val);
      if (answers.indexOf(v) >= 0) { ctx.onKey(null); if (boxes) $$('.ch', tb).forEach(function (x) { x.classList.add('ok'); }); ctx.ok(tb); return; }
      if (!v) { ctx.bad(null, 'Сначала напечатай ответ.', ''); return; }
      ctx.bad(tb, m.badMsg || null, val);
      if (boxes) { val = val.slice(0, commonPrefix()); render(); }
    }
    ctx.onKey(function (e) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); val = val.slice(0, -1); if (k) kbdFlash(k, 'Backspace'); render(); Q.SFX.play('tick'); if (m.expectBackspace && u.norm(val) === target) Q.later(check, 300); return; }
      if (e.key === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (k) kbdFlash(k, 'Enter'); check(); return; }
      if (e.code === 'Space') { e.preventDefault(); if (!boxes && val.length < maxLen) { val += ' '; render(); } if (k) kbdFlash(k, 'Space'); return; }
      var ch = keyChar(e); if (!ch) return;
      e.preventDefault();
      if (m.digits && !/\d/.test(ch) && m.onlyDigits) return;
      if (val.length >= maxLen) { ctx.bad(tb, m.fullMsg || 'Букв уже достаточно. Лишнюю можно стереть клавишей ⌫ (Backspace).', val + ch); return; }
      val += ch; if (k) kbdFlash(k, e.code); Q.SFX.play('tick'); render();
      if (boxes && val.length === target.length) Q.later(check, 350);
    });
    render();
    ctx.setHint(function () { R_hint = 1; render(); });
  };

  /* ================= ЗНАКОМСТВО С КОМПЬЮТЕРОМ ================= */
  function field(ctx, h) { var f = el('<div class="playfield"' + (h ? ' style="height:' + h + 'px"' : '') + '></div>'); ctx.root.classList.add('free'); ctx.root.appendChild(f); return f; }
  T.hover = function (m, ctx) {
    var f = field(ctx), n = m.count || 5, got = 0;
    var cnt = el('<div class="counter" style="position:absolute;left:20px;top:16px"></div>'); f.appendChild(cnt);
    function drawCnt() { var h = ''; for (var i = 0; i < n; i++) h += '<span class="c' + (i < got ? ' on' : '') + '">' + ART.icon('star') + '</span>'; cnt.innerHTML = h; }
    function spawn() {
      var s = el('<div class="hoverstar">' + ART.pic('zvezda') + '</div>');
      s.style.left = (80 + Math.random() * 1250) + 'px'; s.style.top = (70 + Math.random() * 330) + 'px';
      s.addEventListener('pointerenter', function () {
        if (s._got) return; s._got = true; got++; drawCnt(); Q.SFX.play('star'); Q.sparkle(s); s.remove();
        if (got >= n) ctx.ok(null); else { ctx.partial(null, false); Q.later(spawn, 300); }
      });
      f.appendChild(s);
    }
    drawCnt(); spawn();
    ctx.setHint(function () { var s = $('.hoverstar', f); if (s) s.style.animation = 'pulse 1s infinite'; });
  };
  T.bigbutton = function (m, ctx) {
    var f = field(ctx), size = m.size || 240;
    var b = el('<button class="bigbtn" style="width:' + size + 'px;height:' + size + 'px;font-size:' + (size / 6) + 'px">НАЖМИ</button>');
    var pos = m.pos || [50, 50];
    b.style.left = 'calc(' + pos[0] + '% - ' + size / 2 + 'px)'; b.style.top = 'calc(' + pos[1] + '% - ' + size / 2 + 'px)';
    b.onclick = function () { Q.confetti(30); ctx.ok(b); };
    f.appendChild(b);
    f.addEventListener('pointerdown', function (e) { if (e.target === f) ctx.bad(null, 'Почти! Наведи стрелочку прямо на красную кнопку и нажми.', 'мимо'); });
    ctx.setHint(function () { b.style.animation = 'pulse 1s infinite'; });
  };
  T.hunt = function (m, ctx) {
    var f = field(ctx);
    var spots = shuffle([[8, 52], [28, 30], [48, 56], [68, 28], [84, 54], [36, 70], [60, 72]]);
    var all = [m.target].concat(m.decoys || []);
    all.forEach(function (key, i) {
      var sp = spots[i];
      var o = el('<div class="obj" data-k="' + key + '" style="left:' + sp[0] + '%;top:' + sp[1] + '%;width:150px;height:150px;margin:-75px 0 0 -75px;cursor:pointer">' + ART.pic(key) + '</div>');
      o.onclick = function () { if (key === m.target) { o.style.transform = 'scale(1.2)'; ctx.ok(o); } else ctx.bad(o, 'Это ' + (ART.picName[key] || '') + '. А нам нужен ' + (ART.picName[m.target] || '') + '!', ART.picName[key]); };
      f.appendChild(o);
      if (i === 0 || i % 2 === 0) { // куст частично закрывает
        var bush = el('<div class="obj" style="left:' + sp[0] + '%;top:' + sp[1] + '%;width:220px;height:130px;margin:-10px 0 0 -110px;pointer-events:none"><svg viewBox="0 0 220 130"><ellipse cx="60" cy="80" rx="60" ry="50" fill="#3FA95E"/><ellipse cx="160" cy="80" rx="60" ry="50" fill="#3FA95E"/><ellipse cx="110" cy="60" rx="70" ry="55" fill="#4DB35E"/><circle cx="80" cy="50" r="10" fill="#6CCB6B"/><circle cx="150" cy="60" r="8" fill="#FF7AA2"/></svg></div>');
        f.appendChild(bush);
      }
    });
    ctx.setHint(function () { $$('.obj', f)[0].style.animation = 'pulse 1s infinite'; });
  };
  T.dbl = function (m, ctx) {
    var f = field(ctx);
    var o = el('<div class="obj" style="left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;cursor:pointer">' + ART.pic(m.obj || 'podarok') + '</div>');
    var t = null, clicks = 0;
    o.addEventListener('click', function () {
      clicks++;
      clearTimeout(t);
      t = setTimeout(function () { if (clicks === 1 && !o._open) { o.style.animation = 'none'; void o.offsetWidth; o.style.animation = 'wiggle .5s'; ctx.bad(null, 'Это одно нажатие. Нажми два раза быстро-быстро: тук-тук!', 'один щелчок'); } clicks = 0; }, 420);
    });
    o.addEventListener('dblclick', function () { if (o._open) return; o._open = true; clearTimeout(t); clicks = 0; o.innerHTML = ART.pic(m.inside || 'zvezda'); o.style.animation = 'pop .5s'; Q.confetti(25); ctx.ok(o); });
    f.appendChild(o);
    ctx.setHint(function () { o.style.animation = 'pulse 1s infinite'; });
  };
  T.dragtrain = function (m, ctx) {
    var f = field(ctx);
    var basket = el('<div class="obj" style="right:8%;top:30%;width:300px;height:300px">' + ART.pic(m.target || 'korzina') + '</div>');
    f.appendChild(basket);
    var items = m.items || ['yabloko', 'yabloko', 'yabloko'], left = items.length;
    var tray = el('<div class="tiles pics" style="position:absolute;left:6%;top:24%;width:560px;justify-content:flex-start"></div>');
    f.appendChild(tray);
    items.forEach(function (k) {
      var t = el('<div class="tile">' + ART.pic(k) + '</div>');
      draggable(t, {
        targets: function () { return [basket]; },
        onDrop: function (b) { if (b) { t.classList.add('used'); left--; Q.sparkle(basket, 8); if (left === 0) ctx.ok(basket); else ctx.partial(basket, 'Есть! Ещё ' + left + '.'); } else ctx.bad(null, 'Тяни до самой корзинки и только там отпусти кнопку.', 'не донёс'); },
        onClick: function () { Q.react('bad', 'Нажми на картинку и <b>не отпускай</b>. Тяни к корзине, а там отпусти.'); }
      });
      tray.appendChild(t);
    });
    ctx.setHint(function () { basket.style.animation = 'pulse 1s infinite'; });
  };

  /* зоны на картинке (ноутбук, мышь) */
  T.hotspot = function (m, ctx) {
    var box = ctx.root;
    var img = m.img === 'mouse' ? ART.mouseBig(m.hlMouse) : ART.laptopBig();
    var w = m.img === 'mouse' ? 300 : 700, h = m.img === 'mouse' ? 420 : 595;
    var holder = el('<div style="position:relative;width:' + w + 'px;height:' + h + 'px">' + img + '</div>');
    holder.firstChild.style.width = '100%'; holder.firstChild.style.height = '100%';
    var seen = {}, need = m.spots.length;
    m.spots.forEach(function (s) {
      var hs = el('<div class="hotspot" style="left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;height:' + s.h + '%"><span class="hl">' + esc(s.label) + '</span></div>');
      hs.onclick = function () {
        if (m.explore) {
          hs.classList.add('found'); Q.Voice.say(s.say || s.label); Q.SFX.play('pop');
          if (!seen[s.id]) { seen[s.id] = 1; need--; if (need === 0) ctx.next(); }
          return;
        }
        if (s.id === m.a) { hs.classList.add('found'); ctx.ok(hs); }
        else ctx.bad(hs, 'Это ' + s.label.toLowerCase() + '. ' + (m.hint || ''), s.label);
      };
      hs._id = s.id;
      holder.appendChild(hs);
    });
    box.appendChild(holder);
    ctx.setHint(function () { $$('.hotspot', holder).forEach(function (x) { if (x._id === m.a || (m.explore && !seen[x._id])) x.classList.add('hinted'); }); });
  };

  /* ================= ИНФОРМАЦИОННЫЕ ЭКРАНЫ ================= */
  function illus(ill) {
    if (!ill) return '';
    if (ill === 'laptop') return '<div class="ill wide">' + ART.laptopBig() + '</div>';
    if (ill === 'mouse') return '<div class="ill">' + ART.mouseBig(true) + '</div>';
    if (ill.indexOf('char:') === 0) { var p = ill.split(':'); return '<div class="ill char">' + ART.char(p[1], p[2] || 'happy') + '</div>'; }
    if (ill === 'kbd') return '';
    return '<div class="ill">' + ART.pic(ill) + '</div>';
  }
  T.talk = function (m, ctx) {
    var box = ctx.root;
    var tb = el('<div class="talkbox">' + illus(m.ill) + '</div>');
    if (m.points) {
      var pts = el('<div class="points"></div>');
      m.points.forEach(function (p) { pts.appendChild(el('<div class="pt">' + (p.pic ? '<span class="pi">' + ART.pic(p.pic) + '</span>' : p.icon ? '<span class="pi" style="color:' + (p.color || '#5B6CFF') + '">' + ART.icon(p.icon) + '</span>' : '') + '<span>' + p.t + '</span></div>')); });
      tb.appendChild(pts);
    }
    if (m.letters) {
      var lr = el('<div class="letterrow"></div>');
      m.letters.forEach(function (x) { var c = el('<button class="lcard ' + (x.k || '') + '">' + esc(x.l) + '</button>'); c.onclick = function () { Q.Voice.say(x.say || ('буква ' + Q.letterName(x.l))); }; lr.appendChild(c); });
      tb.appendChild(lr);
    }
    if (m.quest != null) {
      var qb = el('<div class="questbar"></div>');
      P.quest.forEach(function (q, i) { if (i) qb.appendChild(el('<span class="arr"></span>')); qb.appendChild(el('<div class="qs ' + (i < m.quest ? 'done' : i === m.quest ? 'cur' : 'lock') + '" title="' + esc(q.t) + '">' + ART.pic(q.pic) + '<span class="ql">' + esc(q.t) + '</span></div>')); });
      tb.appendChild(qb);
    }
    if (m.html) tb.appendChild(el('<div>' + m.html + '</div>'));
    if (m.kbd) tb.appendChild(kbdEl({ small: true }));
    box.appendChild(tb);
    if (m.kbd && m.hlKeys) { var kk = $('.kbd', tb); m.hlKeys.forEach(function (c) { var b = $('.k[data-code="' + c + '"]', kk); if (b) b.classList.add('hl'); }); }
    ctx.later(function () { ctx.next(m.btn); }, m.wait || 600);
  };
  T.explore = function (m, ctx) {
    var box = ctx.root;
    var row = el('<div class="opts"></div>');
    var need = m.items.length;
    m.items.forEach(function (it) {
      var cls = m.rules ? 'exp-item rule-card' : 'exp-item opt ' + optKind(it, m);
      var inner = m.rules ? ART.pic(it.pic) + '<div class="rc-t">' + esc(it.t) + '</div><span class="badge ' + (it.yes ? 'yes' : 'no') + '">' + ART.icon(it.yes ? 'check' : 'hand') + '</span>' : optHtml(it);
      var b = el('<button class="' + cls + '">' + inner + '<span class="tick">' + ART.icon('check') + '</span></button>');
      b.onclick = function () { Q.SFX.play('pop'); Q.Voice.say(it.say || it.t); if (!b.classList.contains('seen')) { b.classList.add('seen'); need--; if (need === 0) ctx.next(m.btn); } };
      row.appendChild(b);
    });
    box.appendChild(row);
    if (m.skipOk) ctx.later(function () { ctx.next(m.btn); }, 4000);
  };
  T.text = function (m, ctx) {
    var box = ctx.root;
    var pd = P.passages[m.key];
    var pt = el('<div class="ptext" style="max-height:470px;overflow-y:auto;font-size:' + (m.fs || 30) + 'px"><h3 style="margin:0 0 8px;font-family:var(--font-ui);color:#5B6CFF">' + esc(pd.title) + '</h3>' + pd.text.split('\n').map(function (x) { return '<p style="margin:0 0 8px">' + x + '</p>'; }).join('') + '</div>');
    box.appendChild(pt);
    var row = el('<div class="row"></div>');
    var lb = el('<button class="btn white">' + ART.icon('ear') + 'Послушать</button>');
    lb.onclick = function () {
      var R0 = window.Q; var sents = Q.splitSentences(u.stripTags(pd.title + '. ' + pd.text.replace(/\n/g, ' ')));
      var i = 0; ctx.m._listened = true; Q.lessonFlag && Q.lessonFlag('listened');
      (function nx() { if (i < sents.length) Q.Voice.say(sents[i++], nx); })();
    };
    row.appendChild(lb);
    box.appendChild(row);
    ctx.later(function () { ctx.next(m.btn || 'Я прочитал(а)'); }, m.wait || 2500);
  };
  T.demo = function (m, ctx) {
    var box = ctx.root;
    var area = el('<div class="symachine"><div class="track demo-track"></div><div class="result"></div></div>');
    var track = $('.track', area), res = $('.result', area);
    box.appendChild(area);
    function run() {
      track.innerHTML = ''; res.innerHTML = '';
      var cells = m.parts.map(function (p, i) {
        var isV = /^[АОУЫИЭЕЁЮЯ]$/.test(p);
        var c = el('<div class="' + (p.length === 1 ? (isV ? 'vow' : 'cons') : 'cons') + '" style="' + (p.length > 1 ? 'width:auto;padding:0 30px;font-size:110px;color:#2B2140;background:#FFF6DA;border-color:#FFC531' : '') + '">' + esc(p) + '</div>');
        track.appendChild(c); return c;
      });
      var runner = el('<div class="runner">' + ART.char('hedgehog', 'happy') + '</div>');
      track.appendChild(runner);
      var r0 = Q.rectIn(cells[0]), rt = Q.rectIn(track);
      runner.style.left = (r0.x - rt.x + r0.w / 2 - 60) + 'px';
      var i = 0;
      function stepRun() {
        if (i >= cells.length) { res.innerHTML = '<div class="syl">' + m.parts.map(function (p, j) { return '<span class="' + (j % 2 ? 'v' : 'c') + '">' + esc(p) + '</span>'; }).join('') + '</div>'; Q.SFX.play('ok'); Q.Voice.say(m.sayWhole || m.parts.join('').toLowerCase()); return; }
        var rc = Q.rectIn(cells[i]);
        runner.style.left = (rc.x - rt.x + rc.w / 2 - 60) + 'px';
        cells[i].style.transform = 'scale(1.1)';
        Q.Voice.say(m.sayParts ? m.sayParts[i] : m.parts[i].toLowerCase());
        i++; Q.later(stepRun, m.parts[0].length > 1 ? 1300 : 900);
      }
      Q.later(stepRun, 500);
    }
    run();
    var again = el('<button class="btn white">' + ART.icon('refresh') + 'Ещё раз</button>');
    again.onclick = run;
    box.appendChild(again);
    ctx.later(function () { ctx.next(); }, 2400);
  };
  T.symachine = function (m, ctx) {
    var box = ctx.root;
    var consList = m.cons, ci = 0, seen = {}, total = consList.length * m.vows.length;
    var area = el('<div class="symachine"></div>');
    var sw = null;
    if (consList.length > 1) {
      sw = el('<div class="cswitch"></div>');
      consList.forEach(function (c, i) { var b = el('<button class="' + (i === 0 ? 'on' : '') + '">' + c + '</button>'); b.onclick = function () { ci = i; $$('button', sw).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); draw(); Q.Voice.say('буква ' + Q.letterName(c)); }; sw.appendChild(b); });
      area.appendChild(sw);
    }
    var track = el('<div class="track"></div>'), res = el('<div class="result"></div>');
    area.appendChild(track); area.appendChild(res); box.appendChild(area);
    function draw() {
      track.innerHTML = '';
      var c = consList[ci];
      var ce = el('<div class="cons">' + c + '</div>'); track.appendChild(ce);
      var vs = el('<div class="vows"></div>'); track.appendChild(vs);
      var runner = el('<div class="runner">' + ART.char('hedgehog', 'happy') + '</div>'); track.appendChild(runner);
      Q.later(function () { var rc = Q.rectIn(ce), rt = Q.rectIn(track); runner.style.left = (rc.x - rt.x + 25) + 'px'; }, 30);
      m.vows.forEach(function (v) {
        var key = c + v;
        var b = el('<button class="vow' + (seen[key] ? ' seen' : '') + '">' + v + '</button>');
        b.onclick = function () {
          var rv = Q.rectIn(b), rt = Q.rectIn(track);
          runner.style.left = (rv.x - rt.x + 5) + 'px'; Q.SFX.play('whoosh');
          Q.later(function () {
            res.innerHTML = '<div class="syl"><span class="c">' + c + '</span><span class="v">' + v + '</span></div>';
            Q.Voice.say((c + v).toLowerCase());
            if (!seen[key]) { seen[key] = 1; b.classList.add('seen'); if (Object.keys(seen).length >= (m.need || total)) ctx.next(); }
            Q.later(function () { var rc = Q.rectIn($('.cons', track)), rt2 = Q.rectIn(track); runner.style.left = (rc.x - rt2.x + 25) + 'px'; }, 900);
          }, 700);
        };
        vs.appendChild(b);
      });
    }
    draw();
  };
  T.brk = function (m, ctx) {
    var box = ctx.root;
    var moves = m.moves, mi = 0, sec = m.secs || 8;
    var bx = el('<div class="breakbox"><div class="bchar">' + ART.char(P.guide, 'cheer') + '</div><div class="moves"></div><div class="timer"></div></div>');
    var mv = $('.moves', bx), tm = $('.timer', bx);
    moves.forEach(function (t, i) { mv.appendChild(el('<div class="mv"><span class="n">' + (i + 1) + '</span>' + esc(t) + '</div>')); });
    box.appendChild(bx);
    var left = sec;
    function show() { $$('.mv', mv).forEach(function (x, i) { x.classList.toggle('cur', i === mi); }); Q.Voice.say(moves[mi]); left = sec; tm.textContent = left; }
    show();
    Q.every(function () {
      left--; tm.textContent = Math.max(0, left);
      if (left <= 0) { mi++; if (mi >= moves.length) { tm.textContent = '✓'; ctx.next('Продолжаем!'); mi = moves.length - 1; left = 9999; return; } show(); }
    }, 1000);
    ctx.later(function () { if (!document.querySelector('.nextbar')) ctx.next('Продолжаем!'); }, (sec * 2) * 1000);
  };

  /* ================= ИГРА «ПАМЯТЬ» ================= */
  T.memory = function (m, ctx) {
    var box = ctx.root;
    var pairs = m.pairs.slice();
    if (m.adapt) pairs = pairs.slice(0, ctx.level === 1 ? 4 : ctx.level === 2 ? 5 : pairs.length);
    var cards = [];
    pairs.forEach(function (p, i) { cards.push({ v: p[0], k: i }); cards.push({ v: p[1], k: i }); });
    cards = shuffle(cards);
    var rows = cards.length > 12 ? 3 : 2, cols = Math.ceil(cards.length / rows);
    var g = el('<div class="memory" style="grid-template-columns:repeat(' + cols + ',150px)"></div>');
    var open = [], left = pairs.length, busy = false;
    cards.forEach(function (c) {
      var fsz = (typeof c.v === 'string' && c.v.length > 1) ? ' style="font-size:' + (c.v.length > 2 ? 44 : 64) + 'px"' : '';
      var e = el('<div class="mcard"><div class="b">' + ART.icon('star') + '</div><div class="f ' + fontCls(c.v) + '"' + fsz + '>' + optHtml(c.v) + '</div></div>');
      e._k = c.k;
      e.onclick = function () {
        if (busy || e.classList.contains('open') || e.classList.contains('done')) return;
        e.classList.add('open'); Q.SFX.play('tick'); open.push(e);
        if (c.v && c.v.say) Q.Voice.say(c.v.say); else if (typeof c.v === 'string' && m.speak) Q.Voice.say(c.v.length === 1 ? 'буква ' + Q.letterName(c.v) : c.v.toLowerCase());
        if (open.length === 2) {
          busy = true;
          var a = open[0], b = open[1]; open = [];
          if (a._k === b._k) { Q.later(function () { a.classList.add('done'); b.classList.add('done'); left--; busy = false; if (left === 0) ctx.ok(b); else ctx.partial(b); }, 400); }
          else Q.later(function () { a.classList.remove('open'); b.classList.remove('open'); busy = false; }, 1000);
        }
      };
      g.appendChild(e);
    });
    box.appendChild(g);
    ctx.setHint(function () {
      var rest = $$('.mcard', g).filter(function (x) { return !x.classList.contains('done'); }); if (!rest.length) return;
      var k = rest[0]._k; busy = true;
      rest.filter(function (x) { return x._k === k; }).forEach(function (x) { x.classList.add('open'); });
      Q.later(function () { rest.filter(function (x) { return x._k === k; }).forEach(function (x) { x.classList.remove('open'); }); busy = false; }, 1500);
    });
  };

  /* ================= ПУЗЫРИ ================= */
  T.pop = function (m, ctx) {
    var box = ctx.root; box.classList.add('free');
    var need = m.need || 6, got = 0;
    var area = el('<div class="bubbles"></div>');
    var cnt = el('<div class="counter" style="position:absolute;left:20px;top:16px;z-index:3"></div>');
    var sampleB = el('<div style="position:absolute;right:20px;top:14px;z-index:3;background:#fff;border-radius:22px;padding:6px 22px;font-size:60px;font-weight:800;border:5px dashed #FFC531">' + esc(m.target) + '</div>');
    area.appendChild(cnt); area.appendChild(sampleB);
    box.appendChild(area);
    function drawCnt() { var h = ''; for (var i = 0; i < need; i++) h += '<span class="c' + (i < got ? ' on' : '') + '">' + (i < got ? ART.icon('check') : '') + '</span>'; cnt.innerHTML = h; }
    drawCnt();
    var lane = 0;
    function spawn() {
      if (!document.body.contains(area) || got >= need) return;
      var isT = Math.random() < (m.rate || 0.42);
      var v = isT ? m.target : u.pick(m.others);
      var b = el('<button class="bub ' + fontCls(v) + '">' + esc(v) + '</button>');
      lane = (lane + 1 + Math.floor(Math.random() * 3)) % 9;
      b.style.left = (40 + lane * 160) + 'px'; b.style.top = '640px';
      var dur = (m.speed || 7) + Math.random() * 2;
      b.style.transition = 'transform ' + dur + 's linear';
      area.appendChild(b);
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.transform = 'translateY(-' + (760 + Math.random() * 60) + 'px)'; }); });
      Q.later(function () { b.remove(); }, dur * 1000 + 200);
      b.onclick = function () {
        if (b._p) return; b._p = true;
        if (u.norm(v) === u.norm(m.target)) { got++; drawCnt(); var r = b.getBoundingClientRect(); b.style.transition = 'none'; b.classList.add('popped'); Q.SFX.play('pop'); Q.sparkle(b, 10); Q.later(function () { b.remove(); }, 400); if (got >= need) ctx.ok(null); }
        else { b._p = false; b.style.animation = 'wiggle .4s'; ctx.bad(null, 'Это «' + v + '». Лови только «' + m.target + '»!', v); }
      };
    }
    spawn(); Q.every(spawn, m.every || 950);
    ctx.setHint(function () { sampleB.style.animation = 'pulse 1s infinite'; Q.Voice.say(m.targetSay || ('Лови ' + m.target)); });
  };

  /* ================= ЛОГИЧЕСКАЯ ТАБЛИЦА ================= */
  T.table = function (m, ctx) {
    var box = ctx.root;
    var row = el('<div class="row" style="align-items:flex-start;gap:26px"></div>');
    var cl = el('<div class="clues"><b>Условия:</b><ol>' + m.clues.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ol></div>');
    var t = document.createElement('table'); t.className = 'ltable';
    var hr = '<tr><th></th>' + m.cols.map(function (c) { return '<th>' + (c.pic ? '<div class="hp">' + ART.pic(c.pic) + '</div>' : '') + esc(c.t) + '</th>'; }).join('') + '</tr>';
    t.innerHTML = hr;
    var choice = m.rows.map(function () { return -1; });
    var cells = [];
    m.rows.forEach(function (r, ri) {
      var tr = document.createElement('tr'); tr.innerHTML = '<th style="text-align:left">' + (r.pic ? '<div class="hp" style="display:inline-block;width:60px;height:60px;vertical-align:middle">' + ART.pic(r.pic) + '</div> ' : '') + esc(r.t) + '</th>';
      cells[ri] = [];
      m.cols.forEach(function (c, ci) {
        var td = document.createElement('td'); td.className = 'c';
        td.onclick = function () { choice[ri] = choice[ri] === ci ? -1 : ci; draw(); Q.SFX.play('tick'); };
        tr.appendChild(td); cells[ri][ci] = td;
      });
      t.appendChild(tr);
    });
    function draw() { cells.forEach(function (r, ri) { r.forEach(function (td, ci) { td.className = 'c' + (choice[ri] === ci ? ' on' : ''); }); }); }
    row.appendChild(cl); row.appendChild(t); box.appendChild(row);
    var chk = el('<button class="btn green">' + ART.icon('check') + 'Проверить</button>');
    chk.onclick = function () {
      if (choice.some(function (c) { return c < 0; })) { ctx.bad(null, 'Отметь ответ в каждой строке.', 'не заполнено'); return; }
      var bad = choice.map(function (c, i) { return c !== m.sol[i] ? i : -1; }).filter(function (i) { return i >= 0; });
      if (!bad.length) { ctx.ok(t); return; }
      ctx.bad(null, 'Не всё сходится. Проверь каждое условие по очереди.', bad.map(function (i) { return m.rows[i].t; }).join(', '));
    };
    box.appendChild(chk);
    ctx.setHint(function () { var i = choice.map(function (c, k) { return c !== m.sol[k] ? k : -1; }).filter(function (k) { return k >= 0; })[0]; if (i == null) return; choice[i] = m.sol[i]; draw(); cells[i][m.sol[i]].style.animation = 'pulse 1s 3'; });
  };

  /* ================= РОБОТ (программирование стрелками) ================= */
  T.robot = function (m, ctx) {
    var box = ctx.root;
    var G = m.grid, H = G.length, W = G[0].length, start, goal;
    G.forEach(function (r, y) { for (var x = 0; x < W; x++) { if (r[x] === 'S') start = [x, y]; if (r[x] === 'G') goal = [x, y]; } });
    var row = el('<div class="row" style="align-items:flex-start;gap:30px"></div>');
    var gw = el('<div style="position:relative"></div>');
    var grid = el('<div class="rgrid" style="grid-template-columns:repeat(' + W + ',84px)"></div>');
    G.forEach(function (r, y) { for (var x = 0; x < W; x++) { var c = r[x]; grid.appendChild(el('<div class="rc' + (c === '#' ? ' wall' : '') + '" data-xy="' + x + ',' + y + '">' + (c === 'G' ? ART.pic(m.goalPic || 'sunduk') : '') + '</div>')); } });
    gw.appendChild(grid);
    var bot = el('<div class="rbot" style="left:0;top:0">' + ART.char('robot', 'happy') + '</div>');
    gw.appendChild(bot);
    function place(x, y) { bot.style.transform = 'translate(' + (10 + x * 90) + 'px,' + (10 + y * 90) + 'px)'; }
    place(start[0], start[1]);
    row.appendChild(gw);
    var side = el('<div class="col" style="align-items:flex-start"></div>');
    var progRow = el('<div class="prog-row"></div>');
    var cmds = el('<div class="row" style="gap:14px"></div>');
    var prog = [];
    var DIRS = { U: [0, -1, 'arrowU'], D: [0, 1, 'arrowD'], L: [-1, 0, 'arrowL'], R: [1, 0, 'arrowR'] };
    var ICON = { U: '<path d="M50 14 L82 50 H62 V86 H38 V50 H18Z" fill="currentColor"/>', D: '<path d="M50 86 L82 50 H62 V14 H38 V50 H18Z" fill="currentColor"/>', L: '<path d="M14 50 L50 18 V38 H86 V62 H50 V82Z" fill="currentColor"/>', R: '<path d="M86 50 L50 18 V38 H14 V62 H50 V82Z" fill="currentColor"/>' };
    function ic(d) { return '<svg viewBox="0 0 100 100">' + ICON[d] + '</svg>'; }
    function drawProg() { progRow.innerHTML = ''; prog.forEach(function (d, i) { var c = el('<div class="pc" title="Убрать">' + ic(d) + '</div>'); c.onclick = function () { if (running) return; prog.splice(i, 1); drawProg(); }; progRow.appendChild(c); }); }
    ['U', 'L', 'R', 'D'].forEach(function (d) { var b = el('<button class="cmd">' + ic(d) + '</button>'); b.onclick = function () { if (running || prog.length >= (m.max || 10)) return; prog.push(d); drawProg(); Q.SFX.play('tick'); }; cmds.appendChild(b); });
    side.appendChild(el('<div style="font-size:24px;font-weight:800">Программа для робота:</div>'));
    side.appendChild(progRow); side.appendChild(cmds);
    var run = el('<button class="btn green">' + ART.icon('play') + 'Запуск</button>');
    var clr = el('<button class="btn white">' + ART.icon('refresh') + 'Стереть</button>');
    var running = false;
    clr.onclick = function () { if (running) return; prog = []; drawProg(); place(start[0], start[1]); };
    run.onclick = function () {
      if (running || !prog.length) return; running = true;
      var x = start[0], y = start[1], i = 0; place(x, y);
      var pcs = $$('.pc', progRow);
      (function stepR() {
        if (i >= prog.length) { running = false; if (x === goal[0] && y === goal[1]) ctx.ok(bot); else { ctx.bad(null, 'Робот не дошёл до сундука. Посчитай клетки ещё раз.', prog.join('')); place(start[0], start[1]); } return; }
        pcs.forEach(function (p, k) { p.classList.toggle('run', k === i); });
        var d = DIRS[prog[i]], nx = x + d[0], ny = y + d[1];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || G[ny][nx] === '#') { running = false; bot.style.animation = 'shake .5s'; setTimeout(function () { bot.style.animation = ''; place(start[0], start[1]); }, 600); ctx.bad(null, 'Ой! Робот упёрся в стену на шаге ' + (i + 1) + '.', prog.join('')); return; }
        x = nx; y = ny; place(x, y); i++; Q.SFX.play('tick'); Q.later(stepR, 520);
      })();
    };
    var br = el('<div class="row" style="gap:14px"></div>'); br.appendChild(run); br.appendChild(clr); side.appendChild(br);
    row.appendChild(side); box.appendChild(row);
    ctx.setHint(function () { if (m.solution) { prog = m.solution.split('').slice(0, Math.ceil(m.solution.length / 2)); drawProg(); Q.react('bad', 'Я поставила первые команды. Добавь остальные!', true); } });
  };

  /* ================= ВЫПОЛНЕНИЕ ИНСТРУКЦИИ ================= */
  T.instr = function (m, ctx) {
    var box = ctx.root;
    var row = el('<div class="row" style="align-items:center;gap:30px;width:100%"></div>');
    var list = el('<div class="clues" style="font-size:' + (m.fs || P.instrFont || 28) + 'px;max-width:600px;min-width:360px"><b>Инструкция:</b><ol></ol></div>');
    var ol = $('ol', list);
    m.steps.forEach(function (s, i) { ol.appendChild(el('<li data-i="' + i + '" style="padding:4px 0;border-radius:10px">' + s.t + '</li>')); });
    var scene = el('<div class="opts" style="max-width:820px"></div>');
    var cur = 0;
    function mark() { $$('li', ol).forEach(function (li, i) { li.style.background = i < cur ? '#E8FFF4' : (m.guided && i === cur ? '#FFF6DA' : ''); li.style.textDecoration = i < cur ? 'line-through' : ''; }); }
    var items = m.noShuffle ? m.items : shuffle(m.items);
    items.forEach(function (it) {
      var b = el('<button class="opt ' + (it.pic ? 'pic' + (it.t ? ' cap' : '') : optKind(it.t)) + '" style="' + (it.pic ? 'width:190px;height:' + (it.t ? '230px' : '190px') : '') + '">' + (it.pic ? ART.pic(it.pic) + (it.t ? '<div class="cap">' + esc(it.t) + '</div>' : '') : esc(it.t)) + '<span class="tick">' + ART.icon('check') + '</span><span class="num" style="position:absolute;left:-12px;top:-12px;width:44px;height:44px;border-radius:50%;background:#5B6CFF;color:#fff;font-size:24px;display:none;align-items:center;justify-content:center"></span></button>');
      b._id = it.id;
      b.onclick = function () {
        var st = m.steps[cur]; if (!st) return;
        if (st.target === it.id) {
          cur++; var n = $('.num', b); n.style.display = 'flex'; n.textContent = cur; b.style.borderColor = '#22B07D';
          mark();
          if (cur >= m.steps.length) ctx.ok(b); else ctx.partial(b, 'Шаг ' + cur + ' выполнен!');
        } else ctx.bad(b, m.guided ? 'Прочитай шаг ' + (cur + 1) + ' ещё раз.' : 'Не тот порядок или не тот предмет. Начни с шага ' + (cur + 1) + '.', (it.t || ART.picName[it.pic] || it.id));
      };
      scene.appendChild(b);
    });
    mark();
    row.appendChild(list); row.appendChild(scene); box.appendChild(row);
    ctx.setHint(function () { var li = $$('li', ol)[cur]; if (li) li.style.background = '#FFF0D0'; $$('.opt', scene).forEach(function (b) { if (m.steps[cur] && b._id === m.steps[cur].target) b.classList.add('hinted'); }); });
  };
})();
