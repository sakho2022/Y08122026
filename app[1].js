const STORAGE_KEY = "catraine.tasks.v1";
const MAX_TASKS = 10;

const form = document.getElementById("add-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const stats = document.getElementById("stats");
const resetBtn = document.getElementById("reset");

let tasks = load();

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function daysSince(ts) {
  return Math.floor((Date.now() - ts) / 86_400_000);
}

function render() {
  list.innerHTML = "";

  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");

    const check = document.createElement("button");
    check.className = "check";
    check.textContent = task.done ? "✓" : "○";
    check.title = task.done ? "Rouvrir" : "Marquer comme fait";
    check.addEventListener("click", () => toggle(i));

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    const age = document.createElement("span");
    const d = daysSince(task.createdAt);
    age.className = "age" + (d >= 7 && !task.done ? " hot" : "");
    age.textContent = task.done ? "fait" : (d === 0 ? "auj." : `${d} j`);

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "✕";
    del.title = "Supprimer";
    del.addEventListener("click", () => remove(i));

    li.append(check, span, age, del);
    list.appendChild(li);
  });

  emptyState.classList.toggle("hidden", tasks.length > 0);

  const pending = tasks.filter(t => !t.done).length;
  stats.textContent = pending === 0
    ? (tasks.length ? "Tout est fait. Bravo." : "")
    : `${pending} truc${pending > 1 ? "s" : ""} qui traîne${pending > 1 ? "nt" : ""}`;

  const full = pending >= MAX_TASKS;
  input.disabled = full;
  form.querySelector("button").disabled = full;
  input.placeholder = full
    ? `${MAX_TASKS} max. Faites-en un d'abord.`
    : "Ex : envoyer le mail à Marc…";
}

function pendingCount() {
  return tasks.filter(t => !t.done).length;
}

function add(text) {
  // Les tâches faites libèrent leur place : on les retire quand il en faut une nouvelle.
  if (tasks.length >= MAX_TASKS) {
    const doneIndex = tasks.findIndex(t => t.done);
    if (doneIndex !== -1) tasks.splice(doneIndex, 1);
  }
  tasks.push({ text: text.trim(), createdAt: Date.now(), done: false });
  save();
  render();
}

function toggle(i) {
  tasks[i].done = !tasks[i].done;
  save();
  render();
}

function remove(i) {
  tasks.splice(i, 1);
  save();
  render();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || pendingCount() >= MAX_TASKS) return;
  add(text);
  input.value = "";
  input.focus();
});

resetBtn.addEventListener("click", () => {
  if (!tasks.length) return;
  if (confirm("Tout effacer ?")) {
    tasks = [];
    save();
    render();
  }
});

setInterval(render, 3_600_000);

render();
