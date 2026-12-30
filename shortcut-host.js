(function (host) {
  'use strict';
  const rules = host.TrofiaShortcutEligibility;
  function eligible() {
    const cap = host.Capacitor;
    return host.top === host && typeof host.HTMLDialogElement?.prototype.showModal === 'function' && rules.isEligible({
      ua: host.navigator.userAgent,
      native: cap?.isNativePlatform?.() || ['android','ios'].includes(cap?.getPlatform?.()),
      standalone: host.navigator.standalone || host.matchMedia?.('(display-mode: standalone)').matches
    });
  }
  function storage() {
    try { return host.localStorage; } catch { return null; }
  }
  function guide(React, lang, close) {
    return React.createElement(host.TrofiaShortcutGuide.Guide, {
      reactRuntime: React, lang, browser: rules.detectBrowser(host.navigator.userAgent),
      onClose: () => { rules.markSeen(storage()); close(); }
    });
  }
  // Decide once per bootstrap, never when leaving a verification/profile flow.
  function useFirstVisit(React, lang, busy, blocked) {
    const [pending, setPending] = React.useState(() =>
      eligible() && rules.isSafeEntry(host.location.href) && !rules.hasSeen(storage()));
    React.useEffect(() => {
      if (busy || !pending) return;
      if (blocked || !rules.isSafeEntry(host.location.href)) { setPending(false); return; }
      host.hideInitialLoading?.();
      // Leaving for the browser's Share menu may close the tab before Done.
      // Record only a mounted guide, never a protected or interrupted bootstrap.
      if (host.document.querySelector('[data-shortcut-guide][open]')) rules.markSeen(storage());
    }, [busy, blocked, pending]);
    return pending && !busy && !blocked && rules.isSafeEntry(host.location.href)
      ? guide(React, lang, () => setPending(false)) : null;
  }
  function Access({runtime: React, lang}) {
    const [open, setOpen] = React.useState(false);
    return React.createElement(React.Fragment, null,
      React.createElement(host.TrofiaShortcutGuide.Link, {
        reactRuntime: React, lang, onOpen: () => setOpen(true)
      }),
      open && guide(React, lang, () => setOpen(false)));
  }
  function access(React, lang) {
    return eligible() && rules.isSafeEntry(host.location.href)
      ? React.createElement(Access, {runtime: React, lang}) : null;
  }
  host.TrofiaShortcutHost = {useFirstVisit, access};
})(window);
