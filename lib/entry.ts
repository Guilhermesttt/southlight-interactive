/**
 * Entry handshake. The company intro (components/fx/Intro.tsx) is the first
 * thing a visitor sees; pages hold their own entrance until it has handed
 * over. Module state, so it survives client-side navigation.
 */

let ready = false;
const subs = new Set<() => void>();

export function markEntryReady() {
  if (ready) return;
  ready = true;
  subs.forEach((fn) => fn());
  subs.clear();
}

/** Runs `fn` once the intro has finished (immediately if it already has). */
export function onEntryReady(fn: () => void) {
  if (ready) {
    fn();
    return () => {};
  }
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
