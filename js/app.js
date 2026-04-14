// ═══════════════════════════════════════════════════════════════════════════
//  Daily Tracker — app.js
//  Grille habit-tracker style Google Sheets
//  Stockage : Supabase (DB distante)
// ═══════════════════════════════════════════════════════════════════════════

const DAY_NAMES   = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DAY_FULL    = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MONTH_NAMES = ['janvier','février','mars','avril','mai','juin',
                     'juillet','août','septembre','octobre','novembre','décembre'];

// ── État ──────────────────────────────────────────────────────────────────────
let tasks    = [];           // [{ id, name, order }]
let checks   = {};           // { "taskId|2026-04-14": true }
let streak   = { count: 0, lastDate: null };
let weekOffset = 0;          // 0 = semaine courante, -1 = précédente, +1 = suivante
let supabase = null;         // Client Supabase
let userId   = null;         // User ID (anonymous)
let isOnline = navigator.onLine;

// ── Utilitaires date ──────────────────────────────────────────────────────────
function todayISO() {
  return fmtDate(new Date());
}

function fmtDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * Renvoie les 7 dates ISO (lun → dim) de la semaine décalée par weekOffset.
 */
function getWeekDates() {
  const today = new Date();
  today.setDate(today.getDate() + weekOffset * 7);
  const day = today.getDay(); // 0=dim
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((day + 6) % 7));

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return fmtDate(d);
  });
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Persistance Supabase ──────────────────────────────────────────────────────
async function initSupabaseClient() {
  const url = window.__SUPABASE_URL__ || '';
  const key = window.__SUPABASE_KEY__ || '';

  if (!url || !key) {
    console.warn('❌ Supabase credentials missing.');
    window.__useLocalStorage = true;
    return false;
  }

  try {
    supabase = window.supabase.createClient(url, key);
    // User ID fixe — tous les appareils partagent les mêmes données
    userId = '00000000-0000-0000-0000-000000000000';
    console.log('✅ Supabase ready');
    return true;
  } catch (e) {
    console.error('❌ Supabase init failed:', e.message);
    window.__useLocalStorage = true;
    return false;
  }
}

async function load() {
  if (window.__useLocalStorage) {
    return loadFromLocalStorage();
  }

  if (!supabase || !userId) return;

  try {
    // Charger les tâches
    const { data: tasksData, error: tasksError } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('order', { ascending: true });

    if (tasksError) throw tasksError;
    tasks = tasksData || [];

    // Charger les checks
    const { data: checksData, error: checksError } = await supabase
      .from('checks')
      .select('task_id, date, completed')
      .eq('user_id', userId)
      .eq('completed', true);

    if (checksError) throw checksError;
    checks = {};
    (checksData || []).forEach(c => {
      checks[c.task_id + '|' + c.date] = true;
    });

    console.log('Data loaded from Supabase:', tasks.length, 'tasks,', Object.keys(checks).length, 'checks');
  } catch (e) {
    console.error('Load failed:', e.message);
  }
}

async function save() {
  if (window.__useLocalStorage) {
    return saveToLocalStorage();
  }

  // Async save sans bloquer le rendu
  if (!supabase || !userId) return;

  // Debounce les saves trop fréquentes
  clearTimeout(window.__savePending);
  window.__savePending = setTimeout(_doSave, 500);
}

async function _doSave() {
  if (!supabase || !userId) return;

  try {
    // Pour chaque check, upsert dans la table checks
    for (const [key, completed] of Object.entries(checks)) {
      const [taskId, date] = key.split('|');
      if (completed) {
        await supabase.from('checks').upsert(
          { user_id: userId, task_id: taskId, date, completed: true },
          { onConflict: 'user_id,task_id,date' }
        );
      }
    }

    // Supprimer les checks non cochés (complété = false)
    const allDates = new Set();
    tasks.forEach(() => {
      getWeekDates().forEach(d => allDates.add(d));
    });

    for (const taskId of tasks.map(t => t.id)) {
      for (const date of allDates) {
        const key = taskId + '|' + date;
        if (!checks[key]) {
          await supabase.from('checks').delete()
            .eq('user_id', userId)
            .eq('task_id', taskId)
            .eq('date', date);
        }
      }
    }
  } catch (e) {
    console.error('Save failed:', e.message);
  }
}

