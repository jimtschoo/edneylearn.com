/* Edney Learn — site chrome (v5.3)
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
          '<li><a href="/approach">Our approach</a></li>' +
          '<li><a href="/services">Services</a></li>' +
          '<li><a href="/practitioners">For practitioners</a></li>' +
          '<li><a href="/organisations">For organisations</a></li>' +
          '<li><a href="/journal/">Journal</a></li>' +
          '<li><a href="/about.html">About</a></li>' +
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
          '<p class="footer-note"><strong>Beyond learning. Build lasting capability.</strong></p>' +
          '<p class="footer-note mt-2">Founder website: <a href="https://drjimchoo.com/">Jim Choo, Ph.D.</a></p>' +
          '<p class="footer-note mt-2">13-1 Jln Dagangan 9, Pusat Bandar Bertam Perdana, 13200 Kepala Batas, Penang, Malaysia.</p>' +
        '</div>' +
        '<div>' +
          '<h4>Links</h4>' +
          '<ul>' +
            '<li><a href="/approach">Our approach</a></li>' +
            '<li><a href="/services">Services</a></li>' +
            '<li><a href="/practitioners">For practitioners</a></li>' +
            '<li><a href="/organisations">For organisations</a></li>' +
            '<li><a href="/about.html">About</a></li>' +
            '<li><a href="/evidence.html">Evidence</a></li>' +
            '<li><a href="/journal/">Journal</a></li>' +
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
            '<li><button type="button" class="footer-link" data-cookie-settings>Cookie settings</button></li>' +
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
    if (href === here || (href === '/journal' && here.indexOf('/journal/') === 0) || (here === '/' && href === '/') || (here === '' && href === '/')) {
      a.setAttribute('aria-current', 'page');
    }
  });

  /* ------------------------------------------------------------------
     Email links: the address is put together only when a visitor points at,
     focuses or taps the link, so it does not appear in page source for
     harvesters to collect. From then on it is an ordinary mailto: link.
     After a click, a short note offers Gmail and the address, because a
     page cannot tell whether the visitor's device has an email app.
     Markup: <a href="/contact.html" data-mail="subject=...&amp;body=...">.
     Without JavaScript the link opens the Contact page instead.
     ------------------------------------------------------------------ */
  function mailAddress() {
    return ['edneylearn', ['gmail', 'com'].join('.')].join(String.fromCharCode(64));
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-mail]'), function (a) {
    var query = a.getAttribute('data-mail');

    function arm() {
      a.href = 'mail' + 'to:' + mailAddress() + (query ? '?' + query : '');
    }
    ['pointerenter', 'pointerdown', 'touchstart', 'focus', 'click'].forEach(function (type) {
      a.addEventListener(type, arm, type === 'touchstart' ? { passive: true } : false);
    });

    a.addEventListener('click', function () {
      if (a.mailNote) return;
      var note = document.createElement('p');
      var gmail = document.createElement('a');
      note.className = 'small mt-1';
      note.setAttribute('role', 'status');
      gmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(mailAddress()) +
        (query ? '&' + query.replace(/^subject=/, 'su=') : '');
      gmail.target = '_blank';
      gmail.rel = 'noopener';
      gmail.textContent = 'Open it in Gmail';
      note.appendChild(document.createTextNode("Email didn't open? "));
      note.appendChild(gmail);
      note.appendChild(document.createTextNode(', or write to ' + mailAddress() + '.'));
      var after = a.closest('.btn-row') || a.closest('p') || a;
      after.parentNode.insertBefore(note, after.nextSibling);
      a.mailNote = note;
    });
  });

  /* ------------------------------------------------------------------
     Analytics: Google Tag Manager (Google Analytics 4), opt-in only.
     Nothing is requested from Google until the visitor accepts, which is
     what /privacy.html promises. Do not add the GTM <noscript> iframe:
     it would load without consent. Runs on the live domain only, so
     local previews never reach the reports.
     ------------------------------------------------------------------ */
  var GTM_ID = 'GTM-5PFCW7PR';
  var CONSENT_KEY = 'el-analytics-consent';
  var IS_LIVE = /(^|\.)edneylearn\.com$/.test(location.hostname);
  var gtmLoaded = false;

  function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function saveConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* asked again next page */ }
  }

  function loadAnalytics() {
    if (gtmLoaded || !IS_LIVE) return;
    gtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }

  function showConsentBar(moveFocus) {
    if (document.querySelector('.consent-bar')) return;
    var opener = document.activeElement;
    var bar = document.createElement('section');
    bar.className = 'consent-bar';
    bar.setAttribute('aria-label', 'Analytics cookies');
    bar.innerHTML =
      '<p>May we use Google Analytics cookies to see which pages are useful? They are off unless you accept. <a href="/privacy.html#cookies">Privacy notice</a></p>' +
      '<div class="consent-actions">' +
        '<button type="button" class="btn btn--sm btn--ghost" data-consent="declined">Decline</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-consent="accepted">Accept</button>' +
      '</div>';
    bar.addEventListener('click', function (e) {
      var choice = e.target.getAttribute('data-consent');
      if (!choice) return;
      saveConsent(choice);
      bar.parentNode.removeChild(bar);
      if (choice === 'accepted') {
        loadAnalytics();
      } else {
        clearAnalyticsCookies();
        if (gtmLoaded) { location.reload(); return; }
      }
      if (moveFocus && opener && opener.focus) opener.focus();
    });
    document.body.appendChild(bar);
    if (moveFocus) bar.querySelector('button').focus();
  }

  var consent = readConsent();
  if (consent === 'accepted') loadAnalytics();
  else if (consent !== 'declined') showConsentBar(false);

  Array.prototype.forEach.call(document.querySelectorAll('[data-cookie-settings]'), function (b) {
    b.addEventListener('click', function () { showConsentBar(true); });
  });

})();
