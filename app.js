{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clone = o => JSON.parse(JSON.stringify(o));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// ---------- dates (always the phone's local day) ----------
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const at = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (k, n) => { const d = at(k); d.setDate(d.getDate() + n); return key(d); };
const today = () => key(new Date());
const hhmm = () => new Date().toTimeString().slice(0, 5);
const weekStart = k => add(k, -((at(k).getDay() + 6) % 7));

// ---------- what gets saved ----------
const DEFAULTS = {
  profile: { name: '', pet: 'Mochi', goal: null, avatar: { hair: 'wavy', hairColour: 'brown', skin: 'peach', glasses: 'none', facial: 'none', outfit: 'navy' }, owned: {}, on: [] },
  plan: { todos: [], schedule: [['07:00', 'Wake up'], ['07:45', 'Breakfast'], ['10:00', 'Work starts', 'weekday'], ['12:30', 'Lunch'], ['18:00', 'Work ends', 'weekday'], ['18:30', 'Gym'], ['19:30', 'Dinner'], ['22:30', 'Wind down']].map(([time, title, days = 'all'], i) => ({ id: 's' + i, time, title, days })) },
};
const EMPTY_DAY = { foods: [], workouts: [], ticks: [], claims: {} };
const docs = {}; // id -> saved document: profile, plan, d-YYYY-MM-DD
const doc = id => docs[id] ? { ...(DEFAULTS[id] || EMPTY_DAY), ...docs[id] } : (DEFAULTS[id] || EMPTY_DAY);
const P = () => { const p = doc('profile'); return { ...p, avatar: { ...DEFAULTS.profile.avatar, ...p.avatar } }; };
const plan = () => doc('plan'), day = k => doc('d-' + k);

let store = null, ready = false, notice = '', dirty = new Set(), busy = new Set();
const LOCAL = 'my-day.v1';
const solo = !window.claude?.use; // true for the installed Home Screen version, false inside Claude
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// Change one document, redraw, then save it. One write at a time per document.
function change(id, fn) {
  if (!ready) { toast('Still opening your diary. Try again in a moment.'); return false; }
  const d = clone(id === 'profile' ? P() : doc(id)); fn(d); docs[id] = d; dirty.add(id); render(); flush(id); return true;
}
async function flush(id) {
  if (busy.has(id) || !dirty.has(id)) return;
  busy.add(id); dirty.delete(id);
  const slow = setTimeout(() => setNotice('Not saved yet. Keep the app open and it will keep trying.'), 7000);
  try {
    if (store) await store.doc(id).set(clone(docs[id])); else localStorage.setItem(LOCAL, JSON.stringify(docs));
    if (!dirty.size && notice.startsWith('Not saved')) setNotice('');
  } catch (e) {
    dirty.add(id);
    setNotice(e?.code === 'quota_exceeded' ? 'Storage is full, so new entries are not being saved.' : 'Not saved yet. Keep the app open and it will keep trying.');
    setTimeout(() => flush(id), 8000 + Math.random() * 3000);
    clearTimeout(slow); busy.delete(id); return;
  }
  clearTimeout(slow); busy.delete(id); if (dirty.has(id)) flush(id);
}
addEventListener('online', () => [...dirty].forEach(flush));
function setNotice(t) { if (notice !== t) { notice = t; render(); } }
function useLocal(msg) { store = null; try { Object.assign(docs, JSON.parse(localStorage.getItem(LOCAL) || '{}')); } catch { /* storage blocked */ } ready = true; notice = msg; render(); }
let sample = null, canPhoto = false;
async function connect() {
  if (solo) { navigator.storage?.persist?.().catch(() => {}); return useLocal(installed ? '' : 'Install first: tap Share, then Add to Home Screen. Open the app from its icon before you log anything, because entries made here stay in Safari.'); }
  claude.use('sample').then(async s => { sample = s; if (s) try { canPhoto = !!(await s.limits()).images; } catch { /* text only */ } });
  const late = setTimeout(() => setNotice('Can’t reach your diary yet. Still trying.'), 10000);
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id();
  if (!db || !id) { clearTimeout(late); return useLocal('You’re not signed in, so entries stay in this browser only.'); }
  store = db.collection('data/users/' + id);
  store.onSnapshot(snap => {
    snap.docs.forEach(s => { if (!dirty.has(s.id) && !busy.has(s.id)) docs[s.id] = s.data(); });
    if (!snap.metadata.fromCache) { clearTimeout(late); ready = true; if (/reach|Opening/.test(notice)) notice = ''; }
    render();
  }, () => { clearTimeout(late); ready = false; notice = 'Your diary closed. Reopen the app to keep logging.'; render(); });
}

// ---------- game rules (all worked out from the days, never stored) ----------
const allDays = () => Object.keys(docs).filter(k => k.startsWith('d-')).map(k => [k.slice(2), day(k.slice(2))]);
const claimSum = d => Object.values(d.claims || {}).reduce((a, b) => a + b, 0);
const dayCoins = d => Math.min(d.foods.length, 4) * 5 + Math.min(d.workouts.length, 2) * 10 + Math.min(d.ticks.length, 10) + claimSum(d);
const earned = () => allDays().reduce((s, [, d]) => s + dayCoins(d), 0);
const coins = () => Math.max(0, 60 + earned() - Object.values(P().owned).reduce((a, b) => a + b, 0));
const logged = k => { const d = day(k); return d.foods.length + d.workouts.length > 0; };
function streak() { let k = today(), n = 0; if (!logged(k)) k = add(k, -1); while (logged(k)) { n++; k = add(k, -1); } return n; }
const kcal = d => d.foods.reduce((s, f) => s + f.kcal, 0), mins = d => d.workouts.reduce((s, w) => s + w.min, 0);
const claimsDone = () => allDays().reduce((s, [, d]) => s + Object.keys(d.claims || {}).length, 0);
const dueOn = (s, k) => { const w = at(k).getDay(), end = w === 0 || w === 6; return s.days === 'weekday' ? !end : s.days === 'weekend' ? end : true; };
const schedule = k => plan().schedule.filter(s => dueOn(s, k)).sort((a, b) => a.time.localeCompare(b.time));
const ticked = k => { const d = day(k); return schedule(k).filter(s => d.ticks.includes(s.id)).length + plan().todos.filter(t => t.done === k).length; };
function quests(k) {
  const d = day(k), n = at(k).getDate(), has = m => d.foods.some(f => f.meal === m) ? 1 : 0;
  const eat = [['Log 2 meals', d.foods.length, 2], ['Log your breakfast', has('Breakfast'), 1], ['Log 3 meals', d.foods.length, 3], ['Log your dinner', has('Dinner'), 1]][n % 4];
  const move = [['Move for 20 minutes', mins(d), 20], ['Move for 10 minutes', mins(d), 10], ['Move for 30 minutes', mins(d), 30]][n % 3];
  const todo = [['Tick off 4 things', ticked(k), 4], ['Tick off 3 things', ticked(k), 3], ['Tick off 5 things', ticked(k), 5]][n % 3];
  return [['eat', ...eat], ['move', ...move], ['tick', ...todo]].map(([id, title, v, goal]) => ({ id, title, v: Math.min(v, goal), goal, claimed: !!d.claims?.[id], ok: v >= goal }));
}

// ---------- food ----------
// Typical single portions. Rough guides, always editable before saving.
const FOODS = [
  ['basil', 'Basil pork, egg & rice', 'กะเพราหมูไข่ดาว', 630, 'LD'], ['skewer', 'Grilled pork skewers (3)', 'หมูปิ้ง', 330, 'BS'], ['boat', 'Boat noodles', 'ก๋วยเตี๋ยวเรือ', 330, 'L'], ['chicken', 'Chicken rice', 'ข้าวมันไก่', 600, 'LD'],
  ['padthai', 'Pad thai', 'ผัดไทย', 550, 'LD'], ['tomyum', 'Tom yum noodles', 'ก๋วยเตี๋ยวต้มยำ', 380, 'L'], ['fried', 'Fried rice & egg', 'ข้าวผัดไข่', 560, 'LD'], ['curry', 'Green curry & rice', 'แกงเขียวหวาน', 480, 'LD'],
  ['salad', 'Papaya salad', 'ส้มตำ', 120, 'LD'], ['clear', 'Clear noodle soup', 'ก๋วยเตี๋ยวน้ำใส', 300, 'LD'], ['congee', 'Rice porridge & egg', 'โจ๊กใส่ไข่', 270, 'BN'], ['steak', 'Grilled chicken & veg', 'ไก่ย่างกับผัก', 350, 'D'],
  ['boiled', 'Boiled egg', 'ไข่ต้ม', 75, 'BSN'], ['toast', 'Buttered toast', 'ขนมปังปิ้ง', 180, 'B'], ['yogurt', 'Yogurt & granola', 'โยเกิร์ตกราโนลา', 220, 'BSN'], ['banana', 'Banana', 'กล้วยหอม', 105, 'BSN'], ['fruit', 'Fresh fruit', 'ผลไม้สด', 80, 'SN'],
  ['americano', 'Iced americano', 'อเมริกาโน่เย็น', 15, 'BS'], ['latte', 'Iced latte', 'ลาเต้เย็น', 180, 'BS'], ['tea', 'Thai milk tea', 'ชาไทยเย็น', 300, 'S'], ['matcha', 'Iced matcha latte', 'มัทฉะลาเต้เย็น', 220, 'S'], ['mango', 'Mango sticky rice', 'ข้าวเหนียวมะม่วง', 480, 'S'], ['sweet', 'Slice of cake', 'เค้ก', 350, 'S'],
].map(([art, name, th, kcal, when]) => ({ art, name, th, kcal, when }));
const MEALS = ['Breakfast', 'Lunch', 'Snack', 'Dinner', 'Late bite'];
const mealAt = t => t < '10:30' && t >= '04:00' ? 'Breakfast' : t < '15:00' && t >= '04:00' ? 'Lunch' : t < '17:30' && t >= '04:00' ? 'Snack' : t < '21:30' && t >= '04:00' ? 'Dinner' : 'Late bite';
const LETTER = { Breakfast: 'B', Lunch: 'L', Snack: 'S', Dinner: 'D', 'Late bite': 'N' };
function suggestions(meal) { // what you usually have at this meal first, then ideas
  const seen = new Map();
  allDays().sort((a, b) => b[0].localeCompare(a[0])).slice(0, 45).forEach(([, d]) => d.foods.filter(f => f.meal === meal).forEach(f => { const e = seen.get(f.name) || { ...f, n: 0 }; e.n++; seen.set(f.name, e); }));
  const mine = [...seen.values()].sort((a, b) => b.n - a.n).slice(0, 4), names = new Set(mine.map(f => f.name));
  return [...mine, ...FOODS.filter(f => f.when.includes(LETTER[meal]) && !names.has(f.name))].slice(0, 9);
}
const foodArt = a => (Object.hasOwn(FOOD_ART, a) ? FOOD_ART[a] : FOOD_ART.any)();

const SHOP = {
  Clothes: Object.entries(OUTFITS).filter(([, o]) => o.cost).map(([id, o]) => ({ id, name: o.name, cost: o.cost, k: 'fit' })),
  Room: [['cushion', 'Coral pet bed', 50], ['rugstripe', 'Peach rug', 70], ['lights', 'Fairy lights', 90], ['painting', 'Sunset painting', 110], ['guitar', 'Guitar', 180]].map(([id, name, cost]) => ({ id, name, cost, k: 'item' })),
  Puppy: [['bandana', 'Red bandana', 40], ['bow', 'Bow tie', 60], ['party', 'Party hat', 80]].map(([id, name, cost]) => ({ id, name, cost, k: 'item' })),
};

// ---------- screen state ----------
let ui = { tab: 'home', date: today(), shop: 'Clothes', sheet: null }, bubble = null, happyUntil = 0, lastDay = today();
const TABS = ['home', 'day', 'quests', 'shop'];
function cheer(text) { bubble = { text, until: Date.now() + 9000 }; happyUntil = Date.now() + 9000; setTimeout(render, 9200); }
function look() {
  const h = new Date().getHours(), p = P(), last = day(today()).workouts.reduce((m, w) => Math.max(m, w.ts || 0), 0);
  return { mood: Date.now() < happyUntil ? 'happy' : h >= 22 || h < 5 ? 'sleepy' : 'calm', outfit: Date.now() - last < 2 * 36e5 && last > (p.dressed || 0) ? 'gym' : p.avatar.outfit };
}
function says() {
  if (bubble && Date.now() < bubble.until) return bubble.text;
  if (!ready) return 'Opening your diary…';
  const h = new Date().getHours(), t = hhmm(), d = day(today()), meal = mealAt(t), next = schedule(today()).find(s => !d.ticks.includes(s.id) && s.time >= t);
  if (quests(today()).some(q => q.ok && !q.claimed)) return 'A quest is ready to claim!';
  if (h >= 22 || h < 5) return 'Time to wind down';
  if (!d.foods.some(f => f.meal === meal) && meal !== 'Snack') return `What’s for ${meal.toLowerCase()}?`;
  return next ? `Next: ${next.title}, ${next.time}` : `${P().pet} is happy you’re here`;
}

const dress = i => P().on.includes(i);
const hud = () => `<span class="pill" aria-label="${streak()} day streak">${flame(logged(today()))}${streak()}</span><span class="pill" aria-label="${coins()} coins">${coin()}${coins()}</span>`;
const head = t => `<div class="row"><h1 class="grow">${t}</h1>${hud()}</div>${notice ? `<p class="note">${esc(notice)}</p>` : ''}`;
const tripInfo = () => { const n = claimsDone(), i = Math.floor(n / 3); return { i: i % PLACES.length, step: n % 3, got: i }; };

const screens = {
  home() {
    const p = P(), d = day(today()), t = hhmm(), meal = mealAt(t), xp = earned(), trip = tripInfo(), lk = look();
    const next = schedule(today()).find(s => !d.ticks.includes(s.id) && s.time >= t) , open = plan().todos.filter(x => !x.done);
    return `<div class="scene">${room(p.on, new Date().getHours())}<div class="hud"><button class="pill" data-a="me" aria-label="Edit me"><span class="ring" style="--p:${xp % 150 / 1.5}%">${1 + Math.floor(xp / 150)}</span><b>${esc(p.name || 'Edit me')}</b></button>${hud()}</div>
      <div class="bubble">${esc(says())}</div><button class="who" data-a="poke" aria-label="Say hi">${avatar(p.avatar, lk)}</button><button class="dog" data-a="pet" aria-label="Pet ${esc(p.pet)}">${puppy(p.on)}</button></div>
    <div class="panel">${notice ? `<p class="note">${esc(notice)}</p>` : ''}
      <section><h2>${meal === 'Late bite' ? 'Late-night bite?' : `What’s for ${meal.toLowerCase()}?`}</h2><div class="foods"><button class="food go" data-a="add" data-k="food">${canPhoto ? camera() + 'Photo or search' : foodArt('any') + 'Search all food'}</button>${suggestions(meal).map((f, i) => `<button class="food" data-a="quick" data-i="${i}" data-m="${meal}">${foodArt(f.art)}${esc(f.name)}</button>`).join('')}</div></section>
      <button class="card trip" data-a="go" data-t="quests">${postcard(trip.i)}<span style="display:grid;gap:7px"><b>${esc(p.pet)}’s next trip: ${PLACES[trip.i][0]}</b><span class="bar"><i style="width:${trip.step / 3 * 100}%"></i></span><small>${trip.step} of 3 quests</small></span></button>
      <section><h2>Today so far</h2><div class="card nums"><div><b>${kcal(d).toLocaleString()}</b><small>${p.goal ? `of ${p.goal.toLocaleString()} kcal` : 'kcal eaten'}</small></div><div><b>${mins(d)}</b><small>min moved</small></div><div><b>${ticked(today())}</b><small>ticked off</small></div></div></section>
      ${next || open.length ? `<section><h2>Up next</h2><div class="card list">${next ? schedRow(next, today()) : ''}${open.slice(0, 2).map(x => todoRow(x, today())).join('')}</div></section>` : ''}</div>`;
  },
  day() {
    const k = ui.date, d = day(k), now = today(), ws = weekStart(k), future = k > now, p = P();
    const sched = schedule(k), todos = plan().todos.filter(t => k === now || future ? !t.done || t.done === k : t.done === k);
    const title = k === now ? 'Today' : k === add(now, -1) ? 'Yesterday' : k === add(now, 1) ? 'Tomorrow' : at(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    return `<div class="page">${head(title)}<div><div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = add(ws, i); return `<button data-a="date" data-d="${x}" aria-pressed="${x === k}" class="${x === now ? 'now' : logged(x) ? 'has' : ''}" aria-label="${at(x).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}">${at(x).toLocaleDateString('en-GB', { weekday: 'short' })}<span>${at(x).getDate()}</span></button>`; }).join('')}</div>
      <div class="row sp"><button class="link" data-a="date" data-d="${add(k, -7)}">${icon('left')}Week before</button>${k !== now ? `<button class="link" data-a="date" data-d="${now}">Today</button>` : ''}<button class="link" data-a="date" data-d="${add(k, 7)}">Week after${icon('right')}</button></div></div>
      <section><div class="row sp"><h2>Schedule</h2><button class="link" data-a="sched">${icon('plus')}Add</button></div><div class="card list">${sched.map(s => schedRow(s, k)).join('') || '<p class="empty">Nothing planned. Add your first time slot.</p>'}</div></section>
      <section><div class="row sp"><h2>To-do</h2><button class="link" data-a="todo">${icon('plus')}Add</button></div><div class="card list">${todos.map(t => todoRow(t, k)).join('') || `<p class="empty">${k < now ? 'No to-dos finished this day.' : 'All clear.'}</p>`}</div></section>
      ${future ? '' : `<section><div class="row sp"><h2>Food</h2><button class="link" data-a="add" data-k="food">${icon('plus')}Add</button></div><div class="card list">${d.foods.length ? `<div class="item"><div class="grow"><div class="row sp"><b>${kcal(d).toLocaleString()} kcal</b>${p.goal ? `<small>goal ${p.goal.toLocaleString()}</small>` : ''}</div>${p.goal ? `<div class="bar" style="margin-top:5px"><i style="width:${Math.min(100, kcal(d) / p.goal * 100)}%"></i></div>` : ''}</div></div>` : ''}${[...d.foods].sort((a, b) => a.at.localeCompare(b.at)).map(f => `<div class="item"><button class="grow" data-a="editfood" data-id="${esc(f.id)}">${foodArt(f.art)}<span class="t">${esc(f.name)}<small>${esc(f.meal)}, ${esc(f.at)}</small></span><span class="kc">${Number(f.kcal) || 0} kcal</span></button></div>`).join('') || '<p class="empty">Nothing logged yet.</p>'}</div></section>
      <section><div class="row sp"><h2>Workouts</h2><button class="link" data-a="add" data-k="workout">${icon('plus')}Add</button></div><div class="card list">${d.workouts.map(w => `<div class="item"><button class="grow" data-a="editworkout" data-id="${esc(w.id)}">${icon('move')}<span class="t">${esc(w.kind)}${w.note ? `<small>${esc(w.note)}</small>` : ''}</span><span class="kc">${Number(w.min) || 0} min</span></button></div>`).join('') || '<p class="empty">No workouts yet.</p>'}</div></section>`}</div>`;
  },
  quests() {
    const t = tripInfo(), p = P(), got = Math.min(t.got, PLACES.length);
    return `<div class="page">${head('Quests')}<section><div class="hero">${postcard(t.i)}${puppy(p.on)}</div><div class="row sp"><h2>${esc(p.pet)}’s next trip: ${PLACES[t.i][0]}</h2><b>${t.step}/3</b></div><div class="bar"><i style="width:${t.step / 3 * 100}%"></i></div><small>Claim 3 quests to send ${esc(p.pet)} there and keep the postcard.</small></section>
      <section><h2>Today’s quests</h2>${quests(today()).map(q => `<div class="card quest"><div><b>${q.title}</b><br><small>${q.v} of ${q.goal}${q.id === 'move' ? ' min' : ''}</small></div>${q.claimed ? `<span class="link">${icon('check')}Claimed</span>` : `<button class="btn sm${q.ok ? '' : ' alt'}" data-a="claim" data-q="${q.id}" ${q.ok ? '' : 'disabled'}>${coin()}15</button>`}<div class="bar"><i style="width:${q.v / q.goal * 100}%"></i></div></div>`).join('')}</section>
      <section><h2>Postcards (${got} of ${PLACES.length})</h2><div class="grid">${PLACES.map(([n], i) => `<div class="pc"><div>${postcard(i, i >= got)}${i >= got ? icon('lock') : ''}</div>${n}</div>`).join('')}</div></section>
      <section><h2>How you earn coins</h2><div class="card list">${[['Log food (first 4 a day)', 5], ['Log a workout (first 2 a day)', 10], ['Tick a schedule item (first 10)', 1], ['Claim a quest', 15]].map(([a, b]) => `<div class="item"><span class="t">${a}</span><span class="kc">+${b}</span></div>`).join('')}</div></section></div>`;
  },
  shop() {
    const p = P(), c = coins();
    return `<div class="page">${head('Shop')}<div class="seg">${Object.keys(SHOP).map(s => `<button data-a="shoptab" data-s="${s}" aria-pressed="${ui.shop === s}">${s}</button>`).join('')}</div><div class="grid">${SHOP[ui.shop].map(i => {
      const own = i.id in p.owned, on = i.k === 'fit' ? p.avatar.outfit === i.id : dress(i.id);
      return `<div class="card good">${i.k === 'fit' ? avatar(p.avatar, { outfit: i.id, flat: 1, label: i.name }) : ITEM_ART[i.id]()}<span>${i.name}</span>${own ? `<button class="btn sm ${on ? 'alt' : ''}" data-a="wear" data-id="${i.id}" data-k="${i.k}">${on ? (i.k === 'fit' ? 'Wearing' : 'Put away') : i.k === 'fit' ? 'Wear' : 'Use'}</button>` : `<button class="btn sm${c >= i.cost ? '' : ' alt'}" data-a="buy" data-id="${i.id}" data-k="${i.k}" data-c="${i.cost}" aria-label="Buy ${i.name} for ${i.cost} coins">${coin()}${i.cost}</button>`}</div>`; }).join('')}</div></div>`;
  },
};
const schedRow = (s, k) => { const on = day(k).ticks.includes(s.id); return `<div class="item ${on ? 'done' : ''}"><button class="tick" data-a="tick" data-id="${esc(s.id)}" data-d="${k}" aria-pressed="${on}" aria-label="Tick ${esc(s.title)}"><i>${icon('check')}</i></button><button class="grow" data-a="sched" data-id="${esc(s.id)}"><time>${esc(s.time)}</time><span class="t">${esc(s.title)}</span></button></div>`; };
const todoRow = (t, k) => `<div class="item ${t.done ? 'done' : ''}"><button class="tick" data-a="tickTodo" data-id="${esc(t.id)}" data-d="${k}" aria-pressed="${!!t.done}" aria-label="Tick ${esc(t.title)}"><i>${icon('check')}</i></button><button class="grow" data-a="todo" data-id="${esc(t.id)}"><span class="t">${esc(t.title)}</span></button></div>`;

let shown = '';
function render() {
  const el = $('#screen'), top = el.scrollTop, side = el.querySelector('.foods')?.scrollLeft || 0, f = document.activeElement?.closest?.('#screen [data-a]'), sel = f && Object.entries(f.dataset).map(([a, b]) => `[data-${a}="${CSS.escape(b)}"]`).join('');
  el.innerHTML = screens[ui.tab]();
  el.scrollTop = shown === ui.tab ? top : 0; const fs = el.querySelector('.foods'); if (fs && shown === ui.tab) fs.scrollLeft = side; shown = ui.tab;
  if (sel) el.querySelector(sel)?.focus({ preventScroll: true });
  $('#nav').innerHTML = [['home', 'Home'], ['day', 'Day'], 0, ['quests', 'Quests'], ['shop', 'Shop']].map(t => t ? `<button data-a="go" data-t="${t[0]}" ${ui.tab === t[0] ? 'aria-current="page"' : ''}>${icon(t[0])}${t[1]}</button>` : `<button class="add" data-a="add" data-k="food" aria-label="Add food, workout or task">${icon('plus')}</button>`).join('');
}

// ---------- toast with undo ----------
let toastT, undoFn;
function toast(text, undo) {
  const t = $('#toast'); undoFn = undo; t.textContent = text;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { t.classList.remove('on'); undoFn?.(); }; t.append(b); }
  t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 5500);
}
const undoTo = id => { const old = docs[id] ? clone(docs[id]) : clone(DEFAULTS[id] || EMPTY_DAY); return () => change(id, d => { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, old); }); };

