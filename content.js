/**
 * Pan & Scan for Web Video
 * Adjusts HTML5 <video> aspect ratio, zoom, and position locally via CSS transforms.
 * Supports both Numpad (full-size) and Arrow-key (laptop/TKL) shortcuts.
 * No user data is collected, stored, or transmitted.
 */
(() => {
  let scaleX = 1.0;
  let scaleY = 1.0;
  let posX = 0;
  let posY = 0;

  const SCALE_STEP = 0.02;
  const MOVE_STEP = 10;
  const MIN_VIDEO_WIDTH = 200;
  const MIN_VIDEO_HEIGHT = 150;

  const NUMPAD_KEYS = new Set([
    'Numpad1', 'Numpad2', 'Numpad4', 'Numpad5', 'Numpad6', 'Numpad8', 'Numpad9'
  ]);
  const COMPACT_SCALE_KEYS = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Equal', 'Minus', 'Digit0'
  ]);
  const COMPACT_PAN_KEYS = new Set([
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Digit0'
  ]);

  let osd = null;
  let osdTimeout = null;
  let styleEl = null;

  function getStyleEl() {
    if (!styleEl || !document.contains(styleEl)) {
      styleEl = document.createElement('style');
      styleEl.id = 'web-panscan-style';
      (document.head || document.documentElement).appendChild(styleEl);
    }
    return styleEl;
  }

  function showOSD(text) {
    const fs = document.fullscreenElement;
    const host = (fs && fs !== document.documentElement) ? fs : document.body;
    if (!host) return;

    if (!osd) {
      osd = document.createElement('div');
      Object.assign(osd.style, {
        position: 'fixed',
        top: '68px',
        left: '20px',
        padding: '8px 14px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        color: '#00ff88',
        fontFamily: 'Consolas, monospace',
        fontSize: '14px',
        fontWeight: 'bold',
        borderRadius: '4px',
        zIndex: '2147483647',
        pointerEvents: 'none',
        opacity: '0',
        transition: 'opacity 0.2s ease'
      });
    }

    if (osd.parentElement !== host) {
      host.appendChild(osd);
    }

    osd.textContent = text;
    osd.style.opacity = '1';
    clearTimeout(osdTimeout);
    osdTimeout = setTimeout(() => {
      osd.style.opacity = '0';
    }, 1500);
  }

  function isTyping() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable;
  }

  function getActiveVideo() {
    const videos = Array.from(document.querySelectorAll('video')).filter((v) => {
      const rect = v.getBoundingClientRect();
      const style = window.getComputedStyle(v);
      const isVisible =
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        parseFloat(style.opacity) > 0;

      return (
        isVisible &&
        rect.width >= MIN_VIDEO_WIDTH &&
        rect.height >= MIN_VIDEO_HEIGHT &&
        v.readyState >= 2
      );
    });

    if (videos.length === 0) return null;

    return (
      videos.find(v => !v.paused) ||
      videos.sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return (rb.width * rb.height) - (ra.width * ra.height);
      })[0]
    );
  }
function applyTransform(video) {
    const style = getStyleEl();
    const hasPos = posX !== 0 || posY !== 0;
    const hasScale =
      Math.abs(scaleX - 1.0) >= 0.001 ||
      Math.abs(scaleY - 1.0) >= 0.001;

    document.querySelectorAll('[data-panscan-active]').forEach((el) => {
      if (el !== video || (!hasPos && !hasScale)) {
        el.removeAttribute('data-panscan-active');
      }
    });

    if (!hasPos && !hasScale) {
      style.textContent = '';
    } else {
      const rules = [
        'filter: contrast(1.0001) !important;',
        'transform-origin: center center !important;'
      ];

      if (hasPos) {
        rules.push(`translate: ${posX}px ${posY}px !important;`);
      }
      if (hasScale) {
        rules.push(`scale: ${scaleX.toFixed(3)} ${scaleY.toFixed(3)} !important;`);
      }

      video.setAttribute('data-panscan-active', '1');
      style.textContent = `
        video[data-panscan-active="1"] {
          ${rules.join('\n          ')}
        }
      `;
    }

    showOSD(
      `Pan & Scan | W: ${(scaleX * 100).toFixed(0)}% | H: ${(scaleY * 100).toFixed(0)}% | Pos: (${posX}, ${posY})`
    );
  }
  function isNumpadShortcut(e) {
    return !e.altKey && !e.metaKey && !e.shiftKey && NUMPAD_KEYS.has(e.code);
  }

  function isCompactScaleShortcut(e) {
    return e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey && COMPACT_SCALE_KEYS.has(e.code);
  }

  function isCompactPanShortcut(e) {
    return e.ctrlKey && e.shiftKey && !e.altKey && !e.metaKey && COMPACT_PAN_KEYS.has(e.code);
  }

  function blockEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  window.addEventListener('keydown', (e) => {
    if (isTyping()) return;

    const numpad = isNumpadShortcut(e);
    const compactScale = isCompactScaleShortcut(e);
    const compactPan = isCompactPanShortcut(e);

    if (!numpad && !compactScale && !compactPan) return;

    const video = getActiveVideo();
    if (!video) return;

    let handled = true;

    if ((numpad && e.ctrlKey) || compactPan) {
      switch (e.code) {
        case 'Numpad4': case 'ArrowLeft':  posX -= MOVE_STEP; break;
        case 'Numpad6': case 'ArrowRight': posX += MOVE_STEP; break;
        case 'Numpad8': case 'ArrowUp':    posY -= MOVE_STEP; break;
        case 'Numpad2': case 'ArrowDown':  posY += MOVE_STEP; break;
        case 'Numpad5': case 'Digit0':     posX = 0; posY = 0; break;
        default: handled = false;
      }
    } else {
      switch (e.code) {
        case 'Numpad6': case 'ArrowRight': scaleX += SCALE_STEP; break;
        case 'Numpad4': case 'ArrowLeft':  scaleX = Math.max(0.1, scaleX - SCALE_STEP); break;
        case 'Numpad8': case 'ArrowUp':    scaleY += SCALE_STEP; break;
        case 'Numpad2': case 'ArrowDown':  scaleY = Math.max(0.1, scaleY - SCALE_STEP); break;
        case 'Numpad9': case 'Equal':
          scaleX += SCALE_STEP;
          scaleY += SCALE_STEP;
          break;
        case 'Numpad1': case 'Minus':
          scaleX = Math.max(0.1, scaleX - SCALE_STEP);
          scaleY = Math.max(0.1, scaleY - SCALE_STEP);
          break;
        case 'Numpad5': case 'Digit0':
          scaleX = 1.0;
          scaleY = 1.0;
          posX = 0;
          posY = 0;
          break;
        default: handled = false;
      }
    }

    if (handled) {
      blockEvent(e);
      applyTransform(video);
    }
  }, true);

  ['keypress', 'keyup'].forEach((type) => {
    window.addEventListener(type, (e) => {
      if (isTyping()) return;
      if (isNumpadShortcut(e) || isCompactScaleShortcut(e) || isCompactPanShortcut(e)) {
        if (getActiveVideo()) blockEvent(e);
      }
    }, true);
  });
})();