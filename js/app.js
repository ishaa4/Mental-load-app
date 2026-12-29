// Mental Load Mandala: interactive demo
// Everything runs in the browser with sample data. Changes are saved in this browser only.

const STORAGE_KEY = 'mental-load-demo-v1';
const RING_ORDER = ['daily', 'weekly', 'mental'];

let state = loadState();
let currentScreen = 'week';
let showAddForm = false;
let toastTimer = null;

/* ---------- Saving ---------- */

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) { /* storage blocked: start fresh */ }
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
}

/* ---------- Helpers ---------- */

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function other(person) {
  return person === 'claire' ? 'phil' : 'claire';
}

// Claire's share of one ring (0 to 1), counting only tasks that have an owner
function ringShare(ring, tasks = state.tasks) {
  let claire = 0, total = 0;
  tasks.forEach(t => {
    if (t.ring !== ring || !t.owner) return;
    total += t.effort;
    if (t.owner === 'claire') claire += t.effort;
  });
  return total === 0 ? state.agreed / 100 : claire / total;
}

function allShares(tasks = state.tasks) {
  return RING_ORDER.map(r => ringShare(r, tasks));
}

function shownShares(shares) {
  return shares.map(s => displayShare(s, state.agreed));
}

function pct(share) {
  return Math.round(share * 100);
}

// How far each ring is from the agreed split; positive = leaning to Claire
function gaps(shares = allShares()) {
  return shares.map(s => s - state.agreed / 100);
}

function worstRing(shares = allShares()) {
  const g = gaps(shares);
  let worst = 0;
  g.forEach((v, i) => { if (Math.abs(v) > Math.abs(g[worst])) worst = i; });
  return { ring: RING_ORDER[worst], gap: g[worst] };
}

function statusFor(gap) {
  const size = Math.abs(gap);
  if (size <= 0.05) return 'Balanced';
  if (size <= 0.12) return 'Close';
  return `Leaning to ${PEOPLE[gap > 0 ? 'claire' : 'phil'].name}`;
}

/* ---------- Rebalance suggestions ---------- */

function suggestions() {
  const { ring, gap } = worstRing();
  if (Math.abs(gap) <= 0.05) return [];

  const heavy = gap > 0 ? 'claire' : 'phil';
  const light = other(heavy);

  const candidates = state.tasks
    .filter(t => t.ring === ring && !state.dismissed.includes(t.id))
    .filter(t => t.owner === heavy || t.owner === null)
    .sort((a, b) => (a.owner === null ? -1 : 0) - (b.owner === null ? -1 : 0) || b.effort - a.effort);

  const picks = [];
  let working = state.tasks.map(t => ({ ...t }));

  for (const task of candidates) {
    if (picks.length === 2) break;
    const before = ringShare(ring, working);
    const trial = working.map(t => (t.id === task.id ? { ...t, owner: light } : t));
    const after = ringShare(ring, trial);
    // Only suggest swaps that bring the ring closer to the agreed split
    const target = state.agreed / 100;
    if (Math.abs(after - target) >= Math.abs(before - target)) continue;
    working = trial;
    picks.push({ task, to: light, ring, before, after });
  }

  return picks;
}

function sharesAfterSuggestions(picks) {
  const ids = picks.map(p => p.task.id);
  const moved = state.tasks.map(t => {
    const pick = picks.find(p => p.task.id === t.id);
    return ids.includes(t.id) ? { ...t, owner: pick.to } : t;
  });
  return allShares(moved);
}

/* ---------- Small pieces of UI ---------- */

function splitBar(ring, share) {
  const gap = share - state.agreed / 100;
  const claire = pct(share);
  return `
    <div class="split">
      <div class="split-head"><strong>${RINGS[ring].label} · ${RINGS[ring].position}</strong><span class="small">${statusFor(gap)}</span></div>
      <div class="split-bar" aria-hidden="true">
        <div class="phil" style="width:${100 - claire}%"></div>
        <div class="claire" style="width:${claire}%"></div>
        <div class="target" style="left:calc(${100 - state.agreed}% - 1px)"></div>
      </div>
      <div class="split-foot"><span>Phil ${100 - claire}%</span><span>Claire ${claire}%</span></div>
    </div>`;
}

