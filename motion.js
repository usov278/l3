'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function replay(element, state) {
  element.classList.remove(state);
  void element.offsetWidth;
  element.classList.add(state);
}

const cradle = document.querySelector('#cradle');
cradle.addEventListener('click', () => replay(cradle, 'playing'));

const ants = document.querySelector('#ants');
const antsButton = document.querySelector('#ants-toggle');
antsButton.addEventListener('click', () => {
  const running = ants.classList.toggle('running');
  antsButton.setAttribute('aria-pressed', String(running));
  antsButton.textContent = running ? 'Приостановить' : 'Пустить муравьёв';
});

document.querySelectorAll('.hero').forEach(hero => {
  hero.addEventListener('click', () => replay(hero, 'active'));
});

const paths = [...document.querySelectorAll('#strokes path')].map(path => ({
  path, length: path.getTotalLength()
}));
const pen = document.querySelector('#pen');
const writeStatus = document.querySelector('#write-status');
const pixelsPerMs = .34;
const pause = 42;
let frame = 0;

function showComplete() {
  paths.forEach(({ path }) => {
    path.style.removeProperty('stroke-dasharray');
    path.style.removeProperty('stroke-dashoffset');
  });
  pen.setAttribute('visibility', 'hidden');
  writeStatus.value = 'Надпись готова.';
}

function write() {
  cancelAnimationFrame(frame);
  if (reducedMotion.matches) {
    showComplete();
    return;
  }
  writeStatus.value = '';
  paths.forEach(({ path, length }) => {
    path.style.strokeDasharray = `${length} ${length + 1}`;
    path.style.strokeDashoffset = String(length);
  });
  const start = performance.now();

  function advance(now) {
    let elapsed = now - start;
    let active = false;
    for (const { path, length } of paths) {
      const duration = length / pixelsPerMs;
      const drawn = Math.min(length, Math.max(0, elapsed * pixelsPerMs));
      path.style.strokeDashoffset = String(length - drawn);
      if (elapsed >= 0 && elapsed < duration) {
        const point = path.getPointAtLength(drawn);
        pen.setAttribute('cx', point.x);
        pen.setAttribute('cy', point.y);
        active = true;
      }
      elapsed -= duration + pause;
    }
    pen.setAttribute('visibility', active ? 'visible' : 'hidden');
    if (elapsed < 0) frame = requestAnimationFrame(advance);
    else showComplete();
  }

  frame = requestAnimationFrame(advance);
}

document.querySelector('#write').addEventListener('click', write);