// ---------- sheets ----------
const dlg = $('#sheet');
const logDate = () => ui.tab === 'day' && ui.date <= today() ? ui.date : today();
const dateNote = k => k === today() ? '' : `<p class="note">Adding to ${at(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>`;
const top = (t, back) => `<div class="row">${back ? `<button class="x" data-a="back" aria-label="Back">${icon('left')}</button>` : ''}<h2 id="sheet-title" class="grow" style="font-size:23px" tabindex="-1">${t}</h2><button class="x" data-a="close" aria-label="Close">${icon('x')}</button></div>`;
const seg3 = k => `<div class="seg">${[['food', 'Food'], ['workout', 'Workout'], ['todo', 'Task']].map(([a, b]) => `<button data-a="kind" data-k="${a}" aria-pressed="${k === a}">${b}</button>`).join('')}</div>`;
const chips = (name, opts, v) => `<div class="chips">${opts.map(([k, l]) => `<button data-a="set" data-n="${name}" data-v="${esc(k)}" aria-pressed="${String(v) === String(k)}">${l}</button>`).join('')}</div>`;
const field = (n, label, attrs = '') => `<label>${label}<input id="f-${n}" data-f="${n}" value="${esc(ui.sheet[n])}" ${attrs}></label>`;
const KINDS = ['Gym', 'Run', 'Walk', 'Yoga', 'Cycling', 'Swim', 'Dance', 'Other'];
const DAYS = [['all', 'Every day'], ['weekday', 'Weekdays'], ['weekend', 'Weekends']];