function taskCard(task) {
  const owner = task.owner ? `<span class="owner ${task.owner}">${PEOPLE[task.owner].name}</span>` : '';
  const status = task.confirmed
    ? '<span class="ok">✓ Confirmed</span>'
    : `<button type="button" class="confirm" data-action="confirm" data-id="${task.id}">Confirm as ${PEOPLE[other(task.owner)].name}</button>`;
  return `
    <article class="card task">
      <div class="task-head"><span class="task-title">${escapeHTML(task.title)}</span>${owner}</div>
      <div class="tags">
        <span class="tag">${RINGS[task.ring].label}</span>
        <span class="tag">${escapeHTML(task.source)}</span>
        ${status}
      </div>
    </article>`;
}

/* ---------- Screens ---------- */

function weekScreen() {
  const shares = allShares();
  const { ring, gap } = worstRing(shares);
  const balanced = Math.abs(gap) <= 0.05;
  const heavy = gap > 0 ? 'claire' : 'phil';

  const examples = state.tasks
    .filter(t => t.ring === ring && t.owner === heavy)
    .sort((a, b) => b.effort - a.effort)
    .slice(0, 3)
    .map(t => escapeHTML(t.title.replace(/\s*\(.*\)$/, '')))
    .join(', ');

  const insight = balanced
    ? `<p>Your week matches the split you agreed on. Nice work, both of you.</p>`
    : `<p>The <b>${RINGS[ring].label.toLowerCase()}</b> ring leaned toward ${PEOPLE[heavy].name} this week (${examples}).</p>
       <button type="button" class="btn" data-go="rebalance">See ways to rebalance</button>`;

  const unclaimed = state.tasks.filter(t => !t.owner).length;

  return `
    <header>
      <div class="eyebrow">Sunday reveal</div>
      <h1>Your week together</h1>
      <div class="sub">This week · Claire &amp; Phil</div>
    </header>
    <div class="mandala-wrap">${mandalaSVG(shownShares(shares), { label: 'This week’s mandala. Phil is the left half, Claire the right half.' })}</div>
    <div class="legend">
      <span><i class="dot phil"></i>Phil · left</span>
      <span><i class="dot claire"></i>Claire · right</span>
      <span>Symmetric = your agreed split</span>
    </div>
    <section class="card">
      ${RING_ORDER.map((r, i) => splitBar(r, shares[i])).join('')}
    </section>
    <section class="card warm">${insight}</section>
    ${unclaimed ? `<button type="button" class="link-btn center" data-go="log">${unclaimed} task${unclaimed > 1 ? 's' : ''} still need${unclaimed > 1 ? '' : 's'} an owner</button>` : ''}`;
}

function logScreen() {
  const unclaimed = state.tasks.filter(t => !t.owner);
  const owned = state.tasks.filter(t => t.owner).slice().reverse();

  const claimCards = unclaimed.map(t => `
    <section class="card dashed">
      <div class="eyebrow">Needs an owner</div>
      <div class="task-title">${escapeHTML(t.title)}</div>
      <div class="small">${RINGS[t.ring].label} · ${escapeHTML(t.source)}</div>
      <div class="btn-row">
        <button type="button" class="btn phil" data-action="claim" data-id="${t.id}" data-who="phil">Phil’s on it</button>
        <button type="button" class="btn claire" data-action="claim" data-id="${t.id}" data-who="claire">Claire’s on it</button>
      </div>
    </section>`).join('');

  const form = showAddForm ? `
    <form class="card form" data-form="add">
      <div class="field">
        <label for="task-title">What got done?</label>
        <input id="task-title" name="title" type="text" required maxlength="80" placeholder="e.g. Booked the plumber">
      </div>
      <div class="btn-row">
        <div class="field">
          <label for="task-ring">Type</label>
          <select id="task-ring" name="ring">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly &amp; money</option>
            <option value="mental" selected>Mental load</option>
          </select>
        </div>
        <div class="field">
          <label for="task-who">Who did it?</label>
          <select id="task-who" name="owner">
            <option value="claire">Claire</option>
            <option value="phil">Phil</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="task-effort">Effort</label>
        <select id="task-effort" name="effort">
          <option value="1">Quick (minutes)</option>
          <option value="2" selected>Medium (an hour or so)</option>
          <option value="3">Big (lots of planning)</option>
        </select>
      </div>
      <div class="btn-row">
        <button type="button" class="btn ghost" data-action="cancel-add">Cancel</button>
        <button type="submit" class="btn">Add task</button>
      </div>
    </form>` : `<button type="button" class="btn" data-action="open-add">+ Log a task</button>`;

  return `
    <header>
      <h1>Who did what</h1>
      <div class="sub">Most of this filled itself in. Tap to claim the rest.</div>
    </header>
    ${claimCards}
    ${form}
    <div class="eyebrow muted">This week</div>
    ${owned.map(taskCard).join('')}`;
}

