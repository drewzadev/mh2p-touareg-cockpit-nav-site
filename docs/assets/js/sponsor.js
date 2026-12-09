// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Sponsor page: US dollar to rand converter for the Yoco payment page (rand only).
//
// The page loads with a stored rate so it works straight away and without JavaScript.
// This script then fetches a current USD/ZAR rate. Sources, in order (free, no API key, CORS open):
// 1. Frankfurter: European Central Bank reference rates, published once each working day.
//    https://frankfurter.dev
// 2. ExchangeRate-API open access: updated once a day, weekends too. Its terms ask for a visible
//    attribution link when it is used, which rateCredit() adds.
// 3. The stored rate below, if both are down.
// The result is cached in localStorage for 6 hours.
(function () {
  var FALLBACK = { rate: 17.42, date: '2026-12-08', source: 'stored' };
  var CACHE_KEY = 'usdZar.v1';
  var CACHE_MS = 6 * 60 * 60 * 1000;

  var state = { rate: FALLBACK.rate, usd: 20, custom: '' };

  var presets = document.querySelectorAll('.preset[data-usd]');
  var input = document.getElementById('usd-other');
  var el = function (id) { return document.getElementById(id); };

  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rand(n) { return 'R ' + group(Math.round(n)); }
  function exact(n) { var c = n.toFixed(2).split('.'); return group(c[0]) + '.' + c[1]; }

  function amount() {
    var c = Number(state.custom);
    return state.custom !== '' && c > 0 ? c : state.usd;
  }

  function render() {
    var usd = amount();
    var zar = usd * state.rate;
    for (var i = 0; i < presets.length; i++) {
      var b = presets[i];
      var a = Number(b.getAttribute('data-usd'));
      var on = state.custom === '' && a === state.usd;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('.js-zar').textContent = rand(a * state.rate);
    }
    el('zar-round').textContent = rand(zar);
    el('donate-zar').textContent = rand(zar);
    el('usd-exact').textContent = '$' + exact(usd);
    el('rate-text').textContent = state.rate.toFixed(2);
    el('zar-exact').textContent = 'R ' + exact(zar);
  }

  function formatDay(iso) {
    var d = new Date(iso + 'T12:00:00Z');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  function rateCredit(r) {
    var box = el('rate-credit');
    var day = formatDay(r.date);
    box.textContent = '';
    if (r.source === 'erapi') {
      box.appendChild(document.createTextNode('The exchange rate comes from '));
      var a = document.createElement('a');
      a.href = 'https://www.exchangerate-api.com';
      a.textContent = 'Rates By Exchange Rate API';
      box.appendChild(a);
      box.appendChild(document.createTextNode(' (' + day + ').'));
    } else if (r.source === 'ecb') {
      box.textContent = 'The exchange rate comes from the European Central Bank (' + day + ').';
    } else {
      box.textContent = 'The exchange rate is an estimate from ' + day + '.';
    }
  }

  function fetchJson(url) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 5000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error(res.status + ' ' + url);
      return res.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  var SOURCES = [
    function () {
      return fetchJson('https://api.frankfurter.dev/v1/latest?base=USD&symbols=ZAR').then(function (d) {
        return { rate: d.rates.ZAR, date: d.date, source: 'ecb' };
      });
    },
    function () {
      return fetchJson('https://open.er-api.com/v6/latest/USD').then(function (d) {
        if (d.result !== 'success') throw new Error('er-api: ' + d.result);
        return { rate: d.rates.ZAR, date: new Date(d.time_last_update_unix * 1000).toISOString().slice(0, 10), source: 'erapi' };
      });
    }
  ];

  function plausible(r) { return r && typeof r.rate === 'number' && r.rate > 5 && r.rate < 50; }

  function getUsdZar() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.at < CACHE_MS && plausible(c)) return Promise.resolve(c);
    } catch (e) { /* no storage */ }
    var i = 0;
    function next() {
      if (i >= SOURCES.length || typeof fetch === 'undefined') return Promise.resolve(FALLBACK);
      return SOURCES[i++]().then(function (r) {
        if (!plausible(r)) return next();
        r.at = Date.now();
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(r)); } catch (e) { /* ignore */ }
        return r;
      }, next);
    }
    return next();
  }

  for (var i = 0; i < presets.length; i++) {
    presets[i].addEventListener('click', function () {
      state.usd = Number(this.getAttribute('data-usd'));
      state.custom = '';
      input.value = '';
      render();
    });
  }
  input.addEventListener('input', function () { state.custom = input.value.trim(); render(); });

  render();
  getUsdZar().then(function (r) {
    state.rate = r.rate;
    rateCredit(r);
    render();
  });
})();
