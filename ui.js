window.Shnuk = window.Shnuk || {};
Shnuk.ui = {
  icon(name) {
    const icons = {
      back: '<path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square"/>',
      close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="square"/>',
      fullscreen: '<path d="M4 4h6v2H6v4H4V4zm10 0h6v6h-2V6h-4V4zM4 14h2v4h4v2H4v-6zm16 0v6h-6v-2h4v-4h2z" fill="currentColor"/>'
    };
    return `<svg viewBox="0 0 24 24">${icons[name] || ''}</svg>`;
  }
};