function rebalanceScreen() {
  const picks = suggestions();
  const now = allShares();

  if (picks.length === 0) {
    return `
      <header>
        <h1>Trade a petal</h1>
        <div class="sub">Small swaps that even out your mandala.</div>
      </header>
      <div class="mandala-wrap">${mandalaSVG(shownShares(now), { size: 200, guides: false, label: 'Current mandala' })}</div>
      <section class="card warm"><p>You’re within your agreed split on every ring. Nothing to trade this week.</p></section>
      <div class="small center">Your agreed split is Claire ${state.agreed} · Phil ${100 - state.agreed} ·
        <button type="button" class="link-btn" data-go="timeline">change</button></div>`;
  }

  const after = sharesAfterSuggestions(picks);
  const cards = picks.map(p => `
    <section class="card">
      <div class="task-title">${PEOPLE[p.to].name} takes “${escapeHTML(p.task.title)}”</div>
      <div class="small">${p.task.owner ? `Currently ${PEOPLE[p.task.owner].name}’s` : 'Nobody owns this yet'} · ${RINGS[p.ring].label}</div>
      <div style="font-size:13px">${RINGS[p.ring].label}: <b>Claire ${pct(p.before)}%</b> → <b class="ok">Claire ${pct(p.after)}%</b></div>
      <div class="btn-row">
        <button type="button" class="btn" data-action="accept" data-id="${p.task.id}" data-to="${p.to}">Propose to ${PEOPLE[p.to].name}</button>
        <button type="button" class="btn ghost" data-action="dismiss" data-id="${p.task.id}">Not now</button>
      </div>
    </section>`).join('');

  return `
    <header>
      <h1>Trade a petal</h1>
      <div class="sub">Small swaps that would even out the ${RINGS[picks[0].ring].label.toLowerCase()} ring. Nothing changes until you both agree.</div>
    </header>
    <section class="card compare">
      <figure>${mandalaSVG(shownShares(now), { size: 120, guides: false, label: 'Now' })}<figcaption>Now</figcaption></figure>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5D6270" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M14 7l5 5-5 5"/></svg>
      <figure>${mandalaSVG(shownShares(after), { size: 120, guides: false, label: 'After these swaps' })}<figcaption>After ${picks.length > 1 ? 'both swaps' : 'this swap'}</figcaption></figure>
    </section>
    ${cards}
    <div class="small center">Your agreed split is Claire ${state.agreed} · Phil ${100 - state.agreed} ·
      <button type="button" class="link-btn" data-go="timeline">change</button></div>`;
}

