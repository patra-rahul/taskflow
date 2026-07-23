document.getElementById("logoutBtn").addEventListener("click", () => {
  fetch("/api/auth/logout", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  }).then((data) => {
    console.log({ Success: data });
    window.location.href = "/register";
  });
});

document.getElementById("createBtn").addEventListener("click", () => {
  fetch("/api/todo/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  }).then(() => {
    window.location.href = "/create";
  });
});

async function displayTodoItems() {
  try {
    const response = await fetch(`/api/todo/dashboard`);
    const todoItems = await response.json();

    // 1. Get the table body where you want to insert the rows
    const tableBody = document.getElementById("todoItem"); // Ensure this ID exists in your HTML

    // 2. Loop through each todo object in your array
    for (let i = 0; i < todoItems.length; i++) {
      const currentTodo = todoItems[i];
      const newRow = document.createElement("tr");

      // 3. Define the exact order of properties you want as columns
      const columnKeys = [
        "title",
        "description",
        "status",
        "created_at",
        "updated_at",
        "update",
        "delete"
      ];

      for (let j = 0; j < columnKeys.length; j++) {
        const key = columnKeys[j];
        if(key == "update"){
          const updateBtn = document.createElement("button");
          updateBtn.textContent = "UPDATE"
          newRow.appendChild(updateBtn);
        }
        if(key == "delete"){
          const deleteBtn = document.createElement("button");
          deleteBtn.textContent = "DELETE"
          newRow.appendChild(deleteBtn);
        }
        const newCell = document.createElement("td");
        newCell.textContent = currentTodo[key] || "";
        newRow.appendChild(newCell);
      }
      tableBody.appendChild(newRow);
    }
  } catch (error) {
    console.log("Unable to fetch all todo items", error.message);
  }
}

displayTodoItems();