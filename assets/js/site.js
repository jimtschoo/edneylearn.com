/* Edney Learn — site chrome (v4.1)
   Header and footer are injected from here so that navigation, status labels and
   footer links have exactly one source of truth across all pages.
   When this is rebuilt on a real stack these become template partials.
   Works over file:// because the markup is inline rather than fetched. */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Site chrome
     ------------------------------------------------------------------ */
  var HEADER =
  '<header class="site-header">' +
    '<div class="header-inner">' +
      '<a class="brand" href="/"><img class="brand-logo" src="/assets/favicon.png" alt="" width="34" height="34">Edney <em>Learn</em></a>' +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="primary-nav">Menu</button>' +
      '<nav class="nav" id="primary-nav" aria-label="Primary">' +
        '<ul>' +
          '<li><a href="/">Home</a></li>' +
          '<li><a href="/practitioners">Services</a></li>' +
          '<li><a href="/about.html">About</a></li>' +
          '<li><a href="/evidence.html">Evidence</a></li>' +
          '<li><a href="/publications">Publications</a></li>' +
          '<li><a href="/contact.html">Contact</a></li>' +
        '</ul>' +
      '</nav>' +
    '</div>' +
  '</header>';

  var FOOTER =
  '<footer class="site-footer">' +
    '<div class="wrap">' +
      '<div class="footer-grid">' +
        '<div>' +
          '<div class="footer-brand">Edney <em>Learn</em></div>' +
          '<p class="footer-note">Edney Learn helps experienced practitioners build better developmental businesses.</p>' +
          '<p class="footer-note mt-2">Founder website: <a href="https://drjimchoo.com/">Dr Jim Choo</a></p>' +
          '<p class="footer-note mt-2">We are at an early, exploratory stage. We don\'t promise sales, revenue or client outcomes.</p>' +
        '</div>' +
        '<div>' +
          '<h4>Links</h4>' +
          '<ul>' +
            '<li><a href="/practitioners">Services</a></li>' +
            '<li><a href="/about.html">About</a></li>' +
            '<li><a href="/evidence.html">Evidence</a></li>' +
            '<li><a href="/publications">Publications</a></li>' +
            '<li><a href="/permissions">Permissions</a></li>' +
            '<li><a href="/contact.html">Contact</a></li>' +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<h4>Policies</h4>' +
          '<ul>' +
            '<li><a href="/privacy.html">Privacy</a></li>' +
            '<li><a href="/terms.html">Terms</a></li>' +
            '<li><a href="/ai-use.html">AI use disclosure</a></li>' +
          '</ul>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bar">' +
        '<p style="margin:0;">&copy; 2026 Edney Learn PLT (201904002443).</p>' +
      '</div>' +
    '</div>' +
  '</footer>';

  /* ------------------------------------------------------------------
     Inject chrome
     ------------------------------------------------------------------ */
  var headerSlot = document.querySelector('[data-chrome="header"]');
  var footerSlot = document.querySelector('[data-chrome="footer"]');
  if (headerSlot) headerSlot.outerHTML = HEADER;
  if (footerSlot) footerSlot.outerHTML = FOOTER;

  /* ------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------ */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Mark the current page in the nav
     ------------------------------------------------------------------ */
  var path = location.pathname;
  var here = path.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
  Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
    var href = a.getAttribute('href').replace(/\/$/, '') || '/';
    if (href === here || (here === '/' && href === '/') || (here === '' && href === '/')) {
      a.setAttribute('aria-current', 'page');
    }
  });

})();
