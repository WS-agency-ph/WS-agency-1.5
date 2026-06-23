    const signupForm = document.getElementById('signupForm');

    if (signupForm) {
      const nameInput    = document.getElementById('signup-name');
      const companyInput = document.getElementById('signup-company');
      const emailInput   = document.getElementById('signup-email');
      const passInput    = document.getElementById('signup-password');
      const confirmInput = document.getElementById('signup-confirm');
      const submitBtn    = signupForm.querySelector('button[type="submit"]');

      function showFieldError(input, message) {
        clearFieldError(input);
        input.style.borderColor = '#EF4444';
        const err = document.createElement('p');
        err.className = 'signup-field-error';
        err.style.cssText = 'color:#EF4444;font-size:12px;margin-top:5px;';
        err.textContent = message;
        input.parentElement.appendChild(err);
      }

      function clearFieldError(input) {
        input.style.borderColor = '';
        const existing = input.parentElement.querySelector('.signup-field-error');
        if (existing) existing.remove();
      }

      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let valid = true;

        [nameInput, companyInput, emailInput, passInput, confirmInput].forEach(clearFieldError);

        if (!nameInput.value.trim()) {
          showFieldError(nameInput, 'Full name is required.');
          valid = false;
        }

        if (!companyInput.value.trim()) {
          showFieldError(companyInput, 'Company name is required.');
          valid = false;
        }

        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailInput.value.trim()) {
          showFieldError(emailInput, 'Email is required.');
          valid = false;
        } else if (!emailRe.test(emailInput.value.trim())) {
          showFieldError(emailInput, 'Please enter a valid email address.');
          valid = false;
        }

        if (!passInput.value) {
          showFieldError(passInput, 'Password is required.');
          valid = false;
        } else if (passInput.value.length < 6) {
          showFieldError(passInput, 'Password must be at least 6 characters.');
          valid = false;
        }

        if (confirmInput.value !== passInput.value) {
          showFieldError(confirmInput, 'Passwords do not match.');
          valid = false;
        }

        if (!valid) return;

        submitBtn.textContent = 'Creating account…';
        submitBtn.disabled = true;

        sessionStorage.setItem('wsUserName', nameInput.value.trim());
        sessionStorage.setItem('wsUserEmail', emailInput.value.trim());

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 800);
      });
    }
