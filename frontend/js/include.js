document.addEventListener("DOMContentLoaded", () => {
  const headerElement = document.getElementById("header");

  if (headerElement) {
    fetch("partials/header.html")
      .then(response => response.text())
      .then(html => {
        headerElement.innerHTML = html;

        // opcional: marcar link ativo
        const path = window.location.pathname.split("/").pop();
        const links = headerElement.querySelectorAll("a");

        links.forEach(link => {
          if (link.getAttribute("href") === path) {
            link.classList.add("active");
          }
        });
      });
  }
});
