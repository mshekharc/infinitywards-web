(() => {
  'use strict';
  const play = document.querySelector('#play');
  const screen = document.querySelector('#screen');
  const controls = document.querySelector('.player');
  const notice = document.querySelector('#notice');
  const scenes = document.querySelectorAll('[data-scene]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches || !!navigator.connection?.saveData;
  let frame = 0, previous = 0, elapsed = 0, mix = 0, target = 0;
  let quality = 1, sampleMs = 0, samples = 0, idleTimer = 0;
  let renderer;
  try {
    renderer = window.InfinityRain.attach(document.querySelector('#field'));
  } catch {
    notice.textContent = 'This browser could not start the rain renderer.';
    document.querySelector('.controls').hidden = true;
    return;
  }

  function paint() {
    const end = window.InfinityRain.intro?.end ?? 4.4;
    const opening = !motion.matches && !navigator.connection?.saveData && elapsed < end ? elapsed : undefined;
    renderer.render(elapsed, mix, opening);
  }
  function resize() { renderer.resize(quality); paint(); }
  function animate(now) {
    frame = 0;
    if (paused || document.hidden) return;
    if (previous) {
      const gap = now - previous;
      const dt = Math.min(gap, 100) / 1000;
      elapsed += dt;
      mix += (target - mix) * (1 - Math.exp(-dt * 2));
      // Lower fill cost on consistently slow devices, ignoring tab switches.
      if (gap < 200) { sampleMs += gap; samples++; }
      if (samples >= 72) {
        if (sampleMs / samples > 29 && quality > .65) {
          quality = Math.max(.65, quality - .15);
          renderer.resize(quality);
        }
        sampleMs = 0; samples = 0;
      }
    }
    previous = now;
    paint();
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    sampleMs = 0; samples = 0;
    play.setAttribute('aria-label', paused ? 'Play' : 'Pause');
    play.title = (paused ? 'Play' : 'Pause') + ' (Space)';
    document.body.classList.toggle('is-paused', paused);
    if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function reveal() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    if (!paused) idleTimer = setTimeout(() => {
      if (!controls.querySelector(':focus-visible')) document.body.classList.add('idle');
    }, 3200);
  }
  function setPaused(value) { paused = value; sync(); reveal(); }
  function setScene(scene) {
    target = scene === 'drift' ? 1 : 0;
    for (const button of scenes) button.setAttribute('aria-pressed', String(button.dataset.scene === scene));
    if (paused) { mix = target; paint(); }
    reveal();
  }
  function screenLabel() {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    screen.setAttribute('aria-label', label);
    screen.title = label + ' (F)';
    reveal();
  }
  async function fullscreen() {
    if (!document.fullscreenEnabled) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      notice.textContent = '';
    } catch {
      notice.textContent = 'Full screen is unavailable in this window.';
    }
  }
  play.addEventListener('click', () => setPaused(!paused));
  screen.hidden = !document.fullscreenEnabled;
  screen.addEventListener('click', fullscreen);
  document.addEventListener('fullscreenchange', screenLabel);
  for (const button of scenes) button.addEventListener('click', () => setScene(button.dataset.scene));
  document.addEventListener('keydown', event => {
    reveal();
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.code === 'Space' && !event.target.closest('button,a')) {
      event.preventDefault();
      setPaused(!paused);
    }
    if (event.key.toLowerCase() === 'f') fullscreen();
  });
  document.addEventListener('pointermove', reveal, { passive: true });
  document.addEventListener('pointerdown', reveal, { passive: true });
  document.addEventListener('focusin', reveal);
  document.addEventListener('focusout', reveal);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', event => setPaused(event.matches));
  window.addEventListener('resize', resize);
  resize();
  sync();
  reveal();
})();