const sheets = {
  food: s => `${top('Add food')}${seg3('food')}${dateNote(s.date)}
    ${sample && canPhoto ? `<label class="btn photo">${camera()}Take or choose a photo<input id="photo" type="file" accept="image/*"></label>` : ''}<div id="ask"></div>
    ${field('q', 'Or type what you had', 'placeholder="Search, or describe a meal" autocomplete="off" enterkeyhint="search" maxlength="200"')}<div id="results" class="card list"></div><small>Calories are typical portions, so treat them as a guide.</small>`,
  confirm: s => `${top(s.id ? 'Edit food' : 'Check and save', !s.id)}<div class="row"><span style="width:74px;flex:none">${foodArt(s.art)}</span><div class="grow">${field('name', 'Name', 'maxlength="80"')}</div></div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
    <div class="big">${field('kcal', 'Calories (kcal)', 'type="number" inputmode="numeric" min="0" max="5000"')}</div><div class="lab">Portion${chips('portion', [[.5, 'Half'], [1, '1'], [1.5, '1½'], [2, '2']], s.portion)}</div>
    <div class="lab">Meal${chips('meal', MEALS.map(m => [m, m]), s.meal)}</div>${field('at', 'Time', 'type="time"')}<p class="err" id="err" role="alert"></p><button class="btn" data-a="savefood">${s.id ? 'Save changes' : 'Save food'}</button>${s.id ? '<button class="btn alt" data-a="delfood">Delete</button>' : ''}`,
  workout: s => `${top(s.id ? 'Edit workout' : 'Add workout')}${s.id ? '' : seg3('workout') + dateNote(s.date)}<div class="lab">What did you do?${chips('kind', KINDS.map(k => [k, k]), s.kind)}</div><div class="big">${field('min', 'Minutes', 'type="number" inputmode="numeric" min="1" max="600"')}</div>
    <div class="lab">Quick pick${chips('min', [10, 20, 30, 45, 60].map(n => [n, n]), s.min)}</div><label>Notes (optional)<textarea id="f-note" data-f="note" maxlength="600" placeholder="Squats 3 x 10 at 30 kg">${esc(s.note)}</textarea></label><p class="err" id="err" role="alert"></p><button class="btn" data-a="saveworkout">${s.id ? 'Save changes' : 'Save workout'}</button>${s.id ? '<button class="btn alt" data-a="delworkout">Delete</button>' : ''}`,
  todo: s => `${top(s.id ? 'Edit to-do' : 'Add a task')}${s.id ? '' : seg3('todo')}${field('title', 'What needs doing?', 'maxlength="120" enterkeyhint="done"')}${s.id ? '' : `<div class="lab">Where does it go?${chips('where', [['todo', 'To-do list'], ['sched', 'Daily schedule']], s.where)}</div>`}${s.where === 'sched' ? schedFields(s) : ''}<p class="err" id="err" role="alert"></p><button class="btn" data-a="savetask">Save</button>${s.id ? '<button class="btn alt" data-a="deltodo">Delete</button>' : ''}`,
  sched: s => `${top(s.id ? 'Edit schedule item' : 'Add to schedule')}${field('title', 'Title', 'maxlength="80"')}${schedFields(s)}<p class="err" id="err" role="alert"></p><button class="btn" data-a="savetask">Save</button>${s.id ? '<button class="btn alt" data-a="delsched">Delete</button>' : ''}`,
  me: s => { const p = P(), a = p.avatar, sw = (n, o, v) => `<div class="chips">${Object.entries(o).map(([k, c]) => `<button class="sw" style="background:${c}" data-a="av" data-n="${n}" data-v="${k}" aria-pressed="${v === k}" aria-label="${k}"></button>`).join('')}</div>`, ch = (n, o, v) => `<div class="chips">${Object.entries(o).map(([k, l]) => `<button data-a="av" data-n="${n}" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>`;
    return `${top('Edit me')}<div class="me">${avatar(a, { mood: 'happy' })}</div><div class="seg">${['Hair', 'Face', 'Outfit', 'About'].map(t => `<button data-a="metab" data-t="${t}" aria-pressed="${s.tab === t}">${t}</button>`).join('')}</div>${{
      Hair: `<div class="lab">Style${ch('hair', HAIRS, a.hair)}</div><div class="lab">Colour${sw('hairColour', HAIR_COLOURS, a.hairColour)}</div>`,
      Face: `<div class="lab">Skin${sw('skin', SKINS, a.skin)}</div><div class="lab">Glasses${ch('glasses', GLASSES, a.glasses)}</div><div class="lab">Facial hair${ch('facial', FACIAL, a.facial)}</div>`,
      Outfit: `${ch('outfit', Object.fromEntries(Object.entries(OUTFITS).filter(([k, o]) => !o.cost || k in p.owned).map(([k, o]) => [k, o.name])), a.outfit)}<small>Find more clothes in the Shop. After a workout you wear your gym set for two hours.</small>`,
      About: `<label>Your name<input id="f-name" data-p="name" value="${esc(p.name)}" maxlength="24" autocomplete="off"></label><label>Puppy’s name<input id="f-pet" data-p="pet" value="${esc(p.pet)}" maxlength="24" autocomplete="off"></label><label>Daily calorie goal (optional)<input id="f-goal" data-p="goal" type="number" inputmode="numeric" min="0" max="9999" value="${p.goal || ''}"></label><div class="lab">Your diary<div class="chips">${solo ? '<button data-a="backup">Save a backup</button>' : ''}<button data-a="copydiary">Copy my diary</button>${solo ? '<button data-a="restore">Bring in a diary</button>' : ''}</div></div><small>${solo ? 'Entries live only on this phone. Save a backup now and then, and always before deleting the app.' : 'Copy your diary to move it to the Home Screen app.'}</small><p id="said" role="status"></p>`,
    }[s.tab]}<button class="btn" data-a="close">Done</button>`; },
};
sheets.restore = s => `${top('Bring in a diary')}<label>Paste a copied diary<textarea id="f-text" data-f="text" placeholder="Paste here">${esc(s.text)}</textarea></label><label class="btn alt photo">Or choose a backup file<input id="backupfile" type="file" accept=".json,application/json,text/plain"></label><p class="note">This replaces everything in the app now. Save a backup first if you want to keep it.</p><p class="err" id="err" role="alert"></p><button class="btn" data-a="dorestore">Replace my diary</button>`;
const diaryText = () => JSON.stringify({ app: 'my-day', version: 1, saved: today(), docs });
// Rebuild an imported diary field by field, so a damaged file can't break the app.
function readDiary(text) {
  let v; try { v = JSON.parse(text.trim()); } catch { return null; }
  if (v?.app !== 'my-day' || !v.docs || typeof v.docs !== 'object') return null;
  const str = (x, n = 120) => typeof x === 'string' ? x.slice(0, n) : '', num = (x, m) => clamp(Math.round(Number(x)) || 0, 0, m), arr = x => (Array.isArray(x) ? x : []).filter(i => i && typeof i === 'object'), out = {};
  const time = x => /^\d\d:\d\d$/.test(x) ? x : '12:00', pick = (x, o, d) => typeof x === 'string' && Object.hasOwn(o, x) ? x : d;
  for (const [id, d] of Object.entries(v.docs)) {
    if (!d || typeof d !== 'object') continue;
    if (/^d-\d{4}-\d\d-\d\d$/.test(id)) out[id] = {
      foods: arr(d.foods).map(f => ({ id: str(f.id) || uid(), name: str(f.name) || 'Meal', kcal: num(f.kcal, 5000), base: num(f.base ?? f.kcal, 5000), portion: Number(f.portion) || 1, art: str(f.art), meal: MEALS.includes(f.meal) ? f.meal : 'Snack', at: time(f.at) })),
      workouts: arr(d.workouts).map(w => ({ id: str(w.id) || uid(), kind: str(w.kind) || 'Other', min: num(w.min, 600), note: str(w.note, 600), ts: num(w.ts, 1e14) })),
      ticks: (Array.isArray(d.ticks) ? d.ticks : []).filter(x => typeof x === 'string'), claims: Object.fromEntries(['eat', 'move', 'tick'].filter(k => d.claims?.[k]).map(k => [k, 15])) };
    if (id === 'plan') out.plan = { schedule: arr(d.schedule).map(x => ({ id: str(x.id) || uid(), time: time(x.time), title: str(x.title), days: ['weekday', 'weekend'].includes(x.days) ? x.days : 'all' })), todos: arr(d.todos).map(x => ({ id: str(x.id) || uid(), title: str(x.title), done: str(x.done) || null })) };
    if (id === 'profile') { const a = d.avatar || {}, b = DEFAULTS.profile.avatar, all = Object.values(SHOP).flat(), owned = Object.fromEntries(all.filter(i => d.owned && Object.hasOwn(d.owned, i.id)).map(i => [i.id, i.cost]));
      out.profile = { name: str(d.name, 24), pet: str(d.pet, 24) || 'Mochi', goal: num(d.goal, 9999) || null, dressed: num(d.dressed, 1e14), owned, on: (Array.isArray(d.on) ? d.on : []).filter(i => typeof i === 'string' && Object.hasOwn(owned, i)),
        avatar: { hair: pick(a.hair, HAIRS, b.hair), hairColour: pick(a.hairColour, HAIR_COLOURS, b.hairColour), skin: pick(a.skin, SKINS, b.skin), glasses: pick(a.glasses, GLASSES, b.glasses), facial: pick(a.facial, FACIAL, b.facial), outfit: pick(a.outfit, OUTFITS, b.outfit) } }; }
  }
  return Object.keys(out).length ? out : null;
}
const schedFields = s => `${field('time', 'Time', 'type="time"')}<div class="lab">Repeats${chips('days', DAYS, s.days)}</div>`;

function open(s) { ui.sheet = s; draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('#sheet-title')?.focus({ preventScroll: true }); }
function draw() { const y = dlg.scrollTop; $('#sheet-body').innerHTML = sheets[ui.sheet.kind](ui.sheet); if (ui.sheet.kind === 'food') results(); dlg.scrollTop = y; }
function close() { asking?.abort(); if (dlg.open) dlg.close(); }
dlg.addEventListener('close', () => { ui.sheet = null; asking?.abort(); });
dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
const newFood = (k = 'food') => ({ kind: k, q: '', date: logDate() });
function start(kind) {
  open(kind === 'workout' ? { kind, date: logDate(), type: 'workout', kindOf: 0, min: 30, note: '', kindName: 'Gym' } : kind === 'todo' ? { kind, title: '', where: 'todo', time: '09:00', days: 'all' } : newFood());
}
const found = () => { const q = (ui.sheet.q || '').trim().toLowerCase(); if (!q) return suggestions(mealAt(hhmm())).slice(0, 6); const past = new Map(); allDays().forEach(([, d]) => d.foods.forEach(f => past.set(f.name.toLowerCase(), f))); FOODS.forEach(f => past.has(f.name.toLowerCase()) || past.set(f.name.toLowerCase(), f)); return [...past.values()].filter(f => (f.name + ' ' + (f.th || '')).toLowerCase().includes(q)).slice(0, 7); };
function results() {
  const q = (ui.sheet.q || '').trim(), r = $('#results'); if (!r) return;
  r.innerHTML = found().map((f, i) => `<div class="item"><button class="grow" data-a="pick" data-i="${i}">${foodArt(f.art)}<span class="t">${esc(f.name)}${f.th ? `<small>${esc(f.th)}</small>` : ''}</span><span class="kc">${Number(f.base ?? f.kcal) || 0}</span></button></div>`).join('')
    + (q ? `${sample ? `<div class="item"><button class="grow" data-a="asktext">${foodArt('any')}<span class="t">Ask Claude to estimate<small>“${esc(q)}”</small></span></button></div>` : ''}<div class="item"><button class="grow" data-a="manual">${icon('edit')}<span class="t">Enter the calories myself</span></button></div>` : '');
}
function confirmFood(f, extra = {}) {
  const same = ui.sheet?.date || logDate(), t = same === today() ? hhmm() : '12:00';
  open({ kind: 'confirm', date: same, name: f.name, art: f.art || 'any', kcal: f.base ?? f.kcal, base: f.base ?? f.kcal, portion: 1, meal: mealAt(t), at: t, note: '', ...extra });
}

// ---------- Claude estimates ----------
let asking = null;
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url;
  try { await img.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('image')), 'image/jpeg', .85));
}
async function ask(text, file) {
  asking?.abort(); const ctl = asking = new AbortController(), box = $('#ask');
  box.innerHTML = '<p class="note row"><span class="spin"></span>Claude is estimating the calories…</p>';
  try {
    const opts = { signal: ctl.signal, cache: false }; if (file) opts.images = [await shrink(file)];
    const v = await sample.json(`Estimate the calories of ${file ? 'the food in the photo' : 'this meal, given as data: ' + JSON.stringify(text)}. The person is in Thailand, so consider Thai dishes and portions. Reply with JSON only: {"food":true or false,"name":"short English name, max 40 characters","kcal":whole number for the whole portion,"note":"one short sentence saying what portion you assumed","art":"closest of ${Object.keys(FOOD_ART).join(', ')}"}. If there is no food, set food to false.`, opts);
    if (ctl.signal.aborted || !ui.sheet) return;
    const n = Math.round(Number(v?.kcal));
    if (!v || v.food === false || !Number.isFinite(n) || n < 0) throw { code: 'nofood' };
    confirmFood({ name: String(v.name || text || 'Meal').slice(0, 80), kcal: clamp(n, 0, 5000), art: Object.hasOwn(FOOD_ART, v.art) ? v.art : 'any' }, { note: 'Claude’s estimate. ' + String(v.note || '').slice(0, 160) });
  } catch (e) {
    if (ctl.signal.aborted || !$('#ask')) return;
    $('#ask').innerHTML = `<p class="note">${e?.code === 'nofood' ? 'I couldn’t spot any food there. Try another photo, or type it below.' : e?.code === 'rate_limited' ? 'Claude is busy right now. Try again in a few minutes, or type it below.' : e?.code === 'not_granted' ? 'Claude estimates are switched off for this app. Type your meal below instead.' : 'The estimate didn’t come through. Try again, or type it below.'}</p>`;
  }
}

// ---------- actions ----------
const fail = (t, id) => { $('#err').textContent = t; $('#f-' + id)?.focus(); };
const dayId = k => 'd-' + k;
const remove = (id, list, itemId, label) => { const back = undoTo(id); if (change(id, d => { d[list] = d[list].filter(x => x.id !== itemId); })) { close(); toast(label, back); } };
const actions = {
  go: d => { ui.tab = d.t; if (d.t === 'day') ui.date = today(); try { history.replaceState(null, '', '#' + d.t); } catch { /* framed */ } render(); },
  date: d => { ui.date = d.d; render(); }, shoptab: d => { ui.shop = d.s; render(); },
  poke: () => { cheer(['You’ve got this!', 'One small thing at a time', `${P().pet} thinks you’re great`, 'Hi, me!'][Math.floor(Math.random() * 4)]); render(); $('.who').classList.add('hop'); },
  pet: () => { cheer(`${P().pet} loves that`); render(); $('.dog').classList.add('hop'); },
  add: d => start(d.k), kind: d => start(d.k), close, back: () => open(newFood()),
  me: () => open({ kind: 'me', tab: P().name ? 'Hair' : 'About' }), metab: d => { ui.sheet.tab = d.t; draw(); },
  av: d => { if (change('profile', p => { p.avatar[d.n] = d.v; if (d.n === 'outfit') p.dressed = Date.now(); })) { draw(); $(`#sheet [data-n="${d.n}"][data-v="${d.v}"]`)?.focus({ preventScroll: true }); } },
  quick: d => { ui.sheet = null; confirmFood(suggestions(d.m)[d.i]); }, pick: d => confirmFood(found()[d.i]), manual: () => confirmFood({ name: ui.sheet.q.trim(), kcal: '' }), asktext: () => ask(ui.sheet.q.trim()),
  set: d => { const s = ui.sheet; const n = s.kind === 'workout' && d.n === 'kind' ? 'kindName' : d.n; s[n] = d.v; if (n === 'portion' && s.base !== '') s.kcal = Math.round(s.base * d.v); draw(); $(`#sheet [data-n="${d.n}"][data-v="${CSS.escape(d.v)}"]`)?.focus({ preventScroll: true }); },
  editfood: d => { const f = day(ui.date).foods.find(x => x.id === d.id); if (f) open({ kind: 'confirm', ...f, base: f.base ?? f.kcal, portion: f.portion || 1, note: '', date: ui.date }); },
  editworkout: d => { const w = day(ui.date).workouts.find(x => x.id === d.id); if (w) open({ ...w, kindName: w.kind, kind: 'workout', date: ui.date }); },
  savefood() {
    const s = ui.sheet, name = String(s.name || '').trim(), n = Math.round(Number(s.kcal)); if (!name) return fail('Give it a name first.', 'name');
    if (s.kcal === '' || !(n >= 0 && n <= 5000)) return fail('Enter calories from 0 to 5,000.', 'kcal');
    const f = { id: s.id || uid(), name, kcal: n, base: Number(s.base) || n, portion: Number(s.portion) || 1, art: s.art, meal: s.meal, at: s.at || hhmm() }, back = undoTo(dayId(s.date));
    if (change(dayId(s.date), d => { d.foods = s.id ? d.foods.map(x => x.id === s.id ? f : x) : [...d.foods, f]; })) { close(); if (!s.id && s.date === today()) cheer(`Yum! ${n} kcal logged`); render(); toast(s.id ? 'Changes saved' : `Added ${n} kcal`, back); }
  },
  saveworkout() {
    const s = ui.sheet, n = Math.round(Number(s.min)); if (!(n >= 1 && n <= 600)) return fail('Enter 1 to 600 minutes.', 'min');
    const w = { id: s.id || uid(), kind: s.kindName, min: n, note: String(s.note || '').trim(), ts: s.id ? s.ts || 0 : s.date === today() ? Date.now() : 0 }, back = undoTo(dayId(s.date));
    if (change(dayId(s.date), d => { d.workouts = s.id ? d.workouts.map(x => x.id === s.id ? w : x) : [...d.workouts, w]; })) { close(); if (!s.id && s.date === today()) cheer('Great work! I feel strong'); render(); toast(s.id ? 'Changes saved' : `${n} minutes added`, back); }
  },
  delfood: () => remove(dayId(ui.sheet.date), 'foods', ui.sheet.id, 'Food deleted'), delworkout: () => remove(dayId(ui.sheet.date), 'workouts', ui.sheet.id, 'Workout deleted'),
  deltodo: () => remove('plan', 'todos', ui.sheet.id, 'To-do deleted'), delsched: () => remove('plan', 'schedule', ui.sheet.id, 'Schedule item deleted'),
  todo: d => { const t = plan().todos.find(x => x.id === d.id); open(t ? { kind: 'todo', where: 'todo', ...t } : { kind: 'todo', title: '', where: 'todo', time: '09:00', days: 'all' }); },
  sched: d => { const t = plan().schedule.find(x => x.id === d.id); open(t ? { kind: 'sched', where: 'sched', ...t } : { kind: 'sched', where: 'sched', title: '', time: '09:00', days: 'all' }); },
  savetask() {
    const s = ui.sheet, title = String(s.title || '').trim(); if (!title) return fail('Write a title first.', 'title'); if (s.where === 'sched' && !s.time) return fail('Pick a time.', 'time');
    const list = s.where === 'sched' ? 'schedule' : 'todos', it = s.where === 'sched' ? { id: s.id || uid(), title, time: s.time, days: s.days || 'all' } : { id: s.id || uid(), title, done: s.done || null };
    if (change('plan', p => { p[list] = s.id ? p[list].map(x => x.id === s.id ? it : x) : [...p[list], it]; })) { close(); toast(s.id ? 'Changes saved' : list === 'todos' ? 'Added to your to-do list' : 'Added to your schedule'); }
  },
  tick: d => { if (d.d > today()) return toast('You can tick this off on the day.'); change(dayId(d.d), x => { x.ticks = x.ticks.includes(d.id) ? x.ticks.filter(i => i !== d.id) : [...x.ticks, d.id]; }); },
  tickTodo: d => change('plan', p => { const t = p.todos.find(x => x.id === d.id); if (t) t.done = t.done ? null : d.d > today() ? today() : d.d; }),
  async copydiary() {
    if (!ready) return; const text = diaryText();
    try { await navigator.clipboard.writeText(text); $('#said').textContent = 'Copied. In the Home Screen app, open Edit me, About, then Bring in a diary.'; }
    catch { $('#said').innerHTML = '<label>Select all of this and copy it<textarea readonly></textarea></label>'; $('#said textarea').value = text; }
  },
  async backup() {
    const file = new File([diaryText()], `my-day-${today()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); $('#said').textContent = 'Backup sent.'; return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); $('#said').textContent = 'Backup saved to your downloads.';
  },
  restore: () => open({ kind: 'restore', text: '' }),
  dorestore() {
    const next = readDiary(ui.sheet.text || ''); if (!next) return fail('That doesn’t look like a My day diary. Copy it again, or choose the backup file.', 'text');
    const old = clone(docs), put = x => { Object.keys(docs).forEach(k => delete docs[k]); Object.assign(docs, x); dirty.add('profile'); render(); flush('profile'); };
    put(next); close(); const n = Object.keys(next).filter(k => k.startsWith('d-')).length; toast(`Diary replaced: ${n} ${n === 1 ? 'day' : 'days'}`, () => put(old));
  },
  claim: d => { const q = quests(today()).find(x => x.id === d.q), was = tripInfo().got; if (q?.ok && !q.claimed && change(dayId(today()), x => { x.claims = { ...x.claims, [d.q]: 15 }; })) { const t = tripInfo(); if (t.got > was) { const place = PLACES[was % PLACES.length][0]; cheer(`${P().pet} went to ${place}!`); toast(`New postcard from ${place}`); } else toast('Quest claimed: 15 coins'); } },
  buy: d => { if (coins() < +d.c) return toast(`You need ${d.c - coins()} more coins. Quests pay 15 each.`); const back = undoTo('profile'); if (change('profile', p => { p.owned[d.id] = +d.c; if (d.k === 'fit') { p.avatar.outfit = d.id; p.dressed = Date.now(); } else p.on = [...p.on, d.id]; })) toast(d.k === 'fit' ? 'Yours, and you’re wearing it' : 'Yours. See it on Home', back); },
  wear: d => change('profile', p => { if (d.k === 'fit') { p.avatar.outfit = p.avatar.outfit === d.id ? 'navy' : d.id; p.dressed = Date.now(); } else p.on = p.on.includes(d.id) ? p.on.filter(i => i !== d.id) : [...p.on, d.id]; }),
};
// Workout sheets keep the activity in kindName, because "kind" names the sheet.
const workoutSheet = sheets.workout; sheets.workout = s => workoutSheet({ ...s, kind: s.kindName });

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) actions[b.dataset.a](b.dataset); });
document.addEventListener('input', e => { const f = e.target.dataset?.f; if (!f || !ui.sheet) return; ui.sheet[f] = e.target.value; if (f === 'q') results(); if (f === 'kcal') { ui.sheet.base = e.target.value; ui.sheet.portion = 1; document.querySelectorAll('[data-n=portion]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === '1')); } if (f === 'min') document.querySelectorAll('[data-n=min]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === e.target.value)); });
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'photo' && t.files[0]) return ask('', t.files[0]);
  if (t.id === 'backupfile' && t.files[0]) return t.files[0].text().then(x => { if (ui.sheet?.kind === 'restore') { ui.sheet.text = x; draw(); } }, () => fail('That file could not be read.', 'text'));
  const p = t.dataset?.p; if (p) change('profile', x => { x[p] = p === 'goal' ? (clamp(Math.round(+t.value || 0), 0, 9999) || null) : t.value.trim() || DEFAULTS.profile[p]; });
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('#sheet input')) { e.preventDefault(); const b = $('#sheet [data-a^=save]'); b ? b.click() : e.target.blur(); } });
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TABS.includes(t) && t !== ui.tab) { ui.tab = t; render(); } });
const wake = () => { if (document.hidden) return; if (lastDay !== today()) { if (ui.date === lastDay) ui.date = today(); lastDay = today(); } render(); };
document.addEventListener('visibilitychange', wake); setInterval(wake, 60000);

function boot(s) {
  if (s?.ui) ui = { ...ui, ...s.ui }; else if (TABS.includes(location.hash.slice(1))) ui.tab = location.hash.slice(1);
  const sh = ui.sheet; ui.sheet = null; render(); if (sh && sheets[sh.kind]) open(sh); connect();
}
window.claude?.hot?.snapshot?.(() => ({ ui: clone(ui) }));
if (window.claude?.hot?.ready) claude.hot.ready(boot); else boot(window.claude?.hot?.data);
if (solo && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
