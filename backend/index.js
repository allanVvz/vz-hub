require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.json());

// ---------------- PostgreSQL ----------------
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});

pool.connect()
  .then(() => console.log("📦 Conectado ao PostgreSQL"))
  .catch((err) => console.error("❌ Erro ao conectar ao PostgreSQL:", err));

// ---------------- Função para buscar produtos na API ----------------
async function searchProducts(query) {
  const q = (query || "").trim();
  if (!q) return [];

  const token = process.env.YAMPI_USER_TOKEN;
  const secret = process.env.YAMPI_USER_SECRET_KEY;

  if (!token || !secret) {
    throw new Error(
      "Credenciais da API ausentes. Configure YAMPI_USER_TOKEN e YAMPI_USER_SECRET_KEY no arquivo .env"
    );
  }

  try {
    const response = await axios.get(
      "https://api.dooki.com.br/v2/vz-store5/catalog/products",
      {
        params: {
          include: "skus",
          q: q,
          page: 1,
        },
        timeout: 10000,
        headers: {
          Accept: "application/json",
          "User-Token": token,
          "User-Secret-Key": secret,
        },
      }
    );

    const items = Array.isArray(response.data?.data) ? response.data.data : [];

    // Ordena por nome e retorna no máximo 5
    const ordenados = items
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
      .slice(0, 5);

    return ordenados;
  } catch (err) {
    console.error("❌ Erro ao consultar API de produtos:", err.message);
    return [];
  }
}

// ---------------- Rota: salvar formulário ----------------
app.post("/form", async (req, res) => {
  const { nome, email, idade, produto } = req.body;

  if (!nome || !email || !idade) {
    return res.status(400).json({ error: "Campos obrigatórios ausentes." });
  }

  try {
    await pool.query(
      "INSERT INTO usuarios (nome, email, idade, produto) VALUES ($1, $2, $3, $4)",
      [nome, email, idade, produto || null]
    );

    res.json({ message: "Dados salvos com sucesso!" });
  } catch (err) {
    console.error("❌ Erro ao inserir:", err);
    res.status(500).json({ error: "Erro ao salvar no banco" });
  }
});

// ---------------- Rota: autocomplete de produtos ----------------
app.get("/produtos", async (req, res) => {
  const q = req.query.q || "";

  try {
    const produtos = await searchProducts(q);
    res.json(produtos);
  } catch (err) {
    console.error("❌ Erro na rota /produtos:", err.message);
    res.status(500).json({
      error:
        err.message ||
        "Erro ao buscar produtos. Verifique as credenciais da API no .env.",
    });
  }
});

// ---------------- Inicializar servidor ----------------
const PORT = process.env.BACKEND_PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend rodando em http://localhost:${PORT}`);
});
