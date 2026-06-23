/* TrueFocus — vanilla JS port of the React Bits component */
(function () {
  function TrueFocus(el, options) {
    var o = options || {};
    this.el = el;
    this.sentence = o.sentence || el.textContent.trim() || 'True Focus';
    this.separator = o.separator || ' ';
    this.manualMode = o.manualMode || false;
    this.blurAmount = o.blurAmount !== undefined ? o.blurAmount : 5;
    this.borderColor = o.borderColor || 'green';
    this.glowColor = o.glowColor || 'rgba(0,255,0,0.6)';
    this.animationDuration = o.animationDuration !== undefined ? o.animationDuration : 0.5;
    this.pauseBetweenAnimations = o.pauseBetweenAnimations !== undefined ? o.pauseBetweenAnimations : 1;

    this.words = this.sentence.split(this.separator).filter(Boolean);
    this.currentIndex = 0;
    this._interval = null;

    this._build();
    this._waitAndInit();
  }

  TrueFocus.prototype._build = function () {
    this.el.innerHTML = '';
    this.el.classList.add('tf-container');
    var self = this;

    this.wordEls = this.words.map(function (word, i) {
      var span = document.createElement('span');
      span.className = 'tf-word';
      span.textContent = word;
      span.style.filter = i === 0 ? 'blur(0px)' : 'blur(' + self.blurAmount + 'px)';
      span.style.transition = 'filter ' + self.animationDuration + 's ease';

      if (self.manualMode) {
        span.addEventListener('mouseenter', function () { self._setActive(i); });
      }

      self.el.appendChild(span);
      return span;
    });

    // Focus frame (corner brackets)
    this.frame = document.createElement('div');
    this.frame.className = 'tf-frame';
    this.frame.style.setProperty('--tf-border', this.borderColor);
    this.frame.style.setProperty('--tf-glow',   this.glowColor);
    this.frame.style.opacity = '0';
    this.frame.style.transition =
      'transform ' + this.animationDuration + 's ease, ' +
      'width '     + this.animationDuration + 's ease, ' +
      'height '    + this.animationDuration + 's ease, ' +
      'opacity 0.3s ease';
    this.frame.innerHTML =
      '<span class="tf-corner tf-tl"></span>' +
      '<span class="tf-corner tf-tr"></span>' +
      '<span class="tf-corner tf-bl"></span>' +
      '<span class="tf-corner tf-br"></span>';
    this.el.appendChild(this.frame);
  };

  TrueFocus.prototype._positionFrame = function (index) {
    var activeEl = this.wordEls[index];
    var containerRect = this.el.getBoundingClientRect();
    var wordRect = activeEl.getBoundingClientRect();
    if (!wordRect.width) return;
    this.frame.style.transform =
      'translate(' + (wordRect.left - containerRect.left) + 'px, ' +
                    (wordRect.top  - containerRect.top)  + 'px)';
    this.frame.style.width  = wordRect.width  + 'px';
    this.frame.style.height = wordRect.height + 'px';
  };

  TrueFocus.prototype._setActive = function (index) {
    var self = this;
    this.currentIndex = index;
    this.wordEls.forEach(function (el, i) {
      el.style.filter = i === index ? 'blur(0px)' : 'blur(' + self.blurAmount + 'px)';
    });
    this._positionFrame(index);
  };

  TrueFocus.prototype._waitAndInit = function () {
    var self = this;
    var tries = 0;

    function attempt() {
      var rect = self.wordEls[0] && self.wordEls[0].getBoundingClientRect();
      if (rect && rect.width > 0) {
        self._positionFrame(0);
        self.frame.style.opacity = '1';
        if (!self.manualMode) self._startCycle();

        window.addEventListener('resize', function () {
          self._positionFrame(self.currentIndex);
        }, { passive: true });
      } else if (tries++ < 40) {
        requestAnimationFrame(attempt);
      }
    }
    requestAnimationFrame(attempt);
  };

  TrueFocus.prototype._startCycle = function () {
    var self = this;
    var interval = (this.animationDuration + this.pauseBetweenAnimations) * 1000;
    this._interval = setInterval(function () {
      self.currentIndex = (self.currentIndex + 1) % self.words.length;
      self._setActive(self.currentIndex);
    }, interval);
  };

  TrueFocus.prototype.destroy = function () {
    if (this._interval) clearInterval(this._interval);
  };

  window.TrueFocus = TrueFocus;
}());
