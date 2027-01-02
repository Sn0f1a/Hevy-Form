'use strict';
// Shared by the library, lift panel and Body. Limit each read, including
// the response body. Retry a busy renewal once, never an authorization code.
window.hfRead = async function (path, signal) {
  const request = new AbortController();
  const cancel = () => request.abort();
  if (signal?.aborted) cancel();
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, 30000);
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(path, { signal: request.signal, cache: 'no-store', credentials: 'same-origin' });
      if (response.status === 409 && !attempt) {
        await new Promise(resolve => setTimeout(resolve, 750));
        continue;
      }
      return { response, data: response.ok ? await response.json() : null };
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
};

// H/FORM application view. React, the catalogue and the icons are supplied by the
// existing local bundle. The motion viewer owns the canvas and its controls.
window.mountHForm = function ({
  React,
  createRoot,
  catalog: raw,
  recommended: picks,
  tracked,
  keyOf,
  icons,
}) {
  const { createElement: h, useState, useMemo, useRef, useEffect, useLayoutEffect } = React;
  const { all: catalog, match: matchEntry, combine, loadOptions } = window.hfNames.catalogFor(raw);
  const labEnabled = new URLSearchParams(location.search).get('anatomy') === 'preview';
  const anatomyMode = item => labEnabled && window.hfNames.anatomyMode(item);
  const localHammer = {
    id: 'local:Hammer curl (dumbbell)', title: 'Hammer Curl (Dumbbell)',
    group: 'Pull', muscle: 'biceps', equipment: 'dumbbell',
  };
  const recommended = picks.map((pick) => catalog.find((item) => item.id === pick.id));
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
  const favoriteId = (move) => move.profile || (move.preview && 'local:' + move.preview) || move.id;
  const isSaved = (items, move) => items.includes(favoriteId(move)) || items.includes(move.id);
  const modelOf = (move) => move.profile || move.preview;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tabFromHash = () => location.hash === '#history' ? 'History' : tabs.find((name) => name.toLowerCase() === location.hash.slice(1)) || 'Home';
  const icon = (name, size = 20, options = {}) =>
    h(icons[name] || icons.generic, { size, 'aria-hidden': true, ...options });
  const btn = (className, onClick, children, options = {}) =>
    h('button', { className, type: 'button', onClick, ...options }, children);
  const primary = (label, action) =>
    btn('primary', action, h(React.Fragment, null, label, icon('arrow', 21)));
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
    const expires = useRef(null);
    // Reconcile an external sign-in, account change or expired session on
    // return. No session token or training data goes into browser storage.
    useEffect(() => {
      if (status !== 'Connected' && status !== 'Sign in') return;
      const check = new AbortController();
      async function resume() {
        if (document.hidden) return;
        try {
          const { response, data } = await window.hfRead('/api/auth/session', check.signal);
          if (check.signal.aborted) return;
          if(response.ok){
            try { window.hfBodyStore.identify(response.headers); }
            catch { location.reload(); return; }
            if(status==='Connected'){
              window.hfBodyStore.markStale();
              window.dispatchEvent(new Event('hf-history-resume'));
            }
          }else if(response.status===401)window.hfBodyStore.reset();
          if (status === 'Connected' && (response.status === 401 ||
              (expires.current && data?.expiresAt && expires.current !== data.expiresAt))) {
            location.reload();
          } else if (status === 'Sign in' && data?.authenticated) {
            document.querySelector('.hfBody hf-model')?.dispatchEvent(new Event('hform-reconnect'));
            reload(v => v + 1);
          }
        } catch { /* A temporary network error does not invalidate a session. */ }
      }
      const remaining = Date.parse(expires.current) - Date.now();
      const timer = status === 'Connected' && remaining > 0 && remaining < 2147483647
        ? setTimeout(resume, remaining + 1000) : null;
      document.addEventListener('visibilitychange', resume);
      return () => {
        check.abort();
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', resume);
      };
    }, [status]);
    useEffect(() => {
      const controller = new AbortController();
      async function load() {
        setStatus('Syncing');
        const index = new Map(), templates=[];
        let sessionHeaders;
        for (let page = 1; page <= 500; page++) {
          const { response, data } = await window.hfRead('/api/exercises?page=' + page, controller.signal);
          if (controller.signal.aborted) return;
          if (!response.ok) {
            if (response.status === 401) {
              window.hfBodyStore.reset();
              setLibrary([]);
              expires.current = null;
            }
            setStatus(response.status === 401 ? 'Sign in' : response.status === 429 ? 'Try later' :
              response.status === 403 ? 'Permission needed' : 'Offline');
            return;
          }
          try { window.hfBodyStore.identify(response.headers); }
          catch { return location.reload(); }
          sessionHeaders=response.headers;
          templates.push(...data.items);
          const expiry = response.headers.get('X-HForm-Session-Expires');
          if (page === 1) expires.current = expiry;
          else if (expiry !== expires.current) return location.reload();
          for (const row of data.items) index.set(row.id, matchEntry(row));
          if (page >= data.pages) break;
        }
        if (controller.signal.aborted) return;
        window.hfBodyStore.seed(templates,sessionHeaders);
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
      const rows = combine(library);
      return !labEnabled || rows.some(row => anatomyMode(row) === 'hammer') ? rows : [...rows, localHammer];
    }, [library]);
    useLayoutEffect(() => {
      window.hfLibrary = combined;
    }, [combined]);
    return { library, combined, status, refresh: () => reload((v) => v + 1) };
  }

  const Flow = React.memo(function Flow() {
    const host = useRef(null);
    useLayoutEffect(() => window.hfWave?.attach(host.current), []);
    return h('div', { className: 'flow', ref: host, 'aria-hidden': true });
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
            ? 'Motion coach · Experimental'
            : 'Basic analysis'
          : item.preview || anatomyMode(item)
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
    const active = isSaved(favorites, item);
    return btn(
      'saveMove',
      () => toggle(item),
      icon('heart', 20, { fill: active ? 'currentColor' : 'none' }),
      {
        'aria-label': 'Favorite ' + item.title,
        'aria-pressed': active,
      },
    );
  }
  function Brand({ home }) {
    return btn('logo', home, h('img', { src: '/hform.svg', width: 155, height: 35, alt: 'H/FORM' }), {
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
          {
            key: name,
            'aria-pressed': active === name,
            'aria-current': active === name ? 'page' : undefined,
          },
        ),
      ),
    );
  }
  function RecentWorkouts({ status, go }) {
    const store = window.hfBodyStore;
    const [rows, setRows] = useState(null);
    const [message, setMessage] = useState('');
    const [revision, retry] = useState(0);
    useLayoutEffect(() => {
      if (status !== 'Connected') { setRows(null); return; }
      let alive = true;
      const clear = () => {
        alive = false;
        setRows(null);
        setMessage('Reconnect Hevy to see your workouts.');
      };
      const show = snapshot => {
        if (alive && snapshot) setRows(snapshot.recent);
      };
      const update = async reason => {
        setMessage('');
        show(store.current());
        try { show(await store.load(0, reason)); }
        catch { if (alive) setMessage('Could not update workouts. Try again.'); }
      };
      const resume = () => update('resume');
      window.addEventListener('hf-history-reset', clear);
      window.addEventListener('hf-history-resume', resume);
      update(revision ? 'resume' : 'open');
      return () => {
        alive = false;
        window.removeEventListener('hf-history-reset', clear);
        window.removeEventListener('hf-history-resume', resume);
      };
    }, [status, revision]);
    const total = rows?.reduce((n,w) => n + w.exercises.reduce((m,e) => m + e.sets.length, 0), 0);
    return h('div', { className:'hfWorkoutHistory' },
      h('div', { className:'profileActions' },
        btn('link secondary', () => go('Profile'), '‹ Profile'),
        btn('link', () => retry(v => v + 1), 'Refresh')),
      h('h1', null, 'Recent workouts'),
      h('p', { role:'status' }, status !== 'Connected' ? status :
        message || (rows ? rows.length + (rows.length === 1 ? ' workout · ' : ' workouts · ') + total + (total === 1 ? ' set' : ' sets') : 'Loading workouts…')),
      rows?.map(w => h('details', { key:w.id },
        h('summary', null, w.title, h('small', null, new Date(w.date).toLocaleDateString())),
        w.exercises.map((e,i) => h('section', { key:i },
          h('strong', null, e.name),
          e.sets.map((set,j) => h('div', { key:j },
            set.map((v,k) => v == null ? '' : v + [' kg',' reps',' sec',' m'][k]).filter(Boolean).join(' × ') || 'Logged set')))))));
  }

  function Profile({ status, library, sync, resetSaved }) {
    const [clear, setClear] = useState(false);
    const [leaving, setLeaving] = useState('');
    async function signOut() {
      setLeaving('Signing out…');
      try {
        const res = await fetch('/api/logout', {
          method: 'POST',
          signal: AbortSignal.timeout(15000),
          headers: { 'X-HForm-Action': 'logout' },
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (res.status !== 204) throw Error();
        window.hfBodyStore.reset();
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
          h(
            'h2',
            null,
            h('img', { src: '/hform-mark.svg', width: 30, height: 21, alt: '' }),
            'Hevy · ',
            status,
          ),
          h(
            'p',
            { role: 'status' },
            status === 'Sign in'
              ? 'Connect Hevy to see your training history, Activity and Recovery.'
              : waiting
                ? 'Refreshing exercise library…'
                : status === 'Connected'
                  ? library.length + (library.length === 1 ? ' exercise template loaded.' : ' exercise templates loaded.')
                  : status === 'Permission needed'
                    ? 'Hevy did not grant library access. Check your permissions.'
                    : 'Could not sync right now. Try refreshing the library shortly.',
          ),
          h(
            'div',
            { className: 'profileActions' },
            sync,
            status === 'Connected' && h('a', { className: 'link secondary', href: '#history' }, 'Recent workouts'),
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
          h('small', null, 'H/FORM · 4.3.28 · MOTION 4.3.0'),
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
        return !!anatomyMode(item) || !!window.hfZones?.[modelOf(item)];
      case 'Tracked':
        return !!item.profile;
      case 'Motion coach':
        return tracked.includes(item.profile);
      case 'Favorites':
        return isSaved(stars, item);
      case 'Hevy':
        return !item.id.startsWith('local:');
      case 'Custom':
        return item.custom;
      case 'Library only':
        return !modelOf(item) && !anatomyMode(item);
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
          [item.title, item.originalTitle, modelOf(item)].some((t) => t && keyOf(t).includes(needle)) &&
          (!muscle || item.muscle === muscle) &&
          (!equipment || item.equipment === equipment) &&
          matches(item, category, actions.favorites),
      );
      const order = sort === 'Recent' ? recents : recommended.map((item) => item.profile);
      const position = (item) => {
        const idx = order.indexOf(item.profile);
        return idx < 0 ? Infinity : idx;
      };
      return result.sort((a, b) =>
        sort === 'A–Z'
          ? a.title.localeCompare(b.title)
          : sort === 'Z–A'
            ? b.title.localeCompare(a.title)
            : position(a) - position(b) || a.title.localeCompare(b.title),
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
        h(
          'div',
          { className: 'filters' },
          choice('muscle'),
          choice('equipment'),
          btn('link', reset, 'Reset'),
        ),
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

  // Only unit and equipment choices persist. History stays in the open
  // dialog, and a switch to another exercise cancels outstanding requests.
  function readSetting(key) {
    try {
      return localStorage.getItem('hf-' + key);
    } catch {
      return null;
    }
  }
  function rememberSetting(key, value) {
    try {
      localStorage.setItem('hf-' + key, value);
    } catch {}
  }
  function WeightUnits({ unit, setUnit }) {
    return h(
      'select',
      {
        value: unit,
        'aria-label': 'Weight unit',
        onChange: (e) => {
          setUnit(e.target.value);
          rememberSetting('weight-unit', e.target.value);
        },
      },
      h('option', { value: 'kg' }, 'kg'),
      h('option', { value: 'lb' }, 'lb'),
    );
  }
  const formatWeight = (n, unit) => {
    const short = Number(n.toFixed(3));
    return (Math.abs(short - n) > 1e-8 ? '≈' : '') + short + ' ' + unit;
  };
  function Medal() {
    return h(
      'svg',
      {
        width: 20,
        height: 20,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.75,
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M9 10 4 2h6l4 7m-1-4 2-3h5l-5 8' }),
      h('circle', { cx: 12, cy: 15.5, r: 6.5 }),
      h('path', {
        fill: 'currentColor',
        strokeWidth: 0.7,
        d: 'm12 12 1 2.2 2.5.2-1.9 1.7.6 2.4-2.2-1.3-2.2 1.3.6-2.4-1.9-1.7 2.5-.2Z',
      }),
    );
  }
  function LoadSource({ template, library, viewer, name, status }) {
    const [choice, setChoice] = useState('');
    const alternatives = useMemo(
      () => loadOptions(library, name, window.hfLoads.kindFor(name)),
      [library, name],
    );
    const selected = alternatives.find((item) => item.id === choice) || template;
    return h(
      React.Fragment,
      null,
      alternatives.length > 0 && h(
        'label',
        { className: 'liftSource' },
        'Hevy history source',
        h(
          'select',
          { value: selected === template ? '' : choice, onChange: (event) => setChoice(event.target.value) },
          h('option', { value: '' }, template ? 'Standard · ' + template.title : 'Example load'),
          ...alternatives.map((item) =>
            h('option', { key: item.id, value: item.id }, 'Custom · ' + item.title),
          ),
        ),
      ),
      h(LoadPanel, { key: selected?.id || '', template: selected, viewer, name, status }),
    );
  }
  function LoadPanel({ template, viewer, name, status }) {
    const { plan, convert, kindFor, kgPerLb } = window.hfLoads;
    const kind = kindFor(name);
    const [request, setRequest] = useState(0);
    const [data, setData] = useState(null);
    const [mode, setMode] = useState('pr');
    const [expanded, setExpanded] = useState(false);
    const [unit, setUnit] = useState(() => (readSetting('weight-unit') === 'lb' ? 'lb' : 'kg'));
    const [pair, setPair] = useState(() => readSetting('dumbbells') === 'pair');
    const [barKg, setBarKg] = useState(null);
    const id = template?.id;
    useEffect(() => {
      if (!id) return;
      const controller = new AbortController();
      window.hfRead('/api/lift?id=' + encodeURIComponent(id), controller.signal)
        .then(({ response, data: responseData }) => {
          if (!response.ok) throw Error();
          if (!Object.hasOwn(responseData, 'pr')) throw Error();
          if (controller.signal.aborted) return;
          if (responseData.unit) setUnit(responseData.unit);
          setData(responseData);
        })
        .catch(() => {
          if (!controller.signal.aborted) setData({ error: true });
        });
      return () => controller.abort();
    }, [id, request]);
    const record = data?.[mode];
    const load = useMemo(
      () => plan(record?.kg, kind, unit, { pair, barKg }),
      [record, kind, unit, pair, barKg],
    );
    useLayoutEffect(() => {
      const host = viewer.current;
      if (!host) return;
      host.hfLoad = load;
      host.dispatchEvent(new Event('hform-load'));
    }, [load, viewer]);
    const retry = () => {
      setData(null);
      setRequest((i) => i + 1);
    };
    if (!load) {
      const loading = status === 'Syncing' || (id && !data);
      return h(
        'div',
        { className: 'liftSlab emptyLift', role: 'status' },
        h(
          'span',
          null,
          loading
            ? 'Checking Hevy history…'
            : data?.error
              ? 'History unavailable · Example load'
              : 'H/FORM · Example load',
        ),
        data?.error
          ? btn('link', retry, 'Retry')
          : status === 'Sign in'
            ? h('a', { className: 'link', href: window.hfLoginPath() }, 'Continue with Hevy')
            : h(WeightUnits, { unit, setUnit }),
      );
    }
    const bar = kind === 'barbell' || kind === 'smith',
      needsBar = bar && load.bar == null;
    const mass = formatWeight(load.weight, unit);
    const label = kind === 'dumbbell' ? mass + ' each' : kind === 'belt' ? '+' + mass : mass;
    const pr = mode === 'pr';
    const setting = barKg == null ? '' : Number(convert(barKg, unit).toFixed(4));
    const setTare = (e) => {
      const n = e.target.valueAsNumber;
      setBarKg(Number.isFinite(n) && n >= 0 ? n * (unit === 'lb' ? kgPerLb : 1) : null);
    };
    return h(
      'div',
      { className: 'liftSlab' },
      h(
        'div',
        { className: 'liftRow' },
        h(
          'div',
          { className: 'liftModes', role: 'group', 'aria-label': 'Hevy history' },
          btn('', () => setMode('pr'), 'PR', { 'aria-label': 'Personal record', 'aria-pressed': pr }),
          btn('', () => setMode('last'), 'Last', {
            'aria-label': 'Last lifted',
            'aria-pressed': !pr,
            disabled: !data.last,
          }),
        ),
        btn(
          'liftValue',
          () => setExpanded(!expanded),
          h(React.Fragment, null, pr && h(Medal), h('strong', null, label), icon('next', 14)),
          {
            'aria-expanded': expanded,
            'aria-label': (pr ? 'Personal record' : 'Last lifted') + ' details, ' + label,
          },
        ),
        h(WeightUnits, { unit, setUnit }),
      ),
      !load.exact &&
        h(
          'small',
          { className: 'liftHint', role: 'status' },
          needsBar
            ? 'Example plates · Enter the Smith bar weight'
            : 'Example plates · Exact load unavailable in this setup',
        ),
      (expanded || kind === 'smith') &&
        h(
          'div',
          { className: 'liftDetails' },
          expanded &&
            h(
              React.Fragment,
              null,
              h('strong', null, template.title),
              h(
                'span',
                null,
                (pr ? 'Heaviest logged' : 'Last logged') +
                  ' · ' +
                  formatWeight(convert(record.kg, unit), unit) +
                  ' × ' +
                  record.reps +
                  ' ' +
                  (record.reps === 1 ? 'rep' : 'reps') +
                  (['failure', 'warmup', 'dropset'].includes(record.type) ? ' · ' + record.type : ''),
              ),
              h(
                'span',
                null,
                new Date(record.date).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                }),
                ' · ',
                /^[\w-]{1,100}$/.test(record.id)
                  ? h(
                      'a',
                      {
                        href: 'https://hevy.com/workout/' + encodeURIComponent(record.id),
                        target: '_blank',
                        rel: 'noreferrer',
                      },
                      record.workout + ' ↗',
                    )
                  : record.workout,
              ),
              load.exact &&
                (bar || kind === 'belt') &&
                h(
                  'small',
                  null,
                  bar
                    ? formatWeight(load.bar, unit) + ' bar' + (load.plates.length ? ' + each side · ' : '')
                    : 'External load · ',
                  load.plates.join(' + '),
                  load.plates.length ? ' ' + unit : '',
                ),
              kind === 'cable' && h('small', null, 'Logged stack setting. Pulley ratios vary by machine.'),
              !data.last && h('small', null, 'Could not verify the last set order.'),
            ),
          bar &&
            h(
              'label',
              null,
              'Bar included (' + unit + ')',
              h('input', {
                key: unit,
                type: 'number',
                inputMode: 'decimal',
                min: 0,
                step: 'any',
                placeholder: kind === 'smith' ? 'Unknown' : unit === 'kg' ? '20' : '45',
                defaultValue: setting,
                onChange: setTare,
              }),
            ),
          kind === 'smith' &&
            h('small', null, 'Enter 0 if you logged only the plates. Counterbalances vary.'),
          kind === 'dumbbell' &&
            h(
              'label',
              null,
              'Hevy log',
              h(
                'select',
                {
                  value: pair ? 'pair' : 'each',
                  'aria-label': 'Dumbbell logging',
                  onChange: (e) => {
                    const setting = e.target.value;
                    setPair(setting === 'pair');
                    rememberSetting('dumbbells', setting);
                  },
                },
                h('option', { value: 'each' }, 'Per dumbbell'),
                h('option', { value: 'pair' }, 'Combined pair'),
              ),
            ),
        ),
    );
  }

  // Keep the original detail and its load controls mounted. Releasing the
  // frame on close also stops its render loop and frees the WebGL context.
  function AnatomyPreview({ mode }) {
    const modal = useRef(null);
    const [active, setActive] = useState(false);
    const back = () => modal.current.close();
    return h(React.Fragment, null,
      btn('anatomyLaunch', () => {
        modal.current.showModal();
        setActive(true);
      }, h(React.Fragment, null, 'Watch 3D movement', icon('arrow')), { 'aria-haspopup': 'dialog' }),
      h('dialog', { className: 'anatomyPreview', ref: modal, 'aria-label': 'Exercise demonstration',
        onClose: () => setActive(false) },
        btn('anatomyBack', back, '‹  Back to exercise'),
        active && h('iframe', {
          title: 'Interactive 3D anatomy', src: '/anatomy-lab/exercise.html#' + mode,
          onLoad: e => {
            const frame = e.currentTarget.contentWindow;
            frame.addEventListener('keydown', event => {
              if (event.key === 'Escape' && !event.defaultPrevented) {
                event.preventDefault();
                back();
              }
            });
          },
        }),
      ),
    );
  }

  function MoveDialog({ item, close, actions, recents, showBody, origin, library, status }) {
    const viewer = useRef(null);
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
    const template = !name
      ? null
      : (item.id || '').startsWith('local:')
        ? library.find((row) => !row.custom && modelOf(row) === name)
        : item;
    const focus = target && target.item === item ? target.group : window.hfZones?.[name]?.[0];
    const label = item?.map
      ? 'H/FORM · 3D'
      : item?.profile
        ? tracked.includes(name)
          ? 'MOTION 4.3.0 · EXPERIMENTAL'
          : 'BASIC ANALYSIS'
        : item?.preview || anatomyMode(item)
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
          anatomyMode(item) && h(AnatomyPreview, { key: item.id, mode: anatomyMode(item) }),
          window.hfLoads.kindFor(name) &&
            h(LoadSource, {
              key: name + (template?.id || ''),
              name,
              template,
              library,
              viewer,
              status,
            }),
          item.map
            ? h('hf-model', { key: 'map' })
            : window.hfZones?.[name]
              ? h('hf-model', { key: name, move: name, ref: viewer })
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
                    window.hfCoachProfiles.get(item.profile)?.camera === 'front'
                      ? 'Face your chest toward the camera. Include shoulders, hips and feet.'
                      : 'Film from the side. Close-ups can track movement, while a wider frame enables more technique checks.',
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
                      onClick: (event) => {
                        if (event.isTrusted && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                          try {
                            sessionStorage.setItem('hf-camera-launch', JSON.stringify({ exercise: item.profile, at: Date.now() }));
                          } catch { /* The manual camera control is always available. */ }
                        }
                        save('hf-recent', [item.profile, ...recents.filter((name) => name !== item.profile)].slice(0, 10));
                      },
                    },
                    'Open coach ',
                    icon('arrow'),
                  ),
                )
              : h(
                  'p',
                  null,
                  'This movement has no reviewed tracking profile yet. You can favorite it for later.',
                ),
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

  const splash = document.querySelector('#root .hfSplash');
  const until = window.hfWave?.until || 0;
  if (splash) document.getElementById('root').before(splash);
  function App() {
    // Let useLibrary run while the existing splash and SVG remain visible.
    const [ready, setReady] = useState(() => performance.now() >= until);
    useLayoutEffect(() => {
      if (ready) { splash?.remove(); return; }
      const finish = () => setReady(true);
      const timer = setTimeout(finish, Math.max(0, until - performance.now()));
      reduced.addEventListener?.('change', finish);
      window.addEventListener('hashchange', finish);
      document.addEventListener('visibilitychange', finish);
      return () => {
        clearTimeout(timer);
        reduced.removeEventListener?.('change', finish);
        window.removeEventListener('hashchange', finish);
        document.removeEventListener('visibilitychange', finish);
      };
    }, [ready]);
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
      setItem(
        typeof move === 'string'
          ? window.hfLibrary.find(
              (entry) => entry.title === move || modelOf(entry) === move || entry.originalTitle === move,
            )
          : move,
      );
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
      if (active !== 'Home') window.hfWave?.dismiss();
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
        saved = isSaved(favorites, move);
      const next = saved ? favorites.filter((x) => x !== id && x !== move.id) : [...favorites, id];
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
      ['Sign in', 'Permission needed'].includes(status)
        ? h('a', { className: 'link', href: window.hfLoginPath() }, 'Continue with Hevy')
        : btn('link', refresh, 'Refresh library', { disabled: status === 'Syncing' });
    function home() {
      const quick = [...new Set([...recents, ...recommended.map((m) => m.profile)])]
        .map((name) => catalog.find((m) => m.profile === name))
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
    if (!ready) return null;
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
      History: () => h(RecentWorkouts, { status, go }),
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
          () => {
            if (status !== 'Sign in') return go('Profile');
            try { sessionStorage.setItem('hf-auth-return', String(Date.now()+600000)); } catch {}
            location.assign(window.hfLoginPath());
          },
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
      h(Nav, { active: active === 'History' ? 'Profile' : active, go }),
      h(MoveDialog, { item, close, actions, recents, showBody, origin, library, status }),
    );
  }
  createRoot(document.getElementById('root')).render(h(App));
};
