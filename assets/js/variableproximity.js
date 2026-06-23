/* VariableProximity — vanilla JS port of the React Bits component */
(function () {

  function parseSettings(str) {
    var map = {};
    str.split(',').forEach(function (s) {
      s = s.trim();
      var spaceIdx = s.search(/\s/);
      var name  = s.slice(0, spaceIdx).replace(/['"]/g, '');
      var value = parseFloat(s.slice(spaceIdx + 1));
      map[name] = value;
    });
    return map;
  }

  function VariableProximity(el, options) {
    var o = options || {};
    this.el = el;
    this.label = o.label || el.textContent.trim() || '';
    this.fromStr = o.fromFontVariationSettings || "'wght' 400, 'opsz' 9";
    this.toStr   = o.toFontVariationSettings   || "'wght' 900, 'opsz' 40";
    this.containerEl = o.containerEl || null;
    this.radius  = o.radius  !== undefined ? o.radius  : 50;
    this.falloff = o.falloff || 'linear';

    this._mouseX  = -9999;
    this._mouseY  = -9999;
    this._lastX   = null;
    this._lastY   = null;
    this._rafId   = null;
    this._letterEls = [];

    var from = parseSettings(this.fromStr);
    var to   = parseSettings(this.toStr);
    this._axes = Object.keys(from).map(function (axis) {
      return { axis: axis, from: from[axis], to: to[axis] !== undefined ? to[axis] : from[axis] };
    });

    this._build();
    this._bindEvents();
    this._startLoop();
  }

  VariableProximity.prototype._build = function () {
    this.el.innerHTML = '';
    var self = this;
    var words = this.label.split(' ');

    words.forEach(function (word, wi) {
      var wordSpan = document.createElement('span');
      wordSpan.className = 'vp-word';
      wordSpan.dataset.wordIndex = wi;
      wordSpan.style.display = 'inline-block';
      wordSpan.style.whiteSpace = 'nowrap';

      word.split('').forEach(function (ch) {
        var ls = document.createElement('span');
        ls.className = 'vp-letter';
        ls.style.display = 'inline-block';
        ls.style.fontVariationSettings = self.fromStr;
        ls.textContent = ch;
        ls.setAttribute('aria-hidden', 'true');
        wordSpan.appendChild(ls);
        self._letterEls.push(ls);
      });

      if (wi < words.length - 1) {
        var sp = document.createElement('span');
        sp.style.display = 'inline-block';
        sp.innerHTML = '&nbsp;';
        self._letterEls.push(sp);
        wordSpan.appendChild(sp);
      }

      self.el.appendChild(wordSpan);
    });

    var srOnly = document.createElement('span');
    srOnly.className = 'sr-only';
    srOnly.textContent = this.label;
    this.el.appendChild(srOnly);
  };

  VariableProximity.prototype._falloff = function (dist) {
    var n = Math.min(Math.max(1 - dist / this.radius, 0), 1);
    if (this.falloff === 'exponential') return n * n;
    if (this.falloff === 'gaussian')    return Math.exp(-((dist / (this.radius / 2)) * (dist / (this.radius / 2))) / 2);
    return n;
  };

  VariableProximity.prototype._bindEvents = function () {
    var self = this;

    function update(cx, cy) {
      if (self.containerEl) {
        var r = self.containerEl.getBoundingClientRect();
        self._mouseX = cx - r.left;
        self._mouseY = cy - r.top;
      } else {
        self._mouseX = cx;
        self._mouseY = cy;
      }
    }

    window.addEventListener('mousemove', function (e) { update(e.clientX, e.clientY); });
    window.addEventListener('touchmove', function (e) {
      var t = e.touches[0];
      update(t.clientX, t.clientY);
    }, { passive: true });
  };

  VariableProximity.prototype._startLoop = function () {
    var self = this;
    var containerEl = this.containerEl;

    function loop() {
      if (self._lastX !== self._mouseX || self._lastY !== self._mouseY) {
        self._lastX = self._mouseX;
        self._lastY = self._mouseY;

        var cRect = containerEl ? containerEl.getBoundingClientRect() : null;
        var offsetX = cRect ? cRect.left : 0;
        var offsetY = cRect ? cRect.top  : 0;

        self._letterEls.forEach(function (ls) {
          if (!ls || !ls.classList.contains('vp-letter')) return;
          var r = ls.getBoundingClientRect();
          var lx = r.left + r.width  / 2 - offsetX;
          var ly = r.top  + r.height / 2 - offsetY;
          var dist = Math.sqrt(
            (self._mouseX - lx) * (self._mouseX - lx) +
            (self._mouseY - ly) * (self._mouseY - ly)
          );

          if (dist >= self.radius) {
            ls.style.fontVariationSettings = self.fromStr;
            return;
          }

          var f = self._falloff(dist);
          var settings = self._axes.map(function (ax) {
            var v = ax.from + (ax.to - ax.from) * f;
            return "'" + ax.axis + "' " + v;
          }).join(', ');
          ls.style.fontVariationSettings = settings;
        });
      }
      self._rafId = requestAnimationFrame(loop);
    }
    self._rafId = requestAnimationFrame(loop);
  };

  VariableProximity.prototype.destroy = function () {
    if (this._rafId) cancelAnimationFrame(this._rafId);
  };

  window.VariableProximity = VariableProximity;
}());
