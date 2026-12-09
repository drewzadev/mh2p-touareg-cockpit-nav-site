// SPDX-License-Identifier: CC-BY-NC-SA-4.0
// Dark and light theme toggle. The choice is remembered in localStorage.
// A tiny script at the top of <body> applies a saved light theme before the page paints.
(function () {
  var body = document.body;
  var buttons = document.querySelectorAll('[data-theme-toggle]');
  var theme = body.className === 'lt' ? 'light' : 'dark';

  function apply(t) {
    theme = t;
    body.className = t === 'light' ? 'lt' : 'dk';
    var label = t === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-label', label);
  }

  apply(theme);
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      apply(theme === 'light' ? 'dark' : 'light');
      try { localStorage.setItem('theme', theme); } catch (e) { /* private mode: not saved */ }
    });
  }
})();
