const API_URL = "http://localhost:3000/tasks";

const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");

// Draws ONE task on the page
function showTask(task) {
  const li = document.createElement("li");
  li.textContent = task.text;

  if (task.done) {
    li.classList.add("done");
  }

  // Click the task: tell the server, then cross it out (or un-cross it)
  li.addEventListener("click", async function () {
    const newDone = !li.classList.contains("done");   // flip: done becomes not done, and the reverse

    await fetch(API_URL + "/" + task.id, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: newDone })
    });

    li.classList.toggle("done", newDone);
  });

  // Click Delete: tell the server, then remove it from the page
  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", async function (event) {
    event.stopPropagation();   // don't let this click also count as clicking the task

    await fetch(API_URL + "/" + task.id, { method: "DELETE" });

    li.remove();
  });

  li.appendChild(deleteButton);
  taskList.appendChild(li);
}


// Asks the backend for all tasks, then draws each one
async function loadTasks() {
  const response = await fetch(API_URL);   // send the waiter to the kitchen
  const tasks = await response.json();     // unpack the plate (JSON -> JavaScript)

  for (const task of tasks) {
    showTask(task);
  }
}

async function addTask() {
  const text = taskInput.value.trim();
  if (text === "") {
    return;
  }

  // Send the new task to the backend
  const response = await fetch(API_URL, {
    method: "POST",                                    // the kind of request
    headers: { "Content-Type": "application/json" },  // label: "this packet is JSON"
    body: JSON.stringify({ text: text })               // the packet itself
  });

  const newTask = await response.json();   // the server's saved version
  showTask(newTask);
  taskInput.value = "";
}


addButton.addEventListener("click", addTask);
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

loadTasks();   // run once when the page opens