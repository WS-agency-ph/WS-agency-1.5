/* ============================================
   WS Agency — JavaScript
   Interactions, Animations, Form Handling
   ============================================ */

// Background video — ping-pong playback (forward → reverse → forward …)
(function () {
  const bgVideo = document.querySelector('video.bg-video');
  if (!bgVideo) return;

  bgVideo.muted = true;

  let reversing = false;
  let lastTs = null;
  let rafId = null;

  function stepBack(ts) {
    if (lastTs === null) lastTs = ts;
    const delta = (ts - lastTs) / 1000; // seconds elapsed since last frame
    lastTs = ts;

    bgVideo.currentTime = Math.max(0, bgVideo.currentTime - delta);

    if (bgVideo.currentTime <= 0) {
      reversing = false;
      lastTs = null;
      bgVideo.play().catch(() => {});
      return;
    }
    rafId = requestAnimationFrame(stepBack);
  }

  bgVideo.addEventListener('ended', () => {
    reversing = true;
    lastTs = null;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(stepBack);
  });

  const tryPlay = () => bgVideo.play().catch(() => {
    document.addEventListener('click',      tryPlay, { once: true });
    document.addEventListener('touchstart', tryPlay, { once: true });
  });
  tryPlay();
}());

document.addEventListener('DOMContentLoaded', () => {

  // ========================================
  // Navbar scroll effect
  // ========================================
  const navbar = document.getElementById('navbar');

  const handleNavScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // ========================================
  // Mobile navigation toggle
  // ========================================
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      mobileToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
      if (!navLinks.classList.contains('active')) {
        navLinks.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
      }
    });

    // Dropdown toggle — desktop click + mobile tap
    navLinks.querySelectorAll('.nav-dropdown > a').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault(); // always block href="#" scroll
        e.stopPropagation();
        const item = trigger.parentElement;
        const wasOpen = item.classList.contains('open');
        navLinks.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });

    // Close desktop dropdown when clicking anywhere else
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-dropdown')) {
        navLinks.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
      }
    });

    // Close mobile nav on non-dropdown link click
    navLinks.querySelectorAll('a').forEach(link => {
      if (link.closest('.nav-dropdown') && !link.closest('.dropdown-menu')) return;
      link.addEventListener('click', () => {
        mobileToggle.classList.remove('active');
        navLinks.classList.remove('active');
        navLinks.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
        document.body.style.overflow = '';
      });
    });
  }

  // ========================================
  // Scroll-triggered animations (bidirectional — re-animates on scroll up)
  // ========================================
  const animateOnScroll = () => {
    // [selector, fixedDelayMs] or [selector, 'staggerNms'] where N = ms between siblings
    const config = [
      ['.section-tag',      0],
      ['.section-title',    80],
      ['.section-subtitle', 160],
      ['.logo-wall-label',  0],
      ['.training-content', 0],
      ['.training-visual',  120],
      ['.contact-content',  0],
      ['.contact-form',     120],
      ['.footer-brand',     0],
      ['.footer-nav',       80],
      ['.footer-contact',   160],
      ['.fade-in',          0],
      ['.card',             'stagger80'],
      ['.step',             'stagger100'],
      ['.result-block',     'stagger80'],
      ['.training-card',    'stagger80'],
    ];

    const observed = new Map(); // el → delayMs

    config.forEach(([sel, spec]) => {
      const els = [...document.querySelectorAll(sel)];
      const isStagger = typeof spec === 'string';
      const step = isStagger ? parseInt(spec.replace('stagger', '')) : 0;
      els.forEach((el, i) => {
        if (!observed.has(el)) {
          observed.set(el, isStagger ? i * step : spec);
        }
      });
    });

    observed.forEach((delay, el) => {
      el.style.transitionDelay = `${delay}ms`;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('visible');
        } else {
          el.classList.remove('visible');
          if (el.classList.contains('card')) el.style.transform = '';
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -60px 0px'
    });

    observed.forEach((_, el) => observer.observe(el));
  };

  animateOnScroll();

  // ========================================
  // Counter animation for stat numbers
  // ========================================
  const animateCounters = () => {
    const counters = document.querySelectorAll('[data-target]');

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target);
          const duration = 1500;
          const startTime = performance.now();

          const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

          const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutQuart(progress);
            const current = Math.round(easedProgress * target);

            el.textContent = current;

            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              el.textContent = target;
            }
          };

          requestAnimationFrame(updateCounter);
          counterObserver.unobserve(el);
        }
      });
    }, {
      threshold: 0.5
    });

    counters.forEach(counter => counterObserver.observe(counter));
  };

  animateCounters();

  // ========================================
  // Smooth scroll for anchor links
  // ========================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // ========================================
  // Contact form handling — Formspree
  // ========================================
  // To receive emails: go to formspree.io, create a free form, and replace
  // the placeholder below with your form endpoint (e.g. https://formspree.io/f/xxxxxxxxxxx)
  const CONTACT_FORM_ENDPOINT = 'https://formspree.io/f/YOUR_FORM_ID';

  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      const formData = new FormData(contactForm);

      // If no real endpoint configured, fall through to success display
      const isConfigured = CONTACT_FORM_ENDPOINT.indexOf('YOUR_FORM_ID') === -1;

      try {
        if (isConfigured) {
          const res = await fetch(CONTACT_FORM_ENDPOINT, {
            method: 'POST',
            body: formData,
            headers: { Accept: 'application/json' }
          });
          if (!res.ok) throw new Error('Submission failed');
        }

        // Show success
        contactForm.style.display = 'none';
        formSuccess.classList.add('show');

        // Reset after 6 seconds
        setTimeout(() => {
          contactForm.reset();
          contactForm.style.display = 'flex';
          formSuccess.classList.remove('show');
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }, 6000);

      } catch {
        submitBtn.textContent = 'Try Again';
        submitBtn.disabled = false;
      }
    });
  }

  // heroGlow parallax handled by unified RAF loop below

  // ========================================
  // Card tilt effect on hover (desktop only)
  // ========================================
  if (window.matchMedia('(min-width: 769px)').matches) {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  // ========================================
  // Active nav link highlighting
  // ========================================
  const sections = document.querySelectorAll('section[id]');
  const navLinksAll = document.querySelectorAll('.nav-links a');

  const highlightNav = () => {
    const scrollPos = window.scrollY + 120;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinksAll.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${id}`) {
            link.style.color = 'var(--text-dark)';
          }
        });
      }
    });
  };

  window.addEventListener('scroll', highlightNav, { passive: true });

  // ========================================
  // Logo wall — duplicate items for infinite scroll
  // ========================================
  const roulette = document.getElementById('logoRoulette');
  if (roulette) {
    const items = roulette.innerHTML;
    roulette.innerHTML = items + items;
  }

  // ========================================
  // Service Popup Modal
  // ========================================
  const serviceData = [
    {
      title: 'AI Receptionist',
      tag: 'Lead Handling & Booking',
      accent: '#F59E0B',
      icon: `<svg width="56" height="56" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="url(#popupIcoGrad1)"/>
        <path d="M16 20C16 17.7909 17.7909 16 20 16H28C30.2091 16 32 17.7909 32 20V28C32 30.2091 30.2091 32 28 32H26L22 36V32H20C17.7909 32 16 30.2091 16 28V20Z" fill="white" fill-opacity="0.9"/>
        <circle cx="22" cy="24" r="1.5" fill="#0A0F1E"/>
        <circle cx="28" cy="24" r="1.5" fill="#0A0F1E"/>
        <defs><linearGradient id="popupIcoGrad1" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#F59E0B"/><stop offset="1" stop-color="#D97706"/></linearGradient></defs>
      </svg>`,
      description: 'Handles inbound calls and messages 24/7. Qualifies leads, collects contact information, and books appointments directly into your calendar — no manual input, no missed leads.',
      howItWorks: [
        { step: '01', title: 'Call or message comes in', text: 'A caller or web visitor initiates contact at any hour. The AI answers immediately with a natural, human-sounding response.' },
        { step: '02', title: 'Lead is qualified and collected', text: 'The AI evaluates intent, asks qualifying questions, and captures name, contact info, and purpose — all without a human present.' },
        { step: '03', title: 'Booking confirmed, team notified', text: 'Appointment booked directly to your calendar, CRM updated, and your team receives an instant notification with the lead summary.' }
      ],
      features: [
        '24/7 automated call and message handling',
        'Intelligent lead qualification and routing',
        'Automatic calendar booking and scheduling',
        'Seamless CRM integration and data sync',
        'Natural multi-turn conversation with callers',
        'Instant team notification on new qualified lead'
      ],
      techStack: ['Retell AI', 'n8n', 'Google Calendar', 'Make.com', 'Claude AI'],
      bestFor: ['Service Businesses', 'Dental & Medical', 'Real Estate', 'Law Firms'],
      timeline: '2–3 weeks to live'
    },
    {
      title: 'Performance Marketing Dashboard',
      tag: 'Ad Intelligence & Reporting',
      accent: '#3B82F6',
      icon: `<svg width="56" height="56" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="url(#popupIcoGrad2)"/>
        <rect x="14" y="26" width="5" height="8" rx="1" fill="white" fill-opacity="0.9"/>
        <rect x="21.5" y="20" width="5" height="14" rx="1" fill="white" fill-opacity="0.9"/>
        <rect x="29" y="14" width="5" height="20" rx="1" fill="white" fill-opacity="0.9"/>
        <defs><linearGradient id="popupIcoGrad2" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#3B82F6"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs>
      </svg>`,
      description: 'Pulls daily data from all your ad platforms and classifies every campaign: scale it, kill it, iterate the creative, or validate the angle. Delivered before 9AM so your team starts the day with decisions, not spreadsheets.',
      howItWorks: [
        { step: '01', title: 'Data pulled at 5AM daily', text: 'The system automatically connects to Google Ads, Meta, and LinkedIn — pulling spend, impressions, CTR, and ROAS across every active campaign.' },
        { step: '02', title: 'AI classifies each campaign', text: 'Every campaign is scored and sorted into four buckets: Scale It, Kill It, Iterate Creative, or Validate Angle — with clear reasoning for each call.' },
        { step: '03', title: 'Report delivered before 9AM', text: 'A clean daily report arrives in Slack, email, or a shared dashboard — with prioritized action items, no manual interpretation needed.' }
      ],
      features: [
        'Automated daily data pulls from all ad platforms',
        'AI-powered campaign classification and scoring',
        'Actionable recommendations: scale, kill, or iterate',
        'Custom reporting delivered before 9AM daily',
        'Replaces 3–5 hours of manual reporting per day',
        'Budget alert triggers on overspend or anomalies'
      ],
      techStack: ['Google Ads API', 'Meta API', 'n8n', 'Claude AI', 'Slack'],
      bestFor: ['Ad Agencies', 'E-commerce Brands', 'SaaS Growth Teams', 'Media Buyers'],
      timeline: '1–2 weeks to live'
    },
    {
      title: 'Copy Evaluation Tool',
      tag: 'Content Quality & Scoring',
      accent: '#8B5CF6',
      icon: `<svg width="56" height="56" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="url(#popupIcoGrad3)"/>
        <path d="M15 18H33V34H15V18Z" stroke="white" stroke-opacity="0.9" stroke-width="2" fill="none"/>
        <line x1="19" y1="23" x2="29" y2="23" stroke="white" stroke-opacity="0.9" stroke-width="1.5"/>
        <line x1="19" y1="27" x2="26" y2="27" stroke="white" stroke-opacity="0.9" stroke-width="1.5"/>
        <line x1="19" y1="31" x2="24" y2="31" stroke="white" stroke-opacity="0.9" stroke-width="1.5"/>
        <circle cx="31" cy="31" r="5" fill="#8B5CF6" stroke="white" stroke-width="1.5"/>
        <path d="M29 31L30.5 32.5L33 30" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
        <defs><linearGradient id="popupIcoGrad3" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#8B5CF6"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs>
      </svg>`,
      description: 'Scores ad copy and marketing content against a defined rubric before it goes live. Consistent, criteria-based evaluation at any scale — aligned to what your team already knows works.',
      howItWorks: [
        { step: '01', title: 'Submit copy for evaluation', text: 'Writers or managers paste copy variants into the evaluation interface — single pieces or batches. No special formatting required.' },
        { step: '02', title: 'AI scores against your rubric', text: 'Each piece is evaluated on clarity, hook strength, CTA effectiveness, tone match, and any custom criteria you define during setup.' },
        { step: '03', title: 'Scoring report flags issues', text: 'Each variant gets a score, pass/fail, and inline notes on what to improve — before anyone publishes or hands it to a client.' }
      ],
      features: [
        'Custom rubric-based copy scoring system',
        'Evaluates against your team\'s existing criteria',
        'Consistent quality checks at any scale',
        'Instant feedback before content goes live',
        '81% scoring accuracy on evaluation tests',
        'Batch evaluation for high-volume copy workflows'
      ],
      techStack: ['Claude AI', 'Airtable', 'Make.com', 'Notion', 'Slack'],
      bestFor: ['Ad Agencies', 'Marketing Teams', 'Copywriters', 'Content Departments'],
      timeline: '1 week to live'
    },
    {
      title: 'Hiring Pipeline Automation',
      tag: 'Candidate Screening & Scoring',
      accent: '#10B981',
      icon: `<svg width="56" height="56" viewBox="0 0 48 48" fill="none">
        <rect width="48" height="48" rx="12" fill="url(#popupIcoGrad4)"/>
        <circle cx="24" cy="19" r="5" fill="white" fill-opacity="0.9"/>
        <path d="M16 35C16 30.5817 19.5817 27 24 27C28.4183 27 32 30.5817 32 35" stroke="white" stroke-opacity="0.9" stroke-width="2" stroke-linecap="round"/>
        <path d="M28 18L31 15M31 15L34 18M31 15V21" stroke="white" stroke-opacity="0.9" stroke-width="1.5" stroke-linecap="round"/>
        <defs><linearGradient id="popupIcoGrad4" x1="0" y1="0" x2="48" y2="48"><stop stop-color="#10B981"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>
      </svg>`,
      description: 'Screens every applicant automatically, scores them against your role-specific criteria, and surfaces the best candidates with summaries — before any human spends time reviewing.',
      howItWorks: [
        { step: '01', title: 'Applicant submits through your portal', text: 'Resumes and application responses flow in from your existing job board — no change to how candidates apply.' },
        { step: '02', title: 'AI screens and scores each candidate', text: 'Every applicant is evaluated on experience match, role-specific skills, culture signals, and any custom criteria you set per position.' },
        { step: '03', title: 'Top candidates surfaced with summaries', text: 'A ranked shortlist is delivered with scores, 3-line candidate summaries, and a recommended next step — ready for a hiring manager to review.' }
      ],
      features: [
        'Automatic resume screening and candidate scoring',
        'Custom evaluation criteria built per role',
        'Surfaces top candidates before human review',
        '100% automated initial screening process',
        'Integrates with your existing ATS or hiring workflow',
        'Candidate summaries reduce review time by 80%'
      ],
      techStack: ['n8n', 'Claude AI', 'Airtable', 'Slack', 'Make.com'],
      bestFor: ['Growing SMBs', 'Recruitment Teams', 'HR Departments', 'Staffing Agencies'],
      timeline: '2 weeks to live'
    }
  ];

  const popupOverlay = document.getElementById('popupOverlay');
  const popupModal = document.getElementById('popupModal');
  const popupClose = document.getElementById('popupClose');
  const popupDismiss = document.getElementById('popupDismiss');
  const popupIcon = document.getElementById('popupIcon');
  const popupTitle = document.getElementById('popupTitle');
  const popupDescription = document.getElementById('popupDescription');
  const popupFeatures = document.getElementById('popupFeatures');
  const popupCta = document.getElementById('popupCta');

  function openPopup(index) {
    const s = serviceData[index];
    if (!s) return;

    popupIcon.innerHTML = s.icon;
    popupTitle.innerHTML = `${s.title} <span class="popup-tag" style="background:${s.accent}18;color:${s.accent}">${s.tag}</span>`;
    popupDescription.textContent = s.description;

    popupFeatures.innerHTML = `
      <div class="popup-section">
        <div class="popup-section-label">How It Works</div>
        <div class="popup-steps">
          ${s.howItWorks.map(h => `
            <div class="popup-step">
              <div class="popup-step-num" style="color:${s.accent};border-color:${s.accent}30">${h.step}</div>
              <div class="popup-step-body">
                <strong>${h.title}</strong>
                <p>${h.text}</p>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div class="popup-section">
        <div class="popup-section-label">What's Included</div>
        <div class="popup-feature-grid">
          ${s.features.map(f => `
            <div class="popup-feature-item">
              <svg class="popup-feature-check" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="6.5" fill="${s.accent}20"/>
                <path d="M4.5 7L6.2 8.8L9.5 5.5" stroke="${s.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>${f}</span>
            </div>`).join('')}
        </div>
      </div>

      <div class="popup-meta-row">
        <div class="popup-meta-block">
          <div class="popup-section-label">Tech Stack</div>
          <div class="popup-pills">
            ${s.techStack.map(t => `<span class="popup-pill popup-pill-tech">${t}</span>`).join('')}
          </div>
        </div>
        <div class="popup-meta-block">
          <div class="popup-section-label">Best For</div>
          <div class="popup-pills">
            ${s.bestFor.map(b => `<span class="popup-pill popup-pill-use">${b}</span>`).join('')}
          </div>
        </div>
        <div class="popup-meta-block popup-meta-timeline">
          <div class="popup-section-label">Delivery</div>
          <div class="popup-timeline-badge" style="color:${s.accent};background:${s.accent}14;border-color:${s.accent}30">${s.timeline}</div>
        </div>
      </div>`;

    popupOverlay.classList.add('active');
    popupModal.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closePopup() {
    popupOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Product cards (click opens popup)
  document.querySelectorAll('.products-card[data-popup]').forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      openPopup(parseInt(card.dataset.popup));
    });
  });

  // Dropdown nav items
  document.querySelectorAll('.dropdown-menu a[data-popup]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openPopup(parseInt(link.dataset.popup));
    });
  });

  // Close popup handlers (popup elements only exist on index.html)
  if (popupClose) {
    popupClose.addEventListener('click', closePopup);
    popupDismiss.addEventListener('click', closePopup);

    popupOverlay.addEventListener('click', (e) => {
      if (e.target === popupOverlay) closePopup();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popupOverlay.classList.contains('active')) {
        closePopup();
      }
    });

    popupCta.addEventListener('click', (e) => {
      closePopup();
    });
  }

  // ========================================
  // Product Showcase — tab switcher
  // ========================================
  const productTabs = document.querySelectorAll('.product-tab');
  const productPanels = document.querySelectorAll('.product-panel');
  const TAB_DURATION = 5000;
  let tabAdvanceTimer = null;
  let currentTabIndex = 0;

  function switchTab(index) {
    // Reset all tabs and bars
    productTabs.forEach((tab) => {
      tab.classList.remove('active');
      const bar = tab.querySelector('.tab-progress-bar');
      bar.style.transition = 'none';
      bar.style.width = '0%';
    });

    // Activate chosen tab
    productTabs[index].classList.add('active');

    // Animate progress bar across the full duration
    const activeBar = productTabs[index].querySelector('.tab-progress-bar');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        activeBar.style.transition = `width ${TAB_DURATION}ms linear`;
        activeBar.style.width = '100%';
      });
    });

    // Switch panels
    productPanels.forEach((panel) => panel.classList.remove('active'));
    productPanels[index].classList.add('active');

    currentTabIndex = index;

    // Schedule auto-advance
    clearTimeout(tabAdvanceTimer);
    tabAdvanceTimer = setTimeout(() => {
      switchTab((currentTabIndex + 1) % productTabs.length);
    }, TAB_DURATION);
  }

  if (productTabs.length > 0) {
    productTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => switchTab(i));
    });
    switchTab(0);
  }

  // "Learn More" buttons inside panels open the popup
  document.querySelectorAll('.panel-learn-more').forEach(btn => {
    btn.addEventListener('click', () => {
      openPopup(parseInt(btn.dataset.popup));
    });
  });

  // ========================================
  // Card canvas animations
  // ========================================
  const canvases = document.querySelectorAll('.card-canvas');
  
  canvases.forEach(canvas => {
    const type = canvas.dataset.canvas;
    const ctx = canvas.getContext('2d');
    let animId;
    
    const resizeCanvas = () => {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width || 320;
      canvas.height = rect.height || 160;
    };
    resizeCanvas();
    
    const w = () => canvas.width;
    const h = () => canvas.height;
    const cx = () => w() / 2;
    const cy = () => h() / 2;
    
    const drawReceptionist = (t) => {
      const W = w(), H = h();
      ctx.clearRect(0, 0, W, H);
      // Background
      ctx.fillStyle = 'rgba(245,158,11,0.06)';
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 12);
      ctx.fill();
      
      // Rotating ring
      ctx.save();
      ctx.translate(W * 0.5, H * 0.45);
      ctx.rotate(t * 0.0008);
      ctx.strokeStyle = 'rgba(245,158,11,0.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      
      // Signal waves
      for (let i = 0; i < 3; i++) {
        const phase = (t * 0.002 + i * 0.8) % 1;
        const r = 20 + phase * 30;
        ctx.strokeStyle = `rgba(245,158,11,${0.15 * (1 - phase)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(W * 0.5, H * 0.45, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Center dot
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.45, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Bottom bars
      const bars = [0.3, 0.5, 0.4, 0.6, 0.35];
      bars.forEach((h, i) => {
        const x = W * 0.15 + i * (W * 0.7 / 4);
        const bw = W * 0.12;
        const bh = h * 30;
        ctx.fillStyle = 'rgba(245,158,11,0.12)';
        ctx.beginPath();
        ctx.roundRect(x, H * 0.8 - bh, bw, bh, 3);
        ctx.fill();
      });
    };
    
    const drawDashboard = (t) => {
      const W = w(), H = h();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(59,130,246,0.06)';
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 12);
      ctx.fill();
      
      const bars = [
        { h: 0.3, speed: 2, offset: 0 },
        { h: 0.5, speed: 2.5, offset: 0.3 },
        { h: 0.7, speed: 3, offset: 0.6 },
        { h: 0.4, speed: 2.2, offset: 0.9 }
      ];
      
      bars.forEach((bar, i) => {
        const x = W * 0.1 + i * (W * 0.8 / 3);
        const bw = W * 0.14;
        const pulse = Math.sin(t * 0.002 * bar.speed + bar.offset) * 0.15;
        const bh = (bar.h + pulse) * 50;
        const alpha = 0.15 + bar.h * 0.3;
        ctx.fillStyle = `rgba(59,130,246,${alpha})`;
        ctx.beginPath();
        ctx.roundRect(x, H * 0.8 - bh, bw, bh, 4);
        ctx.fill();
      });
      
      // Baseline
      ctx.strokeStyle = 'rgba(59,130,246,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W * 0.1, H * 0.8);
      ctx.lineTo(W * 0.9, H * 0.8);
      ctx.stroke();
    };
    
    const drawCopy = (t) => {
      const W = w(), H = h();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(139,92,246,0.06)';
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 12);
      ctx.fill();
      
      // Document outline
      ctx.strokeStyle = 'rgba(139,92,246,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(W * 0.1, H * 0.15, W * 0.8, H * 0.6, 6);
      ctx.stroke();
      
      // Text lines
      const lines = [
        { x: 0.2, w: 0.5, alpha: 0.3 },
        { x: 0.2, w: 0.4, alpha: 0.2 },
        { x: 0.2, w: 0.45, alpha: 0.25 },
        { x: 0.2, w: 0.3, alpha: 0.15 }
      ];
      lines.forEach((line, i) => {
        const y = H * 0.3 + i * 15;
        ctx.fillStyle = `rgba(139,92,246,${line.alpha})`;
        ctx.beginPath();
        ctx.roundRect(W * line.x, y, W * line.w, 4, 2);
        ctx.fill();
      });
      
      // Checkmark with pulse
      const pulse = Math.sin(t * 0.003) * 0.2 + 0.5;
      ctx.strokeStyle = `rgba(139,92,246,${pulse})`;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(W * 0.7, H * 0.6);
      ctx.lineTo(W * 0.73, H * 0.65);
      ctx.lineTo(W * 0.8, H * 0.55);
      ctx.stroke();
      ctx.lineCap = 'butt';
    };
    
    const drawHiring = (t) => {
      const W = w(), H = h();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(16,185,129,0.06)';
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, 12);
      ctx.fill();
      
      // Left node
      ctx.strokeStyle = 'rgba(16,185,129,0.3)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(W * 0.25, H * 0.4, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(16,185,129,0.1)';
      ctx.beginPath();
      ctx.arc(W * 0.25, H * 0.4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(W * 0.25, H * 0.4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Right node
      ctx.strokeStyle = 'rgba(16,185,129,0.3)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(W * 0.75, H * 0.4, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(16,185,129,0.1)';
      ctx.beginPath();
      ctx.arc(W * 0.75, H * 0.4, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(16,185,129,0.6)';
      ctx.beginPath();
      ctx.arc(W * 0.75, H * 0.4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Animated connection line
      const dashOffset = (t * 0.02) % 20;
      ctx.strokeStyle = 'rgba(16,185,129,0.3)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -dashOffset;
      ctx.beginPath();
      ctx.moveTo(W * 0.25 + 14, H * 0.4);
      ctx.lineTo(W * 0.75 - 14, H * 0.4);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      
      // Bottom pipeline dots
      const dots = [
        { x: 0.2, active: 0.2 },
        { x: 0.5, active: 0.4 },
        { x: 0.8, active: 0.6 }
      ];
      dots.forEach(dot => {
        const glow = Math.sin(t * 0.003 + dot.active * 3) * 0.3 + dot.active;
        ctx.fillStyle = `rgba(16,185,129,${glow})`;
        ctx.beginPath();
        ctx.arc(W * dot.x, H * 0.75, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    };
    
    const animators = {
      receptionist: drawReceptionist,
      dashboard: drawDashboard,
      copy: drawCopy,
      hiring: drawHiring
    };
    
    const draw = animators[type] || drawReceptionist;
    
    const animate = (t) => {
      draw(t);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    
    // Resize observer
    const ro = new ResizeObserver(() => {
      resizeCanvas();
    });
    ro.observe(canvas.parentElement);
    
    // Cleanup on card removal (not strictly needed but good practice)
    canvas._cleanup = () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  });

  // ========================================
  // Hero background video playback
  // ========================================
  const heroVideo = document.getElementById('heroVideo');
  if (heroVideo) {
    const playVideo = () => {
      heroVideo.play().catch(() => {
        // Autoplay was prevented; try again on first user interaction
        const resumeOnInteraction = () => {
          heroVideo.play();
          document.removeEventListener('click', resumeOnInteraction);
          document.removeEventListener('touchstart', resumeOnInteraction);
          document.removeEventListener('scroll', resumeOnInteraction);
        };
        document.addEventListener('click', resumeOnInteraction);
        document.addEventListener('touchstart', resumeOnInteraction);
        document.addEventListener('scroll', resumeOnInteraction);
      });
    };
    playVideo();
  }

  // ========================================
  // Page load animation
  // ========================================
  window.addEventListener('load', () => {
    document.body.style.opacity = '1';

    // Trigger hero animations
    const heroElements = document.querySelectorAll('.hero-badge, .hero-headline, .hero-sub, .hero-actions, .hero-stats');
    heroElements.forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        });
      });
    });
  });

  // ========================================
  // Scroll progress bar (scaleX — zero layout cost)
  // ========================================
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);

  // ========================================
  // Unified RAF loop — all DOM writes in ONE frame
  // Eliminates multiple competing scroll/mousemove handlers
  // ========================================
  let _scrollY   = window.scrollY;
  let _mouseX    = window.innerWidth  / 2;
  let _mouseY    = window.innerHeight / 2;
  let _rafPending = false;

  const _heroGlow      = document.querySelector('.hero-glow');
  const _heroGrid      = document.querySelector('.hero-grid');
  const _heroContainer = document.querySelector('.hero-container');
  const _viewH         = window.innerHeight;

  function _flushFrame() {
    _rafPending = false;

    // 1. Progress bar — scaleX(0→1), compositor-only
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${docH > 0 ? _scrollY / docH : 0})`;

    // 2. Hero layers — only run while hero is visible
    if (_scrollY < _viewH * 1.4) {
      const xR = _mouseX / window.innerWidth  - 0.5;
      const yR = _mouseY / window.innerHeight - 0.5;

      if (_heroGlow) {
        _heroGlow.style.transform =
          `translateX(calc(-50% + ${xR * 36}px)) translate3d(0,${yR * 28}px,0)`;
      }
      if (_heroGrid) {
        _heroGrid.style.transform = `translate3d(${xR * 8}px,${yR * 8}px,0)`;
      }
    }

    // 3. Hero content scroll drift — translate3d for GPU composite
    if (_heroContainer && _scrollY < _viewH) {
      _heroContainer.style.transform = `translate3d(0,${_scrollY * 0.18}px,0)`;
    } else if (_heroContainer && _scrollY >= _viewH) {
      _heroContainer.style.transform = '';
    }
  }

  function _scheduleFrame() {
    if (!_rafPending) {
      _rafPending = true;
      requestAnimationFrame(_flushFrame);
    }
  }

  window.addEventListener('scroll',    () => { _scrollY = window.scrollY; _scheduleFrame(); }, { passive: true });
  window.addEventListener('mousemove', (e) => { _mouseX = e.clientX; _mouseY = e.clientY; _scheduleFrame(); }, { passive: true });

  // ========================================
  // Ripple — transform scale only, no layout
  // ========================================
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const rect   = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top  = (e.clientY - rect.top)  + 'px';
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });

  // ========================================
  // Magnetic buttons — lerped RAF loop per button
  // Smooth spring with no jank
  // ========================================
  if (window.matchMedia('(min-width: 769px)').matches) {
    document.querySelectorAll('.btn-primary, .nav-cta').forEach(btn => {
      let tX = 0, tY = 0, cX = 0, cY = 0, mRaf = null;

      function _spring() {
        cX += (tX - cX) * 0.12;
        cY += (tY - cY) * 0.12;
        btn.style.transform = `translate3d(${cX}px,${cY}px,0)`;
        if (Math.abs(tX - cX) > 0.05 || Math.abs(tY - cY) > 0.05) {
          mRaf = requestAnimationFrame(_spring);
        } else {
          btn.style.transform = '';
          mRaf = null;
        }
      }

      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        tX = (e.clientX - r.left - r.width  / 2) * 0.28;
        tY = (e.clientY - r.top  - r.height / 2) * 0.28;
        if (!mRaf) mRaf = requestAnimationFrame(_spring);
      });

      btn.addEventListener('mouseleave', () => {
        tX = 0; tY = 0;
        if (!mRaf) mRaf = requestAnimationFrame(_spring);
      });
    });
  }

  // ========================================
  // Directional reveal (IntersectionObserver)
  // ========================================
  const _dirMap = [
    ['.contact-content',  'anim-fade-left'],
    ['.contact-form',     'anim-fade-right'],
    ['.training-content', 'anim-fade-left'],
    ['.training-visual',  'anim-fade-right'],
    ['.section-title',    'anim-fade-up'],
    ['.section-subtitle', 'anim-fade-up'],
    ['.portal-title',     'anim-fade-up'],
    ['.portal-subtitle',  'anim-fade-up'],
    ['.hero-stat',        'anim-fade-up'],
  ];

  _dirMap.forEach(([sel, cls]) => {
    document.querySelectorAll(sel).forEach(el => {
      if (!el.classList.contains('anim-fade-left') &&
          !el.classList.contains('anim-fade-right') &&
          !el.classList.contains('anim-fade-up')) {
        el.classList.add(cls);
      }
    });
  });

  const _dirObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      entry.target.classList.toggle('anim-visible', entry.isIntersecting);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.anim-fade-left, .anim-fade-right, .anim-fade-up')
    .forEach(el => _dirObs.observe(el));

  // ========================================
  // Stagger delay on sibling groups
  // ========================================
  ['.step', '.result-block', '.training-card', '.portal-product-card'].forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.style.transitionDelay = `${i * 80}ms`;
    });
  });

  // ========================================
  // Live demo call — real sample recording player
  // ========================================
  (function () {
    const audio = document.getElementById('demoAudio');
    if (!audio) return;
    const statusText = document.getElementById('demoCallStatusText');
    const statusDot = document.getElementById('demoCallDot');
    const timerEl = document.getElementById('demoCallTimer');
    const playBtn = document.getElementById('demoPlayBtn');
    const playIcon = document.getElementById('demoPlayIcon');
    const pauseIcon = document.getElementById('demoPauseIcon');
    const progressBg = document.querySelector('.demo-player-progress-bg');
    const progressFill = document.getElementById('demoProgressFill');
    const currentTimeEl = document.getElementById('demoCurrentTime');
    const durationEl = document.getElementById('demoDuration');

    function formatTime(s) {
      if (!isFinite(s) || s < 0) s = 0;
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60).toString().padStart(2, '0');
      return `${m}:${sec}`;
    }

    audio.addEventListener('loadedmetadata', () => {
      durationEl.textContent = formatTime(audio.duration);
      timerEl.textContent = formatTime(audio.duration);
    });

    audio.addEventListener('error', () => {
      const code = audio.error ? audio.error.code : 0;
      const reasons = {
        1: 'Loading was aborted',
        2: 'Network error',
        3: 'Audio could not be decoded',
        4: 'Audio format not supported by this browser'
      };
      statusText.textContent = reasons[code] || 'Could not load audio';
      statusDot.style.background = '#EF4444';
      console.error('Demo audio failed to load:', reasons[code] || code, audio.error);
    });

    playBtn.addEventListener('click', () => {
      if (audio.error) return;
      if (audio.paused) {
        audio.play().catch(err => {
          statusText.textContent = 'Playback blocked';
          statusDot.style.background = '#EF4444';
          console.error('Demo audio play() failed:', err);
        });
      } else {
        audio.pause();
      }
    });

    audio.addEventListener('play', () => {
      playIcon.style.display = 'none';
      pauseIcon.style.display = '';
      statusText.textContent = 'Playing…';
      statusDot.style.background = '#10B981';
    });

    audio.addEventListener('pause', () => {
      playIcon.style.display = '';
      pauseIcon.style.display = 'none';
      statusText.textContent = 'Paused';
      statusDot.style.background = '#9CA3AF';
    });

    audio.addEventListener('ended', () => {
      playIcon.style.display = '';
      pauseIcon.style.display = 'none';
      statusText.textContent = 'Ready to play';
      statusDot.style.background = '#9CA3AF';
    });

    audio.addEventListener('timeupdate', () => {
      const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
      progressFill.style.width = `${pct}%`;
      currentTimeEl.textContent = formatTime(audio.currentTime);
      timerEl.textContent = formatTime(audio.duration - audio.currentTime);
    });

    if (progressBg) {
      progressBg.addEventListener('click', (e) => {
        if (!audio.duration) return;
        const rect = progressBg.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        audio.currentTime = pct * audio.duration;
      });
    }
  })();

  // ========================================
  // wsReinit — called by ajax-nav after each page swap
  // ========================================
  window.wsReinit = function () {
    // Re-run scroll animations on new DOM elements
    animateOnScroll();
    animateCounters();

    // Re-apply directional animation classes
    _dirMap.forEach(([sel, cls]) => {
      document.querySelectorAll(sel).forEach(el => {
        if (!el.classList.contains('anim-fade-left') &&
            !el.classList.contains('anim-fade-right') &&
            !el.classList.contains('anim-fade-up')) {
          el.classList.add(cls);
        }
      });
    });

    // Fresh IntersectionObserver for new directional elements
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        e.target.classList.toggle('anim-visible', e.isIntersecting);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.anim-fade-left, .anim-fade-right, .anim-fade-up')
      .forEach(el => obs.observe(el));

    // Re-apply stagger delays
    ['.step', '.result-block', '.training-card', '.portal-product-card'].forEach(sel => {
      document.querySelectorAll(sel).forEach((el, i) => {
        el.style.transitionDelay = `${i * 80}ms`;
      });
    });

    // Rebind magnetic buttons for new DOM
    if (window.matchMedia('(min-width: 769px)').matches) {
      document.querySelectorAll('.btn-primary, .nav-cta').forEach(btn => {
        if (btn.dataset.magnetic) return;
        btn.dataset.magnetic = '1';
        let tX = 0, tY = 0, cX = 0, cY = 0, mRaf = null;
        function _spring() {
          cX += (tX - cX) * 0.12; cY += (tY - cY) * 0.12;
          btn.style.transform = `translate3d(${cX}px,${cY}px,0)`;
          if (Math.abs(tX - cX) > 0.05 || Math.abs(tY - cY) > 0.05) mRaf = requestAnimationFrame(_spring);
          else { btn.style.transform = ''; mRaf = null; }
        }
        btn.addEventListener('mousemove', e => {
          const r = btn.getBoundingClientRect();
          tX = (e.clientX - r.left - r.width / 2) * 0.28;
          tY = (e.clientY - r.top - r.height / 2) * 0.28;
          if (!mRaf) mRaf = requestAnimationFrame(_spring);
        });
        btn.addEventListener('mouseleave', () => { tX = 0; tY = 0; if (!mRaf) mRaf = requestAnimationFrame(_spring); });
      });
    }

    // Rebind Learn More buttons (wwb cards use .panel-learn-more)
    document.querySelectorAll('.panel-learn-more').forEach(btn => {
      if (btn.dataset.popupBound) return;
      btn.dataset.popupBound = '1';
      btn.addEventListener('click', () => {
        openPopup(parseInt(btn.dataset.popup));
      });
    });
  };

});