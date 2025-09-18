const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const completedList = document.getElementById("completedList");
const addBtn = document.getElementById("addBtn");
const clearAllBtn = document.getElementById("clearAllBtn");

const STORAGE_KEY = "tasks_data";
const TIMESTAMP_KEY = "tasks_timestamp";
const EXPIRY_HOURS = 24;

/* ---------------- Load + Save ---------------- */
function loadTasks() {
  const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || { tasks: [], completed: [] };
  const savedTime = localStorage.getItem(TIMESTAMP_KEY);

  if (savedTime) {
    const elapsed = (Date.now() - parseInt(savedTime)) / (1000 * 60 * 60);
    if (elapsed > EXPIRY_HOURS) {
      clearAllTasks();
      return;
    }
  }

  savedData.tasks.forEach(task => renderTask(task, false));
  savedData.completed.forEach(task => renderTask(task, true));
}

function saveTasks() {
  const tasks = Array.from(document.querySelectorAll("#taskList li span")).map(span => span.textContent);
  const completed = Array.from(document.querySelectorAll("#completedList li span")).map(span => span.textContent);

  localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks, completed }));
  localStorage.setItem(TIMESTAMP_KEY, Date.now());
}

/* ---------------- Rendering ---------------- */
function renderTask(text, completed = false) {
  const li = document.createElement("li");

  // task content
  const contentDiv = document.createElement("div");
  contentDiv.className = "task-content";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = completed;

  const span = document.createElement("span");
  span.textContent = text;

  contentDiv.appendChild(checkbox);
  contentDiv.appendChild(span);
  li.appendChild(contentDiv);

  // ✕ button ONLY for active tasks
  if (!completed) {
    const delBtn = document.createElement("button");
    delBtn.textContent = "✕";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => {
      li.classList.add("removing"); 
      setTimeout(() => {
        li.remove();
        saveTasks();
      }, 400); // match animation duration
    };
    li.appendChild(delBtn);
  }

  // ✅ fade-in speed adjustment
  if (completed) {
    li.style.animation = "fadeIn 1s ease forwards"; // slower fade-in
    completedList.appendChild(li);
  } else {
    li.style.animation = "fadeIn 0.4s ease forwards"; // default speed
    taskList.appendChild(li);
  }

  // checkbox behavior
  checkbox.addEventListener("change", () => {
    li.remove();
    renderTask(span.textContent, checkbox.checked);
    saveTasks();
  });
}

/* ---------------- Add + Clear ---------------- */
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  renderTask(text, false);
  saveTasks();
  taskInput.value = "";
}

function clearAllTasks() {
  const allTasks = [...taskList.querySelectorAll("li"), ...completedList.querySelectorAll("li")];

  allTasks.forEach((li, index) => {
    setTimeout(() => {
      li.classList.add("removing"); 
      setTimeout(() => li.remove(), 3000); // match slow fade (3s)
    }, index * 150); // stagger fade-outs
  });

  // clear storage after everything faded out
  setTimeout(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TIMESTAMP_KEY);
  }, allTasks.length * 150 + 3200);
}

/* ---------------- Events ---------------- */
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});
clearAllBtn.addEventListener("click", clearAllTasks);

/* ---------------- Init ---------------- */
loadTasks();
