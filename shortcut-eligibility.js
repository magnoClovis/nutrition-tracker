(function (root) {
  'use strict';
  const key = 'trofia.shortcutGuide.seen';
  function detectBrowser(ua) {
    if (/Instagram|FBAN|FBAV|GSA\/|TikTok|MicroMessenger|Line\//i.test(ua)) return 'internal';
    if (/EdgiOS\//i.test(ua)) return 'edge';
    if (/(?:OPiOS|OPT|OPX|Opera Mini)\//i.test(ua)) return 'opera';
    if (/FxiOS\//i.test(ua)) return 'firefox';
    if (/CriOS\//i.test(ua)) return 'chrome';
    return /Version\/.*Safari\//i.test(ua) ? 'safari' : 'unknown';
  }
  function isEligible({ua, native, standalone}) {
    return !native && !standalone && /\biPhone\b/i.test(ua) && !/Android|iPad|iPod/i.test(ua);
  }
  function isSafeEntry(url) {
    try {
      const u = new URL(url);
      return /^https?:$/.test(u.protocol) && !u.username && !u.password &&
        !/[?#]/.test(url) && /^\/(nutrition-tracker\/)?(index\.html)?$/.test(u.pathname);
    } catch { return false; }
  }
  function hasSeen(storage) {
    try { return storage.getItem(key) === '1'; } catch { return false; }
  }
  function markSeen(storage) {
    try { storage.setItem(key, '1'); } catch { /* The guide remains dismissible. */ }
  }
  const api = {detectBrowser, isEligible, isSafeEntry, hasSeen, markSeen};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.TrofiaShortcutEligibility = api;
})(typeof window !== 'undefined' ? window : null);
