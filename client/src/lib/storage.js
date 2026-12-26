// Storage throws in some private-browsing and locked-down modes, so every access is guarded.
const safe = (area) => ({
  get(key) {
    try {
      return window[area].getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window[area].setItem(key, value);
    } catch {
      // The site still works without persistence.
    }
  },
  remove(key) {
    try {
      window[area].removeItem(key);
    } catch {
      // Nothing to remove.
    }
  },
  keys() {
    try {
      return Object.keys(window[area]);
    } catch {
      return [];
    }
  },
});

export const local = safe("localStorage");
export const session = safe("sessionStorage");
