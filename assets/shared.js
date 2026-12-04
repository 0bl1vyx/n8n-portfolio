/* ==========================================================================
   Shared Utilities, Theme, Syntax Highlighting & Case Study Renderer
   ========================================================================== */

(function (global) {
  'use strict';

  const PRIMARY_EMAIL = 'priyodas567@gmail.com';
  const THEME_KEY = 'priyo-portfolio-theme';
  const VIEW_KEY = 'priyo-portfolio-view';
  let toastTimer = null;

  function getViewMode() {
    try {
      return sessionStorage.getItem(VIEW_KEY) === 'technical' ? 'technical' : 'business';
    } catch (_) {
      return 'business';
    }
  }

  function applyViewMode(mode, shouldAnimate = false) {
    const resolved = mode === 'technical' ? 'technical' : 'business';
    document.documentElement.setAttribute('data-view', resolved);
    document.querySelectorAll('[data-view-btn]').forEach((btn) => {
      const btnMode = btn.getAttribute('data-view-btn');
      const isActive = btnMode === resolved;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    if (shouldAnimate) {
      document.querySelectorAll('main section, #project-container, #modal-body').forEach((el) => {
        el.classList.remove('view-fade');
        void el.offsetWidth;
        el.classList.add('view-fade');
      });
    }
  }

  function setViewMode(mode) {
    const resolved = mode === 'technical' ? 'technical' : 'business';
    try {
      sessionStorage.setItem(VIEW_KEY, resolved);
    } catch (_) {}
    applyViewMode(resolved, true);
    document.dispatchEvent(new CustomEvent('viewmodechange', { detail: { mode: resolved } }));
  }

  function initViewMode() {
    applyViewMode(getViewMode(), false);
    document.querySelectorAll('[data-view-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetMode = btn.getAttribute('data-view-btn');
        if (targetMode !== getViewMode()) {
          setViewMode(targetMode);
        }
      });
    });
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function highlightJson(data) {
    const raw = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    const escaped = escapeHtml(raw);
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'json-num';
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? 'json-key' : 'json-str';
        } else if (/true|false/.test(match)) {
          cls = 'json-bool';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  }

  function showToast(message) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = `<span style="color: var(--accent);">●</span><span>${escapeHtml(message)}</span>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 2200);
  }

  async function copyText(text, feedback = 'Copied!') {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(feedback);
      return true;
    } catch (_) {
      showToast('Copy failed — use manual selection');
      return false;
    }
  }

  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    buttons.forEach((btn) => {
      btn.setAttribute('aria-label', resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      const sun = btn.querySelector('[data-icon-sun]');
      const moon = btn.querySelector('[data-icon-moon]');
      if (sun && moon) {
        sun.style.display = resolved === 'dark' ? 'block' : 'none';
        moon.style.display = resolved === 'light' ? 'block' : 'none';
      }
    });
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(saved);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
      });
    });
  }

  function openLightbox(src, altText) {
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    if (!lb || !img) return;
    img.src = src;
    img.alt = altText || 'Workflow canvas screenshot';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    const modal = document.getElementById('case-study-modal');
    if (!modal || !modal.classList.contains('open')) {
      document.body.style.overflow = '';
    }
  }

  function bindLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('[data-lightbox-close]')) {
        closeLightbox();
      }
    });
  }

  /**
   * Renders full case-study markup inside `container` for both the modal drawer
   * and the standalone project.html page.
   */
  function renderCaseStudy(container, project, options = {}) {
    if (!container || !project) return;
    const mode = getViewMode();
    const isTechnical = mode === 'technical';
    const images = Array.isArray(project.images) ? project.images.filter(Boolean) : [];
    const mainImage = images[0] || '';
    const nodes = Array.isArray(project.architecture_nodes) ? project.architecture_nodes : [];
    const details = project.full_details || {};
    const bizDetails = project.business_details || {};
    const samplePayload = project.sample_payload || {};
    const payloadString = JSON.stringify(samplePayload, null, 2);
    const hasVideo = Boolean(project.video_embed && project.video_embed.trim() !== '');
    const showStandaloneLink = Boolean(options.showStandaloneLink);

    const activeTags = isTechnical
      ? project.tags || []
      : project.business_tags || (project.tags || []).slice(0, 3);
    const leadText = isTechnical
      ? project.description
      : project.business_summary || project.business_outcome || project.description;

    const paiColumns = isTechnical
      ? [
          { label: '01 // Problem', text: details.problem || '' },
          { label: '02 // Architecture', text: details.architecture || '' },
          { label: '03 // Impact', text: details.impact || '' }
        ]
      : [
          { label: '01 // The Business Problem', text: bizDetails.problem || details.problem || '' },
          { label: '02 // What the System Does', text: bizDetails.solution || details.architecture || '' },
          { label: '03 // Result', text: bizDetails.impact || details.impact || '' }
        ];

    const nodesHtml = nodes
      .map((node, idx) => {
        const connector = idx < nodes.length - 1 ? '<div class="arch-connector" aria-hidden="true">-&gt;</div>' : '';
        return `
          <div class="arch-node">
            <div class="arch-node-head">
              <span>${escapeHtml(node.step || String(idx + 1).padStart(2, '0'))}</span>
              <span>${escapeHtml(node.kind || 'Node')}</span>
            </div>
            <div class="arch-node-name">${escapeHtml(node.name)}</div>
            <p class="arch-node-detail">${escapeHtml(node.detail)}</p>
          </div>
          ${connector}
        `;
      })
      .join('');

    const thumbsHtml =
      images.length > 1
        ? `<div class="demo-thumbs">
            ${images
              .map(
                (src, i) => `
                  <button type="button" class="demo-thumb ${i === 0 ? 'active' : ''}" data-thumb-src="${escapeHtml(src)}" aria-label="View screenshot ${i + 1}">
                    <img src="${escapeHtml(src)}" alt="${escapeHtml(project.title)} screenshot ${i + 1}" loading="lazy">
                  </button>
                `
              )
              .join('')}
          </div>`
        : '';

    const videoHtml = hasVideo
      ? `<div class="video-embed-wrap">
           <iframe src="${escapeHtml(project.video_embed)}" title="${escapeHtml(project.title)} video walkthrough" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
         </div>`
      : '';

    const technicalSectionsHtml = isTechnical
      ? `
        <div>
          <div class="section-kicker" style="margin-bottom: 0.6rem;">Visual Node Architecture</div>
          <div class="arch-strip">${nodesHtml}</div>
        </div>
      `
      : '';

    const technicalBottomHtml = isTechnical
      ? `
        <div class="callout-edge">
          <h3 class="callout-title">Edge Case &amp; Reliability Engineering</h3>
          <p class="callout-body">${escapeHtml(project.edge_case_note || '')}</p>
        </div>

        <details class="json-details" open>
          <summary class="json-summary">
            <span>Sample Structured Output / Webhook Payload (JSON)</span>
            <span class="font-mono" style="color: var(--accent);">Toggle</span>
          </summary>
          <div class="json-actions-bar">
            <span class="font-mono" style="font-size: 0.72rem; color: #A1A1AA;">Schema snapshot from workflow execution</span>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              <button type="button" class="code-copy-btn" data-copy-payload>Copy JSON Payload</button>
              ${
                project.workflow_download
                  ? `<a class="code-copy-btn" href="${escapeHtml(project.workflow_download)}" download>Download n8n JSON</a>`
                  : ''
              }
              ${
                project.github_workflow_url
                  ? `<a class="code-copy-btn" href="${escapeHtml(project.github_workflow_url)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>`
                  : ''
              }
            </div>
          </div>
          <pre class="code-pre"><code>${highlightJson(samplePayload)}</code></pre>
        </details>
      `
      : `
        <div class="tech-switch-callout">
          <p class="tech-switch-text">
            Inspecting engineering depth? View node-level architecture, error handling, and exported JSON.
          </p>
          <button type="button" class="btn btn-secondary btn-sm" data-switch-technical>
            Technical reviewer? Switch to Technical View to inspect n8n architecture, error handling &amp; JSON -&gt;
          </button>
        </div>
      `;

    container.innerHTML = `
      <div>
        <div class="cs-kicker-row">
          <span class="card-type">${escapeHtml(project.type)}</span>
          <span class="card-metric">${escapeHtml(project.metric)}</span>
          ${activeTags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('')}
        </div>
        <h2 class="cs-title">${escapeHtml(project.title)}</h2>
        <p class="cs-lead">${escapeHtml(leadText)}</p>
      </div>

      <div class="cs-pai-grid">
        ${paiColumns
          .map(
            (col) => `
              <div class="cs-pai-box">
                <span class="cs-pai-label">${col.label}</span>
                <p class="cs-pai-text">${escapeHtml(col.text)}</p>
              </div>
            `
          )
          .join('')}
      </div>

      ${technicalSectionsHtml}

      ${
        mainImage || hasVideo
          ? `<div class="demo-frame">
               <div class="demo-frame-bar">
                 <span>${isTechnical ? 'n8n Workflow Canvas' : 'System Workflow Visual'} ${hasVideo ? '& Walkthrough' : 'Preview'}</span>
                 ${mainImage ? '<span class="font-mono">Click image to enlarge</span>' : ''}
               </div>
               ${
                 mainImage
                   ? `<button type="button" class="demo-img-btn" data-zoom-main aria-label="Enlarge workflow screenshot">
                        <img class="demo-img" data-main-preview src="${escapeHtml(mainImage)}" alt="${escapeHtml(project.title)} workflow screenshot">
                      </button>`
                   : ''
               }
               ${thumbsHtml}
               ${videoHtml}
             </div>`
          : ''
      }

      ${technicalBottomHtml}

      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.85rem; padding-top: 0.5rem; border-top: 1px solid var(--border-hairline);">
        <div class="tag-row">
          ${(isTechnical ? details.tech_stack || [] : activeTags).map((tech) => `<span class="tag-pill">${escapeHtml(tech)}</span>`).join('')}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
          ${
            showStandaloneLink
              ? `<a href="project.html?id=${encodeURIComponent(project.id)}" class="btn btn-secondary btn-sm">Open Full Page</a>`
              : ''
          }
          <a href="mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent('Automation Inquiry: ' + project.title)}" class="btn btn-primary btn-sm">Discuss Similar System</a>
        </div>
      </div>
    `;

    // Bind thumbnail switcher
    const mainImgEl = container.querySelector('[data-main-preview]');
    const zoomBtn = container.querySelector('[data-zoom-main]');
    if (zoomBtn && mainImgEl) {
      zoomBtn.addEventListener('click', () => openLightbox(mainImgEl.src, project.title));
    }

    container.querySelectorAll('[data-thumb-src]').forEach((thumbBtn) => {
      thumbBtn.addEventListener('click', () => {
        const nextSrc = thumbBtn.getAttribute('data-thumb-src');
        if (mainImgEl && nextSrc) mainImgEl.src = nextSrc;
        container.querySelectorAll('[data-thumb-src]').forEach((b) => b.classList.remove('active'));
        thumbBtn.classList.add('active');
      });
    });

    const copyBtn = container.querySelector('[data-copy-payload]');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyText(payloadString, 'Copied JSON payload!'));
    }

    const switchBtn = container.querySelector('[data-switch-technical]');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => setViewMode('technical'));
    }
  }

  global.PortfolioShared = {
    PRIMARY_EMAIL,
    escapeHtml,
    highlightJson,
    showToast,
    copyText,
    initTheme,
    getViewMode,
    setViewMode,
    initViewMode,
    openLightbox,
    closeLightbox,
    bindLightbox,
    renderCaseStudy
  };
})(window);