function timelineScreen() {
  const nowShares = allShares();
  const months = HISTORY.map(h => `
    <div class="month${h.flag ? ' flag' : ''}">
      ${mandalaSVG(h.shares.map(s => displayShare(s, state.agreed)), { size: 92, guides: false, label: `${h.month} mandala` })}
      <b>${h.month}</b><span>${h.note}</span>
    </div>`).join('') + `
    <div class="month now">
      ${mandalaSVG(shownShares(nowShares), { size: 92, guides: false, label: 'This month’s mandala' })}
      <b>Dec</b><span>This month · live</span>
    </div>`;

  const mental = pct(nowShares[2]);

  return `
    <header><h1>How your shape changed</h1></header>
    <div class="months">${months}</div>
    <section class="card warm">
      <p>Since <b>Phil’s new job in September</b>, the outer ring drifted toward Claire. Right now Claire carries <b>${mental}%</b> of the mental load.</p>
    </section>
    <section class="card form">
      <div class="split-head"><strong>Your agreed shape</strong><strong id="agreed-label">Claire ${state.agreed} · Phil ${100 - state.agreed}</strong></div>
      <div class="small">Fair isn’t always 50/50. Phil works longer hours, so you agreed on this. The mandala measures against it.</div>
      <label for="agreed">Adjust together</label>
      <input id="agreed" type="range" min="30" max="70" step="1" value="${state.agreed}">
    </section>
    <button type="button" class="link-btn center" data-action="reset">Reset demo data</button>`;
}

const SCREENS = {
  week: weekScreen,
  log: logScreen,
  rebalance: rebalanceScreen,
  timeline: timelineScreen
};

/* ---------- Rendering ---------- */

function render() {
  const screen = document.getElementById('screen');
  screen.innerHTML = SCREENS[currentScreen]();
  document.querySelectorAll('.tabbar button').forEach(b => {
    b.classList.toggle('active', b.dataset.go === currentScreen);
  });
}

function go(name) {
  if (!SCREENS[name]) return;
  currentScreen = name;
  showAddForm = false;
  history.replaceState(null, '', '#' + name);
  render();
  document.getElementById('screen').scrollTop = 0;
}

function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

function updateTask(id, changes) {
  state.tasks = state.tasks.map(t => (t.id === id ? { ...t, ...changes } : t));
  saveState();
}

/* ---------- Events ---------- */

document.addEventListener('click', e => {
  const nav = e.target.closest('[data-go]');
  if (nav) { go(nav.dataset.go); return; }

  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  const task = state.tasks.find(t => t.id === id);

  switch (btn.dataset.action) {
    case 'claim':
      updateTask(id, { owner: btn.dataset.who, confirmed: true });
      toast(`${PEOPLE[btn.dataset.who].name} is on “${task.title}”. The mandala updated.`);
      break;
    case 'confirm':
      updateTask(id, { confirmed: true });
      toast('Confirmed. Thanks for noticing!');
      break;
    case 'accept':
      updateTask(id, { owner: btn.dataset.to, confirmed: true });
      toast(`${PEOPLE[btn.dataset.to].name} said yes. “${task.title}” is theirs now.`);
      break;
    case 'dismiss':
      state.dismissed.push(id);
      saveState();
      break;
    case 'open-add':
      showAddForm = true;
      render();
      document.getElementById('task-title').focus();
      return;
    case 'cancel-add':
      showAddForm = false;
      break;
    case 'reset':
      state = structuredClone(DEFAULT_STATE);
      saveState();
      toast('Demo data reset.');
      break;
  }
  render();
});

document.addEventListener('submit', e => {
  if (e.target.dataset.form !== 'add') return;
  e.preventDefault();
  const data = new FormData(e.target);
  const title = String(data.get('title')).trim();
  if (!title) return;

  state.tasks.push({
    id: state.nextId++,
    title,
    ring: data.get('ring'),
    owner: data.get('owner'),
    effort: Number(data.get('effort')),
    source: 'Tapped',
    confirmed: false
  });
  saveState();
  showAddForm = false;
  toast('Added. Your partner will be asked to confirm.');
  render();
});

document.addEventListener('input', e => {
  if (e.target.id !== 'agreed') return;
  state.agreed = Number(e.target.value);
  saveState();
  document.getElementById('agreed-label').textContent = `Claire ${state.agreed} · Phil ${100 - state.agreed}`;
  // Redraw the month mandalas without rebuilding the slider
  const months = document.querySelector('.months');
  const temp = document.createElement('div');
  temp.innerHTML = timelineScreen();
  months.replaceWith(temp.querySelector('.months'));
  const insight = temp.querySelector('.card.warm');
  document.querySelector('.card.warm').replaceWith(insight);
});

/* ---------- Start ---------- */

const startScreen = location.hash.slice(1);
go(SCREENS[startScreen] ? startScreen : 'week');
