'use strict';
(() => {
  const gallery = document.querySelector('.review-gallery');
  if (!gallery) return;

  const list = gallery.querySelector('.quotes');
  const slides = [...list.querySelectorAll('figure')];
  if (slides.length < 2) return;
  const controls = gallery.querySelector('.review-controls');
  const toggle = controls.querySelector('.review-play');
  const status = gallery.querySelector('.review-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 8000;
  let current = 0;
  let playing = !motion.matches;
  let visible = !('IntersectionObserver' in window);
  let hover = false;
  let start = null;
  let timer;

  const dots = slides.map((slide, i) => {
    const name = slide.querySelector('figcaption').textContent;
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Reseña '+(i+1)+' de '+slides.length+', '+name);
    dot.setAttribute('aria-controls', list.id);
    dot.addEventListener('click', () => show(i, true));
    controls.querySelector('.review-dots').append(dot);
    return dot;
  });

  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden && !hover && !start) {
      timer = setTimeout(() => show(current + 1), delay);
    }
  }
  function setPlaying(value) {
    playing = value;
    if (playing) status.textContent = '';
    toggle.toggleAttribute('data-paused', !playing);
    toggle.setAttribute('aria-label', playing ? 'Pausar carrusel' : 'Reproducir carrusel');
    schedule();
  }
  function show(index, manual = false) {
    if (manual) setPlaying(false);
    gallery.toggleAttribute('data-reverse', index < current);
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.setAttribute('aria-hidden', String(current !== i));
      dots[i].setAttribute('aria-current', String(current === i));
    });
    // El lector de pantalla anuncia solo los cambios solicitados por la persona.
    if (manual) status.textContent = dots[current].getAttribute('aria-label')+'. '+
      slides[current].querySelector('blockquote').textContent;
    schedule();
  }
  controls.querySelector('.review-prev').addEventListener('click', () => show(current - 1, true));
  controls.querySelector('.review-next').addEventListener('click', () => show(current + 1, true));
  toggle.addEventListener('click', () => {
    hover = false;
    setPlaying(!playing);
  });
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const targets = {ArrowLeft:current-1, ArrowRight:current+1, Home:0, End:slides.length-1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    show(targets[event.key], true);
    if (dots.includes(event.target)) dots[current].focus({preventScroll:true});
  });
  controls.addEventListener('focusin', event => {
    if (event.target !== toggle || event.target.matches(':focus-visible')) setPlaying(false);
  });
  gallery.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      hover = true;
      schedule();
    }
  });
  gallery.addEventListener('pointerleave', () => {
    hover = false;
    schedule();
  });
  list.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    start = {id:event.pointerId, x:event.clientX, y:event.clientY};
    list.setPointerCapture(event.pointerId);
    schedule();
  });
  list.addEventListener('pointerup', event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)*1.4) {
      show(current + (dx < 0 ? 1 : -1), true);
    } else schedule();
  });
  list.addEventListener('lostpointercapture', event => {
    if (start && start.id === event.pointerId) {
      start = null;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  const stopForMotion = () => { if (motion.matches) setPlaying(false); };
  if (motion.addEventListener) motion.addEventListener('change', stopForMotion);
  else motion.addListener(stopForMotion);

  gallery.setAttribute('role','group');
  gallery.setAttribute('aria-roledescription','carrusel');
  gallery.setAttribute('aria-label','Opiniones de clientes');
  gallery.dataset.ready = '';
  controls.hidden = false;
  setPlaying(playing);
  show(0);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .45;
      schedule();
    }, {threshold:.45});
    observer.observe(gallery);
  }
})();
