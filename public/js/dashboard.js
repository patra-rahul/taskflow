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
