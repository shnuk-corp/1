window.Shnuk = window.Shnuk || {};
Shnuk.db = {
  get(key) {
    try { return JSON.parse(localStorage.getItem('shnuk-' + key)); }
    catch(e) { return null; }
  },
  set(key, val) {
    localStorage.setItem('shnuk-' + key, JSON.stringify(val));
  }
};