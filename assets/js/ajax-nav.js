/* ============================================================
   WS Agency — AJAX Navigation
   Intercepts internal link clicks, swaps #page-content via
   fetch(), keeps nav/footer persistent. Gives SPA-speed on
   mobile without a framework.
   ============================================================ */

(function () {
  'use strict';

  var CONTENT_ID   = 'page-content';
  var FADE_MS      = 200;
  var cache        = {};           // url → { html, title, pageCss, pageJs }
  var navigating   = false;
  var pageScripts  = {};           // track loaded page scripts

  /* ── Loading bar ─────────────────────────────────────── */
  var bar = document.createElement('div');
  bar.id  = 'ws-ajax-bar';
  bar.style.cssText = [
    'position:fixed', 'top:0', 'left:0', 'z-index:99999',
    'height:3px', 'width:0',
    'background:linear-gradient(90deg,#F59E0B 0%,#D97706 60%,#F59E0B 100%)',
    'background-size:200% auto',
    'border-radius:0 2px 2px 0',
    'opacity:0',
    'transition:width .35s cubic-bezier(.4,0,.2,1), opacity .3s ease',
    'pointer-events:none'
  ].join(';');
  document.head.appendChild(bar);

  function barSet(pct, show) {
    bar.style.opacity = show ? '1' : '0';
    bar.style.width   = pct + '%';
  }
  function barStart()    { barSet(35, true); }
  function barProgress() { barSet(68, true); }
  function barDone() {
    barSet(100, true);
    setTimeout(function () { barSet(0, false); }, 320);
  }

  /* ── Determine internal link ─────────────────────────── */
  function isInternal(url) {
    try {
      var u = new URL(url, location.origin);
      if (u.origin !== location.origin) return false;
      var p = u.pathname;
      return p.endsWith('.html') || p === '/' || p.endsWith('/');
    } catch (e) { return false; }
  }

  /* ── Fetch + parse page ──────────────────────────────── */
  function fetchPage(url) {
    var key = new URL(url, location.origin).href;
    if (cache[key]) return Promise.resolve(cache[key]);

    return fetch(url, {
      headers: { 'X-WS-Ajax': '1' },
      credentials: 'same-origin'
    })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    })
    .then(function (text) {
      var parser = new DOMParser();
      var doc    = parser.parseFromString(text, 'text/html');
      var el     = doc.getElementById(CONTENT_ID);
      if (!el) throw new Error('No #' + CONTENT_ID + ' in ' + url);

      // Page-specific CSS (not styles.css, not shared)
      var links  = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
      var pageCss = null;
      links.forEach(function (l) {
        var h = l.getAttribute('href') || '';
        if (h.indexOf('assets/css/') !== -1 && h.indexOf('styles.css') === -1) pageCss = h;
      });

      // Page-specific JS (not script.js, not ajax-nav.js)
      var scripts = Array.from(doc.querySelectorAll('script[src]'));
      var pageJs  = null;
      scripts.forEach(function (s) {
        var src = s.getAttribute('src') || '';
        if (src.indexOf('assets/js/') !== -1 &&
            src.indexOf('script.js') === -1 &&
            src.indexOf('ajax-nav.js') === -1) pageJs = src;
      });

      var data = {
        html:    el.innerHTML,
        title:   doc.title,
        pageCss: pageCss,
        pageJs:  pageJs
      };
      cache[key] = data;
      return data;
    });
  }

  /* ── Ensure page CSS is loaded ───────────────────────── */
  function ensureCss(href) {
    if (!href) return;
    if (document.querySelector('link[href="' + href + '"]')) return;
    var link  = document.createElement('link');
    link.rel  = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  /* ── Execute page JS ─────────────────────────────────── */
  function runPageScript(src) {
    if (!src) return Promise.resolve();
    return new Promise(function (resolve) {
      var s   = document.createElement('script');
      s.src   = src;
      s.async = false;
      s.onload  = resolve;
      s.onerror = resolve;
      document.body.appendChild(s);
    });
  }

  /* ── Update active nav link ──────────────────────────── */
  function setActiveNav(url) {
    var file = new URL(url, location.origin).pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0].split('/').pop() || 'index.html';
      a.classList.toggle('nav-active-page', href === file);
    });
  }

  /* ── Navigate ────────────────────────────────────────── */
  function navigate(url, push) {
    if (navigating) return;
    var target  = new URL(url, location.origin).href;
    if (target === location.href && push) return;   // same page

    navigating = true;
    barStart();

    var content = document.getElementById(CONTENT_ID);
    if (!content) { location.href = url; return; }

    fetchPage(target)
      .then(function (data) {
        barProgress();

        // Load page CSS before swap to avoid flash
        ensureCss(data.pageCss);

        // Fade out
        content.style.transition = 'opacity ' + FADE_MS + 'ms ease, transform ' + FADE_MS + 'ms ease';
        content.style.opacity    = '0';
        content.style.transform  = 'translateY(10px)';

        return new Promise(function (res) { setTimeout(res, FADE_MS); })
          .then(function () {

            // Swap content
            content.innerHTML = data.html;
            document.title    = data.title;

            // Push history
            if (push !== false) history.pushState({ wsUrl: target }, data.title, target);

            // Scroll to top instantly
            window.scrollTo(0, 0);

            // Reset navbar
            var nav = document.getElementById('navbar');
            if (nav) nav.classList.remove('scrolled');

            // Fade in
            requestAnimationFrame(function () {
              content.style.opacity   = '1';
              content.style.transform = 'translateY(0)';
            });

            // Update nav highlight
            setActiveNav(target);

            barDone();
            navigating = false;

            // Run page-specific JS
            return runPageScript(data.pageJs);
          })
          .then(function () {
            // Re-run shared scroll animations on new DOM
            if (typeof window.wsReinit === 'function') window.wsReinit();
            // Dispatch event for any other listeners
            window.dispatchEvent(new CustomEvent('wsPageChange', { detail: { url: target } }));
          });
      })
      .catch(function (err) {
        barDone();
        navigating = false;
        // Fallback to full navigation on any error
        location.href = url;
      });
  }

  /* ── Intercept clicks ────────────────────────────────── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;

    var href = a.getAttribute('href') || '';

    // Skip non-navigating patterns
    if (!href ||
        href.charAt(0) === '#' ||
        href.indexOf('mailto:') === 0 ||
        href.indexOf('tel:') === 0 ||
        a.target === '_blank' ||
        a.hasAttribute('download') ||
        e.ctrlKey || e.metaKey || e.shiftKey) return;

    try {
      var resolved = new URL(href, location.href);

      // Hash on same page — let browser handle
      if (resolved.pathname === location.pathname && resolved.hash) return;

      if (!isInternal(resolved.href)) return;

      e.preventDefault();
      navigate(resolved.href, true);
    } catch (err) { /* malformed href, ignore */ }
  });

  /* ── Handle browser back / forward ──────────────────── */
  window.addEventListener('popstate', function (e) {
    navigate(location.href, false);
  });

  /* ── Prefetch on hover (desktop) / touchstart (mobile) ─ */
  function prefetch(a) {
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return;
    try {
      var resolved = new URL(href, location.href);
      if (isInternal(resolved.href)) fetchPage(resolved.href).catch(function () {});
    } catch (e) {}
  }

  document.addEventListener('mouseover', function (e) {
    var a = e.target.closest('a[href]');
    if (a) prefetch(a);
  }, { passive: true });

  document.addEventListener('touchstart', function (e) {
    var a = e.target.closest('a[href]');
    if (a) prefetch(a);
  }, { passive: true });

  /* ── Seed history state for current page ─────────────── */
  history.replaceState({ wsUrl: location.href }, document.title, location.href);

  /* ── Expose for external use ─────────────────────────── */
  window.wsNavigate = navigate;

})();