// Fallback localStorage
function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem('dailytracker_v2');
    if (!raw) return;
    const data = JSON.parse(raw);
    tasks  = Array.isArray(data.tasks) ? data.tasks : [];
    checks = data.checks && typeof data.checks === 'object' ? data.checks : {};
    streak = data.streak && typeof data.streak === 'object' ? data.streak : { count: 0, lastDate: null };
  } catch (_) { /* reset silencieux */ }
}

function saveToLocalStorage() {
  localStorage.setItem('dailytracker_v2', JSON.stringify({ tasks, checks, streak }));
}

// ── Clé composite pour les checks ─────────────────────────────────────────────
function checkKey(taskId, dateISO) {
  return taskId + '|' + dateISO;
}

function isChecked(taskId, dateISO) {
  return checks[checkKey(taskId, dateISO)] === true;
}

async function toggleCheck(taskId, dateISO) {
  const key = checkKey(taskId, dateISO);
  const newState = !checks[key];

  if (supabase && userId && !window.__useLocalStorage) {
    try {
      if (newState) {
        const { error } = await supabase.from('checks').upsert(
          { user_id: userId, task_id: taskId, date: dateISO, completed: true },
          { onConflict: 'user_id,task_id,date' }
        );
        if (error) throw error;
      } else {
        const { error } = await supabase.from('checks')
          .delete()
          .eq('user_id', userId)
          .eq('task_id', taskId)
          .eq('date', dateISO);
        if (error) throw error;
      }
    } catch (e) {
      console.error('toggleCheck failed:', e.message);
      return;
    }
  }

  checks[key] = newState;
  if (!checks[key]) delete checks[key];
  await save();
  render();
}

// ── CRUD Tâches ───────────────────────────────────────────────────────────────
async function addTask(name) {
  const trimmed = name.trim();
  if (!trimmed) return;

  const newTask = { id: uid(), name: trimmed, order: tasks.length };

  if (supabase && userId && !window.__useLocalStorage) {
    try {
      const { error } = await supabase.from('tasks').insert({
        id: newTask.id,
        user_id: userId,
        name: newTask.name,
        order: newTask.order
      });
      if (error) throw error;
    } catch (e) {
      console.error('addTask failed:', e.message);
      return;
    }
  }

  tasks.push(newTask);
  await save();
  render();
}

async function renameTask(id, newName) {
  const trimmed = newName.trim();
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  if (!trimmed) {
    render();
    return;
  }

  if (supabase && userId && !window.__useLocalStorage) {
    try {
      const { error } = await supabase.from('tasks')
        .update({ name: trimmed })
        .eq('id', id)
        .eq('user_id', userId);
      if (error) throw error;
    } catch (e) {
      console.error('renameTask failed:', e.message);
      return;
    }
  }

  t.name = trimmed;
  await save();
  render();
}

async function deleteTask(id) {
  if (supabase && userId && !window.__useLocalStorage) {
    try {
      const { error } = await supabase.from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);
      if (error) throw error;
    } catch (e) {
      console.error('deleteTask failed:', e.message);
      return;
    }
  }

  tasks = tasks.filter(t => t.id !== id);
  Object.keys(checks).forEach(k => {
    if (k.startsWith(id + '|')) delete checks[k];
  });
  await save();
  render();
}

// ── Streak ────────────────────────────────────────────────────────────────────
function calcStreak() {
  if (tasks.length === 0) {
    streak = { count: 0, lastDate: null };
    return;
  }

  // On remonte jour par jour depuis aujourd'hui
  let count = 0;
  const d = new Date();

  for (let i = 0; i < 365; i++) {
    const iso = fmtDate(d);
    const dayDone = tasks.length > 0 && tasks.every(t => isChecked(t.id, iso));

    if (dayDone) {
      count++;
      d.setDate(d.getDate() - 1);
    } else if (i === 0) {
      // Aujourd'hui pas encore terminé — on commence par hier
      d.setDate(d.getDate() - 1);
      continue;
    } else {
      break;
    }
  }

  streak = { count, lastDate: todayISO() };
}

