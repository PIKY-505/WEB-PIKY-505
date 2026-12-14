// Runs every requestAnimationFrame loop on every Nth display refresh, with N the largest whole number
// that keeps at least MIN_FPS: 144 Hz -> every 2nd refresh (72 fps), 120 Hz -> 60, 60 Hz -> 60,
// 165 Hz -> 82, 240 Hz -> 60. A whole divisor keeps the pacing even; a plain 60 fps cap on a 144 Hz
// screen alternates 2 and 3 refreshes per frame, which reads as stutter.
// Why cap at all: on 144 Hz the WebGL background and the dock's StarBorder redraw 144 times a second and
// each redraw recomposites the whole page (~80 % of an integrated GPU at idle, ~50 % when halved).
// Imported first in main.jsx so three.js, framer-motion and every background pick up the patched functions.
const MIN_FPS = 60;

const raf = window.requestAnimationFrame.bind(window);
const caf = window.cancelAnimationFrame.bind(window);

let lastT = -1; // timestamp of the last display refresh seen
let frame = 0; // display refresh counter
let divisor = 1;
const intervals = []; // recent refresh intervals, to measure the display rate (it changes between monitors)

const onRefresh = (t) => {
  if (t === lastT) return; // every callback of one refresh gets the same timestamp
  if (lastT >= 0) {
    intervals.push(t - lastT);
    if (intervals.length > 90) intervals.shift();
    if (frame % 30 === 0 && intervals.length >= 30) {
      const sorted = [...intervals].sort((a, b) => a - b);
      const hz = 1000 / sorted[sorted.length >> 1]; // median: robust to dropped frames and tab switches
      divisor = Math.max(1, Math.floor(hz / MIN_FPS + 0.1)); // +0.1: 119.8 Hz still counts as 120
    }
  }
  lastT = t;
  frame++;
};

let seq = 0;
const pending = new Map(); // our id -> native id of the refresh it is waiting on

window.requestAnimationFrame = (cb) => {
  const id = ++seq;
  const tick = (t) => {
    onRefresh(t);
    if (frame % divisor !== 0) {
      pending.set(id, raf(tick)); // wait for the next refresh, same id so cancel still works
      return;
    }
    pending.delete(id);
    cb(t);
  };
  pending.set(id, raf(tick));
  return id;
};

window.cancelAnimationFrame = (id) => {
  caf(pending.get(id));
  pending.delete(id);
};
