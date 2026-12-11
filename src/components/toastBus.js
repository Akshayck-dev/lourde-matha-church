// Tiny pub/sub for the bottom-right toast notice. Any component calls
// notify(message); the <Toast /> rendered once in Layout shows it.
// (Kept in its own module so Toast.jsx only exports the component.)
const listeners = new Set();

export function notify(message) {
  listeners.forEach((fn) => fn(message));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
