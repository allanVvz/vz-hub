const form = document.getElementById("userForm");
const produtoInput = document.getElementById("produto");
const suggestions = document.getElementById("suggestions");

let selectedProductId = null;
let timeoutId = null;

// ---------------------------------------------------------------------------
// 🔥 AUTOCOMPLETE – CONSULTA NO BANCO DE DADOS A CADA LETRA DIGITADA
// ---------------------------------------------------------------------------
produtoInput.addEventListener("input", () => {
  const query = produtoInput.value.trim();

  suggestions.innerHTML = "";
  suggestions.classList.remove("show");

  if (query.length < 2) {
    selectedProductId = null;
    return;
  }

  clearTimeout(timeoutId);
  timeoutId = setTimeout(async () => {
    try {
      const res = await fetch(
        `http://localhost:3000/produtos?q=${encodeURIComponent(query)}`
      );

      const produtos = await res.json();

      suggestions.innerHTML = "";

      produtos.forEach((p) => {
        const item = document.createElement("button");
        item.type = "button";
        item.classList.add("dropdown-item");
        item.textContent = `${p.nome} — ${p.modelo}`;

        item.addEventListener("click", () => {
          produtoInput.value = p.nome;
          selectedProductId = p.id;
          suggestions.innerHTML = "";
          suggestions.classList.remove("show");
        });

        suggestions.appendChild(item);
      });

      if (produtos.length) suggestions.classList.add("show");
    } catch (err) {
      console.error("Erro ao buscar produtos:", err);
    }
  }, 250);
});

// ---------------------------------------------------------------------------
// 🔥 ENVIAR FORMULÁRIO
// ---------------------------------------------------------------------------
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    nome: form.nome.value,
    email: form.email.value,
    idade: form.idade.value,
    produto_id: selectedProductId,
  };

  const res = await fetch("http://localhost:3000/form", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  alert(json.message || json.error);
});
