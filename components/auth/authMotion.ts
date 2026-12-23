import styles from "./Auth.module.css";

const duration = 1040;
const glide = "cubic-bezier(.65,0,.35,1)";
const ease = "cubic-bezier(.4,0,.2,1)";

/**
 * Only animate persistent layers. The route owns the old form and can dispose
 * of it immediately. No second form, snapshots or copies of input values.
 */
function desktopTimeline(shell: HTMLElement, direction: PlaybackDirection) {
  const tracks: Animation[] = [];
  function track(selector: string, frames: Keyframe[], easing = ease) {
    for (const node of shell.querySelectorAll(selector)) {
      tracks.push(node.animate(frames, { duration, easing, direction }));
    }
  }

  // CSS owns the two resting layouts. The same path plays in either direction.
  track(`.${styles.account}, .${styles.surface}`, [
    { translate: "0px 0px" },
    { translate: "var(--auth-destination) 0px" },
  ], glide);

  // Fade the form column as it passes under the opaque, sticky panel. This
  // also covers the part of a tall sign-up form that extends below the panel.
  track(`.${styles.account}`, [
    { opacity: 1 }, { offset: .32, opacity: .05 },
    { offset: .66, opacity: .05 }, { opacity: 1 },
  ], "linear");

  track(`.${styles.surface}`, [
    { scale: "1 1" }, { scale: "1.055 .985" }, { scale: "1 1" },
  ], "ease-in-out");
  track(`.${styles.shutter}`, [
    { transform: "translateX(-105%)" },
    { transform: "translateX(105%)" },
  ], "ease-in-out");

  // The product recedes while the frame crosses. Individual translate and
  // rotate preserve the skew of the four cards and the chart's own entrance.
  track(`.${styles.stage}`, [
    { transform: "none" },
    { offset: .31, transform: "perspective(1100px) translateX(4%) rotateY(-8deg) scale(.94)" },
    { offset: .5, transform: "perspective(1100px) scale(.88)" },
    { offset: .69, transform: "perspective(1100px) translateX(-4%) rotateY(8deg) scale(.94)" },
    { transform: "none" },
  ], "ease-in-out");

  const cards = [
    [styles.topLeft, 1, 1], [styles.topRight, -1, 1],
    [styles.bottomLeft, 1, -1], [styles.bottomRight, -1, -1],
  ] as const;
  for (const [name, x, y] of cards) {
    const rest = { translate: "0px 0px", rotate: "0deg", easing: "ease-out" };
    const tucked = { translate: `${x * 96}% ${y * 16}%`, rotate: `${x * y * 6}deg`, easing: ease };
    const edge = { translate: `${-x * 2}% 0px`, rotate: "0deg", easing: ease };
    const offset = y > 0 ? .04 : 0;
    track(`.${name}`, [
      rest, { ...edge, offset: .1 + offset },
      { ...tucked, offset: .44 + offset }, { ...tucked, offset: .56 + offset },
      { ...edge, offset: .89 + offset }, rest,
    ], "linear");
  }
  track(`.${styles.orbits}`, [
    { rotate: "0deg" }, { rotate: "14deg" }, { rotate: "0deg" },
  ], "ease-in-out");
  track(`.${styles.seal}`, [
    { rotate: "0deg" }, { rotate: "360deg" },
  ], glide);
  track(`.${styles.headline}, .${styles.customers}`, [
    { translate: "0 0", opacity: 1 },
    { translate: "0 12px", opacity: .4 },
    { translate: "0 0", opacity: 1 },
  ], "ease-in-out");
  return tracks;
}

function mobileTimeline(shell: HTMLElement, direction: PlaybackDirection) {
  const wipe = shell.querySelector(`.${styles.wipe}`);
  if (!wipe) return [];
  return [wipe.animate([
    { clipPath: "inset(0 0 0 100% round 22px)" },
    { clipPath: "inset(0 0 0 0 round 22px)", offset: .34 },
    { clipPath: "inset(0 0 0 0 round 22px)", offset: .55 },
    { clipPath: "inset(0 100% 0 0 round 22px)" },
  ], { duration: 600, easing: "ease-in-out", direction })];
}

export function attachAuthMotion(shell: HTMLDivElement) {
  const desktop = window.matchMedia("(min-width: 64rem)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let tracks: Animation[] = [];
  let route = shell.dataset.auth;

  function stop() {
    for (const track of tracks) {
      track.onfinish = null;
      track.cancel();
    }
    tracks = [];
    delete shell.dataset.crossing;
  }

  function change() {
    if (route === shell.dataset.auth) return;
    route = shell.dataset.auth;
    if (reduced.matches || !shell.animate) return stop();

    if (tracks.length && tracks[0].playState !== "finished") {
      // Reversing the live tracks preserves the position at the interruption.
      for (const track of tracks) track.reverse();
      shell.dataset.crossing = "return";
      return;
    }

    stop();
    shell.dataset.crossing = "start";
    const direction = route === "login" ? "reverse" : "normal";
    tracks = desktop.matches
      ? desktopTimeline(shell, direction)
      : mobileTimeline(shell, direction);
    if (!tracks.length) return stop();
    tracks[0].onfinish = stop;
  }

  // A committed route change covers the top links, lower switch and history.
  const observer = new MutationObserver(change);
  observer.observe(shell, { attributes: true, attributeFilter: ["data-auth"] });
  function revealFocusedField(event: FocusEvent) {
    if (event.target instanceof Element && event.target.closest("form")) stop();
  }
  shell.addEventListener("focusin", revealFocusedField);
  desktop.addEventListener("change", stop);
  reduced.addEventListener("change", stop);
  return () => {
    observer.disconnect();
    shell.removeEventListener("focusin", revealFocusedField);
    desktop.removeEventListener("change", stop);
    reduced.removeEventListener("change", stop);
    stop();
  };
}
