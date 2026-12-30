const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const pendingCount = document.querySelector("#pending-count");
const remainingLabel = document.querySelector("#remaining-label");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll(".filter-button");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("todo-tasks")) ?? [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("todo-tasks", JSON.stringify(tasks));
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function getFilteredTasks() {
  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function render() {
  const filteredTasks = getFilteredTasks();
  const remaining = tasks.filter((task) => !task.completed).length;

  taskList.innerHTML = filteredTasks.map((task) => `
    <li class="task-item${task.completed ? " completed" : ""}" data-id="${task.id}">
      <button class="check-button" type="button" aria-label="${task.completed ? "Marcar como pendente" : "Marcar como concluída"}">
        ✓
      </button>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="delete-button" type="button" aria-label="Excluir tarefa">×</button>
    </li>
  `).join("");

  taskList.style.display = filteredTasks.length ? "block" : "none";
  emptyState.classList.toggle("visible", filteredTasks.length === 0);

  pendingCount.textContent = remaining;
  remainingLabel.textContent = `${remaining} ${remaining === 1 ? "tarefa restante" : "tarefas restantes"}`;
  clearCompletedButton.hidden = !tasks.some((task) => task.completed);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text,
    completed: false
  });

  input.value = "";
  saveTasks();
  render();
  input.focus();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");
  if (!item) return;

  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;

  if (event.target.closest(".check-button")) {
    task.completed = !task.completed;
  }

  if (event.target.closest(".delete-button")) {
    tasks = tasks.filter((entry) => entry.id !== task.id);
  }

  saveTasks();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

render();
