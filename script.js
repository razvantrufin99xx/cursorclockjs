(function () {
  'use strict';

  /** DOM references */
  const hourHand = document.getElementById('hour-hand');
  const minuteHand = document.getElementById('minute-hand');
  const secondHand = document.getElementById('second-hand');
  const digitalTimeEl = document.getElementById('digital-time');
  const digitalDateEl = document.getElementById('digital-date');
  const ticksContainer = document.getElementById('ticks');
  const toggleFormatBtn = document.getElementById('toggle-format');
  const toggleSecondsBtn = document.getElementById('toggle-seconds');

  /** State */
  let use24Hour = true;
  let showSeconds = true;

  /** Build clock ticks once */
  function buildTicks() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 60; i++) {
      const el = document.createElement('div');
      el.className = 'tick' + (i % 5 === 0 ? ' major' : '');
      el.style.transform = `translate(-50%, -100%) rotate(${i * 6}deg)`;
      frag.appendChild(el);
    }
    ticksContainer.appendChild(frag);
  }

  /** Formatters */
  function formatTime(date) {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    let suffix = '';

    if (!use24Hour) {
      suffix = hours >= 12 ? ' PM' : ' AM';
      hours = hours % 12 || 12;
    }

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    return showSeconds ? `${hh}:${mm}:${ss}${suffix}` : `${hh}:${mm}${suffix}`;
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    }).format(date);
  }

  /** Update both analog and digital clocks */
  function updateClocks() {
    const now = new Date();

    // Digital
    digitalTimeEl.textContent = formatTime(now);
    digitalDateEl.textContent = formatDate(now);

    // Analog (smooth seconds)
    const milliseconds = now.getMilliseconds();
    const sec = now.getSeconds() + milliseconds / 1000;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    const secDeg = sec * 6;            // 360 / 60
    const minDeg = min * 6;            // 360 / 60
    const hrDeg = hr * 30;             // 360 / 12

    secondHand.style.transform = `translate(-50%, -100%) rotate(${secDeg}deg)`;
    minuteHand.style.transform = `translate(-50%, -100%) rotate(${minDeg}deg)`;
    hourHand.style.transform = `translate(-50%, -100%) rotate(${hrDeg}deg)`;
  }

  /** Animation loop running roughly every frame but syncing text each second boundary */
  function start() {
    buildTicks();

    let lastSecond = -1;
    function frame() {
      const now = new Date();
      const currentSecond = now.getSeconds();
      if (currentSecond !== lastSecond) {
        updateClocks();
        lastSecond = currentSecond;
      } else {
        // Only update analog for smoothness without touching digital text
        const milliseconds = now.getMilliseconds();
        const sec = currentSecond + milliseconds / 1000;
        const min = now.getMinutes() + sec / 60;
        const hr = (now.getHours() % 12) + min / 60;
        secondHand.style.transform = `translate(-50%, -100%) rotate(${sec * 6}deg)`;
        minuteHand.style.transform = `translate(-50%, -100%) rotate(${min * 6}deg)`;
        hourHand.style.transform = `translate(-50%, -100%) rotate(${hr * 30}deg)`;
      }
      requestAnimationFrame(frame);
    }
    updateClocks();
    requestAnimationFrame(frame);
  }

  /** UI Controls */
  toggleFormatBtn.addEventListener('click', () => {
    use24Hour = !use24Hour;
    toggleFormatBtn.textContent = use24Hour ? '24h' : '12h';
    toggleFormatBtn.setAttribute('aria-pressed', String(!use24Hour));
    updateClocks();
  });

  toggleSecondsBtn.addEventListener('click', () => {
    showSeconds = !showSeconds;
    toggleSecondsBtn.textContent = `Seconds: ${showSeconds ? 'On' : 'Off'}`;
    toggleSecondsBtn.setAttribute('aria-pressed', String(showSeconds));
    updateClocks();
  });

  // Kickoff
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();



