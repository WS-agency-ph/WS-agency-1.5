/* ============================================================
   WS Agency — Mobile Animations
   Touch feedback · stagger entrance · floating CTA ·
   bottom nav · scroll progress · swipe tab switching
   ============================================================ */

(function () {
  'use strict';

  /* ── Detect touch device ─────────────────────────────────── */
  var isTouch  = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  var isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ── Scroll progress bar ─────────────────────────────────── */
  var scrollBar = document.createElement('div');
  scrollBar.id  = 'ws-scroll-progress';
  document.body.prepend(scrollBar);

  function updateScrollProgress() {
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct  = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    scrollBar.style.width = Math.min(pct, 100) + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ── Bottom navigation bar (mobile only) ─────────────────── */
  var bottomNav = document.createElement('nav');
  bottomNav.id  = 'ws-bottom-nav';
  bottomNav.setAttribute('aria-label', 'Quick navigation');
  bottomNav.innerHTML =
    '<div class="ws-bnav-items">' +
      '<a href="index.html" class="ws-bnav-item" data-page="index.html">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>' +
        '</svg>' +
        'Home' +
      '</a>' +
      '<a href="agent-platform.html" class="ws-bnav-item" data-page="agent-platform.html">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M12 2L22 8.5V15.5L12 22L2 15.5V8.5L12 2z"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>' +
        '</svg>' +
        'Platform' +
      '</a>' +
      '<a href="ai-insights.html" class="ws-bnav-item" data-page="ai-insights.html">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>' +
        '</svg>' +
        'Insights' +
      '</a>' +
      '<a href="contact.html" class="ws-bnav-item" data-page="contact.html">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>' +
        '</svg>' +
        'Contact' +
      '</a>' +
    '</div>';
  document.body.appendChild(bottomNav);

  function updateBottomNav(url) {
    var file = (url || location.href).split('/').pop().split('?')[0] || 'index.html';
    bottomNav.querySelectorAll('.ws-bnav-item').forEach(function (a) {
      a.classList.toggle('active', a.dataset.page === file);
    });
  }
  updateBottomNav();

  /* ── Floating CTA button ─────────────────────────────────── */
  var fab  = document.createElement('a');
  fab.id   = 'ws-fab';
  fab.href = 'contact.html';
  fab.setAttribute('aria-label', 'Get in touch');
  fab.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>' +
    '</svg>' +
    'Get in Touch';
  document.body.appendChild(fab);

  // Hide FAB when near footer
  var fabVisible = true;
  function checkFabVisibility() {
    var footer = document.querySelector('.footer');
    if (!footer) return;
    var footerTop = footer.getBoundingClientRect().top;
    var show = footerTop > window.innerHeight * 0.85;
    if (show !== fabVisible) {
      fabVisible = show;
      fab.classList.toggle('fab-hidden', !show);
    }
  }
  window.addEventListener('scroll', checkFabVisibility, { passive: true });

  // Add pulse after 3 seconds of idle
  setTimeout(function () { fab.classList.add('fab-pulse'); }, 3000);

  /* ── Stagger entrance after AJAX page swap ───────────────── */
  function runEntranceAnimation() {
    var content = document.getElementById('page-content');
    if (!content) return;

    // Target the direct section children and major blocks
    var targets = Array.from(content.querySelectorAll(
      'section, .section-header, .hero-container, ' +
      '.error-container, .signin-box, .signup-box, .contact-wrapper'
    )).slice(0, 7);

    targets.forEach(function (el, i) {
      // Remove old entrance classes
      el.classList.remove('ws-enter-1','ws-enter-2','ws-enter-3','ws-enter-4','ws-enter-5','ws-enter-pop');
      // Force reflow so animation restarts
      void el.offsetWidth;
      var cls = i === 0 ? 'ws-enter-pop' : 'ws-enter-' + Math.min(i + 1, 5);
      el.classList.add(cls);
    });

    // Remove classes after animation so they don't interfere with scroll
    setTimeout(function () {
      targets.forEach(function (el) {
        el.classList.remove('ws-enter-1','ws-enter-2','ws-enter-3','ws-enter-4','ws-enter-5','ws-enter-pop');
      });
    }, 900);
  }

  // Run on initial page load
  if (isMobile) {
    window.addEventListener('load', function () {
      setTimeout(runEntranceAnimation, 80);
    });
  }

  // Re-run after every AJAX navigation
  window.addEventListener('wsPageChange', function (e) {
    var url = e.detail && e.detail.url ? e.detail.url : location.href;
    updateBottomNav(url);
    updateScrollProgress();
    if (isMobile) setTimeout(runEntranceAnimation, 60);
  });

  /* ── Touch press feedback ────────────────────────────────── */
  if (isTouch) {
    var PRESS_SELECTORS =
      '.card, .explore-card, .benefit-card, .capability-card, ' +
      '.infra-card, .client-cred-card, .article-card, .related-card, ' +
      '.training-card, .error-link-chip, .ws-bnav-item, ' +
      '.wwb-card, .wwb-tab, .wwb-arrow, ' +
      '.partner-pill, .filter-tab';

    document.addEventListener('touchstart', function (e) {
      var el = e.target.closest(PRESS_SELECTORS);
      if (el) el.classList.add('is-pressed');
    }, { passive: true });

    function clearPress(e) {
      var el = e.target.closest(PRESS_SELECTORS);
      if (el) {
        setTimeout(function () { el.classList.remove('is-pressed'); }, 120);
      }
      // Also clear any orphaned pressed elements
      document.querySelectorAll('.is-pressed').forEach(function (el) {
        setTimeout(function () { el.classList.remove('is-pressed'); }, 200);
      });
    }

    document.addEventListener('touchend',    clearPress, { passive: true });
    document.addEventListener('touchcancel', clearPress, { passive: true });
  }

  /* ── Swipe to change product tabs (index.html showcase) ──── */
  (function () {
    var touchStartX = 0;
    var touchStartY = 0;
    var SWIPE_THRESHOLD = 48;
    var SWIPE_MAX_Y     = 80;  // ignore if more vertical than horizontal

    function getTabCount() {
      return document.querySelectorAll('.product-tab').length;
    }
    function getActiveTabIdx() {
      var tabs = document.querySelectorAll('.product-tab');
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].classList.contains('active')) return i;
      }
      return 0;
    }
    function switchToTab(idx) {
      var tabs   = document.querySelectorAll('.product-tab');
      var panels = document.querySelectorAll('.product-panel');
      if (!tabs[idx] || !panels[idx]) return;
      tabs.forEach(function (t) { t.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });
      tabs[idx].classList.add('active');
      panels[idx].classList.add('active');
    }

    document.addEventListener('touchstart', function (e) {
      // Only on product-panels area
      var target = e.target.closest('.product-panels');
      if (!target) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
      if (touchStartX === 0) return;
      var target = e.target.closest('.product-panels');
      if (!target) { touchStartX = 0; return; }

      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
      touchStartX = 0;

      if (Math.abs(dx) < SWIPE_THRESHOLD || dy > SWIPE_MAX_Y) return;

      var current = getActiveTabIdx();
      var total   = getTabCount();
      if (total === 0) return;

      if (dx < 0 && current < total - 1) {
        switchToTab(current + 1);  // swipe left → next
      } else if (dx > 0 && current > 0) {
        switchToTab(current - 1);  // swipe right → prev
      }
    }, { passive: true });
  }());

  /* ── Swipe to change article filter tabs (ai-insights) ──── */
  (function () {
    var touchStartX = 0;
    var touchStartY = 0;

    document.addEventListener('touchstart', function (e) {
      var target = e.target.closest('.filter-bar, #filterBar');
      if (!target) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
      if (touchStartX === 0) return;
      var bar = e.target.closest('.filter-bar, #filterBar');
      if (!bar) { touchStartX = 0; return; }

      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = Math.abs(e.changedTouches[0].clientY - touchStartY);
      touchStartX = 0;

      if (Math.abs(dx) < 40 || dy > 60) return;

      var tabs = Array.from(bar.querySelectorAll('.filter-tab'));
      if (!tabs.length) return;
      var activeIdx = tabs.findIndex(function (t) { return t.classList.contains('active'); });
      if (activeIdx < 0) activeIdx = 0;

      var nextIdx = dx < 0
        ? Math.min(activeIdx + 1, tabs.length - 1)
        : Math.max(activeIdx - 1, 0);

      if (nextIdx !== activeIdx) tabs[nextIdx].click();
    }, { passive: true });
  }());

  /* ── Scroll progress + active section ───────────────────── */
  // Highlight bottom nav item matching the section in view
  if (isMobile) {
    var sectionLinks = {
      'what-we-build': 'index.html',
      'how-it-works':  'index.html',
      'results':       'index.html',
      'training':      'training.html'
    };

    var sections = document.querySelectorAll('section[id]');
    if (sections.length) {
      var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var page = sectionLinks[entry.target.id];
            if (page) updateBottomNav(page);
          }
        });
      }, { threshold: 0.4 });
      sections.forEach(function (s) { sectionObserver.observe(s); });
    }
  }

  /* ── Haptic feedback (supported browsers) ───────────────── */
  function vibrate(pattern) {
    if (navigator.vibrate) navigator.vibrate(pattern);
  }

  // Light tap on nav items
  if (isTouch) {
    document.addEventListener('touchstart', function (e) {
      if (e.target.closest('.ws-bnav-item, #ws-fab')) vibrate(8);
    }, { passive: true });
  }

  /* ── Page body class for CSS targeting ──────────────────── */
  function setBodyPageClass(url) {
    var file = (url || location.href).split('/').pop().split('?')[0].replace('.html', '') || 'index';
    document.body.className = document.body.className
      .replace(/\bpage-\S+/g, '')
      .trim();
    document.body.classList.add('page-' + file);
  }
  setBodyPageClass();
  window.addEventListener('wsPageChange', function (e) {
    setBodyPageClass(e.detail && e.detail.url);
    checkFabVisibility();
  });

}());
