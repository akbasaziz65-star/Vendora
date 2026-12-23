/**
 * A movement to a target along a fifth degree curve. It starts with the
 * position and the speed of the moment and arrives at rest, so a change of
 * mind bends the movement instead of restarting it.
 */
export function createGlide(initial = 0) {
  let from = initial;
  let push = 0;
  let to = initial;
  let time = 0;
  let duration = 0;

  return {
    value: initial,
    speed: 0,
    get resting() {
      return time >= duration;
    },
    go(target: number, seconds: number) {
      from = this.value;
      push = this.speed;
      to = target;
      time = 0;
      duration = seconds;
    },
    set(value: number) {
      this.value = from = to = value;
      this.speed = push = time = duration = 0;
    },
    step(dt: number) {
      if (time >= duration) return;
      time += dt;
      if (time >= duration) {
        this.value = to;
        this.speed = 0;
        return;
      }
      const u = time / duration;
      const way = to - from;
      const v = push * duration;
      const c3 = 10 * way - 6 * v;
      const c4 = -15 * way + 8 * v;
      const c5 = 6 * way - 3 * v;
      this.value = from + u * (v + u * u * (c3 + u * (c4 + u * c5)));
      this.speed = (v + u * u * (3 * c3 + u * (4 * c4 + u * 5 * c5))) / duration;
    },
  };
}
