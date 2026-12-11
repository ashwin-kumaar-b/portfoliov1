// ============================================================
// beats.js — Real-time GSAP beat timeline helper
// Runs discrete events in real-time on trigger crossings,
// preventing fast-scroll skips.
// ============================================================
import { gsap } from 'gsap';

/**
 * Creates a paused real-time GSAP timeline that can be triggered on or off.
 *
 * @param {Object} options
 * @param {number} [options.duration] Optional duration reference
 * @param {Function} options.build Callback receiving timeline: build(tl)
 * @returns {{ set: (on: boolean) => void, readonly isOn: boolean, tl: gsap.core.Timeline }}
 */
export function createBeat({ duration, build } = {}) {
  const isReduced = typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isOn = false;

  const tl = gsap.timeline({
    paused: true,
  });

  if (typeof build === 'function') {
    build(tl);
  }

  return {
    set(on) {
      const targetState = Boolean(on);
      if (targetState === isOn) return;
      isOn = targetState;

      if (isReduced) {
        if (targetState) {
          tl.progress(1);
        } else {
          tl.progress(0);
        }
        return;
      }

      if (targetState) {
        tl.restart();
      } else {
        tl.reverse();
      }
    },
    get isOn() {
      return isOn;
    },
    tl,
  };
}
