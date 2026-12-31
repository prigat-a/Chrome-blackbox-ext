// Runs in the extension's isolated world and forwards console entries from
// interceptor.js to the service worker. Entries are sent at once, so the last
// words of a page that freezes or crashes aren't lost. A page that logs more
// than BURST entries in FLUSH_MS gets the rest batched, so a chatty page doesn't
// send one extension message per console call.
(() => {
  const SOURCE = '__BLACKBOX__';
  const FLUSH_MS = 250;
  const BURST = 20;
  const MAX_QUEUE = 500;
  let queue = [];
  let timer = null;
  let immediate = BURST;

  function flush() {
    if (!queue.length) return;
    const entries = queue;
    queue = [];
    try {
      chrome.runtime.sendMessage({ type: 'console', entries }).catch(() => {});
    } catch {
      // The extension was reloaded or removed; this page's copy is orphaned.
    }
  }

  // Events don't cross frames, so another frame on the page (an ad iframe, say)
  // can't post fake entries here.
  window.addEventListener(SOURCE, event => {
    const data = event.detail;
    if (!data || typeof data !== 'object') return;

    if (queue.length < MAX_QUEUE) {
      queue.push({ level: data.level, ts: data.ts, messages: data.messages, stack: data.stack });
    }
    if (immediate > 0) {
      immediate--;
      flush();
    }
    if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        immediate = BURST;
        flush();
      }, FLUSH_MS);
    }
  });

  // Don't lose the last batch when the page navigates away.
  window.addEventListener('pagehide', flush);
})();
