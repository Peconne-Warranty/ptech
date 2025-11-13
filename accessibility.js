(() => {
  const menu = document.getElementById('accessibility-menu');
  const icon = document.getElementById('accessibility-icon');
  const panel = document.getElementById('accessibility-panel');
  const closeBtn = document.getElementById('close-panel');
  const howBtn = document.getElementById('how-it-works');
  const oversizedToggle = document.getElementById('toggle-oversized');
  const grid = panel.querySelector('.grid');
  const storeKey = 'a11y-widget-settings-v2';

  const defaults = {
    contrast: false,
    highlightLinks: false,
    biggerText: 1,
    textSpacing: false,
    pauseAnimations: false,
    hideImages: false,
    dyslexia: false,
    cursor: false,
    tooltips: false,
    lineHeight: 1.4,
    textAlign: 'left',
    saturation: 1,
    oversized: false
  };

  let settings = Object.assign({}, defaults, JSON.parse(localStorage.getItem(storeKey) || '{}'));

  function save() {
    localStorage.setItem(storeKey, JSON.stringify(settings));
  }

  function applySettings() {
    const html = document.documentElement;

    html.classList.toggle('a11y-contrast', settings.contrast);
    html.classList.toggle('a11y-highlight-links', settings.highlightLinks);
    html.style.setProperty('--a11y-font-scale', settings.biggerText);
    html.classList.toggle('a11y-bigger-text', settings.biggerText !== 1);
    html.classList.toggle('a11y-text-spacing', settings.textSpacing);
    html.classList.toggle('a11y-pause-animations', settings.pauseAnimations);
    html.classList.toggle('a11y-hide-images', settings.hideImages);
    html.classList.toggle('a11y-dyslexia', settings.dyslexia);
    html.classList.toggle('a11y-tooltips', settings.tooltips);
    html.style.setProperty('--a11y-line-height', settings.lineHeight);
    html.classList.toggle('a11y-saturation', settings.saturation !== 1);
    html.style.setProperty('--a11y-saturation', settings.saturation);

    panel.classList.toggle('oversized', settings.oversized);
    oversizedToggle.checked = settings.oversized;
  }

  function toggleFeature(feature) {
    switch (feature) {
      case 'contrast': settings.contrast = !settings.contrast; break;
      case 'highlight-links': settings.highlightLinks = !settings.highlightLinks; break;
      case 'bigger-text':
        settings.biggerText += 0.1;
        if (settings.biggerText > 1.6) settings.biggerText = 1;
        break;
      case 'text-spacing': settings.textSpacing = !settings.textSpacing; break;
      case 'pause-animations': settings.pauseAnimations = !settings.pauseAnimations; break;
      case 'hide-images': settings.hideImages = !settings.hideImages; break;
      case 'dyslexia': settings.dyslexia = !settings.dyslexia; break;
      case 'cursor': settings.cursor = !settings.cursor; break;
      case 'tooltips': settings.tooltips = !settings.tooltips; break;
      case 'line-height':
        settings.lineHeight += 0.1;
        if (settings.lineHeight > 2.0) settings.lineHeight = 1.4;
        break;
      case 'text-align': {
        const order = ['left', 'center', 'right', 'justify'];
        let idx = order.indexOf(settings.textAlign || 'left');
        settings.textAlign = order[(idx + 1) % order.length];
        break;
      }
      case 'saturation':
        settings.saturation = settings.saturation === 1 ? 0.6 : (settings.saturation === 0.6 ? 0.8 : 1);
        break;
    }
    save();
    applySettings();
    markActiveButtons();
  }

  function markActiveButtons() {
    grid.querySelectorAll('button').forEach(btn => {
      const action = btn.dataset.action;
      btn.classList.toggle('active', !!settings[action]);
    });
  }

  // Event listeners
  icon.addEventListener('click', () => {
    const hidden = panel.getAttribute('aria-hidden') === 'true';
    panel.setAttribute('aria-hidden', String(!hidden));
    icon.setAttribute('aria-expanded', String(hidden));
  });

  closeBtn.addEventListener('click', () => {
    panel.setAttribute('aria-hidden', 'true');
    icon.setAttribute('aria-expanded', 'false');
  });

  howBtn.addEventListener('click', () => {
    alert('Accessibility Menu: Toggle options to customize your experience. Settings are saved automatically.');
  });

  oversizedToggle.addEventListener('change', e => {
    settings.oversized = e.target.checked;
    save();
    applySettings();
  });

  grid.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    toggleFeature(btn.dataset.action);
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      icon.click();
    }
  });

  // Init
  applySettings();
  markActiveButtons();
})();




