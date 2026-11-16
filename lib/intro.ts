/**
 * Loading → intro handshake.
 *
 * The preloader reports real work only (fonts, page assets, hero scene).
 * Once it has transitioned out it calls startIntro(), and the hero's
 * timeline — registered via onIntro() — begins.
 */

export const LOAD_TASKS = ["fonts", "assets", "scene"] as const;
export type LoadTask = (typeof LOAD_TASKS)[number];

const done = new Set<LoadTask>();
const taskSubs = new Set<() => void>();
const introSubs = new Set<() => void>();
let introStarted = false;

export function completeTask(task: LoadTask) {
  if (done.has(task)) return;
  done.add(task);
  taskSubs.forEach((fn) => fn());
}

export function subscribeTasks(fn: () => void) {
  taskSubs.add(fn);
  return () => {
    taskSubs.delete(fn);
  };
}

export function completedCount() {
  return done.size;
}

export function isTaskDone(task: LoadTask) {
  return done.has(task);
}

export function resetIntro() {
  introStarted = false;
}

export function startIntro() {
  if (introStarted) return;
  introStarted = true;
  introSubs.forEach((fn) => fn());
  introSubs.clear();
}

/** Runs `fn` when the intro starts (immediately if it already has). */
export function onIntro(fn: () => void) {
  if (introStarted) {
    fn();
    return () => {};
  }
  introSubs.add(fn);
  return () => {
    introSubs.delete(fn);
  };
}
