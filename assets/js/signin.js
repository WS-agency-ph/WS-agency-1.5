    const signinForm = document.getElementById('signinForm');

    if (signinForm) {
      const emailInput  = document.getElementById('signin-email');
      const passInput   = document.getElementById('signin-password');
      const submitBtn   = signinForm.querySelector('button[type="submit"]');

      function showFieldError(input, message) {
        clearFieldError(input);
        input.style.borderColor = '#EF4444';
        const err = document.createElement('p');
        err.className = 'signin-field-error';
        err.style.cssText = 'color:#EF4444;font-size:12px;margin-top:5px;';
        err.textContent = message;
        input.parentElement.appendChild(err);
      }

      function clearFieldError(input) {
        input.style.borderColor = '';
        const existing = input.parentElement.querySelector('.signin-field-error');
        if (existing) existing.remove();
      }

      signinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        clearFieldError(emailInput);
        clearFieldError(passInput);

        // Validate email
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailInput.value.trim()) {
          showFieldError(emailInput, 'Email is required.');
          valid = false;
        } else if (!emailRe.test(emailInput.value.trim())) {
          showFieldError(emailInput, 'Please enter a valid email address.');
          valid = false;
        }

        // Validate password
        if (!passInput.value) {
          showFieldError(passInput, 'Password is required.');
          valid = false;
        } else if (passInput.value.length < 6) {
          showFieldError(passInput, 'Password must be at least 6 characters.');
          valid = false;
        }

        if (!valid) return;

        // Simulate sign-in — store name and redirect to dashboard
        submitBtn.textContent = 'Signing in…';
        submitBtn.disabled = true;

        const emailVal = emailInput.value.trim();
        const derivedName = emailVal.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        sessionStorage.setItem('wsUserName', derivedName);
        sessionStorage.setItem('wsUserEmail', emailVal);

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 800);
      });
    }
