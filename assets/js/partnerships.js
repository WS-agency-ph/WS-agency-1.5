    /* ── 1. Scroll reveal (.anim-fade-up) ── */
    (function () {
      var elements = document.querySelectorAll('.anim-fade-up');
      if (!elements.length) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      elements.forEach(function (el) { observer.observe(el); });
    })();

    /* ── 2. Partner pills — smooth scroll on click ── */
    (function () {
      var pills = document.querySelectorAll('.partner-pill');
      pills.forEach(function (pill) {
        pill.addEventListener('click', function (e) {
          var href = pill.getAttribute('href');
          if (!href || href.charAt(0) !== '#') return;
          var target = document.getElementById(href.slice(1));
          if (!target) return;
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          pills.forEach(function (p) { p.classList.remove('active'); });
          pill.classList.add('active');
        });
      });
    })();

    /* ── 3. Partner pills — active highlight on scroll ── */
    (function () {
      var pillMap = {
        'google':     document.querySelector('.google-pill'),
        'microsoft':  document.querySelector('.microsoft-pill'),
        'aws':        document.querySelector('.aws-pill'),
        'meta':       document.querySelector('.meta-pill'),
        'hubspot':    document.querySelector('.hubspot-pill'),
        'openai':     document.querySelector('.openai-pill'),
        'twilio':     document.querySelector('.twilio-pill'),
        'salesforce': document.querySelector('.salesforce-pill'),
        'stripe':     document.querySelector('.stripe-pill'),
        'slack':      document.querySelector('.slack-pill')
      };
      var sectionIds = ['google', 'microsoft', 'aws', 'meta', 'hubspot', 'openai', 'twilio', 'salesforce', 'stripe', 'slack'];
      var sections = sectionIds.map(function (id) {
        return document.getElementById(id);
      }).filter(Boolean);
      if (!sections.length) return;

      var sectionObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var pill = pillMap[entry.target.id];
          if (!pill) return;
          if (entry.isIntersecting) {
            Object.keys(pillMap).forEach(function (key) {
              if (pillMap[key]) pillMap[key].classList.remove('active');
            });
            pill.classList.add('active');
          }
        });
      }, { threshold: 0.4 });

      sections.forEach(function (sec) { sectionObserver.observe(sec); });
    })();
