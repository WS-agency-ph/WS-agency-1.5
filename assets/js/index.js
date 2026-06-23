    /* ─── What We Build: horizontal scroll carousel ─── */
    (function () {
      var track  = document.getElementById('wwbTrack');
      var tabs   = Array.from(document.querySelectorAll('.wwb-tab'));
      var dotsEl = document.getElementById('wwbDots');
      var prev   = document.getElementById('wwbPrev');
      var next   = document.getElementById('wwbNext');
      if (!track) return;

      var cards = Array.from(track.querySelectorAll('.wwb-card'));

      /* drag-to-scroll on desktop */
      var dragging = false, dragX = 0, dragScroll = 0;
      track.addEventListener('mousedown', function (e) {
        dragging = true; dragX = e.clientX; dragScroll = track.scrollLeft;
        track.style.userSelect = 'none';
      });
      document.addEventListener('mousemove', function (e) {
        if (!dragging) return;
        track.scrollLeft = dragScroll - (e.clientX - dragX);
      });
      document.addEventListener('mouseup', function () {
        dragging = false; track.style.userSelect = '';
      });

      function visible() {
        return cards.filter(function (c) { return c.style.display !== 'none'; });
      }

      function activeIdx() {
        var vis = visible(), sc = track.scrollLeft, best = 0, min = Infinity;
        vis.forEach(function (c, i) {
          var d = Math.abs((c.offsetLeft - track.offsetLeft) - sc);
          if (d < min) { min = d; best = i; }
        });
        return best;
      }

      function buildDots() {
        dotsEl.innerHTML = '';
        visible().forEach(function (c, i) {
          var d = document.createElement('button');
          d.className = 'wwb-dot';
          d.setAttribute('aria-label', 'Card ' + (i + 1));
          d.addEventListener('click', function () {
            track.scrollTo({ left: c.offsetLeft - track.offsetLeft, behavior: 'smooth' });
          });
          dotsEl.appendChild(d);
        });
        syncDots();
      }

      function syncDots() {
        var vis = visible(), idx = activeIdx();
        Array.from(dotsEl.querySelectorAll('.wwb-dot')).forEach(function (d, i) {
          d.classList.toggle('active', i === idx);
        });
        if (prev) prev.disabled = idx === 0;
        if (next) next.disabled = idx === vis.length - 1;
      }

      /* filter tabs */
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          tabs.forEach(function (t) { t.classList.remove('active'); });
          tab.classList.add('active');
          var f = tab.dataset.filter;
          cards.forEach(function (c) {
            c.style.display = (f === 'all' || c.dataset.cat === f) ? '' : 'none';
          });
          track.scrollLeft = 0;
          buildDots();
        });
      });

      /* arrow nav */
      function go(dir) {
        var vis = visible(), idx = activeIdx();
        var t = vis[Math.max(0, Math.min(vis.length - 1, idx + dir))];
        if (t) track.scrollTo({ left: t.offsetLeft - track.offsetLeft, behavior: 'smooth' });
      }
      if (prev) prev.addEventListener('click', function () { go(-1); });
      if (next) next.addEventListener('click', function () { go(1); });

      track.addEventListener('scroll', syncDots, { passive: true });
      buildDots();
    }());

    // Live feed simulation
    const feedData = [
      { icon: 'phone', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', action: 'Routed high-value lead to sales, flagged as priority', client: 'AI Receptionist — TechFlow Inc.' },
      { icon: 'dash', color: '#3B82F6', bg: 'rgba(59,130,246,0.15)', action: 'Weekly summary generated — 22 campaigns reviewed', client: 'Marketing Dashboard — Apex Dental' },
      { icon: 'person', color: '#10B981', bg: 'rgba(16,185,129,0.15)', action: 'Rejected 18 unqualified applicants automatically', client: 'Hiring Pipeline — Meridian Realty' },
      { icon: 'edit', color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)', action: '6 copy variants scored — 1 marked for revision', client: 'Copy Evaluator — Bolt Logistics' },
      { icon: 'phone', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', action: 'Handled peak hour — 9 calls, 4 qualified leads', client: 'AI Receptionist — TechFlow Inc.' },
    ];
    const iconSVGs = {
      phone: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.22 1.18 2 2 0 012.2 0h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92v2z"/></svg>`,
      dash:  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
      person:`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0112 0v2"/></svg>`,
      edit:  `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    };
    let feedIdx = 0;
    function injectFeedItem() {
      const feed = document.getElementById('agentFeed');
      if (!feed) return;
      const d = feedData[feedIdx % feedData.length];
      feedIdx++;
      const el = document.createElement('div');
      el.className = 'feed-item feed-item-new';
      el.innerHTML = `
        <div class="feed-item-icon" style="background:${d.bg};color:${d.color};">${iconSVGs[d.icon]}</div>
        <div class="feed-item-body">
          <div class="feed-item-action">${d.action}</div>
          <div class="feed-item-client">${d.client}</div>
        </div>
        <div class="feed-item-time">just now</div>`;
      feed.insertBefore(el, feed.firstChild);
      // Remove oldest if more than 8 items
      const items = feed.querySelectorAll('.feed-item');
      if (items.length > 8) items[items.length - 1].remove();
      // Age existing items
      feed.querySelectorAll('.feed-item-time').forEach((t, i) => {
        if (i > 0) {
          const mins = [2, 14, 31, 47, 60, 120, 180];
          t.textContent = i < mins.length ? (mins[i - 1] < 60 ? mins[i - 1] + 'm ago' : (mins[i - 1] / 60 | 0) + 'h ago') : '4h ago';
        }
      });
    }
    setInterval(injectFeedItem, 8000);
