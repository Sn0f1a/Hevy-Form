(() => {
  const make = (tag, cls, label) => {
    const a = document.createElement(tag);
    a.className = cls;
    if (label) a.textContent = label;
    if (tag === 'button') a.type = 'button';
    return a;
  };
  const paths = {
    Activity: 'M2 12h5l3-9 4 18 3-9h5',
    Anatomy: 'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 9l6 2v3l-2 7m14-12-6 2v3l2 7M9 14h6',
    Recovery: 'M20 6v5h-5M20 11a8 8 0 1 0-1 6M12 7v5l3 2',
    spark: 'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6',
  };
  function icon(k) {
    return (
      '<svg width="' +
      (k === 'spark' ? 16 : 21) +
      '" height="' +
      (k === 'spark' ? 16 : 21) +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[k] +
      '"/></svg>'
    );
  }
  const names = { quality: 'Tracking quality', voice: 'Voice guidance' },
    sub = {
      Activity: 'Compare training volume by muscle',
      Anatomy: 'Explore muscles and exercises',
      Recovery: 'See time since your last session',
    };
  let current;
  window.hfSymbol = (h, k) =>
    h(
      'svg',
      {
        width: 22,
        height: 22,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: paths[k] }),
    );
  window.hfNotice = (text) => toast(text, document.querySelector('.moveDialog[open] .moveTop') || document.body);
  function open(s) {
    if (current || !s.isConnected || s.disabled || !s.options.length) return;
    const d = (current = make('dialog', 'picker22')),
      title = s.getAttribute('aria-label') || names[s.id] || 'Choose an option',
      header = make('div', 'top22', title),
      close = make('button', 'close22', '×'),
      list = make('div', 'options22'),
      long = s.options.length > 7,
      search = make('input', 'query22'),
      empty = make('div', 'empty22', 'No matches');
    d.setAttribute('aria-label', title);
    close.setAttribute('aria-label', 'Close menu');
    close.onclick = () => d.close();
    header.append(close);
    d.append(header);
    search.type = 'search';
    search.placeholder = 'Search ' + title.toLowerCase();
    search.setAttribute('aria-label', 'Search ' + title);
    if (long) d.append(search);
    d.append(list);
    s.setAttribute('aria-expanded', 'true');
    const buttons = Array.from(s.options, (o, i) => {
      const row = make('button', 'item22'),
        text = make('div', 'option22', o.label);
      if (s.classList.contains('hfMode') && Object.hasOwn(sub, o.label)) {
        const sym = make('div', 'symbol22');
        sym.innerHTML = icon(o.label);
        row.append(sym);
        text.append(make('small', '', sub[o.label]));
      }
      row.append(text);
      list.append(row);
      row.setAttribute('aria-pressed', String(o.selected));
      row.disabled = o.matches(':disabled');
      row.onclick = () => {
        if (!s.contains(o)) return d.close();
        d.close();
        if (o.selected && title !== 'Weekly volume reference') return;
        s.selectedIndex = o.index;
        for (const ev of ['input', 'change']) s.dispatchEvent(new Event(ev, { bubbles: true }));
      };
      return row;
    });
    empty.hidden = true;
    list.append(empty);
    search.oninput = () => {
      for (const r of buttons) r.hidden = !r.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
      empty.hidden = buttons.some((r) => !r.hidden);
    };
    d.onkeydown = (e) => {
      const rows = buttons.filter((b) => !b.hidden && !b.disabled),
        idx = rows.indexOf(document.activeElement);
      if (e.target === search && e.key === 'Enter') {
        e.preventDefault();
        rows[0]?.click();
        return;
      }
      if (
        !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) ||
        (e.target === search && ['Home', 'End'].includes(e.key))
      )
        return;
      e.preventDefault();
      const n = rows.length;
      rows[
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? n - 1
            : e.key === 'ArrowDown'
              ? (idx + 1) % n
              : idx < 1
                ? n - 1
                : idx - 1
      ]?.focus();
    };
    d.onclick = (e) => {
      if (e.target === d) {
        const b = d.getBoundingClientRect();
        if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close();
      }
    };
    function place() {
      const rect = s.getBoundingClientRect(),
        v = window.visualViewport,
        w = v?.width || innerWidth,
        h = v?.height || innerHeight,
        y = v?.offsetTop || 0;
      const width = Math.min(w - 24, Math.max(rect.width, long ? 335 : 260)),
        sheet = long && w < 600;
      d.style.width = (sheet ? w - 24 : width) + 'px';
      d.style.maxHeight = Math.min(h - 32, long ? 540 : 460) + 'px';
      const dh = d.offsetHeight;
      d.dataset.sheet = String(sheet);
      d.style.transformOrigin = sheet
        ? 'center bottom'
        : rect.bottom + dh + 20 > y + h && rect.top - dh > y + 18
          ? 'center bottom'
          : 'center top';
      d.style.left = (sheet ? 12 : Math.max(12, Math.min(w - width - 12, rect.left))) + 'px';
      d.style.top =
        (sheet
          ? y + h - dh - 16
          : Math.max(
              y + 12,
              Math.min(
                y + h - dh - 12,
                rect.bottom + dh + 20 > y + h && rect.top - dh > y + 18 ? rect.top - dh - 7 : rect.bottom + 7,
              ),
            )) + 'px';
    }
    d.onclose = () => {
      window.visualViewport?.removeEventListener('resize', place);
      window.removeEventListener('resize', place);
      s.removeAttribute('aria-expanded');
      d.remove();
      if (s.isConnected) {
        if (title === 'Weekly volume reference') s.dispatchEvent(new Event('change', { bubbles: true }));
        else s.focus({ preventScroll: true });
      }
      current = null;
    };
    document.body.append(d);
    d.showModal();
    place();
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    const selected = buttons[s.selectedIndex];
    (selected || close).focus({ preventScroll: true });
    selected?.scrollIntoView({ block: 'nearest' });
  }
  const target = (e) =>
    typeof HTMLDialogElement !== 'undefined' &&
    HTMLDialogElement.prototype.showModal &&
    e.target.matches?.('select:not([multiple]):not(:disabled)');
  for (const type of ['mousedown', 'pointerdown', 'click', 'keydown', 'focusin'])
    document.addEventListener(
      type,
      (e) => {
        if (!target(e)) return;
        if (type === 'focusin') {
          if (e.target.getAttribute('aria-label') === 'Weekly volume reference') open(e.target);
          return;
        }
        if (type === 'keydown' && !['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
        e.preventDefault();
        if (type === 'click' || type === 'keydown') open(e.target);
      },
      true,
    );
  function toast(text, host) {
    document.querySelector('.toast22')?.remove();
    const box = make('div', 'toast22');
    box.role = 'status';
    box.innerHTML = icon('spark');
    box.append(text);
    host.append(box);
    setTimeout(() => box.remove(), 2100);
  }
  // The same framing shortcut is used by the exercise catalogue and the Body viewer.
  window.hfTip22 = (v, n) => {
    const btn = make('button', 'hint22'),
      tip = make(
        'div',
        'tip22',
        /push-up|plank|bridge|sit-up|crunch/i.test(n)
          ? 'For Coach, place the camera low and side-on. Keep your hands, hips and feet in frame.'
          : /pull-up|chin-up|muscle-up|hang/i.test(n)
            ? 'For Coach, include the bar and your feet. Leave room above the bar for the top of the rep.'
            : 'For Coach, step back until the whole movement fits in frame. Check both ends of a rep before recording.',
      );
    btn.innerHTML = icon('spark');
    btn.append('Framing tip');
    tip.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.onclick = () => {
      tip.hidden = !tip.hidden;
      btn.setAttribute('aria-expanded', String(!tip.hidden));
    };
    v.append(btn, tip);
    const cv = v.querySelector('canvas'),
      hide = () => {
        tip.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      };
    cv.addEventListener('pointerdown', hide);
    return () => cv.removeEventListener('pointerdown', hide);
  };
})();