// ── Navigation semaine ────────────────────────────────────────────────────────
function prevWeek() {
  weekOffset--;
  render();
}

function nextWeek() {
  weekOffset++;
  render();
}

function goToCurrentWeek() {
  weekOffset = 0;
  render();
}

// ── Confirmation de suppression ───────────────────────────────────────────────
let pendingDeleteId = null;

function askDelete(id) {
  pendingDeleteId = id;
  document.getElementById('confirmOverlay').classList.add('open');
}

function closeConfirm() {
  pendingDeleteId = null;
  document.getElementById('confirmOverlay').classList.remove('open');
}

function confirmDelete() {
  if (pendingDeleteId) {
    deleteTask(pendingDeleteId);
  }
  closeConfirm();
}

// ══════════════════════════════════════════════════════════════════════════════
//  RENDU
// ══════════════════════════════════════════════════════════════════════════════

function render() {
  const dates = getWeekDates();
  const today = todayISO();

  renderTodayLabel(today);
  renderWeekLabel(dates);
  renderHead(dates, today);
  renderBody(dates, today);
  renderFoot(dates, today);
  renderStats(dates);

  calcStreak();
  document.getElementById('streakCount').textContent = streak.count;
}

// ── Label aujourd'hui ─────────────────────────────────────────────────────────
function renderTodayLabel(today) {
  const d = new Date(today + 'T00:00:00');
  const label = DAY_FULL[d.getDay()] + ' ' + d.getDate() + ' ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  document.getElementById('todayLabel').textContent = capitalize(label);
}

// ── Label semaine ─────────────────────────────────────────────────────────────
function renderWeekLabel(dates) {
  const d1 = new Date(dates[0] + 'T00:00:00');
  const d7 = new Date(dates[6] + 'T00:00:00');
  const sameMonth = d1.getMonth() === d7.getMonth();

  let label;
  if (sameMonth) {
    label = d1.getDate() + ' — ' + d7.getDate() + ' ' + MONTH_NAMES[d1.getMonth()] + ' ' + d1.getFullYear();
  } else {
    label = d1.getDate() + ' ' + MONTH_NAMES[d1.getMonth()] + ' — ' +
            d7.getDate() + ' ' + MONTH_NAMES[d7.getMonth()] + ' ' + d7.getFullYear();
  }
  document.getElementById('weekLabel').textContent = 'Semaine du ' + label;
}

// ── En-tête du tableau ────────────────────────────────────────────────────────
function renderHead(dates, today) {
  const thead = document.getElementById('gridHead');
  let html = '<tr><th>Tâches</th>';

  dates.forEach(iso => {
    const d = new Date(iso + 'T00:00:00');
    const dayName = DAY_NAMES[d.getDay()];
    const dayNum  = d.getDate();
    const cls = iso === today ? ' class="is-today"' : '';
    html += `<th${cls}><span class="day-name">${dayName}</span><span class="day-num">${dayNum}</span></th>`;
  });

  html += '</tr>';
  thead.innerHTML = html;
}

// ── Corps du tableau ──────────────────────────────────────────────────────────
function renderBody(dates, today) {
  const tbody = document.getElementById('gridBody');
  let html = '';

  // Lignes de tâches
  tasks.forEach(task => {
    html += '<tr>';
    // Cellule nom
    html += `<td>
      <div class="task-name-cell">
        <span class="task-grip">⠿</span>
        <span class="task-name" data-id="${task.id}" ondblclick="startEdit(this)" title="Double-clic pour modifier">${escapeHTML(task.name)}</span>
        <button class="task-del" onclick="askDelete('${task.id}')" title="Supprimer">×</button>
      </div>
    </td>`;

    // Cellules jours
    dates.forEach(iso => {
      const done = isChecked(task.id, iso);
      let cls = 'cell-day';
      if (iso === today) cls += ' is-today';
      if (done) cls += ' checked';
      html += `<td class="${cls}" onclick="toggleCheck('${task.id}','${iso}')"></td>`;
    });

    html += '</tr>';
  });

  // Ligne d'ajout
  html += '<tr class="row-add">';
  html += '<td><button class="add-btn" onclick="startAdd(this)">+ Ajouter une tâche</button></td>';
  dates.forEach(() => { html += '<td></td>'; });
  html += '</tr>';

  tbody.innerHTML = html;
}

