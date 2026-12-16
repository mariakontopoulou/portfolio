// 1. Nav: highlight the section in view and slide the underline to it
const navLinks = document.querySelectorAll('[data-nav]');
const navList = document.querySelector('.nav__links');
const sections = ['home', 'about', 'projects', 'contact']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function moveIndicator() {
  const active = navList?.querySelector('.is-active');
  if (!active) return;
  navList.style.setProperty('--indicator-x', active.offsetLeft + 'px');
  navList.style.setProperty('--indicator-w', active.offsetWidth + 'px');
  navList.classList.add('has-indicator');
}

document.fonts.ready.then(moveIndicator);
window.addEventListener('resize', moveIndicator);

if (sections.length && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.hash === '#' + entry.target.id;
        link.classList.toggle('is-active', active);
        active ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current');
      });
      moveIndicator();
    });
  }, { rootMargin: '-50% 0px -50% 0px' }); // a line across the middle of the screen
  sections.forEach((section) => observer.observe(section));
}

// Mobile menu: close the panel after a link is tapped
const menu = document.querySelector('.nav__menu');
menu?.addEventListener('click', (event) => {
  if (event.target.closest('a')) menu.open = false;
});

// Scroll reveals (CSS): once an element is well inside the screen, drop its
// animation so it stays visible and never fades out when scrolling back up
const revealed = document.querySelectorAll('.section-label, .section-title, .section-title + *, .say-hello, .say-hello + *');
const latch = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-revealed');
    latch.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -200px 0px' }); // CSS reveal is complete 160px in
revealed.forEach((element) => latch.observe(element));

// Ease a CSS animation's speed while the pointer is over an element
// (an animation only exists when reduced motion is off)
function easeSpeedOnHover(element, animation, hoverRate) {
  if (!animation) return;
  let rate = 1;
  let target = 1;
  let frame;
  const step = () => {
    rate += (target - rate) * 0.08;
    if (Math.abs(target - rate) < 0.005) rate = target;
    animation.updatePlaybackRate(rate);
    if (rate !== target) frame = requestAnimationFrame(step);
  };
  const easeTo = (value) => { target = value; cancelAnimationFrame(frame); frame = requestAnimationFrame(step); };
  element.addEventListener('mouseenter', () => easeTo(hoverRate));
  element.addEventListener('mouseleave', () => easeTo(1));
}

// Say hello flower: 40s a turn, eases to 8s on hover
const hello = document.querySelector('.say-hello');
easeSpeedOnHover(hello, hello?.querySelector('img').getAnimations()[0], 5);

// Marquee: 60s a loop, eases to 150s on hover; the button pauses it (WCAG 2.2.2)
const marquee = document.querySelector('.marquee');
const marqueeLoop = marquee?.querySelector('.marquee__track').getAnimations()[0];

if (marqueeLoop) {
  const toggle = marquee.querySelector('.marquee__toggle');
  marquee.classList.add('is-js');
  easeSpeedOnHover(marquee, marqueeLoop, 60 / 150);
  toggle.hidden = false;
  const moving = [marqueeLoop, ...[...marquee.querySelectorAll('img')].map((img) => img.getAnimations()[0])];
  toggle.addEventListener('click', () => {
    const paused = marquee.classList.toggle('is-paused');
    moving.forEach((animation) => (paused ? animation.pause() : animation.play()));
    toggle.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  });
}

// 2. Contact: copy email button (stays hidden without JS)
const copyButton = document.querySelector('.copy-btn');

if (copyButton && navigator.clipboard) {
  const label = copyButton.querySelector('.copy-btn__label');
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copy);
      label.textContent = 'Copied!';
      copyButton.classList.add('is-copied');
    } catch {
      label.textContent = 'Copy failed';
    }
    setTimeout(() => {
      label.textContent = 'Copy';
      copyButton.classList.remove('is-copied');
    }, 1500);
  });
}

// Footer: local time in Athens, updated on the minute ("Athens, Greece" without JS)
const clock = document.querySelector('[data-clock]');
const athensTime = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

function tick() {
  clock.textContent = 'Athens · ' + athensTime.format(new Date());
  setTimeout(tick, 60000 - (Date.now() % 60000)); // next full minute
}

if (clock) tick();
