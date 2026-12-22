/* Viagem Clara 2.0.0 — 100% client-side, zero localStorage. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var brl = function (n) { return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var nf = function (n, d) { return n.toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 1 : d }); };
  var fmtHM = function (mins) {
    var m = Math.round(mins);
    var h = Math.floor(m / 60);
    var r = m % 60;
    return h + ' h ' + String(r).padStart(2, '0') + ' min';
  };

  function parseNum(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(/[R$\s]/g, '');
    if (!s) return null;
    if (s.indexOf(',') !== -1 && s.indexOf('.') !== -1) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    var n = Number(s);
    return Number.isFinite(n) ? n : NaN;
  }

  function setMode(m) {
    var ok = (m === 'tempo') ? 'tempo' : 'rota';
    if ($('modo').value !== ok) $('modo').value = ok;
    $('sec-rota').hidden = (ok !== 'rota');
    $('sec-tempo').hidden = (ok !== 'tempo');
    calc();
  }

  function renderEmpty(title, note) {
    $('resultado').innerHTML = '<h2 class="ans-label">' + title + '</h2><p class="ans-note">' + note + '</p>';
    Kit.show({ mode: $('modo').value, r: null });
  }

  function calcRota() {
    ['r-km', 'r-kml', 'r-preco', 'r-pedagio', 'r-extras', 'r-pessoas'].forEach(function (id) { Kit.error($(id), ''); });
    var km = parseNum($('r-km').value);
    var kml = parseNum($('r-kml').value);
    var preco = parseNum($('r-preco').value);
    var pedagio = parseNum($('r-pedagio').value);
    var extras = parseNum($('r-extras').value);
    var pessoas = parseNum($('r-pessoas').value);
    if (pedagio === null) pedagio = 0;
    if (extras === null) extras = 0;
    if (pessoas === null) pessoas = 1;

    if (km === null || kml === null || preco === null) {
      return renderEmpty('Resultado — Custo da viagem', 'Informe distância, consumo médio (km/L) e preço do combustível para calcular.');
    }
    var bad = false;
    if (isNaN(km) || km <= 0) { Kit.error($('r-km'), 'Informe uma distância maior que zero.'); bad = true; }
    if (isNaN(kml) || kml <= 0) { Kit.error($('r-kml'), 'Informe um consumo maior que zero.'); bad = true; }
    if (isNaN(preco) || preco <= 0) { Kit.error($('r-preco'), 'Informe o preço por litro.'); bad = true; }
    if (isNaN(pedagio) || pedagio < 0) { Kit.error($('r-pedagio'), 'Pedágio não pode ser negativo.'); bad = true; }
    if (isNaN(extras) || extras < 0) { Kit.error($('r-extras'), 'Extras não podem ser negativos.'); bad = true; }
    if (isNaN(pessoas) || pessoas < 1 || pessoas > 50) { Kit.error($('r-pessoas'), 'Use de 1 a 50 pessoas.'); bad = true; }
    if (bad) return renderEmpty('Resultado — Custo da viagem', 'Corrija os campos destacados para ver o orçamento.');

    var idaVolta = !!$('r-ida-volta').checked;
    var mult = idaVolta ? 2 : 1;
    var kmTotal = km * mult;
    var litros = kmTotal / kml;
    var custoComb = litros * preco;
    var custoPed = pedagio * mult;
    var total = custoComb + custoPed + extras;
    var nPessoas = Math.max(1, Math.floor(pessoas));
    var porPessoa = total / nPessoas;
    var custoKm = total / kmTotal;

    $('resultado').innerHTML =
      '<h2 class="ans-label">Custo total estimado (' + nf(kmTotal, 0) + ' km)</h2>' +
      '<p class="ans-big" data-peek-value="Custo total">' + brl(total) + '</p>' +
      '<p class="ans-sub">' + (nPessoas > 1 ? 'Dividido por ' + nPessoas + ' pessoas: <strong>' + brl(porPessoa) + ' cada</strong>.' : 'Trecho ' + (idaVolta ? 'de ida e volta' : 'só de ida') + ', com custo médio de ' + brl(custoKm) + '/km.') + '</p>' +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Combustível (' + nf(litros, 1) + ' L)</span><strong>' + brl(custoComb) + '</strong></div>' +
        '<div class="res-tile"><span>Pedágios' + (idaVolta ? ' (×2)' : '') + '</span><strong>' + brl(custoPed) + '</strong></div>' +
        '<div class="res-tile"><span>Extras informados</span><strong>' + brl(extras) + '</strong></div>' +
        '<div class="res-tile"><span>Custo por km</span><strong>' + brl(custoKm) + '/km</strong></div>' +
      '</div>';

    Kit.show({ mode: 'rota', r: { total: total, comb: custoComb, ped: custoPed, extras: extras, pessoas: nPessoas, porPessoa: porPessoa } });
  }

  function calcTempo() {
    ['t-km', 't-vel', 't-paradas', 't-min'].forEach(function (id) { Kit.error($(id), ''); });
    var km = parseNum($('t-km').value);
    var vel = parseNum($('t-vel').value);
    var paradas = parseNum($('t-paradas').value);
    var minP = parseNum($('t-min').value);
    if (paradas === null) paradas = 0;
    if (minP === null) minP = 0;

    if (km === null || vel === null) {
      return renderEmpty('Resultado — Tempo de estrada', 'Informe a distância total e a velocidade média estimada.');
    }
    var bad = false;
    if (isNaN(km) || km <= 0) { Kit.error($('t-km'), 'Informe uma distância maior que zero.'); bad = true; }
    if (isNaN(vel) || vel <= 0 || vel > 200) { Kit.error($('t-vel'), 'Informe uma velocidade entre 1 e 200 km/h.'); bad = true; }
    if (isNaN(paradas) || paradas < 0 || paradas > 30) { Kit.error($('t-paradas'), 'Informe de 0 a 30 paradas.'); bad = true; }
    if (isNaN(minP) || minP < 0 || minP > 240) { Kit.error($('t-min'), 'Informe minutos válidos por parada.'); bad = true; }
    if (bad) return renderEmpty('Resultado — Tempo de estrada', 'Corrija os campos destacados.');

    var dirMin = (km / vel) * 60;
    var parMin = Math.floor(paradas) * minP;
    var totMin = dirMin + parMin;
    var velEfetiva = km / (totMin / 60);

    $('resultado').innerHTML =
      '<h2 class="ans-label">Tempo total estimado</h2>' +
      '<p class="ans-big" data-peek-value="Tempo total">' + fmtHM(totMin) + '</p>' +
      '<p class="ans-sub">Velocidade média efetiva considerando paradas: <strong>' + nf(velEfetiva, 1) + ' km/h</strong>.</p>' +
      '<div class="res-grid">' +
        '<div class="res-tile"><span>Tempo dirigindo</span><strong>' + fmtHM(dirMin) + '</strong></div>' +
        '<div class="res-tile"><span>Tempo em paradas (' + Math.floor(paradas) + ')</span><strong>' + fmtHM(parMin) + '</strong></div>' +
      '</div>';

    Kit.show({ mode: 'tempo', r: { dirMin: dirMin, parMin: parMin, totMin: totMin, paradas: Math.floor(paradas) } });
  }

  function calc() {
    if ($('modo').value === 'tempo') calcTempo();
    else calcRota();
  }

  function loadExample() {
    if ($('modo').value === 'rota') {
      $('r-km').value = '420';
      $('r-kml').value = '12';
      $('r-ida-volta').checked = true;
      $('r-preco').value = '6,00';
      $('r-pedagio').value = '42,00';
      $('r-extras').value = '36,00';
      $('r-pessoas').value = '3';
    } else {
      $('t-km').value = '420';
      $('t-vel').value = '84';
      $('t-paradas').value = '2';
      $('t-min').value = '20';
    }
    calc();
  }

  function clearAll() {
    ['r-km', 'r-kml', 'r-preco', 'r-pedagio', 'r-extras', 'r-pessoas', 't-km', 't-vel', 't-paradas', 't-min'].forEach(function (id) {
      var el = $(id);
      if (el) { el.value = ''; Kit.error(el, ''); }
    });
    $('r-ida-volta').checked = false;
    calc();
  }

  function init() {
    $('modo').addEventListener('change', function () { setMode($('modo').value); });
    $('r-ida-volta').addEventListener('change', calc);
    document.querySelectorAll('ct-field').forEach(function (f) {
      f.addEventListener('input', calc);
      f.addEventListener('change', calc);
    });
    $('btn-exemplo').addEventListener('click', loadExample);
    $('btn-limpar').addEventListener('click', clearAll);

    var h = (location.hash || '').replace('#', '').toLowerCase();
    var p = new URLSearchParams(location.search).get('modo');
    var initial = p || h;
    if (initial === 'tempo') setMode('tempo');
    else calc();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
