// The story clock: each scene's wall-clock start [h, m] (DESIGN's time-of-day
// table). Shared by the city's sky (city.js clockTime) and the ring buffer's
// dmesg timestamps (city/ring.js), so the kernel log agrees with the sky.
export const CLOCKS = {
  cold_open: [0, 0],
  failed_save: [9, 20],
  books: [9, 35],
  janitor: [9, 50],
  not_its_name: [10, 0],
  newsstand: [10, 10],
  hangup: [10, 30],
  house_down: [10, 35],
  tag: [18, 40],
}
