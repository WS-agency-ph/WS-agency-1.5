    // ── Universal reveal: show everything when it enters the viewport ──
    (function () {
      var allTargets = document.querySelectorAll(
        '.anim-fade-left, .anim-fade-right, .anim-fade-up, ' +
        '.benefit-card, .capability-card, .stack-row, ' +
        '.anthropic-left, .anthropic-right, .infra-card'
      );
      if (!allTargets.length) return;

      function reveal(el, delay) {
        setTimeout(function () {
          el.classList.add('visible');
          el.classList.add('anim-visible');
        }, delay || 0);
      }

      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            reveal(e.target, 0);
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px 60px 0px' });

      // Stagger siblings that share a parent
      var seen = new Map();
      allTargets.forEach(function (el) {
        var parent = el.parentNode;
        var count = seen.get(parent) || 0;
        el.dataset.staggerIdx = count;
        seen.set(parent, count + 1);
        io.observe(el);
      });

      // Override reveal to respect stagger
      io.disconnect();
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var delay = (parseInt(e.target.dataset.staggerIdx) || 0) * 80;
            reveal(e.target, delay);
            io2.unobserve(e.target);
          }
        });
      }, { threshold: 0, rootMargin: '0px 0px 60px 0px' });
      allTargets.forEach(function (el) { io2.observe(el); });

      // Failsafe: force all visible after 1.5s regardless
      setTimeout(function () {
        allTargets.forEach(function (el) {
          el.classList.add('visible');
          el.classList.add('anim-visible');
        });
      }, 1500);
    }());
