// Apply the saved color mode before first paint to avoid a light/dark flash.
(function () {
  try {
    var mode = localStorage.getItem('taskflow-mode') || 'system';
    var dark =
      mode === 'dark' ||
      (mode === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.add(dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#111A2B' : '#F7F8FF');
  } catch {
    // localStorage can be unavailable (private mode) — MUI will apply defaults.
  }
})();
