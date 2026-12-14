'use strict';
/*
  Life: a private dashboard. Plain Christianity from the Bible first, with Jung as psychology for self-knowledge.
  Everything is stored in Chrome on this Mac (localStorage). Nothing is sent anywhere:
  the page's Content-Security-Policy blocks all network requests. See CLAUDE.md.
*/
(() => {
  const F = window.FAITH, A = window.ART;
  const KEY = 'life-dashboard-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#main');

  // ---------- dates ----------
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const fmt = (s, o = { weekday: 'short', day: 'numeric', month: 'short' }) => s ? parse(s).toLocaleDateString('en-GB', o) : '';
  const weekKey = s => {
    const d = parse(s), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return `${t.getUTCFullYear()}-W${pad(Math.ceil(((t - y0) / 86400000 + 1) / 7))}`;
  };
  const inLast7 = s => !!s && s >= addDays(today(), -6) && s <= today();
  const away = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? `${-n} days ago` : `in ${n} days`;
  const dayNo = () => Math.floor(parse(today()) / 86400000);

  // ---------- helpers ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = s => esc(s).replace(/\n/g, '<br>');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const tags = s => String(s || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
  const empty = t => `<div class="empty">${t}</div>`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  let toastTimer;
  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); };

  // ---------- icons ----------
  const ICONS = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    pray: '<path d="M12 2.5v19M7 7.5h10"/>',
    inner: '<path d="M12 2.8c2.6 3 3 5.3 0 8.2-3-2.9-2.6-5.2 0-8.2z"/><rect x="8.8" y="12.5" width="6.4" height="8.7" rx="1.2"/>',
    tasks: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="m8 12.2 2.8 2.8L16 9.5"/>',
    goals: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    health: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    journal: '<path d="M5.5 4.5h10.5a2.5 2.5 0 0 1 2.5 2.5v13.5H8a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M5.5 18a2.5 2.5 0 0 1 2.5-2.5h10.5M9.5 8.5h5"/>',
    review: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.5H8"/><path d="M12 8v4l2.5 2"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    sunrise: '<path d="M3 18h18M6.5 14.5a5.5 5.5 0 0 1 11 0M12 4v4M5 8.5l1.5 1.5M19 8.5 17.5 10"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    later: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    shuffle: '<path d="M4 7h3c4 0 6 10 10 10h3M4 17h3c1.4 0 2.6-1.2 3.6-2.8M14.2 8.8C15.2 7.7 16 7 17 7h3M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
    left: '<path d="M14.5 6 8.5 12l6 6"/>',
    right: '<path d="m9.5 6 6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5zM12 6.5v13"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="M12 3.5l2.4 5.3 5.6.6-4.2 3.8 1.2 5.6L12 16l-5 2.8 1.2-5.6L4 9.4l5.6-.6z"/>',
    habits: '<path d="M12 21v-9"/><path d="M12 12c0-4.2 3-6.8 7.2-6.8 0 4.2-3 6.8-7.2 6.8z"/><path d="M12 15.5c0-3.2-2.3-5.3-5.6-5.3 0 3.2 2.3 5.3 5.6 5.3z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    path: '<path d="M5 19c2.5-5 7-3 9-7s3-6 5-7"/><circle cx="5" cy="19" r="1.7"/><circle cx="19" cy="5" r="1.7"/>',
    voice: '<path d="M5.5 5h13a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h-1a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
    mask: '<path d="M3.5 6.5c2.7-1 5.5-1.5 8.5-1.5s5.8.5 8.5 1.5c0 6.8-3.4 12.2-8.5 12.8C6.9 18.7 3.5 13.3 3.5 6.5z"/><path d="M7.5 10.5c.8-.7 2-.7 2.8 0M13.7 10.5c.8-.7 2-.7 2.8 0M9.5 15c1.6 1 3.4 1 5 0"/>',
    forgive: '<path d="M10 14.5l-2.3 2.3a3.2 3.2 0 0 1-4.5-4.5L5.5 10M14 9.5l2.3-2.3a3.2 3.2 0 0 1 4.5 4.5L18.5 14M8.5 8.5 7 7M15.5 15.5 17 17"/>',
    story: '<path d="M7 3.5v17"/><circle cx="7" cy="7" r="2"/><circle cx="7" cy="16" r="2"/><path d="M11.5 7H19M11.5 16H17"/>'
  };
  const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7"/></svg>';

  // ---------- Jung's four functions ----------
  const FN = {
    T: { name: 'Thinking', what: 'Logic, planning, getting things in order.', grow: 'Give your thinking some time: plan tomorrow properly, or finish a step on one of your goals.' },
    F: { name: 'Feeling', what: 'Values, people, what matters and why.', grow: 'Give your feeling some time: ring someone you love, pray for them by name, and be honest with God about how you really are.' },
    S: { name: 'Sensation', what: 'The body, the senses, the here and now.', grow: 'Give your senses some time: train, walk outside without your phone, get to bed on time. Your body is a temple of the Holy Ghost.' },
    I: { name: 'Intuition', what: 'Imagination, meaning, the bigger picture.', grow: 'Give your intuition some time: write down last night’s dream and work through it, or sit quietly with a chapter of the Gospels.' }
  };
  const OPP = { T: 'F', F: 'T', S: 'I', I: 'S' };

  // ---------- dreams vocabulary ----------
  const FEELINGS = ['Afraid', 'Anxious', 'Sad', 'Angry', 'Ashamed', 'Confused', 'Lost', 'Calm', 'Happy', 'Loved', 'Excited', 'In awe'];
  const DTAGS = ['Nightmare', 'Recurring', 'Lucid', 'Woke me up'];
  const DSTEPS = [
    ['context', 'The day before', 'What was going on in your life yesterday? What were you thinking about, worried about or avoiding?', 'Jung always started with the dreamer’s waking life. A dream answers something that’s going on for you right now.'],
    ['setting', 'The setting', 'Where and when does it take place? Who’s there at the start? What’s the mood?', 'Jung saw most dreams as a short play. The opening scene sets out the problem.'],
    ['images', 'The images', 'Take each image, person and place in turn. What does it mean to you, personally? What’s it like? What does it remind you of?', 'Jung warned against dream dictionaries, and against drifting off into a chain of thoughts. Keep circling back to the image itself: it means what it means to you.'],
    ['figures', 'Every figure is part of you', 'If each person in the dream were a part of you, which part would they be? What do they want?', 'Jung read dreams on two levels: people as themselves, and people as parts of you. The second is usually the more useful.'],
    ['shadow', 'The shadow and the feminine', 'Was there a man you disliked, feared or were chased by? A woman or girl who mattered? What were they like?', 'For a man, a male figure he dislikes often carries his shadow: what he won’t admit in himself. A female figure often carries his inner life of feeling, which Jung called the anima.'],
    ['turn', 'The turn and the ending', 'Where does it turn? How does it end, or does it break off before it resolves? Where were you at the end?', 'Jung’s play has four acts: the setting, the plot thickening, the turning point and the ending. A dream that breaks off often means the question is still open in your life.'],
    ['balance', 'What is it balancing?', 'Where in waking life are you too much one way? How might this dream be correcting it?', 'Jung called this compensation: the unconscious adds what your waking attitude leaves out. A proud man dreams of falling; an anxious one may dream he’s carried.'],
    ['takeaway', 'What I take from it', 'In a sentence or two: what is this dream showing you? What will you do about it?', 'Bring it to God: “Speak, Lord, for thy servant heareth.” Test what you take from a dream against Scripture, and never make a big decision on a dream alone.']
  ];

  // ---------- storage ----------
  const starterHabits = () => [
    ['Pray', 'F'], ['Read the Bible', 'I'], ['Train', 'S'], ['Bed by 11', 'S'], ['Proper chat with someone', 'F']
  ].map(([name, fn]) => newHabit({ name, fn }));
  const newHabit = o => Object.assign({ id: uid(), name: '', fn: 'S', kind: 'build', identity: '', cue: '', attract: '', easy: '', reward: '', days: [0, 1, 2, 3, 4, 5, 6], created: today() }, o);
  function blank() {
    return {
      version: 5,
      settings: { dominant: '', lastBackup: '', name: '' },
      tasks: [], habits: [], habitLog: {}, goals: [],
      health: { workouts: [], body: [] },
      dates: [], notes: [], checkins: {}, dreams: [], symbolNotes: {}, shadow: [], patterns: [], reviews: {},
      requests: [], myPrayers: [], reading: { pos: 0, log: [] }, scorecard: [],
      workings: [], masks: [], forgive: [], story: [], inner: { alone: '' }
    };
  }
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  function fill(base, data) {
    for (const k of Object.keys(base)) {
      if (data[k] === undefined || data[k] === null) data[k] = base[k];
      else if (isObj(base[k]) && isObj(data[k])) fill(base[k], data[k]);
    }
    return data;
  }
  const cleanDays = d => { const ok = Array.isArray(d) ? [...new Set(d.map(Number).filter(n => Number.isInteger(n) && n >= 0 && n <= 6))].sort() : []; return ok.length ? ok : [0, 1, 2, 3, 4, 5, 6]; };
  const isPray = h => /^pray|rosary/i.test(h.name);
  const isBible = h => /bible|scripture/i.test(h.name);
  function migrate(s) {
    const v = s.version || 1;
    if (v < 2) {
      const OLD = ['Train', 'Bed by 11', 'Read 10 pages', 'Write down dreams', 'Proper chat with someone'];
      const unused = Object.values(s.habitLog || {}).every(a => !a.length);
      if (unused && s.habits.every(h => OLD.includes(h.name))) s.habits = starterHabits();
      Object.values(s.checkins || {}).forEach(c => { if (c.evening && !c.examen) c.examen = { review: c.evening }; });
    }
    if (v < 3) {
      s.habits.forEach(h => { if (/rosary/i.test(h.name)) { h.name = 'Pray'; h.fn = 'F'; } if (/scripture/i.test(h.name)) { h.name = 'Read the Bible'; h.fn = 'I'; } });
      if (!s.habits.some(isBible)) s.habits.unshift(newHabit({ name: 'Read the Bible', fn: 'I' }));
      if (!s.habits.some(isPray)) s.habits.unshift(newHabit({ name: 'Pray', fn: 'F' }));
      Object.values(s.checkins).forEach(c => {
        const e = c.examen || {};
        if (c.rosary || e.done) c.prayed = true;
        if (c.mass) c.church = true;
        if (!c.words) c.words = ['thanks', 'review', 'sorry', 'resolve'].map(k => e[k]).filter(Boolean).join('\n\n');
      });
      s.dreams.forEach(d => {
        d.a = d.a || {};
        if (d.waking && !d.a.context) d.a.context = d.waking;
        if (d.compensation && !d.a.balance) d.a.balance = d.compensation;
        if (d.images && !d.a.notes) d.a.notes = d.images;
      });
    }
    s.dreams.forEach(d => { d.a = d.a || {}; d.feelings = d.feelings || []; d.tags = d.tags || []; });
    s.habits.forEach(h => { if (h.kind !== 'break') h.kind = 'build'; ['identity', 'cue', 'attract', 'easy', 'reward'].forEach(k => { if (typeof h[k] !== 'string') h[k] = ''; }); if (!FN[h.fn]) h.fn = 'S'; h.days = cleanDays(h.days); });
    s.patterns.forEach(p => { if (!Array.isArray(p.talks)) p.talks = []; });
    s.workings.forEach(w => { if (!isObj(w.a)) w.a = {}; if (!Array.isArray(w.feelings)) w.feelings = []; });
    s.forgive.forEach(x => { if (!Array.isArray(x.prayed)) x.prayed = []; x.stage = Number(x.stage) || 0; if (x.kind !== 'me') x.kind = 'them'; });
    s.version = 5;
    return s;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        const s = blank(); s.habits = starterHabits();
        s.tasks = [{ id: uid(), title: 'Have a look round your new dashboard', due: today(), done: false, postpones: 0, created: today() }];
        return s;
      }
      const data = JSON.parse(raw);
      return isObj(data) ? migrate(fill(blank(), data)) : blank();
    } catch (e) { console.warn('Could not read saved data', e); return blank(); }
  }
  let S = load();
  // On a touch screen (the iPhone), backups go through the share sheet: Save to Files or AirDrop.
  const phone = () => navigator.maxTouchPoints > 1;
  function shareable(text, name) {
    if (!phone() || !navigator.share || !navigator.canShare || typeof File !== 'function') return null;
    for (const type of ['application/json', 'text/plain']) {
      try { const f = new File([text], name, { type }); if (navigator.canShare({ files: [f] })) return f; } catch (e) { /* try the next type */ }
    }
    return null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Couldn’t save. Take a backup now.'); } }
  const coll = path => path.split('.').reduce((o, k) => o[k], S);
  const find = (path, id) => coll(path).find(x => x.id === id);
  const checkin = (d = today()) => (S.checkins[d] = S.checkins[d] || {});
  const prayedOn = d => !!(S.checkins[d] || {}).prayed;
  function tickHabit(test) {
    const h = S.habits.find(test), log = S.habitLog[today()] = S.habitLog[today()] || [];
    if (h && !log.includes(h.id)) log.push(h.id);
  }
  function prayStreak() {
    let d = today(), n = 0;
    if (!prayedOn(d)) d = addDays(d, -1);
    while (prayedOn(d) && n < 9999) { n++; d = addDays(d, -1); }
    return n;
  }
  const weekDots = () => {
    const days = [...Array(7)].map((_, i) => addDays(today(), i - 6)), n = days.filter(prayedOn).length;
    return `<div class="wk" role="img" aria-label="Prayed on ${n} of the last 7 days">${days.map(d => `<span title="${fmt(d)}"><i class="${prayedOn(d) ? 'on' : ''}${d === today() ? ' now' : ''}"></i>${parse(d).toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>`).join('')}</div>`;
  };

  // ---------- dreams helpers ----------
  const dreamItems = d => {
    const seen = new Set(), out = [];
    [['symbols', 'symbol'], ['people', 'person'], ['places', 'place']].forEach(([f, kind]) => tags(d[f]).forEach(n => { if (!seen.has(n)) { seen.add(n); out.push([n, kind]); } }));
    return out;
  };
  const filled = v => !!String(v || '').trim();
  function dreamProgress(d) {
    const a = d.a || {};
    return DSTEPS.filter(([k]) => k === 'images' ? (filled(a.notes) || Object.values(a.images || {}).some(filled)) : filled(a[k])).length;
  }
  function miniRing(n, of, size = 34) {
    const r = size / 2 - 3, C = 2 * Math.PI * r;
    return `<svg class="ring mini" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${n} of ${of} steps"><circle class="track" cx="${size / 2}" cy="${size / 2}" r="${r}"/><circle class="val" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - n / of)).toFixed(1)}"/><text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="10.5" fill="#e3f0ec" font-family="-apple-system,sans-serif">${n === of ? '✓' : n}</text></svg>`;
  }

  // ---------- the week across the four functions ----------
  function weekScores() {
    const s = { T: 0, F: 0, S: 0, I: 0 };
    S.tasks.forEach(t => { if (t.done && inLast7(t.doneAt)) s.T++; });
    S.notes.forEach(n => { if (inLast7(n.updated)) s.T++; });
    S.goals.forEach(g => { if (inLast7(g.created)) s.I++; (g.steps || []).forEach(x => { if (x.done && inLast7(x.doneAt)) s.T++; }); });
    S.health.workouts.forEach(x => { if (inLast7(x.date)) s.S++; });
    S.dates.forEach(x => { if (inLast7(x.created)) s.S++; });
    S.shadow.forEach(x => { if (inLast7(x.date)) s.F++; });
    S.patterns.forEach(x => { if (inLast7(x.created)) s.F++; (x.talks || []).forEach(t => { if (inLast7(t.date)) s.F++; }); });
    S.workings.forEach(x => { if (inLast7(x.updated || x.date)) s.F++; });
    S.masks.forEach(x => { if (inLast7(x.created)) s.F++; });
    S.forgive.forEach(x => { if (inLast7(x.created)) s.F++; (x.prayed || []).forEach(d => { if (inLast7(d)) s.F++; }); });
    S.story.forEach(x => { if (inLast7(x.created)) s.I++; });
    S.requests.forEach(x => { if (inLast7(x.created)) s.F++; });
    S.dreams.forEach(x => { if (inLast7(x.date)) s.I++; if (inLast7(x.analysed)) s.I++; });
    S.reading.log.forEach(x => { if (inLast7(x.date)) s.I++; });
    for (let i = 0; i < 7; i++) {
      const d = addDays(today(), -i);
      (S.habitLog[d] || []).forEach(id => { const h = S.habits.find(x => x.id === id); if (h && s[h.fn] !== undefined) s[h.fn]++; });
      const c = S.checkins[d];
      if (!c) continue;
      if (c.prayed) s.F++;
      if (c.church) s.S++;
    }
    return s;
  }
  const weakest = sc => Object.values(sc).some(Boolean) ? Object.keys(sc).reduce((a, b) => sc[b] < sc[a] ? b : a) : null;
  function crossSVG(sc) {
    const max = Math.max(1, ...Object.values(sc)), w = weakest(sc);
    const cx = 160, cy = 96, L = { T: 72, F: 140, S: 86, I: 86 };
    const f = k => (0.12 + 0.88 * sc[k] / max).toFixed(3);
    const arm = (k, x2, y2, axis) => `
      <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="rgba(69,214,203,.12)" stroke-width="16" stroke-linecap="round"/>
      <line class="arm" data-f="${f(k)}" data-axis="${axis}" x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="url(#accent)" stroke-width="16" stroke-linecap="round"
        style="transform-origin:${cx}px ${cy}px;transform:scale${axis}(${ui.animate ? 0.05 : f(k)})"/>`;
    const lab = (k, x, y, a) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="12.5" fill="${k === w ? '#e69386' : '#e3f0ec'}" font-family="-apple-system,sans-serif">${FN[k].name} <tspan fill="${k === w ? '#e69386' : '#45d6cb'}">${sc[k]}</tspan></text>`;
    return `<svg viewBox="0 0 320 266" width="290" style="max-width:100%" role="img" aria-label="This week: thinking ${sc.T}, feeling ${sc.F}, sensation ${sc.S}, intuition ${sc.I}">
      <defs><linearGradient id="accent" gradientUnits="userSpaceOnUse" x1="70" y1="20" x2="250" y2="250"><stop offset="0" stop-color="#a6f3ea"/><stop offset="1" stop-color="#1b8f8a"/></linearGradient>
      <radialGradient id="halo"><stop offset="0" stop-color="rgba(166,243,234,.45)"/><stop offset="1" stop-color="rgba(166,243,234,0)"/></radialGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="70" fill="url(#halo)"/>
      ${arm('T', cx, cy - L.T, 'Y')}${arm('F', cx, cy + L.F, 'Y')}${arm('S', cx + L.S, cy, 'X')}${arm('I', cx - L.I, cy, 'X')}
      <circle cx="${cx}" cy="${cy}" r="11" fill="#051619" stroke="#a6f3ea" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="4" fill="#a6f3ea"/>
      ${lab('T', cx, cy - L.T - 16, 'middle')}${lab('F', cx, cy + L.F + 22, 'middle')}${lab('S', cx + L.S + 14, cy + 4, 'start')}${lab('I', cx - L.I - 14, cy + 4, 'end')}
    </svg>`;
  }
  function balanceCard(title) {
    const sc = weekScores(), w = weakest(sc), dom = S.settings.dominant;
    let msg = '<p class="muted">Nothing logged in the last seven days yet. As you pray, read, tick habits and write down dreams, the cross fills in.</p>';
    if (w) {
      msg = `<p>Least used this week: <b class="warn">${FN[w].name}</b></p><p class="muted">${FN[w].grow}</p>`;
      if (dom && OPP[dom] === w) msg += `<p class="faint">That’s your <i>inferior function</i>, the opposite of your main one (${FN[dom].name}). Jung saw it as the place we’re weakest and least defended, so it’s where growth happens.</p>`;
    }
    return `<div class="card glow"><h2>${icon('pray')} ${title}</h2><div class="balance">${crossSVG(sc)}<div style="flex:1;min-width:220px">${msg}
      <details><summary>How this works</summary><p class="faint">Jung described four ways the mind works: thinking, feeling, sensation and intuition. Most of us lean hard on one and neglect its opposite. Each part of this dashboard feeds one of them: tasks, goal steps and journal entries (Thinking); prayer, your prayer list and Inner life (Feeling); training, church and dates (Sensation); dreams, your story, Bible reading and new goals (Intuition). Habits count towards whichever one you choose. It covers the last seven days. The mapping is this dashboard’s own, not Jung’s.</p></details>
    </div></div></div>`;
  }

  // ---------- hero ----------
  function sky() {
    const h = new Date().getHours();
    if (h >= 5 && h < 9) return ['dawn', 'linear-gradient(165deg,#0f2f3a 0%,#2c4f58 55%,#8a6a52 100%)'];
    if (h >= 9 && h < 16) return ['day', 'linear-gradient(165deg,#0c3340 0%,#12505a 55%,#1d6b70 100%)'];
    if (h >= 16 && h < 20) return ['dusk', 'linear-gradient(165deg,#0d2533 0%,#2a3d52 55%,#7a5546 100%)'];
    return ['night', 'linear-gradient(165deg,#03131a 0%,#072a33 55%,#031015 100%)'];
  }
  const NIGHT = 'linear-gradient(165deg,#041820 0%,#0b2f3d 55%,#030f14 100%)';
  const rand = i => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
  const stars = n => `<div class="stars">${[...Array(n)].map((_, i) => `<i style="left:${(rand(i) * 100).toFixed(1)}%;top:${(rand(i + 99) * 70).toFixed(1)}%;animation-delay:${(rand(i + 7) * 4).toFixed(2)}s"></i>`).join('')}</div>`;
  function candle(lit, cls = 'candle', id = 'c') {
    return `<svg class="${cls} shrink" viewBox="0 0 34 54" role="img" aria-label="${lit ? 'Lit candle' : 'Unlit candle'}">
      <defs><radialGradient id="${id}g"><stop offset="0" stop-color="rgba(255,200,110,.7)"/><stop offset="1" stop-color="rgba(255,200,110,0)"/></radialGradient>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#e98a32"/></linearGradient></defs>
      ${lit ? `<circle cx="17" cy="14" r="16" fill="url(#${id}g)"/>` : ''}
      <rect x="10" y="24" width="14" height="30" rx="2.5" fill="#efe6cf"/><rect x="12" y="26" width="3" height="24" rx="1.5" fill="rgba(255,255,255,.5)"/><path d="M17 24v-4" stroke="#3a2c1c" stroke-width="1.4"/>
      ${lit ? `<g class="flame" style="transform-origin:17px 21px"><path d="M17 5c5 6 6 10 0 16c-6-6-5-10 0-16z" fill="url(#${id}f)"/><path d="M17 12c2 3 2.2 5 0 8c-2.2-3-2-5 0-8z" fill="#fff7d6"/></g>` : ''}
    </svg>`;
  }
  function hero() {
    const t = today(), [tod, bg] = sky(), prayed = prayedOn(t), st = prayStreak();
    const V = F.VERSES[(dayNo() + ui.verseShift) % F.VERSES.length];
    const h = new Date().getHours(), part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    return `<section class="hero today-hero" style="--sky:${bg}">${tod === 'night' || tod === 'dusk' ? stars(46) : ''}${A.rose('hero-rose')}<div class="hero-waves">${A.waves()}</div>
      <div class="hero-art">${candle(prayed, 'hero-candle', 'h')}</div>
      <div class="lit-line"><span><span class="lit-dot"${prayed ? '' : ' style="opacity:.35;box-shadow:none"'}></span>${prayed ? 'You’ve prayed today' : 'Not prayed yet today'}</span>${st > 1 ? `<span class="feast">${st} days of prayer in a row</span>` : ''}</div>
      <h1>${fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
      <div class="greet">${part}${S.settings.name ? `, ${esc(S.settings.name)}` : ''}.</div>
      <blockquote class="verse"><q>${esc(V[0])}</q><cite>${esc(V[1])} · Douay-Rheims</cite></blockquote>
      <div class="row" style="margin-top:14px;position:relative"><button class="small ghost shrink" data-act="verse" title="Another verse">${icon('shuffle')} Another verse</button></div>
    </section>`;
  }

  // ---------- pages ----------
  const ui = {
    taskView: 'open', reflectId: null, noteId: null, noteQuery: '', talkWho: 'it', talkFresh: false, talkVoice: null, animate: true, verseShift: 0, quick: null,
    habitOpen: null, pstep: 0, prayAgain: false, psrc: 'bible', pshift: 0, mineId: null, prayedFor: new Set(), dreamQuery: '', dreamFilter: ''
  };
  const PAGES = {};
  const NAV = [
    ['today', 'Today', 'today'], ['pray', 'Pray', 'pray'], ['dreams', 'Dreams', 'moon'], ['inner', 'Inner life', 'inner'], null,
    ['tasks', 'Tasks', 'tasks'], ['habits', 'Habits', 'habits'], ['goals', 'Goals', 'goals'], ['health', 'Health', 'health'], ['calendar', 'Calendar', 'calendar'], ['journal', 'Journal', 'journal'], null,
    ['review', 'Sunday review', 'review'], ['settings', 'Settings', 'settings']
  ];
  const TITLES = Object.fromEntries(NAV.filter(Boolean).map(n => [n[0], n[1]]));

  // TODAY
  PAGES.today = () => {
    const h = new Date().getHours(), morning = h >= 4 && h < 12;
    return hero() + (morning ? dreamMorningCard() : '') +
      `<div class="grid">${prayCard()}${readCard(false)}</div><div class="grid">${tasksCard()}${habitsCard()}</div><div class="grid">${balanceCard('Your week')}${comingCard()}</div>`;
  };
  function dreamMorningCard() {
    const d = S.dreams.find(x => x.date === today());
    if (d) return `<div class="card"><div class="row"><span style="flex:1">${icon('moon')} You wrote down a dream this morning${d.title ? `: <b>${esc(d.title)}</b>` : ''}.</span><a class="btn small shrink" href="#dreams/${d.id}">Work through it ${icon('right')}</a></div></div>`;
    return `<div class="card glow"><h2>${icon('moon')} Dream anything last night?</h2><p class="muted" style="margin-top:-6px">Write it down now, before it fades. Even a scrap is worth keeping.</p>
      <form data-form="dreamquick"><textarea name="text" placeholder="I was on a pitch at night and the goals kept moving…" aria-label="Your dream"></textarea><div class="err"></div>
      <div class="row" style="margin-top:10px"><button class="primary shrink">Save the dream</button><a class="btn small ghost shrink" href="#dreams">Open Dreams</a></div></form></div>`;
  }
  function prayCard() {
    const t = today(), prayed = prayedOn(t), st = prayStreak(), c = S.checkins[t] || {}, wd = parse(t).getDay();
    return `<div class="card${prayed ? '' : ' glow'}"><h2>${icon('pray')} Pray</h2>
      ${prayed ? `<div class="row" style="flex-wrap:nowrap;gap:14px">${candle(true)}<div style="flex:1"><div class="serif" style="font-size:20px;color:var(--text-strong)">Amen. You’ve prayed today.</div><div class="faint">${st > 1 ? `${st} days in a row. ` : ''}Pray again any time.</div></div></div>`
        : `<p class="muted">A few quiet minutes with God: the Our Father, a prayer from the Bible, then your own words.</p><a class="btn primary" href="#pray">${icon('pray')} Pray now</a>`}
      <div style="margin-top:16px">${weekDots()}</div>
      ${wd === 0 || wd === 6 ? `<div class="row" style="margin-top:14px"><button class="small shrink ${c.church ? 'done-btn' : ''}" data-act="church">${c.church ? icon('check') + ' Went to church' : 'I went to church'}</button><span class="faint" style="flex:1">“Not forsaking our assembly” (Hebrews 10:25)</span></div>` : ''}
    </div>`;
  }
  function readCard(full) {
    const P = F.PLAN, pos = S.reading.pos, log = S.reading.log, todays = log.filter(x => x.date === today()), last = todays[todays.length - 1];
    const finished = pos >= P.length;
    const notes = [...log].filter(x => filled(x.note)).reverse();
    return `<div class="card"><h2>${icon('book')} Read</h2>
      ${finished ? `<p class="serif" style="font-size:20px;color:var(--text-strong)">You’ve read the whole New Testament. Thanks be to God.</p><button class="small" data-act="read-restart">Start again from Mark 1</button>` : last ? `
        <div class="row" style="flex-wrap:nowrap"><span class="done-banner" style="flex:1">${icon('check')} Read today: ${esc(last.ref)}</span><button class="small ghost shrink" data-act="read">Read ${esc(P[pos])} too</button></div>
        <label for="stood">What stood out?</label><input type="text" id="stood" data-bind="reading-note" value="${esc(last.note)}" placeholder="One line is enough">` : `
        <div class="faint">Today</div><div class="serif" style="font-size:30px;color:var(--text-strong);line-height:1.2;margin:2px 0 12px">${esc(P[pos])}</div>
        <div class="row"><button class="primary shrink" data-act="read">${icon('check')} I’ve read it</button>${pos > 0 ? `<button class="small ghost shrink" data-act="read-back" title="Go back one chapter">${icon('left')} Back one</button>` : ''}</div>`}
      <div class="bar" style="margin-top:16px"><span style="width:${(Math.min(pos, P.length) / P.length * 100).toFixed(1)}%"></span></div>
      <div class="faint" style="margin-top:6px">${Math.min(pos, P.length)} of ${P.length} chapters · the New Testament, a chapter a day. Read it in your own Bible or a Bible app.</div>
      ${full && notes.length ? `<details><summary>What stood out · ${notes.length}</summary><ul class="list">${notes.slice(0, 40).map(x => `<li><span class="grow">${esc(x.note)}</span><span class="faint shrink">${esc(x.ref)} · ${fmt(x.date)}</span></li>`).join('')}</ul></details>` : ''}
    </div>`;
  }
  function tasksCard() {
    const t = today();
    const due = S.tasks.filter(x => !x.done && x.due && x.due <= t).sort((a, b) => a.due.localeCompare(b.due));
    const undated = S.tasks.filter(x => !x.done && !x.due).slice(0, 3);
    const doneToday = S.tasks.filter(x => x.done && x.doneAt === t);
    return `<div class="card"><h2>${icon('tasks')} Today’s tasks</h2>
      ${due.length ? `<ul class="list">${due.map(taskRow).join('')}</ul>` : empty(doneToday.length ? 'All done for today. Thanks be to God.' : 'Nothing due today.')}
      ${!due.length && undated.length ? `<h3>Any time</h3><ul class="list">${undated.map(taskRow).join('')}</ul>` : ''}
      ${doneToday.length && due.length ? `<p class="faint" style="margin-top:8px">${doneToday.length} done today</p>` : ''}
      <form data-form="task" class="row" style="margin-top:12px"><input type="text" name="title" placeholder="Add a task for today" aria-label="New task"><input type="hidden" name="due" value="${t}"><button class="primary">${icon('plus')} Add</button></form>
      <div class="err"></div></div>`;
  }
  function habitsCard() {
    const d = today(), done = S.habitLog[d] || [];
    const todays = S.habits.filter(h => dueOn(h, d) || done.includes(h.id)), rest = S.habits.filter(h => !todays.includes(h));
    const n = todays.length, k = todays.filter(h => done.includes(h.id)).length, missed = S.habits.map(h => [h, missedLast(h)]).filter(x => x[1]);
    const C = 2 * Math.PI * 22;
    return `<div class="card"><div class="row" style="flex-wrap:nowrap;align-items:center;margin-bottom:12px"><h2 style="margin:0;flex:1">${icon('goals')} Habits</h2>
      <svg class="ring shrink" viewBox="0 0 54 54" role="img" aria-label="${k} of ${n} habits done"><circle class="track" cx="27" cy="27" r="22"/><circle class="val" cx="27" cy="27" r="22" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(n ? C * (1 - k / n) : C).toFixed(1)}"/><text x="27" y="31" text-anchor="middle" font-size="12" fill="#e3f0ec" font-family="-apple-system,sans-serif">${k}/${n}</text></svg></div>
      ${S.habits.length ? `<div class="habits">${[...todays, ...rest].map(h => { const on = done.includes(h.id), off = rest.includes(h), st = streak(h); return `<button class="habit${on ? ' on' : ''}${off ? ' rest' : ''}" data-act="habit" data-id="${h.id}" aria-pressed="${on}"${off ? ` aria-label="${esc(h.name)}: rest day. Tap if you did it anyway."` : ''}${filled(h.identity) ? ` title="${esc(h.identity)}"` : ''}><span class="dot"></span><span>${esc(h.name || 'Untitled habit')}</span>${off ? '<span class="hrest">rest day</span>' : `${h.kind === 'break' ? '<span class="hb">break</span>' : ''}${st > 1 ? `<span class="streak" title="${streakText(h, st)}">${st}</span>` : ''}`}</button>`; }).join('')}</div>` : empty('No habits yet.')}
      ${missed.length ? `<p class="warn" style="font-size:13.5px;margin:12px 0 0">Missed last time: ${esc(missed.map(([h, p]) => `${h.name} (${whenMissed(p).replace(/^on /, '')})`).join(', '))}. Never miss twice: the two-minute version counts.</p>` : ''}
      <p class="faint" style="margin:12px 0 0">Pray and Read the Bible tick themselves when you finish them. <a href="#habits">Shape your habits</a> or choose their days.</p>
    </div>`;
  }
  // Times in a row, counting only the days a habit is meant for. A rest day doesn't break it; a bonus day adds to it.
  function streak(h) {
    let d = today(), n = 0;
    if (!doneOn(h.id, d)) d = addDays(d, -1);
    for (let i = 0; i < 3650; i++, d = addDays(d, -1)) {
      if (doneOn(h.id, d)) n++;
      else if (dueOn(h, d) || d < (h.created || '')) break;
    }
    return n;
  }
  const streakText = (h, st) => isDaily(h) ? `${st} days running` : `${st} in a row`;
  function comingCard() {
    const t = today(), items = [];
    S.dates.forEach(x => { const n = nextDate(x), d = daysBetween(t, n); if (d >= 0 && d <= 14) items.push({ t: x.title, d }); });
    F.bigDays(t, 14).forEach(b => items.push({ t: b.name, d: daysBetween(t, b.date), big: true }));
    items.sort((a, b) => a.d - b.d);
    const q = F.QUESTIONS[dayNo() % F.QUESTIONS.length];
    return `<div class="card"><h2>${icon('calendar')} Coming up</h2>
      ${items.length ? `<ul class="list">${items.slice(0, 6).map(x => `<li><span class="grow">${x.big ? '<span class="lit-dot"></span>' : ''}${esc(x.t)}</span><span class="faint shrink">${away(x.d)}</span></li>`).join('')}</ul>` : empty('Nothing in the next two weeks.')}
      <h3>Today’s question</h3><p class="serif" style="font-size:17px;color:var(--text-strong);margin:0">${esc(q)}</p>
    </div>`;
  }

  // PRAY
  const PSTEPS = ['Be still', 'Our Father', 'From the Bible', 'Your own words', 'Amen'];
  function todaysPrayer() {
    if (ui.psrc === 'mine' && S.myPrayers.length) {
      const p = S.myPrayers.find(x => x.id === ui.mineId) || S.myPrayers[(dayNo() + ui.pshift) % S.myPrayers.length];
      return { t: p.title || 'My prayer', p: p.text, ref: `Written ${fmt(p.created, { day: 'numeric', month: 'long', year: 'numeric' })}`, mine: true };
    }
    return F.BIBLE_PRAYERS[(dayNo() + ui.pshift) % F.BIBLE_PRAYERS.length];
  }
  function prayFlow() {
    const t = today(), c = S.checkins[t] || {}, i = ui.pstep;
    if (c.prayed && !ui.prayAgain) {
      const st = prayStreak();
      return `<div class="card glow pray-flow" style="text-align:center">${A.rays(false, 'pf')}${candle(true, 'big-candle', 'b')}
        <div class="serif" style="font-size:34px;color:var(--text-strong);margin-top:6px">Amen.</div>
        <p class="muted">You’ve prayed today.${st > 1 ? ` That’s ${st} days in a row.` : ''}</p>
        <div style="display:flex;justify-content:center;margin:14px 0 18px">${weekDots()}</div>
        <button class="ghost" data-act="pray-again">Pray again</button></div>`;
    }
    let body = '';
    if (i === 0) body = `<div class="breath" aria-hidden="true"><span class="in">Breathe in</span><span class="out">Breathe out</span></div>
      ${F.STILL.map(([v, r]) => `<p class="pray-text" style="font-size:22px;margin-bottom:2px">${esc(v)}</p><p class="ref">${esc(r)}</p>`).join('')}
      <p class="muted" style="max-width:460px;margin:14px auto 0">Put your phone face down. Breathe slowly. You’re in God’s presence, and there’s nothing to perform.</p>`;
    if (i === 1) body = `<p class="pray-text">${esc(F.OUR_FATHER.p)}</p><p class="ref">${esc(F.OUR_FATHER.ref)}</p><p class="faint" style="max-width:460px;margin:10px auto 0">${esc(F.OUR_FATHER.note)}</p>`;
    if (i === 2) {
      const p = todaysPrayer();
      body = `${S.myPrayers.length ? `<div class="chips" style="justify-content:center;margin-bottom:14px"><button class="chip${ui.psrc === 'bible' ? ' on' : ''}" data-act="psrc" data-s="bible">From the Bible</button><button class="chip${ui.psrc === 'mine' ? ' on' : ''}" data-act="psrc" data-s="mine">One of mine</button></div>` : ''}
        <div class="faint" style="text-transform:uppercase;letter-spacing:.12em;font-size:12px">${esc(p.t)}</div>
        <p class="pray-text" style="margin-top:8px">${esc(p.p)}</p><p class="ref">${esc(p.ref)}</p>${p.note ? `<p class="faint" style="max-width:460px;margin:8px auto 0">${esc(p.note)}</p>` : ''}
        <button class="small ghost" style="margin-top:10px" data-act="pshift">${icon('shuffle')} A different one</button>`;
    }
    if (i === 3) {
      const open = S.requests.filter(r => !r.answered);
      body = `<p class="pray-text" style="font-size:22px">In your own words</p>
        <p class="muted" style="max-width:520px;margin:0 auto 14px">Thank him. Tell him what’s on your mind. Say sorry where you need to. Ask for what you need. Talk to him like he’s in the room.</p>
        <textarea data-bind="checkin:words" placeholder="Lord, …" aria-label="Your prayer" style="min-height:140px;font:17px/1.7 var(--serif)">${esc(c.words)}</textarea>
        ${open.length ? `<div style="margin-top:16px;text-align:left"><label style="margin-top:0">Pray for each one, and tap it as you do</label><div class="chips">${open.map(r => `<button class="chip${ui.prayedFor.has(r.id) ? ' on' : ''}" data-act="prayfor" data-id="${r.id}">${ui.prayedFor.has(r.id) ? icon('check') + ' ' : ''}${esc(r.text)}</button>`).join('')}</div></div>` : `<p class="faint" style="margin-top:12px">Add people and things to pray for in your prayer list below, and they’ll show up here.</p>`}
        <div class="row" style="margin-top:12px;justify-content:flex-end"><button class="small ghost shrink" data-act="keep-prayer">Keep this as one of my prayers</button></div>`;
    }
    if (i === 4) body = `<p class="pray-text">${esc(F.GRACE.p)}</p><p class="ref">${esc(F.GRACE.ref)}</p>
      <button class="primary amen" data-act="amen">Amen</button>`;
    return `<div class="card glow pray-flow">${A.rays(false, 'pf')}
      <div class="pdots" role="tablist" aria-label="Steps">${PSTEPS.map((s, k) => `<button class="${k === i ? 'on' : k < i ? 'done' : ''}" data-act="pgo" data-i="${k}" aria-current="${k === i ? 'step' : 'false'}">${k < i ? icon('check') + ' ' : ''}${s}</button>`).join('')}</div>
      <div class="pray-body" style="text-align:center">${body}</div>
      ${i < 4 ? `<div class="row" style="margin-top:22px;flex-wrap:nowrap">${i > 0 ? `<button class="shrink" data-act="pstep" data-d="-1" aria-label="Back">${icon('left')}</button>` : ''}<button class="primary" data-act="pstep" data-d="1" style="flex:1">Next ${icon('right')}</button></div>` : `<div class="row" style="margin-top:14px"><button class="small ghost shrink" data-act="pstep" data-d="-1">${icon('left')} Back</button></div>`}
    </div>`;
  }
  PAGES.pray = () => {
    const open = S.requests.filter(r => !r.answered), answered = S.requests.filter(r => r.answered).sort((a, b) => b.answered.localeCompare(a.answered));
    const days = Object.keys(S.checkins).filter(d => filled(S.checkins[d].words)).sort().reverse();
    const all = [F.OUR_FATHER, ...F.BIBLE_PRAYERS, F.GRACE];
    return `<div class="page-art">${A.rays(true, 'pa')}</div><h1>Pray</h1>
      <p class="sub">“But thou when thou shalt pray, enter into thy chamber, and having shut the door, pray to thy Father in secret.” Matthew 6:6</p>
      ${prayFlow()}
      <div class="grid">
        <div class="card"><h2>${icon('heart')} Prayer list</h2>
          <form data-form="request" class="row"><input type="text" name="text" placeholder="Who or what to pray for" aria-label="Prayer request"><button class="primary">${icon('plus')} Add</button></form><div class="err"></div>
          ${open.length ? `<ul class="list" style="margin-top:8px">${open.map(r => `<li><button class="check" data-act="answered" data-id="${r.id}" aria-label="Mark as answered" title="Answered">${tick}</button><span class="grow">${esc(r.text)}<div class="faint">since ${fmt(r.created)}</div></span><div class="actions"><button class="small ghost" data-act="del" data-coll="requests" data-id="${r.id}" aria-label="Remove">${icon('x')}</button></div></li>`).join('')}</ul>` : empty('Nobody on your list yet.')}
          ${answered.length ? `<details><summary class="accent">Answered prayers · ${answered.length}</summary><ul class="list">${answered.map(r => `<li><button class="check done" data-act="answered" data-id="${r.id}" aria-label="Mark as not answered">${tick}</button><span class="grow">${esc(r.text)}</span><span class="faint shrink">${fmt(r.answered)}</span></li>`).join('')}</ul></details>` : ''}
          <p class="faint" style="margin-top:10px">“In every thing, by prayer and supplication, with thanksgiving, let your petitions be made known to God.” Philippians 4:6. Tick one when it’s answered: it’s good to look back on.</p>
        </div>
        <div class="card"><h2>${icon('journal')} My prayers</h2>
          <p class="muted" style="margin-top:-6px">Prayers in your own words, kept so you can pray them again.</p>
          <form data-form="myprayer"><input type="text" name="title" placeholder="A name for it (optional)" aria-label="Prayer name"><textarea name="text" placeholder="Lord, …" aria-label="Your prayer" style="margin-top:8px"></textarea><div class="err"></div><div class="row" style="margin-top:8px"><button class="primary shrink">Keep it</button></div></form>
          ${S.myPrayers.length ? S.myPrayers.map(p => `<div class="entry"><details><summary>${esc(p.title || 'My prayer')} <span class="faint">${fmt(p.created)}</span></summary><p class="pray-text" style="text-align:left;font-size:17px;margin:10px 0">${esc(p.text)}</p><div class="row"><button class="small shrink" data-act="pray-mine" data-id="${p.id}">${icon('pray')} Pray this now</button><button class="small danger shrink" data-act="del" data-coll="myPrayers" data-id="${p.id}" data-confirm="Delete this prayer?">Delete</button></div></details></div>`).join('') : ''}
        </div>
      </div>
      ${readCard(true)}
      ${orn()}<h2>${icon('book')} Prayers from the Bible</h2>
      <div class="grid">${all.map(p => `<div class="card"><details><summary class="serif" style="font-size:17px;color:var(--text-strong)">${esc(p.t)} <span class="faint" style="font:13px var(--sans)">${esc(p.ref)}</span></summary>${p.note ? `<p class="faint">${esc(p.note)}</p>` : ''}<p class="pray-text" style="text-align:left;font-size:17px">${esc(p.p)}</p></details></div>`).join('')}</div>
      ${days.length ? `<div class="card"><h2>${icon('journal')} Prayer journal</h2><p class="faint" style="margin-top:-6px">What you’ve said to God in your own words. Private to this device.</p>${days.slice(0, 60).map(d => `<div class="entry"><details><summary>${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}</summary><div class="pre muted" style="margin-top:8px">${esc(S.checkins[d].words)}</div></details></div>`).join('')}</div>` : ''}`;
  };
  function prayMove(d) { ui.pstep = Math.max(0, Math.min(PSTEPS.length - 1, ui.pstep + d)); rerender(); }

  // DREAMS
  PAGES.dreams = sub => {
    if (sub && sub !== 'symbols' && sub !== 'guide') {
      const d = S.dreams.find(x => x.id === sub);
      if (d) return dreamView(d);
    }
    const tab = sub === 'symbols' || sub === 'guide' ? sub : 'journal';
    const month = today().slice(0, 7), n = S.dreams.length;
    return `<section class="hero dream-hero" style="--sky:${NIGHT}">${stars(60)}${A.ladder()}
        <div class="hero-art"><svg class="wreath moon" viewBox="0 0 150 120" aria-hidden="true"><defs><radialGradient id="mg"><stop offset="0" stop-color="rgba(240,226,180,.45)"/><stop offset="1" stop-color="rgba(240,226,180,0)"/></radialGradient><mask id="cres"><rect width="150" height="120" fill="#fff"/><circle cx="91" cy="47" r="29" fill="#000"/></mask></defs><circle cx="75" cy="58" r="54" fill="url(#mg)"/><circle cx="75" cy="58" r="32" fill="#f3e6bf" mask="url(#cres)"/></svg></div>
        <h1>Dreams</h1>
        <div class="greet">${n ? `${plural(n, 'dream')} written down. Jung trusted a run of dreams more than any one on its own.` : 'Write down every dream you remember. Over weeks, the patterns start to show.'}</div>
        <blockquote class="verse"><q>By a dream in a vision by night, when deep sleep falleth upon men … then he openeth the ears of men, and teaching instructeth them in what they are to learn.</q><cite>Job 33:15–16 · Douay-Rheims</cite></blockquote>
      </section>
      <div class="grid-3 stats">
        <div class="card"><div class="faint">This month</div><div class="stat">${S.dreams.filter(d => (d.date || '').startsWith(month)).length}</div></div>
        <div class="card"><div class="faint">Worked through</div><div class="stat">${S.dreams.filter(d => filled((d.a || {}).takeaway)).length}<span class="faint" style="font-size:15px"> / ${n}</span></div></div>
        <div class="card"><div class="faint">Nightmares · recurring</div><div class="stat">${S.dreams.filter(d => d.tags.includes('Nightmare')).length} · ${S.dreams.filter(d => d.tags.includes('Recurring')).length}</div></div>
      </div>
      <div class="tabs">${[['journal', 'Dream journal'], ['symbols', 'My symbols'], ['guide', 'How to read a dream']].map(([k, v]) => `<a class="btn${k === tab ? ' on' : ''}" href="#dreams${k === 'journal' ? '' : '/' + k}">${v}</a>`).join('')}</div>
      ${tab === 'journal' ? dreamJournal() : tab === 'symbols' ? dreamSymbols() : dreamGuide()}`;
  };
  const chipBox = (name, list, cur = []) => `<div class="chips">${list.map(x => `<label class="chip"><input type="checkbox" name="${name}" value="${esc(x)}"${cur.includes(x) ? ' checked' : ''}>${esc(x)}</label>`).join('')}</div>`;
  function dreamJournal() {
    const q = ui.dreamQuery.toLowerCase(), fl = ui.dreamFilter;
    const list = [...S.dreams].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || 0) - (a.createdAt || 0))
      .filter(d => (!q || `${d.title} ${d.text}`.toLowerCase().includes(q)) && (!fl || dreamItems(d).some(([n]) => n === fl)));
    const top = repeats(S.dreams.map(d => [d.symbols, d.people, d.places].join(','))).slice(0, 12);
    return `<div class="card glow"><h2>${icon('plus')} Write down a dream</h2>
        <form data-form="dream">
          <div class="row"><input type="text" name="title" placeholder="A title for it" aria-label="Title" style="flex:3 1 200px"><input type="date" name="date" value="${today()}" aria-label="Date"></div>
          <label>The dream, as you remember it</label><textarea name="text" class="dream-input" placeholder="Write it in the present tense, as if it’s happening: “I’m on a pitch at night and the goals keep moving…” Put in everything, even the odd bits."></textarea>
          <label>How did you feel in it, or on waking?</label>${chipBox('feel', FEELINGS)}
          <label>Anything else?</label>${chipBox('tag', DTAGS)}
          <div class="row" style="margin-top:4px"><div><label>People in it</label><input type="text" name="people" placeholder="my dad, a stranger, the gaffer"></div><div><label>Places</label><input type="text" name="places" placeholder="old school, a pitch"></div><div><label>Things and symbols</label><input type="text" name="symbols" placeholder="water, a locked door, a dog"></div></div>
          <p class="faint" style="margin:6px 0 0">Separate them with commas. They build your own dream dictionary and link dreams that share them.</p>
          <div class="err"></div>
          <div class="row" style="margin-top:12px"><button class="primary shrink">Save and work through it</button></div>
        </form></div>
      ${top.length ? `<div class="row" style="margin-bottom:14px;gap:8px"><span class="faint shrink">Keeps coming back:</span><div class="chips" style="flex:1 1 300px">${top.map(([k, c]) => `<button class="chip${fl === k ? ' on' : ''}" data-act="dream-filter" data-k="${esc(k)}">${esc(k)} ×${c}</button>`).join('')}</div></div>` : ''}
      <div class="row" style="margin-bottom:14px"><input type="search" id="dreamSearch" value="${esc(ui.dreamQuery)}" placeholder="Search your dreams" aria-label="Search dreams">${fl ? `<button class="small ghost shrink" data-act="dream-filter" data-k="">Showing “${esc(fl)}” ${icon('x')}</button>` : ''}</div>
      ${list.length ? `<div class="dream-grid">${list.map(dreamCard).join('')}</div>` : `<div class="card">${empty(S.dreams.length ? 'No dreams match.' : 'Your first dream will appear here.')}</div>`}`;
  }
  function dreamCard(d) {
    const p = dreamProgress(d), first = (d.text || '').replace(/\s+/g, ' ').slice(0, 150);
    return `<a class="dream-card" href="#dreams/${d.id}">
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1;min-width:0"><div class="faint">${fmt(d.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div><div class="t">${esc(d.title || first.split(' ').slice(0, 6).join(' ') || 'Untitled dream')}</div></div>${miniRing(p, DSTEPS.length)}</div>
      <p class="muted" style="margin:8px 0 10px">${esc(first)}${(d.text || '').length > 150 ? '…' : ''}</p>
      <div>${d.tags.map(x => `<span class="tag ${x === 'Nightmare' ? 'warn' : 'accent'}">${esc(x)}</span>`).join('')}${d.feelings.slice(0, 3).map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div>
    </a>`;
  }
  function dreamView(d) {
    const a = d.a || {}, items = dreamItems(d), p = dreamProgress(d), imgs = a.images || {};
    const related = S.dreams.filter(x => x.id !== d.id).map(x => { const mine = new Set(items.map(i => i[0])); return { x, shared: dreamItems(x).map(i => i[0]).filter(n => mine.has(n)) }; })
      .filter(r => r.shared.length).sort((r1, r2) => r2.shared.length - r1.shared.length || (r2.x.date || '').localeCompare(r1.x.date || '')).slice(0, 6);
    const field = k => `data-bind="dreama:${d.id}:${k}"`;
    const step = ([k, t, q, hint], n) => `<div class="step"><span class="num${(k === 'images' ? (filled(a.notes) || Object.values(imgs).some(filled)) : filled(a[k])) ? ' filled' : ''}">${n + 1}</span><span class="t">${t}</span><div class="body"><p class="muted" style="margin-top:2px">${q}</p>
      ${k === 'images' ? `${items.length ? items.map(([name, kind]) => `<div class="img-row"><span class="tag ${kind === 'symbol' ? 'accent' : ''}">${esc(name)}</span><input type="text" data-bind="dreamimg:${d.id}" data-name="${esc(name)}" value="${esc(imgs[name])}" placeholder="What it means to me…" aria-label="What ${esc(name)} means to me"></div>`).join('') : '<p class="faint">Add people, places and symbols above, and each one gets a line here.</p>'}
        <textarea ${field('notes')} placeholder="Anything else that stands out: colours, numbers, words someone said…" style="min-height:64px;margin-top:8px">${esc(a.notes)}</textarea>`
        : `<textarea ${field(k)}>${esc(a[k])}</textarea>`}
      <p class="faint hint">${hint}</p></div></div>`;
    return `<a class="btn small ghost" href="#dreams" style="margin-bottom:14px">${icon('left')} All dreams</a>
      <div class="card glow dream-sheet">
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><input type="text" class="dream-title" data-bind="dream:${d.id}:title" value="${esc(d.title)}" placeholder="Untitled dream" aria-label="Title" style="flex:1">${miniRing(p, DSTEPS.length, 46)}</div>
        <div class="row" style="margin:4px 0 10px"><input type="date" data-bind="dream:${d.id}:date" value="${esc(d.date)}" aria-label="Date" style="max-width:180px;flex:0 0 auto"><span class="faint">${p === DSTEPS.length ? 'Worked through' : `${p} of ${DSTEPS.length} steps done`}</span></div>
        <textarea class="page-edit" data-bind="dream:${d.id}:text" aria-label="The dream">${esc(d.text)}</textarea>
        <label>Feelings</label><div class="chips">${FEELINGS.map(x => `<button class="chip${d.feelings.includes(x) ? ' on' : ''}" data-act="dream-feel" data-id="${d.id}" data-k="${esc(x)}" aria-pressed="${d.feelings.includes(x)}">${esc(x)}</button>`).join('')}</div>
        ${d.feeling ? `<p class="faint" style="margin-top:6px">You wrote: ${esc(d.feeling)}</p>` : ''}
        <div class="chips" style="margin-top:10px">${DTAGS.map(x => `<button class="chip${d.tags.includes(x) ? ' on' : ''}" data-act="dream-tag" data-id="${d.id}" data-k="${esc(x)}" aria-pressed="${d.tags.includes(x)}">${esc(x)}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><div><label>People</label><input type="text" data-bind="dream:${d.id}:people" data-change="dream-refresh" value="${esc(d.people)}" placeholder="my dad, a stranger"></div><div><label>Places</label><input type="text" data-bind="dream:${d.id}:places" data-change="dream-refresh" value="${esc(d.places)}" placeholder="old school"></div><div><label>Things and symbols</label><input type="text" data-bind="dream:${d.id}:symbols" data-change="dream-refresh" value="${esc(d.symbols)}" placeholder="water, a dog"></div></div>
      </div>
      <div class="card"><h2>${icon('eye')} Work through it</h2>
        <p class="muted" style="margin-top:-6px">Jung’s way of reading a dream, a step at a time. Do as many as you like; it all saves as you type. There are no wrong answers, only honest ones.</p>
        ${DSTEPS.map(step).join('')}
      </div>
      ${related.length ? `<div class="card"><h2>${icon('star')} Dreams that share something with this one</h2><ul class="list">${related.map(r => `<li><a class="grow" href="#dreams/${r.x.id}">${esc(r.x.title || (r.x.text || '').slice(0, 50) || 'Untitled dream')}<div class="faint">${fmt(r.x.date)} · shares ${r.shared.map(esc).join(', ')}</div></a></li>`).join('')}</ul><p class="faint" style="margin-top:8px">Jung read dreams as a series. What changes from one to the next is often the point.</p></div>` : ''}
      <div class="row" style="margin-top:6px"><button class="small danger shrink" data-act="dream-del" data-id="${d.id}">Delete this dream</button></div>`;
  }
  function dreamSymbols() {
    const m = new Map();
    S.dreams.forEach(d => dreamItems(d).forEach(([n, kind]) => { const e = m.get(n) || { n, kind, dreams: [] }; e.dreams.push(d); m.set(n, e); }));
    const all = [...m.values()].sort((a, b) => b.dreams.length - a.dreams.length || a.n.localeCompare(b.n));
    const many = all.filter(e => e.dreams.length > 1), once = all.filter(e => e.dreams.length === 1);
    const fc = {}; S.dreams.forEach(d => d.feelings.forEach(f => { fc[f] = (fc[f] || 0) + 1; }));
    const fmax = Math.max(1, ...Object.values(fc));
    const row = e => `<div class="entry"><div class="row" style="flex-wrap:nowrap;align-items:baseline"><span class="serif" style="font-size:18px;color:var(--text-strong);flex:1">${esc(e.n)} <span class="tag ${e.dreams.length > 2 ? 'accent' : ''}">${e.kind} · ×${e.dreams.length}</span></span></div>
      <div class="faint" style="margin:4px 0 6px">${e.dreams.slice(0, 8).map(d => `<a href="#dreams/${d.id}">${fmt(d.date)}${d.title ? ': ' + esc(d.title) : ''}</a>`).join(' · ')}</div>
      <input type="text" data-bind="symbol" data-name="${esc(e.n)}" value="${esc(S.symbolNotes[e.n])}" placeholder="What it means to me" aria-label="What ${esc(e.n)} means to me"></div>`;
    return `<div class="guide"><b>Your own dream dictionary.</b> Jung had no time for dream dictionaries: a dog means one thing to a man who loves dogs and another to a man who was bitten. This one is built from your dreams only. Whatever keeps coming back is worth the most attention.</div>
      <div class="grid">
        <div class="card"><h2>Keeps coming back</h2>${many.length ? many.map(row).join('') : empty('Nothing has turned up twice yet. Keep writing them down.')}</div>
        <div class="card"><h2>Feelings in your dreams</h2>${Object.keys(fc).length ? FEELINGS.filter(f => fc[f]).sort((a, b) => fc[b] - fc[a]).map(f => `<div class="vbar"><span>${esc(f)}</span><div class="bar" style="margin:0"><span style="width:${fc[f] / fmax * 100}%"></span></div><span class="faint">${fc[f]}</span></div>`).join('') : empty('No feelings logged yet.')}</div>
      </div>
      ${once.length ? `<div class="card"><details><summary>Seen once · ${once.length}</summary>${once.map(row).join('')}</details></div>` : ''}`;
  }
  function dreamGuide() {
    return `<div class="grid">
      <div class="card"><h2>${icon('eye')} Jung’s way, in short</h2><ol class="muted" style="padding-left:20px;margin:0">
        <li><b>Start with your life.</b> A dream answers something going on for you now. What happened the day before?</li>
        <li><b>Stay with the image.</b> Ask what each thing means to <i>you</i>, and keep coming back to it. No dictionaries.</li>
        <li><b>Read it as a play.</b> The setting, the plot, the turning point, the ending. Notice where it breaks off.</li>
        <li><b>Every figure is part of you.</b> The people can be themselves, but they’re often parts of you that you don’t see.</li>
        <li><b>Watch for the shadow.</b> A man you dislike or run from often carries what you won’t admit in yourself.</li>
        <li><b>Ask what it’s balancing.</b> Dreams make up for a one-sided waking attitude. Jung called it compensation.</li>
        <li><b>Read them as a series.</b> One dream can mislead. Ten dreams with the same image rarely do.</li>
      </ol></div>
      <div class="card"><h2>${icon('book')} Dreams in the Bible</h2><ul class="list">
        ${[['Jacob’s ladder', 'Genesis 28:12'], ['Joseph, his brothers and the sheaves', 'Genesis 37:5–11'], ['Joseph reads Pharaoh’s dreams', 'Genesis 41'], ['God speaks to Solomon in a dream', '1 Kings 3:5 (3 Kings in Douay-Rheims)'], ['Daniel and the king’s dream', 'Daniel 2'], ['God teaches through dreams', 'Job 33:14–18'], ['Joseph told to take Mary as his wife', 'Matthew 1:20'], ['The wise men warned not to go back to Herod', 'Matthew 2:12'], ['Joseph told to flee into Egypt', 'Matthew 2:13'], ['Pilate’s wife', 'Matthew 27:19'], ['“Your old men shall dream dreams”', 'Joel 2:28; Acts 2:17']].map(([t, r]) => `<li><span class="grow">${t}</span><span class="faint shrink">${r}</span></li>`).join('')}
      </ul></div>
      <div class="card"><h2>${icon('moon')} Remembering more dreams</h2><ul class="muted" style="padding-left:20px;margin:0">
        <li>Before you sleep, tell yourself you’ll remember.</li>
        <li>On waking, lie still with your eyes shut and go back over it before you move.</li>
        <li>Write it straight away, even a scrap. Press <b>N</b> then choose Dream, or use the box on Today in the morning.</li>
        <li>Write it in the present tense, and put in the odd bits: they often matter most.</li>
        <li>Alcohol and late screens both cut dream memory.</li>
      </ul></div>
      <div class="card" style="border-color:rgba(230,147,134,.35)"><h2>A word of caution</h2><p class="muted">God has spoken through dreams, but the Bible also warns against using dreams and signs to tell the future (Deuteronomy 18:10; Jeremiah 23:25–28). So this is for knowing yourself, not for predictions. Test anything you take from a dream against Scripture, and talk big things over with someone wise before acting.</p><p class="faint">If nightmares keep coming back or are wearing you down, talk to your GP. Samaritans are on 116 123, free, any time.</p></div>
    </div>`;
  }

  // TASKS
  const avoided = x => !x.done && (x.avoided || (x.postpones || 0) >= 3);
  function taskRow(x) {
    const t = today(), overdue = x.due && x.due < t && !x.done, reflecting = ui.reflectId === x.id;
    return `<li>
      <button class="check${x.done ? ' done' : ''}" data-act="task-done" data-id="${x.id}" aria-label="${x.done ? 'Mark not done' : 'Mark done'}">${tick}</button>
      <div class="grow"><span class="${x.done ? 'done-text' : ''}">${esc(x.title)}</span>
        ${x.due && x.due !== t ? `<span class="tag ${overdue ? 'warn' : ''}">${overdue ? 'overdue · ' : ''}${fmt(x.due)}</span>` : ''}
        ${avoided(x) ? `<span class="tag warn">avoiding${x.postpones ? ` ×${x.postpones}` : ''}</span>` : ''}
        ${x.reflection && !reflecting ? `<div class="faint" style="margin-top:4px">${esc(x.reflection.stir)}</div>` : ''}
        ${reflecting ? reflectForm(x) : ''}</div>
      <div class="actions">
        ${!x.done ? `<button class="small ghost" data-act="task-later" data-id="${x.id}" title="Not today: move to tomorrow" aria-label="Move to tomorrow">${icon('later')}</button>` : ''}
        ${avoided(x) && !reflecting ? `<button class="small" data-act="task-reflect" data-id="${x.id}">Reflect</button>` : ''}
        <button class="small ghost" data-act="del" data-coll="tasks" data-id="${x.id}" aria-label="Delete task">${icon('x')}</button>
      </div></li>`;
  }
  function reflectForm(x) {
    const r = x.reflection || {};
    return `<form data-form="reflect" data-id="${x.id}" style="margin-top:10px">
      <div class="guide">You’ve put this off a few times. What we keep avoiding often points at the shadow: something we’d rather not feel. No right answers.</div>
      <label>What feeling comes up when you think about doing it?</label><textarea name="stir">${esc(r.stir)}</textarea>
      <label>What would doing it for God, not for show, look like?</label><textarea name="forgod">${esc(r.forgod)}</textarea>
      <div class="row" style="margin-top:10px"><button class="primary shrink">Save</button><button type="button" class="ghost shrink" data-act="task-reflect" data-id="">Cancel</button></div>
    </form>`;
  }
  PAGES.tasks = () => {
    const open = S.tasks.filter(x => !x.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
    const av = S.tasks.filter(avoided), done = S.tasks.filter(x => x.done).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || '')).slice(0, 40);
    const v = ui.taskView, list = v === 'open' ? open : v === 'avoided' ? av : done;
    return `<h1>Tasks</h1>
      <p class="sub">“Whatsoever you do, do it from the heart, as to the Lord, and not to men.” Colossians 3:23</p>
      <div class="card"><form data-form="task" class="row"><input type="text" name="title" placeholder="What needs doing?" aria-label="Task" style="flex:3 1 220px"><input type="date" name="due" aria-label="Due date (optional)"><button class="primary">${icon('plus')} Add</button></form><div class="err"></div>
        <p class="faint" style="margin:10px 0 0">The clock button moves a task to tomorrow. Do that three times and it gets flagged as one you’re avoiding.</p></div>
      <div class="tabs">${[['open', `To do · ${open.length}`], ['avoided', `Avoiding · ${av.length}`], ['done', 'Done']].map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-act="task-view" data-v="${k}">${l}</button>`).join('')}</div>
      <div class="card">${list.length ? `<ul class="list">${list.map(taskRow).join('')}</ul>` : empty(v === 'avoided' ? 'Nothing you’re avoiding. Or nothing you’ve admitted to yet.' : 'Nothing here.')}</div>`;
  };

  // HABITS: James Clear's Atomic Habits (2018), with Scripture alongside
  const LAWS = {
    build: [
      ['cue', 'Make it obvious', 'When and where will you do it? Or stack it on something you already do: “After I…, I will…”'],
      ['attract', 'Make it attractive', 'Pair it with something you enjoy, or do it with people who already do it.'],
      ['easy', 'Make it easy', 'The two-minute version: so small you can’t say no. Get things ready the night before.'],
      ['reward', 'Make it satisfying', 'Something good straight away. Tick it here and watch the chain grow.']
    ],
    break: [
      ['cue', 'Make it invisible', 'What sets it off? Get it out of sight and out of reach.'],
      ['attract', 'Make it unattractive', 'What does it really cost you? Be honest.'],
      ['easy', 'Make it difficult', 'Put more steps between you and it.'],
      ['reward', 'Make it unsatisfying', 'Tell someone you trust, and let them ask you about it.']
    ]
  };
  const HINTS = {
    pray: { identity: 'I’m someone who prays every day', cue: 'After I make my first brew, I pray, before I touch my phone', attract: 'With my coffee, in my favourite chair', easy: 'Just the Our Father', reward: 'The candle lights and the bead fills in' },
    'read the bible': { identity: 'I’m someone who knows the Bible', cue: 'After I pray, I read a chapter', attract: 'With my morning coffee', easy: 'Read one verse', reward: 'Write one line on what stood out' },
    train: { identity: 'I’m someone who trains, whatever the weather', cue: 'Monday, Wednesday and Friday at 6pm, at the gym', attract: 'My best playlist, saved for training', easy: 'Put my kit on', reward: 'Tick it, then a shake' },
    'bed by 11': { identity: 'I’m someone who sleeps well and wakes up sharp', cue: 'At 10:30 my phone goes on charge in the kitchen', attract: 'A book I’m enjoying, only in bed', easy: 'Get into bed. That’s all.', reward: 'Tick it in the morning' },
    'proper chat with someone': { identity: 'I’m someone people can count on', cue: 'After lunch, I message one person', attract: 'Ring them while I walk', easy: 'One “how are you really?” text', reward: 'Tick it here' },
    _build: { identity: 'I’m someone who…', cue: 'After I…, I will…', attract: 'I only get to … while I do it', easy: 'The two-minute version', reward: 'Tick it here, then…' },
    _break: { identity: 'I’m someone who’s free of this', cue: 'Phone charges in the kitchen, not by the bed', attract: 'It costs me my sleep and my mornings with God', easy: 'Log out of the app every time', reward: 'Tell a mate, and ask them to check in every Sunday' }
  };
  const hint = (h, k) => (HINTS[(h.name || '').trim().toLowerCase()] && h.kind !== 'break' ? HINTS[h.name.trim().toLowerCase()] : HINTS[h.kind === 'break' ? '_break' : '_build'])[k] || '';
  const doneOn = (id, d) => (S.habitLog[d] || []).includes(id);
  const votes = id => Object.values(S.habitLog).reduce((n, a) => n + (a.includes(id) ? 1 : 0), 0);
  // Which days a habit is meant for. 0 is Sunday, as JavaScript counts; the week is shown Monday first.
  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  const DAYNAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const isDaily = h => !Array.isArray(h.days) || h.days.length >= 7;
  const dueOn = (h, d) => isDaily(h) || h.days.includes(parse(d).getDay());
  function daysText(h) {
    if (isDaily(h)) return 'Every day';
    const ds = h.days, has = n => ds.includes(n), key = WEEK.filter(has).join('');
    if (key === '12345') return 'Weekdays';
    if (key === '60') return 'Weekends';
    if (ds.length === 6) return `Every day but ${DAYNAME[[0, 1, 2, 3, 4, 5, 6].find(n => !has(n))]}`;
    return WEEK.filter(has).map(n => DAYNAME[n].slice(0, 3)).join(', ');
  }
  // The last day before d that the habit was meant for
  function lastDue(h, d) { for (let i = 1; i <= 7; i++) { const x = addDays(d, -i); if (dueOn(h, x)) return x; } return ''; }
  // Only warns on a day the habit is meant for, about the last time it was meant for. Rest days are never missed.
  function missedLast(h) {
    const t = today();
    if (!dueOn(h, t) || doneOn(h.id, t)) return '';
    const p = lastDue(h, t);
    return p && (h.created || '') < p && !doneOn(h.id, p) ? p : '';
  }
  const whenMissed = p => p === addDays(today(), -1) ? 'yesterday' : `on ${DAYNAME[parse(p).getDay()]}`;
  const dayPicker = h => `<div class="dpick" role="group" aria-label="Which days">${WEEK.map(n => { const on = h.days.includes(n); return `<button type="button" class="dp${on ? ' on' : ''}" data-act="habit-day" data-id="${h.id}" data-d="${n}" aria-pressed="${on}" aria-label="${DAYNAME[n]}" title="${DAYNAME[n]}">${DAYNAME[n][0]}</button>`; }).join('')}</div>`;
  const orn = () => `<div class="orn" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M10 0C10.7 7 13 9.3 20 10C13 10.7 10.7 13 10 20C9.3 13 7 10.7 0 10C7 9.3 9.3 7 10 0Z"/></svg></div>`;

  // 1% better a day: what you expect against what really happens (the valley is where people quit)
  function compoundSVG(day) {
    const W = 360, H = 200, L = 12, R = 12, T = 18, B = 28, max = Math.pow(1.01, 365) - 1;
    const X = x => L + x / 365 * (W - L - R), Y = v => H - B - v / max * (H - T - B);
    const act = x => Math.pow(1.01, x) - 1, exp = x => 0.55 * max * x / 365, n = v => v.toFixed(1);
    let curve = '', cross = 0;
    for (let x = 0; x <= 365; x += 5) { curve += `${x ? ' L' : 'M'}${n(X(x))} ${n(Y(act(x)))}`; if (!cross && x > 0 && act(x) > exp(x)) cross = x; }
    const pts = [];
    for (let x = 0; x <= cross; x += 5) pts.push(`${n(X(x))},${n(Y(exp(x)))}`);
    for (let x = cross; x >= 0; x -= 5) pts.push(`${n(X(x))},${n(Y(act(x)))}`);
    const d = Math.max(0, Math.min(365, day)), dx = X(d), dy = Y(act(d));
    return `<svg class="compound" viewBox="0 0 ${W} ${H}" role="img" aria-label="A curve that stays flat for months, then rises steeply. You are on day ${d}.">
      <defs><linearGradient id="cvg" gradientUnits="userSpaceOnUse" x1="${L}" y1="0" x2="${W - R}" y2="0"><stop offset="0" stop-color="#1b8f8a"/><stop offset="1" stop-color="#e6fffb"/></linearGradient>
      <radialGradient id="cvh"><stop offset="0" stop-color="rgba(166,243,234,.6)"/><stop offset="1" stop-color="rgba(166,243,234,0)"/></radialGradient></defs>
      <path d="M${L} ${H - B} H${W - R}" stroke="rgba(255,255,255,.1)"/>
      ${[0, 91, 182, 274, 365].map(x => `<path d="M${n(X(x))} ${H - B} v4" stroke="rgba(255,255,255,.2)"/>`).join('')}
      <text x="${L}" y="${H - 8}" font-size="10" fill="#7d9792">Day 1</text><text x="${W - R}" y="${H - 8}" font-size="10" fill="#7d9792" text-anchor="end">A year</text>
      <polygon points="${pts.join(' ')}" fill="rgba(230,147,134,.1)"/>
      <path d="M${n(X(0))} ${n(Y(0))} L${n(X(365))} ${n(Y(exp(365)))}" stroke="rgba(227,240,236,.4)" stroke-dasharray="4 5" fill="none"/>
      <path d="${curve}" stroke="url(#cvg)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <text x="${W - R}" y="${n(Y(exp(365)) + 15)}" font-size="10.5" fill="#9db4b0" text-anchor="end">What you expect</text>
      <text x="${n(X(170))}" y="${n(Y((act(170) + exp(170)) / 2) + 3.5)}" font-size="10" fill="#e69386" text-anchor="middle">where most give up</text>
      <text x="${n(X(300))}" y="${n(Y(act(330)))}" font-size="10.5" fill="#a6f3ea" text-anchor="end">What really happens</text>
      <circle cx="${n(dx)}" cy="${n(dy)}" r="13" fill="url(#cvh)"/><circle class="you" cx="${n(dx)}" cy="${n(dy)}" r="4.5" fill="#e6fffb"/>
      <text x="${n(Math.min(dx + 9, W - 60))}" y="${n(dy - 10)}" font-size="11" fill="#e6fffb">${d ? `You: day ${d}` : 'You: day 1'}</text>
    </svg>`;
  }
  function habitCard(h) {
    const t = today(), on = doneOn(h.id, t), st = streak(h), v = votes(h.id), brk = h.kind === 'break', open = ui.habitOpen === h.id, off = !dueOn(h, t), miss = missedLast(h);
    const days = [...Array(28)].map((_, i) => addDays(t, i - 27));
    return `<div class="card habit-card" data-habit="${h.id}">
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:14px">
        <button class="hbig${on ? ' on' : ''}" data-act="habit" data-id="${h.id}" aria-pressed="${on}" aria-label="${esc(h.name)}: ${brk ? 'stayed clear' : 'done'} today">${tick}</button>
        <div style="flex:1;min-width:0"><div class="hname">${esc(h.name || 'Untitled habit')}</div>
          <div class="htags"><span class="tag ${brk ? 'warn' : 'accent'}">${brk ? 'Breaking' : 'Building'}</span><span class="tag">${FN[h.fn].name}</span><span class="tag">${daysText(h)}</span>${off && !on ? '<span class="tag">Rest day today</span>' : ''}${st > 1 ? `<span class="tag lit">${streakText(h, st)}</span>` : ''}</div></div>
      </div>
      ${filled(h.identity) ? `<p class="identity">“${esc(h.identity)}”</p>` : ''}
      ${filled(h.cue) || filled(h.easy) ? `<ul class="hplan">${filled(h.cue) ? `<li><span>${brk ? 'Out of sight' : 'When'}</span>${esc(h.cue)}</li>` : ''}${filled(h.easy) ? `<li><span>${brk ? 'Friction' : 'Two minutes'}</span>${esc(h.easy)}</li>` : ''}</ul>` : ''}
      <div class="month" role="group" aria-label="The last four weeks">${days.slice(0, 7).map(d => `<span class="mhead">${parse(d).toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>`).join('')}${days.map(d => { const o = doneOn(h.id, d), r = !dueOn(h, d); return `<button class="mday${o ? ' on' : ''}${r ? ' rest' : ''}${d === t ? ' now' : ''}" data-act="habit" data-id="${h.id}" data-day="${d}" aria-label="${esc(h.name)}, ${fmt(d)}${r ? ', rest day' : ''}" aria-pressed="${o}" title="${fmt(d)}${r ? ' (rest day)' : ''}"></button>`; }).join('')}</div>
      <div class="row hfoot"><span class="faint">${plural(v, 'vote')} for who you’re becoming</span><button class="small${open ? ' primary' : ''} shrink" data-act="habit-open" data-id="${h.id}" aria-expanded="${open}">${open ? 'Done' : 'Shape it'}</button></div>
      ${miss ? `<p class="warn" style="font-size:13px;margin:8px 0 0">Missed ${whenMissed(miss)}. Never miss twice: ${filled(h.easy) && !brk ? `just do the two-minute version (${esc(h.easy)}).` : 'today puts you back on track.'}</p>` : ''}
      ${open ? habitShape(h) : ''}
    </div>`;
  }
  function habitShape(h) {
    const brk = h.kind === 'break';
    const field = k => `<input type="text" data-bind="habitf:${h.id}:${k}" data-change="refresh" value="${esc(h[k])}" placeholder="${esc(hint(h, k))}" aria-label="${k}">`;
    return `<div class="shape">
      <label>Which days?</label>${dayPicker(h)}
      <p class="faint" style="margin:6px 0 0">${brk ? 'Usually every day. Pick fewer if it only bites on certain days.' : 'Rest days don’t count as missed, and don’t break your run. Doing it on a rest day still counts.'}</p>
      <label>Who is this making you?</label>${field('identity')}
      ${LAWS[brk ? 'break' : 'build'].map(([k, title, help], i) => `<div class="law"><div class="law-n">${i + 1}</div><div style="min-width:0"><div class="law-t">${title}</div><div class="faint">${help}</div>${field(k)}</div></div>`).join('')}
      <label>Name, and the side of you it builds</label>
      <div class="row"><input type="text" data-bind="habitf:${h.id}:name" data-change="refresh" value="${esc(h.name)}" aria-label="Habit name" style="flex:2 1 180px"><select data-change="habit-fn" data-id="${h.id}" aria-label="Which side of you it builds">${Object.entries(FN).map(([k, f]) => opt(k, f.name, h.fn)).join('')}</select><select data-change="habit-kind" data-id="${h.id}" aria-label="Building or breaking">${opt('build', 'Building', h.kind)}${opt('break', 'Breaking', h.kind)}</select></div>
      <div class="row" style="margin-top:12px;justify-content:space-between"><span class="faint">Saves as you type.</span><button class="small danger shrink" data-act="del" data-coll="habits" data-id="${h.id}" data-confirm="Delete this habit and its history?">Delete habit</button></div>
    </div>`;
  }
  const LAWCARDS = [
    ['Make it obvious', 'Make it invisible', 'Say exactly when and where: “I will pray at 7am in the kitchen.” Or stack it: “After I make my coffee, I will pray.” Keep good cues in sight, and bad ones out of it.', 'Go to the ant, O sluggard, and consider her ways, and learn wisdom.', 'Proverbs 6:6'],
    ['Make it attractive', 'Make it unattractive', 'Pair it with something you want, and spend time with people for whom it’s normal. For a bad habit, spell out what it really costs you.', 'Delight in the Lord, and he will give thee the requests of thy heart.', 'Psalm 36:4 (37:4)'],
    ['Make it easy', 'Make it difficult', 'Shrink it to two minutes, so it’s easier to start than to skip. Take friction away from good habits, and add it to bad ones.', 'He that is faithful in that which is least, is faithful also in that which is greater.', 'Luke 16:10'],
    ['Make it satisfying', 'Make it unsatisfying', 'What’s rewarded gets repeated. Give yourself something good straight away, and tick it here. For a bad habit, find someone to answer to.', 'And in doing good, let us not fail. For in due time we shall reap, not failing.', 'Galatians 6:9']
  ];
  const MARKS = [['good', '+', 'Good for who I want to be'], ['neutral', '=', 'Neither'], ['bad', '−', 'Bad for who I want to be']];
  PAGES.habits = () => {
    const first = Object.keys(S.habitLog).filter(k => S.habitLog[k].length).sort()[0];
    const day = first ? Math.min(365, daysBetween(first, today()) + 1) : 0;
    const total = Object.values(S.habitLog).reduce((n, a) => n + a.filter(id => S.habits.some(h => h.id === id)).length, 0);
    const sc = S.scorecard, count = m => sc.filter(x => x.mark === m).length;
    return `<div class="page-art">${A.vine()}</div>
      <h1>Habits</h1>
      <p class="sub">“For who hath despised little days?” Zacharias 4:10. Built on James Clear’s <i>Atomic Habits</i>: tiny changes, kept every day, add up to a different life.</p>
      <div class="card glow"><div class="compound-wrap">${compoundSVG(day)}<div style="flex:1 1 260px;min-width:0">
        <h2 style="margin-bottom:6px">1% better every day</h2>
        <p class="muted">Get 1% better each day for a year and you end up about 37 times better. The catch is that for weeks it looks like nothing’s happening. What you expect runs ahead of what you see, and that gap is where most people give up. Keep going: it’s building underneath.</p>
        ${scripture('For the earth of itself bringeth forth fruit, first the blade, then the ear, afterwards the full corn in the ear.', 'Mark 4:28')}
        <p class="faint" style="margin:0">${total ? `Every tick is a vote for who you’re becoming. You’ve cast ${total}.` : 'Every tick is a vote for who you’re becoming. Cast your first one today.'}</p>
      </div></div></div>
      <div class="habit-grid">${S.habits.map(habitCard).join('') || `<div class="card">${empty('No habits yet. Add one below.')}</div>`}</div>
      <div class="card"><h2>${icon('plus')} Add a habit</h2>
        <form data-form="habit">
          <div class="row"><select name="kind" aria-label="Building or breaking">${opt('build', 'Build a good habit', 'build')}${opt('break', 'Break a bad one', '')}</select><input type="text" name="name" placeholder="The habit, like “Walk at lunch”" aria-label="Habit" style="flex:2 1 220px"><select name="fn" aria-label="Which side of you it builds">${Object.entries(FN).map(([k, f]) => opt(k, f.name, 'S')).join('')}</select></div>
          <label>Which days?</label><div class="dpick" role="group" aria-label="Which days">${WEEK.map(n => `<label class="dp"><input type="checkbox" name="days" value="${n}" checked aria-label="${DAYNAME[n]}"><span aria-hidden="true">${DAYNAME[n][0]}</span></label>`).join('')}</div>
          <label>Who will it make you? (optional)</label><input type="text" name="identity" placeholder="I’m someone who…" aria-label="Who it will make you">
          <div class="row" style="margin-top:12px"><button class="primary shrink">${icon('plus')} Add habit</button><span class="faint">Then shape it with the four laws.</span></div><div class="err"></div>
        </form>
        <p class="faint" style="margin:12px 0 0">Start with who you want to become, not what you want to get. And start small: a habit has to exist before it can be improved.</p>
      </div>
      ${orn()}
      <h2>${icon('book')} How habits work</h2>
      <div class="guide">Every habit runs on the same loop. A <b>cue</b> sets it off, a <b>craving</b> makes you want it, you <b>respond</b> by doing it, and the <b>reward</b> teaches your brain to do it again. Clear turns the loop into four laws. To build a habit, make it obvious, attractive, easy and satisfying. To break one, turn each law round.</div>
      <div class="laws">${LAWCARDS.map(([t, inv, tip, v, r], i) => `<div class="card law-card"><div class="big-n">${i + 1}</div><h2 style="margin:6px 0 2px">${t}</h2><div class="inv">To break a habit: ${inv.toLowerCase()}</div><p class="muted" style="font-size:14px">${tip}</p>${scripture(v, r)}</div>`).join('')}</div>
      <div class="grid-3">
        <div class="card"><h2>Never miss twice</h2><p class="muted" style="font-size:14px">Missing once is an accident. Missing twice is the start of a new habit. On a bad day, do the two-minute version: it keeps the chain alive.</p>${scripture('For a just man shall fall seven times and shall rise again.', 'Proverbs 24:16')}</div>
        <div class="card"><h2>Who you’re becoming</h2><p class="muted" style="font-size:14px">The deepest change isn’t what you do, it’s who you believe you are. Each habit you keep is proof. That’s the Gospel’s pattern too: put off the old man, put on the new.</p>${scripture('And put on the new man, who according to God is created in justice and holiness of truth.', 'Ephesians 4:24')}</div>
        <div class="card"><h2>Breaking a bad one</h2><p class="muted" style="font-size:14px">Willpower runs out; your surroundings don’t. The easiest temptation to resist is the one you never see, so change the room, not just your mind. And don’t fight it alone.</p>${scripture('God is faithful, who will not suffer you to be tempted above that which you are able: but will make also with temptation issue, that you may be able to bear it.', '1 Corinthians 10:13')}</div>
      </div>
      <div class="card"><h2>${icon('tasks')} Habits scorecard</h2>
        <p class="muted">Clear’s first step. Write down what you actually do on a normal day, in order, from waking up. Mark each one: + good for who you want to be, − bad, = neither. Don’t change anything yet. Just notice.</p>
        ${sc.length ? `<ol class="score">${sc.map(x => `<li><span class="grow">${esc(x.text)}</span><span class="marks">${MARKS.map(([m, sym, lab]) => `<button class="mark ${m}${x.mark === m ? ' on' : ''}" data-act="score-mark" data-id="${x.id}" data-m="${m}" aria-pressed="${x.mark === m}" aria-label="${lab}" title="${lab}">${sym}</button>`).join('')}</span><button class="small ghost shrink" data-act="del" data-coll="scorecard" data-id="${x.id}" aria-label="Remove">${icon('x')}</button></li>`).join('')}</ol>
          <p class="faint" style="margin:10px 0 0">${count('good')} good · ${count('neutral')} neither · ${count('bad')} bad. The bad ones are where a new habit can go instead.</p>` : ''}
        <form data-form="score" class="row" style="margin-top:12px"><input type="text" name="text" placeholder="${sc.length ? 'Then…' : 'Wake up, check my phone in bed'}" aria-label="Something you do in a normal day"><button class="primary">${icon('plus')} Add</button></form><div class="err"></div>
      </div>`;
  };

  // GOALS
  const KIND = { self: 'For God and my true self', persona: 'To be seen (Persona)', unsure: 'Not sure yet' };
  PAGES.goals = () => {
    const active = S.goals.filter(g => !g.doneAt), achieved = S.goals.filter(g => g.doneAt);
    return `<h1>Goals</h1>
      <p class="sub">“Take heed that you do not your justice before men, to be seen by them.” Matthew 6:1</p>
      <div class="guide"><b>Persona or true self?</b> Jung’s <i>persona</i> is the mask we wear for other people. It’s useful, but it isn’t who we are, and Jesus warns against doing good to be seen. For each goal, ask: would I still want this if only God ever knew?</div>
      <div class="card"><h2>${icon('plus')} New goal</h2>
        <form data-form="goal"><div class="row"><input type="text" name="title" placeholder="The goal" aria-label="Goal" style="flex:3 1 220px"><select name="kind" aria-label="Who is it for">${Object.entries(KIND).map(([k, v]) => opt(k, v, 'unsure')).join('')}</select></div>
        <label>Why does it matter? (optional)</label><textarea name="why" style="min-height:56px"></textarea>
        <div class="row" style="margin-top:10px"><button class="primary shrink">Add goal</button></div><div class="err"></div></form></div>
      <div class="grid">${active.map(goalCard).join('') || `<div class="card">${empty('No goals yet.')}</div>`}</div>
      ${achieved.length ? `<details><summary>Achieved · ${achieved.length}</summary><div class="card"><ul class="list">${achieved.map(g => `<li><span class="grow">${esc(g.title)}<span class="tag accent">${KIND[g.kind]}</span></span><span class="faint">${fmt(g.doneAt)}</span><button class="small ghost" data-act="del" data-coll="goals" data-id="${g.id}" data-confirm="Delete this goal?" aria-label="Delete">${icon('x')}</button></li>`).join('')}</ul></div></details>` : ''}
      <p class="faint">Goals are where you’re going; habits are how you get there. <a href="#habits">Your habits</a></p>`;
  };
  function goalCard(g) {
    const steps = g.steps || [], pct = steps.length ? Math.round(steps.filter(s => s.done).length / steps.length * 100) : 0;
    return `<div class="card">
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><h2 style="margin:0;flex:1">${esc(g.title)}</h2><span class="tag ${g.kind === 'self' ? 'accent' : g.kind === 'persona' ? 'warn' : ''} shrink">${KIND[g.kind]}</span></div>
      ${g.why ? `<p class="muted" style="margin-top:8px">${nl(g.why)}</p>` : ''}
      ${g.kind === 'persona' ? '<p class="faint">Is there a version of this that’s for God, not just for show?</p>' : g.kind === 'unsure' ? '<p class="faint">Would you still want this if only God ever knew?</p>' : ''}
      <div class="bar"><span style="width:${pct}%"></span></div><div class="faint" style="margin-top:4px">${steps.length ? `${pct}% of steps done` : 'Add steps to track progress'}</div>
      <ul class="list" style="margin-top:6px">${steps.map(s => `<li><button class="check${s.done ? ' done' : ''}" data-act="step" data-goal="${g.id}" data-id="${s.id}" aria-label="Toggle step">${tick}</button><span class="grow ${s.done ? 'done-text' : ''}">${esc(s.t)}</span><button class="small ghost" data-act="step-del" data-goal="${g.id}" data-id="${s.id}" aria-label="Delete step">${icon('x')}</button></li>`).join('')}</ul>
      <form data-form="step" data-goal="${g.id}" class="row" style="margin-top:8px"><input type="text" name="t" placeholder="Next step" aria-label="New step"><button class="small" aria-label="Add step">${icon('plus')}</button></form>
      <div class="row" style="margin-top:12px"><button class="small shrink" data-act="goal-done" data-id="${g.id}">${icon('check')} Achieved</button><button class="small ghost shrink" data-act="del" data-coll="goals" data-id="${g.id}" data-confirm="Delete this goal?">Delete</button></div>
    </div>`;
  }

  // HEALTH
  const WORKOUTS = ['Gym', 'Five-a-side', 'Run', 'Walk', 'Bike', 'Swim', 'Other'];
  function weeksChart() {
    const t = today(), mon = addDays(t, -((parse(t).getDay() + 6) % 7));
    const weeks = [...Array(8)].map((_, i) => { const s = addDays(mon, (i - 7) * 7), e = addDays(s, 6); return { s, n: S.health.workouts.filter(x => x.date >= s && x.date <= e).length }; });
    const W = 420, H = 170, B = 26, T = 18, bw = 30, gap = (W - 8 * bw) / 8, max = Math.max(3, ...weeks.map(w => w.n));
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Workouts a week, last eight weeks: ${weeks.map(w => w.n).join(', ')}">
      <defs><linearGradient id="wkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6f3ea"/><stop offset="1" stop-color="#1b8f8a"/></linearGradient></defs>
      <path d="M0 ${H - B} H${W}" stroke="rgba(255,255,255,.1)"/>
      ${weeks.map((w, i) => { const x = gap / 2 + i * (bw + gap), h = w.n / max * (H - B - T), y = H - B - h, now = i === 7; return `${w.n ? `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="7" fill="url(#wkb)" opacity="${now ? 1 : .7}"/><text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" font-size="11" fill="#e3f0ec" text-anchor="middle">${w.n}</text>` : `<rect x="${x.toFixed(1)}" y="${H - B - 3}" width="${bw}" height="3" rx="1.5" fill="rgba(69,214,203,.25)"/>`}<text x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" font-size="10" fill="${now ? '#a6f3ea' : '#7d9792'}" text-anchor="middle">${now ? 'This wk' : fmt(w.s, { day: 'numeric', month: 'short' })}</text>`; }).join('')}
    </svg>`;
  }
  PAGES.health = () => {
    const w = [...S.health.workouts].sort((a, b) => b.date.localeCompare(a.date));
    const month = today().slice(0, 7), fives = w.filter(x => x.type === 'Five-a-side' && x.date.startsWith(month)).length;
    const mins = w.filter(x => inLast7(x.date)).reduce((a, x) => a + (x.mins || 0), 0);
    return `<h1>Health</h1>
      <p class="sub">“Know you not, that your members are the temple of the Holy Ghost?” 1 Corinthians 6:19</p>
      <div class="grid-3 stats">
        <div class="card"><div class="faint">Workouts, last 7 days</div><div class="stat">${w.filter(x => inLast7(x.date)).length}</div></div>
        <div class="card"><div class="faint">Minutes, last 7 days</div><div class="stat">${mins}</div></div>
        <div class="card"><div class="faint">Five-a-side this month</div><div class="stat">${fives}</div></div>
      </div>
      <div class="grid">
        <div class="card"><h2>${icon('health')} Log a workout</h2>
          <form data-form="workout"><div class="row"><select name="type" aria-label="Type">${WORKOUTS.map(x => opt(x, x, 'Gym')).join('')}</select><input type="number" name="mins" min="0" placeholder="Minutes" aria-label="Minutes"><input type="date" name="date" value="${today()}" aria-label="Date"></div>
          <div class="row" style="margin-top:10px"><input type="text" name="note" placeholder="Note (optional)" aria-label="Note"><button class="primary">${icon('plus')} Log</button></div><div class="err"></div></form>
          <h3>Recent</h3>${w.length ? `<ul class="list">${w.slice(0, 8).map(x => `<li><span class="grow">${esc(x.type)}${x.mins ? ` <span class="faint">· ${x.mins} min</span>` : ''}${x.note ? `<div class="faint">${esc(x.note)}</div>` : ''}</span><span class="faint">${fmt(x.date)}</span><button class="small ghost" data-act="del" data-coll="health.workouts" data-id="${x.id}" aria-label="Delete">${icon('x')}</button></li>`).join('')}</ul>` : empty('No workouts yet.')}
        </div>
        <div class="card"><h2>${icon('goals')} The last eight weeks</h2>${weeksChart()}
          <p class="faint" style="margin:10px 0 0">Workouts a week. Training is a habit too: give it a time and a place on the <a href="#habits">Habits</a> page.</p></div>
      </div>`;
  };

  // CALENDAR
  const KINDS = ['Birthday', 'Anniversary', 'Appointment', 'Deadline', 'Event', 'Other'];
  function nextDate(x) {
    if (!x.yearly) return x.date;
    const t = today(), d = parse(x.date);
    let n = new Date(parse(t).getFullYear(), d.getMonth(), d.getDate());
    if (iso(n) < t) n = new Date(n.getFullYear() + 1, d.getMonth(), d.getDate());
    return iso(n);
  }
  PAGES.calendar = () => {
    const t = today(), all = S.dates.map(x => ({ ...x, next: nextDate(x) })).sort((a, b) => a.next.localeCompare(b.next));
    const up = all.filter(x => x.next >= t), past = all.filter(x => x.next < t).reverse();
    const row = x => `<li><span class="grow">${esc(x.title)}<span class="tag">${esc(x.kind)}</span>${x.yearly ? '<span class="tag">every year</span>' : ''}</span><span class="faint">${fmt(x.next)} · ${away(daysBetween(t, x.next))}</span><button class="small ghost" data-act="del" data-coll="dates" data-id="${x.id}" aria-label="Delete">${icon('x')}</button></li>`;
    return `<h1>Calendar</h1><p class="sub">Your own dates, plus Christmas and Easter. Add birthdays once and tick “every year”.</p>
      <div class="card"><form data-form="date" class="row"><input type="text" name="title" placeholder="What is it?" aria-label="Title" style="flex:3 1 200px"><input type="date" name="date" aria-label="Date"><select name="kind" aria-label="Kind">${KINDS.map(k => opt(k, k, 'Birthday')).join('')}</select><label class="shrink" style="display:flex;gap:6px;align-items:center;margin:0;color:var(--text)"><input type="checkbox" name="yearly" style="width:auto;accent-color:#45d6cb"> Every year</label><button class="primary">${icon('plus')} Add</button></form><div class="err"></div></div>
      <div class="grid">
        <div class="card"><h2>${icon('calendar')} Your dates</h2>${up.length ? `<ul class="list">${up.map(row).join('')}</ul>` : empty('Nothing yet.')}${past.length ? `<details><summary>Past · ${past.length}</summary><ul class="list">${past.map(row).join('')}</ul></details>` : ''}</div>
        <div class="card"><h2>${icon('star')} The big days</h2><ul class="list">${F.bigDays(t, 400).map(b => `<li><span class="grow"><span class="lit-dot"></span>${esc(b.name)}</span><span class="faint shrink">${fmt(b.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${away(daysBetween(t, b.date))}</span></li>`).join('')}</ul></div>
      </div>`;
  };

  // JOURNAL
  PAGES.journal = () => {
    const q = ui.noteQuery.toLowerCase();
    const list = [...S.notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).filter(n => !q || (n.title + ' ' + n.body).toLowerCase().includes(q));
    const n = S.notes.find(x => x.id === ui.noteId);
    return `<h1>Journal</h1><p class="sub">Thoughts, ideas, things to remember. It saves as you type.</p>
      <div class="journal-grid">
        <div class="card"><div class="row" style="margin-bottom:10px"><input type="search" id="noteSearch" value="${esc(ui.noteQuery)}" placeholder="Search" aria-label="Search journal"><button class="primary shrink" data-act="note-new">${icon('plus')} New</button></div>
          ${list.length ? `<ul class="list">${list.map(x => `<li><button class="ghost" style="text-align:left;flex:1;display:block;padding:6px 8px;${x.id === ui.noteId ? 'color:var(--accent-2);background:var(--accent-soft)' : ''}" data-act="note-open" data-id="${x.id}">${esc(x.title || 'Untitled')}<div class="faint">${fmt(x.updated)}</div></button></li>`).join('')}</ul>` : empty(q ? 'No matches.' : 'Your first entry is one click away.')}</div>
        <div class="card">${n ? `<input type="text" data-bind="note:${n.id}:title" value="${esc(n.title)}" placeholder="Title" aria-label="Title" style="font:500 22px var(--serif);border:0;background:transparent;padding:4px 0;box-shadow:none">
          <textarea data-bind="note:${n.id}:body" placeholder="Write anything" aria-label="Entry" style="min-height:360px;margin-top:8px;font:16px/1.7 var(--serif)">${esc(n.body)}</textarea>
          <div class="row" style="margin-top:10px"><span class="faint">Saved</span><button class="small danger shrink" data-act="del" data-coll="notes" data-id="${n.id}" data-confirm="Delete this entry?">Delete</button></div>` : empty('Pick an entry, or start a new one.')}</div>
      </div>`;
  };

  // INNER LIFE (version 6)
  // Getting to know yourself honestly and bringing all of it to God. The Bible first; Jung as psychology only.
  const INNER = { start: 'Overview', work: 'Work it through', shadow: 'Shadow', voices: 'Inner voices', masks: 'Masks', forgive: 'Forgiving', story: 'My story' };
  const INNER_SKY = 'linear-gradient(165deg,#05191e 0%,#0c3a41 55%,#04141a 100%)';
  const NOT_THERAPY = 'These are tools for reflection, not therapy. If something heavy comes up, talk to your GP or someone you trust. Samaritans are on 116 123, free, any time.';
  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  // The shadow form asks different questions for what wound him up and what he admired.
  const SHADOW_Q = {
    irritation: { qualities: 'The quality in them that got to you', ph: 'arrogance, showing off', inme: 'Where is this in you, even a little?', gift: 'What could this energy become, with God’s help?' },
    admiration: { qualities: 'The quality you admired', ph: 'initiative, patience, courage', inme: 'Where is a seed of this in you already, even a small one?', gift: 'One small way to grow it in yourself, with God’s help' }
  };
  function shadowQuestions(form, kind) {
    const q = SHADOW_Q[kind] || SHADOW_Q.irritation;
    form.querySelectorAll('[data-q]').forEach(l => { l.textContent = q[l.dataset.q]; });
    form.elements.qualities.placeholder = q.ph;
  }

  // Work it through: nine steps from what happened to what God says.
  const WFEEL = ['Angry', 'Hurt', 'Ashamed', 'Guilty', 'Afraid', 'Anxious', 'Jealous', 'Rejected', 'Lonely', 'Small', 'Sad', 'Proud'];
  // Douay-Rheims, word for word (an excerpt where the verse runs on). Psalms in Douay-Rheims numbering.
  const VV = {
    eph426: ['Be angry, and sin not. Let not the sun go down upon your anger.', 'Ephesians 4:26'],
    jas119: ['Let every man be swift to hear, but slow to speak, and slow to anger. For the anger of man worketh not the justice of God.', 'James 1:19–20'],
    ps3319: ['The Lord is nigh unto them that are of a contrite heart: and he will save the humble of spirit.', 'Psalm 33:19 (34:18)'],
    mt1128: ['Come to me, all you that labour, and are burdened, and I will refresh you.', 'Matthew 11:28'],
    rom81: ['There is now therefore no condemnation to them that are in Christ Jesus, who walk not according to the flesh.', 'Romans 8:1'],
    jn19: ['If we confess our sins, he is faithful and just, to forgive us our sins, and to cleanse us from all iniquity.', '1 John 1:9'],
    ps5012: ['Create a clean heart in me, O God: and renew a right spirit within my bowels.', 'Psalm 50:12 (51:10)'],
    is4110: ['Fear not, for I am with thee: turn not aside, for I am thy God: I have strengthened thee, and have helped thee, and the right hand of my just one hath upheld thee.', 'Isaiah 41:10'],
    jn418: ['Fear is not in charity: but perfect charity casteth out fear…', '1 John 4:18'],
    phil46: ['Be nothing solicitous; but in every thing, by prayer and supplication, with thanksgiving, let your petitions be made known to God. And the peace of God, which surpasseth all understanding, keep your hearts and minds in Christ Jesus.', 'Philippians 4:6–7'],
    ps5423: ['Cast thy care upon the Lord, and he shall sustain thee.', 'Psalm 54:23 (55:22)'],
    gal64: ['But let every one prove his own work, and so he shall have glory in himself only, and not in another.', 'Galatians 6:4'],
    co134: ['Charity is patient, is kind: charity envieth not, dealeth not perversely; is not puffed up.', '1 Corinthians 13:4'],
    ps2610: ['For my father and my mother have left me: but the Lord hath taken me up.', 'Psalm 26:10 (27:10)'],
    is431: ['Fear not, for I have redeemed thee, and called thee by thy name: thou art mine.', 'Isaiah 43:1'],
    heb135: ['…for he hath said: I will not leave thee, neither will I forsake thee.', 'Hebrews 13:5'],
    co129: ['My grace is sufficient for thee; for power is made perfect in infirmity.', '2 Corinthians 12:9'],
    ps416: ['Why art thou sad, O my soul? and why dost thou trouble me? Hope in God, for I will still give praise to him…', 'Psalm 41:6 (42:5)'],
    pr1618: ['Pride goeth before destruction: and the spirit is lifted up before a fall.', 'Proverbs 16:18'],
    mt61: ['Take heed that you do not your justice before men, to be seen by them.', 'Matthew 6:1'],
    jn832: ['And you shall know the truth, and the truth shall make you free.', 'John 8:32']
  };
  const FEEL_V = { Angry: ['eph426', 'jas119'], Hurt: ['ps3319', 'mt1128'], Ashamed: ['rom81', 'jn19'], Guilty: ['jn19', 'ps5012'], Afraid: ['is4110', 'jn418'], Anxious: ['phil46', 'ps5423'], Jealous: ['gal64', 'co134'], Rejected: ['ps2610', 'is431'], Lonely: ['heb135', 'is4110'], Small: ['co129', 'is431'], Sad: ['ps416', 'ps3319'], Proud: ['pr1618', 'mt61'] };
  const versesFor = feels => { const k = [...new Set(feels.flatMap(f => FEEL_V[f] || []))]; return (k.length ? k : ['jn832', 'mt1128']).slice(0, 4).map(x => VV[x]); };
  const WSTEPS = [
    ['what', 'What happened', 'Say it the way a camera would have seen it: what was said and done. Leave out what you made of it for now.', 'Keeping the facts apart from the story you told yourself about them is half the work.'],
    ['feel', 'What you felt', 'Pick the feelings, then notice where you felt it in your body.', 'Feelings aren’t sins; what we do with them can be. “Be angry, and sin not” (Ephesians 4:26). Naming them honestly loosens their grip.'],
    ['before', 'When have you felt this before?', 'Go back as far as you can. When’s the first time you remember feeling exactly this?', 'Jung noticed that when a reaction is bigger than what caused it, something old has been touched. He called these knots of feeling <i>complexes</i>. They often carry the feeling of the first time.'],
    ['voice', 'What it told you about yourself', 'Finish the sentence: “This shows I’m…” or “People always…”.', 'Jung found that a complex behaves like a separate little personality, with its own voice and its own story. Hearing the story is how you stop obeying it.'],
    ['true', 'Is it true?', 'What’s actually true here? What would you say to a mate who said this about himself?', '“And you shall know the truth, and the truth shall make you free” (John 8:32).'],
    ['god', 'What God says', 'Read these slowly. Which one speaks to this? Write down what it says to you, or another verse you know.', 'Test every voice in your head against Scripture. The one that condemns you isn’t God’s: “There is now therefore no condemnation to them that are in Christ Jesus” (Romans 8:1).'],
    ['shadow', 'Any of it in you?', 'Is there anything here you do yourself, or would rather not admit? Anything that’s yours to own?', 'Owning your part isn’t taking the blame for everything. It’s just being honest, the beam before the mote (Matthew 7:3).'],
    ['prayer', 'Bring it to God', 'Tell him all of it, in your own words: what happened, how it felt, what’s yours to own, what you need.', '“Cast thy care upon the Lord, and he shall sustain thee” (Psalm 54:23 (55:22)).'],
    ['step', 'One small step', 'What’s one thing you’ll do? Say something, put something right, let something go, or pray about it again tomorrow.', '“But be ye doers of the word, and not hearers only, deceiving your own selves” (James 1:22).']
  ];
  const wDone = (w, k) => k === 'feel' ? (w.feelings.length > 0 || filled(w.a.body)) : k === 'voice' ? (filled(w.a.voice) || !!voiceName(w.voiceId)) : filled(w.a[k]);
  const workProgress = w => WSTEPS.filter(([k]) => wDone(w, k)).length;
  const workTitle = w => w.title || (w.a.what || '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 7).join(' ') || 'Untitled';
  const newWorking = what => ({ id: uid(), date: today(), title: '', feelings: [], strength: 3, voiceId: '', a: { what: what || '' }, created: today(), createdAt: Date.now(), updated: today() });

  // Inner voices: Jung's complexes, named, understood and answered. Stored in S.patterns (their old name).
  const VOICE_IDEAS = ['The critic', 'Not good enough', 'The people-pleaser', 'Has to win', 'The quitter', 'The angry one', 'Nobody cares'];
  const VFIELDS = [
    ['says', 'What it says', '“You’ll mess this up like you always do.”', ''],
    ['signs', 'How it shows up', 'What do you do, or feel, when it’s in charge?', ''],
    ['triggers', 'What sets it off', 'Situations, people, times of day', ''],
    ['began', 'Where it started', 'When did you first hear it? Whose voice does it sound like?', 'A lot of these voices were learned young, from something said to us or something we decided about ourselves.'],
    ['protects', 'What it’s trying to protect you from', 'Being laughed at? Failing? Being left out?', 'Many inner voices started out trying to keep you safe. Seeing what one is guarding makes it easier to stop obeying it.'],
    ['truth', 'What God says back', 'A verse that answers it. Learn it by heart.', 'Isaiah 43:1, 2 Corinthians 12:9 and Romans 8:1 answer a lot of them.']
  ];
  const newVoice = o => Object.assign({ id: uid(), name: '', says: '', signs: '', triggers: '', began: '', protects: '', truth: '', created: today(), talks: [] }, o);
  const voiceName = id => { const v = id && S.patterns.find(p => p.id === id); return v ? (v.name || 'Unnamed') : ''; };
  const voiceCount = id => S.workings.filter(w => w.voiceId === id).length;
  const unquote = s => String(s || '').trim().replace(/^[“"‘']+|[”"’']+$/g, '');

  // Masks, forgiving and your story.
  const MASK_PLACES = ['Work', 'Family', 'Mates', 'Football', 'Church', 'Online'];
  const MFIELDS = [['show', 'How I come across here', 'Confident, always up for a laugh'], ['hide', 'What I keep hidden here', ''], ['cost', 'What it costs me, or what I’m protecting', ''], ['true', 'What being more myself here would look like', '']];
  const newMask = place => ({ id: uid(), place: String(place).trim().slice(0, 40), show: '', hide: '', cost: '', true: '', created: today() });
  const STAGES = {
    them: ['Honest about what it did to me', 'Given it to God', 'Chosen to forgive, even before I feel it', 'Praying for them', 'Able to wish them well'],
    me: ['Owned it, no excuses', 'Confessed it to God', 'Worked out how to put it right', 'Done what I can to put it right']
  };
  const STORY_KIND = { good: 'A good one', hard: 'A hard one', turn: 'A turning point' };
  const STORY_IDEAS = ['My first memory', 'Growing up at home', 'School', 'A loss', 'A time I was let down', 'A time I let someone down', 'When faith became my own', 'Something I’m proud of'];

  PAGES.inner = (sub, id) => {
    if (sub === 'patterns') sub = 'voices';
    const tab = INNER[sub] ? sub : 'start';
    const tabs = `<div class="tabs scroll">${Object.entries(INNER).map(([k, v]) => `<a class="btn${k === tab ? ' on' : ''}" href="#inner/${k}"${k === tab ? ' aria-current="page"' : ''}>${v}</a>`).join('')}<a class="btn" href="#dreams">Dreams ${icon('right')}</a></div>`;
    const head = tab === 'start' ? innerHero() : `<div class="page-art">${A.labyrinth()}</div><h1>Inner life</h1><p class="sub">Getting to know yourself honestly, in the light of the Bible, and bringing all of it to God.</p>`;
    return `${head}${tabs}${INNER_TABS[tab](id)}<p class="faint" style="margin-top:22px">${NOT_THERAPY}</p>`;
  };
  function innerHero() {
    return `<section class="hero inner-hero" style="--sky:${INNER_SKY}">${stars(40)}${A.labyrinth()}
      <h1>Inner life</h1>
      <div class="greet">Getting to know yourself honestly, in the light of the Bible, and bringing all of it to God. Jung is used here as psychology, not as faith.</div>
      <blockquote class="verse"><q>And the Lord God called Adam, and said to him: Where art thou?</q><cite>Genesis 3:9 · Douay-Rheims</cite></blockquote>
      <p class="faint" style="position:relative;margin:12px 0 0;max-width:56ch">God knew where Adam was. The question was for Adam.</p>
    </section>`;
  }
  const entryList = (items, title, body, path) => items.length ? `<div class="card"><h2>Past entries · ${items.length}</h2>${[...items].sort((a, b) => b.date.localeCompare(a.date)).map(x => `<div class="entry"><details><summary>${title(x)}</summary><div style="margin-top:8px">${body(x)}</div><button class="small danger" style="margin-top:10px" data-act="del" data-coll="${path}" data-id="${x.id}" data-confirm="Delete this entry?">Delete</button></details></div>`).join('')}</div>` : '';
  const field = (label, val) => filled(val) ? `<h3>${label}</h3><div class="pre muted">${esc(val)}</div>` : '';
  const scripture = (text, ref) => `<p class="scripture">“${esc(text)}”<cite>${esc(ref)}</cite></p>`;
  const workStart = () => `<div class="card glow"><h2>${icon('path')} Something’s stirring?</h2>
      <p class="muted" style="margin-top:-6px">A row, a comment that stung, a temptation, a reaction far bigger than it should have been. Take it through, a step at a time.</p>
      <form data-form="work"><textarea name="what" placeholder="What happened? Just the facts for now." aria-label="What happened"></textarea><div class="err"></div>
      <div class="row" style="margin-top:10px"><button class="primary shrink">Start working through it</button></div></form></div>`;
  const workCard = w => {
    const p = workProgress(w), vn = voiceName(w.voiceId);
    return `<a class="dream-card" href="#inner/work/${w.id}">
      <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="flex:1;min-width:0"><div class="faint">${fmt(w.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div><div class="t">${esc(workTitle(w))}</div></div>${miniRing(p, WSTEPS.length)}</div>
      <div style="margin-top:8px">${vn ? `<span class="tag accent">${esc(vn)}</span>` : ''}${w.feelings.slice(0, 3).map(f => `<span class="tag">${esc(f)}</span>`).join('')}</div></a>`;
  };
  function comingBack() {
    const out = [], list = arr => arr.map(([k, n]) => `<b>${esc(k)}</b> (${n})`).join(', ');
    S.patterns.map(p => [p, voiceCount(p.id)]).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .forEach(([p, n]) => out.push(`<a href="#inner/voices/${p.id}">${esc(p.name || 'Unnamed')}</a> has come up ${n} times when you’ve worked something through.`));
    const fc = {}; S.workings.forEach(w => w.feelings.forEach(f => { fc[f] = (fc[f] || 0) + 1; }));
    const topF = Object.entries(fc).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([f, n]) => [f.toLowerCase(), n]);
    if (topF.length) out.push(`The feelings that keep coming: ${list(topF)}.`);
    const up = repeats(S.shadow.filter(x => x.kind !== 'admiration').map(x => x.qualities)).slice(0, 3);
    const ad = repeats(S.shadow.filter(x => x.kind === 'admiration').map(x => x.qualities)).slice(0, 3);
    if (up.length) out.push(`What keeps winding you up in other people: ${list(up)}. Is any of it in you?`);
    if (ad.length) out.push(`What you keep admiring in other people: ${list(ad)}. It may be something to grow in yourself.`);
    const dr = repeats(S.dreams.map(d => [d.symbols, d.people, d.places].join(','))).slice(0, 3);
    if (dr.length) out.push(`In your dreams: ${list(dr)}. <a href="#dreams/symbols">Your symbols</a>`);
    const fo = S.forgive.filter(x => x.stage < STAGES[x.kind].length).length;
    if (fo) out.push(`You’re still working on ${count(fo, 'thing', 'things')} in <a href="#inner/forgive">Forgiving</a>.`);
    return out;
  }
  const storyItem = x => `<div class="tl-item ${STORY_KIND[x.kind] ? x.kind : 'turn'}"><div class="tl-when">${esc(x.when || 'When?')} · ${STORY_KIND[x.kind] || STORY_KIND.turn}${filled(x.left) && filled(x.god) ? ' <span class="tag accent">Reflected on</span>' : ''}</div>
      <details><summary class="serif" style="font-size:18px;color:var(--text-strong)">${esc(x.title)}</summary>
        <label>What happened</label><textarea data-bind="story:${x.id}:what">${esc(x.what)}</textarea>
        <label>What it left in me</label><textarea data-bind="story:${x.id}:left" placeholder="A belief about myself, a fear, a strength, a voice I still hear…">${esc(x.left)}</textarea>
        <label>Where was God in it?</label><textarea data-bind="story:${x.id}:god" placeholder="Then, or looking back now">${esc(x.god)}</textarea>
        <div class="row" style="margin-top:8px"><input type="text" data-bind="story:${x.id}:when" value="${esc(x.when)}" placeholder="Year, or your age" aria-label="When" style="max-width:180px"><button class="small danger shrink" data-act="del" data-coll="story" data-id="${x.id}" data-confirm="Delete this moment?">Delete</button></div>
      </details></div>`;
  function forgiveItem(x) {
    const st = STAGES[x.kind], done = x.stage >= st.length, pr = x.prayed || [], prToday = pr.includes(today());
    return `<div class="entry"><details${done ? '' : ' open'}><summary>${esc(x.who || (x.kind === 'me' ? 'Something to put right' : 'Someone'))}${done ? ' <span class="tag accent">Done</span>' : ` <span class="faint">${x.stage} of ${st.length}</span>`}</summary>
      ${filled(x.what) ? `<div class="pre muted" style="margin:6px 0">${esc(x.what)}</div>` : ''}
      <div class="path">${st.map((s, i) => `<button class="${i < x.stage ? 'on' : ''}" data-act="forgive-stage" data-id="${x.id}" data-k="${i + 1}" aria-pressed="${i < x.stage}"><span class="d"></span><span>${s}</span></button>`).join('')}</div>
      ${x.kind === 'them' ? `<div class="row" style="margin-top:6px"><button class="small shrink${prToday ? ' on' : ''}" data-act="forgive-pray" data-id="${x.id}" aria-pressed="${prToday}">${icon('pray')} ${prToday ? 'Prayed for them today' : 'I’ve prayed for them today'}</button>${pr.length ? `<span class="faint">${count(pr.length, 'day', 'days')} of prayer for them</span>` : ''}</div>` : ''}
      <textarea data-bind="forgive:${x.id}:note" placeholder="Notes: what’s changed, what’s still hard…" style="min-height:56px;margin-top:8px">${esc(x.note)}</textarea>
      <button class="small danger" style="margin-top:8px" data-act="del" data-coll="forgive" data-id="${x.id}" data-confirm="Delete this?">Delete</button></details></div>`;
  }
  function workView(w) {
    const p = workProgress(w), a = w.a, b = k => `data-bind="work:${w.id}:${k}"`, done = p === WSTEPS.length;
    const body = k => {
      if (k === 'feel') return `<div class="chips">${WFEEL.map(f => `<button class="chip${w.feelings.includes(f) ? ' on' : ''}" data-act="work-feel" data-id="${w.id}" data-k="${f}" aria-pressed="${w.feelings.includes(f)}">${f}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><div><label>Where did you feel it in your body?</label><input type="text" ${b('body')} value="${esc(a.body)}" placeholder="Tight chest, hot face, knot in my stomach"></div>
        <div class="shrink"><label>How much did it take you over?</label><select data-change="work-strength" data-id="${w.id}" aria-label="How much it took you over">${[1, 2, 3, 4, 5].map(n => opt(String(n), `${n} of 5`, String(w.strength || 3))).join('')}</select></div></div>`;
      if (k === 'voice') return `<textarea ${b('voice')} placeholder="This shows I’m…">${esc(a.voice)}</textarea>
        <label>Is it one of your inner voices?</label>
        ${S.patterns.length ? `<div class="chips">${S.patterns.map(v => `<button class="chip${w.voiceId === v.id ? ' on' : ''}" data-act="work-voice" data-id="${w.id}" data-k="${v.id}" aria-pressed="${w.voiceId === v.id}">${esc(v.name || 'Unnamed')}</button>`).join('')}</div>` : ''}
        <form data-form="workvoice" data-id="${w.id}" class="row" style="margin-top:8px"><input type="text" name="name" maxlength="60" placeholder="${S.patterns.length ? 'Or name a new one' : 'Give it a name, like “the critic”'}" aria-label="Name a new inner voice"><button class="small shrink">Name it</button><div class="err" style="flex-basis:100%"></div></form>`;
      if (k === 'god') return `${versesFor(w.feelings).map(([t, r]) => scripture(t, r)).join('')}<textarea ${b('god')} placeholder="What’s God saying to you through it?">${esc(a.god)}</textarea>`;
      if (k === 'prayer') return `<textarea ${b('prayer')} placeholder="Lord…">${esc(a.prayer)}</textarea><div class="row" style="margin-top:8px"><button class="small shrink" data-act="work-pray" data-id="${w.id}">${icon('pray')} Keep it in My prayers</button></div>`;
      if (k === 'step') return `<textarea ${b('step')}>${esc(a.step)}</textarea><div class="row" style="margin-top:8px"><button class="small shrink" data-act="work-task" data-id="${w.id}">${icon('tasks')} Make it a task for today</button></div>`;
      return `<textarea ${b(k)}>${esc(a[k])}</textarea>`;
    };
    const step = ([k, t, q, hint], n) => `<div class="step"><span class="num${wDone(w, k) ? ' filled' : ''}">${n + 1}</span><span class="t">${t}</span><div class="body"><p class="muted" style="margin-top:2px">${q}</p>${body(k)}<p class="faint hint">${hint}</p></div></div>`;
    return `<a class="btn small ghost" href="#inner/work" style="margin-bottom:14px">${icon('left')} All of them</a>
      <div class="card glow dream-sheet">
        <div class="row" style="flex-wrap:nowrap;align-items:flex-start"><input type="text" class="dream-title" data-bind="work:${w.id}:title" value="${esc(w.title)}" placeholder="${esc(workTitle(w) === 'Untitled' ? 'Give it a title' : workTitle(w))}" aria-label="Title" style="flex:1">${miniRing(p, WSTEPS.length, 46)}</div>
        <p class="faint" style="margin:4px 0 0">${fmt(w.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${done ? 'Worked through' : `${p} of ${WSTEPS.length} steps done`} · it all saves as you type</p>
      </div>
      <div class="card">${WSTEPS.map(step).join('')}</div>
      ${done ? `<div class="card" style="text-align:center"><p class="serif" style="font-size:19px;color:var(--text-strong);margin:0">Worked through. Thanks be to God.</p><p class="faint" style="margin-bottom:0">Come back to it if it stirs again. Healing is often slow.</p></div>` : ''}
      <div class="row" style="margin-top:6px"><button class="small danger shrink" data-act="work-del" data-id="${w.id}">Delete this</button></div>`;
  }
  function voiceView(v) {
    if (ui.talkVoice !== v.id) { ui.talkVoice = v.id; ui.talkWho = 'it'; ui.talkFresh = false; }
    const talks = v.talks || [], cur = ui.talkFresh ? null : talks[talks.length - 1], past = talks.filter(t => t !== cur).reverse(), who = ui.talkWho, name = v.name || 'It';
    const linked = S.workings.filter(w => w.voiceId === v.id).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const lines = t => t.lines.map(l => `<div class="line ${l.who === 'me' ? 'me' : 'it'}"><div class="who">${l.who === 'me' ? 'Me' : esc(name)}</div><div class="pre">${esc(l.t)}</div></div>`).join('');
    return `<a class="btn small ghost" href="#inner/voices" style="margin-bottom:14px">${icon('left')} All voices</a>
      <div class="card glow dream-sheet">
        <input type="text" class="dream-title" data-bind="voice:${v.id}:name" value="${esc(v.name)}" placeholder="Give it a name" aria-label="Name" maxlength="60">
        <p class="faint" style="margin:4px 0 0">Named ${fmt(v.created, { day: 'numeric', month: 'long', year: 'numeric' })}${linked.length ? ` · came up ${linked.length === 1 ? 'once' : linked.length + ' times'} in Work it through` : ''}</p>
        <div class="grid" style="margin:12px 0 0">${VFIELDS.map(([k, l, ph, hint]) => `<div><label>${l}</label><textarea data-bind="voice:${v.id}:${k}" placeholder="${esc(ph)}">${esc(v[k])}</textarea>${hint ? `<p class="faint" style="margin:6px 0 0">${hint}</p>` : ''}</div>`).join('')}</div>
      </div>
      <div class="card glow"><h2>${icon('voice')} Talk to it</h2>
        <p class="muted" style="margin-top:-6px">Let it speak, and write down what it says. Then answer it as yourself, and let it answer back. Keep going until something shifts, then bring the whole thing to God.</p>
        <details><summary>How this works</summary><p class="faint">Jung called this <i>active imagination</i>: instead of arguing with a voice in your head, you give it a chair and have it out properly, on paper. You stay yourself the whole way through, with your own values; you don’t just do what it says. The psalmist does the same thing: “Why art thou sad, O my soul? and why dost thou trouble me? Hope in God” (Psalm 41:6 (42:5)). These voices are parts of you, not spirits. If one ever feels like it isn’t you, or tells you to hurt yourself or anyone else, stop, and talk to your GP or ring Samaritans on 116 123.</p></details>
        ${cur && cur.lines.length ? `<div class="talk">${lines(cur)}</div>` : `<p class="faint" style="margin:10px 0 0">${ui.talkFresh ? 'A fresh conversation.' : 'No conversation yet.'} Start by letting it have its say.</p>`}
        <form data-form="talk" data-id="${v.id}">
          <div class="tabs" style="margin:14px 0 8px"><button type="button" class="small${who === 'it' ? ' on' : ''}" data-act="talk-who" data-k="it" aria-pressed="${who === 'it'}">${esc(name)} says</button><button type="button" class="small${who === 'me' ? ' on' : ''}" data-act="talk-who" data-k="me" aria-pressed="${who === 'me'}">I answer</button></div>
          <textarea name="t" placeholder="${who === 'me' ? 'Answer it honestly, as yourself…' : 'Let it speak, in its own words…'}" aria-label="${who === 'me' ? 'What I say' : 'What it says'}"></textarea>
          <div class="err"></div>
          <div class="row" style="margin-top:10px"><button class="primary shrink">Add</button>${cur && cur.lines.length ? '<button type="button" class="small ghost shrink" data-act="talk-fresh">Start a new conversation</button>' : ''}</div>
        </form></div>
      ${linked.length ? `<div class="card"><h2>${icon('path')} When it came up</h2><ul class="list">${linked.map(w => `<li><a class="grow" href="#inner/work/${w.id}">${esc(workTitle(w))}<div class="faint">${fmt(w.date)}${w.feelings.length ? ` · ${esc(w.feelings.join(', ').toLowerCase())}` : ''}</div></a></li>`).join('')}</ul></div>` : ''}
      ${past.length ? `<div class="card"><h2>Earlier conversations · ${past.length}</h2>${past.map(t => `<div class="entry"><details><summary>${fmt(t.date)} <span class="faint">${esc(((t.lines[0] || {}).t || '').slice(0, 50))}</span></summary><div class="talk">${lines(t)}</div><button class="small danger" style="margin-top:8px" data-act="talk-del" data-id="${v.id}" data-k="${t.id}">Delete this conversation</button></details></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:6px"><button class="small danger shrink" data-act="voice-del" data-id="${v.id}">Delete this voice</button></div>`;
  }
  const INNER_TABS = {
    start: () => {
      const open = S.workings.filter(w => workProgress(w) < WSTEPS.length).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 3);
      const cb = comingBack(), dom = FN[S.settings.dominant] ? S.settings.dominant : '', opp = dom ? OPP[dom] : '';
      const nWork = S.workings.length, nDone = nWork - S.workings.filter(w => workProgress(w) < WSTEPS.length).length;
      const nOpen = S.forgive.filter(x => x.stage < STAGES[x.kind].length).length;
      const tiles = [
        ['#inner/work', 'path', 'Work it through', 'When something stirs you up, take it step by step, from what happened to what God says.', nWork ? `${nWork} so far · ${nDone} finished` : 'Not used yet'],
        ['#inner/voices', 'voice', 'Inner voices', 'Name the voices in your head, find out where they came from, and talk back.', S.patterns.length ? count(S.patterns.length, 'voice named', 'voices named') : 'None named yet'],
        ['#inner/shadow', 'eye', 'Shadow', 'What winds you up in other people, what you admire, and what it shows about you.', S.shadow.length ? count(S.shadow.length, 'entry', 'entries') : 'Nothing logged yet'],
        ['#inner/masks', 'mask', 'Masks', 'Who you are at work, with mates and online, and who you are with God.', S.masks.length ? count(S.masks.length, 'place', 'places') : 'Not started'],
        ['#inner/forgive', 'forgive', 'Forgiving', 'People you’re forgiving, and things you need to put right.', S.forgive.length ? `${nOpen} still in progress` : 'Nothing yet'],
        ['#inner/story', 'story', 'My story', 'The moments that made you, and where God was in them.', S.story.length ? count(S.story.length, 'moment', 'moments') : 'Not started'],
        ['#dreams', 'moon', 'Dreams', 'Write them down and work through them, Jung’s way.', S.dreams.length ? count(S.dreams.length, 'dream', 'dreams') : 'None yet']
      ];
      return `<div class="grid">${workStart()}
        ${open.length ? `<div class="card"><h2>${icon('later')} Carry on</h2><ul class="list">${open.map(w => `<li><a class="grow" href="#inner/work/${w.id}">${esc(workTitle(w))}<div class="faint">${fmt(w.date)} · ${workProgress(w)} of ${WSTEPS.length} steps</div></a>${miniRing(workProgress(w), WSTEPS.length)}</li>`).join('')}</ul></div>`
          : `<div class="card"><h2>${icon('star')} Where to start</h2><ul class="list">
              <li><a class="grow" href="#inner/voices">Name the inner voice you hear most<div class="faint">The critic, not good enough, has to win…</div></a></li>
              <li><a class="grow" href="#inner/story">Put a few moments in My story<div class="faint">Your first memory, a loss, a turning point</div></a></li>
              <li><a class="grow" href="#inner/masks">Answer one question honestly<div class="faint">Who are you when nobody’s watching but God?</div></a></li></ul></div>`}
        </div>
        <div class="grid">
          <div class="card glow"><h2>${icon('star')} What keeps coming back</h2>${cb.length ? `<ul class="list">${cb.map(x => `<li><span class="grow">${x}</span></li>`).join('')}</ul>` : empty('Nothing yet. As you work things through, name your inner voices and log who gets to you, the threads that keep coming back show up here.')}<p class="faint" style="margin-bottom:0">What repeats is usually what matters. Take it to God by name.</p></div>
          <div class="card"><h2>${icon('pray')} Your opposite side</h2>
            ${opp ? `<p style="margin-top:0">You lean on <b>${FN[dom].name}</b>, so your opposite side is <b class="accent">${FN[opp].name}</b>: ${FN[opp].what.charAt(0).toLowerCase() + FN[opp].what.slice(1)}</p><p class="muted">Jung called it the <i>inferior function</i>. It’s where we’re least sure of ourselves and least defended, so it’s often where the shadow slips out, and where growth happens.</p><p class="faint">${FN[opp].grow}</p>`
              : '<p class="muted" style="margin-top:0">Jung said each of us leans on one of four ways of taking in the world: thinking, feeling, sensation or intuition. The one opposite yours is where you’re weakest, and where growth happens. Which do you lean on most?</p>'}
            <select data-change="dominant" aria-label="Main function" style="max-width:320px"><option value="">Not sure yet</option>${Object.entries(FN).map(([k, f]) => opt(k, `${f.name}: ${f.what}`, dom)).join('')}</select>
          </div>
        </div>
        <h2 style="margin:6px 0 12px">Ways in</h2>
        <div class="dream-grid">${tiles.map(([href, ic, t, d, n]) => `<a class="dream-card" href="${href}"><div class="row" style="flex-wrap:nowrap;gap:10px"><span class="tile-ico">${icon(ic)}</span><div class="t" style="margin:0">${t}</div></div><p class="muted" style="margin:8px 0 8px;font-size:14px">${d}</p><div class="faint">${n}</div></a>`).join('')}</div>`;
    },
    work: id => {
      if (id) { const w = S.workings.find(x => x.id === id); if (w) return workView(w); }
      const list = [...S.workings].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return `${scripture('With all watchfulness keep thy heart, because life issueth out from it.', 'Proverbs 4:23')}
        <div class="guide"><b>When something stirs you up</b>, take it through these nine steps. They follow Jung’s way of getting to the root of a reaction: the facts, the feeling, where it really comes from and the story it tells you. Then they test that story against Scripture and bring it all to God. Do as many steps as you like; it saves as you type.</div>
        ${workStart()}
        ${list.length ? `<div class="dream-grid">${list.map(workCard).join('')}</div>` : ''}`;
    },
    shadow: () => {
      const tagged = arr => arr.map(([k, n]) => `<span class="tag ${n > 2 ? 'accent' : ''}" style="font-size:13px;margin:0">${esc(k)} ×${n}</span>`).join('');
      const up = repeats(S.shadow.filter(x => x.kind !== 'admiration').map(x => x.qualities)), ad = repeats(S.shadow.filter(x => x.kind === 'admiration').map(x => x.qualities));
      return `${scripture('And why seest thou the mote that is in thy brother’s eye; and seest not the beam that is in thy own eye?', 'Matthew 7:3')}
      <div class="guide"><b>The shadow</b> is Jung’s word for the parts of ourselves we don’t want to see. We often meet them in other people: when someone gets to you far more than they should, you may be <i>projecting</i>, seeing your own beam in their eye. Admiration works the same way, the other way round: Jung said the shadow holds good things too, so a quality you admire in someone is often one that’s in you but hasn’t grown yet. Owning the shadow doesn’t mean excusing sin. It means being honest with yourself and bringing it to God: turning what winds you up towards something good, and growing what you admire.</div>
      <div class="card"><h2>${icon('eye')} Someone got to me</h2>
        <form data-form="shadow">
          <div class="row"><select name="kind" data-change="shadow-kind" aria-label="Kind">${opt('irritation', 'They wound me up', 'irritation')}${opt('admiration', 'I admired them', '')}</select><select name="strength" aria-label="How strong">${[1, 2, 3, 4, 5].map(n => opt(String(n), `Strength ${n} of 5`, '3')).join('')}</select><input type="date" name="date" value="${today()}" aria-label="Date"></div>
          <label>What happened? (No real names needed: “a lad at five-a-side” is enough.)</label><textarea name="what"></textarea>
          <label data-q="qualities">${SHADOW_Q.irritation.qualities}</label><input type="text" name="qualities" placeholder="${SHADOW_Q.irritation.ph}">
          <label data-q="inme">${SHADOW_Q.irritation.inme}</label><textarea name="inme"></textarea>
          <label data-q="gift">${SHADOW_Q.irritation.gift}</label><textarea name="gift"></textarea>
          <div class="row" style="margin-top:12px"><button class="primary shrink">Save</button></div><div class="err"></div>
        </form></div>
      ${up.length || ad.length ? `<div class="card"><h2>${icon('star')} Over time</h2>${up.length ? `<h3 style="margin-top:0">What keeps winding you up</h3><div class="chips">${tagged(up)}</div>` : ''}${ad.length ? `<h3>What you keep admiring</h3><div class="chips">${tagged(ad)}</div>` : ''}<p class="faint" style="margin:12px 0 0">A quality that keeps coming up is worth taking to God: one to face, or one to grow.</p></div>` : ''}
      ${entryList(S.shadow, x => `${x.kind === 'admiration' ? 'Admired' : 'Wound up'}: ${esc(tags(x.qualities).join(', ') || (x.what || '').slice(0, 40) || '…')} <span class="faint">${fmt(x.date)}</span>`, x => `${field('What happened', x.what)}${field('In me', x.inme)}${field(x.kind === 'admiration' ? 'How I’ll grow it' : 'Could become', x.gift)}${x.kind === 'admiration' ? '' : `<button class="small" style="margin-top:10px" data-act="shadow-work" data-id="${x.id}">Work it through ${icon('right')}</button>`}`, 'shadow')}`;
    },
    voices: id => {
      if (id) { const v = S.patterns.find(x => x.id === id); if (v) return voiceView(v); }
      const list = [...S.patterns].sort((a, b) => voiceCount(b.id) - voiceCount(a.id) || (b.created || '').localeCompare(a.created || ''));
      return `${scripture('Why art thou sad, O my soul? and why dost thou trouble me? Hope in God, for I will still give praise to him…', 'Psalm 41:6 (42:5)')}
        <div class="guide"><b>Inner voices.</b> Most of us carry a few voices that pipe up at the worst moments: the critic, the one that says you’re not good enough, the one that has to win. Jung called them <i>complexes</i>: knots of feeling, often from long ago, that can take us over for a while and seem to have a mind of their own. Naming one takes some of its power away. Talking back to it, the way the psalmist talks to his own soul and points it to God, takes away more.</div>
        <div class="card glow"><h2>${icon('plus')} Name a voice</h2><form data-form="voice">
          <div class="chips" style="margin-bottom:10px">${VOICE_IDEAS.map(n => `<button type="button" class="chip" data-act="voice-idea" data-k="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <input type="text" name="name" placeholder="A name for it, or pick one above" aria-label="Name" maxlength="60">
          <label>What does it say?</label><input type="text" name="says" placeholder="“You’ll mess this up like you always do.”">
          <div class="err"></div><div class="row" style="margin-top:12px"><button class="primary shrink">Name it</button></div></form></div>
        ${list.length ? `<div class="dream-grid">${list.map(v => { const n = voiceCount(v.id), t = (v.talks || []).length; return `<a class="dream-card" href="#inner/voices/${v.id}"><div class="faint">Named ${fmt(v.created)}</div><div class="t">${esc(v.name || 'Unnamed')}</div>${filled(v.says) ? `<p class="muted serif" style="margin:6px 0 8px;font-style:italic">“${esc(unquote(v.says))}”</p>` : '<p class="faint" style="margin:6px 0 8px">Open it to get to know it.</p>'}<div class="faint">${n ? `Came up ${n === 1 ? 'once' : n + ' times'}` : 'Not linked to anything yet'}${t ? ` · ${count(t, 'conversation', 'conversations')}` : ''}</div></a>`; }).join('')}</div>` : ''}`;
    },
    masks: () => {
      const free = MASK_PLACES.filter(p => !S.masks.some(m => m.place.toLowerCase() === p.toLowerCase()));
      return `${scripture('…man seeth those things that appear, but the Lord beholdeth the heart.', '1 Samuel 16:7')}
        <div class="guide"><b>The persona</b> is Jung’s word for the face we show the world, after the Latin for an actor’s mask. Everyone needs one: you’re not the same at work as you are with your family, and you shouldn’t be. The trouble starts when you forget it’s a mask, or when the gap between the mask and you gets so wide you’re living two lives. After the fall, the first thing Adam did was hide: “I was afraid, because I was naked, and I hid myself” (Genesis 3:10). The first thing God did was call him out.</div>
        <div class="card glow"><h2>${icon('pray')} Who are you when nobody’s watching but God?</h2><textarea data-bind="inner:alone" placeholder="Be honest. Nobody else will read this.">${esc(S.inner.alone)}</textarea><p class="faint" style="margin:8px 0 0">Saves as you type. Come back to it now and then; the answer changes as you do.</p></div>
        <div class="card"><h2>${icon('mask')} Your masks</h2><p class="muted" style="margin-top:-6px">Pick the places in your life, then be honest about each one.</p>
          ${free.length ? `<div class="chips">${free.map(p => `<button class="chip" data-act="mask-add" data-k="${esc(p)}">${icon('plus')} ${esc(p)}</button>`).join('')}</div>` : ''}
          <form data-form="mask" class="row" style="margin-top:10px"><input type="text" name="place" placeholder="Somewhere else" aria-label="Another place" maxlength="40"><button class="small shrink">Add</button><div class="err" style="flex-basis:100%"></div></form></div>
        ${S.masks.map(m => `<div class="card"><div class="row" style="flex-wrap:nowrap"><h2 style="margin:0;flex:1">${esc(m.place)}</h2><button class="small ghost shrink" data-act="del" data-coll="masks" data-id="${m.id}" data-confirm="Remove ${esc(m.place)} and what you wrote?" aria-label="Remove ${esc(m.place)}">${icon('x')}</button></div>
          <div class="grid" style="margin:8px 0 0">${MFIELDS.map(([k, l, ph]) => `<div><label>${l}</label><textarea data-bind="mask:${m.id}:${k}" placeholder="${esc(ph)}">${esc(m[k])}</textarea></div>`).join('')}</div></div>`).join('')}
        <p class="faint">Goals asks the same question about what you’re aiming for: for God, or to be seen? <a href="#goals">Go to Goals</a></p>`;
    },
    forgive: () => {
      const them = S.forgive.filter(x => x.kind === 'them'), me = S.forgive.filter(x => x.kind === 'me');
      return `${scripture('Bearing with one another, and forgiving one another, if any have a complaint against another: even as the Lord hath forgiven you, so do you also.', 'Colossians 3:13')}
        <div class="guide"><b>Forgiving</b> isn’t saying it was fine. It doesn’t mean trusting them again, and it never means staying somewhere you’re being hurt. It means handing the debt to God so you stop carrying it. It’s usually a decision first and a feeling later, and you may have to make it more than once: Jesus said seventy times seven (Matthew 18:22). From the shadow side: what we find hardest to forgive in someone is sometimes something we haven’t faced in ourselves. Not always. Sometimes they just wronged you.</div>
        <div class="card glow"><h2>${icon('forgive')} Add one</h2><form data-form="forgive">
          <div class="row"><select name="kind" aria-label="Which kind">${opt('them', 'Someone I need to forgive', 'them')}${opt('me', 'Something I need to put right', '')}</select><input type="text" name="who" placeholder="Who? (No real name needed: “a mate”, “my brother”)" aria-label="Who" maxlength="60" style="flex:2 1 220px"></div>
          <label>What happened?</label><textarea name="what"></textarea>
          <div class="err"></div><div class="row" style="margin-top:12px"><button class="primary shrink">Add</button></div></form></div>
        <div class="grid">
          <div class="card"><h2>Forgiving</h2>${them.length ? them.map(forgiveItem).join('') : empty('No one yet.')}
            <div style="margin-top:14px">${scripture('But I say to you, Love your enemies: do good to them that hate you: and pray for them that persecute and calumniate you.', 'Matthew 5:44')}</div></div>
          <div class="card"><h2>Putting right</h2>${me.length ? me.map(forgiveItem).join('') : empty('Nothing yet.')}
            <div style="margin-top:14px">${scripture('If it be possible, as much as is in you, have peace with all men.', 'Romans 12:18')}</div></div>
        </div>`;
    },
    story: () => {
      const num = s => { const m = String(s || '').match(/\d+/); return m ? Number(m[0]) : Infinity; };
      const list = [...S.story].sort((a, b) => num(a.when) - num(b.when) || (a.createdAt || 0) - (b.createdAt || 0));
      return `${scripture('You thought evil against me: but God turned it into good.', 'Genesis 50:20')}
        <div class="guide"><b>Your story.</b> Near the end of his life Jung looked back over it and wrote that the inner events were the ones worth telling, more than the outer ones. Write down the moments that made you: the good ones, the hard ones and the turning points. For each one, ask what it left in you, and where God was in it. Joseph said the words above to his brothers years after they sold him. Some things only make sense looking back.</div>
        <div class="card glow"><h2>${icon('plus')} Add a moment</h2><form data-form="story">
          <div class="chips" style="margin-bottom:10px">${STORY_IDEAS.map(n => `<button type="button" class="chip" data-act="story-idea" data-k="${esc(n)}">${esc(n)}</button>`).join('')}</div>
          <div class="row"><input type="text" name="title" placeholder="What was it?" aria-label="What was it" maxlength="80" style="flex:3 1 220px"><input type="text" name="when" placeholder="Year, or your age" aria-label="When" maxlength="20" style="flex:1 1 120px"><select name="kind" aria-label="What kind">${Object.entries(STORY_KIND).map(([k, v]) => opt(k, v, 'turn')).join('')}</select></div>
          <label>What happened?</label><textarea name="what"></textarea>
          <div class="err"></div><div class="row" style="margin-top:12px"><button class="primary shrink">Add to my story</button><span class="faint">Use years or ages, but stick to one, so they stay in order.</span></div></form></div>
        ${list.length ? `<div class="card"><h2>${icon('story')} Your story so far</h2><div class="tl">${list.map(storyItem).join('')}</div><p class="faint" style="margin:4px 0 0">Tap a moment to write what it left in you, and where God was in it.</p></div>` : ''}`;
    }
  };
  function repeats(list) {
    const m = {};
    list.forEach(s => new Set(tags(s)).forEach(t => { m[t] = (m[t] || 0) + 1; }));
    return Object.entries(m).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 15);
  }

  // SUNDAY REVIEW
  PAGES.review = () => {
    const wk = weekKey(today()), r = S.reviews[wk] || {};
    const last7 = [...Array(7)].map((_, i) => addDays(today(), -i));
    const prayed = last7.filter(prayedOn).length, church = last7.some(d => (S.checkins[d] || {}).church);
    const read = S.reading.log.filter(x => inLast7(x.date)).length, dreams = S.dreams.filter(d => inLast7(d.date)).length;
    const av = S.tasks.filter(avoided), lb = S.settings.lastBackup, lbd = lb ? daysBetween(lb, today()) : null;
    const planned = last7.reduce((a, d) => a + S.habits.filter(h => dueOn(h, d)).length, 0);
    const hp = planned ? Math.min(100, Math.round(last7.reduce((a, d) => a + S.habits.filter(h => dueOn(h, d) && doneOn(h.id, d)).length, 0) / planned * 100)) : 0;
    const qs = [['grace', 'Where did I see God at work this week?'], ['avoided', 'What did I avoid, and what was I protecting?'], ['pattern', 'What keeps coming back: in my reactions, my prayers, my dreams?'], ['next', 'What will I do differently this week, with God’s help?']];
    const past = Object.keys(S.reviews).filter(k => k !== wk).sort().reverse();
    return `<div class="page-art">${A.rose('page-rose')}</div><h1>Sunday review</h1><p class="sub">Ten minutes on the Lord’s Day. Look back over the week with God, then set your course for the next one.</p>
      ${lbd === null || lbd > 7 ? `<div class="card" style="border-color:rgba(230,147,134,.5)"><div class="row"><span style="flex:1"><b class="warn">Back up first.</b> ${lb ? `Your last backup was ${lbd} days ago.` : 'You haven’t made a backup yet.'}</span><button class="primary shrink" data-act="backup">Save a backup</button></div></div>` : ''}
      <div class="grid-3">
        <div class="card"><div class="faint">Days prayed</div><div class="stat">${prayed}<span class="faint" style="font-size:15px"> / 7</span></div>${weekDots()}</div>
        <div class="card"><div class="faint">Chapters read</div><div class="stat">${read}</div></div>
        <div class="card"><div class="faint">Church</div><div class="stat">${church ? '<span class="ok">Yes</span>' : '–'}</div></div>
        <div class="card"><div class="faint">Dreams written down</div><div class="stat">${dreams}</div></div>
        <div class="card"><div class="faint">Habits kept</div><div class="stat">${hp}%</div></div>
        <div class="card"><div class="faint">Tasks you’re avoiding</div><div class="stat ${av.length ? 'warn' : ''}">${av.length}</div>${av.length ? `<div class="faint">${esc(av.map(x => x.title).join(', '))}</div>` : ''}</div>
      </div>
      ${balanceCard('Your week across the four functions')}
      <div class="card glow"><h2>${icon('review')} This week</h2>
        <label style="margin-top:0">Which fruit of the Spirit do I most need this week? <span class="faint">(Galatians 5:22–23)</span></label>
        <div class="chips">${F.FRUIT.map(f => `<button class="chip${r.fruit === f ? ' on' : ''}" data-act="fruit" data-k="${f}" aria-pressed="${r.fruit === f}">${f}</button>`).join('')}</div>
        ${qs.map(([k, q]) => `<label>${q}</label><textarea data-bind="review:${wk}:${k}">${esc(r[k])}</textarea>`).join('')}<p class="faint" style="margin-top:10px">Saves as you type. Close with the Our Father.</p></div>
      ${past.length ? `<div class="card"><h2>Past reviews</h2>${past.map(k => `<div class="entry"><details><summary>Week ${esc(k.split('-W')[1])}, ${esc(k.split('-W')[0])}${S.reviews[k].fruit ? ` <span class="tag accent">${esc(S.reviews[k].fruit)}</span>` : ''}</summary>${qs.map(([f, q]) => field(q, S.reviews[k][f])).join('')}</details></div>`).join('')}</div>` : ''}`;
  };

  // SETTINGS
  PAGES.settings = () => {
    const lb = S.settings.lastBackup;
    return `<h1>Settings</h1><p class="sub">Everything you put in here is saved on this device and nowhere else: in Chrome on your Mac, or inside the Life app on your iPhone. The page is locked so it can’t send anything to the internet.</p>
      <div class="grid">
        <div class="card glow"><h2>Backup</h2><p>${lb ? `Last backup: ${fmt(lb, { weekday: 'long', day: 'numeric', month: 'long' })}.` : '<span class="warn">No backup yet.</span>'} If this device’s data is cleared, the Life icon is deleted from your iPhone, or the device dies, a backup is the only way back.</p>
          <p class="faint">${phone() ? 'On iPhone, choose <b>Save to Files</b> (or AirDrop it to your Mac).' : 'Backups go to Downloads as life-backup-(date).json.'} Keep them somewhere safe. They hold your prayers and dreams, so never email or upload them.</p>
          <div class="row"><button class="primary shrink" data-act="backup">Save a backup</button><input type="file" id="restoreFile" accept="application/json,.json" style="display:none" aria-label="Backup file"><button class="shrink" data-act="restore-pick">Restore from a backup</button></div></div>
        <div class="card"><h2>Your main function</h2><p class="muted">Jung (<i>Psychological Types</i>, 1921) said each of us leans on one way of working above the others. Its opposite is the <i>inferior function</i>: the side we neglect. This isn’t the Myers-Briggs test. If you’re not sure, leave it for a month and watch which arm of the cross is always longest.</p>
          <select data-change="dominant" aria-label="Main function" style="max-width:320px"><option value="">Not sure yet</option>${Object.entries(FN).map(([k, f]) => opt(k, f.name, S.settings.dominant)).join('')}</select>
          <div class="grid" style="margin-top:16px;margin-bottom:0;gap:10px">${Object.values(FN).map(f => `<div><b class="accent">${f.name}</b><div class="faint">${f.what}</div></div>`).join('')}</div></div>
      </div>
      <div class="grid">
        <div class="card"><h2>Your name</h2><p class="muted">For the greeting on Today. It stays on this device.</p>
          <input type="text" data-bind="setting:name" value="${esc(S.settings.name)}" maxlength="40" autocomplete="given-name" aria-label="Your name" placeholder="First name"></div>
        <div class="card"><h2>Mac and iPhone</h2><p class="muted">Each device keeps its own copy. They don’t sync, because syncing would mean keeping your prayers on someone’s server.</p>
          <p class="faint">To move everything across: <b>Save a backup</b> on one, AirDrop the file, then <b>Restore from a backup</b> on the other. Restoring replaces what’s there.</p></div>
      </div>
      <div class="card"><h2>${icon('pray')} How the Bible and Jung fit together here</h2>
        <ul class="muted" style="padding-left:20px;margin:0">
          <li><b>The Bible comes first.</b> Jung is used only as psychology, to help you know yourself honestly. He isn’t a guide to God.</li>
          <li><b>Where Jung’s own religious ideas go beyond or against Scripture, they’re left out.</b> So there’s no fortune-telling from dreams, signs or coincidences (Deuteronomy 18:10).</li>
          <li><b>Kept, with Scripture alongside:</b> the shadow (Matthew 7:3), the persona and doing good to be seen (Matthew 6:1), the four functions, dreams as a way to know yourself (God speaks through dreams many times in the Bible), complexes as inner voices you can name and talk back to (Jung’s <i>active imagination</i>, done the way the psalmist speaks to his own soul, Psalm 41:6 (42:5)), and looking back over your life as a whole.</li>
          <li><b>Habits use James Clear’s <i>Atomic Habits</i></b> (2018): practical psychology for building good habits and breaking bad ones, with Scripture alongside.</li>
          <li>This isn’t therapy. If something heavy comes up, talk to your GP, a priest or someone you trust.</li>
        </ul></div>
      <div class="card"><h2>Start again</h2><p class="faint">Deletes everything in the dashboard. Take a backup first.</p><button class="danger" data-act="wipe">Delete everything</button></div>`;
  };

  // ---------- quick add ----------
  const QUICK = { task: ['Task', 'What needs doing?'], dream: ['Dream', 'What did you dream?'], prayer: ['Prayer', 'Who or what to pray for?'], note: ['Journal', 'What’s on your mind?'], shadow: ['Got to me', 'Who or what got under your skin?'] };
  function renderQuick() {
    const q = $('#quick'), fab = $('#fab');
    fab.classList.toggle('open', !!ui.quick); fab.setAttribute('aria-expanded', String(!!ui.quick));
    if (!ui.quick) { q.hidden = true; q.innerHTML = ''; return; }
    q.hidden = false;
    q.innerHTML = `<div class="tabs" style="margin-bottom:12px">${Object.entries(QUICK).map(([k, v]) => `<button class="small${k === ui.quick ? ' on' : ''}" data-act="quick-type" data-k="${k}">${v[0]}</button>`).join('')}</div>
      <form data-form="quick"><textarea name="text" placeholder="${QUICK[ui.quick][1]}" aria-label="${QUICK[ui.quick][0]}" style="min-height:${ui.quick === 'task' || ui.quick === 'prayer' ? 60 : 110}px"></textarea><div class="err"></div>
      <div class="row" style="margin-top:10px"><span class="faint">⌘ Enter to save · Esc to close</span><button class="primary shrink">Save</button></div></form>`;
    q.querySelector('textarea').focus();
  }
  function setQuick(k) { ui.quick = k; renderQuick(); }

  // ---------- rendering ----------
  function route() { const [p, sub, id] = (location.hash.slice(1) || 'today').split('/'); return PAGES[p] ? [p, sub, id] : ['today']; }
  function renderNav(page) {
    const st = prayStreak(), prayed = prayedOn(today());
    $('#sidebar').innerHTML = `<div class="brand"><img src="icon.svg" alt="" width="28" height="28"> Life</div>
      ${NAV.map(n => n ? `<a class="nav${n[0] === page ? ' active' : ''}" href="#${n[0]}"${n[0] === page ? ' aria-current="page"' : ''}>${icon(n[2])} ${n[1]}</a>` : '<div style="height:14px"></div>').join('')}
      <div class="spacer"></div>
      <a class="season-pill" href="#pray"><b>${prayed ? 'Prayed today' : 'Pray today'}</b>${st > 1 ? `<span class="faint"> · ${st} days running</span>` : ''}<div style="margin-top:8px">${weekDots()}</div></a>`;
  }
  function render(animate = true) {
    const [page, sub, id] = route();
    ui.animate = animate;
    main.classList.toggle('still', !animate);
    main.innerHTML = PAGES[page](sub, id);
    const tb = main.querySelector('.tabs.scroll'), on = tb && tb.querySelector('.on');
    if (on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft += on.getBoundingClientRect().left - tb.getBoundingClientRect().left - 16;
    renderNav(page);
    $('#topTitle').textContent = TITLES[page];
    document.title = `${TITLES[page]} · Life`;
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => {
      main.querySelectorAll('.arm').forEach(a => { a.style.transform = `scale${a.dataset.axis}(${a.dataset.f})`; });
    }));
  }
  const focusKey = el => !el || !el.dataset ? '' : el.dataset.bind ? `${el.dataset.bind}|${el.dataset.name || ''}` : el.id ? `#${el.id}` : '';
  function rerender() {
    const y = window.scrollY, a = document.activeElement, key = main.contains(a) ? focusKey(a) : '';
    let sel = null;
    try { sel = a && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null; } catch (e) { sel = null; }
    render(false); window.scrollTo(0, y);
    if (!key) return;
    const el = [...main.querySelectorAll('[data-bind],[id]')].find(e => focusKey(e) === key);
    if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text field */ } }
  }
  function commit() { save(); rerender(); }
  window.addEventListener('hashchange', () => { render(true); window.scrollTo(0, 0); closeMenu(); });

  const sidebar = $('#sidebar'), menuBtn = $('#menuBtn');
  function closeMenu() { sidebar.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', e => { e.stopPropagation(); const o = sidebar.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
  $('#fab').addEventListener('click', e => { e.stopPropagation(); setQuick(ui.quick ? null : 'task'); });
  document.addEventListener('click', e => {
    if (sidebar.classList.contains('open') && !sidebar.contains(e.target)) closeMenu();
    if (ui.quick && !$('#quick').contains(e.target) && !$('#fab').contains(e.target)) setQuick(null);
  });

  // ---------- actions ----------
  const later = (el, cls, fn) => { el.classList.toggle(cls); setTimeout(fn, 320); };
  const toggleIn = (arr, v) => { const i = arr.indexOf(v); i >= 0 ? arr.splice(i, 1) : arr.push(v); };
  const ACT = {
    verse: () => { ui.verseShift++; const v = $('.verse'); v.style.transition = 'opacity .25s'; v.style.opacity = 0; setTimeout(rerender, 250); },
    church: () => { const c = checkin(); c.church = !c.church; commit(); },
    habit: el => {
      const d = el.dataset.day || today(), id = el.dataset.id, log = S.habitLog[d] = S.habitLog[d] || [];
      toggleIn(log, id); save(); later(el, 'on', rerender);
    },
    'task-done': el => { const x = find('tasks', el.dataset.id); x.done = !x.done; x.doneAt = x.done ? today() : ''; save(); if (x.done) toast('Done. Thanks be to God.'); later(el, 'done', rerender); },
    'task-later': el => { const x = find('tasks', el.dataset.id); x.due = addDays(today(), 1); x.postpones = (x.postpones || 0) + 1; if (x.postpones === 3) { ui.reflectId = x.id; toast('Third time. Worth a look at why.'); } else toast('Moved to tomorrow'); commit(); },
    'task-reflect': el => { ui.reflectId = el.dataset.id || null; rerender(); },
    'task-view': el => { ui.taskView = el.dataset.v; rerender(); },
    del: el => {
      if (el.dataset.confirm && !confirm(el.dataset.confirm)) return;
      const arr = coll(el.dataset.coll), i = arr.findIndex(x => x.id === el.dataset.id);
      if (i >= 0) arr.splice(i, 1);
      if (el.dataset.coll === 'notes' && ui.noteId === el.dataset.id) ui.noteId = null;
      commit();
    },
    'note-new': () => { const n = { id: uid(), title: '', body: '', created: today(), updated: today(), updatedAt: Date.now() }; S.notes.push(n); ui.noteId = n.id; commit(); const ti = $('[data-bind$=":title"]'); if (ti) ti.focus(); },
    'note-open': el => { ui.noteId = el.dataset.id; rerender(); },
    step: el => { const g = find('goals', el.dataset.goal), s = g.steps.find(x => x.id === el.dataset.id); s.done = !s.done; s.doneAt = s.done ? today() : ''; save(); later(el, 'done', rerender); },
    'step-del': el => { const g = find('goals', el.dataset.goal); g.steps = g.steps.filter(x => x.id !== el.dataset.id); commit(); },
    'habit-day': el => {
      const h = find('habits', el.dataset.id), n = Number(el.dataset.d);
      if (!h || !WEEK.includes(n)) return;
      if (h.days.includes(n) && h.days.length === 1) return toast('Keep at least one day.');
      h.days = cleanDays(h.days.includes(n) ? h.days.filter(x => x !== n) : [...h.days, n]);
      commit();
    },
    'habit-open': el => { ui.habitOpen = ui.habitOpen === el.dataset.id ? null : el.dataset.id; rerender(); },
    'score-mark': el => { const x = find('scorecard', el.dataset.id); if (x) x.mark = x.mark === el.dataset.m ? '' : el.dataset.m; commit(); },
    'goal-done': el => { find('goals', el.dataset.id).doneAt = today(); toast('Goal achieved. Thanks be to God.'); commit(); },
    // prayer
    pstep: el => prayMove(Number(el.dataset.d)),
    pgo: el => { ui.pstep = Number(el.dataset.i) || 0; rerender(); },
    psrc: el => { ui.psrc = el.dataset.s; ui.mineId = null; ui.pshift = 0; rerender(); },
    pshift: () => { ui.pshift++; ui.mineId = null; rerender(); },
    prayfor: el => { ui.prayedFor.has(el.dataset.id) ? ui.prayedFor.delete(el.dataset.id) : ui.prayedFor.add(el.dataset.id); later(el, 'on', rerender); },
    'keep-prayer': () => {
      const w = (checkin().words || '').trim();
      if (!w) { toast('Write your prayer first.'); return; }
      S.myPrayers.unshift({ id: uid(), title: '', text: w, created: today() }); toast('Kept in My prayers'); commit();
    },
    'pray-mine': el => { ui.psrc = 'mine'; ui.mineId = el.dataset.id; ui.pstep = 2; ui.prayAgain = true; rerender(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    amen: () => {
      checkin().prayed = true; checkin().prayedAt = new Date().toTimeString().slice(0, 5);
      tickHabit(isPray); ui.prayAgain = false; ui.pstep = 0; ui.prayedFor.clear();
      const st = prayStreak(); toast(st > 1 ? `Amen. ${st} days in a row.` : 'Amen.'); commit(); window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    'pray-again': () => { ui.prayAgain = true; ui.pstep = 0; rerender(); },
    answered: el => { const r = find('requests', el.dataset.id); r.answered = r.answered ? '' : today(); save(); if (r.answered) toast('Answered. Thanks be to God.'); later(el, 'done', rerender); },
    // reading
    read: () => {
      const ref = F.PLAN[S.reading.pos]; if (!ref) return;
      S.reading.log.push({ date: today(), ref, note: '' }); S.reading.pos++; checkin().read = true; tickHabit(isBible);
      toast(`${ref} read`); commit();
    },
    'read-back': () => {
      if (S.reading.pos <= 0) return;
      S.reading.pos--; const l = S.reading.log, last = l[l.length - 1];
      if (last && last.ref === F.PLAN[S.reading.pos]) l.pop();
      commit();
    },
    'read-restart': () => { S.reading.pos = 0; commit(); },
    // dreams
    'dream-feel': el => { const d = find('dreams', el.dataset.id); toggleIn(d.feelings, el.dataset.k); save(); later(el, 'on', rerender); },
    'dream-tag': el => { const d = find('dreams', el.dataset.id); toggleIn(d.tags, el.dataset.k); save(); later(el, 'on', rerender); },
    'dream-filter': el => { ui.dreamFilter = ui.dreamFilter === el.dataset.k ? '' : el.dataset.k; if (el.dataset.go) location.hash = 'dreams'; else rerender(); },
    'dream-del': el => {
      if (!confirm('Delete this dream and everything you wrote about it?')) return;
      S.dreams = S.dreams.filter(x => x.id !== el.dataset.id); save(); location.hash = 'dreams';
    },
    // inner life
    'work-feel': el => { const w = find('workings', el.dataset.id); if (!w || !WFEEL.includes(el.dataset.k)) return; toggleIn(w.feelings, el.dataset.k); w.updated = today(); save(); later(el, 'on', rerender); },
    'work-voice': el => { const w = find('workings', el.dataset.id); if (!w) return; w.voiceId = w.voiceId === el.dataset.k ? '' : el.dataset.k; w.updated = today(); save(); later(el, 'on', rerender); },
    'work-pray': el => {
      const w = find('workings', el.dataset.id), t = w ? (w.a.prayer || '').trim() : '';
      if (!t) { toast('Write your prayer first.'); return; }
      S.myPrayers.unshift({ id: uid(), title: workTitle(w).slice(0, 60), text: t, created: today() }); save(); toast('Kept in My prayers');
    },
    'work-task': el => {
      const w = find('workings', el.dataset.id), t = w ? (w.a.step || '').trim() : '';
      if (!t) { toast('Write the step first.'); return; }
      S.tasks.push({ id: uid(), title: t.replace(/\s+/g, ' ').slice(0, 140), due: today(), done: false, postpones: 0, created: today() }); save(); toast('Added to today’s tasks');
    },
    'work-del': el => {
      if (!confirm('Delete this and everything you wrote in it?')) return;
      S.workings = S.workings.filter(x => x.id !== el.dataset.id); save(); location.hash = 'inner/work';
    },
    'shadow-work': el => { const x = find('shadow', el.dataset.id); if (!x) return; const w = newWorking(x.what); S.workings.push(w); save(); location.hash = `inner/work/${w.id}`; },
    'voice-idea': el => { const f = el.closest('form'); if (f) { f.elements.name.value = el.dataset.k; f.elements.says.focus(); } },
    'voice-del': el => {
      if (!confirm('Delete this voice and your conversations with it?')) return;
      S.patterns = S.patterns.filter(x => x.id !== el.dataset.id);
      S.workings.forEach(w => { if (w.voiceId === el.dataset.id) w.voiceId = ''; });
      save(); location.hash = 'inner/voices';
    },
    'talk-who': el => {
      const t = main.querySelector('form[data-form="talk"] textarea'), keep = t ? t.value : '';
      ui.talkWho = el.dataset.k === 'me' ? 'me' : 'it'; rerender();
      const t2 = main.querySelector('form[data-form="talk"] textarea'); if (t2) { t2.value = keep; t2.focus(); }
    },
    'talk-fresh': () => { ui.talkFresh = true; ui.talkWho = 'it'; rerender(); },
    'talk-del': el => {
      if (!confirm('Delete this conversation?')) return;
      const v = find('patterns', el.dataset.id); if (v) v.talks = (v.talks || []).filter(t => t.id !== el.dataset.k); commit();
    },
    'mask-add': el => { S.masks.push(newMask(el.dataset.k)); commit(); },
    'forgive-stage': el => {
      const x = find('forgive', el.dataset.id), k = Number(el.dataset.k); if (!x || !k) return;
      x.stage = x.stage === k ? k - 1 : k; if (x.stage === STAGES[x.kind].length) toast('Thanks be to God.'); commit();
    },
    'forgive-pray': el => { const x = find('forgive', el.dataset.id); if (!x) return; toggleIn(x.prayed, today()); if (x.prayed.includes(today())) toast('Amen.'); commit(); },
    'story-idea': el => { const f = el.closest('form'); if (f) { f.elements.title.value = el.dataset.k; f.elements.when.focus(); } },
    fruit: el => { const wk = weekKey(today()), r = S.reviews[wk] = S.reviews[wk] || {}; r.fruit = r.fruit === el.dataset.k ? '' : el.dataset.k; commit(); },
    'quick-type': el => setQuick(el.dataset.k),
    backup: () => {
      const t = today(), name = `life-backup-${t}.json`;
      const before = S.settings.lastBackup; S.settings.lastBackup = t; const json = JSON.stringify(S, null, 2);
      const file = shareable(json, name);
      if (file) {
        // iPhone: the share sheet offers Save to Files and AirDrop. Count it as backed up only if it went somewhere.
        navigator.share({ files: [file] }).then(() => { save(); toast('Backup saved'); rerender(); })
          .catch(e => { S.settings.lastBackup = before; if (!e || e.name !== 'AbortError') toast('Couldn’t save the backup. Try again.'); });
        return;
      }
      save();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('Backup saved to Downloads'); rerender();
    },
    'restore-pick': () => $('#restoreFile').click(),
    wipe: () => {
      if (!confirm('Delete everything in the dashboard? This can’t be undone unless you have a backup.')) return;
      if (!confirm('Really delete everything?')) return;
      S = blank(); S.habits = starterHabits(); save(); toast('Everything deleted'); render();
    }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || (el.tagName === 'INPUT' && el.type !== 'checkbox')) return;
    if (el.tagName === 'BUTTON') e.preventDefault();
    if (ACT[el.dataset.act]) ACT[el.dataset.act](el, e);
  });

  // ---------- forms ----------
  const req = (v, msg) => { if (!String(v || '').trim()) throw new Error(msg); return String(v).trim(); };
  const optNum = v => (v === '' || v == null || !isFinite(Number(v)) || Number(v) < 0) ? null : Math.round(Number(v) * 10) / 10;
  const dateOr = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : today();
  const newDream = (o) => Object.assign({ id: uid(), date: today(), title: '', text: '', feelings: [], tags: [], people: '', places: '', symbols: '', a: {}, created: today(), createdAt: Date.now() }, o);
  const FORMS = {
    task: f => { S.tasks.push({ id: uid(), title: req(f.title, 'Write the task first.'), due: f.due || '', done: false, postpones: 0, created: today() }); toast('Task added'); },
    reflect: (f, form) => { find('tasks', form.dataset.id).reflection = { stir: f.stir || '', forgod: f.forgod || '', date: today() }; ui.reflectId = null; toast('Saved. Bring it to your Sunday review.'); },
    goal: f => { S.goals.push({ id: uid(), title: req(f.title, 'Write the goal first.'), kind: KIND[f.kind] ? f.kind : 'unsure', why: (f.why || '').trim(), steps: [], created: today() }); toast('Goal added'); },
    step: (f, form) => { const g = find('goals', form.dataset.goal); (g.steps = g.steps || []).push({ id: uid(), t: req(f.t, 'Write the step first.'), done: false }); },
    habit: (f, form) => {
      const name = req(f.name, 'Name the habit.'), picked = new FormData(form).getAll('days');
      if (!picked.length) throw new Error('Pick at least one day.');
      const h = newHabit({ name, fn: FN[f.fn] ? f.fn : 'S', kind: f.kind === 'break' ? 'break' : 'build', identity: (f.identity || '').trim(), days: cleanDays(picked) });
      S.habits.push(h); ui.habitOpen = h.id; toast('Habit added. Now shape it with the four laws.');
      setTimeout(() => { const el = main.querySelector(`[data-habit="${h.id}"]`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
    },
    score: f => { S.scorecard.push({ id: uid(), text: req(f.text, 'Write down what you do first.'), mark: '' }); },
    workout: f => { S.health.workouts.push({ id: uid(), date: dateOr(f.date), type: WORKOUTS.includes(f.type) ? f.type : 'Other', mins: optNum(f.mins), note: (f.note || '').trim() }); toast('Workout logged'); },
    date: f => { S.dates.push({ id: uid(), title: req(f.title, 'Say what it is.'), date: req(f.date, 'Pick a date.'), kind: KINDS.includes(f.kind) ? f.kind : 'Other', yearly: f.yearly === 'on', created: today() }); toast('Date added'); },
    dream: (f, form) => {
      const pick = n => [...form.querySelectorAll(`input[name="${n}"]:checked`)].map(x => x.value);
      const d = newDream({ date: dateOr(f.date), title: (f.title || '').trim(), text: req(f.text, 'Write the dream down first.'), feelings: pick('feel').filter(x => FEELINGS.includes(x)), tags: pick('tag').filter(x => DTAGS.includes(x)), people: f.people || '', places: f.places || '', symbols: f.symbols || '' });
      S.dreams.push(d); toast('Dream saved'); return `dreams/${d.id}`;
    },
    dreamquick: f => { S.dreams.push(newDream({ text: req(f.text, 'Write the dream down first.') })); toast('Dream saved. Work through it when you have time.'); },
    shadow: f => { S.shadow.push({ id: uid(), date: dateOr(f.date), kind: f.kind === 'admiration' ? 'admiration' : 'irritation', strength: Number(f.strength) || 3, what: req(f.what, 'Say what happened first.'), qualities: f.qualities || '', inme: f.inme || '', gift: f.gift || '' }); toast('Saved'); },
    work: f => { const w = newWorking(req(f.what, 'Say what happened first.')); S.workings.push(w); toast('Saved. Take it a step at a time.'); return `inner/work/${w.id}`; },
    workvoice: (f, form) => {
      const w = find('workings', form.dataset.id), v = newVoice({ name: req(f.name, 'Give it a name.').slice(0, 60) });
      S.patterns.push(v); if (w) { w.voiceId = v.id; w.updated = today(); } toast('Voice named');
    },
    voice: f => { const v = newVoice({ name: req(f.name, 'Give it a name.').slice(0, 60), says: (f.says || '').trim() }); S.patterns.push(v); toast('Named. Now get to know it.'); return `inner/voices/${v.id}`; },
    talk: (f, form) => {
      const v = find('patterns', form.dataset.id); if (!v) return;
      const t = req(f.t, 'Write something first.');
      let cur = ui.talkFresh ? null : v.talks[v.talks.length - 1];
      if (!cur) { cur = { id: uid(), date: today(), lines: [] }; v.talks.push(cur); ui.talkFresh = false; }
      cur.lines.push({ who: ui.talkWho, t }); ui.talkWho = ui.talkWho === 'me' ? 'it' : 'me';
    },
    mask: f => { S.masks.push(newMask(req(f.place, 'Name the place first.'))); },
    forgive: f => {
      req((f.who || '') + (f.what || ''), 'Say who or what first.');
      S.forgive.push({ id: uid(), kind: f.kind === 'me' ? 'me' : 'them', who: (f.who || '').trim(), what: (f.what || '').trim(), stage: 0, prayed: [], note: '', created: today() }); toast('Added');
    },
    story: f => {
      S.story.push({ id: uid(), title: req(f.title, 'Say what it was first.'), when: (f.when || '').trim(), kind: STORY_KIND[f.kind] ? f.kind : 'turn', what: (f.what || '').trim(), left: '', god: '', created: today(), createdAt: Date.now() });
      toast('Added to your story');
    },
    request: f => { S.requests.push({ id: uid(), text: req(f.text, 'Say who or what to pray for.'), created: today(), answered: '' }); toast('Added to your prayer list'); },
    myprayer: f => { S.myPrayers.unshift({ id: uid(), title: (f.title || '').trim(), text: req(f.text, 'Write the prayer first.'), created: today() }); toast('Kept in My prayers'); },
    quick: f => {
      const text = req(f.text, 'Write something first.'), t = today(), first = text.split('\n')[0].slice(0, 80);
      if (ui.quick === 'task') S.tasks.push({ id: uid(), title: text.replace(/\s+/g, ' '), due: '', done: false, postpones: 0, created: t });
      if (ui.quick === 'note') S.notes.push({ id: uid(), title: first, body: text, created: t, updated: t, updatedAt: Date.now() });
      if (ui.quick === 'dream') S.dreams.push(newDream({ text }));
      if (ui.quick === 'prayer') S.requests.push({ id: uid(), text: text.replace(/\s+/g, ' '), created: t, answered: '' });
      if (ui.quick === 'shadow') S.shadow.push({ id: uid(), date: t, kind: 'irritation', strength: 3, what: text, qualities: '', inme: '', gift: '' });
      toast(`${QUICK[ui.quick][0]} saved`); ui.quick = null; renderQuick();
    }
  };
  const errFor = form => form.querySelector('.err') || (form.nextElementSibling && form.nextElementSibling.classList.contains('err') ? form.nextElementSibling : null);
  document.addEventListener('submit', e => {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form).entries()), name = form.dataset.form, err = errFor(form);
    try {
      const go = FORMS[name](f, form);
      save();
      if (go) { location.hash = go; return; }
      rerender();
      const again = main.querySelector(`form[data-form="${name}"] input[type=text]`);
      if (again && ['task', 'step', 'date', 'request', 'score'].includes(name)) again.focus();
      if (name === 'talk') { const t = main.querySelector('form[data-form="talk"] textarea'); if (t) t.focus(); }
    } catch (ex) { if (err) err.textContent = ex.message; else toast(ex.message); }
  });
  document.addEventListener('input', e => {
    const el = e.target, form = el.closest('form'), errBox = form && errFor(form);
    if (errBox) errBox.textContent = '';
    if (el.id === 'noteSearch') { ui.noteQuery = el.value; rerender(); return; }
    if (el.id === 'dreamSearch') { ui.dreamQuery = el.value; rerender(); return; }
    const b = el.dataset.bind;
    if (!b) return;
    const [type, a, c] = b.split(':'), v = el.value;
    if (type === 'checkin') checkin()[a] = v;
    else if (type === 'note') { const n = find('notes', a); if (n) { n[c] = v; n.updated = today(); n.updatedAt = Date.now(); } }
    else if (type === 'review') { S.reviews[a] = S.reviews[a] || {}; S.reviews[a][c] = v; }
    else if (type === 'dream') { const d = find('dreams', a); if (d && ['title', 'text', 'date', 'people', 'places', 'symbols'].includes(c)) d[c] = c === 'date' ? dateOr(v) : v; }
    else if (type === 'dreama') { const d = find('dreams', a); if (d) { d.a[c] = v; d.analysed = today(); } }
    else if (type === 'dreamimg') { const d = find('dreams', a); if (d) { (d.a.images = d.a.images || {})[el.dataset.name] = v; d.analysed = today(); } }
    else if (type === 'habitf') { const h = find('habits', a); if (h && ['name', 'identity', 'cue', 'attract', 'easy', 'reward'].includes(c)) h[c] = v; }
    else if (type === 'symbol') S.symbolNotes[el.dataset.name] = v;
    else if (type === 'work') {
      const w = find('workings', a);
      if (w && c === 'title') w.title = v;
      else if (w && (c === 'body' || WSTEPS.some(x => x[0] === c))) {
        w.a[c] = v;
        const st = el.closest('.step'), n = st && st.querySelector('.num');
        if (n) n.classList.toggle('filled', wDone(w, c === 'body' ? 'feel' : c));
      }
      if (w) w.updated = today();
    }
    else if (type === 'voice') { const p = find('patterns', a); if (p && (c === 'name' || VFIELDS.some(x => x[0] === c))) p[c] = c === 'name' ? v.slice(0, 60) : v; }
    else if (type === 'mask') { const m = find('masks', a); if (m && MFIELDS.some(x => x[0] === c)) m[c] = v; }
    else if (type === 'forgive') { const x = find('forgive', a); if (x && c === 'note') x.note = v; }
    else if (type === 'story') { const x = find('story', a); if (x && ['what', 'left', 'god', 'when'].includes(c)) x[c] = v; }
    else if (type === 'inner' && a === 'alone') S.inner.alone = v;
    else if (type === 'setting' && a === 'name') S.settings.name = v.slice(0, 40);
    else if (type === 'reading-note') { const e2 = [...S.reading.log].reverse().find(x => x.date === today()); if (e2) e2.note = v; }
    save();
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.id === 'restoreFile') return restore(el);
    if (el.dataset.change === 'shadow-kind' && el.form) shadowQuestions(el.form, el.value);
    if (el.dataset.change === 'work-strength') { const w = find('workings', el.dataset.id); if (w) { w.strength = Math.min(5, Math.max(1, Number(el.value) || 3)); save(); } }
    if (el.dataset.change === 'dominant') { S.settings.dominant = FN[el.value] ? el.value : ''; commit(); toast('Saved'); }
    if (el.dataset.change === 'dream-refresh' || el.dataset.change === 'refresh') setTimeout(rerender, 0);
    if (el.dataset.change === 'habit-fn') { const h = find('habits', el.dataset.id); if (h && FN[el.value]) { h.fn = el.value; commit(); } }
    if (el.dataset.change === 'habit-kind') { const h = find('habits', el.dataset.id); if (h) { h.kind = el.value === 'break' ? 'break' : 'build'; commit(); } }
  });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === 'Escape' && ui.quick) { setQuick(null); return; }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && typing) { const f = document.activeElement.closest('form[data-form]'); if (f) { e.preventDefault(); f.requestSubmit(); } return; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); setQuick('task'); return; }
    if (route()[0] === 'pray' && (!prayedOn(today()) || ui.prayAgain)) {
      if (e.key === 'ArrowRight') { e.preventDefault(); prayMove(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prayMove(-1); }
    }
  });
  function restore(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!isObj(data) || !Array.isArray(data.tasks) || !data.version) throw new Error('bad');
        if (!confirm('Replace everything in the dashboard with this backup?')) return;
        S = migrate(fill(blank(), data)); save(); toast('Backup restored'); render();
      } catch (ex) { toast('That file isn’t a dashboard backup.'); }
      input.value = '';
    };
    reader.readAsText(file);
  }

  // keep "today" right if the window is left open overnight, and the sky right through the day
  let shown = today() + new Date().getHours();
  setInterval(() => { const now = today() + new Date().getHours(); if (now !== shown && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { shown = now; rerender(); } }, 60000);

  // Online (the iPhone app): keep a copy of the app's own files so it opens without signal, and ask the phone to keep its data.
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
  $('#bgArt').innerHTML = A.background();
  save();
  render(true);
})();
