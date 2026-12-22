/* Figura interativa da Viagem Clara — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 132') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var pf = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + '%'; };

  function drawRota(r) {
    var s = R(0, 42, 480, 56, 'fs', 14);
    if (!r || !r.total) {
      s += R(6, 48, 320, 44, 'fg', 10) + R(332, 48, 86, 44, 'fl', 8) + R(424, 48, 50, 44, 'fg', 10);
      s += X(166, 32, 'Combustível', '', 'middle') + X(375, 32, 'Pedágios', '', 'middle') + X(449, 32, 'Extras', '', 'middle');
      return fig(s, '480 132');
    }
    var W = 468, cur = 6;
    var pC = (r.comb / r.total) * 100, pP = (r.ped / r.total) * 100, pE = (r.extras / r.total) * 100;
    var wC = (pC / 100) * W, wP = (pP / 100) * W, wE = (pE / 100) * W;
    if (wC > 1) { s += R(cur, 48, Math.max(2, wC - 2), 44, 'f1', 10); s += X(cur + wC / 2, 30, 'Combustível ' + pf(pC), 'd', 'middle'); cur += wC; }
    if (wP > 1) { s += R(cur, 48, Math.max(2, wP - 2), 44, 'f2', 8); if (wP > 55) s += X(cur + wP / 2, 120, 'Pedágios ' + pf(pP), '', 'middle'); cur += wP; }
    if (wE > 1) { s += R(cur, 48, Math.max(2, wE), 44, 'fl', 8); }
    if (wP <= 55 && pP > 0) s += X(240, 120, 'Pedágios ' + pf(pP) + (pE > 0 ? ' · Extras ' + pf(pE) : ''), '', 'middle');
    else if (pE > 0) s += X(474, 120, 'Extras ' + pf(pE), '', 'end');
    fig(s, '480 132');
  }

  function drawTempo(r) {
    var s = R(0, 44, 480, 52, 'fs', 14);
    if (!r || !r.totMin) {
      s += R(6, 50, 380, 40, 'fg', 10) + R(392, 50, 82, 40, 'fl', 8);
      s += X(196, 32, 'Estrada', '', 'middle') + X(433, 32, 'Paradas', '', 'middle');
      return fig(s, '480 132');
    }
    var W = 468;
    var wD = (r.dirMin / r.totMin) * W, wP = W - wD;
    s += R(6, 50, Math.max(4, wD - (wP > 1 ? 2 : 0)), 40, 'f1', 10);
    s += X(6 + wD / 2, 32, 'Direção ' + pf((r.dirMin / r.totMin) * 100), 'd', 'middle');
    if (wP > 1) {
      s += R(6 + wD, 50, Math.max(3, wP), 40, 'f2', 8);
      s += X(Math.min(440, 6 + wD + wP / 2), 118, r.paradas + ' parada(s)', '', 'middle');
    }
    fig(s, '480 132');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'tempo') drawTempo(d.r);
    else drawRota(d.r);
  });
})();
