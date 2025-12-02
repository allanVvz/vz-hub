document.addEventListener("DOMContentLoaded", () => {
  const headerElement = document.getElementById("header");

  if (headerElement) {
    fetch("partials/header.html")
      .then(response => response.text())
      .then(html => {
        headerElement.innerHTML = html;

        // marcar link ativo
        const path = window.location.pathname.split("/").pop();
        const links = headerElement.querySelectorAll("a");

        links.forEach(link => {
          if (link.getAttribute("href") === path) {
            link.classList.add("active");
          }
        });

        // -----------------------------------------
        // 🔐 TRATAMENTO DO LOGIN / LOGOUT NO HEADER
        // -----------------------------------------
        const authArea = document.getElementById("auth-area");

        // verificar se o usuário está logado (via sessionStorage)
        const userEmail = sessionStorage.getItem("user_email");

        if (userEmail) {
          // mostrar logout
          authArea.innerHTML = `
            <span style="margin-right:15px; color:#bbb;">${userEmail}</span>
            <button id="logoutBtn" class="btn btn-sm btn-danger">Logout</button>
          `;

          document.getElementById("logoutBtn").addEventListener("click", () => {
            sessionStorage.clear();
            window.location.href = "login.html";
          });

        } else {
          // mostrar login
          authArea.innerHTML = `
            <a href="login.html" class="btn btn-sm btn-primary">Login</a>
          `;
        }

      });
  }
});
