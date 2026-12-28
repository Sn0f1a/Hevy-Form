'use strict';
// H/FORM application view. React, the catalogue and the icons are supplied by the
// existing local bundle. The motion viewer owns the canvas and its controls.
window.mountHForm = function ({ React, createRoot, catalog, recommended, tracked, matchEntry, keyOf, icons }) {
  const { createElement: h, useState, useMemo, useRef, useEffect, useLayoutEffect } = React;
  const tabs = ['Home', 'Coach', 'Body', 'Exercises', 'Profile'];
  const labels = [
    'All',
    '3D',
    'Motion coach',
    'Tracked',
    'Favorites',
    'Hevy',
    'Custom',
    'Push',
    'Pull',
    'Core',
    'Legs',
    'Holds',
    'Library only',
  ];
  const bodyModes = ['Activity', 'Anatomy', 'Recovery'];
  const pretty = (value) => value?.replaceAll('_', ' ');
  const favoriteId = (move) => move.profile || move.id;
  const modelOf = (move) => move.profile || move.preview;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tabFromHash = () => tabs.find((name) => name.toLowerCase() === location.hash.slice(1)) || 'Home';
  const icon = (name, size = 20, options = {}) =>
    h(icons[name] || icons.generic, { size, 'aria-hidden': true, ...options });
  const btn = (className, onClick, children, options = {}) =>
    h('button', { className, type: 'button', onClick, ...options }, children);
  const primary = (label, action) => btn('primary', action, h(React.Fragment, null, label, icon('arrow', 21)));
  function getList(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : [];
    } catch {
      return [];
    }
  }
  function save(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
      return true;
    } catch {
      window.hfNotice('Storage unavailable on this device.');
      return false;
    }
  }

  function useLibrary() {
    const [library, setLibrary] = useState([]);
    const [status, setStatus] = useState('Syncing');
    const [version, reload] = useState(0);
    useEffect(() => {
      const controller = new AbortController();
      async function load() {
        setStatus('Syncing');
        const index = new Map();
        for (let page = 1; page <= 500; page++) {
          const response = await fetch('/api/exercises?page=' + page, {
            signal: controller.signal,
            cache: 'no-store',
          });
          if (!response.ok) {
            setStatus(
              [401, 503].includes(response.status) ? 'Sign in' : response.status === 429 ? 'Try later' : 'Offline',
            );
            return;
          }
          const data = await response.json();
          for (const row of data.items) index.set(row.id, matchEntry(row));
          if (page >= data.pages) break;
        }
        if (controller.signal.aborted) return;
        setLibrary([...index.values()]);
        setStatus('Connected');
        if (version) window.hfNotice('Exercise library updated');
      }
      load().catch(() => {
        if (!controller.signal.aborted) setStatus('Offline');
      });
      return () => controller.abort();
    }, [version]);
    const combined = useMemo(() => {
      const titles = new Set(library.filter((item) => !item.custom).map((item) => keyOf(item.title)));
      return [...catalog.filter((item) => !titles.has(keyOf(item.title))), ...library];
    }, [library]);
    useLayoutEffect(() => {
      const included = new Set(combined.map((item) => item.profile).filter(Boolean));
      window.hfLibrary = [...combined, ...catalog.filter((item) => !included.has(item.profile))];
    }, [combined]);
    return { library, combined, status, refresh: () => reload((v) => v + 1) };
  }

  // The two ribbons are static SVG paths. Only their parent layers move.
  const Flow = React.memo(function Flow() {
    const ribbon = (id, count, d) =>
      h(
        'g',
        { className: 'ribbon ' + id, stroke: 'url(#' + id + ')', fill: 'none' },
        Array.from({ length: count }, (_, i) =>
          h('path', {
            key: i,
            d: d(i / (count - 1)),
            strokeWidth: i === 0 ? 1.5 : 0.85,
            opacity: 0.95 - (0.65 * i) / (count - 1),
            vectorEffect: 'non-scaling-stroke',
          }),
        ),
      );
    return h(
      'svg',
      { className: 'flow', viewBox: '0 0 480 280', preserveAspectRatio: 'none', 'aria-hidden': true },
      h(
        'defs',
        null,
        ...[
          ['rise', '#BBFE7A', '#98F997', '#D6FF9A'],
          ['drift', '#E8FFAB', '#67D5B6', '#87D875'],
        ].map(([id, a, b, c]) =>
          h(
            'linearGradient',
            { key: id, id, x1: '.1', y1: '0', x2: '.99', y2: '.1' },
            h('stop', { offset: '0', stopColor: a, stopOpacity: 0 }),
            h('stop', { offset: '.44', stopColor: a, stopOpacity: '.56' }),
            h('stop', { offset: '.8', stopColor: b }),
            h('stop', { offset: '1', stopColor: c }),
          ),
        ),
      ),
      ribbon(
        'drift',
        21,
        (t) =>
          'M-10 ' +
          (160 + t * 54) +
          ' C120 320 255 ' +
          (55 + t * 115) +
          ' 361 ' +
          (155 + t * 36) +
          ' S480 ' +
          (180 - t * 105) +
          ' 532 80',
      ),
      ribbon(
        'rise',
        36,
        (t) =>
          'M-12 ' +
          (224 + t * 70) +
          ' C152 ' +
          (120 + t * 126) +
          ' 226 ' +
          (364 - t * 84) +
          ' 348 ' +
          (162 + t * 32) +
          ' S461 ' +
          (46 + t * 309) +
          ' 530 ' +
          (137 + t * 10),
      ),
    );
  });

  function ExerciseList({ items, favorites, toggle, open, onEmpty, animateKey }) {
    if (!items.length)
      return h(
        'div',
        { className: 'emptyList' },
        icon('search', 25),
        h('strong', null, 'No matching exercises'),
        btn('link', onEmpty, 'Clear filters'),
      );
    return h(
      'div',
      { className: 'moveList', key: animateKey },
      items.map((item, idx) => {
        const thumb = window.hfThumb?.[modelOf(item)];
        const kind = item.profile
          ? tracked.includes(item.profile)
            ? 'Motion coach'
            : 'Basic analysis'
          : item.preview
            ? '3D preview'
            : 'Library only';
        return h(
          'div',
          { className: 'item', key: item.id, style: { '--order': Math.min(idx, 5) } },
          btn(
            'entry',
            (ev) => open(item, ev.currentTarget),
            h(
              React.Fragment,
              null,
              thumb
                ? h('img', { src: thumb, alt: '', decoding: 'async', loading: idx < 6 ? 'eager' : 'lazy' })
                : h('i', null, icon(item.group, 23)),
              h(
                'span',
                null,
                item.title,
                h('small', null, pretty(item.muscle) || item.group || 'Hevy', ' · ', kind),
              ),
            ),
          ),
          favoriteButton(item, favorites, toggle),
        );
      }),
    );
  }
  function favoriteButton(item, favorites, toggle) {
    const active = favorites.includes(favoriteId(item));
    return btn('saveMove', () => toggle(item), icon('heart', 20, { fill: active ? 'currentColor' : 'none' }), {
      'aria-label': 'Favorite ' + item.title,
      'aria-pressed': active,
    });
  }
  function Brand({ home }) {
    return btn('logo', home, h('img', { src: '/hform.svg', width: 155, height: 38, alt: 'H/FORM' }), {
      'aria-label': 'H Form home',
    });
  }
  function Nav({ active, go }) {
    return h(
      'nav',
      { 'aria-label': 'Main navigation', style: { '--tab': tabs.indexOf(active) } },
      tabs.map((name) =>
        btn(
          name === 'Body' ? 'bodyNav' : '',
          () => go(name),
          h(React.Fragment, null, name === 'Body' ? window.hfSymbol(h, 'Anatomy') : icon(name, 22), name),
          { key: name, 'aria-pressed': active === name, 'aria-current': active === name ? 'page' : undefined },
        ),
      ),
    );
  }
  function Profile({ status, library, sync, resetSaved }) {
    const [clear, setClear] = useState(false);
    const [leaving, setLeaving] = useState('');
    async function signOut() {
      setLeaving('Signing out…');
      try {
        const res = await fetch('/api/logout', {
          method: 'POST',
          headers: { 'X-HForm-Action': 'logout' },
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (res.status !== 204) throw Error();
        try {
          localStorage.setItem('hf-signed-out', Date.now().toString());
        } catch {}
        location.reload();
      } catch {
        setLeaving('Sign out failed · Retry');
      }
    }
    const waiting = status === 'Syncing';
    return h(
      React.Fragment,
      null,
      h('h1', null, 'Profile'),
      h(
        'div',
        { className: 'profileGrid' },
        h(
          'article',
          { className: 'account' },
          h('h2', null, h('img', { src: '/hform-mark.svg', width: 26, height: 24, alt: '' }), 'Hevy · ', status),
          h(
            'p',
            { role: 'status' },
            status === 'Sign in'
              ? 'Connect Hevy to see your training history, Activity and Recovery.'
              : waiting
                ? 'Refreshing exercise library…'
                : library.length + ' exercise templates loaded.',
          ),
          h(
            'div',
            { className: 'profileActions' },
            sync,
            status !== 'Sign in' &&
              !waiting &&
              btn('link secondary', signOut, leaving || 'Sign out of H/FORM', {
                disabled: leaving === 'Signing out…',
              }),
          ),
        ),
        h(
          'article',
          null,
          h('h2', null, icon('heart', 19), 'On this device'),
          h(
            'p',
            null,
            'Favorites and recent exercises are shared across this browser profile. Review saved sets in Coach.',
          ),
          clear
            ? h(
                'div',
                { className: 'profileActions' },
                btn('link secondary', () => setClear(false), 'Cancel'),
                btn(
                  'link danger',
                  () => {
                    resetSaved();
                    setClear(false);
                  },
                  'Clear both',
                ),
              )
            : btn('link', () => setClear(true), 'Clear favorites and recents'),
        ),
        h(
          'article',
          null,
          h('h2', null, icon('wave', 19), 'Feedback'),
          h('p', null, 'Help improve H/FORM. Send a message directly from your connected Hevy account.'),
          h('a', { className: 'link', href: '/app/feedback' }, 'Send feedback ', icon('arrow', 17)),
        ),
        h(
          'article',
          null,
          h('h2', null, icon('Coach', 19), 'How analysis works'),
          h(
            'p',
            null,
            'MediaPipe estimates body points locally. Experimental rules interpret movement from a single view. Basic profiles share rules across variants. No strength or injury predictions.',
          ),
          h('small', null, 'H/FORM · 4.3.22 · MOTION 4.2.2'),
        ),
      ),
    );
  }

  const initialFilter = {
    expanded: false,
    text: '',
    category: 'All',
    sort: 'Recommended',
    muscle: '',
    equipment: '',
  };
  function matches(item, category, stars) {
    switch (category) {
      case 'All':
        return true;
      case '3D':
        return !!window.hfZones?.[modelOf(item)];
      case 'Tracked':
        return !!item.profile;
      case 'Motion coach':
        return tracked.includes(item.profile);
      case 'Favorites':
        return stars.includes(favoriteId(item));
      case 'Hevy':
        return !item.id.startsWith('local:');
      case 'Custom':
        return item.custom;
      case 'Library only':
        return !item.profile;
      default:
        return item.group === category;
    }
  }
  function Exercises({ filter, change, library, combined, recents, actions, sync, status }) {
    const search = useRef(null);
    const { text, category, sort, muscle, equipment, expanded } = filter;
    const count = Number(!!muscle) + Number(!!equipment);
    const rows = useMemo(() => {
      const needle = keyOf(text);
      const result = combined.filter(
        (item) =>
          keyOf(item.title).includes(needle) &&
          (!muscle || item.muscle === muscle) &&
          (!equipment || item.equipment === equipment) &&
          matches(item, category, actions.favorites),
      );
      const order = sort === 'Recent' ? recents : recommended.map((item) => item.title);
      const position = (item) => {
        const idx = order.indexOf(item.profile);
        return idx < 0 ? Infinity : idx;
      };
      return result.sort((a, b) =>
        sort === 'A–Z'
          ? a.title.localeCompare(b.title)
          : sort === 'Z–A'
            ? b.title.localeCompare(a.title)
            : position(a) - position(b),
      );
    }, [combined, text, category, sort, muscle, equipment, actions.favorites, recents]);
    const reset = () => change(initialFilter);
    const options = (label, values, value, onChange, all) =>
      h(
        'select',
        { key: label, 'aria-label': label, value, onChange: (e) => onChange(e.target.value) },
        all && h('option', { value: '' }, all),
        values.map((v) => h('option', { key: v, value: v }, pretty(v))),
      );
    function choice(name) {
      const values = [...new Set(library.map((entry) => entry[name]).filter(Boolean))].sort();
      return options(
        name,
        values,
        filter[name],
        (v) => change({ [name]: v }),
        name === 'muscle' ? 'All muscles' : 'All equipment',
      );
    }
    function selectChip(name, ev) {
      change({ category: name });
      const chip = ev.currentTarget,
        strip = chip.parentElement;
      strip.scrollTo({
        left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2,
        behavior: reduced.matches ? 'instant' : 'smooth',
      });
    }
    useLayoutEffect(() => {
      const selected = document.querySelector('.chips [aria-pressed=true]');
      if (selected)
        selected.parentElement.scrollLeft =
          selected.offsetLeft - (selected.parentElement.clientWidth - selected.offsetWidth) / 2;
    }, []);
    return h(
      React.Fragment,
      null,
      h('h1', null, 'Exercises'),
      h(
        'div',
        { className: 'search' },
        icon('search'),
        h('input', {
          ref: search,
          placeholder: 'Search exercises',
          'aria-label': 'Search exercises',
          value: text,
          autoComplete: 'off',
          enterKeyHint: 'search',
          onChange: (e) => change({ text: e.target.value }),
          onKeyDown: (e) => {
            if (e.key === 'Escape') change({ text: '' });
          },
        }),
        text &&
          btn(
            'clearSearch',
            () => {
              change({ text: '' });
              search.current.focus();
            },
            icon('close', 17),
            { 'aria-label': 'Clear search' },
          ),
        btn('filterToggle', () => change({ expanded: !expanded }), icon('filters', 19), {
          'aria-label': 'Filters',
          'aria-pressed': !!expanded,
          'aria-expanded': !!expanded,
          'data-count': count || undefined,
        }),
      ),
      h(
        'div',
        { className: 'chips', 'aria-label': 'Exercise categories' },
        labels.map((name) =>
          btn('', (ev) => selectChip(name, ev), name, { key: name, 'aria-pressed': category === name }),
        ),
      ),
      expanded &&
        h('div', { className: 'filters' }, choice('muscle'), choice('equipment'), btn('link', reset, 'Reset')),
      !expanded &&
        count > 0 &&
        h(
          'div',
          { className: 'chosenFilters' },
          ['muscle', 'equipment']
            .filter((name) => filter[name])
            .map((name) =>
              btn(
                '',
                () => change({ [name]: '' }),
                h(React.Fragment, null, pretty(filter[name]), icon('close', 14)),
                { key: name, 'aria-label': 'Remove ' + pretty(filter[name]) },
              ),
            ),
        ),
      status !== 'Connected' && h('small', null, 'Local library ', sync),
      h(
        'div',
        { className: 'heading' },
        h(
          'small',
          { 'aria-live': 'polite' },
          h('b', { key: rows.length }, rows.length),
          rows.length === 1 ? ' exercise' : ' exercises',
        ),
        options('Sort', ['Recommended', 'Recent', 'A–Z', 'Z–A'], sort, (v) => change({ sort: v })),
      ),
      h(ExerciseList, {
        ...actions,
        items: rows,
        onEmpty: reset,
        animateKey: [category, muscle, equipment, sort].join('|'),
      }),
    );
  }

  function MoveDialog({ item, close, actions, recents, showBody, origin }) {
    const modal = useRef(null);
    const [target, setTarget] = useState(null);
    useLayoutEffect(() => {
      const dialog = modal.current;
      const focusChanged = (event) => setTarget({ item, group: event.detail });
      dialog.addEventListener('hform-focus', focusChanged);
      return () => dialog.removeEventListener('hform-focus', focusChanged);
    }, [item]);
    useLayoutEffect(() => {
      const dialog = modal.current;
      if (!item) {
        dialog.close();
        return;
      }
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      const source = origin.current;
      if (source && !reduced.matches && dialog.animate) {
        const { left, top, width, height } = dialog.getBoundingClientRect();
        const dx = Math.max(-36, Math.min(36, source.x - left - width / 2));
        const dy = Math.max(-50, Math.min(50, source.y - top - height / 2));
        dialog.animate(
          [
            { opacity: 0.4, transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.93)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 275, easing: 'cubic-bezier(.19,.83,.26,1)' },
        );
      }
    }, [item]);
    const name = item && modelOf(item);
    const focus = target && target.item === item ? target.group : window.hfZones?.[name]?.[0];
    const label = item?.map
      ? 'H/FORM · 3D'
      : item?.profile
        ? tracked.includes(name)
          ? 'MOTION 4.2.2 · BETA'
          : 'BASIC ANALYSIS'
        : item?.preview
          ? '3D PREVIEW'
          : 'LIBRARY ONLY';
    return h(
      'dialog',
      {
        className: 'moveDialog',
        ref: modal,
        onCancel: close,
        'aria-labelledby': 'moveTitle',
        onClick: (e) => {
          if (e.target === modal.current) close();
        },
      },
      item &&
        h(
          'article',
          null,
          h(
            'div',
            { className: 'moveTop' },
            h('div', { className: 'eyebrow' }, label),
            !item.map && favoriteButton(item, actions.favorites, actions.toggle),
            btn('close', close, icon('close', 21), { 'aria-label': 'Close' }),
          ),
          h('h2', { id: 'moveTitle' }, item.title),
          h(
            'small',
            null,
            [item.group, pretty(item.muscle), pretty(item.equipment), item.custom ? 'Custom' : '']
              .filter(Boolean)
              .join(' · '),
          ),
          item.map
            ? h('hf-model', { key: 'map' })
            : window.hfZones?.[name]
              ? h('hf-model', { key: name, move: name })
              : null,
          item.map
            ? h(
                'small',
                null,
                'Illustrated muscle groups. Colours indicate exercise focus, not measured activation.',
              )
            : item.profile
              ? h(
                  React.Fragment,
                  null,
                  h(
                    'p',
                    null,
                    'Film from the side. Close-ups can track movement, while a wider frame enables more technique checks.',
                  ),
                  h(
                    'p',
                    { className: 'inputTypes' },
                    icon('camera', 16),
                    'Live camera · ',
                    icon('video', 16),
                    'Saved video',
                  ),
                  h(
                    'a',
                    {
                      className: 'primary',
                      href: '/app/motion?exercise=' + encodeURIComponent(item.profile),
                      onClick: () =>
                        save(
                          'hf-recent',
                          [item.profile, ...recents.filter((name) => name !== item.profile)].slice(0, 10),
                        ),
                    },
                    'Open coach ',
                    icon('arrow'),
                  ),
                )
              : h('p', null, 'This movement has no reviewed tracking profile yet. You can favorite it for later.'),
          Number.isInteger(focus) &&
            btn(
              'link showMuscle',
              () => showBody('Anatomy', focus),
              h(
                React.Fragment,
                null,
                window.hfSymbol(h, 'Anatomy'),
                'View ',
                window.hfMuscleNames[focus].toLowerCase(),
                ' in Body ',
                icon('next', 16),
              ),
            ),
        ),
    );
  }

  function App() {
    const [active, setActive] = useState(tabFromHash);
    const [filter, setFilter] = useState(initialFilter);
    const [favorites, setFavorites] = useState(() => getList('hf-stars'));
    const [recents, setRecents] = useState(() => getList('hf-recent'));
    const [item, setItem] = useState(null);
    const { status, library, combined, refresh } = useLibrary();
    const scroll = useRef({});
    const origin = useRef(null);
    const last = useRef(active);
    const mode = useRef(new URLSearchParams(location.search).get('bodyView') || 'Activity');
    const period = useRef('week');
    const group = useRef(null);
    const currentBody = useRef(null);
    const resetScroll = useRef(false);
    const close = () => setItem(null);
    function open(move, source = document.activeElement) {
      const rect = source?.getBoundingClientRect();
      origin.current = rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
      setItem(typeof move === 'string' ? window.hfLibrary.find((entry) => entry.title === move) : move);
    }
    useLayoutEffect(() => {
      window.hfOpen = open;
      const route = () => {
        close();
        setActive(tabFromHash());
      };
      const readMode = (event) => {
        if (event.target.matches('.hfBody .hfMode')) mode.current = event.target.value;
        if (event.target.matches('.hfBody .hfPeriod')) period.current = event.target.value;
      };
      const remember = () => {
        scroll.current[last.current] = window.scrollY;
      };
      const prior = history.scrollRestoration;
      history.scrollRestoration = 'manual';
      addEventListener('hashchange', route);
      addEventListener('change', readMode, true);
      addEventListener('scroll', remember, { passive: true });
      return () => {
        removeEventListener('hashchange', route);
        removeEventListener('change', readMode, true);
        removeEventListener('scroll', remember);
        history.scrollRestoration = prior;
        delete window.hfOpen;
      };
    }, []);
    useLayoutEffect(() => {
      last.current = active;
      const y = resetScroll.current || active === 'Body' ? 0 : scroll.current[active] || 0;
      window.scrollTo({ top: y, behavior: 'instant' });
      resetScroll.current = false;
      if (active === 'Body') group.current = null;
    }, [active]);
    function go(tab, reset = false) {
      if (tab === active) {
        window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
        return;
      }
      resetScroll.current = reset;
      location.hash = tab.toLowerCase();
      setActive(tab);
    }
    function showBody(view, focus = null) {
      close();
      mode.current = view;
      if (active === 'Body') {
        currentBody.current?.showGroup?.(view, focus);
        return;
      }
      group.current = focus;
      go('Body');
    }
    function toggle(move) {
      const id = favoriteId(move),
        saved = favorites.includes(id);
      const next = saved ? favorites.filter((x) => x !== id) : [...favorites, id];
      if (!save('hf-stars', next)) return;
      setFavorites(next);
      window.hfNotice(saved ? 'Removed from favorites' : 'Added to favorites');
    }
    function clear() {
      if (save('hf-stars', [])) setFavorites([]);
      if (save('hf-recent', [])) setRecents([]);
    }
    const actions = { favorites, toggle, open };
    const shortcut = (category = 'All') => {
      setFilter({ ...initialFilter, category });
      go('Exercises', true);
    };
    const connected = status === 'Connected';
    const sync =
      status === 'Sign in'
        ? h('a', { className: 'link', href: window.hfLoginPath() }, 'Connect Hevy ↗')
        : btn('link', refresh, 'Refresh library', { disabled: status === 'Syncing' });
    function home() {
      const quick = [...new Set([...recents, ...recommended.map((m) => m.title)])]
        .map((name) => catalog.find((m) => m.title === name))
        .filter(Boolean)
        .slice(0, 4);
      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'hero' },
          h(Flow),
          h('div', { className: 'eyebrow' }, icon('wave', 17), 'Form Coach'),
          h('h1', null, 'Movement.', h('br'), h('strong', null, 'Understood.')),
          primary('Start a set', () => go('Coach', true)),
        ),
        h(
          'div',
          { className: 'bodyLinks', role: 'group', 'aria-label': 'Body views' },
          bodyModes.map((view) =>
            btn('', () => showBody(view), h(React.Fragment, null, window.hfSymbol(h, view), view), {
              key: view,
              'data-view': view,
            }),
          ),
        ),
        h(
          'div',
          { className: 'heading' },
          h('h2', null, 'Quick start'),
          btn('link', () => shortcut(), h(React.Fragment, null, 'View all ', icon('next', 16))),
        ),
        h(ExerciseList, { ...actions, items: quick }),
        h('p', { className: 'privacy' }, icon('lock', 14), 'Your video stays on this device.'),
      );
    }
    function coach() {
      return h(
        React.Fragment,
        null,
        h('h1', null, 'Choose a move'),
        h('p', null, 'Pick your exercise, then open the camera or choose a saved video.'),
        h(ExerciseList, { ...actions, items: recommended }),
        h(
          'div',
          { className: 'coachActions' },
          primary('All coach exercises', () => shortcut('Tracked')),
          h(
            'a',
            { className: 'link', href: '/app/motion?demo=squat' },
            'Try a simulated squat set ',
            icon('next', 16),
          ),
        ),
      );
    }
    const direction = tabs.indexOf(active) - tabs.indexOf(last.current);
    const pages = {
      Home: home,
      Coach: coach,
      Exercises: () =>
        h(Exercises, {
          filter,
          change: (changes) => setFilter((prev) => ({ ...prev, ...changes })),
          library,
          combined,
          recents,
          actions,
          status,
          sync,
        }),
      Profile: () => h(Profile, { library, status, sync, resetSaved: clear }),
      Body: () =>
        h(
          'div',
          { className: 'hfBody' },
          h('hf-model', {
            ref: currentBody,
            'data-body-view': mode.current,
            'data-period': period.current,
            'data-focus': group.current,
          }),
        ),
    };
    return h(
      'main',
      { className: 'appShell' },
      h(
        'header',
        null,
        h(Brand, { home: () => go('Home') }),
        btn(
          'pill',
          () => (status === 'Sign in' ? location.assign(window.hfLoginPath()) : go('Profile')),
          h(React.Fragment, null, h('em', { className: connected ? 'on' : '' }), 'Hevy · ', status),
          { 'data-state': status, 'aria-busy': status === 'Syncing' },
        ),
      ),
      h(
        'section',
        {
          key: active,
          className: 'screen view' + ['Home', 'Coach', 'Exercises', 'Profile', 'Body'].indexOf(active),
          'aria-label': active,
          style: { '--enter': Math.sign(direction) * 18 + 'px' },
        },
        pages[active](),
      ),
      h(Nav, { active, go }),
      h(MoveDialog, { item, close, actions, recents, showBody, origin }),
    );
  }
  createRoot(document.getElementById('root')).render(h(App));
};
