const KEY = 'home-workout';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---------- Saved data ----------
const store = Object.assign({
  rest: 180,       // seconds
  levels: {},      // exercise id -> version id
  active: null,    // workout in progress
  history: [],     // finished workouts, oldest first
  goals: [{ id: 1, name: '10 strict pull-ups', target: 10, version: 'pullup', current: 0 }],
}, JSON.parse(localStorage.getItem(KEY) || '{}'));

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    ask('Your phone refused to save. Free up some storage, then try again.', 'OK');
  }
}

let tab = 'workout';

// ---------- Helpers ----------
const exercise = (id) => WORKOUT.find((e) => e.id === id);
const allVersions = WORKOUT.flatMap((e) => e.versions);
const version = (id) => allVersions.find((v) => v.id === id);
const levelOf = (ex) => {
  const i = ex.versions.findIndex((v) => v.id === store.levels[ex.id]);
  return i < 0 ? ex.level : i;
};
const perSide = (ex, v) => (ex.side && !v.bothSides ? ` per ${ex.side}` : '');
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const day = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const setText = (s) => (s.kg == null ? plural(s.reps, 'rep') : `${s.kg} kg × ${s.reps}`);

function time(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`;
}

// Accepts "12.5" and "12,5". Returns null for anything that isn't a number.
function number(text) {
  const t = String(text).trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

// The last time this exact version was done: { date, sets, note }
function lastTime(versionId) {
  for (let i = store.history.length - 1; i >= 0; i--) {
    const item = store.history[i].items.find((x) => x.version === versionId);
    if (item) return { date: store.history[i].start, ...item };
  }
  return null;
}

function newItem(ex) {
  const v = ex.versions[levelOf(ex)];
  const count = Math.max(ex.sets, lastTime(v.id)?.sets.length || 0);
  return { ex: ex.id, version: v.id, note: '', sets: Array.from({ length: count }, () => ({ kg: '', reps: '', done: false })) };
}

// Shows a question and resolves to true or false as soon as it is answered.
function ask(text, yes) {
  $('dialog-text').textContent = text;
  $('dialog-yes').textContent = yes;
  if (!$('dialog').open) $('dialog').showModal();
  return new Promise((resolve) => {
    const answer = (value) => { $('dialog').close(); resolve(value); };
    $('dialog-yes').onclick = () => answer(true);
    $('dialog-no').onclick = () => answer(false);
    $('dialog').oncancel = () => answer(false); // Android back button
  });
}

// ---------- Screens ----------
function render() {
  $('title').textContent = { workout: 'Workout', memories: 'Memories', goals: 'Goals' }[tab];
  $('clock').hidden = !store.active;
  $('finish').hidden = !store.active || tab !== 'workout';
  document.querySelectorAll('nav button').forEach((b) => {
    if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  $('view').innerHTML = { workout: workoutView, memories: memoriesView, goals: goalsView }[tab]();
  tick();
}

function restCard() {
  return `<section class="card row between">
    <h2>Rest between sets</h2>
    <div class="stepper">
      <button data-action="rest" data-by="-15" aria-label="15 seconds less">−</button>
      <output id="rest-setting">${time(store.rest * 1000)}</output>
      <button data-action="rest" data-by="15" aria-label="15 seconds more">+</button>
    </div>
  </section>`;
}

function workoutView() {
  if (store.active) {
    return restCard() + store.active.items.map(itemCard).join('')
      + '<button class="wide" data-action="discard">Discard workout</button>';
  }
  const rows = WORKOUT.map((ex) => {
    const v = ex.versions[levelOf(ex)];
    const last = lastTime(v.id);
    return `<li><details><summary><div class="row between"><span>${v.name}</span><span class="muted">${plural(ex.sets, 'set')}</span></div>
      <div class="muted small">${last ? `Last: ${last.sets.map(setText).join(', ')}` : v.aim + perSide(ex, v)}</div></summary>${howTo(v)}</details></li>`;
  }).join('');
  return `<button class="primary big wide" data-action="start">Start workout</button>
    ${restCard()}
    <section class="card"><h2>Full body</h2>
      <p class="muted small">Take every set to failure: stop when you can’t do another clean rep. Tap an exercise to see how it’s done.</p>
      <ul class="plan">${rows}</ul></section>`;
}

// Figures move by themselves unless animations are turned off on the device. Then there is a Play button.
let moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;

// Moving figure, short instructions and a link to real videos
function howTo(v) {
  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${v.video ?? v.name} proper form`)}`;
  return `${FIGURES.svg(v.id, v.name, moving)}
    ${moving ? '' : `<button data-action="play" data-version="${v.id}">Play</button>`}
    ${v.grip ? `<p class="muted small">Left: from the side. Right: from behind.</p>
    <p class="small"><strong>Grip:</strong> ${v.grip}</p>` : ''}
    <p class="muted small">${v.cue}</p>
    <a class="video" href="${search}" target="_blank" rel="noopener">Find videos on YouTube</a>`;
}

function itemCard(item, i) {
  const ex = exercise(item.ex);
  const v = version(item.version);
  const level = ex.versions.indexOf(v);
  const last = lastTime(v.id);
  const weighted = v.kg != null;
  const started = item.sets.some((s) => s.done);
  const cls = weighted ? '' : 'bodyweight';

  const sets = item.sets.map((s, j) => {
    const prev = last?.sets[j];
    const field = (name, placeholder) => `<input data-i="${i}" data-j="${j}" data-field="${name}" value="${esc(s[name])}"
      placeholder="${placeholder ?? ''}" inputmode="${name === 'kg' ? 'decimal' : 'numeric'}" autocomplete="off"
      aria-label="${v.name}, set ${j + 1}, ${name}" ${s.done ? 'disabled' : ''}>`;
    return `<div class="prev">${prev ? `Previous: ${setText(prev)}` : last ? 'New set' : 'First time'}${s.done ? gain(s, prev) : ''}</div>
      <div class="set ${cls} ${s.done ? 'done' : ''}">
        <span class="num">${j + 1}</span>
        ${weighted ? field('kg', prev?.kg ?? last?.sets.at(-1).kg ?? v.kg) : ''}
        ${field('reps', prev?.reps)}
        <button class="tick" data-action="tick" data-i="${i}" data-j="${j}" aria-pressed="${s.done}" aria-label="Set ${j + 1} done">✓</button>
        <button data-action="remove-set" data-i="${i}" data-j="${j}" aria-label="Remove set ${j + 1}">✕</button>
      </div>`;
  }).join('');

  return `<section class="card">
    <div class="row between"><h2>${v.name}</h2><span class="muted small">${item.sets.filter((s) => s.done).length}/${item.sets.length}</span></div>
    <p class="small">${v.aim}${perSide(ex, v)}, to failure</p>
    ${howTo(v)}
    ${last ? `<p class="muted small">Last time: ${day(last.date)}, ${plural(last.sets.length, 'set')}</p>` : ''}
    <div class="row levels">
      <button data-action="level" data-i="${i}" data-by="-1" ${started || level === 0 ? 'disabled' : ''}>Easier</button>
      <button data-action="level" data-i="${i}" data-by="1" ${started || level === ex.versions.length - 1 ? 'disabled' : ''}>Harder</button>
      <span class="muted small">Level ${level + 1} of ${ex.versions.length}</span>
    </div>
    <input data-i="${i}" data-field="note" value="${esc(item.note)}" placeholder="${last?.note ? `Last: ${esc(last.note)}` : 'Add a note'}" aria-label="Note for ${v.name}">
    <div class="sets">
      <div class="set head ${cls}"><span>Set</span>${weighted ? '<span>kg</span>' : ''}<span>Reps${perSide(ex, v)}</span></div>
      ${sets}
    </div>
    <button class="add" data-action="add-set" data-i="${i}">+ Add set</button>
  </section>`;
}

function gain(s, prev) {
  if (!prev) return '';
  const kg = (number(s.kg) ?? 0) - (prev.kg ?? 0);
  const reps = number(s.reps) - prev.reps;
  if (kg > 0) return ` <b>+${Math.round(kg * 100) / 100} kg</b>`;
  if (kg === 0 && reps > 0) return ` <b>+${plural(reps, 'rep')}</b>`;
  return '';
}

function memoriesView() {
  if (!store.history.length) return '<section class="card"><p>No workouts yet. Finish your first one and it will show up here.</p></section>';
  return store.history.map((w, i) => `<details class="card">
    <summary><h2>${day(w.start)}</h2>
      <div class="muted small">${time(w.end - w.start)} · ${plural(w.items.reduce((n, x) => n + x.sets.length, 0), 'set')}</div></summary>
    <ul class="plan">${w.items.map((x) => `<li>${esc(version(x.version)?.name ?? x.version)}
      <div class="muted small">${x.sets.map(setText).join(', ')}</div>
      ${x.note ? `<div class="small">${esc(x.note)}</div>` : ''}</li>`).join('')}</ul>
    <button data-action="delete-workout" data-i="${i}">Delete</button>
  </details>`).reverse().join('');
}

// Linked goals use the best single set ever logged for that exercise version.
function progressOf(goal) {
  if (!goal.version) return goal.current;
  return Math.max(0, ...store.history.flatMap((w) => w.items)
    .filter((x) => x.version === goal.version).flatMap((x) => x.sets.map((s) => s.reps)));
}

function goalsView() {
  const cards = store.goals.map((g, i) => {
    const now = progressOf(g);
    return `<section class="card">
      <div class="row between"><h2>${esc(g.name)}</h2><button data-action="delete-goal" data-i="${i}" aria-label="Delete goal ${esc(g.name)}">✕</button></div>
      <progress max="${g.target}" value="${Math.min(now, g.target)}" aria-label="${esc(g.name)}"></progress>
      <p><strong>${now}</strong> of ${g.target}${now >= g.target ? ', goal reached!' : ''}</p>
      ${g.version ? `<p class="muted small">Your best single set of: ${version(g.version)?.name}</p>`
        : `<label>Update progress<input data-goal="${i}" inputmode="decimal" value="${g.current}"></label>`}
    </section>`;
  }).join('');
  return `${cards}<section class="card"><form id="goal-form">
    <h2>New goal</h2>
    <label>Name<input name="name" required maxlength="60" placeholder="20 strict dips"></label>
    <label>Target number<input name="target" required inputmode="decimal" placeholder="20"></label>
    <label>Track progress from<select name="version"><option value="">I’ll update it myself</option>
      ${allVersions.map((v) => `<option value="${v.id}">Best reps: ${v.name}</option>`).join('')}</select></label>
    <button class="primary">Add goal</button></form></section>`;
}

// ---------- Actions ----------
const actions = {
  start() {
    store.active = { start: Date.now(), restEnd: null, items: WORKOUT.map(newItem) };
    keepAwake();
    scrollTo(0, 0);
  },
  async finish() {
    const items = store.active.items.map((x) => ({
      version: x.version,
      note: x.note.trim(),
      sets: x.sets.filter((s) => s.done).map((s) => (version(x.version).kg == null
        ? { reps: number(s.reps) } : { kg: number(s.kg), reps: number(s.reps) })),
    })).filter((x) => x.sets.length);
    if (!items.length) {
      await ask('Tick at least one set before you finish.', 'OK');
      return;
    }
    const open = store.active.items.reduce((n, x) => n + x.sets.filter((s) => !s.done).length, 0);
    if (!await ask(open ? `Finish workout? ${plural(open, 'set')} not ticked won’t be saved.` : 'Finish workout?', 'Finish')) return;
    store.history.push({ start: store.active.start, end: Date.now(), items });
    endWorkout();
    tab = 'memories';
    scrollTo(0, 0);
  },
  async discard() {
    if (await ask('Discard this workout? Nothing from it will be saved.', 'Discard')) endWorkout();
  },
  rest({ by }) {
    store.rest = Math.min(900, Math.max(15, store.rest + Number(by)));
  },
  // One tap starts every figure and keeps them moving until the app is closed.
  play() {
    moving = true;
    for (const button of document.querySelectorAll('[data-action=play]')) {
      const id = button.dataset.version;
      button.previousElementSibling.outerHTML = FIGURES.svg(id, version(id).name, true);
      button.remove();
    }
    return false;
  },
  'skip-rest'() { stopRest(); },
  level({ i, by }) {
    const ex = exercise(store.active.items[i].ex);
    store.levels[ex.id] = ex.versions[levelOf(ex) + Number(by)].id;
    const { note } = store.active.items[i];
    store.active.items[i] = { ...newItem(ex), note };
  },
  'add-set'({ i }) { store.active.items[i].sets.push({ kg: '', reps: '', done: false }); },
  'remove-set'({ i, j }) { store.active.items[i].sets.splice(j, 1); },
  tick({ i, j }) {
    const s = store.active.items[i].sets[j];
    if (s.done) { s.done = false; return; }
    // Empty fields take the grey number shown in them.
    for (const el of document.querySelectorAll(`input[data-i="${i}"][data-j="${j}"]`)) {
      const value = number(el.value.trim() || el.placeholder);
      if (value == null || (el.dataset.field === 'reps' && !Number.isInteger(value))) {
        el.focus();
        el.select();
        return false;
      }
      s[el.dataset.field] = String(value);
    }
    s.done = true;
    store.active.restEnd = Date.now() + store.rest * 1000;
    restOver = false;
  },
  async 'delete-workout'({ i }) {
    if (await ask(`Delete the workout from ${day(store.history[i].start)}? This can’t be undone.`, 'Delete')) store.history.splice(i, 1);
  },
  async 'delete-goal'({ i }) {
    if (await ask(`Delete the goal “${store.goals[i].name}”?`, 'Delete')) store.goals.splice(i, 1);
  },
};

function endWorkout() {
  stopRest();
  store.active = null;
  wakeLock?.release();
  wakeLock = null;
}

document.addEventListener('click', async (e) => {
  unlockSound();
  const b = e.target.closest('button');
  if (b?.dataset.tab) {
    tab = b.dataset.tab;
    render();
    scrollTo(0, 0);
  } else if (b?.dataset.action) {
    // An action returns false when nothing changed and the screen should stay as it is.
    if (await actions[b.dataset.action](b.dataset) === false) return;
    save();
    render();
  }
});

$('view').addEventListener('input', (e) => {
  const { i, j, field, goal } = e.target.dataset;
  if (goal != null) {
    const value = number(e.target.value);
    if (value == null) return;
    store.goals[goal].current = value;
  } else if (field === 'note') store.active.items[i].note = e.target.value;
  else if (field) store.active.items[i].sets[j][field] = e.target.value;
  else return;
  save();
});
$('view').addEventListener('change', (e) => { if (e.target.dataset.goal != null) render(); });

$('view').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target.elements;
  const target = number(f.target.value);
  if (!target) { f.target.focus(); f.target.select(); return; }
  store.goals.push({ id: Date.now(), name: f.name.value.trim() || 'Goal', target, version: f.version.value || null, current: 0 });
  save();
  render();
});

// ---------- Clock, rest timer, sound ----------
let restOver = false;
let audio = null;
let wakeLock = null;

function tick() {
  const a = store.active;
  if (a) $('clock').textContent = time(Date.now() - a.start);
  $('rest').hidden = !a?.restEnd;
  if (!a?.restEnd) return;
  const left = a.restEnd - Date.now();
  if (left <= 0 && !restOver) {
    restOver = true;
    beep();
    navigator.vibrate?.([400, 150, 400, 150, 400]);
  }
  $('rest').classList.toggle('over', left <= 0);
  $('rest-label').textContent = left <= 0 ? 'Rest is over' : 'Rest';
  $('rest-time').textContent = left <= 0 ? 'Go!' : time(left + 999);
}
setInterval(tick, 250);

function stopRest() {
  if (store.active) store.active.restEnd = null;
  restOver = false;
}

// Browsers only allow sound after a tap, so every tap makes sure it is ready.
function unlockSound() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
}

function beep() {
  if (!audio) return;
  for (let n = 0; n < 3; n++) {
    const at = audio.currentTime + n * 0.35;
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    osc.frequency.value = 880;
    vol.gain.setValueAtTime(0.5, at);
    vol.gain.exponentialRampToValueAtTime(0.001, at + 0.25);
    osc.connect(vol).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.25);
  }
}

async function keepAwake() {
  try {
    wakeLock = await navigator.wakeLock?.request('screen');
  } catch { /* Refused, for example in battery saver. The timers still work. */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && store.active) keepAwake();
});

// ---------- Start ----------
if (store.active?.restEnd && store.active.restEnd < Date.now()) store.active.restEnd = null;
if (store.active) keepAwake();
render();
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js');
