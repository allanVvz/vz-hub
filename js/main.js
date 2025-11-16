document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("userForm");

  if (form) {
    form.addEventListener("submit", (e) => {
      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const idade = form.idade.value.trim();

      if (nome.length < 3) {
        alert("O nome deve ter pelo menos 3 caracteres.");
        e.preventDefault();
      }

      if (!email.includes("@")) {
        alert("Digite um e-mail válido.");
        e.preventDefault();
      }

      if (idade <= 0) {
        alert("Idade inválida.");
        e.preventDefault();
      }
    });
  }
});