// Interaction feedback for native controls, including dynamically mounted models.
(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new WeakMap();
  function respond(target, frames, duration = 240) {
    if (!target?.animate || quiet.matches) return;
    running.get(target)?.cancel();
    running.set(target, target.animate(frames, { duration, easing: 'cubic-bezier(.18,.84,.24,1)' }));
  }
  function tap(target) {
    respond(target, [{ scale: '.96' }, { scale: '1.045', offset: 0.58 }, { scale: '1' }], 260);
  }
  document.addEventListener('change', (event) => {
    const control = event.target;
    if (!control.matches('select')) return;
    respond(control, [{ boxShadow: '0 0 0 3px #b5f47a55' }, { boxShadow: '0 0 0 0 #b5f47a00' }], 360);
    if (control.matches('.hfMode')) {
      const area = control.closest('hf-model');
      respond(area?.querySelector('.hfActivityLine'), [
        { opacity: 0.4, translate: '0 3px' },
        { opacity: 1, translate: '0' },
      ]);
    }
    if (control.id === 'exercise') {
      respond(document.querySelector('#guide'), [
        { opacity: 0.2, translate: '0 4px' },
        { opacity: 1, translate: '0' },
      ]);
    }
  });
  document.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;
    if (target.matches('.hfPlay,.hfLight,.hfSpeed,.hfTools button,.hfRegionChips button,.chips button')) {
      tap(target);
    }
    if (target.matches('.hfTools button[aria-label="Reset view"]')) {
      respond(target, [{ rotate: '-55deg' }, { rotate: '0deg' }], 320);
    }
    if (!target.closest('#studio') && target.matches('#events .event,#chart button,#rangechart button')) {
      const section = target.closest('#review');
      section.querySelectorAll('[aria-current=true]').forEach((other) => other.removeAttribute('aria-current'));
      target.setAttribute('aria-current', 'true');
    }
  });

  // The boot mark sits outside the React root so the first commit can move
  // the actual SVG into Home without keeping a second copy of the paths.
  if (!document.querySelector('.hfSplash')) return;
  const svg = (tag, attrs, parent) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  };
  const wave = svg('svg', {
    class: 'hfWave hfBootWave', viewBox: '0 0 480 280',
    preserveAspectRatio: 'none', 'aria-hidden': true,
  }, document.body);
  const defs = svg('defs', {}, wave);
  function ribbon(name, colors, count, curve) {
    const id = 'hfWave-' + name;
    const gradient = svg('linearGradient', { id, x1: '.1', y1: 0, x2: '.99', y2: '.1' }, defs);
    for (const [offset, color, opacity] of [[0,0,0],[.44,0,.56],[.8,1,1],[1,2,1]]) {
      svg('stop', { offset, 'stop-color': colors[color], 'stop-opacity': opacity }, gradient);
    }
    const layer = svg('g', { class: 'ribbon ' + name, stroke: 'url(#' + id + ')', fill: 'none' }, wave);
    const lines = svg('g', {}, layer);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      svg('path', { d: curve(t), 'stroke-width': i ? .85 : 1.5, opacity: .95 - .65 * t,
        'vector-effect': 'non-scaling-stroke' }, lines);
    }
    return layer;
  }
  ribbon('drift', ['#E8FFAB','#67D5B6','#87D875'], 21, t =>
    `M-10 ${160+t*54} C120 320 255 ${55+t*115} 361 ${155+t*36} S480 ${180-t*105} 532 80`);
  ribbon('rise', ['#BBFE7A','#98F997','#D6FF9A'], 36, t =>
    `M-12 ${224+t*70} C152 ${120+t*126} 226 ${364-t*84} 348 ${162+t*32} S461 ${46+t*309} 530 ${137+t*10}`);

  function attach(host) {
    const hero = host.parentElement;
    const events = new AbortController();
    const listen = (node, type, fn) => node.addEventListener(type, fn, { passive: true, signal: events.signal });
    let flight;
    function land() {
      flight?.cancel();
      flight = null;
      wave.setAttribute('class', 'hfWave');
      wave.removeAttribute('style');
      if (host.isConnected && wave.parentNode !== host) host.append(wave);
    }
    if (wave.isConnected && !quiet.matches && wave.animate && !document.hidden) {
      const start = wave.getBoundingClientRect(), end = host.getBoundingClientRect();
      if (end.width && end.height) {
        Object.assign(wave.style, { left: end.x+'px', top: end.y+'px', width: end.width+'px', height: end.height+'px' });
        flight = wave.animate([
          { transform: `translate(${start.x-end.x}px,${start.y-end.y}px) scale(${start.width/end.width},${start.height/end.height})`, opacity: .6 },
          { transform: 'none', opacity: .92 },
        ], { duration: 540, easing: 'cubic-bezier(.22,.74,.15,1)' });
        flight.onfinish = land;
        for (const type of ['scroll','resize']) listen(window, type, () => { if (flight) land(); });
      }
    }
    if (!flight) land();

    // Two independently eased layers follow the last pointer sample.
    // No script loop runs once the pointer stops, even while Home is open.
    let raf = 0;
    function reset() {
      cancelAnimationFrame(raf);
      raf = 0;
      for (const key of ['x','y','tilt','lift']) hero.style.removeProperty('--flow-' + key);
    }
    function follow(event) {
      if (quiet.matches || !event.isPrimary) return;
      const {clientX,clientY} = event;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const unit = n => Math.max(-1, Math.min(1, 2*n-1));
        const x = unit((clientX-rect.left)/rect.width), y = unit((clientY-rect.top)/rect.height);
        hero.style.setProperty('--flow-x', 11*x+'px');
        hero.style.setProperty('--flow-y', 13*y+'px');
        hero.style.setProperty('--flow-tilt', (x*2.7-y*1.6)+'deg');
        hero.style.setProperty('--flow-lift', 1+(.09*y-.04*x));
      });
    }
    listen(hero, 'pointermove', follow);
    listen(hero, 'pointerdown', follow);
    listen(hero, 'pointerup', e => { if (e.pointerType !== 'mouse') reset(); });
    for (const type of ['pointerleave','pointercancel']) listen(hero, type, reset);
    listen(quiet, 'change', () => { land(); reset(); });
    listen(document, 'visibilitychange', () => { if (document.hidden) { land(); reset(); } });
    return () => {
      events.abort();
      reset();
      flight?.cancel();
      wave.removeAttribute('style');
      wave.remove();
    };
  }
  // Only delay a cold Home entry. Never replay on internal navigation,
  // OAuth returns, history restoration or reduced motion.
  const navigation = performance.getEntriesByType('navigation')[0];
  const ref = document.referrer && new URL(document.referrer);
  const returning = navigation?.type === 'back_forward' || navigation?.redirectCount ||
    (navigation?.type !== 'reload' && ref && (ref.origin === location.origin || /(^|\.)hevy(app)?\.(com|co)$/.test(ref.hostname)));
  let authReturn = false;
  try {
    authReturn = Number(sessionStorage.getItem('hf-auth-return')) > Date.now();
    sessionStorage.removeItem('hf-auth-return');
  } catch {}
  const cold = !returning && !authReturn && !quiet.matches && !document.hidden &&
    (!location.hash || location.hash === '#home') && !location.search;
  window.hfWave = { attach, dismiss: () => wave.remove(), until: cold ? performance.now()+1550 : 0 };
})();
