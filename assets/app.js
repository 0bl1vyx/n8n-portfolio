/* ==========================================================================
   Main Page Controller: Case Studies, Modal Drawer, and Workflow Simulator
   ========================================================================== */

(function () {
  'use strict';

  const {
    PRIMARY_EMAIL,
    escapeHtml,
    highlightJson,
    copyText,
    initTheme,
    getViewMode,
    setViewMode,
    initViewMode,
    closeLightbox,
    bindLightbox,
    renderCaseStudy
  } = window.PortfolioShared;

  const CATEGORIES = ['All', 'AI Agents', 'Marketing & Ops', 'APIs & Webhooks'];

  let allProjects = [];
  let activeCategory = 'All';
  let lastFocusedEl = null;
  let openModalProjectId = null;

  /* --- Interactive Simulator Scenarios --- */
  const SIM_SCENARIOS = {
    'lead-routing': {
      label: 'Lead Qualification & Routing',
      steps: [
        {
          id: 'trigger',
          title: 'Webhook Trigger',
          kind: 'POST /webhook/agency-lead',
          businessTitle: 'Lead Submits Form',
          businessKind: 'Instant Capture',
          latency: '18ms',
          desc: 'Captures inbound Framer/Webflow form submission and normalizes contact fields.',
          businessDesc: 'The moment a prospect fills out your website inquiry form, their details are captured automatically.',
          businessOutcome: 'No lead sits unread in an inbox. Contact details, company size, and inquiry notes are organized within milliseconds.',
          businessBullets: [
            'Captures form inquiry immediately without manual copy-paste',
            'Prepares prospect name, company, and budget for instant review'
          ],
          payload: {
            event: 'form.submitted',
            received_at: '2026-12-02T10:14:22Z',
            lead: {
              name: 'Rohan Chatterjee',
              company: 'ScaleCart D2C',
              email: 'rohan@scalecart.example',
              monthly_ad_spend: 'INR 6.5L',
              message: 'Looking to automate Meta + Shopify reporting and HubSpot lead sync.'
            }
          }
        },
        {
          id: 'llm',
          title: 'LLM Extraction & Scoring',
          kind: 'Structured Output Chain',
          businessTitle: 'AI Scores Lead Fit',
          businessKind: 'Smart Qualification',
          latency: '640ms',
          desc: 'Extracts intent, budget tier, and required stack integrations into strict JSON.',
          businessDesc: 'Reads the message to understand budget tier, urgency, and which tools the prospect uses.',
          businessOutcome: 'Your team instantly knows this is a high-priority retainer fit needing Meta Ads, Shopify, and HubSpot support.',
          businessBullets: [
            'Scores inquiry quality automatically (High-Priority Retainer)',
            'Identifies tools and services requested before a rep opens the thread'
          ],
          payload: {
            model: 'claude-sonnet / openrouter',
            classification: {
              intent_score: 92,
              tier: 'High-Priority Agency Retainer',
              detected_stack: ['Meta Ads', 'Shopify', 'HubSpot'],
              recommended_owner: 'automation-pod-kolkata'
            }
          }
        },
        {
          id: 'validate',
          title: 'Validation & Error Check',
          kind: 'JS Code + Dedup Guard',
          businessTitle: 'Duplicate & Quality Check',
          businessKind: 'Safety Guardrail',
          latency: '12ms',
          desc: 'Verifies business email syntax, checks CRM idempotency key, and prevents duplicate pings.',
          businessDesc: 'Verifies the email address is real and checks the CRM so existing leads never get duplicated.',
          businessOutcome: 'Protects your CRM from fake emails and repeat entries before notifying the sales team.',
          businessBullets: [
            'Confirms valid business email and blocks spam submissions',
            'Prevents duplicate deal creation if the prospect submits twice'
          ],
          payload: {
            checks: {
              email_syntax_valid: true,
              disposable_domain: false,
              duplicate_in_hubspot: false,
              idempotency_key: 'lead_rohan_scalecart_20261202'
            },
            route_branch: 'qualified_fast_track'
          }
        },
        {
          id: 'output',
          title: 'CRM / Slack Output',
          kind: 'HubSpot + Slack Dispatch',
          businessTitle: 'CRM Updated & Team Alerted',
          businessKind: 'Instant Handoff',
          latency: '190ms',
          desc: 'Upserts HubSpot deal, posts structured summary to #new-leads, and queues tailored reply.',
          businessDesc: 'Creates the HubSpot deal, pings the sales channel in Slack, and queues a personalized reply.',
          businessOutcome: 'Sales receives a clean summary in Slack and a tailored first reply is ready—cutting response time under 1 minute.',
          businessBullets: [
            'HubSpot deal created automatically with full inquiry notes',
            'Sales team alerted in Slack with a ready-to-send reply draft'
          ],
          payload: {
            status: '200 OK',
            hubspot_deal_id: 'hs_deal_88412',
            slack_channel: '#sales-qualified-leads',
            auto_draft_ready: true,
            total_execution_ms: 860
          }
        }
      ]
    },
    'content-linkedin': {
      label: 'Content Research to LinkedIn Draft',
      steps: [
        {
          id: 'trigger',
          title: 'Schedule & Feed Trigger',
          kind: 'Cron 08:30 IST + RSS/Search',
          businessTitle: 'Daily Topic Monitoring',
          businessKind: 'Morning Scan',
          latency: '42ms',
          desc: 'Pulls niche industry updates and client changelog notes for weekly authority content.',
          businessDesc: 'Automatically gathers fresh industry news and useful notes each morning at 8:30 AM.',
          businessOutcome: 'No more staring at a blank page—relevant talking points are gathered before your workday starts.',
          businessBullets: [
            'Collects timely industry updates automatically every morning',
            'Filters for practical topics relevant to agency clients'
          ],
          payload: {
            trigger: 'schedule_daily_0830_ist',
            sources_fetched: 6,
            top_signal: {
              source: 'n8n Release & SaaS Ops Digest',
              topic: 'Deterministic JSON validation after LLM extraction nodes',
              url: 'https://ops-digest.example/structured-outputs'
            }
          }
        },
        {
          id: 'llm',
          title: 'LLM Angle & Draft Synthesis',
          kind: 'Voice-Calibrated Chain',
          businessTitle: 'AI Writes Draft Post',
          businessKind: 'Brand Voice Drafting',
          latency: '790ms',
          desc: 'Distills technical insight into a hook, 3-bullet breakdown, and clean LinkedIn post JSON.',
          businessDesc: 'Turns the selected topic into a concise hook, clear bullet takeaways, and a discussion question.',
          businessOutcome: 'Produces a sharp, readable LinkedIn post draft matched to your founder or agency voice.',
          businessBullets: [
            'Structures an opening hook and three clear takeaways',
            'Keeps copy concise, practical, and free of fluff'
          ],
          payload: {
            post_structure: {
              hook: 'Most AI automations fail in production for one boring reason: unvalidated JSON.',
              key_points: [
                'Never let an LLM write directly into financial sheets.',
                'Add a JS validation node for regex, date, and sum checks.',
                'Route failures to an Error queue instead of silent drops.'
              ],
              cta: 'How do you handle schema guardrails in your workflows?'
            }
          }
        },
        {
          id: 'validate',
          title: 'Validation & Policy Check',
          kind: 'Length + Claim Guard',
          businessTitle: 'Quality & Tone Check',
          businessKind: 'Editorial Guardrail',
          latency: '14ms',
          desc: 'Checks character limits, bans cliché buzzwords, and confirms source attribution exists.',
          businessDesc: 'Verifies post length, removes overused buzzwords, and attaches the original source link.',
          businessOutcome: 'Ensures every draft meets editorial standards and stays accurate before reaching human review.',
          businessBullets: [
            'Confirms post length fits LinkedIn best practices',
            'Blocks generic AI clichés and keeps source links attached'
          ],
          payload: {
            validation: {
              char_count: 684,
              within_linkedin_limit: true,
              banned_cliches_found: 0,
              source_url_attached: true
            },
            approval_required: true
          }
        },
        {
          id: 'output',
          title: 'Notion / Slack Review Output',
          kind: 'Notion Draft + Slack Ping',
          businessTitle: 'Queued for One-Click Approval',
          businessKind: 'Team Review',
          latency: '215ms',
          desc: 'Saves ready-to-publish draft in Notion Content Queue and notifies founder on Slack.',
          businessDesc: 'Saves the finished draft in Notion and notifies the content lead in Slack for quick approval.',
          businessOutcome: 'Consistent founder/agency publishing in 5 minutes a week instead of hours of manual writing.',
          businessBullets: [
            'Draft saved cleanly in your Notion content calendar',
            'Content lead pinged on Slack when ready for final review'
          ],
          payload: {
            status: '201 Created',
            notion_page_status: 'Ready for Review',
            slack_notified: '@content-lead',
            total_execution_ms: 1061
          }
        }
      ]
    },
    'client-reporting': {
      label: 'Automated Client Reporting',
      steps: [
        {
          id: 'trigger',
          title: 'Monday 09:00 IST Trigger',
          kind: 'Schedule + Ad/GA4 Fetch',
          businessTitle: 'Weekly Metrics Collected',
          businessKind: 'Automated Pull',
          latency: '310ms',
          desc: 'Pulls 7-day Meta Ads, Google Ads, and CRM conversion metrics per active client.',
          businessDesc: 'Collects last week’s ad spend, lead volume, and booked calls every Monday morning.',
          businessOutcome: 'Account managers start Monday with fresh client numbers already pulled—zero spreadsheet exporting.',
          businessBullets: [
            'Pulls 7-day ad spend, leads, and call bookings automatically',
            'Eliminates manual CSV downloads across ad dashboards'
          ],
          payload: {
            client: 'UrbanBrew Roasters',
            period: '2026-11-25 to 2026-12-01',
            raw_metrics: {
              ad_spend_inr: 42000,
              leads: 138,
              qualified_calls: 31,
              cpl_inr: 304.35
            }
          }
        },
        {
          id: 'llm',
          title: 'LLM Variance Summary',
          kind: 'Analyst Prompt Chain',
          businessTitle: 'Plain-English Performance Summary',
          businessKind: 'Executive Insights',
          latency: '580ms',
          desc: 'Translates week-over-week metric deltas into concise executive bullet points.',
          businessDesc: 'Compares this week against last week and writes clear client-ready takeaways.',
          businessOutcome: 'Explains what improved (e.g., lower cost per lead) and recommends next week’s focus in clear English.',
          businessBullets: [
            'Highlights week-over-week cost-per-lead improvements',
            'Suggests concrete next-week campaign optimizations'
          ],
          payload: {
            executive_summary: [
              'CPL dropped 11.4% WoW after pausing two underperforming broad ad sets.',
              'Retargeting campaign generated 19 of 31 booked calls at INR 218 CPL.'
            ],
            next_week_action: 'Shift 15% budget into top-performing carousel creative.'
          }
        },
        {
          id: 'validate',
          title: 'Math & Null-Field Check',
          kind: 'Code Node Audit',
          businessTitle: 'Numbers Verified Automatically',
          businessKind: 'Accuracy Check',
          latency: '9ms',
          desc: 'Verifies CPL = spend / leads, guards against division-by-zero, and checks API freshness.',
          businessDesc: 'Double-checks every calculation and confirms no missing campaign metrics before sending.',
          businessOutcome: 'Prevents embarrassing reporting typos from ever reaching a client.',
          businessBullets: [
            'Verifies spend-to-lead math before report generation',
            'Flags missing data early instead of sending blank rows'
          ],
          payload: {
            audit: {
              cpl_verified: true,
              api_sync_complete: true,
              anomaly_detected: false
            },
            ready_to_send: true
          }
        },
        {
          id: 'output',
          title: 'Sheets + Slack/Email Output',
          kind: 'Master Ledger + Digest',
          businessTitle: 'Report Logged & Shared',
          businessKind: 'Client Ready',
          latency: '240ms',
          desc: 'Appends weekly snapshot to Google Sheets and posts client digest to account Slack.',
          businessDesc: 'Updates the master client tracker and sends the weekly summary to the account team.',
          businessOutcome: 'Saves hours of Monday reporting across every retainer client with 100% consistent formatting.',
          businessBullets: [
            'Master KPI spreadsheet updated automatically every week',
            'Formatted weekly digest delivered to the account Slack channel'
          ],
          payload: {
            status: '200 OK',
            sheet_tab: 'Weekly_KPIs_Q4',
            slack_thread: '#client-urbanbrew',
            total_execution_ms: 1139
          }
        }
      ]
    }
  };

  let activeSimKey = 'lead-routing';
  let simTimerIds = [];
  let simRunning = false;
  let lastSimIndex = 0;
  let lastSimDone = [];

  /* --- Filter Tabs & Project Cards --- */
  function renderFilterTabs() {
    const bar = document.getElementById('filter-bar');
    if (!bar) return;
    bar.innerHTML = CATEGORIES.map((cat) => {
      const count =
        cat === 'All'
          ? allProjects.length
          : allProjects.filter((p) => (p.categories || []).includes(cat)).length;
      const activeClass = cat === activeCategory ? 'active' : '';
      return `
        <button type="button" class="filter-tab ${activeClass}" data-filter="${escapeHtml(cat)}" aria-pressed="${cat === activeCategory}">
          ${escapeHtml(cat)} <span style="opacity:0.65;">(${count})</span>
        </button>
      `;
    }).join('');

    bar.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter');
        renderFilterTabs();
        renderProjectGrid();
      });
    });
  }

  function renderProjectGrid() {
    const grid = document.getElementById('project-grid');
    if (!grid) return;

    const isTechnical = getViewMode() === 'technical';
    const filtered =
      activeCategory === 'All'
        ? allProjects
        : allProjects.filter((p) => (p.categories || []).includes(activeCategory));

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">No workflows match "${escapeHtml(activeCategory)}".</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((project) => {
        const flow = isTechnical
          ? Array.isArray(project.mini_flow) ? project.mini_flow : []
          : Array.isArray(project.business_flow) ? project.business_flow : project.mini_flow || [];
        const flowHtml = flow
          .map((step, i) => {
            const arrow = i < flow.length - 1 ? '<span class="mini-arrow" aria-hidden="true">-&gt;</span>' : '';
            return `<span class="mini-node">${escapeHtml(step)}</span>${arrow}`;
          })
          .join('');

        const outcomeText = isTechnical
          ? project.outcome || project.description
          : project.business_outcome || project.outcome || project.description;
        const cardTags = isTechnical
          ? (project.tags || []).slice(0, 3)
          : (project.business_tags || project.tags || []).slice(0, 3);

        return `
          <button type="button" class="workflow-card" data-project-id="${escapeHtml(project.id)}">
            <div class="card-top">
              <span class="card-type">${escapeHtml(project.type)}</span>
              <span class="card-metric">${escapeHtml(project.metric)}</span>
            </div>
            <h3 class="card-title">${escapeHtml(project.title)}</h3>
            <p class="card-outcome">${escapeHtml(outcomeText)}</p>
            <div class="mini-flow" aria-label="Workflow flow preview">
              ${flowHtml}
            </div>
            <div class="card-footer">
              <div class="tag-row">
                ${cardTags.map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`).join('')}
              </div>
              <span class="card-cta">${isTechnical ? 'Inspect' : 'View Story'} -&gt;</span>
            </div>
          </button>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-project-id]').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-project-id');
        openProjectModal(id, card);
      });
    });
  }

  /* --- Modal Drawer --- */
  function openProjectModal(projectId, triggerEl) {
    const project = allProjects.find((p) => p.id === projectId);
    const modal = document.getElementById('case-study-modal');
    const body = document.getElementById('modal-body');
    const titleEl = document.getElementById('modal-header-title');
    if (!project || !modal || !body) return;

    openModalProjectId = project.id;
    lastFocusedEl = triggerEl || document.activeElement;
    if (titleEl) titleEl.textContent = `${project.title} // Case Study`;

    renderCaseStudy(body, project, { showStandaloneLink: true });
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    const closeBtn = modal.querySelector('[data-modal-close]');
    if (closeBtn) closeBtn.focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById('case-study-modal');
    if (!modal || !modal.classList.contains('open')) return;
    openModalProjectId = null;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function bindModal() {
    const modal = document.getElementById('case-study-modal');
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-modal-close]')) {
        closeProjectModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const lb = document.getElementById('lightbox');
        if (lb && lb.classList.contains('open')) {
          closeLightbox();
        } else {
          closeProjectModal();
        }
      }
    });
  }

  /* --- Simulator --- */
  function clearSimTimers() {
    simTimerIds.forEach((id) => clearTimeout(id));
    simTimerIds = [];
    simRunning = false;
  }

  function setSimStatus(state, label) {
    const pill = document.getElementById('sim-status-pill');
    if (!pill) return;
    pill.className = `sim-status-pill ${state}`;
    pill.textContent = label;
  }

  function renderSimTabs() {
    const container = document.getElementById('sim-scenarios');
    if (!container) return;
    container.innerHTML = Object.entries(SIM_SCENARIOS)
      .map(([key, cfg]) => {
        const active = key === activeSimKey ? 'active' : '';
        return `<button type="button" class="sim-tab ${active}" data-sim-key="${escapeHtml(key)}">${escapeHtml(cfg.label)}</button>`;
      })
      .join('');

    container.querySelectorAll('[data-sim-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        clearSimTimers();
        activeSimKey = btn.getAttribute('data-sim-key');
        renderSimTabs();
        renderSimNodes(0, []);
        setSimStatus('', 'IDLE // Click Run Simulation');
      });
    });
  }

  function renderSimNodes(activeIndex, doneIndices) {
    lastSimIndex = activeIndex;
    lastSimDone = doneIndices;

    const canvas = document.getElementById('sim-canvas');
    const payloadBox = document.getElementById('sim-payload');
    const bizPanel = document.getElementById('sim-biz-panel');
    const stepLabel = document.getElementById('sim-step-label');
    if (!canvas || !payloadBox) return;

    const isTechnical = getViewMode() === 'technical';
    const scenario = SIM_SCENARIOS[activeSimKey];
    const steps = scenario.steps;
    const selectedStep = steps[activeIndex] || steps[0];

    canvas.innerHTML = steps
      .map((step, i) => {
        const isActive = i === activeIndex;
        const isDone = doneIndices.includes(i);
        const cls = isActive ? 'is-active' : isDone ? 'is-done' : '';
        const badgeText = isDone && !isActive ? 'OK' : String(i + 1).padStart(2, '0');
        const stepTitle = isTechnical ? step.title : step.businessTitle || step.title;
        const stepDesc = isTechnical ? step.desc : step.businessDesc || step.desc;
        return `
          <button type="button" class="sim-node ${cls}" data-step-idx="${i}">
            <span class="sim-node-badge">${badgeText}</span>
            <div class="sim-node-meta">
              <div class="sim-node-top">
                <span class="sim-node-title">${escapeHtml(stepTitle)}</span>
                <span class="sim-node-latency">${escapeHtml(step.latency)}</span>
              </div>
              <p class="sim-node-desc">${escapeHtml(stepDesc)}</p>
            </div>
          </button>
        `;
      })
      .join('');

    if (stepLabel) {
      const kindLabel = isTechnical ? selectedStep.kind : selectedStep.businessKind || selectedStep.kind;
      stepLabel.textContent = `STEP ${String(activeIndex + 1).padStart(2, '0')} // ${kindLabel}`;
    }

    payloadBox.innerHTML = highlightJson(selectedStep.payload);

    if (bizPanel) {
      const bullets = Array.isArray(selectedStep.businessBullets) ? selectedStep.businessBullets : [];
      bizPanel.innerHTML = `
        <div>
          <div class="sim-biz-badge">Step ${String(activeIndex + 1).padStart(2, '0')} Outcome &bull; ${escapeHtml(selectedStep.businessKind || 'Business Impact')}</div>
          <h3 class="sim-biz-title">${escapeHtml(selectedStep.businessTitle || selectedStep.title)}</h3>
          <p class="sim-biz-outcome">${escapeHtml(selectedStep.businessOutcome || selectedStep.desc)}</p>
          <ul class="clean-list" style="margin-top: 1rem;">
            ${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <div class="sim-biz-footer">
          <span style="font-size: 0.78rem; color: var(--text-muted);">Step ${activeIndex + 1} of ${steps.length} &mdash; select any step to preview</span>
          <button type="button" class="btn btn-secondary btn-sm" data-sim-switch-tech>Inspect Raw JSON -&gt;</button>
        </div>
      `;
      const simTechBtn = bizPanel.querySelector('[data-sim-switch-tech]');
      if (simTechBtn) {
        simTechBtn.addEventListener('click', () => setViewMode('technical'));
      }
    }

    canvas.querySelectorAll('[data-step-idx]').forEach((nodeBtn) => {
      nodeBtn.addEventListener('click', () => {
        if (simRunning) return;
        const idx = Number(nodeBtn.getAttribute('data-step-idx'));
        renderSimNodes(idx, doneIndices);
      });
    });
  }

  function runSimulation() {
    clearSimTimers();
    simRunning = true;
    const scenario = SIM_SCENARIOS[activeSimKey];
    const total = scenario.steps.length;
    const done = [];

    const runBtn = document.getElementById('sim-run-btn');
    if (runBtn) runBtn.textContent = 'Running...';
    setSimStatus('running', 'EXECUTING PIPELINE');

    scenario.steps.forEach((_, idx) => {
      const timer = setTimeout(() => {
        if (idx > 0) done.push(idx - 1);
        renderSimNodes(idx, [...done]);

        if (idx === total - 1) {
          const finishTimer = setTimeout(() => {
            done.push(idx);
            simRunning = false;
            renderSimNodes(idx, [...done]);
            setSimStatus('done', '200 OK // Execution Complete');
            if (runBtn) runBtn.textContent = 'Run Simulation';
          }, 650);
          simTimerIds.push(finishTimer);
        }
      }, idx * 700);

      simTimerIds.push(timer);
    });
  }

  function initSimulator() {
    renderSimTabs();
    renderSimNodes(0, []);
    setSimStatus('', 'IDLE // Click Run Simulation');

    const runBtn = document.getElementById('sim-run-btn');
    const copyBtn = document.getElementById('sim-copy-btn');
    if (runBtn) runBtn.addEventListener('click', runSimulation);
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const pre = document.getElementById('sim-payload');
        if (pre) copyText(pre.textContent, 'Copied simulation payload!');
      });
    }
  }

  /* --- Load Projects --- */
  async function loadProjects() {
    const grid = document.getElementById('project-grid');
    if (!grid) return;

    try {
      const res = await fetch('projects.json');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      allProjects = await res.json();
      renderFilterTabs();
      renderProjectGrid();
    } catch (err) {
      console.error('Failed to load projects.json:', err);
      grid.innerHTML = `
        <div class="empty-state">
          Unable to load workflow catalog right now. Refresh or view repositories directly on
          <a href="https://github.com/0bl1vyx" target="_blank" rel="noopener noreferrer" style="color: var(--accent); text-decoration: underline;">GitHub</a>.
        </div>
      `;
    }
  }

  /* --- Copy Email & Mobile Nav --- */
  function bindUtilityControls() {
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await copyText(PRIMARY_EMAIL, `Copied ${PRIMARY_EMAIL}`);
        if (ok && btn.dataset.originalLabel === undefined) {
          btn.dataset.originalLabel = btn.textContent;
        }
        if (ok) {
          const labelSpan = btn.querySelector('[data-copy-label]') || btn;
          const prev = labelSpan.textContent;
          labelSpan.textContent = 'Copied!';
          setTimeout(() => {
            labelSpan.textContent = prev;
          }, 1800);
        }
      });
    });

    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (menuBtn && drawer) {
      const closeDrawer = () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      };
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });
      document.addEventListener('click', (e) => {
        if (drawer.classList.contains('open') && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
          closeDrawer();
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
          closeDrawer();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initViewMode();
    bindUtilityControls();
    bindModal();
    bindLightbox();
    initSimulator();
    loadProjects();

    document.addEventListener('viewmodechange', () => {
      renderProjectGrid();
      renderSimNodes(lastSimIndex, lastSimDone);
      if (openModalProjectId) {
        const project = allProjects.find((p) => p.id === openModalProjectId);
        const modalBody = document.getElementById('modal-body');
        if (project && modalBody) {
          renderCaseStudy(modalBody, project, { showStandaloneLink: true });
        }
      }
    });
  });
})();