/* ✅ Fixed Accessibility Widget JS */
(() => {
  const storeKey = 'a11y-widget-settings-v2';
  const menu = document.getElementById('accessibility-menu');
  const icon = document.getElementById('accessibility-icon');
  const panel = document.getElementById('accessibility-panel');
  const closeBtn = document.getElementById('close-panel');
  const resetBtn = document.querySelector('.reset-btn') || document.getElementById('reset-a11y');
  const oversizedToggle = document.getElementById('toggle-oversized');
  const movableToggle = document.getElementById('toggle-movable');
  const grid = panel.querySelector('.grid');

  const defaults = {
    contrast: false,
    highlightLinks: false,
    biggerText: 1,
    textSpacing: false,
    pauseAnimations: false,
    hideImages: false,
    dyslexia: false,
    cursor: false,
    tooltips: false,
    lineHeight: 1.4,
    textAlign: 'left',
    saturation: 1,
    oversized: false,
    movable: false,
    pos: { right: 20, top: 20 }
  };

  let settings = Object.assign({}, defaults, JSON.parse(localStorage.getItem(storeKey) || '{}'));
  let cursorEl = null;

  /* ---------- Helpers ---------- */
  const save = () => localStorage.setItem(storeKey, JSON.stringify(settings));

  const showNotification = (message, duration = 1500) => {
    const el = document.createElement('div');
    el.className = 'a11y-toast';
    el.textContent = message;
    Object.assign(el.style, {
      position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
      background: '#2563eb', color: '#fff', padding: '10px 18px',
      borderRadius: '8px', zIndex: 999999, fontWeight: '600'
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), duration);
  };

  const togglePanel = (show) => {
    const hidden = panel.getAttribute('aria-hidden') === 'true';
    if (show === undefined) show = hidden;
    panel.setAttribute('aria-hidden', !show);
    icon.setAttribute('aria-expanded', show);
    panel.style.display = show ? 'block' : 'none';
  };

  const toggleCursor = (enable) => {
    if (enable && !cursorEl) {
      cursorEl = document.createElement('div');
      cursorEl.className = 'a11y-cursor';
      Object.assign(cursorEl.style, {
        width: '32px', height: '32px', borderRadius: '50%',
        border: '3px solid #000', position: 'fixed', pointerEvents: 'none',
        zIndex: 9999999, transform: 'translate(-50%, -50%)'
      });
      document.body.appendChild(cursorEl);
      document.addEventListener('mousemove', e => {
        cursorEl.style.left = e.clientX + 'px';
        cursorEl.style.top = e.clientY + 'px';
      });
    } else if (!enable && cursorEl) {
      cursorEl.remove();
      cursorEl = null;
    }
  };

  /* ---------- Apply Settings ---------- */
  function applySettings() {
    const html = document.documentElement;
    html.classList.toggle('a11y-contrast', settings.contrast);
    html.classList.toggle('a11y-highlight-links', settings.highlightLinks);
    html.classList.toggle('a11y-text-spacing', settings.textSpacing);
    html.classList.toggle('a11y-hide-images', settings.hideImages);
    html.classList.toggle('a11y-dyslexia', settings.dyslexia);
    html.classList.toggle('a11y-pause-animations', settings.pauseAnimations);

    html.style.setProperty('--a11y-font-scale', settings.biggerText);
    html.style.setProperty('--a11y-line-height', settings.lineHeight);
    html.style.setProperty('--a11y-saturation', settings.saturation);

    toggleCursor(settings.cursor);
    markActiveButtons();
  }

  /* ---------- Toggle Logic ---------- */
  function toggleFeature(feature) {
    switch (feature) {
      case 'contrast': settings.contrast = !settings.contrast; break;
      case 'highlight-links': settings.highlightLinks = !settings.highlightLinks; break;
      case 'bigger-text':
        settings.biggerText += 0.1;
        if (settings.biggerText > 1.6) settings.biggerText = 1;
        break;
      case 'text-spacing': settings.textSpacing = !settings.textSpacing; break;
      case 'pause-animations': settings.pauseAnimations = !settings.pauseAnimations; break;
      case 'hide-images': settings.hideImages = !settings.hideImages; break;
      case 'dyslexia': settings.dyslexia = !settings.dyslexia; break;
      case 'cursor': settings.cursor = !settings.cursor; break;
      case 'tooltips': settings.tooltips = !settings.tooltips; break;
      case 'line-height':
        settings.lineHeight += 0.1;
        if (settings.lineHeight > 2.0) settings.lineHeight = 1.4;
        break;
      case 'text-align': {
        const orders = ['left', 'center', 'right', 'justify'];
        let idx = orders.indexOf(settings.textAlign);
        settings.textAlign = orders[(idx + 1) % orders.length];
        document.body.style.textAlign = settings.textAlign;
        break;
      }
      case 'saturation':
        settings.saturation = settings.saturation === 1 ? 0.7 : settings.saturation === 0.7 ? 0.9 : 1;
        break;
      default: return;
    }
    save();
    applySettings();
    showNotification(feature.replace('-', ' ') + ' updated');
  }

  /* ---------- Button Texts ---------- */
  function getButtonText(action) {
    switch (action) {
      case 'bigger-text': return `Text Size ${Math.round(settings.biggerText * 100)}%`;
      case 'line-height': return `Line Height ${settings.lineHeight.toFixed(1)}`;
      case 'text-align': return `Align ${settings.textAlign}`;
      case 'saturation': return `Saturation ${settings.saturation}`;
      default:
        const names = {
          'contrast': 'High Contrast', 'highlight-links': 'Highlight Links',
          'text-spacing': 'Text Spacing', 'pause-animations': 'Pause Animations',
          'hide-images': 'Hide Images', 'dyslexia': 'Dyslexia Friendly',
          'cursor': 'Large Cursor', 'tooltips': 'Show Tooltips'
        };
        return names[action] || action;
    }
  }

  function getButtonActiveState(action) {
    switch (action) {
      case 'contrast': return settings.contrast;
      case 'highlight-links': return settings.highlightLinks;
      case 'text-spacing': return settings.textSpacing;
      case 'pause-animations': return settings.pauseAnimations;
      case 'hide-images': return settings.hideImages;
      case 'dyslexia': return settings.dyslexia;
      case 'cursor': return settings.cursor;
      case 'tooltips': return settings.tooltips;
      default: return false;
    }
  }

  function markActiveButtons() {
    grid.querySelectorAll('button[data-action]').forEach(btn => {
      const action = btn.dataset.action;
      btn.classList.toggle('active', getButtonActiveState(action));
      btn.querySelector('.btn-text').textContent = getButtonText(action);
    });
  }

  /* ---------- Event Listeners ---------- */
  icon.addEventListener('click', () => togglePanel());
  closeBtn.addEventListener('click', () => togglePanel(false));
  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.key.toLowerCase() === 'u') togglePanel();
  });

  grid.querySelectorAll('button[data-action]').forEach(btn =>
    btn.addEventListener('click', () => toggleFeature(btn.dataset.action))
  );

  resetBtn.addEventListener('click', () => {
    settings = { ...defaults };
    save();
    applySettings();
    showNotification('Accessibility settings reset');
  });

  /* ---------- Initialize ---------- */
  applySettings();
  markActiveButtons();
})();