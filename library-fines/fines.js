// Returns the late fine in cents.
export function fine(d, t, m, c) {
  var x = 0;
  if (d > 2) {
    if (t == 'dvd') {
      x = (d - 2) * 100;
      if (c) {
        x = x / 2;
      }
    } else {
      if (t == 'book') {
        if (c) {
          x = (d - 2) * 10;
        } else {
          x = (d - 2) * 20;
        }
      } else {
        if (t == 'magazine') {
          x = (d - 2) * 20;
          if (c) { x = x - (d - 2) * 10; }
        } else {
          throw new Error('Unknown item: ' + t);
        }
      }
    }
    if (m) {
      if (x > 500) x = 500;
    } else {
      if (x > 1000) { x = 1000; }
    }
  } else {
    if (t != 'dvd' && t != 'book' && t != 'magazine') throw new Error('Unknown item: ' + t);
  }
  return x;
}
