    /* =============================================
       AI Insights — Page-specific JS
       ============================================= */

    (function () {

      /* ─────────────────────────────────────────
         1. FILTER TABS
         ───────────────────────────────────────── */
      var filterBar   = document.getElementById('filterBar');
      var articlesGrid = document.getElementById('articlesGrid');

      if (filterBar && articlesGrid) {

        // Count articles per category for badge display
        // Tab data-filter values: all | voice-ai | marketing | hiring | strategy | implementation
        // Card data-category values match those filter keys
        var allCards = Array.from(articlesGrid.querySelectorAll('.article-card'));

        function countForFilter(filterVal) {
          if (filterVal === 'all') return allCards.length;
          return allCards.filter(function (c) {
            return c.dataset.category === filterVal;
          }).length;
        }

        // Inject count badges into each tab
        filterBar.querySelectorAll('.filter-tab').forEach(function (tab) {
          var count = countForFilter(tab.dataset.filter);
          var badge = document.createElement('span');
          badge.className = 'tab-count';
          badge.textContent = count;
          tab.appendChild(badge);
        });

        // Apply filter: hide/show cards with GPU-safe opacity + scale
        function applyFilter(filterVal) {
          allCards.forEach(function (card) {
            var matches = filterVal === 'all' || card.dataset.category === filterVal;

            // Add transition class for smooth animation
            card.classList.add('filter-transition');

            if (matches) {
              // Make visible: remove display:none first so transition can run
              card.style.display = '';
              // Force reflow so the browser registers the element before animating in
              void card.offsetWidth;
              requestAnimationFrame(function () {
                card.classList.remove('is-hidden');
              });
            } else {
              requestAnimationFrame(function () {
                card.classList.add('is-hidden');
                // After the transition ends, collapse the card space
                card.addEventListener('transitionend', function handler(e) {
                  if (e.propertyName === 'opacity' && card.classList.contains('is-hidden')) {
                    card.style.display = 'none';
                  }
                  card.removeEventListener('transitionend', handler);
                });
              });
            }
          });
        }

        filterBar.addEventListener('click', function (e) {
          var tab = e.target.closest('.filter-tab');
          if (!tab) return;

          filterBar.querySelectorAll('.filter-tab').forEach(function (t) {
            t.classList.remove('active');
          });
          tab.classList.add('active');

          applyFilter(tab.dataset.filter);
        });
      }


      /* ─────────────────────────────────────────
         2. NEWSLETTER FORM
         ───────────────────────────────────────── */
      var newsletterForm  = document.querySelector('.newsletter-form');
      var newsletterBtn   = document.querySelector('.newsletter-btn');
      var newsletterInput = document.querySelector('.newsletter-input');

      // Inject error message element after the form
      var errorMsg = null;
      if (newsletterForm) {
        errorMsg = document.createElement('p');
        errorMsg.className = 'newsletter-error-msg';
        errorMsg.textContent = 'Please enter a valid email address.';
        newsletterForm.insertAdjacentElement('afterend', errorMsg);
      }

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      var submitting = false;

      if (newsletterBtn && newsletterInput) {
        newsletterBtn.addEventListener('click', function () {
          if (submitting) return;

          var val = newsletterInput.value.trim();

          // Validate
          if (!emailRegex.test(val)) {
            newsletterInput.classList.add('has-error');
            if (errorMsg) errorMsg.classList.add('visible');
            newsletterInput.focus();
            return;
          }

          // Clear error state
          newsletterInput.classList.remove('has-error');
          if (errorMsg) errorMsg.classList.remove('visible');

          // Disable button and show loading state
          submitting = true;
          newsletterBtn.disabled = true;
          newsletterBtn.textContent = 'Subscribing…';

          // Fake 600ms network call
          setTimeout(function () {
            // Replace the entire form block with success state
            var successEl = document.createElement('div');
            successEl.className = 'newsletter-success';
            successEl.innerHTML =
              '<svg width="20" height="20" viewBox="0 0 20 20" fill="none">' +
                '<circle cx="10" cy="10" r="9" stroke="#059669" stroke-width="1.8"/>' +
                '<path d="M6 10l3 3 5-5" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
              '</svg>' +
              '<span>You\'re in. One insight per week.</span>';

            newsletterForm.replaceWith(successEl);
            if (errorMsg && errorMsg.parentNode) errorMsg.remove();
          }, 600);
        });

        newsletterInput.addEventListener('input', function () {
          newsletterInput.classList.remove('has-error');
          if (errorMsg) errorMsg.classList.remove('visible');
        });
      }


      /* ─────────────────────────────────────────
         3 & 4. ARTICLE DRAWER
         ───────────────────────────────────────── */

      // Article content keyed by card title (first ~8 words as lookup key)
      var articleContent = {
        'What an AI Receptionist Actually Does on a Monday Morning': {
          category: 'Voice AI',
          catClass: 'cat-voice',
          date: 'June 9, 2026',
          readTime: '8 min read',
          body: '<p>By 8:30AM, before a single human starts their shift, a well-configured AI receptionist has already handled 12 inbound calls, qualified 4 leads, and booked 2 appointments. This isn\'t a future scenario — it\'s what happens every day across WS Agency client accounts.</p>' +
                '<h4>What the call logs actually show</h4>' +
                '<p>The first call comes in at 7:04AM — a service inquiry from a customer in a different time zone. The AI collects name, contact, service needed, and preferred callback time. It pushes a structured JSON record into the CRM and sets a follow-up task for the sales rep who comes online at 9.</p>' +
                '<p>Calls 2 through 6 are a mix: two price inquiries (handled with a scripted value-response and soft close to schedule a consultation), one angry callback (de-escalated and escalated to a human flag), and two voicemails the AI transcribes, categorizes, and routes automatically.</p>' +
                '<p>By noon, the system has logged every interaction, tagged intents, and surfaced a daily summary to the owner — which calls turned into appointments, which leads need follow-up, and which callers hung up before being served (a metric most businesses have never tracked before).</p>' +
                '<h4>The numbers that matter</h4>' +
                '<p>Across our client base, AI receptionists handle between 60% and 78% of all inbound volume without human involvement. The remaining calls are flagged — not dropped. Average response latency is under 1.2 seconds. No hold music. No missed calls after hours. The ROI math is simple: a human receptionist at $18/hour works 8 hours. An AI receptionist works 24. The cost per handled call drops by roughly 85%.</p>' +
                '<p>The detail that surprises most business owners: callers rarely notice. Satisfaction scores on AI-handled calls run within 4 points of human-handled calls when the script is well-built and the handoff logic is clean.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>For a multi-location HVAC company, we built a voice AI receptionist that handles new service requests, emergency dispatch triage, appointment rescheduling, and after-hours coverage across 3 phone lines simultaneously. The system integrates directly with their ServiceTitan CRM — no manual data entry. When a caller describes an issue, the AI classifies urgency, assigns the job to the right technician queue, and confirms the booking via SMS before the call ends.</p>' +
                '<p>Before the build: the company missed an average of 22 after-hours calls per week, with no record of who called or why. After: zero missed calls, every interaction logged, and a 31% increase in booked service calls within the first 60 days — driven entirely by capturing demand that previously went unanswered.</p>' +
                '<p>The build took 9 days: 3 for telephony setup and voice model tuning, 4 for CRM integration and data mapping, 2 for testing across edge cases (accents, background noise, partial information). Ongoing maintenance averages 2 hours per month.</p>'
        },
        'The Daily Ad Report You Should Have But Don\'t': {
          category: 'Marketing',
          catClass: 'cat-marketing',
          date: 'June 5, 2026',
          readTime: '7 min read',
          body: '<p>Every morning your ad platforms — Meta, Google, TikTok — generate dozens of signals: CTR shifts, CPM spikes, budget pacing anomalies, creative fatigue flags. Almost nobody looks at them before noon. By then you\'ve already burned hours of budget on campaigns that should have been paused at 7AM.</p>' +
                '<h4>What a real daily report looks like</h4>' +
                '<p>We build automated morning reports that pull from ad platform APIs at 6AM, compare yesterday\'s performance against the prior 7-day rolling average, and flag anything outside a defined threshold — CPM up 40%, CTR down 25%, a single ad set consuming 60% of budget with below-target ROAS.</p>' +
                '<p>The report lands in Slack or email by 6:30AM. One page. No dashboards to log into. Decisions made before coffee goes cold. Each flagged item includes the metric, the threshold it crossed, and a suggested action — pause, reallocate budget, or review the creative. Not a data dump. An action list.</p>' +
                '<h4>The budget math</h4>' +
                '<p>On a $10,000/month ad budget, catching a mis-configured campaign three hours earlier than you normally would saves an average of $200–$400 per incident. Most businesses have 2–3 of these incidents per month. That\'s $400–$1,200 in recovered budget — often more than the cost of building the automation in the first place.</p>' +
                '<p>The real win isn\'t the money. It\'s the mental shift: from reactive fire-fighting to proactive optimization. Your media buyer spends time on strategy, not spreadsheet archaeology.</p>' +
                '<h4>Beyond the morning report</h4>' +
                '<p>The most advanced version of this system doesn\'t just report — it acts. Budget reallocation rules can be set to trigger automatically: if an ad set hits a ROAS threshold by 10AM, shift 20% of its budget from underperformers automatically. Human review still happens, but the obvious moves execute without waiting for a person to log in.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>For a DTC e-commerce brand spending $85,000/month across Meta and Google, we built a unified performance monitoring system that pulls from both platform APIs, normalizes the data into a shared schema, and runs anomaly detection every hour from 5AM to 10PM.</p>' +
                '<p>The Slack report includes: yesterday\'s blended ROAS vs. 7-day average, top 3 performing ad sets with creative thumbnails, bottom 3 with specific failure reasons, and any budget pacing alerts. The whole message is scannable in under 60 seconds.</p>' +
                '<p>In the first month, the team caught a Meta pixel misconfiguration within 90 minutes of it occurring — a problem that previously went undetected for 2 days and cost $6,400 in misattributed spend. The build paid for itself on day 11.</p>'
        },
        'Your First 100 Applicants Are Costing You More Than You Think': {
          category: 'Hiring',
          catClass: 'cat-hiring',
          date: 'May 29, 2026',
          readTime: '8 min read',
          body: '<p>Manual resume screening at $35/hour for 4 hours per role is $140 per hire cycle — and that\'s optimistic. Add a second reviewer, a scheduling coordinator, and the management overhead of tracking 100 PDF attachments across a shared inbox, and the real cost is often $350–$500 before a single interview is booked.</p>' +
                '<h4>What automated screening changes</h4>' +
                '<p>An AI screening pipeline ingests every application, extracts structured data (years of relevant experience, specific skills, location, salary expectations), scores against a rubric you define, and returns a ranked shortlist within minutes. The top 10% get an automated first-round scheduling link. The bottom 60% get a polite, personalized rejection. The middle 30% go into a watch queue.</p>' +
                '<p>Total human time required: reviewing the ranked shortlist, which takes 25 minutes instead of 4 hours. The screening itself — reading, comparing, debating — is gone. What remains is judgment: does this top-10 candidate feel right for the role?</p>' +
                '<h4>The consistency advantage</h4>' +
                '<p>Beyond cost, the bigger gain is consistency. Human screeners have bad days, biases, and attention fatigue. The 87th resume gets less careful reading than the 3rd. An AI rubric applies identical standards to all 100. You get a defensible, documented process — important for any business where hiring decisions carry legal weight.</p>' +
                '<p>We\'ve seen clients cut time-to-first-interview from 9 days to 36 hours. In competitive talent markets, that speed advantage closes candidates your competitors lose.</p>' +
                '<h4>The candidate experience side</h4>' +
                '<p>Automated rejections get a reputation for being cold. Done right, they\'re actually better than the industry average. A personalized rejection sent within 24 hours — acknowledging the role, thanking the candidate genuinely, and wishing them well — scores higher in candidate satisfaction surveys than the "we\'ll be in touch" silence that most companies default to. Speed and clarity are kindness.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>For a regional property management company hiring for 4–6 roles simultaneously, we built an end-to-end applicant processing system that connects directly to their job board (Indeed and LinkedIn), ingests every application as it arrives, and runs a structured extraction pass: role-specific experience years, required certifications, location match, compensation alignment, and red-flag detection (gaps, mismatched titles, incomplete applications).</p>' +
                '<p>Each application gets a score out of 100. The hiring manager receives a daily digest with the top 15 candidates ranked, each with a 3-line summary and the top 2 reasons for their ranking. Calendar invites go out automatically to top candidates via Calendly integration.</p>' +
                '<p>Results after 90 days: time-to-first-interview dropped from 11 days to 28 hours. Offer acceptance rate increased from 61% to 79% — attributed entirely to speed. HR coordinator time on screening dropped from 18 hours per week to 3.</p>'
        },
        'The Difference Between Automation and AI Automation': {
          category: 'AI Strategy',
          catClass: 'cat-strategy',
          date: 'May 22, 2026',
          readTime: '7 min read',
          body: '<p>Rule-based automation — the kind built on if/then logic, Zapier flows, or traditional RPA — breaks the moment something unexpected happens. A form field changes. A vendor updates their API response format. A customer sends a message your rules never anticipated. Then someone gets a support ticket at 2AM and the "automated" system turns into a manual fire drill.</p>' +
                '<h4>Where the two diverge</h4>' +
                '<p>AI automation doesn\'t execute rules. It interprets intent. When a customer emails "I need to move my appointment but I\'m not sure when," a rule-based system sees an unrecognized pattern and either fails silently or routes to a human. An AI system understands the request, checks availability, offers options, and completes the rescheduling — handling a thousand variations of that same sentence without new rules for each.</p>' +
                '<p>This matters enormously for customer-facing interactions, where language is inherently variable and the cost of a broken flow is a lost relationship.</p>' +
                '<h4>When rule-based is still the right choice</h4>' +
                '<p>Not everything needs AI. Moving data between two systems with a fixed schema? Rule-based is cheaper, faster, and more reliable. Generating invoices from a structured form? Same answer. Reserve AI for the processes where the inputs are unstructured, the outputs require judgment, or the exception rate on a rule-based system keeps climbing.</p>' +
                '<p>The highest-leverage implementations we\'ve built sit at the intersection: AI handles the ambiguous interpretation layer, rule-based systems execute the deterministic actions downstream. The AI decides what to do. The rules do it.</p>' +
                '<h4>The maintenance gap nobody talks about</h4>' +
                '<p>Rule-based systems require constant upkeep. Every time a vendor changes an API, every time your product adds a new SKU, every time a new exception type appears — the rules need updating. For a system with 200+ rules, that maintenance overhead becomes a part-time job. AI models are robust to surface-level changes because they generalize rather than pattern-match. The maintenance cost curve flips.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>For a B2B SaaS company with a high-volume support inbox, we replaced a 340-rule Zendesk routing system with an AI triage layer. The old system misclassified 18% of tickets (sending billing issues to technical support, feature requests to billing, etc.) because customers don\'t always describe their problems in the way rules expect.</p>' +
                '<p>The AI layer reads each incoming ticket, classifies intent across 11 categories, extracts key details (account ID, plan tier, urgency signals), and routes to the correct team with a pre-populated context card — so the agent who picks it up already knows the account history and the likely issue before they read the ticket body.</p>' +
                '<p>Misclassification dropped from 18% to under 2%. First-response time fell by 34% because agents stopped spending the first 3 minutes of every ticket figuring out what they were looking at. The build took 8 days and required zero changes to Zendesk — it sits in front of it as a pre-processing layer.</p>'
        },
        'How Long Does It Actually Take to Build an AI Agent?': {
          category: 'Implementation',
          catClass: 'cat-implementation',
          date: 'May 15, 2026',
          readTime: '6 min read',
          body: '<p>We track build time on every project. The honest answer: 3 days to 6 weeks, depending entirely on integration complexity — not the AI itself. The AI is usually the fastest part. The integrations, the access approvals, and the edge cases are what eat the calendar.</p>' +
                '<h4>The breakdown by system type</h4>' +
                '<p><strong>3–5 days:</strong> standalone agents with no deep system integrations. An AI that answers questions from a knowledge base, qualifies leads via a chat widget, or processes a single-source input and outputs to email or Slack. These projects move fast because there\'s no integration surface to negotiate.</p>' +
                '<p><strong>1–2 weeks:</strong> agents that read from or write to a CRM, booking system, or project management tool. The AI logic is straightforward; the time goes into API authentication, data mapping, and edge-case handling for the integration layer.</p>' +
                '<p><strong>3–6 weeks:</strong> multi-system agents with complex handoff logic, custom telephony integration, or agents that need to operate within an existing workflow that wasn\'t designed with automation in mind. These projects involve the most organizational coordination, not the most technical complexity.</p>' +
                '<h4>What actually slows things down</h4>' +
                '<p>Access. Getting credentials, API keys, and sandbox environments approved by a client\'s IT department accounts for roughly 40% of project delays. The second biggest factor: scope creep in week two, when stakeholders realize what\'s possible and want to expand the original brief.</p>' +
                '<p>Our standard advice: build the minimal version first, prove it works, then extend. Every week of scope addition before launch is a week the original problem goes unsolved.</p>' +
                '<h4>The testing phase people underestimate</h4>' +
                '<p>For any agent that handles real customer interactions, we run a structured adversarial testing phase: 200+ simulated inputs designed to find the edges — ambiguous requests, missing information, hostile tone, off-topic questions, attempts to extract information the agent shouldn\'t provide. A well-tested agent handles these gracefully. An undertested one becomes a customer service liability.</p>' +
                '<p>This phase takes 2–3 days on simple agents and up to a week on voice or complex multi-step agents. It\'s the phase most clients want to skip. It\'s the phase that determines whether the launch is smooth or chaotic.</p>' +
                '<h4>What WS Agency built — a timeline breakdown</h4>' +
                '<p>For a law firm needing an AI intake agent, here\'s the actual build log: Day 1–2: requirements mapping and intake form analysis. Day 3: knowledge base construction from 47 FAQs and practice area descriptions. Day 4–5: agent build and initial prompt engineering. Day 6–7: Clio CRM integration (matter creation, contact sync). Day 8–9: adversarial testing with 180 simulated intake scenarios. Day 10: client review and refinements. Day 11: soft launch to 20% of traffic. Day 14: full launch.</p>' +
                '<p>The agent now handles 71% of all website inquiries without human involvement — qualifying the lead, collecting matter details, and creating a pre-populated intake record in Clio. The firm\'s intake coordinator shifted from data entry to relationship management. Billable hours recovered: approximately 12 per week.</p>'
        },
        'Why Copy Evaluation Needs a Rubric, Not an Opinion': {
          category: 'Copy & Content',
          catClass: 'cat-copy',
          date: 'May 8, 2026',
          readTime: '6 min read',
          body: '<p>Ask five people to rate an ad and you get five different answers shaped by five different moods, preferences, and reference points. Put that same ad through a structured rubric and you get a score. Scores you can improve systematically. Opinions you just argue about.</p>' +
                '<h4>What a copy rubric actually measures</h4>' +
                '<p>A well-built evaluation rubric scores copy across six dimensions: clarity (can a 10-year-old understand the offer?), specificity (does it include a concrete number, timeframe, or result?), urgency (is there a reason to act now?), relevance (does it speak to a specific audience segment?), proof (does it include social signal, data, or credentials?), and CTA strength (is the next step unambiguous?).</p>' +
                '<p>Each dimension scores 1–5. Total score out of 30. Anything below 18 goes back for revision before spend. Anything above 24 gets priority placement in testing. The rubric removes the conversation about whether the copy is "good" — it focuses the conversation on which specific dimension to improve and by how much.</p>' +
                '<h4>The AI layer</h4>' +
                '<p>We\'ve built rubric evaluation into client workflows as an AI step: copy gets written, then automatically scored against the rubric before it reaches a human reviewer. The AI flags which specific dimensions are weak and suggests targeted improvements — not rewrites, targeted fixes. "Add a specific timeframe to the urgency line." "Replace the vague CTA with an action + benefit format."</p>' +
                '<p>The result: human review time on copy drops by roughly 60%, because the low-quality submissions are filtered and improved before they land in anyone\'s inbox. Creative directors spend time on judgment calls, not basic quality gates.</p>' +
                '<h4>What changes at scale</h4>' +
                '<p>The real advantage of a rubric-based system emerges when you\'re producing 50+ pieces of copy per week. Without a rubric, quality is inconsistent — brilliant one day, mediocre the next, and nobody can explain why. With a rubric and AI scoring, every piece of copy is measured against the same standard, the distribution of scores narrows over time, and the average score drifts upward as writers internalize what the rubric rewards.</p>' +
                '<p>We\'ve tracked this across 3 clients. In each case, average copy quality scores (measured by the rubric) increased by 18–24% within 60 days of implementation — not because the AI rewrote their copy, but because writers got faster feedback loops and learned what good actually looked like.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>For a performance marketing agency producing 200+ ad variations per month across 12 client accounts, we built a copy QA pipeline integrated into their Notion workflow. When a copywriter marks a piece as "ready for review," an automation triggers an AI scoring pass using a custom rubric calibrated to each client\'s audience and offer type.</p>' +
                '<p>The scored result — including dimension breakdown, flag explanations, and specific improvement suggestions — posts back into the Notion page as a comment within 90 seconds. Reviewers see the score before they read the copy, which changes how they approach the review: validating judgment rather than forming it from scratch.</p>' +
                '<p>Output: review cycle time cut from 3.2 days average to 1.1 days. Revision rounds per piece dropped from 2.4 to 1.3. The agency now handles 40% more client volume with the same creative team.</p>'
        },
        'Why Most AI Pilots Fail Before They Start (And How to Fix It)': {
          category: 'AI Strategy',
          catClass: 'cat-strategy',
          date: 'June 12, 2026',
          readTime: '9 min read',
          body: '<p>Most businesses approach AI wrong. They buy a tool first, then try to find a problem it solves. Or they pick the flashiest use case — "let\'s build a chatbot" — without asking whether a chatbot is actually the bottleneck. The businesses that get real ROI do the opposite: they start with one specific bottleneck, measure the cost of it, then find the right AI for that exact job.</p>' +
                '<h4>The framework we use with every new client</h4>' +
                '<p>Before any build starts, we run a 3-step process we call the Bottleneck Audit. First: map every process in the business that touches a human more than 10 times per week. Second: rank those processes by cost per touch (staff time × frequency × hourly rate). Third: identify which of the top 5 highest-cost processes has structured, repeatable inputs — because unstructured chaos doesn\'t automate cleanly.</p>' +
                '<p>The process that ranks highest on cost AND has the most structured input is your first AI project. Not the one that sounds most impressive in a board meeting. Not the one the CEO heard about at a conference. The one that is provably expensive and provably solvable.</p>' +
                '<h4>Why pilots fail</h4>' +
                '<p>The three failure patterns we see repeatedly: choosing a process that\'s too complex for a first build (multi-system, high-stakes, lots of exceptions), not measuring the baseline before starting (so there\'s no ROI case when it\'s done), and building for the technology rather than the handoff — creating a system that works in demo but requires a PhD to maintain when something breaks at 6PM on a Friday.</p>' +
                '<p>The fourth pattern, which nobody talks about: no single owner. When AI projects are owned by IT, they get built but not adopted. When they\'re owned by the business unit, they get adopted but not maintained. The pilots that succeed have one named person who is accountable for both the build and the outcome.</p>' +
                '<h4>The fix</h4>' +
                '<p>One process. One metric. One owner. Build it so the person who will use it daily could explain how it works. That\'s a successful AI pilot. Everything else is a research project dressed up as business transformation.</p>' +
                '<p>The businesses that scale AI fastest ship small wins quickly, build institutional confidence, and expand from a position of proven ROI rather than executive enthusiasm. The second project is always easier than the first — not because AI gets simpler, but because the organization has already learned how to work with it.</p>' +
                '<h4>What a failed pilot actually costs</h4>' +
                '<p>Beyond the build cost, a failed AI pilot carries a hidden tax: organizational skepticism. Teams that watched a "digital transformation initiative" produce nothing become resistant to the next attempt. Executives who championed a failed build become cautious about approving the next one. The window for AI adoption inside a business is not unlimited — failed pilots close it.</p>' +
                '<h4>What WS Agency built</h4>' +
                '<p>We ran a Bottleneck Audit for a 60-person professional services firm. Their highest-cost, most structured repeatable process: weekly client reporting — assembling data from 4 tools (HubSpot, Google Analytics, a project management system, and a billing platform) into a formatted PDF sent to 34 clients every Friday. It took a senior account manager 6 hours every week. That\'s $315/week in labor cost for a process with zero strategic value.</p>' +
                '<p>We built an automated reporting pipeline that pulls from all 4 APIs every Thursday night, generates client-specific reports using a templated format with AI-written executive summaries (tailored to each client\'s goals and last week\'s highlights), and sends them via email Friday at 8AM — 2 hours before the account manager would have started the task manually.</p>' +
                '<p>Build time: 11 days. Time savings: 6 hours per week. Annual labor recovered: $16,380. The account manager now uses that time for proactive client outreach — which generated $47,000 in upsell revenue in the first 6 months. The pilot was so visible internally that the firm approved 3 additional automation projects within 60 days of launch.</p>'
        }
      };

      // Build overlay + drawer DOM elements once
      var overlay = document.createElement('div');
      overlay.className = 'drawer-overlay';
      overlay.setAttribute('aria-hidden', 'true');

      var drawer = document.createElement('aside');
      drawer.className = 'article-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('aria-label', 'Article');

      drawer.innerHTML =
        '<div class="drawer-header">' +
          '<div class="drawer-category"></div>' +
          '<button class="drawer-close" aria-label="Close article">' +
            '<svg width="16" height="16" viewBox="0 0 16 16" fill="none">' +
              '<path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<h2 class="drawer-headline"></h2>' +
          '<div class="drawer-meta"></div>' +
          '<div class="drawer-content"></div>' +
        '</div>';

      document.body.appendChild(overlay);
      document.body.appendChild(drawer);

      var drawerCategoryEl = drawer.querySelector('.drawer-category');
      var drawerHeadlineEl = drawer.querySelector('.drawer-headline');
      var drawerMetaEl     = drawer.querySelector('.drawer-meta');
      var drawerContentEl  = drawer.querySelector('.drawer-content');
      var drawerClose      = drawer.querySelector('.drawer-close');

      function openDrawer(articleData, headline) {
        drawerCategoryEl.innerHTML = '<span class="article-category-tag ' + articleData.catClass + '">' + articleData.category + '</span>';
        drawerHeadlineEl.textContent = headline;
        drawerMetaEl.innerHTML =
          '<span>WS Agency</span>' +
          '<span class="drawer-meta-sep"></span>' +
          '<span>' + articleData.date + '</span>' +
          '<span class="drawer-meta-sep"></span>' +
          '<span>' + articleData.readTime + '</span>';
        drawerContentEl.innerHTML = articleData.body;

        // Scroll drawer body to top
        drawer.querySelector('.drawer-body').scrollTop = 0;

        // Lock body scroll
        document.body.style.overflow = 'hidden';

        // Show overlay + drawer
        overlay.classList.add('is-open');
        drawer.classList.add('is-open');
        drawer.removeAttribute('aria-hidden');
        drawerClose.focus();
      }

      function closeDrawer() {
        overlay.classList.remove('is-open');
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }

      // Close on overlay click
      overlay.addEventListener('click', closeDrawer);

      // Close on X button
      drawerClose.addEventListener('click', closeDrawer);

      // Close on Escape key
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeDrawer();
        }
      });

      // Helper: find article data from a title string
      function findArticleData(titleText) {
        // Exact match first
        if (articleContent[titleText]) return { data: articleContent[titleText], headline: titleText };
        // Partial match fallback
        var keys = Object.keys(articleContent);
        for (var i = 0; i < keys.length; i++) {
          if (titleText.indexOf(keys[i].substring(0, 20)) !== -1 || keys[i].indexOf(titleText.substring(0, 20)) !== -1) {
            return { data: articleContent[keys[i]], headline: keys[i] };
          }
        }
        return null;
      }

      // Wire up "Read →" links in article grid
      if (articlesGrid) {
        articlesGrid.addEventListener('click', function (e) {
          var link = e.target.closest('.article-read-link');
          if (!link) return;
          e.preventDefault();

          var card = link.closest('.article-card');
          if (!card) return;

          var titleEl = card.querySelector('.article-card-title');
          if (!titleEl) return;

          var titleText = titleEl.textContent.trim();
          var found = findArticleData(titleText);
          if (found) openDrawer(found.data, found.headline);
        });
      }

      // Wire up featured article "Read Article" button
      var featuredBtn = document.querySelector('.featured-body .btn-primary');
      if (featuredBtn) {
        featuredBtn.addEventListener('click', function (e) {
          e.preventDefault();
          var titleEl = document.querySelector('.featured-headline');
          var titleText = titleEl ? titleEl.textContent.trim() : '';
          var found = findArticleData(titleText);
          if (found) openDrawer(found.data, found.headline);
        });
      }


      /* ─────────────────────────────────────────
         5. SCROLL REVEAL — IntersectionObserver
         ───────────────────────────────────────── */

      // Article cards + related cards
      var revealTargets = document.querySelectorAll('.article-card, .related-card');

      var cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          } else {
            entry.target.classList.remove('visible');
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

      revealTargets.forEach(function (el, i) {
        el.style.transitionDelay = (i % 3) * 80 + 'ms';
        cardObserver.observe(el);
      });

      // Generic .anim-fade-up elements
      var fadeTargets = document.querySelectorAll('.anim-fade-up');

      var fadeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          } else {
            entry.target.classList.remove('visible');
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });

      fadeTargets.forEach(function (el, i) {
        el.style.transitionDelay = (i * 60) + 'ms';
        fadeObserver.observe(el);
      });

    }());