// ── Pied du tableau ───────────────────────────────────────────────────────────
function renderFoot(dates, today) {
  const tfoot = document.getElementById('gridFoot');
  const total = tasks.length;
  let html = '';

  // Ligne totaux par jour
  html += '<tr class="row-totals">';
  html += '<td>Total / jour</td>';

  dates.forEach(iso => {
    const done = tasks.filter(t => isChecked(t.id, iso)).length;
    const isPerfect = total > 0 && done === total;
    const tdCls = iso === today ? ' class="is-today"' : '';
    const spanCls = isPerfect ? 'total-frac perfect' : 'total-frac';
    html += `<td${tdCls}><span class="${spanCls}">${done}/${total}</span></td>`;
  });
  html += '</tr>';

  tfoot.innerHTML = html;
}

// ── Stats globales ────────────────────────────────────────────────────────────
function renderStats(dates) {
  const total = tasks.length * 7;
  let done = 0;
  dates.forEach(iso => {
    tasks.forEach(t => { if (isChecked(t.id, iso)) done++; });
  });
  const rate = total > 0 ? Math.round((done / total) * 100) : 0;

  document.getElementById('statWeek').textContent = `Semaine : ${done}/${total} tâches complétées`;
  document.getElementById('statRate').textContent = `Taux : ${rate}%`;
}

// ══════════════════════════════════════════════════════════════════════════════
//  INTERACTIONS INLINE
// ══════════════════════════════════════════════════════════════════════════════

// ── Ajouter une tâche (inline) ────────────────────────────────────────────────
function startAdd(btn) {
  const td = btn.parentElement;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'add-input';
  input.placeholder = 'Nom de la tâche…';
  input.maxLength = 120;

  td.replaceChild(input, btn);
  input.focus();

  let committed = false;

  function commit() {
    if (committed) return;
    committed = true;
    const val = input.value.trim();
    if (val) addTask(val);
    else render();
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    }
    if (e.key === 'Escape') {
      committed = true;
      render();
    }
  });

  input.addEventListener('blur', () => {
    setTimeout(commit, 80);
  }, { once: true });
}

// ── Modifier le nom d'une tâche (inline) ──────────────────────────────────────
function startEdit(span) {
  const id = span.dataset.id;
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-name-input';
  input.value = task.name;
  input.maxLength = 120;

  span.replaceWith(input);
  input.focus();
  input.select();

  let committed = false;

  function commit() {
    if (committed) return;
    committed = true;
    renameTask(id, input.value);
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commit();
    }
    if (e.key === 'Escape') {
      committed = true;
      render(); // Annulé
    }
  });

  input.addEventListener('blur', () => {
    setTimeout(commit, 80);
  }, { once: true });
}

// ── Échapper le HTML ──────────────────────────────────────────────────────────
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ══════════════════════════════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', async () => {
  // Initialiser Supabase (ou fallback localStorage)
  if (window.supabase) {
    const success = await initSupabaseClient();
    console.log('Supabase init:', success ? 'OK' : 'FALLBACK');
  } else {
    console.warn('Supabase library not loaded, using localStorage');
    window.__useLocalStorage = true;
  }

  // Charger les données
  await load();

  // Navigation semaine
  document.getElementById('prevWeek').addEventListener('click', prevWeek);
  document.getElementById('nextWeek').addEventListener('click', nextWeek);
  document.getElementById('weekLabel').addEventListener('click', goToCurrentWeek);
  document.getElementById('weekLabel').style.cursor = 'pointer';
  document.getElementById('weekLabel').title = 'Revenir à la semaine actuelle';

  // Confirmation suppression
  document.getElementById('confirmYes').addEventListener('click', confirmDelete);
  document.getElementById('confirmNo').addEventListener('click', closeConfirm);
  document.getElementById('confirmOverlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeConfirm();
  });

  // Raccourci Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeConfirm();
  });

  render();
});
