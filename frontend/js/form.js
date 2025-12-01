console.log("form.js carregado!");

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("userForm");
  const produtoInput = document.getElementById("produto");
  const suggestions = document.getElementById("suggestions");

  let timeoutId = null;

  // ------------------ VALIDAÇÃO ------------------
  function validarFormulario() {
    const nome = form.nome.value.trim();
    const email = form.email.value.trim();
    const idade = form.idade.value.trim();

    if (nome.length < 3) {
      alert("O nome deve ter pelo menos 3 caracteres.");
      return false;
    }

    if (!email.includes("@") || !email.includes(".")) {
      alert("Digite um e-mail válido.");
      return false;
    }

    if (idade <= 0) {
      alert("Idade inválida.");
      return false;
    }

    return true;
  }

  // ------------------ ENVIO DO FORM ------------------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!validarFormulario()) return;

    const data = {
      nome: form.nome.value,
      email: form.email.value,
      idade: form.idade.value,
      produto: produtoInput.value,
    };

    const res = await fetch("http://localhost:3000/form", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    alert(json.message || json.error || "Erro ao enviar formulário");
  });

  // ------------------ AUTOCOMPLETE ------------------
  produtoInput.addEventListener("input", () => {
    const query = produtoInput.value.trim();

    suggestions.innerHTML = "";
    suggestions.classList.remove("show");

    if (query.length < 2) return;

    clearTimeout(timeoutId);
    timeoutId = setTimeout(async () => {
      const res = await fetch(`http://localhost:3000/produtos?q=${encodeURIComponent(query)}`);
      const produtos = await res.json();

      suggestions.innerHTML = "";

      produtos.forEach((p) => {
        const item = document.createElement("button");
        item.type = "button";
        item.classList.add("dropdown-item");
        item.textContent = p.name;

        item.addEventListener("click", () => {
          produtoInput.value = p.name;
          suggestions.innerHTML = "";
          suggestions.classList.remove("show");
        });

        suggestions.appendChild(item);
      });

      if (produtos.length > 0) {
        suggestions.classList.add("show");
      }
    }, 300);
  });

  // Fechar dropdown ao clicar fora
  document.addEventListener("click", (e) => {
    if (!suggestions.contains(e.target) && e.target !== produtoInput) {
      suggestions.innerHTML = "";
      suggestions.classList.remove("show");
    }
  });
});
