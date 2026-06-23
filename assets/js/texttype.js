/* TextType — vanilla JS port of the React Bits component */
(function () {
  function TextType(el, options) {
    var o = options || {};
    this.el = el;
    this.texts = Array.isArray(o.texts) ? o.texts : (o.texts ? [o.texts] : ['']);
    this.typingSpeed    = o.typingSpeed    !== undefined ? o.typingSpeed    : 50;
    this.deletingSpeed  = o.deletingSpeed  !== undefined ? o.deletingSpeed  : 30;
    this.pauseDuration  = o.pauseDuration  !== undefined ? o.pauseDuration  : 2000;
    this.loop           = o.loop           !== false;
    this.showCursor     = o.showCursor     !== false;
    this.cursorCharacter = o.cursorCharacter || '|';
    this.cursorClassName = o.cursorClassName || '';
    this.textColors     = o.textColors     || [];
    this.initialDelay   = o.initialDelay   || 0;

    this._idx      = 0;
    this._char     = 0;
    this._displayed = '';
    this._deleting  = false;
    this._timer    = null;

    this._build();
    var self = this;
    this._timer = setTimeout(function () { self._tick(); }, this.initialDelay);
  }

  TextType.prototype._build = function () {
    this.el.innerHTML = '';
    this._contentEl = document.createElement('span');
    this._contentEl.className = 'text-type__content';
    this.el.appendChild(this._contentEl);

    if (this.showCursor) {
      this._cursorEl = document.createElement('span');
      this._cursorEl.className = 'text-type__cursor' + (this.cursorClassName ? ' ' + this.cursorClassName : '');
      this._cursorEl.textContent = this.cursorCharacter;
      this.el.appendChild(this._cursorEl);
    }
  };

  TextType.prototype._tick = function () {
    var self    = this;
    var current = this.texts[this._idx];
    var color   = this.textColors.length ? this.textColors[this._idx % this.textColors.length] : '';
    if (color) this._contentEl.style.color = color;

    if (this._deleting) {
      this._displayed = this._displayed.slice(0, -1);
      this._contentEl.textContent = this._displayed;

      if (this._displayed === '') {
        this._deleting = false;
        this._idx  = (this._idx + 1) % this.texts.length;
        this._char = 0;
        this._timer = setTimeout(function () { self._tick(); }, 350);
        return;
      }
      this._timer = setTimeout(function () { self._tick(); }, this.deletingSpeed);
    } else {
      if (this._char < current.length) {
        this._displayed = current.slice(0, this._char + 1);
        this._contentEl.textContent = this._displayed;
        this._char++;
        this._timer = setTimeout(function () { self._tick(); }, this.typingSpeed);
      } else {
        if (!this.loop && this._idx === this.texts.length - 1) return;
        this._timer = setTimeout(function () {
          self._deleting = true;
          self._tick();
        }, this.pauseDuration);
      }
    }
  };

  TextType.prototype.destroy = function () {
    clearTimeout(this._timer);
  };

  window.TextType = TextType;
}());
