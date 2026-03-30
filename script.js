const STORAGE_KEY = "daily_task_planner_data";

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const todayDate = document.getElementById("todayDate");
const totalTasks = document.getElementById("totalTasks");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

let currentFilter = "all";

function getToday() {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

function formatTodayForDisplay() {
  const now = new Date();
  return now.toDateString();
}

function showTodayDate() {
  todayDate.textContent = "Today: " + formatTodayForDisplay();
}

function getTasks() {
  const savedTasks = localStorage.getItem(STORAGE_KEY);
  return savedTasks ? JSON.parse(savedTasks) : [];
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function carryPendingTasksToToday() {
  const tasks = getTasks();
  const today = getToday();

  const updatedTasks = tasks.map((task) => {
    if (!task.completed && task.date !== today) {
      return { ...task, date: today };
    }
    return task;
  });

  saveTasks(updatedTasks);
}

function updateTaskCount(filteredTasks) {
  totalTasks.textContent = filteredTasks.length;
}

function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    alert("Please enter a task.");
    return;
  }

  const tasks = getTasks();

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    date: getToday()
  };

  tasks.push(newTask);
  saveTasks(tasks);
  taskInput.value = "";
  renderTasks();
}

function toggleTask(taskId) {
  const tasks = getTasks();

  const updatedTasks = tasks.map((task) => {
    if (task.id === taskId) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });

  saveTasks(updatedTasks);
  renderTasks();
}

function deleteTask(taskId) {
  const tasks = getTasks();
  const updatedTasks = tasks.filter((task) => task.id !== taskId);
  saveTasks(updatedTasks);
  renderTasks();
}

function clearCompletedTasks() {
  const tasks = getTasks();
  const updatedTasks = tasks.filter((task) => !task.completed);
  saveTasks(updatedTasks);
  renderTasks();
}

function getFilteredTasks(tasks) {
  if (currentFilter === "pending") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function renderTasks() {
  const today = getToday();
  const tasks = getTasks().filter((task) => task.date === today);
  const filteredTasks = getFilteredTasks(tasks);

  taskList.innerHTML = "";

  updateTaskCount(filteredTasks);

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<li class="empty-message">No tasks found.</li>`;
    return;
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";

    li.innerHTML = `
      <div class="task-left">
        <input type="checkbox" ${task.completed ? "checked" : ""} />
        <div class="task-content">
          <span class="task-text ${task.completed ? "completed" : ""}">
            ${task.text}
          </span>
          <span class="task-date">Task Date: ${task.date}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="delete-btn">Delete</button>
      </div>
    `;

    const checkbox = li.querySelector('input[type="checkbox"]');
    const deleteBtn = li.querySelector(".delete-btn");

    checkbox.addEventListener("change", () => toggleTask(task.id));
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    taskList.appendChild(li);
  });
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

showTodayDate();
carryPendingTasksToToday();
renderTasks();