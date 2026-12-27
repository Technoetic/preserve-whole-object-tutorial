// Scoped to this GitHub Pages project and this tab. Never clear other projects' records.
const prefix = 'pwo:flight-lab:v1:';
const fallback = new Map();
const volatile = new Set();
export const hasUnsavedText = () => volatile.size > 0;

function warn(event) {
  event.preventDefault();
  event.returnValue = true;
}

export function read(key) {
  if (volatile.has(key)) return fallback.get(key);
  try { return JSON.parse(sessionStorage.getItem(prefix + key)) ?? fallback.get(key); }
  catch { return fallback.get(key); }
}

export function write(key, value) {
  if (value === undefined) fallback.delete(key);
  else fallback.set(key, value);
  try {
    if (value === undefined) sessionStorage.removeItem(prefix + key);
    else sessionStorage.setItem(prefix + key, JSON.stringify(value));
    volatile.delete(key);
  } catch {
    if (key.startsWith('practice-') && value?.values?.some(Boolean)) {
      volatile.add(key);
      window.addEventListener('beforeunload', warn);
      return false;
    }
    volatile.delete(key);
  }
  if (!hasUnsavedText()) window.removeEventListener('beforeunload', warn);
  return true;
}
