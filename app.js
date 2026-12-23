const STORAGE_KEY = "edbytes-taskflow-tasks-v1";
const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const categoryInput = document.getElementById("category");
const priorityInput = document.getElementById("priority");
const message = document.getElementById("message");
const empty = document.getElementById("empty");
const searchInput = document.getElementById("search");
let tasks = [];
let activeFilter = "all";
let categoryFilter = null;

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (Array.isArray(saved)) tasks = saved.filter(t => t && typeof t.text === "string" && typeof t.id === "string");
} catch { tasks = []; }

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    message.textContent = "";
  } catch {
    message.textContent = "Unable to save tasks in this browser. Check storage settings.";
  }
}
function setMessage(text) { message.textContent = text; }
function counts() {
  const total = tasks.length, completed = tasks.filter(t => t.completed).length;
  document.getElementById("allCount").textContent = total;
  document.getElementById("activeCount").textContent = total - completed;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("totalStat").textContent = total;
  document.getElementById("activeStat").textContent = total - completed;
  document.getElementById("doneStat").textContent = completed;
  document.getElementById("footerCount").textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
}
function visibleTasks() {
  const search = searchInput.value.trim().toLowerCase();
  return tasks.filter(t => {
    const statusOK = activeFilter === "all" || (activeFilter === "active" && !t.completed) || (activeFilter === "completed" && t.completed);
    const categoryOK = !categoryFilter || t.category === categoryFilter;
    const searchOK = !search || t.text.toLowerCase().includes(search);
    return statusOK && categoryOK && searchOK;
  });
}
function render() {
  list.replaceChildren();
  const filtered = visibleTasks();
  empty.hidden = filtered.length !== 0;
  filtered.forEach(task => {
    const row = document.createElement("li"); row.className = "task-row";
    const check = document.createElement("button"); check.className = `check ${task.completed ? "checked" : ""}`;
    check.type = "button"; check.setAttribute("aria-label", task.completed ? "Mark task as active" : "Mark task as completed");
    check.textContent = task.completed ? "✓" : "";
    check.addEventListener("click", () => { task.completed = !task.completed; saveTasks(); render(); });
    const main = document.createElement("div"); main.className = "task-main";
    const title = document.createElement("div"); title.className = `task-title ${task.completed ? "completed" : ""}`; title.textContent = task.text;
    const meta = document.createElement("div"); meta.className = "task-meta";
    const cat = document.createElement("span"); cat.className = "category-badge"; cat.textContent = task.category;
    const pr = document.createElement("span"); pr.className = `priority ${task.priority}`; pr.textContent = `${task.priority[0].toUpperCase()}${task.priority.slice(1)} priority`;
    meta.append(cat, pr); main.append(title, meta);
    const del = document.createElement("button"); del.className = "delete-btn"; del.type = "button"; del.textContent = "Delete"; del.setAttribute("aria-label", `Delete ${task.text}`);
    del.addEventListener("click", () => { tasks = tasks.filter(t => t.id !== task.id); saveTasks(); render(); });
    row.append(check, main, del); list.append(row);
  });
  counts();
}
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) { setMessage("Please enter a task before adding."); input.focus(); return; }
  tasks.unshift({ id: (globalThis.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, category: categoryInput.value, priority: priorityInput.value, completed: false, createdAt: new Date().toISOString() });
  saveTasks(); input.value = ""; input.focus(); render();
});
document.querySelectorAll("[data-filter]").forEach(btn => btn.addEventListener("click", () => {
  activeFilter = btn.dataset.filter; categoryFilter = null;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("selected", b.dataset.filter === activeFilter));
  document.querySelectorAll(".nav-item[data-filter]").forEach(b => b.classList.toggle("active", b.dataset.filter === activeFilter));
  render();
}));
document.querySelectorAll("[data-category]").forEach(btn => btn.addEventListener("click", () => {
  categoryFilter = btn.dataset.category; activeFilter = "all";
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("selected", b.dataset.filter === "all"));
  document.querySelectorAll(".nav-item[data-filter]").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  render();
}));
searchInput.addEventListener("input", render);
document.getElementById("clearCompleted").addEventListener("click", () => {
  const before = tasks.length; tasks = tasks.filter(t => !t.completed);
  if (tasks.length !== before) { saveTasks(); render(); setMessage("Completed tasks cleared."); }
  else setMessage("There are no completed tasks to clear.");
});
document.getElementById("today").textContent = new Date().toLocaleDateString(undefined, {weekday:"short", month:"short", day:"numeric", year:"numeric"});
render();
