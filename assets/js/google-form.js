    // To receive enrollment emails: go to formspree.io, create a free form, and
    // replace the placeholder below with your endpoint (e.g. https://formspree.io/f/xxxxxxxxxxx)
    const ENROLL_FORM_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

    const form = document.getElementById('enrollForm');
    const success = document.getElementById('formSuccess');
    const card = document.getElementById('gformCard');

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = form.querySelector('.gform-submit');
        submitBtn.textContent = 'Submitting…';
        submitBtn.disabled = true;

        const formData = new FormData(form);
        const isConfigured = ENROLL_FORM_ENDPOINT.indexOf('YOUR_FORM_ID') === -1;

        try {
          if (isConfigured) {
            const res = await fetch(ENROLL_FORM_ENDPOINT, {
              method: 'POST',
              body: formData,
              headers: { Accept: 'application/json' }
            });
            if (!res.ok) throw new Error('Submission failed');
          }

          form.style.display = 'none';
          success.style.display = 'block';
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });

        } catch {
          submitBtn.textContent = 'Try Again';
          submitBtn.disabled = false;
        }
      });
    }
